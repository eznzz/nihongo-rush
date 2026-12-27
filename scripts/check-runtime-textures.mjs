import {readdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
let files=0;const violations=[];
async function scan(dir){for(const e of await readdir(dir,{withFileTypes:true})){const path=join(dir,e.name);if(e.isDirectory()){await scan(path);continue;}if(!/\.tsx?$/.test(path)||/\.test\./.test(path))continue;files++;const source=await readFile(path,'utf8');for(const match of source.matchAll(/\b(?:canvas|[a-zA-Z_$][\w$]*Canvas)\.(?:width|height)\s*=\s*(?:[\w$]+\.(?:width|height)\s*=\s*)?(\d+)\b|\bcreateImageData\(\s*(\d+)\s*,\s*(\d+)\s*\)/g)){if(match.slice(1).some(v=>Number(v)>1024))violations.push(path+': '+match[0]);}}}
await scan('src');if(violations.length)throw Error('Oversized literal procedural texture dimensions:\n'+violations.join('\n'));console.log(JSON.stringify({runtimeTextureLiteralAudit:files,violations:0}));
