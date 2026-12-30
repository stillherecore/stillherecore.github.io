import test from 'node:test';
import assert from 'node:assert/strict';
import { renderReleases, updateHomepage } from './build-releases.mjs';
const approved={title:'Confirmed & public',videoId:'123456789ab',publication:'public',publishedAt:'2026-12-27',verifiedAt:'2026-12-30'};
test('empty releases leave no heading or links',()=>assert.equal(renderReleases([]),''));
test('one verified public release links to exact YouTube short and escapes display title',()=>{
 const html=renderReleases([approved]);assert.match(html,/https:\/\/www\.youtube\.com\/shorts\/123456789ab/);assert.match(html,/Confirmed &amp; public/);assert.match(html,/rel="noopener noreferrer"/);assert.doesNotMatch(html,/<iframe|<img|<script/);
});
test('unverified, private, missing or malformed records never become public links',()=>{
 for(const bad of [{...approved,publication:'private'},{...approved,publication:'unlisted'},{...approved,verifiedAt:''},{...approved,videoId:'javascript:x'},{...approved,title:''},{...approved,publishedAt:'bad'}])assert.throws(()=>renderReleases([bad]));
});
test('newest releases first, duplicate video IDs rejected',()=>{
 const newer={...approved,title:'Newer',videoId:'abcdefghijkl'.slice(0,11),publishedAt:'2026-12-29'};
 const html=renderReleases([approved,newer]);assert.ok(html.indexOf('Newer')<html.indexOf('Confirmed'));
 assert.throws(()=>renderReleases([approved,approved]),/Duplicate/);
});
test('only marked content in homepage is regenerated, existing media and analytics untouched',()=>{
 const before='<video src="film.mp4"></video>\n  <!-- public-releases:start -->\n  OLD\n  <!-- public-releases:end -->\n<script src="/analytics.js"></script>';
 const after=updateHomepage(before,[approved]);assert.match(after,/Confirmed &amp; public/);assert.doesNotMatch(after,/OLD/);assert.ok(after.startsWith('<video src="film.mp4"></video>'));assert.ok(after.endsWith('<script src="/analytics.js"></script>'));
 assert.equal(updateHomepage(after,[approved]),after);
 assert.throws(()=>updateHomepage('missing markers',[]),/markers/i);
});
