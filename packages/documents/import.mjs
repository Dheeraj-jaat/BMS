import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn,execFile} from 'node:child_process';
const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const RUNTIME=path.resolve(process.env.AI_CORE_RUNTIME || path.join(ROOT,'runtime'));
const ERRORS={size:'Choose a PDF or DOCX up to 5 MB.',format:'Choose a PDF or DOCX file.',invalid:'This document could not be read. Try exporting a fresh PDF, DOCX or text file.',encrypted:'Password-protected documents are not supported. Import an unlocked copy.',pages:'PDF imports support up to 100 pages.',complex:'This document is too complex for local text import. Split it into smaller files.',text_limit:'Extracted text exceeds 200,000 characters. Split the document into smaller files.',empty:'No readable text was found. Scanned PDFs need OCR, which is not available yet.'};

export function validateImport(input){
  if(typeof input?.name!=='string'||input.name.length>190||/[\x00-\x1f]/.test(input.name)||! /\.(pdf|docx)$/i.test(input.name))throw new Error(ERRORS.format);
  if(typeof input.data!=='string'||!input.data.length||input.data.length>Math.ceil(5*1024**2/3)*4)throw new Error(ERRORS.size);
  const raw=Buffer.from(input.data,'base64');
  if(raw.length>5*1024**2||raw.toString('base64')!==input.data)throw new Error(ERRORS.size);
  return input.name.split('.').at(-1).toLowerCase();
}
export function extractDocument(input,signal){
  const format=validateImport(input);signal.throwIfAborted();
  return new Promise((resolve,reject)=>{
    let output='',size=0,failure=null,checking=false,closed=false;
    const child=spawn(path.join(RUNTIME,'media-venv/bin/python'),[path.join(ROOT,'scripts/extract-document.py')],{cwd:ROOT,detached:true,stdio:['pipe','pipe','pipe']});
    const kill=()=>{if(closed)return;try{process.kill(-child.pid,'SIGKILL');}catch{}};
    const abort=()=>{failure=new Error('Import cancelled. No document was saved.');kill();};
    const timeout=setTimeout(()=>{failure=new Error('Import timed out. Try a smaller document.');kill();},30000);
    // macOS does not support RLIMIT_AS/DATA. Monitor RSS independently of the parser.
    const monitor=setInterval(()=>{
      if(checking||!child.pid)return;checking=true;
      execFile('/bin/ps',['-o','rss=','-p',String(child.pid)],{timeout:1500},(error,rss)=>{
        checking=false;
        if(!error && Number(rss.trim())>512*1024){failure=new Error(ERRORS.complex);kill();}
      });
    },500);
    signal.addEventListener('abort',abort,{once:true});
    child.on('error',()=>{failure=new Error('Local document reader is unavailable. Install the project document runtime.');});
    child.stdin.on('error',()=>{});child.stderr.resume();
    child.stdout.setEncoding('utf8');
    child.stdout.on('data',chunk=>{size+=Buffer.byteLength(chunk);if(size>1024*1024){failure=new Error(ERRORS.text_limit);kill();}else output+=chunk;});
    child.on('close',code=>{
      closed=true;
      clearTimeout(timeout);clearInterval(monitor);signal.removeEventListener('abort',abort);
      if(signal.aborted)return reject(new Error('Import cancelled. No document was saved.'));
      if(failure)return reject(failure);
      if(code!==0)return reject(new Error(ERRORS.complex));
      try{
        const result=JSON.parse(output);
        if(result.error)throw new Error(ERRORS[result.error] || ERRORS.invalid);
        if(typeof result.text!=='string'||!result.text.trim()||result.text.length>200000||result.text.includes('\0'))throw new Error(ERRORS.invalid);
        resolve({...result,name:input.name+'.txt'});
      }catch(error){reject(error instanceof SyntaxError?new Error(ERRORS.invalid):error);}
    });
    if(signal.aborted)abort();
    child.stdin.end(JSON.stringify({format,data:input.data}));
  });
}
