import assert from 'node:assert/strict';
import { loadSource, probeImage } from '/tmp/Hentai-Park/tools/source-runner/host.mjs';

const { manifest, call } = await loadSource('chengguo-duanju.js');
assert.equal(manifest.key, 'chengguo_duanju');
assert.equal(manifest.version, '0.1.5');
assert.equal(manifest.type, 'video');
assert.equal(manifest.media?.mode, 'native');
assert.equal(manifest.media?.scope, 'session');
assert.equal(manifest.media?.origin, 'https://chengguodj.com');
for (const host of ['hls.wobiuy.cn', 'mts.hhjd.mobi', 'tx-vv.doudou520.online', 'ts.zhixunkeji.xyz']) {
  assert.ok(manifest.domains.includes(host), 'media CDN must be authorized: ' + host);
}
console.log('PASS manifest', manifest.key, manifest.version);

const hot = await call('feed', 'hot', { page: 1 });
assert.ok(Array.isArray(hot.items), 'hot feed items must be an array');
assert.ok(hot.items.length > 0, 'hot feed must not be empty');
assert.ok(hot.items[0].id && hot.items[0].title, 'first card must have id and title');
console.log('PASS hot feed', hot.items.length, hot.items[0].title);

const home = await call('feed', 'home', { page: 1 });
assert.ok(Array.isArray(home.sections), 'home should return sections');
assert.ok(home.sections.length > 0, 'home should contain sections');
console.log('PASS home sections', home.sections.length);

for (const key of ['yuanchuang', 'aiduanju', 'zhenren', 'mogai', 'manju']) {
  const page = await call('feed', key, { page: 1 });
  assert.ok(Array.isArray(page.items), key + ' items must be an array');
  console.log('CHANNEL', key, page.items.length);
}

const search = await call('search', { keyword: '总裁', page: 1 });
assert.ok(Array.isArray(search.items), 'search items must be an array');
console.log('PASS search', search.items.length);

const work = hot.items[0];
const detail = await call('detail', work.id);
assert.equal(String(detail.id), String(work.id));
assert.ok(detail.title, 'detail title required');
assert.ok(Array.isArray(detail.chapters), 'detail chapters must be an array');
assert.ok(detail.coverAspect === 9 / 16, 'portrait cover ratio should be 9:16');
console.log('PASS detail', detail.title, 'episodes:', detail.chapters.length, 'cover:', !!detail.cover);
if (detail.cover) {
  const image = await probeImage(detail.cover);
  assert.equal(image.status, 200, 'cover endpoint should return HTTP 200');
  assert.ok(image.bytes > 0, 'cover response must not be empty');
  console.log('PASS cover endpoint', image.type, image.bytes, image.head);
}

if (detail.chapters.length) {
  const streams = await call('videos', work.id, detail.chapters[0].id);
  assert.ok(Array.isArray(streams) && streams.length > 0, 'videos must return a stream');
  const stream = streams[0];
  assert.ok(/^https:\/\/[^/]+\/.+/i.test(stream.url), 'stream URL must be HTTPS');
  assert.ok(['hls', 'mp4'].includes(stream.format), 'stream format must be HLS or MP4');
  console.log('PASS playback resolver', stream.format, new URL(stream.url).hostname);
} else {
  console.log('SKIP playback: first hot item has no episodes');
}
