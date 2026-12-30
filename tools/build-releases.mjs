// Populate a static list from manually verified public YouTube Shorts only.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
export function renderReleases(releases){
  if(!Array.isArray(releases)) throw new TypeError('Expected an array of public releases');
  const seen=new Set();
  for(const record of releases){
    if(!record || record.publication !== 'public' || typeof record.title !== 'string' || !record.title.trim() ||
       typeof record.videoId !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(record.videoId) ||
       !validDate(record.publishedAt) || !validDate(record.verifiedAt) || record.verifiedAt < record.publishedAt){
      throw new TypeError('Only manually verified public releases with a YouTube video ID, title and valid dates are allowed');
    }
    if(seen.has(record.videoId))throw new Error('Duplicate YouTube video ID: '+record.videoId);
    seen.add(record.videoId);
  }
  if(!releases.length)return '';
  const items=[...releases].sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt)).map(({title,videoId})=>
    '      <li><a href="https://www.youtube.com/shorts/'+videoId+'" target="_blank" rel="noopener noreferrer"><span>'+escape(title.trim())+'</span><small>Watch on YouTube ↗</small></a></li>').join('\n');
  return '  <section class="public-releases" aria-labelledby="public-releases-title">\n    <h3 id="public-releases-title">Recent releases</h3>\n    <ul>\n'+items+'\n    </ul>\n  </section>';
}
export function updateHomepage(home,releases){
  const pattern=/  <!-- public-releases:start -->[\s\S]*?  <!-- public-releases:end -->/g;
  if((home.match(pattern)||[]).length!==1)throw new Error('Expected exactly one pair of public-release markers');
  const content=renderReleases(releases);
  return home.replace(pattern,()=> '  <!-- public-releases:start -->\n'+(content?content+'\n':'')+'  <!-- public-releases:end -->');
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const page=new URL('../index.html',import.meta.url);
  const manifest=JSON.parse(readFileSync(new URL('./public-releases.json',import.meta.url),'utf8'));
  const before=readFileSync(page,'utf8');
  const after=updateHomepage(before,manifest.releases);
  if(after!==before)writeFileSync(page,after);
  console.log('Verified public release entries:',manifest.releases.length);
}
