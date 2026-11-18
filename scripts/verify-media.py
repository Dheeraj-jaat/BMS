"""Verify selected Hugging Face files against the pinned revision's hashes."""
import fnmatch, hashlib, json, pathlib, sys, urllib.request
root=pathlib.Path(__file__).resolve().parents[1]
catalog=json.loads((root/'packages/media/models.json').read_text())
model=next((m for m in catalog if m['id']==sys.argv[1]),None) or next(m for m in catalog if m['kind']==sys.argv[1])
url='https://huggingface.co/api/models/'+model['repo']+'/revision/'+model['revision']+'?blobs=true'
data=json.load(urllib.request.urlopen(url,timeout=60))
assert data['sha']==model['revision']
verified=[]
for item in data['siblings']:
    name=item['rfilename']
    if not any(fnmatch.fnmatch(name,p) for p in model['patterns']):continue
    file=root/'runtime'/model['folder']/name
    if not file.is_file() or file.stat().st_size!=item['size']:raise ValueError('Missing/incomplete: '+name)
    if item.get('lfs'):
        h=hashlib.sha256()
        with file.open('rb') as f:
            while chunk:=f.read(4*1024*1024):h.update(chunk)
        expected=item['lfs']['sha256']
    else:
        h=hashlib.sha1(b'blob '+str(item['size']).encode()+b'\0'+file.read_bytes());expected=item['blobId']
    if h.hexdigest()!=expected:raise ValueError('Hash mismatch: '+name)
    verified.append({'file':name,'size':item['size'],'hash':expected})
record={'revision':model['revision'],'repo':model['repo'],'verified':verified,'tested':False}
(root/'runtime'/model['folder']/'verified.json').write_text(json.dumps(record,indent=2))
(root/'project/evidence'/('media-'+model['id']+'-integrity.json')).write_text(json.dumps(record,indent=2))
print('Verified',model['kind'],len(verified),'files; generation test still required.')
