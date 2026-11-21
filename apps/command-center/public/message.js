// A deliberately small fenced-code reader. Everything else remains literal text.
export function messageParts(text) {
  const parts=[], openings=/^ {0,3}(`{3,}|~{3,})([^\r\n]*)\r?\n/gm;
  let cursor=0, match;
  while((match=openings.exec(text))){
    const fence=match[1];
    if(fence[0]==='`' && match[2].includes('`'))continue;
    const closing=new RegExp('^ {0,3}'+fence[0]+'{'+fence.length+',}[ \\t]*(?:\\r?\\n|$)','gm');
    closing.lastIndex=openings.lastIndex;
    const end=closing.exec(text);if(!end)continue;
    if(match.index>cursor)parts.push({type:'text',text:text.slice(cursor,match.index)});
    parts.push({type:'code',text:text.slice(openings.lastIndex,end.index),language:match[2].trim()});
    cursor=closing.lastIndex;openings.lastIndex=cursor;
  }
  if(cursor<text.length)parts.push({type:'text',text:text.slice(cursor)});
  return parts;
}
