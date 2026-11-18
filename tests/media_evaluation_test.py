import base64,io,json,pathlib,random,shutil,subprocess,sys,tempfile,unittest
from PIL import Image

class EvaluationReadinessTests(unittest.TestCase):
    def run_evaluation(self,valid):
        with tempfile.TemporaryDirectory() as folder:
            root=pathlib.Path(folder)
            for name in ['scripts','packages/media','runtime/model','runtime/media-venv/bin','project/evidence']:(root/name).mkdir(parents=True,exist_ok=True)
            shutil.copy2(pathlib.Path(__file__).resolve().parents[1]/'scripts/evaluate-media.py',root/'scripts/evaluate-media.py')
            (root/'runtime/media-venv/bin/python').symlink_to(sys.executable)
            fast={'id':'fast','width':16,'height':16,'steps':4};detail={**fast,'id':'detail','width':32}
            (root/'packages/media/models.json').write_text(json.dumps([{'id':'fixture','kind':'image','revision':'pinned','folder':'model','presets':[fast,detail]}]))
            marker=root/'runtime/model/verified.json';marker.write_text(json.dumps({'revision':'pinned','tested':True,'testedPresets':['fast','detail'],'testedSettings':{'fast':fast,'detail':detail}}))
            if valid:
                rng=random.Random(42);image=Image.frombytes('RGB',(16,16),rng.randbytes(16*16*3));b=io.BytesIO();image.save(b,format='PNG')
                payload=json.dumps({'mime':'image/png','data':base64.b64encode(b.getvalue()).decode()})
            else:payload='not JSON'
            (root/'scripts/generate-image.py').write_text('print('+repr(payload)+')')
            bootstrap="import io,runpy,sys,urllib.request; urllib.request.urlopen=lambda *a,**k:io.BytesIO(b'{\"models\":[]}'); sys.argv=['evaluate-media.py','fixture','fast']; runpy.run_path('scripts/evaluate-media.py',run_name='__main__')"
            result=subprocess.run([sys.executable,'-c',bootstrap],cwd=root,capture_output=True,text=True,timeout=10)
            saved=json.loads(marker.read_text())
            self.assertEqual(saved['testedSettings']['detail'],detail,'another preset must retain readiness')
            if valid:
                self.assertEqual(result.returncode,0,result.stderr)
                self.assertEqual(saved['testedSettings']['fast'],fast)
                self.assertTrue((root/'project/evidence/media-fixture-fast-generation.json').exists())
            else:
                self.assertNotEqual(result.returncode,0)
                self.assertNotIn('fast',saved['testedPresets'])
                self.assertNotIn('fast',saved['testedSettings'])
                self.assertTrue((root/'project/evidence/media-fixture-fast-failure.json').exists())
    def test_failed_recheck_revokes_only_the_tested_preset(self):self.run_evaluation(False)
    def test_successful_recheck_restores_readiness_after_validation(self):self.run_evaluation(True)

if __name__=='__main__':unittest.main()
