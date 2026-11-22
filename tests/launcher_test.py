import importlib.util
import io
import urllib.error
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch, MagicMock

SCRIPT = pathlib.Path(__file__).resolve().parents[1]/'scripts/start-local.py'
spec = importlib.util.spec_from_file_location('aicore_launcher', SCRIPT)
launcher = importlib.util.module_from_spec(spec)
spec.loader.exec_module(launcher)

FAKE_NODE = r'''
import http.server, json, os, pathlib, secrets, sys, threading, time
if '--version' in sys.argv:
    print('v22.0.0')
    raise SystemExit(0)
data=pathlib.Path(os.environ['AI_CORE_DATA'])
with (data/'spawn-count').open('a') as f: f.write('spawn\n')
(data/'owned-test-pid').write_text(str(os.getpid()))
time.sleep(0.4)
token=secrets.token_hex(32)
class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        if self.headers.get('Authorization')!='Bearer '+token:
            self.send_response(401); self.end_headers(); return
        self.send_response(200); self.end_headers(); self.wfile.write(b'{"service":"AI_CORE"}')
    def do_POST(self):
        if self.path!='/api/shutdown' or self.headers.get('Authorization')!='Bearer '+token:
            self.send_response(401); self.end_headers(); return
        self.send_response(200); self.end_headers(); self.wfile.write(b'{}')
        threading.Thread(target=server.shutdown,daemon=True).start()
server=http.server.HTTPServer(('127.0.0.1',0),Handler)
(data/'session.json').write_text(json.dumps({'url':'http://127.0.0.1:'+str(server.server_port)+'/#'+token}))
server.serve_forever()
server.server_close()
'''

class LauncherTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory(prefix='aicore-launcher-test-')
        self.root=pathlib.Path(self.temp.name)
        self.data=self.root/'runtime/user'
        self.bin=self.root/'bin';self.bin.mkdir()
        node=self.bin/'node';node.write_text('#!'+sys.executable+'\n'+FAKE_NODE);node.chmod(0o700)
        self.env={**os.environ,'PATH':str(self.bin)+os.pathsep+os.environ['PATH']}
        self.runner='import importlib.util,pathlib,sys; s=importlib.util.spec_from_file_location("launcher",sys.argv[1]); m=importlib.util.module_from_spec(s);s.loader.exec_module(m);m.main(sys.argv[3:],pathlib.Path(sys.argv[2]))'
    def run_launcher(self,*args):
        return subprocess.Popen([sys.executable,'-c',self.runner,str(SCRIPT),str(self.root),*args],env=self.env,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    def result(self,child):
        stdout,stderr=child.communicate(timeout=35)
        self.assertEqual(child.returncode,0,stderr)
        self.assertNotIn('http://',stdout+stderr)
        self.assertNotRegex(stdout+stderr,r'[a-f0-9]{64}')
        return stdout
    def tearDown(self):
        if (self.data/'session.json').exists() and launcher.connection(self.data/'session.json'):
            self.result(self.run_launcher('--stop'))
        self.temp.cleanup()
    def test_concurrent_starts_reuse_one_service_and_stop_start_is_serialized(self):
        children=[self.run_launcher('--no-open') for _ in range(3)]
        for child in children:self.result(child)
        self.assertEqual((self.data/'spawn-count').read_text().count('spawn'),1)
        first=(self.data/'session.json').read_bytes()
        self.result(self.run_launcher('--no-open'))
        self.assertEqual((self.data/'session.json').read_bytes(),first)
        self.result(self.run_launcher('--stop'))
        self.assertIsNone(launcher.connection(self.data/'session.json'))
        self.result(self.run_launcher('--no-open'))
        self.assertEqual((self.data/'spawn-count').read_text().count('spawn'),2)
    def test_lock_timeout_and_release(self):
        with launcher.launcher_lock(self.data):
            with self.assertRaisesRegex(RuntimeError,'Another launch'):
                with launcher.launcher_lock(self.data,timeout=.15):pass
        with launcher.launcher_lock(self.data,timeout=.15):pass
    def test_symlink_lock_is_rejected_without_touching_target(self):
        self.data.mkdir(parents=True);target=self.root/'keep';target.write_text('unchanged');(self.data/'launcher.lock').symlink_to(target)
        with self.assertRaises(OSError):
            with launcher.launcher_lock(self.data):pass
        self.assertEqual(target.read_text(),'unchanged')
    def test_malformed_or_remote_sessions_are_never_contacted(self):
        self.data.mkdir(parents=True);session=self.data/'session.json'
        values=['https://example.com/#'+'a'*64,'http://127.0.0.1:1234/?token=x#'+'a'*64,'http://user@127.0.0.1:1234/#'+'a'*64,'http://127.0.0.1:1234/#not-a-token',None,{}]
        with patch.object(launcher.opener,'open',side_effect=AssertionError('must not connect')):
            for value in values:
                session.write_text(json.dumps({'url':value}));self.assertIsNone(launcher.connection(session))
    def test_old_node_is_rejected_before_service_start(self):
        with patch.object(launcher.shutil,'which',return_value='node'),patch.object(launcher.subprocess,'run',return_value=subprocess.CompletedProcess([],0,'v18.0.0\n','')),patch.object(launcher.subprocess,'Popen',side_effect=AssertionError('must not start')):
            with self.assertRaisesRegex(RuntimeError,'22 or newer'):launcher.main(['--no-open'],self.root)
        self.assertFalse((self.data/'session.json').exists())

    def test_old_service_can_be_reused_without_restarting_it(self):
        self.data.mkdir(parents=True);session=self.data/'session.json';url='http://127.0.0.1:1234/#'+'a'*64
        session.write_text(json.dumps({'url':url}))
        response=io.BytesIO(b'{"unlocked": false}');response.status=200
        with patch.object(launcher.opener,'open',side_effect=[urllib.error.HTTPError('local',404,'not found',{},None),response]) as request:
            self.assertEqual(launcher.connection(session)[0],url);self.assertEqual(request.call_count,2)
        with patch.object(launcher.opener,'open',side_effect=urllib.error.HTTPError('local',401,'denied',{},None)) as request:
            self.assertIsNone(launcher.connection(session));self.assertEqual(request.call_count,1)
    def test_early_exit_reports_failure_without_claiming_ready(self):
        child=MagicMock();child.poll.return_value=1
        with patch.object(launcher,'connection',return_value=None),patch.object(launcher.subprocess,'Popen',return_value=child),patch.object(launcher.subprocess,'run',return_value=subprocess.CompletedProcess([],0,'v22.0.0','')):
            with self.assertRaisesRegex(RuntimeError,'exited during startup'):launcher.main(['--no-open'],self.root)
        child.terminate.assert_not_called()
    def test_startup_timeout_reaps_only_the_child_it_started(self):
        child=MagicMock();child.wait.side_effect=[subprocess.TimeoutExpired('test child',5),0]
        with patch.object(launcher,'connection',return_value=None),patch.object(launcher.subprocess,'Popen',return_value=child),patch.object(launcher.subprocess,'run',return_value=subprocess.CompletedProcess([],0,'v22.0.0','')),patch.object(launcher.time,'monotonic',side_effect=[0,0,16]):
            with self.assertRaisesRegex(RuntimeError,'Startup did not finish'):launcher.main(['--no-open'],self.root)
        child.terminate.assert_called_once();child.kill.assert_called_once();self.assertEqual(child.wait.call_count,2)

if __name__=='__main__':unittest.main()
