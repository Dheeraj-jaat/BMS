"""Read pinned T5 weights one tensor/layer at a time instead of loading 19 GB."""
import gc
import json
import math
from pathlib import Path


def relative_position_bucket(relative, num_buckets=32, max_distance=128):
    import mlx.core as mx
    half = num_buckets // 2
    exact = half // 2
    distance = mx.abs(relative)
    large = exact + (mx.log(mx.maximum(distance, exact).astype(mx.float32) / exact)
                     / math.log(max_distance / exact) * (half - exact)).astype(mx.int32)
    return (relative > 0).astype(mx.int32) * half + mx.where(distance < exact, distance, mx.minimum(large, half - 1))


class StreamedT5Encoder:
    def __init__(self, folder, dtype):
        self.folder = Path(folder)
        self.dtype = dtype
        self.config = json.loads((self.folder / 'config.json').read_text())
        self.index = json.loads((self.folder / 'model.safetensors.index.json').read_text())['weight_map']

    def weight(self, name):
        import mlx.core as mx
        from safetensors import safe_open
        # Only this tensor is faulted into memory; never mx.load every shard.
        with safe_open(str(self.folder / self.index[name]), framework='numpy') as shard:
            value = mx.array(shard.get_tensor(name)).astype(self.dtype)
            mx.eval(value)
        return value

    def __call__(self, input_ids, mask=None):
        import mlx.core as mx
        from mlx.utils import tree_unflatten
        from ltx_mlx.models.text_encoder import T5Block, T5FFN, T5LayerNorm, _map_hf_key
        class GatedGelu(T5FFN):
            def __call__(self, x):
                h = self.wi_0(x)
                # T5v1.1's gelu_new uses tanh, rather than exact erf GELU.
                h = 0.5 * h * (1 + mx.tanh(math.sqrt(2 / math.pi) * (h + 0.044715 * h**3)))
                return self.wo(h * self.wi_1(x))
        config = self.config
        embedding = self.weight('shared.weight')
        x = embedding[input_ids]
        mx.eval(x)
        del embedding
        position = self.weight('encoder.block.0.layer.0.SelfAttention.relative_attention_bias.weight')
        locations = mx.arange(x.shape[1])
        buckets = relative_position_bucket(locations[None, :] - locations[:, None], config.get('relative_attention_num_buckets', 32), config.get('relative_attention_max_distance', 128))
        bias = position[buckets].transpose(2, 0, 1)[None, :]
        mx.eval(bias)
        del position
        attention = None if mask is None else mx.where(mask[:, None, None, :] == 0, mx.array(float('-inf')), mx.array(0.0))
        for number in range(config['num_layers']):
            block = T5Block(config['d_model'], config['num_heads'], config['d_kv'], config['d_ff'])
            block.layer_1_DenseReluDense = GatedGelu(config['d_model'], config['d_ff'])
            prefix = f'encoder.block.{number}.'
            weights = []
            for key in self.index:
                if key.startswith(prefix) and 'relative_attention_bias' not in key:
                    mapped = _map_hf_key(key).removeprefix(f'blocks.{number}.')
                    weights.append((mapped, self.weight(key)))
            block.update(tree_unflatten(weights))
            x = block(x, mask=attention, pos_bias=bias)
            mx.eval(x)
            del block, weights
            gc.collect()
            mx.clear_cache()
        norm = T5LayerNorm(config['d_model'])
        norm.weight = self.weight('encoder.final_layer_norm.weight')
        x = norm(x)
        mx.eval(x)
        return x
