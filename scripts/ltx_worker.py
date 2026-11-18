"""Stage LTX's components sequentially to fit a 16 GB Mac; fixed local code/weights."""
import gc,sys
def generate(runtime,request,preset):
    sys.path.insert(0,str(runtime/'ltx-engine'))
    import mlx.core as mx
    from ltx_mlx import LTXPipeline
    from ltx_mlx.models.text_encoder import T5Tokenizer
    from ltx_text_encoder import StreamedT5Encoder
    from ltx_decode import evaluate_decoder_blocks
    from ltx_mlx.models.transformer import load_transformer
    from ltx_mlx.models.vae import load_vae_decoder
    mx.set_cache_limit(512*1024**2)
    mx.set_memory_limit(8*1024**3)
    class DeferredDecoder:
        def __init__(self,pipeline):self.pipeline=pipeline
        def __call__(self,latents,temb):
            mx.eval(latents)
            self.pipeline.transformer=None
            gc.collect();mx.clear_cache()
            decoder=evaluate_decoder_blocks(load_vae_decoder(self.pipeline._ckpt,self.pipeline.dtype))
            return decoder(latents,temb=temb)
    class StagedPipeline(LTXPipeline):
        def _load_all(self):
            self.tokenizer=T5Tokenizer(str(self.model_dir/'tokenizer/spiece.model'),max_length=128)
            self.t5=StreamedT5Encoder(self.model_dir/'text_encoder',self.dtype)
            self._is_13b=False
        def _get_rope(self,*args,**kwargs):
            self.t5=None
            gc.collect();mx.clear_cache()
            self.transformer=load_transformer(self._ckpt,self.dtype)
            self._load_latent_stats()
            self.vae=DeferredDecoder(self)
            return super()._get_rope(*args,**kwargs)
    pipe=StagedPipeline(str(runtime/'ltx-video-model'),checkpoint='ltxv-2b-0.9.8-distilled.safetensors')
    return pipe.generate(request['prompt'],num_frames=preset['frames'],height=preset['height'],width=preset['width'],num_steps=preset['steps'],seed=request['seed'])
