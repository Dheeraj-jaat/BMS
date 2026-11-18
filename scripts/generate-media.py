"""Bounded local media worker. No prompt or output files are written."""
import base64, contextlib, io, json, os, pathlib, subprocess, sys, wave
from media_settings import resolve
root=pathlib.Path(__file__).resolve().parents[1]
runtime=pathlib.Path(os.environ.get('AI_CORE_RUNTIME',root/'runtime'))
os.environ.update(HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',HF_HOME=str(runtime/'huggingface'),HF_HUB_DISABLE_TELEMETRY='1',TOKENIZERS_PARALLELISM='false',PYTORCH_ENABLE_MPS_FALLBACK='1')
r=json.load(sys.stdin)
if r.get('kind') not in ['music','video']:raise ValueError('Unknown media type')
if not isinstance(r.get('prompt'),str) or not 1<=len(r['prompt'].strip())<=1500:raise ValueError('Invalid prompt')
selected,preset=resolve(r,r['kind'])
with contextlib.redirect_stdout(sys.stderr):
    import numpy as np
    if selected['id']!='ltx-video-2b':
        import torch
        torch.manual_seed(r['seed'])
    if r['kind']=='music':
        from transformers import AutoProcessor, MusicgenForConditionalGeneration
        folder=runtime/'music-model'
        processor=AutoProcessor.from_pretrained(folder,local_files_only=True)
        model=MusicgenForConditionalGeneration.from_pretrained(folder,local_files_only=True,use_safetensors=True)
        # CPU avoids unsupported MPS sampling operators and leaves RAM bounded.
        torch.set_num_threads(4)
        inputs=processor(text=[r['prompt']],padding=True,return_tensors='pt')
        with torch.inference_mode(): audio=model.generate(**inputs,do_sample=True,guidance_scale=3,max_new_tokens=preset['tokens'])
        samples=audio[0,0].detach().cpu().numpy();sample_rate=model.config.audio_encoder.sampling_rate
        pcm=(np.clip(samples,-1,1)*32767).astype('<i2');buffer=io.BytesIO()
        with wave.open(buffer,'wb') as output:output.setnchannels(1);output.setsampwidth(2);output.setframerate(sample_rate);output.writeframes(pcm.tobytes())
        result={'mime':'audio/wav','data':base64.b64encode(buffer.getvalue()).decode(),'duration':len(samples)/sample_rate}
    else:
        import imageio_ffmpeg
        if selected['id']=='ltx-video-2b':
            from ltx_worker import generate
            pixels=generate(runtime,r,preset)
        else:
            from diffusers import TextToVideoSDPipeline, DPMSolverMultistepScheduler
            device='mps' if torch.backends.mps.is_available() else 'cpu'
            dtype=torch.float16 if device=='mps' else torch.float32
            pipe=TextToVideoSDPipeline.from_pretrained(runtime/selected['folder'],dtype=dtype,variant='fp16',use_safetensors=True,local_files_only=True)
            pipe.scheduler=DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
            pipe.vae.enable_slicing();pipe.to(device)
            with torch.inference_mode():frames=pipe(r['prompt'],num_inference_steps=preset['steps'],height=preset['height'],width=preset['width'],num_frames=preset['frames'],guidance_scale=7.5,output_type='np').frames[0]
            pixels=(np.clip(frames,0,1)*255).astype(np.uint8)
        args=[imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',str(preset['width'])+'x'+str(preset['height']),'-r',str(preset['fps']),'-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-movflags','frag_keyframe+empty_moov','-f','mp4','pipe:1']
        encoded=subprocess.run(args,input=pixels.tobytes(),capture_output=True,check=True).stdout
        result={'mime':'video/mp4','data':base64.b64encode(encoded).decode(),'width':preset['width'],'height':preset['height'],'frames':len(pixels),'fps':preset['fps'],'duration':len(pixels)/preset['fps']}
        if selected['id']=='ltx-video-2b':
            import mlx.core as mx
            result['peakMemoryGB']=round(mx.get_peak_memory()/1024**3,2)
result.update(seed=r['seed'],kind=r['kind'])
print(json.dumps(result))
