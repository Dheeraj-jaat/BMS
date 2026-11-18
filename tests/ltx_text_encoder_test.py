"""Small real-MLX equivalence test; requires the pinned optional LTX engine."""
import json, pathlib, sys, tempfile, unittest
import numpy as np
root = pathlib.Path(__file__).resolve().parents[1]
sys.path[:0] = [str(root/'scripts'), str(root/'runtime/ltx-engine')]
import mlx.core as mx
from safetensors.numpy import save_file
from ltx_text_encoder import StreamedT5Encoder, relative_position_bucket
import torch
from transformers.models.t5.modeling_t5 import T5Attention, T5EncoderModel
from transformers import T5Config

class StreamingEncoderTests(unittest.TestCase):
    def test_matches_full_encoder_across_shards_and_padding(self):
        rng = np.random.default_rng(42)
        weights = {}
        def add(key, shape):
            weights[key] = (rng.standard_normal(shape)*0.1).astype(np.float32)
        config = dict(vocab_size=32, d_model=8, num_heads=2, d_kv=4, d_ff=16, num_layers=2, feed_forward_proj="gated-gelu", dropout_rate=0.0)
        add('shared.weight', (32,8))
        add('encoder.block.0.layer.0.SelfAttention.relative_attention_bias.weight', (32,2))
        for layer in range(2):
            prefix = f'encoder.block.{layer}.'
            for name in ('q','k','v','o'):
                add(prefix+'layer.0.SelfAttention.'+name+'.weight', (8,8))
            for name,shape in [('wi_0',(16,8)),('wi_1',(16,8)),('wo',(8,16))]:
                add(prefix+'layer.1.DenseReluDense.'+name+'.weight', shape)
            for sub in (0,1):
                weights[prefix+f'layer.{sub}.layer_norm.weight'] = np.ones(8,dtype=np.float32)
        weights['encoder.final_layer_norm.weight'] = np.ones(8,dtype=np.float32)
        with tempfile.TemporaryDirectory() as folder:
            folder = pathlib.Path(folder)
            (folder/'config.json').write_text(json.dumps(config))
            index = {}
            for shard in range(2):
                name = f'model-{shard+1:05}-of-00002.safetensors'
                subset = {k:v for n,(k,v) in enumerate(weights.items()) if n%2==shard}
                save_file(subset,str(folder/name))
                index.update({k:name for k in subset})
            (folder/'model.safetensors.index.json').write_text(json.dumps({'weight_map':index}))
            full = T5EncoderModel(T5Config(**config)).eval()
            reference = {k:torch.from_numpy(v) for k,v in weights.items()}
            reference["encoder.embed_tokens.weight"] = reference["shared.weight"]
            full.load_state_dict(reference,strict=True)
            stream = StreamedT5Encoder(folder,mx.bfloat16)
            ids_np = np.array([[1,5,7,9]*7+[0]*4], dtype=np.int32)
            mask_np = np.array([[1]*28+[0]*4], dtype=np.int32)
            with torch.no_grad():
                expected = full(torch.from_numpy(ids_np),attention_mask=torch.from_numpy(mask_np)).last_hidden_state.numpy()
            actual = stream(mx.array(ids_np),mask=mx.array(mask_np))
            mx.eval(actual)
            np.testing.assert_allclose(np.array(actual.astype(mx.float32)),expected,atol=0.025,rtol=0.025)
            self.assertTrue(bool(mx.all(mx.isfinite(actual))))
            self.assertEqual(actual.shape,(1,32,8))

    def test_position_buckets_match_reference_at_long_distances(self):
        offsets = np.arange(-256,257,dtype=np.int32)
        expected = T5Attention._relative_position_bucket(torch.from_numpy(offsets)).numpy()
        np.testing.assert_array_equal(np.array(relative_position_bucket(mx.array(offsets))),expected)

if __name__=='__main__': unittest.main()
