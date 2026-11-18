"""Bounded edits of the current preview; pipe input/output, no temporary files."""
import base64,io,json,math,subprocess,sys,wave
from PIL import Image
import imageio_ffmpeg
r=json.load(sys.stdin)
raw=base64.b64decode(r['data'],validate=True)
if len(raw)>4*1024**2:raise ValueError('Preview too large')
kind=r.get('kind');action=r.get('action')
if kind=='image':
    if action not in ['rotate','flip','square']:raise ValueError('Invalid image edit')
    Image.MAX_IMAGE_PIXELS=4_000_000
    im=Image.open(io.BytesIO(raw));im.load()
    if im.width*im.height>4_000_000:raise ValueError('Image too large')
    if action=='rotate':im=im.transpose(Image.Transpose.ROTATE_270)
    elif action=='flip':im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    else:
        size=min(im.size);left=(im.width-size)//2;top=(im.height-size)//2
        im=im.crop((left,top,left+size,top+size))
    out=io.BytesIO();im.save(out,format='PNG');data=out.getvalue()
    result={'mime':'image/png','width':im.width,'height':im.height}
elif kind in ['music','video']:
    if action not in (['trim','normalize'] if kind=='music' else ['trim']):raise ValueError('Invalid media edit')
    args=[imageio_ffmpeg.get_ffmpeg_exe(),'-nostdin','-loglevel','error','-protocol_whitelist','pipe','-i','pipe:0']
    duration=None
    if action=='trim':
        start=r['start'];end=r['end']
        if not all(type(x) in (int,float) and math.isfinite(x) for x in [start,end]) or not 0<=start<end<=30:raise ValueError('Invalid trim range')
        duration=end-start;args+=['-ss',str(start),'-t',str(duration)]
    if kind=='music':
        if action=='normalize':args+=['-af','loudnorm=I=-18:TP=-2:LRA=7']
        args+=['-ac','1','-ar','32000','-c:a','pcm_s16le','-f','wav','pipe:1']
        encoded=subprocess.run(args,input=raw,capture_output=True,timeout=30,check=True).stdout
        # Re-emit WAV with exact sizes (ffmpeg pipe headers may use sentinel lengths).
        with wave.open(io.BytesIO(encoded)) as audio:pcm=audio.readframes(32_000*31)
        out=io.BytesIO()
        with wave.open(out,'wb') as audio:audio.setnchannels(1);audio.setsampwidth(2);audio.setframerate(32000);audio.writeframes(pcm)
        data=out.getvalue();result={'mime':'audio/wav','duration':len(pcm)/64000}
    else:
        args+=['-an','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-movflags','frag_keyframe+empty_moov','-f','mp4','pipe:1']
        data=subprocess.run(args,input=raw,capture_output=True,timeout=30,check=True).stdout
        result={'mime':'video/mp4','duration':duration}
else:raise ValueError('Invalid preview kind')
if len(data)>4*1024**2:raise ValueError('Edited preview too large')
print(json.dumps({**result,'data':base64.b64encode(data).decode()}))
