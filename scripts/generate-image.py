"""Local-only, bounded image worker. Prompts/results travel over pipes, never files."""
import base64, contextlib, io, json, os, pathlib, sys
from media_settings import resolve
root = pathlib.Path(__file__).resolve().parents[1]
runtime=pathlib.Path(os.environ.get('AI_CORE_RUNTIME',root/'runtime'))
os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', HF_HOME=str(runtime/'huggingface'), HF_HUB_DISABLE_TELEMETRY='1')
request = json.load(sys.stdin)
selected,preset=resolve(request,'image')
prompt = request.get('prompt')
if not isinstance(prompt, str) or not 1 <= len(prompt.strip()) <= 1500:
    raise ValueError('Prompt must be 1–1500 characters.')
# Keep library status output separate from the result protocol.
with contextlib.redirect_stdout(sys.stderr):
    import mlx.core as mx
    from mflux.callbacks.instances.memory_saver import MemorySaver
    if selected['id']=='flux2-klein-4b':
        from mflux.models.flux2.variants import Flux2Klein
        model = Flux2Klein(quantize=4, model_path=str(runtime/selected['folder']))
    elif selected['id']=='z-image-turbo':
        from mflux.models.z_image.variants.z_image import ZImage
        model = ZImage(quantize=4, model_path=str(runtime/selected['folder']))
    else:raise ValueError('Unsupported image model')
    # A one-shot worker can free the encoder and denoiser after their stage.
    # Tiled VAE decoding bounds memory for detailed images on the 16 GB Mac.
    model.callbacks.register(MemorySaver(model,keep_transformer=False,cache_limit_bytes=512*1024**2))
    result = model.generate_image(seed=request['seed'], prompt=prompt, num_inference_steps=preset['steps'], width=preset['width'], height=preset['height'])
    buffer = io.BytesIO()
    result.image.save(buffer, format='PNG')
print(json.dumps({'mime':'image/png','data':base64.b64encode(buffer.getvalue()).decode(),'seed':request['seed'],'width':preset['width'],'height':preset['height'],'peakMemoryGB':round(mx.get_peak_memory()/1024**3,2)}))
