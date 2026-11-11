#!/usr/bin/env python3
"""Start/reuse the loopback workspace without exposing its session secret."""
import argparse, json, os, pathlib, shutil, subprocess, time, urllib.request, urllib.parse

root = pathlib.Path(__file__).resolve().parents[1]
runtime = root / 'runtime'
data = runtime / 'user'
session = data / 'session.json'
parser = argparse.ArgumentParser()
parser.add_argument('--no-open', action='store_true')
parser.add_argument('--stop', action='store_true')
args = parser.parse_args()

def connection():
    try:
        url = json.loads(session.read_text())['url']
        parts = urllib.parse.urlsplit(url)
        if parts.scheme != 'http' or parts.hostname != '127.0.0.1' or not parts.port or len(parts.fragment) != 64:
            return None
        base = f'http://127.0.0.1:{parts.port}'
        req = urllib.request.Request(base+'/api/state', headers={'Authorization':'Bearer '+parts.fragment})
        with urllib.request.urlopen(req, timeout=5) as response:
            if response.status == 200: return url,base,parts.fragment
    except (OSError, ValueError, KeyError):
        return None

existing = connection()
if args.stop:
    if existing:
        req=urllib.request.Request(existing[1]+'/api/shutdown',data=b'{}',headers={'Authorization':'Bearer '+existing[2],'Content-Type':'application/json'})
        with urllib.request.urlopen(req,timeout=5) as response:
            if response.status != 200: raise SystemExit('The workspace could not be stopped safely.')
        print('AI_CORE stopped. Encrypted profiles remain on disk; temporary sessions are discarded.')
    else:
        print('No running AI_CORE browser workspace was found.')
    raise SystemExit(0)

if not existing:
    node = shutil.which('node')
    if not node: raise SystemExit('Node.js 22 or newer is required. Install it, then retry.')
    data.mkdir(parents=True, exist_ok=True, mode=0o700)
    log_path=runtime/'workspace.log'
    fd=os.open(log_path,os.O_WRONLY|os.O_CREAT|os.O_APPEND,0o600)
    env={**os.environ,'AI_CORE_DATA':str(data),'AI_CORE_RUNTIME':str(runtime)}
    env.pop('AI_CORE_LAUNCHER',None)
    with os.fdopen(fd,'ab') as log:
        child=subprocess.Popen([node,str(root/'apps/command-center/server.mjs')],cwd=root,env=env,stdin=subprocess.DEVNULL,stdout=log,stderr=log,start_new_session=True)
    for _ in range(40):
        existing=connection()
        if existing: break
        if child.poll() is not None: raise SystemExit('AI_CORE exited during startup. See runtime/workspace.log.')
        time.sleep(0.25)
    if not existing: raise SystemExit('Startup did not finish. See runtime/workspace.log; no profile was changed.')
if not args.no_open:
    subprocess.run(['/usr/bin/open',existing[0]],check=True)
print('AI_CORE is ready in your browser. Use Stop AI_CORE.command to stop it safely.')
