// 黄果短剧 - Hentai-Park site plugin
// Independent implementation based on the publicly observable site endpoints.
// No TVBox runtime or third-party spider dependency is used.
const UA = 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36';
const INITIAL = 'https://huangguo6.com';
const PUBLISHERS = [
  'https://huangguo6.com/',
  'https://huangguoai.ai/',
  'https://hgdhy1.com/way-home'
];
const ALLOWED_ROOTS = ['huangguo6.com', 'huangguoai.ai', 'hgdhy1.com', 'nx51k64p.cc', 'hfdqcn.cn'];
const isAllowedHost = host => ALLOWED_ROOTS.some(root => host === root || host.endsWith('.' + root));
const isContent = html => /hg-card-grid|hg-drama-card/.test(String(html || ''));
const text = node => Park.html.text(node).replace(/\s+/g, ' ').trim();
const abs = (value, base) => {
  if (!value) return '';
  try {
    const u = new URL(value, base);
    if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return '';
    return Park.url.parse(u.href, base, [u.hostname])?.href || '';
  } catch (_) { return ''; }
};
const pagePath = (path, page) => path + (page > 1 ? (path.endsWith('/') ? '' : '/') + page + '/' : '');
const resolver = Park.createDomainResolver({
  initialOrigin: INITIAL,
  accept(origin) {
    try {
      const u = new URL(origin);
      return u.protocol === 'https:' && (!u.port || u.port === '443') &&
        !u.username && !u.password && isAllowedHost(u.hostname.toLowerCase());
    } catch (_) { return false; }
  },
  async discover(http) {
    const found = [];
    for (const url of PUBLISHERS) {
      try {
        const html = await http.text(url, { timeout: 9000, headers: { 'User-Agent': UA } });
        const patterns = [
          /线路\s*\d+\s*地址\s*([a-z0-9][a-z0-9.-]*\.[a-z]+)/gi,
          /https?:\/\/([a-z0-9-]+\.[a-z0-9-]+\.cc)\b/gi,
          /routeDomain__[A-Za-z0-9_]+">([a-z0-9][a-z0-9.-]*\.[a-z]{2,})</gi,
          /立即进入\s*(https?:\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,}))/gi
        ];
        for (const re of patterns) {
          let m;
          while ((m = re.exec(html))) {
            const host = String(m[2] || m[1]).toLowerCase();
            if (isAllowedHost(host)) found.push('https://' + host);
          }
        }
      } catch (_) {}
    }
    return [...new Set(found)];
  },
  verify: isContent
});

function cardItems(html, base, rank = false) {
  const doc = Park.html.parse(html);
  const selector = rank ? '.hg-rank-item' : '.hg-drama-card';
  return [...doc.querySelectorAll(selector)].map(el => {
    const link = el.querySelector('a[href*="/video/"]');
    const match = link && /\/video\/(\d+)/.exec(link.getAttribute('href') || '');
    const titleNode = el.querySelector(rank ? '.hg-rank-item__title a' : '.hg-drama-card__title a');
    const image = el.querySelector('img');
    const title = text(titleNode || link);
    if (!match || !title) return null;
    const rawCover = image && (image.getAttribute('data-src') || image.getAttribute('src'));
    const remark = text(el.querySelector(rank ? '.hg-rank-item__ep' : '.hg-drama-card__episode')) ||
      text(el.querySelector(rank ? '.hg-rank-item__score' : '.hg-drama-card__score'));
    return {
      id: match[1], title, cover: abs(rawCover, base),
      subtitle: remark || undefined
    };
  }).filter(Boolean);
}

function pageHasNext(html, page, items) {
  const doc = Park.html.parse(html);
  const pages = [...doc.querySelectorAll('[data-pages]')]
    .map(el => Number(el.getAttribute('data-pages')) || 0);
  const max = Math.max(1, ...pages);
  return page < max || !!doc.querySelector('a[rel="next"], .pagination a.next, a.next');
}

Park.register({
  key: 'huangguo_duanju',
  name: '黄果短剧',
  version: '0.1.0',
  minAppVersion: '0.9.2',
  type: 'video',
  category: 'aiDrama',
  description: '黄果原创短剧、AI短剧与AI漫剧',
  homepage: INITIAL + '/',
  domains: ALLOWED_ROOTS,
  linkPatterns: ['huangguo[^/]+/video/(\\d+)'],
  idPattern: '^\\d+$',
  network: { mode: 'auto' },
  media: {
    mode: 'native',
    origin: INITIAL,
    requestHeaders: { 'x-cdn-auth': { scope: 'playback-origin' } }
  },
  imageDecrypt: {
    type: 'aes-cbc',
    key: 'f5d965df75336270',
    iv: '97b60394abc2fbe1'
  },
  browseLayout: 'grid',
  defaultFeed: 'recommend',
  feeds: [
    { key: 'recommend', label: '推荐' },
    { key: 'newest', label: '全部上新' },
    { key: 'original', label: '黄果原创', options: [
      { key: 'sub', label: '类型', type: 'select', default: '', values: [
        { value: '', label: '全部' }, { value: 'manju', label: '漫剧' }, { value: 'duanju', label: '短剧' }
      ]}
    ]},
    { key: 'ai_duanju', label: 'AI短剧', options: [
      { key: 'tab', label: '排序', type: 'select', default: 'hot', values: [
        { value: 'hot', label: '热播' }, { value: 'latest', label: '最近更新' }, { value: 'random', label: '随机' }
      ]}
    ]},
    { key: 'ai_manju', label: 'AI漫剧', options: [
      { key: 'tab', label: '排序', type: 'select', default: 'hot', values: [
        { value: 'hot', label: '热播' }, { value: 'latest', label: '最近更新' }, { value: 'random', label: '随机' }
      ]}
    ]},
    { key: 'ranks', label: '排行榜', options: [
      { key: 'tab', label: '榜单', type: 'select', default: 'hot', values: [
        { value: 'hot', label: '热播榜' }, { value: 'recommend', label: '推荐榜' }, { value: 'potential', label: '飙升榜' }
      ]}
    ]}
  ],

  async feed(key, { page = 1, options = {} } = {}) {
    const p = Math.max(1, Number(page) || 1);
    let path, isRank = false, panel = '';
    switch (key) {
      case 'recommend': path = pagePath('/recommend', p); break;
      case 'newest': path = pagePath('/newest', p); break;
      case 'original': {
        const sub = options.sub === 'manju' || options.sub === 'duanju' ? options.sub : '';
        path = pagePath(sub ? '/original/' + sub : '/original', p);
        break;
      }
      case 'ai_duanju':
      case 'ai_manju': {
        const root = key === 'ai_duanju' ? '/ai-duanju' : '/ai-manju';
        const tab = ['hot', 'latest', 'random'].includes(options.tab) ? options.tab : 'hot';
        panel = tab;
        path = tab === 'latest' ? pagePath(root, p) :
          tab === 'random' ? pagePath(root + '/random', p) : pagePath(root + '/hot', p);
        break;
      }
      case 'ranks': {
        const tab = ['hot', 'recommend', 'potential'].includes(options.tab) ? options.tab : 'hot';
        path = '/ranks/' + tab + '/';
        isRank = true;
        if (p > 1) return { items: [], page: p, totalPages: 1, hasNext: false };
        break;
      }
      default: throw Park.error('NOT_FOUND', '未知的黄果短剧栏目');
    }
    const { response, origin } = await resolver.request(this, path, {
      headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Referer': INITIAL + '/' },
      timeout: 15000
    });
    const html = response.body !== undefined ? String(response.body) : await response.text();
    const items = cardItems(html, origin, isRank);
    return { items, page: p, hasNext: isRank ? false : pageHasNext(html, p, items) };
  },

  async search({ keyword, page = 1 } = {}) {
    const q = String(keyword || '').trim();
    if (!q) return { items: [], page: 1, hasNext: false };
    const p = Math.max(1, Number(page) || 1);
    const path = '/search/video/' + encodeURIComponent(q) + '/' + (p > 1 ? p + '/' : '');
    const { response, origin } = await resolver.request(this, path, {
      headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml', 'Referer': INITIAL + '/' },
      timeout: 15000
    });
    const html = response.body !== undefined ? String(response.body) : await response.text();
    return { items: cardItems(html, origin), page: p, hasNext: pageHasNext(html, p) };
  },

  async detail(id) {
    if (!/^\d+$/.test(String(id))) throw Park.error('INVALID_ID', '无效的作品编号');
    const { origin } = await resolver.request(this, '/', { headers: { 'User-Agent': UA }, timeout: 12000 });
    const r = await this.http.request({
      url: origin + '/api/videos/' + encodeURIComponent(String(id)),
      headers: { 'User-Agent': UA, 'Accept': 'application/json', 'Referer': origin + '/', 'Origin': origin },
      timeout: 15000
    });
    const payload = await r.json();
    if (!payload || payload.status !== 1 || !payload.data) throw Park.error('UPSTREAM', '黄果详情接口返回异常');
    const d = payload.data;
    const episodes = Array.isArray(d.episodes) ? d.episodes : [];
    const chapters = episodes.map((ep, i) => ({
      id: String(ep.ep_num !== undefined ? ep.ep_num : i + 1),
      title: String(ep.title || ('第' + (ep.ep_num || i + 1) + '集'))
    }));
    const tags = Array.isArray(d.tags) ? d.tags.map(String) : [];
    return {
      id: String(d.id || id),
      title: String(d.title || ''),
      cover: abs(d.cover, origin),
      subtitle: String(d.description || ''),
      tags,
      chapters,
      metadata: {
        finished: !!d.is_finished,
        episodeCount: Number(d.episode_count || episodes.length || 0)
      }
    };
  },

  async videos(id, episodeId = '_') {
    if (!/^\d+$/.test(String(id)) || !/^\d+$/.test(String(episodeId))) {
      throw Park.error('INVALID_ID', '无效的剧集编号');
    }
    const { origin } = await resolver.request(this, '/', { headers: { 'User-Agent': UA }, timeout: 12000 });
    // Playback is a stateful POST and is intentionally never replayed against another domain.
    const r = await this.http.request({
      url: origin + '/api/videos/' + encodeURIComponent(String(id)) +
        '/episodes/' + encodeURIComponent(String(episodeId)) + '/playback',
      method: 'POST',
      json: {},
      headers: {
        'User-Agent': UA, 'Accept': 'application/json',
        'Content-Type': 'application/json', 'Referer': origin + '/', 'Origin': origin
      },
      timeout: 15000
    });
    const payload = await r.json();
    if (!payload || payload.status !== 1 || !payload.data) throw Park.error('UPSTREAM', '黄果播放接口返回异常');
    const d = payload.data;
    const url = String((d.streams && d.streams.main) || '');
    if (!url) throw Park.error('NO_VIDEO', '该剧集暂时没有可用播放线路');
    const media = abs(url, origin);
    if (!media) throw Park.error('BLOCKED', '播放地址不是允许的 HTTPS 媒体地址');
    const headers = {};
    if (d.cdn && d.cdn.authKey && d.cdn.authValue) {
      const key = String(d.cdn.authKey);
      if (key.toLowerCase() === 'x-cdn-auth') headers['x-cdn-auth'] = String(d.cdn.authValue);
    }
    const format = /\.mp4(?:\?|$)/i.test(media) ? 'video/mp4' : 'application/x-mpegURL';
    return [{ url: media, format, headers }];
  }
});
