"""Explicit installation of the reviewed, pinned MLX video engine. Never auto-run."""
import json,pathlib,subprocess,tempfile,shutil
root=pathlib.Path(__file__).resolve().parents[1]
model=next(m for m in json.loads((root/'packages/media/models.json').read_text()) if m['id']=='ltx-video-2b')
commit=model['engineCommit'];destination=root/'runtime/ltx-engine'
def verify(folder):
    head=subprocess.check_output(['git','-C',str(folder),'rev-parse','HEAD'],text=True).strip()
    if head!=commit:raise RuntimeError('Existing engine revision differs; preserve it and review manually')
    subprocess.run(['git','-C',str(folder),'diff','--quiet','HEAD','--'],check=True)
if destination.exists():
    verify(destination)
else:
    temporary=pathlib.Path(tempfile.mkdtemp(prefix='ltx-install-',dir=root/'runtime'))
    try:
        subprocess.run(['git','clone','--no-checkout','https://github.com/baisampayans/ltx-mlx.git',str(temporary/'source')],check=True)
        subprocess.run(['git','-C',str(temporary/'source'),'checkout','--detach',commit],check=True)
        verify(temporary/'source')
        if destination.exists():raise RuntimeError('Destination appeared during installation; refusing replacement')
        (temporary/'source').rename(destination)
    finally:shutil.rmtree(temporary)
print('Pinned local video engine verified:',commit)
