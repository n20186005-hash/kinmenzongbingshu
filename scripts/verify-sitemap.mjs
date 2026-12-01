import fs from 'node:fs';
import path from 'node:path';

const output = 'dist';
const indexFile = path.join(output,'sitemap-index.xml');
const robotsFile = path.join(output,'robots.txt');
const abort = (message) => { console.error('SITEMAP ERROR: '+message); process.exitCode = 1; };
if (!fs.existsSync(indexFile)) abort('missing sitemap-index.xml');
const index = fs.existsSync(indexFile) ? fs.readFileSync(indexFile,'utf8') : '';
const sitemapNames = fs.existsSync(output) ? fs.readdirSync(output).filter(x=>/^sitemap-\d+\.xml$/.test(x)) : [];
if (!sitemapNames.length) abort('missing sitemap pages');
const sitemapLinks = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
if (sitemapLinks.length !== sitemapNames.length) abort('sitemap index and child file counts differ');
const seen = new Set();
let count=0;
for (const filename of sitemapNames) {
  const xml=fs.readFileSync(path.join(output,filename),'utf8');
  const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  for (const url of urls) {
    const parsed=new URL(url);
    if(parsed.hostname!=='kinmenzongbingshu.com'&&parsed.hostname!=='www.kinmenzongbingshu.com') abort('unrelated host: '+url);
    const normalized=parsed.pathname.replace(/\/$/,'') || '/';
    if(/\/404(?:\/|$)/.test(normalized)) abort('404 page in sitemap: '+url);
    if(seen.has(url)) abort('duplicate URL: '+url);
    seen.add(url);
    count++;
  }
}
const important=[
 '/inside/officer-uniforms-exams/',
 '/inside/official-documents/',
 '/inside/inner-office-mingjian/',
 '/inside/dungeon/',
 '/inside/entrance-main-hall/',
 '/history/building-evolution/'
];
for(const p of important){
  for(const prefix of ['','/zh-cn','/en']) {
    const expect=(prefix+p).replace(/\/$/,'');
    const found=[...seen].some(url => new URL(url).pathname.replace(/\/$/,'')===expect);
    if(!found) abort('missing recently published page: '+(prefix+p));
  }
}
const robots = fs.existsSync(robotsFile) ? fs.readFileSync(robotsFile,'utf8') : '';
const expectedIndex = sitemapLinks[0] ? new URL(sitemapLinks[0]).origin + '/sitemap-index.xml' : null;
if (!expectedIndex || !robots.includes('Sitemap: '+expectedIndex)) abort('robots.txt sitemap URL differs from generated sitemap origin');
console.log('SITEMAP CHECK: '+sitemapNames.length+' child XML file(s), '+count+' URL(s), 18 recent guide-language URLs verified');
console.log('SITEMAP INDEX: '+expectedIndex);
console.log('CHILDREN: '+sitemapLinks.join(', '));
if(process.exitCode) process.exit(process.exitCode);
