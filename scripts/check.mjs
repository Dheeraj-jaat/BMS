import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const roots=['apps','packages','tests','scripts'];
let count=0;
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(/\.(mjs|js)$/.test(p)){const r=spawnSync(process.execPath,['--check',p],{encoding:'utf8'});if(r.status!==0){process.stderr.write(r.stderr);process.exitCode=1;}count++;}}}
roots.forEach(walk);console.log(`Checked JavaScript syntax in ${count} files.`);
