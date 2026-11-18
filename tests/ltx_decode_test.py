import pathlib, sys, unittest
root=pathlib.Path(__file__).resolve().parents[1]
sys.path[:0]=[str(root/'scripts'),str(root/'runtime/ltx-engine')]
import mlx.core as mx
from ltx_mlx.models.vae import ResBlockGroup, Upsampler3d, CausalConv3d
from ltx_decode import EvaluatedLayer, TemporalConvolution

class DecoderSchedulingTests(unittest.TestCase):
    def test_evaluated_blocks_preserve_temporal_and_spatial_results(self):
        mx.random.seed(42)
        group=ResBlockGroup(16,3)
        up=Upsampler3d(16,8,stride=(2,2,2))
        x=mx.random.normal((1,5,4,4,16));t=mx.array([0.05])
        expected=up(group(x,t));mx.eval(expected)
        for block in group.res_blocks:
            block.conv1=TemporalConvolution(block.conv1)
            block.conv2=TemporalConvolution(block.conv2)
        group.res_blocks=[EvaluatedLayer(block) for block in group.res_blocks]
        up.conv=TemporalConvolution(up.conv)
        actual=EvaluatedLayer(up)(EvaluatedLayer(group)(x,t))
        self.assertEqual(actual.shape,(1,9,8,8,8))
        self.assertTrue(bool(mx.allclose(actual,expected,rtol=0.00001,atol=0.00001)))

    def test_convolution_chunks_match_full_volume_including_boundaries(self):
        mx.random.seed(17)
        for kernel in (1,3):
            layer=CausalConv3d(8,8,kernel=kernel)
            for frames in (1,8,9,19):
                x=mx.random.normal((1,frames,4,6,8))
                expected=layer(x);mx.eval(expected)
                actual=TemporalConvolution(layer)(x)
                self.assertEqual(actual.shape,expected.shape)
                self.assertTrue(bool(mx.allclose(actual,expected,rtol=0.00001,atol=0.00001)),(kernel,frames))

if __name__=='__main__':unittest.main()
