import hashlib, pathlib, sys, tempfile, unittest
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'scripts'))
from download_space import required_space, CHUNK_SIZE

class DownloadSpaceTests(unittest.TestCase):
    def test_resume_retains_assembly_budget_and_rejects_wrong_sized_parts(self):
        with tempfile.TemporaryDirectory() as folder:
            root=pathlib.Path(folder)
            items=[{'rfilename':'one','size':CHUNK_SIZE+7},{'rfilename':'two','size':11}]
            self.assertEqual(required_space(root,items,reserve=99),99+2*(CHUNK_SIZE+7)+11)
            staging=root/'.ranges'/hashlib.sha256(b'one').hexdigest();staging.mkdir(parents=True)
            with (staging/'0').open('wb') as output:output.truncate(CHUNK_SIZE)
            (staging/'1').write_bytes(b'wrong')
            self.assertEqual(required_space(root,items,reserve=99),99+7+11+CHUNK_SIZE+7)
            (staging/'1').write_bytes(b'1234567')
            self.assertEqual(required_space(root,items,reserve=99),99+11+CHUNK_SIZE+7)
            self.assertEqual(required_space(root,items,verified={'one'},reserve=99),99+22)
            self.assertEqual(required_space(root,items,verified={'one','two'},reserve=99),99)

if __name__=='__main__':unittest.main()
