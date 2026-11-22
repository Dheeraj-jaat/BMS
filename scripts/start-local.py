#!/usr/bin/env python3
"""Start/reuse the loopback workspace without exposing its session secret."""
import argparse
import contextlib
import fcntl
import json
import os
import pathlib
import re
import shutil
import stat
import subprocess
import time
import urllib.error
import urllib.request
import urllib.parse

# Loopback authentication must not travel through an environment-configured proxy.
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))


def connection(session):
    try:
        url = json.loads(session.read_text())['url']
        parts = urllib.parse.urlsplit(url)
        if (parts.scheme != 'http' or parts.hostname != '127.0.0.1' or not parts.port
                or parts.username or parts.password or parts.query or parts.path != '/'
                or not re.fullmatch(r'[a-f0-9]{64}', parts.fragment)):
            return None
        base = f'http://127.0.0.1:{parts.port}'
        headers = {'Authorization': 'Bearer ' + parts.fragment}
        try:
            with opener.open(urllib.request.Request(base+'/api/health', headers=headers), timeout=2) as response:
                if response.status == 200 and json.load(response).get('service') == 'AI_CORE':
                    return url, base, parts.fragment
        except urllib.error.HTTPError as error:
            error.close()
            if error.code != 404:
                return None
            # Reuse an older running build without discarding an unlocked session.
            with opener.open(urllib.request.Request(base+'/api/state', headers=headers), timeout=5) as response:
                if response.status == 200 and isinstance(json.load(response).get('unlocked'), bool):
                    return url, base, parts.fragment
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
        if isinstance(error, urllib.error.HTTPError):
            error.close()
        return None


@contextlib.contextmanager
def launcher_lock(data, timeout=30):
    data.mkdir(parents=True, exist_ok=True, mode=0o700)
    fd = os.open(data/'launcher.lock', os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
    try:
        if not stat.S_ISREG(os.fstat(fd).st_mode):
            raise RuntimeError('The launcher lock is not a regular file.')
        deadline = time.monotonic()+timeout
        while True:
            try:
                fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except BlockingIOError:
                if time.monotonic() >= deadline:
                    raise RuntimeError('Another launch or stop is still finishing. Wait a moment and retry.')
                time.sleep(0.1)
        yield
    finally:
        # Keep the lock file: unlinking it would allow a second inode/lock race.
        os.close(fd)


def main(argv=None, root=None):
    root = root or pathlib.Path(__file__).resolve().parents[1]
    runtime = root/'runtime'
    data = runtime/'user'
    session = data/'session.json'
    parser = argparse.ArgumentParser()
    parser.add_argument('--no-open', action='store_true')
    parser.add_argument('--stop', action='store_true')
    args = parser.parse_args(argv)
    with launcher_lock(data):
        existing = connection(session)
        if args.stop:
            if existing:
                req = urllib.request.Request(existing[1]+'/api/shutdown', data=b'{}', headers={
                    'Authorization': 'Bearer '+existing[2], 'Content-Type': 'application/json'})
                with opener.open(req, timeout=5) as response:
                    if response.status != 200:
                        raise RuntimeError('The workspace could not be stopped safely.')
                # The service exits after its shutdown hooks. Serialize a quick Stop/Start.
                time.sleep(1.25)
                if connection(session):
                    raise RuntimeError('The workspace is still stopping. Wait a moment and retry.')
                print('AI_CORE stopped. Encrypted profiles remain on disk; temporary sessions are discarded.')
            else:
                print('No running AI_CORE browser workspace was found.')
            return
        if not existing:
            node = shutil.which('node')
            if not node:
                raise RuntimeError('Node.js 22 or newer is required. Install it, then retry.')
            version = subprocess.run([node, '--version'], capture_output=True, text=True, timeout=5, check=True).stdout.strip()
            if not re.fullmatch(r'v\d+\.\d+\.\d+', version) or int(version[1:].split('.')[0]) < 22:
                raise RuntimeError('Node.js 22 or newer is required. Update Node.js, then retry.')
            fd = os.open(runtime/'workspace.log', os.O_WRONLY | os.O_CREAT | os.O_APPEND | os.O_NOFOLLOW, 0o600)
            env = {**os.environ, 'AI_CORE_DATA': str(data), 'AI_CORE_RUNTIME': str(runtime)}
            env.pop('AI_CORE_LAUNCHER', None)
            with os.fdopen(fd, 'ab') as log:
                child = subprocess.Popen([node, str(root/'apps/command-center/server.mjs')], cwd=root,
                    env=env, stdin=subprocess.DEVNULL, stdout=log, stderr=log, start_new_session=True)
            deadline = time.monotonic()+15
            while time.monotonic() < deadline:
                existing = connection(session)
                if existing:
                    break
                if child.poll() is not None:
                    raise RuntimeError('AI_CORE exited during startup. See runtime/workspace.log.')
                time.sleep(0.25)
            if not existing:
                # Reap only this launch's child, so a later retry cannot create an orphan duplicate.
                child.terminate()
                try:
                    child.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    child.kill()
                    child.wait(timeout=5)
                raise RuntimeError('Startup did not finish. See runtime/workspace.log. No profile was changed.')
        if not args.no_open:
            subprocess.run(['/usr/bin/open', existing[0]], check=True)
    print('AI_CORE is ready in your browser. Use Stop AI_CORE.command to stop it safely.')


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        if isinstance(error, urllib.error.HTTPError):
            error.close()
        # Exception strings from URL/subprocess failures can contain the private session URL.
        raise SystemExit('AI_CORE could not finish this launch. Check the project is available and retry; see runtime/workspace.log.') from None
    except RuntimeError as error:
        raise SystemExit(str(error)) from None
