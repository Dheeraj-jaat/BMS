"""Resumable, bounded HTTP range downloader for the pinned media catalog only."""
import socket
_original_getaddrinfo=socket.getaddrinfo
socket.getaddrinfo=lambda host,port,family=0,type=0,proto=0,flags=0:_original_getaddrinfo(host,port,socket.AF_INET,type,proto,flags)
import concurrent.futures, fnmatch, hashlib, json, os, pathlib, shutil, sys, threading, time, urllib.request
root=pathlib.Path(__file__).resolve().parents[1]
manifest_target=None
status_file=None
def publish(status,percent):
    if status_file is None:return
    status_file.parent.mkdir(parents=True,exist_ok=True)
    temp=status_file.with_suffix('.tmp')
    temp.write_text(json.dumps({'status':status,'percent':percent,'updatedAt':time.time()*1000}))
    temp.replace(status_file)

if sys.argv[1]=='text':
    import subprocess
    catalog=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {MODELS} from './packages/model-router/router.mjs';console.log(JSON.stringify(MODELS))"],cwd=root))
    model=next(m for m in catalog if m['id']==sys.argv[2]);name,tag=model['id'].split(':');model['kind']=model['id']
    registry='https://registry.ollama.ai/v2/library/'+name
    with urllib.request.urlopen(registry+'/manifests/'+tag,timeout=60) as response: manifest_raw=response.read()
    assert hashlib.sha256(manifest_raw).hexdigest()==model['digest'],'Remote manifest changed; refusing download'
    manifest=json.loads(manifest_raw);destination=root/'runtime/models';destination.mkdir(parents=True,exist_ok=True)
    manifest_target=destination/'manifests/registry.ollama.ai/library'/name/tag
    items=[{'rfilename':'blobs/'+layer['digest'].replace(':','-'),'size':layer['size'],'lfs':{'sha256':layer['digest'].split(':')[1]},'url':registry+'/blobs/'+layer['digest']} for layer in [manifest['config'],*manifest['layers']]]
else:
    model=next(m for m in json.loads((root/'packages/media/models.json').read_text()) if m['kind']==sys.argv[1])
    destination=root/'runtime'/model['folder']; destination.mkdir(parents=True,exist_ok=True)
    api='https://huggingface.co/api/models/'+model['repo']+'/revision/'+model['revision']+'?blobs=true'
    with urllib.request.urlopen(api,timeout=60) as response: metadata=json.load(response)
    assert metadata['sha']==model['revision']
    items=[x for x in metadata['siblings'] if any(fnmatch.fnmatch(x['rfilename'],p) for p in model['patterns'])]
status_file=root/'runtime/install-status'/(model['id'].replace(':','_')+'.json')
whole_size=sum(x['size'] for x in items);finished_size=0
publish('downloading',0)
if shutil.disk_usage(root).free < sum(x['size'] for x in items)*2+4*1024**3:raise RuntimeError('Insufficient free space for verified download')
def digest(file,item):
    h=hashlib.sha256() if item.get('lfs') else hashlib.sha1(b'blob '+str(item['size']).encode()+b'\0')
    with file.open('rb') as f:
        while chunk:=f.read(4*1024*1024):h.update(chunk)
    return h.hexdigest()
for item in items:
    name=item['rfilename'];size=item['size'];target=destination/name
    if not target.resolve().is_relative_to(destination.resolve()):raise ValueError('Invalid model path')
    expected=item['lfs']['sha256'] if item.get('lfs') else item['blobId']
    if target.is_file() and target.stat().st_size==size and digest(target,item)==expected:
        finished_size+=size;publish('downloading',100*finished_size/whole_size)
        print('Verified existing',name,flush=True);continue
    target.parent.mkdir(parents=True,exist_ok=True)
    staging=destination/'.ranges'/hashlib.sha256(name.encode()).hexdigest();staging.mkdir(parents=True,exist_ok=True)
    step=4*1024*1024;count=(size+step-1)//step;completed=0;lock=threading.Lock()
    url=item.get('url') or 'https://huggingface.co/'+model['repo']+'/resolve/'+model['revision']+'/'+name
    print('Downloading',name,round(size/1e6),'MB',flush=True)
    def fetch(index):
        global completed
        start=index*step;end=min(size,start+step)-1;part=staging/str(index);length=end-start+1
        if not part.is_file() or part.stat().st_size!=length:
            for attempt in range(8):
                try:
                    req=urllib.request.Request(url,headers={'Range':f'bytes={start}-{end}','User-Agent':'AI_CORE-local-installer/0.1'})
                    with urllib.request.urlopen(req,timeout=45) as response:
                        if response.status==206:
                            if response.headers.get('Content-Range')!=f'bytes {start}-{end}/{size}':raise ValueError('Wrong byte range')
                        elif response.status!=200 or start!=0 or length!=size:raise ValueError('Server did not honor bounded range')
                        data=response.read(length+1)
                    if len(data)!=length:raise ValueError('Incomplete byte range')
                    temp=part.with_suffix('.tmp');temp.write_bytes(data);temp.replace(part);break
                except Exception as error:
                    if attempt==7:raise RuntimeError('Range download failed for '+name+' ('+type(error).__name__+')') from None
                    time.sleep(min(10,attempt+1))
        with lock:
            completed+=1
            publish('downloading',100*(finished_size+min(size,completed*step))/whole_size)
            if completed%max(1,count//10)==0 or completed==count:print(name,round(100*completed/count),'%',flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:list(pool.map(fetch,range(count)))
    temp=target.with_suffix(target.suffix+'.assembling')
    with temp.open('wb') as output:
        for i in range(count):
            with (staging/str(i)).open('rb') as source:shutil.copyfileobj(source,output)
        output.flush();os.fsync(output.fileno())
    if digest(temp,item)!=expected:raise RuntimeError('Integrity mismatch for '+name+'; model not installed')
    temp.replace(target);shutil.rmtree(staging)
    finished_size+=size;publish('downloading',100*finished_size/whole_size)
    print('Verified',name,flush=True)
if manifest_target:
    manifest_target.parent.mkdir(parents=True,exist_ok=True)
    tmp=manifest_target.with_suffix('.verified-tmp');tmp.write_bytes(manifest_raw);tmp.replace(manifest_target)
publish('downloaded',100)
print('Pinned download complete:',model['kind'],flush=True)
