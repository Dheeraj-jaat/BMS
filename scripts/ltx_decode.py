"""Bound VAE command buffers and convolution workspace without dropping context."""
class TemporalConvolution:
    def __init__(self, layer, chunk_frames=8):
        self.layer = layer
        self.chunk_frames = chunk_frames

    def __call__(self, x):
        import mlx.core as mx
        # The pinned decoder uses unit-stride convolutions. Preserve its
        # replicated temporal edge padding and include both neighbors per chunk.
        if tuple(self.layer.conv.stride) != (1, 1, 1):
            raise ValueError('Unsupported decoder convolution stride')
        frames = x.shape[1]
        pad = (self.layer.kernel_t - 1) // 2
        if pad:
            x = mx.concatenate([mx.repeat(x[:, :1], pad, axis=1), x,
                                mx.repeat(x[:, -1:], pad, axis=1)], axis=1)
        mx.eval(x)
        chunks = []
        for start in range(0, frames, self.chunk_frames):
            end = min(start + self.chunk_frames, frames)
            output = self.layer.conv(x[:, start:end + 2 * pad])
            mx.eval(output)
            chunks.append(output)
            mx.clear_cache()
        output = mx.concatenate(chunks, axis=1)
        mx.eval(output)
        return output


class EvaluatedLayer:
    def __init__(self, layer):
        self.layer = layer

    def __call__(self, *args, **kwargs):
        import mlx.core as mx
        output = self.layer(*args, **kwargs)
        mx.eval(output)
        mx.clear_cache()
        return output


def evaluate_decoder_blocks(decoder):
    # Preserve all frames and all spatial/temporal context. No tile seams,
    # interpolation, frame repetition, or altered convolution padding.
    for block in decoder.up_blocks:
        if hasattr(block, 'res_blocks'):
            for residual in block.res_blocks:
                residual.conv1 = TemporalConvolution(residual.conv1)
                residual.conv2 = TemporalConvolution(residual.conv2)
                if residual.conv_shortcut is not None:
                    residual.conv_shortcut = TemporalConvolution(residual.conv_shortcut)
            block.res_blocks = [EvaluatedLayer(layer) for layer in block.res_blocks]
        else:
            block.conv = TemporalConvolution(block.conv)
    decoder.up_blocks = [EvaluatedLayer(block) for block in decoder.up_blocks]
    decoder.conv_in = TemporalConvolution(decoder.conv_in)
    decoder.conv_out = TemporalConvolution(decoder.conv_out)
    return decoder
