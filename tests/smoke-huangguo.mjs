import { loadSource, probeImage, Park } from '../Hentai-Park/tools/source-runner/host.mjs';
import { createHash, createDecipheriv } from 'node:crypto';

function decryptOfficialData(value) {
  const bytes = Buffer.from(String(value || '').trim(), 'base64');
  const interfaceKey = Buffer.from('65dc07d1b7915c6b2937432b091837a7', 'utf8');
  const mixed = Buffer.concat([interfaceKey, bytes.subarray(0, 12)]);
  const half = mixed.length >> 1;
  const salt = createHash('sha256').update(mixed).digest().subarray(8, 24);
  const left = Buffer.concat([salt, mixed.subarray(0, half)]);
  const right = Buffer.concat([mixed.subarray(half), salt]);
  const p = createHash('sha256').update(left).digest();
  const h = createHash('sha256').update(right).digest();
  const key = Buffer.concat([p.subarray(0, 8), h.subarray(8, 24), p.subarray(24)]);
  const iv = Buffer.concat([h.subarray(0, 4), p.subarray(12, 20), h.subarray(28)]);
  const decipher = createDecipheriv('aes-256-cbc', key, iv);
  const plain = Buffer.concat([decipher.update(bytes.subarray(12)), decipher.final()]);
  return JSON.parse(plain.toString('utf8'));
}

const failures = [];
const results = [];
let call;
let firstItem;
let detail;
let sourceDef;

async function test(name, fn, { optional = false } = {}) {
  try {
    const value = await fn();
    results.push({ name, status: 'PASS', detail: value });
    console.log(`PASS ${name}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
    return value;
  } catch (error) {
    const message = `${error?.code || error?.name || 'ERROR'}: ${error?.message || error}`;
    results.push({ name, status: optional ? 'NOT_VERIFIED' : 'FAIL', detail: message });
    console.log(`${optional ? 'NOT VERIFIED' : 'FAIL'} ${name}: ${message}`);
    if (!optional) failures.push(name);
    return null;
  }
}

const loaded = await test('v0.15.6 runtime load + manifest', async () => {
  const result = await loadSource('huangguo-duanju.js');
  call = result.call;
  sourceDef = result.def;
  const m = result.manifest;
  if (m.key !== 'huangguo_official' || m.type !== 'video') {
    throw new Error('manifest key/type mismatch');
  }
  return { key: m.key, version: m.version, type: m.type, domains: m.domains };
});

if (call) {
  await test('指定作品：疯批千金与她的专属狂犬（官网公开第1集）', async () => {
    const slug = 'fengpiqianjinyutade';
    const work = await call('detail', slug);
    if (!Array.isArray(work.chapters) || work.chapters.length !== 10) {
      throw new Error('详情页应显示完整10集，实际=' + (work.chapters?.length || 0));
    }
    if (!String(work.chapters[0]?.title || '').includes('第1集') ||
        !String(work.chapters[9]?.title || '').includes('未开放')) {
      throw new Error('剧集开放状态标注不正确：' + JSON.stringify(work.chapters.map(ep => ep.title)));
    }
    let lockedEpisodeBlocked = false;
    try { await call('videos', slug, work.chapters[9].id); }
    catch (error) { lockedEpisodeBlocked = error?.code === 'NOT_FOUND'; }
    if (!lockedEpisodeBlocked) throw new Error('未开放剧集不应返回播放地址');
    const videos = await call('videos', slug, '_');
    if (!Array.isArray(videos) || !videos[0]?.url) throw new Error('目标作品没有返回媒体地址');
    const response = await fetch(videos[0].url, {
      headers: videos[0].headers || {},
      signal: AbortSignal.timeout(15000)
    });
    const playlist = await response.text();
    if (!response.ok || !playlist.startsWith('#EXTM3U')) {
      throw new Error('目标作品 HLS 清单不可用：HTTP ' + response.status + ' ' + playlist.slice(0, 160));
    }
    return { title: work.title, id: work.id, chapterCount: work.chapters?.length || 0, url: videos[0].url, status: response.status, playlistStart: playlist.slice(0, 80) };
  });

  const latest = await test('原创最新 feed page 1', async () => {
    const page = await call('feed', 'original_latest', { page: 1 });
    if (!Array.isArray(page.items) || !page.items.length) throw new Error('列表为空或结构不正确');
    firstItem = page.items[0];
    return { count: page.items.length, firstId: firstItem.id, firstTitle: firstItem.title, hasNext: page.hasNext };
  });

  await test('原创最新 feed page 2', async () => {
    const page = await call('feed', 'original_latest', { page: 2 });
    if (!Array.isArray(page.items)) throw new Error('第二页缺少 items 数组');
    return { count: page.items.length, hasNext: page.hasNext };
  }, { optional: true });

  if (firstItem?.cover) {
    await test('cover image HTTP probe', async () => {
      const image = await probeImage(firstItem.cover);
      if (!image.status || image.status < 200 || image.status >= 300 || !image.bytes) {
        throw new Error(`图片不可用: HTTP ${image.status}, bytes=${image.bytes}`);
      }
      return image;
    }, { optional: true });
  } else {
    console.log('NOT VERIFIED cover image: feed item has no accepted cover URL');
  }

  if (firstItem?.id) {
    detail = await test('work detail', async () => {
      const value = await call('detail', firstItem.id);
      if (!value?.title) throw new Error('详情标题为空');
      return { id: value.id, title: value.title, chapterCount: value.chapters?.length || 0, singleChapterId: value.singleChapterId || null };
    });

    if (detail) {
      await test('first public episode video resolve', async () => {
        const episodeId = detail.chapters?.[0]?.id || '_';
        const videos = await call('videos', firstItem.id, episodeId);
        if (!Array.isArray(videos) || !videos.length) throw new Error('没有返回媒体列表');
        const response = await fetch(videos[0].url, {
          headers: videos[0].headers || {},
          signal: AbortSignal.timeout(15000)
        });
        const playlist = await response.text();
        if (!response.ok || !playlist.startsWith('#EXTM3U')) {
          throw new Error('HLS 清单不可用: HTTP ' + response.status + ' ' + playlist.slice(0, 120));
        }
        return { episodeId, count: videos.length, status: response.status, format: videos[0].format, playlistStart: playlist.slice(0, 120) };
      });
    }
  }


  await test('inspect official search and cover DOM', async () => {
    const [searchResponse, originalResponse] = await Promise.all([
      sourceDef.http.request({ url: 'https://huangguo.com/search', headers: { Accept: 'text/html' } }),
      sourceDef.http.request({ url: 'https://huangguo.com/original', headers: { Accept: 'text/html' } })
    ]);
    const searchDoc = Park.html.parse(searchResponse.body || '');
    const originalDoc = Park.html.parse(originalResponse.body || '');
    const forms = [...searchDoc.querySelectorAll('form')].map(form => ({
      action: form.getAttribute('action') || '',
      method: form.getAttribute('method') || 'get',
      id: form.getAttribute('id') || '',
      className: form.getAttribute('class') || '',
      onsubmit: form.getAttribute('onsubmit') || '',
      inputs: [...form.querySelectorAll('input')].map(input => ({
        name: input.getAttribute('name') || '',
        type: input.getAttribute('type') || 'text',
        placeholder: input.getAttribute('placeholder') || '',
        id: input.getAttribute('id') || '',
        className: input.getAttribute('class') || ''
      })),
      buttons: [...form.querySelectorAll('button')].map(button => ({
        text: Park.html.text(button).trim().slice(0, 60),
        className: button.getAttribute('class') || ''
      }))
    }));
    const allInputs = [...searchDoc.querySelectorAll('input')].map(input => ({
      name: input.getAttribute('name') || '',
      type: input.getAttribute('type') || 'text',
      placeholder: input.getAttribute('placeholder') || ''
    }));
    const firstLink = originalDoc.querySelector('a[href^="/videos/"]');
    const card = firstLink && (firstLink.closest('article') || firstLink.closest('li') || firstLink.parentElement?.parentElement || firstLink);
    const images = [...originalDoc.querySelectorAll('a[href^="/videos/"] img')].slice(0, 12).map(img => ({
      attributes: [...img.attributes].map(attr => ({ name: attr.name, value: attr.value })).slice(0, 12),
      parentClass: img.parentElement?.getAttribute('class') || ''
    }));
    const firstWorkHtml = firstLink?.outerHTML?.slice(0, 1200) || '';
    const firstWorkParentHtml = firstLink?.parentElement?.parentElement?.outerHTML?.slice(0, 1800) || '';
    let detailDom = {};
    let detailRaw = '';
    if (firstItem?.id) {
      const detailResponse = await sourceDef.http.request({
        url: 'https://huangguo.com/videos/' + encodeURIComponent(firstItem.id),
        headers: { Accept: 'text/html' }
      });
      detailRaw = String(detailResponse.body || '');
      const detailDoc = Park.html.parse(detailRaw);
      const episodeCandidates = [...detailDoc.querySelectorAll('[data-episode],a,button')]
        .map(el => ({
          text: Park.html.text(el).replace(/\s+/g, ' ').trim().slice(0, 100),
          href: el.getAttribute('href') || '',
          dataEpisode: el.getAttribute('data-episode') || '',
          dataEpisodeId: el.getAttribute('data-episode-id') || '',
          className: el.getAttribute('class') || ''
        }))
        .filter(item => /集|期|EP\s*\d+|episode|播放|选集|鎖|锁/i.test(
          [item.text, item.dataEpisode, item.dataEpisodeId, item.className].join(' ')
        )).slice(0, 40);
      detailDom = {
        status: detailResponse.status,
        episodeCandidates,
        videoElements: [...detailDoc.querySelectorAll('video,video source,source')].map(el => ({
          tag: el.tagName,
          src: el.getAttribute('src') || '',
          type: el.getAttribute('type') || ''
        })),
        scripts: [...detailDoc.querySelectorAll('script[src]')].map(el => el.getAttribute('src')).slice(0, 30)
      };
    }
    const searchScriptUrls = [...searchDoc.querySelectorAll('script[src]')].map(el => el.getAttribute('src')).filter(Boolean);
    async function inspectScripts(urls) {
      const output = [];
      for (const raw of urls.slice(0, 40)) {
        if (!raw.startsWith('/')) continue;
        const url = 'https://huangguo.com' + raw;
        try {
          const response = await sourceDef.http.request({ url, timeout: 12000 });
          const js = String(response.body || '');
          const snippets = [];
          if (raw.includes('app/search/page') || raw.includes('app/videos/') || raw.includes('6132-') || raw.includes('3838-') || raw.includes('4606-') || raw.includes('688-')) {
            const terms = ['function C(e)', 'officialWebsite/search', 'officialWebsite/video', 'getVideoDetail', 'getVideoList', 'sourceList', 'decrypt', 'AES', 'hash', 'searchParams', 'token', 'deviceId', 'visitor', 'anonymous', 'guest', 'login', 'refreshToken', 'auth/', 'keyword', 'categoryId', 'resultData', 'router.push', 'onSearch', 'PageNumber', 'totalEpisode', 'videoDetail', 'getVideoDetail', 'videoList', 'episodeList', 'episodes', 'sourceURL', 'videoId', 'mediaBaseUrl', 'imageBaseUrl', 'imageCdnBase', 'YQ:', 'imageUrl', 'thumbnail', 'cover', 'video/detail', 'episodes', '58299:', 'ZC:', 'm3u8'];
            for (const term of terms) {
              let from = 0;
              for (let count = 0; count < 2; count++) {
                const index = js.indexOf(term, from);
                if (index < 0) break;
                snippets.push({ term, snippet: js.slice(Math.max(0, index - 180), Math.min(js.length, index + 420)).replace(/\\s+/g, ' ') });
                from = index + term.length;
              }
            }
          }
          const apiRoutes = [];
          let routeIndex = 0;
          while ((routeIndex = js.indexOf('/api/app/officialWebsite', routeIndex)) >= 0 && apiRoutes.length < 20) {
            apiRoutes.push(js.slice(routeIndex, Math.min(js.length, routeIndex + 120)));
            routeIndex += 12;
          }
          const configValues = [];
          for (const key of ['apiBaseUrl', 'mediaBaseUrl', 'imageCdnBase']) {
            const index = js.indexOf(key);
            if (index >= 0) configValues.push(js.slice(Math.max(0, index - 40), Math.min(js.length, index + 160)).replace(/\\s+/g, ' '));
          }
          const decryptModuleIndex = js.indexOf('86681:');
          const decryptModule = decryptModuleIndex >= 0 ? js.slice(decryptModuleIndex, decryptModuleIndex + 5000).replace(/\\s+/g, ' ') : '';
          if (snippets.length || apiRoutes.length || configValues.length || decryptModule) output.push({ url: raw, status: response.status, snippets: snippets.slice(0, 24), apiRoutes, configValues, decryptModule });
        } catch (error) {
          output.push({ url: raw, error: error?.code || error?.message || String(error) });
        }
      }
      return output;
    }
    const scriptFindings = {
      search: await inspectScripts(searchScriptUrls),
      detail: await inspectScripts(detailDom.scripts || [])
    };
    function htmlSnippets(source, terms) {
      return terms.map(term => {
        const index = source.toLowerCase().indexOf(term.toLowerCase());
        return index < 0 ? null : { term, snippet: source.slice(Math.max(0, index - 120), Math.min(source.length, index + 260)).replace(/\\s+/g, ' ') };
      }).filter(Boolean);
    }
    function repeatedSnippets(source, terms) {
      const output = [];
      for (const term of terms) {
        let from = 0;
        for (let count = 0; count < 8; count++) {
          const index = source.toLowerCase().indexOf(term.toLowerCase(), from);
          if (index < 0) break;
          output.push({ term, snippet: source.slice(Math.max(0, index - 300), Math.min(source.length, index + (term === 'episodes' ? 1400 : 240))).replace(/\\s+/g, ' ') });
          from = index + term.length;
        }
      }
      return output;
    }
    const htmlFindings = {
      search: htmlSnippets(searchResponse.body || '', ['keyword', 'searchParams', 'officialWebsite', 'search']),
      original: htmlSnippets(originalResponse.body || '', ['cover', 'thumbnail', 'poster', 'videoId', 'totalEpisode']),
      detail: htmlSnippets(detailRaw, ['cover', 'thumbnail', 'videoId', 'totalEpisode', 'sourceURL', 'episode', 'locked']),
      detailRepeated: repeatedSnippets(detailRaw, ['episodes', 'sourceURL', 'videoId', 'locked', 'episodeList'])
    };
    const rscFindings = [];
    const rscTexts = [];
    const rscMarker = 'self.__next_f.push([1,';
    let rscPos = 0;
    while ((rscPos = detailRaw.indexOf(rscMarker, rscPos)) >= 0) {
      const quoteStart = rscPos + rscMarker.length;
      let quoteEnd = quoteStart + 1;
      let escaped = false;
      for (; quoteEnd < detailRaw.length; quoteEnd++) {
        const ch = detailRaw[quoteEnd];
        if (escaped) { escaped = false; continue; }
        if (ch === '\\') { escaped = true; continue; }
        if (ch === '"') break;
      }
      if (quoteEnd >= detailRaw.length) break;
      try {
        const decoded = JSON.parse(detailRaw.slice(quoteStart, quoteEnd + 1));
        rscTexts.push(decoded);
        const episodeIndex = decoded.indexOf('"episodes":[');
        if (episodeIndex >= 0) rscFindings.push(decoded.slice(Math.max(0, episodeIndex - 1200), episodeIndex + 1600));
      } catch (_) {}
      rscPos = quoteEnd + 1;
    }
    function extractObjectAfterKey(source, key) {
      const marker = '"' + key + '":{';
      const index = source.indexOf(marker);
      if (index < 0) return null;
      const start = index + marker.length - 1;
      let depth = 0, inString = false, escapedChar = false;
      for (let i = start; i < source.length; i++) {
        const ch = source[i];
        if (inString) {
          if (escapedChar) escapedChar = false;
          else if (ch === '\\') escapedChar = true;
          else if (ch === '"') inString = false;
          continue;
        }
        if (ch === '"') inString = true;
        else if (ch === '{') depth++;
        else if (ch === '}' && --depth === 0) {
          try { return JSON.parse(source.slice(start, i + 1)); } catch (_) { return null; }
        }
      }
      return null;
    }
    let initialVideo = null;
    for (const decoded of rscTexts) {
      initialVideo = extractObjectAfterKey(decoded, 'initialVideo');
      if (initialVideo?.episodes?.length) break;
    }
    const apiBase = 'https://dqsibjrdsxx5r.cloudfront.net';
    const apiHeaders = { Accept: 'application/json', Origin: 'https://huangguo.com', Referer: 'https://huangguo.com/' };
    const [siteConfigResponse, searchApiResponse] = await Promise.all([
      fetch(apiBase + '/api/app/officialWebsite?path=%2Foriginal', { headers: apiHeaders }),
      fetch(apiBase + '/api/app/officialWebsite/search?keyword=' + encodeURIComponent('赛博朋克') + '&page=1', { headers: apiHeaders })
    ]);
    const siteConfigText = await siteConfigResponse.text();
    const searchApiText = await searchApiResponse.text();
    const siteConfigPayload = JSON.parse(siteConfigText);
    const searchPayload = JSON.parse(searchApiText);
    const siteConfigData = decryptOfficialData(siteConfigPayload.data);
    const searchData = decryptOfficialData(searchPayload.data);
    const apiFindings = {
      siteConfig: {
        status: siteConfigResponse.status,
        keys: Object.keys(siteConfigData || {}),
        sourceList: siteConfigData?.sourceList || [],
        landingPageUrl: siteConfigData?.landingPageUrl || ''
      },
      search: {
        status: searchApiResponse.status,
        keys: Object.keys(searchData || {}),
        firstResult: Array.isArray(searchData?.list) ? searchData.list[0] : (Array.isArray(searchData?.items) ? searchData.items[0] : null)
      }
    };
    const publicEpisode = initialVideo?.episodes?.find(item => item.chapterId === initialVideo.firstChapterId) || initialVideo?.episodes?.[0];
    const publicEpisodePath = publicEpisode?.url || '';
    const publicHlsUrl = initialVideo?.id && publicEpisodePath
      ? apiBase + '/officialWebsite/video/' + encodeURIComponent(initialVideo.id) + '/m3u8/' + publicEpisodePath
      : '';
    const publicHlsResponse = publicHlsUrl ? await fetch(publicHlsUrl, {
      headers: { Accept: '*/*', Origin: 'https://huangguo.com', Referer: 'https://huangguo.com/' },
      signal: AbortSignal.timeout(15000)
    }) : null;
    const publicHlsText = publicHlsResponse ? await publicHlsResponse.text() : '';
    const hlsFindings = {
      url: publicHlsUrl,
      status: publicHlsResponse?.status || 0,
      contentType: publicHlsResponse?.headers.get('content-type') || '',
      bodyStart: publicHlsText.slice(0, 600)
    };
    const keyUriMatch = publicHlsText.match(/URI="([^"]+)"/);
    const keyUrl = keyUriMatch ? new URL(keyUriMatch[1], publicHlsUrl).href : '';
    let keyFindings = null;
    if (keyUrl) {
      const keyResponse = await fetch(keyUrl, { headers: { Referer: 'https://huangguo.com/' }, signal: AbortSignal.timeout(12000) });
      const keyBytes = await keyResponse.arrayBuffer();
      keyFindings = { url: keyUrl, status: keyResponse.status, contentType: keyResponse.headers.get('content-type') || '', bytes: keyBytes.byteLength };
    }
    const segmentUrl = publicHlsText.split(/\r?\n/).find(line => line.startsWith('https://') && line.includes('.ts'));
    let segmentFindings = null;
    if (segmentUrl) {
      const segmentResponse = await fetch(segmentUrl, {
        headers: { Range: 'bytes=0-0', Referer: 'https://huangguo.com/' },
        signal: AbortSignal.timeout(12000)
      });
      const segmentBytes = await segmentResponse.arrayBuffer();
      segmentFindings = { status: segmentResponse.status, contentType: segmentResponse.headers.get('content-type') || '', bytes: segmentBytes.byteLength };
    }
    const coverCandidates = [];
    if (initialVideo?.cover) {
      for (const baseUrl of ['https://d3dudlbdo347kk.cloudfront.net/?dc=hgwebcom', 'https://d3dudlbdo347kk.cloudfront.net/']) {
        const candidate = new URL(initialVideo.cover, baseUrl).href;
        try {
          const probe = await probeImage(candidate);
          coverCandidates.push({ url: candidate, status: probe.status, type: probe.type, bytes: probe.bytes });
        } catch (error) { coverCandidates.push({ url: candidate, error: error?.code || error?.message || String(error) }); }
      }
    }
    const imageSource = (siteConfigData?.sourceList || []).find(item => item.type === 'IMAGE' && item.isActive);
    const imageBase = imageSource?.domain?.find(item => item.url?.startsWith('https://'))?.url || '';
    const imageCandidate = imageBase && initialVideo?.cover ? new URL(initialVideo.cover, imageBase).href : '';
    let coverDecode = null;
    if (imageCandidate) {
      const coverResponse = await fetch(imageCandidate, { headers: { Referer: 'https://huangguo.com/' }, signal: AbortSignal.timeout(15000) });
      const encrypted = new Uint8Array(await coverResponse.arrayBuffer());
      const xorKey = new TextEncoder().encode('2019ysapp7527');
      const decoded = new Uint8Array(Math.min(16, encrypted.length));
      for (let i = 0; i < decoded.length; i++) decoded[i] = encrypted[i] ^ xorKey[i % xorKey.length];
      coverDecode = { status: coverResponse.status, encryptedBytes: encrypted.length, decodedSignatureHex: Buffer.from(decoded).toString('hex'), jpegSignature: decoded[0] === 0xff && decoded[1] === 0xd8 && decoded[2] === 0xff, pngSignature: Buffer.from(decoded.subarray(0,8)).equals(Buffer.from([137,80,78,71,13,10,26,10])) };
    }

    let imageProbe = null;
    if (imageCandidate) {
      try { const result = await probeImage(imageCandidate); imageProbe = { status: result.status, type: result.type, bytes: result.bytes }; }
      catch (error) { imageProbe = { error: error?.code || error?.message || String(error) }; }
    }
    const initialVideoSummary = initialVideo ? { id: initialVideo.id, title: initialVideo.title, cover: initialVideo.cover, episodeCount: initialVideo.episodes?.length || 0, freeEpisodeCount: initialVideo.freeEpisodeCount, firstChapterId: initialVideo.firstChapterId, firstEpisode: publicEpisode } : null;
    const originalRaw = String(originalResponse.body || '');
    const thumbStart = originalRaw.indexOf('cf230705/image/');
    const thumbEnd = thumbStart >= 0 ? originalRaw.indexOf('.webp', thumbStart) + 5 : -1;
    const thumbnailPath = thumbStart >= 0 && thumbEnd > thumbStart ? originalRaw.slice(thumbStart, thumbEnd) : '';
    const videoIds = [...originalRaw.matchAll(/videoId.{0,8}/g)].slice(0, 20).map(match => originalRaw.slice(match.index, match.index + 80));
    const mediaBase = 'https://d3dudlbdo347kk.cloudfront.net/?dc=hgwebcom';
    let coverCandidate = '';
    let coverProbe = null;
    if (thumbnailPath) {
      const base = new URL(mediaBase);
      const candidate = new URL(thumbnailPath, base);
      const dc = base.searchParams.get('dc');
      if (dc) candidate.searchParams.set('dc', dc);
      coverCandidate = candidate.href;
      try { coverProbe = await probeImage(coverCandidate); }
      catch (error) { coverProbe = { error: error?.code || error?.message || String(error) }; }
    }
    return {
      searchStatus: searchResponse.status,
      searchUrl: searchResponse.url,
      forms,
      allInputs,
      firstWorkHref: firstLink?.getAttribute('href') || '',
      firstWorkHtml,
      firstWorkParentHtml,
      images,
      detailDom,
      scriptFindings,
      htmlFindings,
      rscFindings,
      initialVideoSummary,
      apiFindings,
      hlsFindings,
      keyFindings,
      segmentFindings,
      coverCandidates,
      imageBase,
      imageCandidate,
      imageProbe,
      coverDecode,
      thumbnailPath,
      videoIds,
      coverCandidate,
      coverProbe,
      firstIdInHtml: originalRaw.indexOf(firstItem?.id || '___'),
      idSnippet: (() => { const i = originalRaw.indexOf(firstItem?.id || '___'); return i < 0 ? '' : originalRaw.slice(Math.max(0, i - 160), i + 300); })()
    };
  }, { optional: true });

  await test('site search', async () => {
    const keyword = String(firstItem?.title || '短剧').slice(0, 6);
    const page = await call('search', { keyword, page: 1 });
    if (!Array.isArray(page.items)) throw new Error('搜索结果缺少 items 数组');
    return { keyword, count: page.items.length, hasNext: page.hasNext };
  }, { optional: true });
}

console.log('\nTest summary:', JSON.stringify(results, null, 2));
if (failures.length) {
  console.error('\nRequired smoke tests failed:', failures.join(', '));
  process.exitCode = 1;
}
