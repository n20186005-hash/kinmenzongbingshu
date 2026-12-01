import fs from 'node:fs';
import path from 'node:path';

const output = 'dist';
const expectedOrigin = 'https://www.kinmenzongbingshu.com';
const fail = (message) => { console.error('SITEMAP ERROR: ' + message); process.exitCode = 1; };
const read = file => fs.readFileSync(path.join(output,file),'utf8');
const names = fs.readdirSync(output).filter(x=>/^sitemap-\d+\.xml$/.test(x)).sort();
if (!names.length) fail('missing sitemap-N.xml children');
const index=read('sitemap-index.xml');
const flat=read('sitemap.xml');
if (!/<urlset\b/.test(flat)) fail('sitemap.xml is not a URL-set sitemap');
const indexLinks=[...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
if(indexLinks.length!==names.length) fail('index and child count mismatch');
for(const file of names){
 if(!indexLinks.includes(expectedOrigin+'/'+file)) fail('index child URL is missing or on wrong host: '+file);
}
const seen=new Set();
for(const name of names){
 const xml=read(name);
 const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 for(const url of urls){
  const parsed=new URL(url);
  if(parsed.origin!==expectedOrigin) fail('URL uses unexpected host: '+url);
  if(/\/404(?:\/|$)/.test(parsed.pathname)) fail('404 URL in sitemap: '+url);
  if(seen.has(url)) fail('duplicate URL: '+url);
  seen.add(url);
 }
}
const flatUrls=[...flat.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
if(flatUrls.length!==seen.size) fail('flat sitemap count differs from child sitemap(s)');
for(const url of flatUrls) if(!seen.has(url)) fail('flat sitemap URL absent from Astro sitemap: '+url);
const paths=[
 '/inside/officer-uniforms-exams/',
 '/inside/official-documents/',
 '/inside/inner-office-mingjian/',
 '/inside/dungeon/',
 '/inside/entrance-main-hall/',
 '/history/building-evolution/'
];
for(const path of paths){
 for(const prefix of ['','/zh-cn','/en']){
  const expected=(prefix+path).replace(/\/$/,'');
  if(![...seen].some(url=>new URL(url).pathname.replace(/\/$/,'')===expected)) fail('missing newly published guide: '+(prefix+path));
 }
}
const robots=read('robots.txt');
if(!robots.includes('Sitemap: '+expectedOrigin+'/sitemap.xml')) fail('robots.txt does not point at www flat sitemap');
if(fs.statSync(path.join(output,'sitemap.xml')).size>50*1024*1024) fail('sitemap.xml exceeds 50MB');
if(flatUrls.length>50000) fail('sitemap.xml exceeds 50,000 URLs');
console.log('SITEMAP CHECK: '+names.length+' Astro child XML, '+seen.size+' total URLs, 18 latest guide URLs verified.');
console.log('FLAT SITEMAP: '+expectedOrigin+'/sitemap.xml');
console.log('INDEX SITEMAP: '+expectedOrigin+'/sitemap-index.xml');
console.log('ROBOTS TXT: '+expectedOrigin+'/robots.txt');
if(process.exitCode) process.exit(process.exitCode);
