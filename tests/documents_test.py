import base64, io, json, pathlib, subprocess, sys, unittest, zipfile
from pypdf import PdfWriter
from pypdf.generic import DictionaryObject, NameObject, DecodedStreamObject
ROOT=pathlib.Path(__file__).resolve().parents[1]

def pdf(text='The Cedar destination is Osaka.',pages=1,password=None,stream=None):
    writer=PdfWriter()
    for _ in range(pages):
        page=writer.add_blank_page(width=300,height=300)
        font=DictionaryObject({NameObject('/Type'):NameObject('/Font'),NameObject('/Subtype'):NameObject('/Type1'),NameObject('/BaseFont'):NameObject('/Helvetica')})
        page[NameObject('/Resources')]=DictionaryObject({NameObject('/Font'):DictionaryObject({NameObject('/F1'):writer._add_object(font)})})
        content=DecodedStreamObject();content.set_data(stream or f'BT /F1 12 Tf 20 100 Td ({text}) Tj ET'.encode())
        page[NameObject('/Contents')]=writer._add_object(content.flate_encode())
    if password:writer.encrypt(password)
    out=io.BytesIO();writer.write(out);return out.getvalue()

def docx(text='Osaka café 海',xml=None,padding=0):
    out=io.BytesIO()
    with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr('word/document.xml',xml or f'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>{text}</w:t></w:r></w:p></w:body></w:document>')
        if padding:z.writestr('media/unused',b'0'*padding)
    return out.getvalue()

def read(kind,data):
    result=subprocess.run([sys.executable,str(ROOT/'scripts/extract-document.py')],input=json.dumps({'format':kind,'data':base64.b64encode(data).decode()}),capture_output=True,text=True,check=True,timeout=35)
    return json.loads(result.stdout)

class DocumentTests(unittest.TestCase):
    def test_pdf_has_page_labels_and_source_text(self):
        result=read('pdf',pdf(pages=2));self.assertEqual(result['pages'],2);self.assertIn('[Page 2]',result['text']);self.assertIn('Osaka',result['text'])
    def test_docx_preserves_unicode(self):self.assertEqual(read('docx',docx())['text'],'Osaka café 海')
    def test_empty_or_encrypted_pdf_is_not_a_success(self):
        self.assertEqual(read('pdf',pdf(text=''))['error'],'empty')
        self.assertEqual(read('pdf',pdf(password='test-only-password'))['error'],'encrypted')
    def test_malformed_files_are_rejected(self):
        for kind,data in [('pdf',b'%PDF-1.7\nbroken'),('docx',b'not a zip'),('pdf',docx())]:self.assertEqual(read(kind,data)['error'],'invalid')
    def test_page_and_character_limits(self):
        self.assertEqual(read('pdf',pdf(pages=101))['error'],'pages')
        self.assertEqual(read('docx',docx(text='a'*200001))['error'],'text_limit')
    def test_xml_entities_and_zip_expansion_are_rejected(self):
        self.assertEqual(read('docx',docx(xml='<!DOCTYPE x [<!ENTITY leak SYSTEM "file:///etc/passwd">]><x>&leak;</x>'))['error'],'invalid')
        self.assertEqual(read('docx',docx(padding=21*1024**2))['error'],'complex')
    def test_pdf_expansion_is_bounded(self):
        result=read('pdf',pdf(stream=b' '*9*1024**2))
        self.assertIn(result['error'],['invalid','complex'])

if __name__=='__main__':unittest.main()
