"""Actual generation and format tests; only then mark the pinned media model ready."""
import base64, datetime, io, json, os, pathlib, signal, subprocess, sys, time, urllib.request, wave
root=pathlib.Path(__file__).resolve().parents[1]
catalog=json.loads((root/'packages/media/models.json').read_text())
model=next((m for m in catalog if m['id']==sys.argv[1]),None) or next(m for m in catalog if m['kind']==sys.argv[1])
kind=model['kind'];preset=next(p for p in model['presets'] if p['id']==sys.argv[2]) if len(sys.argv)>2 else model['presets'][0]
marker=root/'runtime'/model['folder']/'verified.json';record=json.loads(marker.read_text());assert record['revision']==model['revision']
# Rechecking a preset revokes its prior readiness until the new run passes.
previous=record.get('testedPresets',[model['presets'][0]['id']] if record.get('tested') else [])
record['testedPresets']=[name for name in previous if name!=preset['id']]
record.setdefault('testedSettings',{}).pop(preset['id'],None)
record['tested']=bool(record['testedPresets'])
def save_marker():
    temp=marker.with_suffix('.tmp');temp.write_text(json.dumps(record,indent=2));temp.replace(marker)
save_marker()
def failed(kind,error,traceback):
    evidence={'model':model['id'],'preset':preset,'revision':model['revision'],'passed':False,'error':str(error),'at':datetime.datetime.now(datetime.timezone.utc).isoformat()}
    (root/'project/evidence'/('media-'+model['id']+'-'+preset['id']+'-failure.json')).write_text(json.dumps(evidence,indent=2))
    print('Generation validation failed; this preset remains disabled:',str(error),file=sys.stderr)
sys.excepthook=failed
# Keep the local inference budget to one model. This dedicated port belongs to AI_CORE.
ps=json.load(urllib.request.urlopen('http://127.0.0.1:11439/api/ps'))
for loaded in ps.get('models',[]):
    req=urllib.request.Request('http://127.0.0.1:11439/api/generate',data=json.dumps({'model':loaded['name'],'keep_alive':0}).encode(),headers={'Content-Type':'application/json'})
    urllib.request.urlopen(req,timeout=30).read()
prompt={'image':'A red ceramic mug on a blue wooden table, natural window light','music':'A gentle instrumental piano melody, slow tempo, warm acoustic sound','video':'A small paper boat floating slowly on calm water, fixed camera'}[kind]
worker=root/'scripts'/('generate-image.py' if kind=='image' else 'generate-media.py')
start=time.monotonic();child=subprocess.Popen([str(root/'runtime/media-venv/bin/python'),str(worker)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,start_new_session=True,cwd=root)
try:stdout,stderr=child.communicate(json.dumps({'kind':kind,'model':model['id'],'preset':preset['id'],'prompt':prompt,'seed':42}),timeout=540)
except BaseException:
    try:os.killpg(child.pid,signal.SIGKILL)
    except ProcessLookupError:pass
    child.wait();raise
if child.returncode:
    # The evaluator only uses its fixed public synthetic prompt, never user content.
    print(stderr[-6000:]);raise RuntimeError('Local worker exited with code '+str(child.returncode))
data=json.loads(stdout);raw=base64.b64decode(data['data']);assert len(raw)>100
if kind=='image':
    from PIL import Image,ImageStat
    im=Image.open(io.BytesIO(raw));assert im.size==(preset['width'],preset['height']);assert max(ImageStat.Stat(im).stddev)>10
    extension='png'
elif kind=='music':
    import numpy as np
    with wave.open(io.BytesIO(raw)) as audio:
        assert audio.getframerate()==32000;assert audio.getnframes()/32000>=preset['tokens']/50-1
        samples=np.frombuffer(audio.readframes(audio.getnframes()),dtype='<i2');assert np.std(samples)>50
    extension='wav'
else:
    assert raw[4:8]==b'ftyp';extension='mp4'
    import imageio_ffmpeg, numpy as np
    decoded=subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-i','pipe:0','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],input=raw,capture_output=True,check=True,timeout=30).stdout
    frames=np.frombuffer(decoded,dtype=np.uint8).reshape(-1,preset['height'],preset['width'],3)
    assert len(frames)==preset['frames'] and np.std(frames)>10
    assert np.mean(np.abs(frames[0].astype(float)-frames[-1].astype(float)))>0.5, 'Video has no detectable motion'
artifacts=root/'runtime/test-media';artifacts.mkdir(exist_ok=True);(artifacts/(model['id']+'-'+preset['id']+'.'+extension)).write_bytes(raw)
record['tested']=True;record['testedPresets']=sorted(set(record['testedPresets']+[preset['id']]))
record.setdefault('testedSettings',{})[preset['id']]=preset
record['test']={'model':model['id'],'preset':preset,'revision':model['revision'],'verifiedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'seed':42,'elapsedSeconds':round(time.monotonic()-start,2),'bytes':len(raw),'mime':data['mime'],'peakMemoryGB':data.get('peakMemoryGB')};save_marker()
(root/'project/evidence'/('media-'+model['id']+'-'+preset['id']+'-generation.json')).write_text(json.dumps(record['test'],indent=2))
print(kind,'generation PASS',record['test'])
