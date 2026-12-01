import fs from 'node:fs';
import path from 'node:path';

// Astro's sitemap integration generates an index and one or more sitemap-N.xml files.
// Publish an additional flat sitemap.xml for simple submission to Google Search Console.
const dir = 'dist';
const files = fs.readdirSync(dir).filter(name => /^sitemap-\d+\.xml$/.test(name)).sort();
if (!files.length) throw new Error('Astro generated no sitemap child files');
if (files.length === 1) {
  fs.copyFileSync(path.join(dir,files[0]),path.join(dir,'sitemap.xml'));
} else {
  const entries = files.flatMap(name => {
    const xml = fs.readFileSync(path.join(dir,name),'utf8');
    return [...xml.matchAll(/<url(?:\s[^>]*)?>[\s\S]*?<\/url>/g)].map(m=>m[0]);
  });
  if(!entries.length) throw new Error('No URL entries found');
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    + entries.join('\n')
    + '\n</urlset>\n';
  fs.writeFileSync(path.join(dir,'sitemap.xml'),xml);
}
console.log('Flat sitemap generated at dist/sitemap.xml using '+files.length+' Astro sitemap child file(s)');
