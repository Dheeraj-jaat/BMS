"""Extract bounded plain text locally; no document scripts, URLs or attachments run."""
import base64, contextlib, io, json, logging, resource, sys, zipfile
from xml.etree import ElementTree as ET

LIMIT = 200000
class ImportIssue(Exception):pass

def extract(kind, raw):
    if not raw or len(raw)>5*1024**2:raise ImportIssue('size')
    chunks=[]; count=0
    def append(text):
        nonlocal count
        count+=len(text)
        if count>LIMIT:raise ImportIssue('text_limit')
        chunks.append(text)
    if kind=='pdf':
        if not raw.startswith(b'%PDF-'):raise ImportIssue('invalid')
        from pypdf import PdfReader, apply_configuration
        # Decompression, object traversal and form expansion are bounded before extraction.
        with apply_configuration(
            maximum_declared_stream_length=8*1024**2,
            array_based_stream_maximum_output_length=8*1024**2,
            zlib_maximum_output_length=8*1024**2,
            lzw_maximum_output_length=8*1024**2,
            run_length_maximum_output_length=8*1024**2,
            jbig2_maximum_output_length=8*1024**2,
            brotli_maximum_output_length=8*1024**2,
            stream_decoding_work_maximum_length=16*1024**2,
            stream_parsing_work_maximum_count=100000,
            page_tree_maximum_entries=1000,
            page_tree_maximum_page_entries=10000,
            xform_maximum_invocations_per_extraction=100,
            jbig2dec_binary=None,
        ):
            reader=PdfReader(io.BytesIO(raw),strict=True)
            if reader.is_encrypted:raise ImportIssue('encrypted')
            if len(reader.pages)>100:raise ImportIssue('pages')
            empty=0
            for index,page in enumerate(reader.pages):
                content=page.get_contents()
                if content and len(content.get_data())>2*1024**2:raise ImportIssue('complex')
                text=page.extract_text().strip()
                if not text:empty+=1
                else:append(f'[Page {index+1}]\n{text}\n\n')
            metadata={'pages':len(reader.pages),'emptyPages':empty}
    elif kind=='docx':
        with zipfile.ZipFile(io.BytesIO(raw)) as archive:
            entries=archive.infolist()
            if len(entries)>2000 or sum(e.file_size for e in entries)>20*1024**2:raise ImportIssue('complex')
            if any(e.flag_bits&1 for e in entries):raise ImportIssue('encrypted')
            if archive.getinfo('word/document.xml').file_size>5*1024**2:raise ImportIssue('complex')
            xml=archive.read('word/document.xml').decode('utf-8-sig')
            # Reject DTD/entity declarations before parsing; never resolve relationships.
            if '<!DOCTYPE' in xml.upper() or '<!ENTITY' in xml.upper():raise ImportIssue('invalid')
            tree=ET.fromstring(xml)
            ns='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
            if tree.tag!=ns+'document':raise ImportIssue('invalid')
            for paragraph in tree.iter(ns+'p'):
                text=''.join(n.text or '' if n.tag==ns+'t' else '\t' if n.tag==ns+'tab' else '\n' if n.tag in (ns+'br',ns+'cr') else '' for n in paragraph.iter())
                if text.strip():append(text+'\n')
            metadata={}
    else:raise ImportIssue('format')
    text=''.join(chunks).strip()
    if not text:raise ImportIssue('empty')
    if '\0' in text:raise ImportIssue('invalid')
    return {'text':text,**metadata}

if __name__=='__main__':
    resource.setrlimit(resource.RLIMIT_CPU,(20,20))
    logging.disable(logging.CRITICAL)
    try:
        request=json.loads(sys.stdin.read(7*1024**2))
        raw=base64.b64decode(request['data'],validate=True)
        with contextlib.redirect_stdout(sys.stderr):result=extract(request['format'],raw)
    except ImportIssue as error:result={'error':str(error)}
    except Exception:result={'error':'invalid'}
    print(json.dumps(result,ensure_ascii=False))
