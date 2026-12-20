// 黄果短剧官方站（huangguo.com）
// Hentai-Park v0.15.6 adapter. Only the official origin is queried.
const ORIGIN = 'https://huangguo.com';
const API_ORIGIN = 'https://dqsibjrdsxx5r.cloudfront.net';
const UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';

function safeUrl(value, base = ORIGIN) {
  if (!value) return '';
  try {
    const u = new URL(value, base);
    if (u.protocol !== 'https:' || u.hostname !== 'huangguo.com' || u.username || u.password || u.port) return '';
    return u.href;
  } catch (_) { return ''; }
}
function safeImageUrl(value, base = ORIGIN) {
  if (!value) return '';
  try {
    const u = new URL(value, base);
    const parsed = Park.url.parse(u.href, base, [u.hostname]);
    return parsed ? parsed.href : '';
  } catch (_) { return ''; }
}
function clean(node) {
  return node ? Park.html.text(node).replace(/\s+/g, ' ').trim() : '';
}
async function getPage(plugin, path) {
  const url = safeUrl(path);
  if (!url) throw Park.error('BLOCKED', '只允许访问黄果官方主站');
  const response = await plugin.http.request({
    url,
    headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Referer': ORIGIN + '/' },
    timeout: 18000
  });
  return { html: String(response.body || ''), url: response.url || url };
}
function hasNextPage(html, pageUrl, currentPage) {
  const doc = Park.html.parse(html);
  const current = new URL(pageUrl);
  for (const a of doc.querySelectorAll('a[href]')) {
    const href = safeUrl(a.getAttribute('href'), pageUrl);
    if (!href) continue;
    const target = new URL(href);
    if (target.pathname === current.pathname &&
        Number(target.searchParams.get('page') || 1) > currentPage) return true;
    if (/下一页|下页|next|›|»/i.test(clean(a))) return true;
  }
  return false;
}
function extractCards(html, pageUrl) {
  const doc = Park.html.parse(html);
  const seen = new Set();
  const items = [];
  for (const a of doc.querySelectorAll('a[href^="/videos/"], a[href^="https://huangguo.com/videos/"]')) {
    const href = safeUrl(a.getAttribute('href'), pageUrl);
    if (!href || seen.has(href)) continue;
    const slug = new URL(href).pathname.split('/').filter(Boolean).pop();
    if (!slug) continue;
    const card = a.closest('article') || a.closest('li') || a.parentElement?.parentElement || a;
    const img = card.querySelector('img');
    const title = clean(a) || clean(card.querySelector('h2,h3,h4,[class*="title"]')) ||
      (img && (img.getAttribute('alt') || img.getAttribute('title'))) || '';
    if (!title) continue;
    const cover = img && safeImageUrl(
      img.getAttribute('data-src') || img.getAttribute('data-lazy-src') || img.getAttribute('src'), pageUrl
    );
    const subtitle = clean(card.querySelector('[class*="desc"],[class*="episode"],[class*="meta"]'));
    seen.add(href);
    items.push({ id: slug, title, cover: cover || '', coverAspect: 9 / 16, subtitle: subtitle || undefined });
  }
  return items;
}
function getMeta(doc, selector) {
  const el = doc.querySelector(selector);
  return el ? (el.getAttribute('content') || '') : '';
}
function extractJsonObjectAfterKey(source, key) {
  const marker = '"' + key + '":{';
  const index = source.indexOf(marker);
  if (index < 0) return null;
  const start = index + marker.length - 1;
  let depth = 0, inString = false, escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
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
function extractInitialVideo(html) {
  const marker = 'self.__next_f.push([1,';
  let pos = 0;
  while ((pos = html.indexOf(marker, pos)) >= 0) {
    const quoteStart = pos + marker.length;
    let quoteEnd = quoteStart + 1;
    let escaped = false;
    for (; quoteEnd < html.length; quoteEnd++) {
      const ch = html[quoteEnd];
      if (escaped) { escaped = false; continue; }
      if (ch === '\\') { escaped = true; continue; }
      if (ch === '"') break;
    }
    if (quoteEnd >= html.length) break;
    try {
      const decoded = JSON.parse(html.slice(quoteStart, quoteEnd + 1));
      const video = extractJsonObjectAfterKey(decoded, 'initialVideo');
      if (video && Array.isArray(video.episodes)) return video;
    } catch (_) {}
    pos = quoteEnd + 1;
  }
  return null;
}
function parseDetail(html, pageUrl, id) {
  const doc = Park.html.parse(html);
  const video = extractInitialVideo(html);
  const title = video?.title || getMeta(doc, 'meta[property="og:title"]') || clean(doc.querySelector('h1')) ||
    (doc.querySelector('title') && clean(doc.querySelector('title'))) || String(id);
  const description = video?.description || getMeta(doc, 'meta[name="description"]') ||
    getMeta(doc, 'meta[property="og:description"]') || clean(doc.querySelector('main p'));
  const rawEpisodes = Array.isArray(video?.episodes) ? video.episodes : [];
  const freeCount = Number(video?.freeEpisodeCount);
  // Show the full episode catalogue on the detail page, but videos() still resolves
  // only episodes within freeEpisodeCount. Locked entries are informational only.
  const chapters = rawEpisodes
    .filter(ep => ep && Number(ep.episode) > 0)
    .map(ep => {
      const episodeNumber = Number(ep.episode);
      const isFree = !Number.isFinite(freeCount) || episodeNumber <= freeCount;
      const episodeTitle = ep.title || ('第' + episodeNumber + '集');
      return {
        id: String(ep.chapterId || ('locked-' + episodeNumber)),
        title: isFree ? episodeTitle : (episodeTitle + '（未开放）')
      };
    });
  // Hentai-Park 0.15.6 only declares AES-CBC image decryption; keep the detail cover empty until a compatible XOR decoder is available.
  const result = { id: String(id), title, cover: '', coverAspect: 9 / 16, subtitle: description, chapters };
  if (chapters.length === 1) result.singleChapterId = chapters[0].id;
  return result;
}
function buildSearchFields(form, fieldName, keyword, page) {
  const fields = {};
  for (const input of form.querySelectorAll('input[name]')) {
    const name = input.getAttribute('name');
    const type = String(input.getAttribute('type') || 'text').toLowerCase();
    if (!name || ['submit', 'button', 'image', 'file'].includes(type)) continue;
    fields[name] = input.getAttribute('value') || '';
  }
  fields[fieldName] = keyword;
  if (page > 1) fields.page = String(page);
  return fields;
}

Park.register({
  key: 'huangguo_official',
  name: '黄果短剧（官方）',
  version: '0.4.8',
  minAppVersion: '0.9.2',
  type: 'video',
  category: 'aiDrama',
  description: '黄果短剧官方站公开页面适配；仅访问 huangguo.com',
  homepage: ORIGIN + '/',
  domains: ['huangguo.com'],
  linkPatterns: ['huangguo\\.com/videos/([a-z0-9-]+)'],
  idPattern: '^[a-z0-9-]+$',
  network: { mode: 'auto' },
  media: {
    // v0.15.6 session scope authorizes exact URLs returned by videos(); do not pin CDN domains.
    // Origin and Referer are supplied per videos() result; referrerDomains permits the official site Referer.
    mode: 'native',
    scope: 'session',
    origin: ORIGIN,
    referrerDomains: ['huangguo.com']
  },
  browseLayout: 'grid',
  defaultFeed: 'original_latest',
  feeds: [
    { key: 'home', label: '首页推荐' },
    { key: 'original_latest', label: '原创最新' },
    { key: 'original_hot', label: '原创热播' },
    { key: 'original_random', label: '原创随机' }
  ],

  async feed(key, { page = 1 } = {}) {
    const p = Math.max(1, Number(page) || 1);
    let path = '/';
    if (key === 'original_latest') path = '/original';
    else if (key === 'original_hot') path = '/original?mode=hot';
    else if (key === 'original_random') path = '/original?mode=random';
    else if (key !== 'home') throw Park.error('NOT_FOUND', '未知栏目');
    if (p > 1) path += (path.includes('?') ? '&' : '?') + 'page=' + p;
    const result = await getPage(this, path);
    const items = extractCards(result.html, result.url);
    return { items, page: p, hasNext: hasNextPage(result.html, result.url, p) };
  },

  async search({ keyword, page = 1 } = {}) {
    const q = String(keyword || '').trim();
    if (!q) return { items: [], page: 1, hasNext: false };
    const p = Math.max(1, Number(page) || 1);
    // Confirmed from the official site's public Next.js search component:
    // /search?keyword=...&categoryId=...&page=...
    const params = new URLSearchParams({ keyword: q });
    if (p > 1) params.set('page', String(p));
    const result = await getPage(this, '/search?' + params.toString());
    const items = extractCards(result.html, result.url);
    return { items, page: p, hasNext: hasNextPage(result.html, result.url, p) };

  },

  async detail(id) {
    const slug = String(id || '');
    if (!/^[a-z0-9-]+$/i.test(slug)) throw Park.error('INVALID_ID', '无效作品编号');
    const result = await getPage(this, '/videos/' + encodeURIComponent(slug));
    return parseDetail(result.html, result.url, slug);
  },

  async videos(id, episodeId = '_') {
    const slug = String(id || '');
    if (!/^[a-z0-9-]+$/i.test(slug)) throw Park.error('INVALID_ID', '无效作品编号');
    const result = await getPage(this, '/videos/' + encodeURIComponent(slug));
    const video = extractInitialVideo(result.html);
    if (!video || !video.id || !Array.isArray(video.episodes)) {
      throw Park.error('UNSUPPORTED', '官网页面没有提供可验证的公开剧集数据');
    }
    const freeCount = Number(video.freeEpisodeCount);
    const publicEpisodes = Number.isFinite(freeCount)
      ? video.episodes.slice(0, Math.max(0, freeCount))
      : video.episodes;
    const chosen = episodeId === '_' || !episodeId
      ? publicEpisodes.find(ep => ep.chapterId === video.firstChapterId) || publicEpisodes[0]
      : publicEpisodes.find(ep => String(ep.chapterId) === String(episodeId));
    if (!chosen) throw Park.error('NOT_FOUND', '该集不在官网公开剧集列表中');
    if (!/^[a-f0-9]{24}$/i.test(String(video.id))) {
      throw Park.error('UNSUPPORTED', '官网作品媒体编号格式未验证');
    }
    // Official episode paths may be returned URL-encoded or with a leading slash.
    // Normalize only the path portion; never accept an arbitrary external media URL.
    let mediaPath = String(chosen.url || '').replace(/\s+/g, '');
    try { mediaPath = decodeURIComponent(mediaPath).replace(/\s+/g, ''); } catch (_) {
      throw Park.error('UNSUPPORTED', '官网返回的公开剧集媒体路径编码无效');
    }
    if (mediaPath.startsWith('/')) mediaPath = mediaPath.slice(1);
    if (!/^bkt(?:adminup|appupdata)\/(?:[a-z0-9._-]+\/)*[a-z0-9._-]+\.m3u8(?:\?[^#\\s]*)?$/i.test(mediaPath) ||
        mediaPath.split('?')[0].split('/').some(part => !part || part === '.' || part === '..')) {
      throw Park.error('UNSUPPORTED', '官网返回的公开剧集媒体路径格式不受支持：' + String(chosen.url || '').slice(0, 180));
    }
    const pathOnly = mediaPath.split('?')[0];
    const query = mediaPath.includes('?') ? '?' + mediaPath.split('?').slice(1).join('?') : '';
    const mediaUrl = API_ORIGIN + '/officialWebsite/video/' + encodeURIComponent(video.id) +
      '/m3u8/' + pathOnly.split('/').map(encodeURIComponent).join('/') + query;
    return [{
      label: '原画',
      url: mediaUrl,
      format: 'hls',
      preferred: true,
      headers: { Origin: ORIGIN, Referer: ORIGIN + '/videos/' + encodeURIComponent(slug) }
    }];
  }
});
