// 橙果短剧 Hentai-Park 适配器
// 基于 HGhub HPP 1.0 插件 chengguo.source.js 移植。
// 业务接口、签名与字段映射沿用上游；宿主 API 已改为 Park.register。
const SITE = 'https://chengguodj.com';
const API = 'https://api2.chengguodj.com';
const MOBILE_UA = 'Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36';
const CRYPT_KEY = '2acf7e91e9864673';
const CRYPT_IV = '1c29882d3ddfcfd6';
const SIGN_KEY = '5589d41f92a597d016b037ac37db243d';
const CRYPT_VER = 'v0';
const CATS = [
  { id: 'new', name: '最近更新', path: '/', mode: 'none' },
  { id: 'zhenren', name: '真人短剧', path: '/zhenren', mode: 'none' },
  { id: 'aiduanju', name: 'AI短剧', path: '/aiduanju', mode: 'none' },
  { id: 'manju', name: 'AI漫剧', path: '/manju', mode: 'none' },
  { id: 'mogai', name: 'AI魔改', path: '/mogai', mode: 'none' },
  { id: 'yuanchuang', name: '原创', path: '/yuanchuang', mode: 'none' },
  { id: 'browse', name: '全部作品', path: '/browse', mode: 'pageN' }
];
const MEDIA_HOSTS = [
  'hls.ohjzmm.cn', 'hls.wobiuy.cn', 'mts.hhjd.mobi',
  'tx-vv.doudou520.online', 'ts.zhixunkeji.xyz',
  'imgpublic.ycomesc.live', 'pic.gyezbp.cn', 'pic.mmgbaa.cn'
];
const COVER_KEY = 'f5d965df75336270';
const COVER_IV = '97b60394abc2fbe1';

const norm = v => typeof v === 'string' ? v : '';
const clean = v => norm(v).replace(/\s+/g, ' ').trim();
const pageNo = v => {
  const n = Number(v);
  return Number.isSafeInteger(n) && n > 0 ? n : 1;
};
function bytesFromText(s) { return Array.from(new TextEncoder().encode(String(s))); }
function textFromBytes(a) { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(a)); }
function bytesFromB64(s) {
  const bin = atob(String(s || '').replace(/ /g, '+'));
  const out = [];
  for (let i = 0; i < bin.length; i++) out.push(bin.charCodeAt(i));
  return out;
}
function b64FromBytes(a) {
  let bin = '';
  for (let i = 0; i < a.length; i++) bin += String.fromCharCode(a[i]);
  return btoa(bin);
}
function gfMul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    const hi = a & 128;
    a = (a << 1) & 255;
    if (hi) a ^= 27;
    b >>= 1;
  }
  return p;
}
function rot8(x, n) { return ((x << n) | (x >>> (8 - n))) & 255; }
const SBOX = new Uint8Array(256);
const ISBOX = new Uint8Array(256);
(function makeBoxes() {
  for (let a = 0; a < 256; a++) {
    let inv = 0;
    if (a) {
      inv = 1;
      for (let i = 0; i < 254; i++) inv = gfMul(inv, a);
    }
    const s = (inv ^ rot8(inv, 1) ^ rot8(inv, 2) ^ rot8(inv, 3) ^ rot8(inv, 4) ^ 99) & 255;
    SBOX[a] = s;
    ISBOX[s] = a;
  }
})();
function expandKey(key) {
  const out = new Uint8Array(176);
  out.set(key);
  let rcon = 1;
  for (let i = 16; i < 176; i += 4) {
    let a = out[i - 4], b = out[i - 3], c = out[i - 2], d = out[i - 1];
    if (i % 16 === 0) {
      const t = a;
      a = SBOX[b] ^ rcon; b = SBOX[c]; c = SBOX[d]; d = SBOX[t];
      rcon = gfMul(rcon, 2);
    }
    out[i] = out[i - 16] ^ a;
    out[i + 1] = out[i - 15] ^ b;
    out[i + 2] = out[i - 14] ^ c;
    out[i + 3] = out[i - 13] ^ d;
  }
  return out;
}
function addKey(s, keys, round) {
  const off = round * 16;
  for (let i = 0; i < 16; i++) s[i] ^= keys[off + i];
}
function subBytes(s, box) { for (let i = 0; i < 16; i++) s[i] = box[s[i]]; }
function shiftRows(s, inverse) {
  const t = s.slice();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const from = inverse ? (c - r + 4) & 3 : (c + r) & 3;
    s[4 * c + r] = t[4 * from + r];
  }
}
function mixColumns(s, inverse) {
  for (let c = 0; c < 4; c++) {
    const i = c * 4, a = s[i], b = s[i + 1], d = s[i + 2], e = s[i + 3];
    if (!inverse) {
      const t = a ^ b ^ d ^ e;
      s[i] = a ^ t ^ gfMul(a ^ b, 2);
      s[i + 1] = b ^ t ^ gfMul(b ^ d, 2);
      s[i + 2] = d ^ t ^ gfMul(d ^ e, 2);
      s[i + 3] = e ^ t ^ gfMul(e ^ a, 2);
    } else {
      s[i] = gfMul(a,14) ^ gfMul(b,11) ^ gfMul(d,13) ^ gfMul(e,9);
      s[i + 1] = gfMul(a,9) ^ gfMul(b,14) ^ gfMul(d,11) ^ gfMul(e,13);
      s[i + 2] = gfMul(a,13) ^ gfMul(b,9) ^ gfMul(d,14) ^ gfMul(e,11);
      s[i + 3] = gfMul(a,11) ^ gfMul(b,13) ^ gfMul(d,9) ^ gfMul(e,14);
    }
  }
}
function aesBlock(input, keys, inverse) {
  const s = input.slice();
  if (!inverse) {
    addKey(s, keys, 0);
    for (let r = 1; r < 10; r++) {
      subBytes(s, SBOX); shiftRows(s, false); mixColumns(s, false); addKey(s, keys, r);
    }
    subBytes(s, SBOX); shiftRows(s, false); addKey(s, keys, 10);
  } else {
    addKey(s, keys, 10);
    for (let r = 9; r > 0; r--) {
      shiftRows(s, true); subBytes(s, ISBOX); addKey(s, keys, r); mixColumns(s, true);
    }
    shiftRows(s, true); subBytes(s, ISBOX); addKey(s, keys, 0);
  }
  return Array.from(s);
}
function aesCbcEncrypt(text, keyText, ivText) {
  const key = bytesFromText(keyText), iv = bytesFromText(ivText);
  if (key.length !== 16 || iv.length !== 16) throw Park.error('CONFIG', '橙果 AES 参数长度错误');
  const keys = expandKey(new Uint8Array(key));
  const plain = bytesFromText(text);
  const pad = 16 - (plain.length % 16);
  for (let i = 0; i < pad; i++) plain.push(pad);
  let prev = iv, out = [];
  for (let off = 0; off < plain.length; off += 16) {
    const block = plain.slice(off, off + 16).map((v, i) => v ^ prev[i]);
    prev = aesBlock(block, keys, false);
    out = out.concat(prev);
  }
  return b64FromBytes(out);
}
function aesCbcDecryptB64(value, keyText, ivText) {
  const key = bytesFromText(keyText), iv = bytesFromText(ivText);
  const data = bytesFromB64(value);
  if (key.length !== 16 || iv.length !== 16 || !data.length || data.length % 16) {
    throw Park.error('PARSE', '橙果接口密文长度无效');
  }
  const keys = expandKey(new Uint8Array(key));
  let prev = iv, out = [];
  for (let off = 0; off < data.length; off += 16) {
    const block = data.slice(off, off + 16);
    const dec = aesBlock(block, keys, true);
    out = out.concat(dec.map((v, i) => v ^ prev[i]));
    prev = block;
  }
  const pad = out[out.length - 1];
  if (pad < 1 || pad > 16 || pad > out.length) throw Park.error('PARSE', '橙果接口解密填充无效');
  for (let i = out.length - pad; i < out.length; i++) if (out[i] !== pad) throw Park.error('PARSE', '橙果接口解密填充无效');
  return textFromBytes(out.slice(0, out.length - pad));
}
async function signature(fields) {
  const parts = Object.keys(fields).filter(k =>
    k !== 'sign' && k !== '_ver' && fields[k] !== null && fields[k] !== undefined
  ).sort().map(k => k + '=' + (k === 'data' ? String(fields[k]).replace(/ /g, '+') : fields[k]));
  const sha = await Park.crypto.sha256Hex(parts.join('&') + SIGN_KEY);
  return await Park.crypto.md5Hex(sha);
}
function safeCover(input) {
  const raw = typeof input === 'object' && input ? input.url : input;
  if (!raw) return '';
  try {
    const u = new URL(String(raw), SITE + '/');
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return '';
    const checked = Park.url.parse(u.href, SITE, [u.hostname]);
    return checked ? checked.href : '';
  } catch (_) { return ''; }
}
function coverOf(row) {
  const cover = row && row.cover;
  let url = safeCover(cover);
  if (!url && cover && typeof cover === 'object') url = safeCover(cover.fallback_url);
  if (!url) url = safeCover(row && row.cover_fallback_url);
  return url;
}
function cardCount(v) {
  if (typeof v !== 'number' && (typeof v !== 'string' || !/^\d+$/.test(v.trim()))) return 0;
  const n = Number(v);
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
}
function itemOf(row) {
  if (!row || !row.slug) return null;
  const title = clean(row.title);
  if (!title) return null;
  const item = { id: clean(row.slug), title, cover: coverOf(row), coverAspect: 9 / 16, mediaKind: 'video' };
  const intro = clean(row.intro);
  if (intro) item.subtitle = intro.slice(0, 500);
  const channel = row.channel || row.line;
  if (channel && channel.name) item.badge = clean(channel.name).slice(0, 12);
  const published = cardCount(row.published_episode_count);
  const latest = cardCount(row.latest_episode_number);
  const total = cardCount(row.total_episode_count) || cardCount(row.total_episodes);
  const finished = (row.serial_status || row.status) === 'completed';
  if (published) item.episodeCount = published;
  if (finished && total && total >= published && total >= latest) item.totalEpisodes = total;
  const tags = [];
  if (Array.isArray(row.tags)) for (const tag of row.tags) {
    const name = clean(typeof tag === 'string' ? tag : tag && tag.name);
    if (name && !tags.includes(name)) tags.push(name);
  }
  if (tags.length) item.tags = tags.slice(0, 20);
  return item;
}
function itemsOf(data) {
  const rows = Array.isArray(data && data.items) ? data.items :
    Array.isArray(data && data.dramas) ? data.dramas : [];
  const seen = new Set(), out = [];
  for (const row of rows) {
    const item = itemOf(row);
    if (item && !seen.has(item.id)) { seen.add(item.id); out.push(item); }
  }
  return out;
}
function pageResult(data, page, hasNextOverride) {
  const items = itemsOf(data);
  const pagination = data && data.pagination || {};
  const totalPages = Number(pagination.total_pages);
  const hasNext = typeof hasNextOverride === 'boolean' ? hasNextOverride :
    Number.isFinite(totalPages) && totalPages > page;
  return { items, page, totalPages: Number.isFinite(totalPages) ? totalPages : undefined, hasNext: items.length > 0 && hasNext };
}
async function apiData(plugin, path, body, jsonBody) {
  let payload, headers = { Accept: 'application/json', Origin: SITE, Referer: SITE + '/', 'User-Agent': MOBILE_UA };
  if (jsonBody) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body || {});
  } else {
    const fields = {
      _ver: CRYPT_VER,
      data: aesCbcEncrypt(JSON.stringify(body || {}), CRYPT_KEY, CRYPT_IV),
      timestamp: String(Math.floor(Date.now() / 1000)),
      client: 'ios'
    };
    fields.sign = await signature(fields);
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    payload = ['_ver', 'client', 'data', 'sign', 'timestamp'].map(k =>
      encodeURIComponent(k) + '=' + encodeURIComponent(fields[k])
    ).join('&');
  }
  const response = await plugin.http.request({
    url: API + path, method: 'POST', headers, body: payload, timeout: 20000
  });
  if (!response.ok) throw Park.error('HTTP', '橙果接口返回 HTTP ' + response.status);
  let envelope;
  try { envelope = JSON.parse(String(response.body || '')); }
  catch (_) { throw Park.error('PARSE', '橙果接口返回的 JSON 无效'); }
  if (!envelope || typeof envelope.data !== 'string') throw Park.error('PARSE', '橙果接口缺少加密数据');
  let parsed;
  try { parsed = JSON.parse(aesCbcDecryptB64(envelope.data, CRYPT_KEY, CRYPT_IV)); }
  catch (e) {
    if (e && e.code) throw e;
    throw Park.error('PARSE', '橙果接口数据解密失败');
  }
  if (!parsed || parsed.success === false) {
    throw Park.error('HTTP', clean(parsed && parsed.error && parsed.error.message) || '橙果接口请求失败');
  }
  return parsed.data || {};
}
async function listPage(plugin, path, page) {
  let data;
  try { data = await apiData(plugin, path, {}, false); }
  catch (e) { if (page > 1) return { items: [], page, hasNext: false }; throw e; }
  return pageResult(data, page);
}
function extractPageStream(html) {
  const raw = String(html || '')
    .replace(/\\u002[fF]/g, '/')
    .replace(/\\\//g, '/')
    .replace(/\\u0026/g, '&')
    .replace(/&amp;/g, '&');
  const candidates = [];
  const fieldRe = /"(?:source_url|h265_url|play_url|url)"\s*:\s*"([^"]+)"/gi;
  let match;
  while ((match = fieldRe.exec(raw))) candidates.push(match[1]);
  const urlRe = /https?:\/\/[^\s"'<>\\]+?\.m3u8(?:\?[^\s"'<>\\]*)?/gi;
  while ((match = urlRe.exec(raw))) candidates.push(match[0]);
  for (const value of candidates) {
    const url = value.replace(/\\u0026/g, '&').replace(/\\\//g, '/').replace(/\\u003d/gi, '=');
    if (/^https:\/\//i.test(url) && /\.m3u8(?:$|[?#])/i.test(url)) return url;
  }
  return '';
}
function checkedMediaUrl(raw) {
  let url;
  try { url = new URL(String(raw || '').trim()); }
  catch (_) { throw Park.error('PARSE', '橙果播放地址格式无效'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      !MEDIA_HOSTS.some(host => url.hostname === host || url.hostname.endsWith('.' + host))) {
    throw Park.error('BLOCKED', '橙果播放地址主机未列入白名单：' + url.hostname);
  }
  const checked = Park.url.parse(url.href, SITE, [url.hostname]);
  if (!checked) throw Park.error('BLOCKED', '橙果播放地址未通过安全校验');
  return checked.href;
}
async function pageStream(plugin, slug, episode) {
  const pageUrl = SITE + '/play/' + encodeURIComponent(slug) + '/' + encodeURIComponent(episode);
  const response = await plugin.http.request({
    url: pageUrl, method: 'GET',
    headers: { Accept: 'text/html,application/xhtml+xml', Referer: SITE + '/', 'User-Agent': MOBILE_UA },
    timeout: 20000
  });
  if (!response.ok) throw Park.error('HTTP', '橙果播放页返回 HTTP ' + response.status);
  const raw = extractPageStream(String(response.body || ''));
  if (!raw) throw Park.error('PARSE', '橙果播放页未找到 m3u8 地址');
  return checkedMediaUrl(raw);
}
function episodeRows(data) {
  const rows = Array.isArray(data && data.episodes) ? data.episodes : [];
  return rows.filter(row => row && Number.isFinite(Number(row.number)) && Number(row.number) >= 0);
}
Park.register({
  key: 'chengguo_duanju',
  name: '橙果短剧',
  version: '0.1.7',
  minAppVersion: '0.15.6',
  type: 'video',
  category: 'aiDrama',
  description: '0.1.7：移除原生媒体不允许的 User-Agent 请求头，规范播放源字段。',
  homepage: SITE + '/',
  domains: ['chengguodj.com', 'api2.chengguodj.com', 'hls.wobiuy.cn', 'mts.hhjd.mobi', 'tx-vv.doudou520.online', 'ts.zhixunkeji.xyz'],
  linkPatterns: ['(?:www\\\\.)?chengguodj\\\\.com/(?:drama|play)/([A-Za-z0-9_-]+)'],
  idPattern: '^[A-Za-z0-9_-]+$',
  network: { mode: 'native' },
  media: { mode: 'native', scope: 'session', origin: SITE },
  imageNetwork: {
    mode: 'browser', origin: SITE,
    domains: ['pic.gyezbp.cn', 'pic.mmgbaa.cn', 'imgpublic.ycomesc.live']
  },
  imageDecrypt: { type: 'aes-cbc', key: COVER_KEY, iv: COVER_IV },
  browseLayout: 'grid',
  defaultFeed: 'home',
  feeds: [
    { key: 'home', label: '首页推荐' },
    { key: 'hot', label: '热播榜' },
    { key: 'yuanchuang', label: '橙果原创' },
    { key: 'aiduanju', label: 'AI短剧' },
    { key: 'zhenren', label: '真人短剧' },
    { key: 'mogai', label: 'AI魔改' },
    { key: 'manju', label: 'AI漫剧' }
  ],
  async feed(key, { page = 1 } = {}) {
    const p = pageNo(page);
    if (key === 'home') {
      if (p > 1) return { sections: [], page: p, hasNext: false };
      const data = await apiData(this, '/api/v1/home', {}, false);
      const sections = [];
      const hot = itemsOf(data.hot || {});
      if (hot.length) sections.push({ title: '热播榜', items: hot });
      for (const channel of (Array.isArray(data.channel_sections) ? data.channel_sections : [])) {
        if (!channel || !channel.code || !channel.name) continue;
        const items = itemsOf(channel);
        if (items.length) sections.push({ title: clean(channel.name), items });
      }
      if (!sections.length) throw Park.error('PARSE', '橙果首页没有返回作品');
      return { sections, page: 1, hasNext: false };
    }
    if (key === 'hot') return listPage(this, '/api/v1/dramas?page=' + p + '&sort=hot', p);
    const channel = CHANNELS.find(c => c.code === key);
    if (!channel) throw Park.error('NOT_FOUND', '未知橙果栏目');
    return listPage(this, '/api/v1/channels/' + encodeURIComponent(channel.code) + '?page=' + p, p);
  },
  async search({ keyword, page = 1 } = {}) {
    const q = clean(keyword);
    if (!q) return { items: [], page: 1, hasNext: false };
    const p = pageNo(page);
    let data;
    try {
      data = await apiData(this, '/api/v1/search?q=' + encodeURIComponent(q) + '&page=' + p, {}, false);
    } catch (e) {
      if (p > 1) return { items: [], page: p, hasNext: false };
      throw e;
    }
    const pagination = data && data.pagination || {};
    return pageResult(data, p, !!pagination.dramas_has_more);
  },
  async detail(id) {
    const slug = clean(id);
    if (!/^[A-Za-z0-9_-]+$/.test(slug)) throw Park.error('INVALID_ID', '橙果作品编号无效');
    const data = await apiData(this, '/api/v1/dramas/' + encodeURIComponent(slug), {}, false);
    if (!data || (!data.slug && !data.title)) throw Park.error('PARSE', '橙果详情结构已变化');
    const item = itemOf({ ...data, slug: data.slug || slug }) || {
      id: slug, title: clean(data.title) || slug, cover: '', coverAspect: 9 / 16, mediaKind: 'video'
    };
    const tags = [];
    if (Array.isArray(data.tags)) for (const tag of data.tags) {
      const name = clean(typeof tag === 'string' ? tag : tag && tag.name);
      if (name && !tags.includes(name)) tags.push(name);
    }
    const channelName = clean(data.channel && data.channel.name);
    if (channelName && !tags.includes(channelName)) tags.unshift(channelName);
    const episodes = episodeRows(data).map((row, index) => ({
      id: String(Number(row.number)),
      title: clean(row.title) || ('第' + String(row.number || index + 1) + '集')
    }));
    const result = {
      id: slug, title: clean(data.title) || item.title, cover: item.cover,
      coverAspect: 9 / 16, subtitle: clean(data.intro), description: clean(data.intro),
      tags: tags.slice(0, 20), chapters: episodes
    };
    if (episodes.length === 1) result.singleChapterId = episodes[0].id;
    return result;
  },
  async videos(id, episodeId = '_') {
    const slug = clean(id);
    if (!/^[A-Za-z0-9_-]+$/.test(slug)) throw Park.error('INVALID_ID', '橙果作品编号无效');
    let chosen = clean(episodeId);
    if (!chosen || chosen === '_') {
      const detail = await apiData(this, '/api/v1/dramas/' + encodeURIComponent(slug), {}, false);
      const rows = episodeRows(detail);
      if (!rows.length) throw Park.error('NOT_FOUND', '橙果作品没有可播放剧集');
      chosen = String(Number(rows[0].number));
    }
    if (!/^\d+$/.test(chosen)) throw Park.error('INVALID_ID', '橙果剧集编号无效');

    let apiError = null;
    try {
      const data = await apiData(this, '/api/v1/dramas/' + encodeURIComponent(slug) + '/episodes/' + chosen, {}, true);
      const media = data && (data.media || data.episode && data.episode.media ||
        data.data && data.data.media) || data || {};
      const raw = clean(media.source_url || media.h265_url || media.play_url || media.url);
      if (raw) {
        const checked = checkedMediaUrl(raw);
        const isMp4 = /\.mp4(?:$|\?)/i.test(checked) || clean(media.format).toLowerCase() === 'mp4';
        return [{
          quality: 1080, label: '原站 API 线路', url: checked, format: isMp4 ? 'mp4' : 'hls',
          preferred: true, headers: { Referer: SITE + '/', Origin: SITE }
        }];
      }
      apiError = Park.error('PARSE', '单集接口没有返回可识别的播放地址');
    } catch (e) {
      apiError = e;
    }

    // 备用路径：与原站网页播放器一致，直接读取 /play/{slug}/{episode} 的 Nuxt 数据。
    try {
      const checked = await pageStream(this, slug, chosen);
      return [{
        quality: 1080, label: '原站网页备用线路', url: checked, format: 'hls',
        preferred: true, headers: { Referer: SITE + '/', Origin: SITE }
      }];
    } catch (pageError) {
      const reason = apiError && apiError.message ? apiError.message : 'API 播放地址获取失败';
      const fallback = pageError && pageError.message ? pageError.message : '网页播放页解析失败';
      throw Park.error('PARSE', '橙果播放地址获取失败；API：' + reason + '；网页备用：' + fallback);
    }
  }
});
