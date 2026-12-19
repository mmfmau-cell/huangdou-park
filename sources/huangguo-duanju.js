// 黄果短剧官方站（huangguo.com）
// Hentai-Park v0.17.0 adapter. Only the official origin is queried.
// The public HTML is parsed; no legacy TVBox API endpoints or lookalike domains are used.
const ORIGIN = 'https://huangguo.com';
const UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';

function safeUrl(value, base = ORIGIN) {
  if (!value) return '';
  try {
    const u = new URL(value, base);
    if (u.protocol !== 'https:' || u.hostname !== 'huangguo.com' || u.username || u.password) return '';
    return u.href;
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
  return { html: await response.text(), url };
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
    const cover = img && safeUrl(img.getAttribute('data-src') || img.getAttribute('data-lazy-src') || img.getAttribute('src'), pageUrl);
    const subtitle = clean(card.querySelector('[class*="desc"],[class*="episode"],[class*="meta"]'));
    seen.add(href);
    items.push({ id: slug, title, cover, subtitle: subtitle || undefined });
  }
  return items;
}
function getMeta(doc, selector) {
  const el = doc.querySelector(selector);
  return el ? (el.getAttribute('content') || '') : '';
}
function parseDetail(html, pageUrl, id) {
  const doc = Park.html.parse(html);
  const title = getMeta(doc, 'meta[property="og:title"]') || clean(doc.querySelector('h1')) ||
    (doc.querySelector('title') && clean(doc.querySelector('title'))) || String(id);
  const description = getMeta(doc, 'meta[name="description"]') ||
    getMeta(doc, 'meta[property="og:description"]') || clean(doc.querySelector('main p'));
  const cover = safeUrl(getMeta(doc, 'meta[property="og:image"]'), pageUrl);
  const chapters = [];
  const seen = new Set();
  for (const el of doc.querySelectorAll('a,button,[data-episode]')) {
    const label = clean(el) || el.getAttribute('aria-label') || '';
    const raw = el.getAttribute('data-episode') || el.getAttribute('data-episode-id') || '';
    const match = label.match(/(?:第\s*)?(\d+)\s*(?:集|期)/) || raw.match(/\d+/);
    if (!match) continue;
    const n = String(match[1] || match[0]);
    if (seen.has(n)) continue;
    seen.add(n);
    chapters.push({ id: n, title: '第' + n + '集' });
  }
  return { id: String(id), title, cover, subtitle: description, chapters };
}

Park.register({
  key: 'huangguo_official',
  name: '黄果短剧（官方）',
  version: '0.2.0',
  minAppVersion: '0.9.2',
  type: 'video',
  category: 'aiDrama',
  description: '黄果短剧官方站公开页面适配；仅访问 huangguo.com',
  homepage: ORIGIN + '/',
  domains: ['huangguo.com'],
  linkPatterns: ['huangguo\\.com/videos/([a-z0-9-]+)'],
  idPattern: '^[a-z0-9-]+$',
  network: { mode: 'auto' },
  media: { mode: 'native', origin: ORIGIN },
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
    return { items, page: p, hasNext: items.length > 0 && /(?:下一页|下页|rel=["']next["'])/.test(result.html) };
  },

  async search({ keyword, page = 1 } = {}) {
    const q = String(keyword || '').trim();
    if (!q) return { items: [], page: 1, hasNext: false };
    const home = await getPage(this, '/');
    const doc = Park.html.parse(home.html);
    const form = doc.querySelector('form');
    if (!form) throw Park.error('UNSUPPORTED', '官网搜索表单暂未能从公开页面解析');
    const action = safeUrl(form.getAttribute('action') || '/search', home.url);
    if (!action) throw Park.error('BLOCKED', '搜索表单目标不是官方主站');
    const field = form.querySelector('input[type="search"],input[name*="keyword"],input[name*="q"],input[name*="search"]');
    const fieldName = field && field.getAttribute('name');
    if (!fieldName) throw Park.error('UNSUPPORTED', '官网搜索参数尚未识别');
    const sep = action.includes('?') ? '&' : '?';
    const url = action + sep + encodeURIComponent(fieldName) + '=' + encodeURIComponent(q) +
      (Number(page) > 1 ? '&page=' + Math.max(1, Number(page)) : '');
    const result = await getPage(this, url);
    const items = extractCards(result.html, result.url);
    return { items, page: Math.max(1, Number(page) || 1), hasNext: items.length > 0 && /(?:下一页|下页|rel=["']next["'])/.test(result.html) };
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
    const doc = Park.html.parse(result.html);
    const sources = [];
    for (const el of doc.querySelectorAll('video source[src], video[src]')) {
      const raw = el.getAttribute('src');
      const url = safeUrl(raw, result.url);
      if (url) sources.push({ url, format: /\\.mp4(?:\\?|$)/i.test(url) ? 'video/mp4' : 'application/x-mpegURL' });
    }
    if (!sources.length) {
      throw Park.error('UNSUPPORTED', '官网播放地址由页面脚本动态加载；当前公开 HTML 未暴露可直接播放的媒体地址，暂不猜测或绕过其播放器。');
    }
    return sources;
  }
});
