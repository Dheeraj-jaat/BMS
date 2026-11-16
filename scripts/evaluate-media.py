"""Actual generation and format tests; only then mark the pinned media model ready."""
import base64, datetime, io, json, pathlib, subprocess, sys, time, urllib.request, wave
root=pathlib.Path(__file__).resolve().parents[1];kind=sys.argv[1]
model=next(m for m in json.loads((root/'packages/media/models.json').read_text()) if m['kind']==kind)
marker=root/'runtime'/model['folder']/'verified.json';record=json.loads(marker.read_text());assert record['revision']==model['revision']
# Keep the local inference budget to one model. This dedicated port belongs to AI_CORE.
ps=json.load(urllib.request.urlopen('http://127.0.0.1:11439/api/ps'))
for loaded in ps.get('models',[]):
    req=urllib.request.Request('http://127.0.0.1:11439/api/generate',data=json.dumps({'model':loaded['name'],'keep_alive':0}).encode(),headers={'Content-Type':'application/json'})
    urllib.request.urlopen(req,timeout=30).read()
prompt={'image':'A red ceramic mug on a blue wooden table, natural window light','music':'A gentle instrumental piano melody, slow tempo, warm acoustic sound','video':'A small paper boat floating slowly on calm water, fixed camera'}[kind]
worker=root/'scripts'/('generate-image.py' if kind=='image' else 'generate-media.py')
start=time.monotonic();result=subprocess.run([str(root/'runtime/media-venv/bin/python'),str(worker)],input=json.dumps({'kind':kind,'prompt':prompt,'seed':42}),text=True,capture_output=True,timeout=300,cwd=root)
if result.returncode:
    print(result.stderr[-6000:]);raise SystemExit('Generation failed; model stays disabled')
data=json.loads(result.stdout);raw=base64.b64decode(data['data']);assert len(raw)>100
if kind=='image':
    from PIL import Image,ImageStat
    im=Image.open(io.BytesIO(raw));assert im.size==(512,512);assert max(ImageStat.Stat(im).stddev)>10
    extension='png'
elif kind=='music':
    import numpy as np
    with wave.open(io.BytesIO(raw)) as audio:
        assert audio.getframerate()==32000;assert audio.getnframes()/32000>=4
        samples=np.frombuffer(audio.readframes(audio.getnframes()),dtype='<i2');assert np.std(samples)>50
    extension='wav'
else:
    assert raw[4:8]==b'ftyp';extension='mp4'
    import imageio_ffmpeg, numpy as np
    decoded=subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-i','pipe:0','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],input=raw,capture_output=True,check=True,timeout=30).stdout
    frames=np.frombuffer(decoded,dtype=np.uint8).reshape(-1,256,256,3)
    assert len(frames)==16 and np.std(frames)>10
    assert np.mean(np.abs(frames[0].astype(float)-frames[-1].astype(float)))>0.5, 'Video has no detectable motion'
artifacts=root/'runtime/test-media';artifacts.mkdir(exist_ok=True);(artifacts/(kind+'.'+extension)).write_bytes(raw)
record['tested']=True;record['test']={'model':model['id'],'revision':model['revision'],'verifiedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'seed':42,'elapsedSeconds':round(time.monotonic()-start,2),'bytes':len(raw),'mime':data['mime']};marker.write_text(json.dumps(record,indent=2))
(root/'project/evidence'/('media-'+kind+'-generation.json')).write_text(json.dumps(record['test'],indent=2))
print(kind,'generation PASS',record['test'])
