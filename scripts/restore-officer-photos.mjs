import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const root=process.cwd();
const records=[
  { id:'174838', target:'public/photos/officer-uniforms/IMG_20260321_174838.jpg',sha256:'1c76df60e8b4b34a2079507dd8c6bb09c0be5e3418da016804523bbc6f3f6192' },
  { id:'175047', target:'public/photos/officer-uniforms/IMG_20260321_175047.jpg',sha256:'1c9ed35b178a23f5a5c316e3efaeb4e4f62f18cf584b4702c65001274b3fd272' },
  { id:'175052', target:'public/photos/officer-uniforms/IMG_20260321_175052.jpg',sha256:'e8ccccb8a1443136842d564634f68de45bb0db99ea487194cb49a3859f088285' },
  { id:'175056', target:'public/photos/officer-uniforms/IMG_20260321_175056.jpg',sha256:'307f6c84a2c35a2ac5fc3aedc61e6842416d1a1f818bb69e979574e0c3491be1' },
  { id:'175156', target:'public/photos/dungeon/IMG_20260321_175156.jpg',sha256:'ba9fe0bfc35f93497f3b4210af11e8f793fbeb68a0f2b8ebfb0f41eb8f9937d0' },
];
let restored=0;
for(const item of records){
  const sourceDir=resolve(root,'src/photo-originals/officer-parts');
  const parts=[1,2].map(n=>readFileSync(resolve(sourceDir,'IMG_20260321_'+item.id+'.part'+n+'.b64'),'utf8').replace(/\s+/g,''));
  const data=Buffer.from(parts.join(''),'base64');
  const sha=createHash('sha256').update(data).digest('hex');
  if(sha!==item.sha256)throw Error('Original photo checksum mismatch: '+item.target+' (got '+sha+')');
  const target=resolve(root,item.target);
  if(existsSync(target)){
    const existing=createHash('sha256').update(readFileSync(target)).digest('hex');
    if(existing===sha){console.log('Original photo already verified: '+item.target);continue;}
  }
  mkdirSync(dirname(target),{recursive:true});
  writeFileSync(target,data);
  restored++;
  console.log('Restored original photo: '+item.target+' ('+data.length+' bytes)');
}
console.log('Original-photo integrity verified; restored '+restored+' file(s).');
