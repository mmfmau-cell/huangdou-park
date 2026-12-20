// adapter update
// SHA-256 is generated from this exact committed source during CI.
// Route prefix is kept separate from the API path constants.
// 野果短剧独立适配器；基于原站公开发布页与公开只读 API。
// 线路只接受发布页公布的 HTTPS 主机，媒体地址仅使用本次播放接口返回值。
// 每次运行先验证发布页线路，再初始化 Hentai-Park 域名解析器。
const PORTAL = 'https://ygdj35.com/';
const FALLBACK_ORIGIN = 'https://www.yeguodj.com';
const UA = 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36';
const AES_KEY = '2acf7e91e9864673';
const AES_IV = '1c29882d3ddfcfd6';
const LIMIT = 20;
const COMMON = {
  bundleId: 'com.pwa.mater', version: '1.3.2', oauth_type: 'web',
  language: 'zh', via: 'pwa', oauth_id: '7d05538c4b8a5e74e82f93c0dab0163c',
  token: '', trace_id: '7d05538c4b8a5e74e82f93c0dab0163c'
};

function b64ToBytes(s) {
  const value = String(s || '').replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(value);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function bytesToText(bytes) {
  try { return new TextDecoder('utf-8').decode(bytes); }
  catch (_) { let s=''; for (const b of bytes) s+=String.fromCharCode(b); return s; }
}
// ---- 纯 JS AES-128-CBC 解密（aesX 缺失时的兜底）----
function ygGfMul(a, b) {
  let p = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    const hi = a & 0x80;
    a = (a << 1) & 0xff;
    if (hi) a ^= 0x1b;
    b >>= 1;
  }
  return p;
}
const YG_SBOX = new Uint8Array(256);
const YG_ISBOX = new Uint8Array(256);
(function () {
  for (let a = 0; a < 256; a++) {
    let inv = 0;
    if (a) {
      inv = 1;
      for (let i = 0; i < 254; i++) inv = ygGfMul(inv, a);
    }
    let s = inv, x = inv;
    for (let i = 0; i < 4; i++) { x = ((x << 1) | (x >> 7)) & 0xff; s ^= x; }
    s ^= 0x63;
    YG_SBOX[a] = s;
    YG_ISBOX[s] = a;
  }
})();
function ygExpandKey(key) {
  const w = new Uint8Array(176);
  w.set(key);
  let rcon = 1;
  for (let i = 16; i < 176; i += 4) {
    let t0 = w[i - 4], t1 = w[i - 3], t2 = w[i - 2], t3 = w[i - 1];
    if (i % 16 === 0) {
      const tmp = t0;
      t0 = YG_SBOX[t1] ^ rcon;
      t1 = YG_SBOX[t2];
      t2 = YG_SBOX[t3];
      t3 = YG_SBOX[tmp];
      rcon = ygGfMul(rcon, 2);
    }
    w[i] = w[i - 16] ^ t0;
    w[i + 1] = w[i - 15] ^ t1;
    w[i + 2] = w[i - 14] ^ t2;
    w[i + 3] = w[i - 13] ^ t3;
  }
  return w;
}
const YG_M9 = new Uint8Array(256);
const YG_M11 = new Uint8Array(256);
const YG_M13 = new Uint8Array(256);
const YG_M14 = new Uint8Array(256);
(function () {
  for (let i = 0; i < 256; i++) {
    YG_M9[i] = ygGfMul(i, 9);
    YG_M11[i] = ygGfMul(i, 11);
    YG_M13[i] = ygGfMul(i, 13);
    YG_M14[i] = ygGfMul(i, 14);
  }
})();
const YG_A = new Uint8Array(16);
const YG_B = new Uint8Array(16);
function ygDecBlock(rk, src, so, dst, dOff) {
  const s = YG_A, t = YG_B;
  for (let i = 0; i < 16; i++) s[i] = src[so + i] ^ rk[160 + i];
  for (let round = 9; round >= 0; round--) {
    t.set(s);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) s[r + 4 * c] = YG_ISBOX[t[r + 4 * ((c - r + 4) & 3)]];
    }
    const k = round * 16;
    for (let i = 0; i < 16; i++) s[i] ^= rk[k + i];
    if (round > 0) {
      for (let c = 0; c < 4; c++) {
        const a0 = s[4 * c], a1 = s[4 * c + 1], a2 = s[4 * c + 2], a3 = s[4 * c + 3];
        t[4 * c] = YG_M14[a0] ^ YG_M11[a1] ^ YG_M13[a2] ^ YG_M9[a3];
        t[4 * c + 1] = YG_M9[a0] ^ YG_M14[a1] ^ YG_M11[a2] ^ YG_M13[a3];
        t[4 * c + 2] = YG_M13[a0] ^ YG_M9[a1] ^ YG_M14[a2] ^ YG_M11[a3];
        t[4 * c + 3] = YG_M11[a0] ^ YG_M13[a1] ^ YG_M9[a2] ^ YG_M14[a3];
      }
      s.set(t);
    }
  }
  for (let i = 0; i < 16; i++) dst[dOff + i] = s[i];
}
function ygAesCbcDec(key, iv, data) {
  const rk = ygExpandKey(key);
  const n = data.length - (data.length % 16);
  const out = new Uint8Array(n);
  let prev = iv;
  for (let off = 0; off < n; off += 16) {
    ygDecBlock(rk, data, off, out, off);
    for (let i = 0; i < 16; i++) out[off + i] ^= prev[i];
    prev = data.subarray(off, off + 16);
  }
  return out;
}
function pkcs7Unpad(u8) {
  const n = u8.length;
  if (!n) return u8;
  const pad = u8[n - 1];
  if (pad < 1 || pad > 16 || pad > n) return u8;
  for (let i = n - pad; i < n; i++) if (u8[i] !== pad) return u8;
  return u8.subarray(0, n - pad);
}
function aesDecrypt(dataB64) {
  let plain = '';
  if (typeof aesX === 'function') {
    try { plain = aesX('AES/CBC', false, String(dataB64), true, AES_KEY, AES_IV, false); } catch (e) { plain = ''; }
  }
  if (plain) return plain;
  try {
    const key = Uint8Array.from(AES_KEY, ch => ch.charCodeAt(0));
    const iv = Uint8Array.from(AES_IV, ch => ch.charCodeAt(0));
    return bytesToText(pkcs7Unpad(ygAesCbcDec(key, iv, b64ToBytes(dataB64))));
  } catch (e) {
    return '';
  }
}

function decryptPayload(value) {
  const plain = aesDecrypt(value);
  if (!plain) throw Park.error('PARSE', '野果接口响应解密失败');
  let parsed;
  try { parsed = JSON.parse(plain); } catch (_) { throw Park.error('PARSE', '野果接口数据格式错误'); }
  if (!parsed || Number(parsed.status) !== 1) {
    throw Park.error('HTTP', String(parsed?.msg || '野果接口暂不可用'));
  }
  return parsed.data;
}
function decodePortal(html) {
  const m = /Base64\.decode\(\s*["']([^"']+)["']\s*\)/.exec(String(html || ''));
  if (!m) return '';
  try { return bytesToText(b64ToBytes(m[1])); } catch (_) { return ''; }
}
function parseLines(text) {
  const out = [];
  for (const name of ['lineAry', 'backupLine']) {
    const m = new RegExp('var\\s+' + name + '\\s*=\\s*\\[([\\s\\S]*?)\\]').exec(text || '');
    if (!m) continue;
    for (const match of m[1].matchAll(/["']([^"']+)["']/g)) {
      const value = match[1].replace(/\\\//g, '/').replace(/\/+$/, '');
      try {
        const u = new URL(value);
        if (u.protocol === 'https:' && !u.username && !u.password && !u.port && u.pathname === '/' && !u.search && !u.hash && !out.includes(u.origin)) out.push(u.origin);
      } catch (_) {}
    }
  }
  return out;
}
let resolver = null;
async function rawApiAt(source, origin, path, params = {}) {
  const form = {...COMMON};
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== null) form[key] = String(value);
  const response = await source.http.request({
    url: origin + '/api.php' + path,
    method: 'POST',
    form,
    headers: {Accept:'application/json'},
    timeout:15000,
    mode:'native'
  });
  if (!response.ok) throw Park.error('HTTP','野果线路探测失败');
  let outer;
  try { outer=JSON.parse(String(response.body||'')); } catch (_) { throw Park.error('PARSE','野果线路响应格式错误'); }
  if (!outer || Number(outer.errcode)!==0 || !outer.data) throw Park.error('PARSE','野果线路响应缺少数据');
  return decryptPayload(String(outer.data));
}
async function createResolver(source) {
  const portal = await source.http.request({url:PORTAL,headers:{'User-Agent':UA,'Accept':'text/html'},timeout:15000});
  if (!portal.ok) throw Park.error('NETWORK','无法读取野果官方线路发布页');
  const candidates = parseLines(decodePortal(portal.body));
  if (FALLBACK_ORIGIN && !candidates.includes(FALLBACK_ORIGIN)) candidates.push(FALLBACK_ORIGIN);
  for (const candidate of candidates) {
    try {
      const ping = await rawApiAt(source,candidate,'/api/theater/exploreList',{page:1,limit:1});
      if (!Array.isArray(ping?.list)) continue;
      return Park.createDomainResolver({
        initialOrigin:candidate,
        accept(origin) {
          try {
            const host=new URL(origin).hostname;
            return host==='yeguodj.com'||host.endsWith('.yeguodj.com')||
              host==='twsqcgml.cc'||host.endsWith('.twsqcgml.cc');
          } catch (_) { return false; }
        },
        async discover(http) {
          const response=await http.request({url:PORTAL,headers:{'User-Agent':UA,'Accept':'text/html'},timeout:15000});
          return response.ok?parseLines(decodePortal(response.body)):[];
        },
        verify(body) {
          const html=String(body||'');
          return html.length>100 && /野果|playlet|theater|api\.php/i.test(html);
        }
      });
    } catch (_) {}
  }
  throw Park.error('NETWORK','没有找到可用的野果官方线路');
}

async function api(path, params = {}) {
  const form = {...COMMON};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) form[key] = String(value);
  }
  if (!resolver) resolver = await createResolver(this);
  const result = await resolver.request(this, '/api.php' + path, {
    method: 'POST',
    form,
    headers: {Accept:'application/json'},
    timeout:18000,
    readOnly:true,
    allowDomainRetry:true
  });
  const response = result.response;
  if (!response.ok) throw Park.error('HTTP', '野果接口请求失败（HTTP ' + response.status + '）');
  let outer;
  try { outer = JSON.parse(String(response.body || '')); }
  catch (_) { throw Park.error('PARSE', '野果接口返回了无效 JSON'); }
  if (!outer || Number(outer.errcode) !== 0 || !outer.data) {
    throw Park.error('HTTP', '野果接口拒绝了请求');
  }
  return decryptPayload(String(outer.data));
}
function itemOf(raw) {
  const id = raw?.video_id ?? raw?.id;
  const title = String(raw?.title || raw?.name || '').trim();
  if (id === undefined || id === null || !title) return null;
  const badge = raw?.badge?.text || raw?.serialize_status_text || raw?.play_count_text || '';
  const cover = safeCover(raw?.cover || raw?.cover_img);
  return {id:String(id), title, cover, coverAspect:9/16, subtitle:String(badge || '').trim() || undefined,
    tags:Array.isArray(raw?.tags) ? raw.tags.map(String).slice(0,20) : undefined};
}
function safeCover(value) {
  if (!value) return '';
  try {
    const u = new URL(String(value));
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return '';
    const encoded = btoa(u.href).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/g, '');
    return 'https://tvboxsaber.dpdns.org/ygpic?u=' + encoded;
  } catch (_) { return ''; }
}
function pageOf(data, page) {
  const rows = Array.isArray(data?.list) ? data.list : [];
  const items = rows.map(itemOf).filter(Boolean);
  const total = Number(data?.total) || items.length;
  const limit = Number(data?.limit) || LIMIT;
  return {items, page, total, totalPages:Math.max(1,Math.ceil(total/limit)), hasNext:page < Math.ceil(total/limit)};
}
function cleanText(value) {
  return String(value || '').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
}

Park.register({
  key:'yeguo_duanju',
  name:'野果短剧',
  version:'0.1.10',
  minAppVersion:'0.9.2',
  type:'video',
  category:'aiDrama',
  description:'野果短剧公开 API 适配，自动发现官方线路。',
  homepage:PORTAL,
  domains:['ygdj35.com','yeguodj.com','twsqcgml.cc'],
  linkPatterns:['(?:ygdj35\\.com|yeguodj\\.com)/[^?]*?(?:video|detail)[=/]([0-9]+)'],
  idPattern:'^[0-9]+$',
  network:{mode:'native'},
  media:{mode:'native',scope:'session',origin:'https://ygdj35.com'},
  imageNetwork:{mode:'browser',origin:'https://tvboxsaber.dpdns.org',domains:['tvboxsaber.dpdns.org']},
  browseLayout:'grid',
  defaultFeed:'original',
  feeds:[
    {key:'original',label:'野果原创'},
    {key:'explore',label:'探索分类'},
    {key:'rank',label:'排行榜'},
    {key:'urge',label:'催更榜'}
  ],
  async feed(key,{page=1,options={}}={}) {
    const p=Math.max(1,Number(page)||1);
    let path,params={page:p,limit:LIMIT};
    if(key==='original') path='/api/theater/originalList';
    else if(key==='explore') {
      path='/api/theater/exploreList';
      for(const k of ['theme','setting','background','time','recommend']) if(options[k]!==undefined&&String(options[k])!=='') params[k]=String(options[k]);
    } else if(key==='rank') {
      path='/api/theater/videoRank'; params.rank=options.rank||'week';
    } else if(key==='urge') {
      path='/api/urge/rank'; params.period=options.period||'week';
    } else throw Park.error('NOT_FOUND','未知栏目');
    return pageOf(await api.call(this,path,params),p);
  },
  async search({keyword,page=1}={}) {
    const q=String(keyword||'').trim();
    if(!q) return {items:[],page:1,hasNext:false};
    const p=Math.max(1,Number(page)||1);
    return pageOf(await api.call(this,'/api/search/result',{keyword:q,page:p,limit:LIMIT}),p);
  },
  async detail(id) {
    const workId=String(id||'');
    if(!/^\d+$/.test(workId)) throw Park.error('INVALID_ID','无效作品编号');
    const d=await api.call(this,'/api/playlet/detail',{video_id:workId});
    const episodes=Array.isArray(d?.episodes)?d.episodes:[];
    const chapters=episodes.filter(ep=>ep&&ep.id!==undefined&&ep.id!==null).map((ep,index)=>({
      id:String(ep.id),title:cleanText(ep.title)||('第'+String(ep.sort||index+1)+'集')
    }));
    const tags=Array.isArray(d?.tags)?d.tags.map(String):[];
    return {
      id:String(d?.video_id??workId),
      title:String(d?.title||'野果短剧作品'),
      cover:safeCover(d?.cover || d?.cover_img || d?.poster || d?.poster_url || d?.social_cover),
      coverAspect:9/16,
      subtitle:cleanText(d?.serialize_status_text||''),
      description:cleanText(d?.description)+(tags.length?'\\n标签：'+tags.join(' / '):''),
      tags,
      chapters
    };
  },
  async videos(id,episodeId='_') {
    const workId=String(id||'');
    if(!/^\d+$/.test(workId)) throw Park.error('INVALID_ID','无效作品编号');
    const d=await api.call(this,'/api/playlet/detail',{video_id:workId});
    const episodes=Array.isArray(d?.episodes)?d.episodes:[];
    const chosen=episodeId==='_'||!episodeId?episodes[0]:episodes.find(ep=>String(ep.id)===String(episodeId));
    if(!chosen) throw Park.error('NOT_FOUND','没有找到该集');
    const playback=await api.call(this,'/api/playlet/play',{video_id:workId,episode_id:String(chosen.id)});
    let url=String(playback?.video_url||'');
    if(!url&&Array.isArray(playback?.video_lines)) url=String(playback.video_lines.find(x=>x?.url)?.url||'');
    if(!url) throw Park.error('UNSUPPORTED','原站没有返回可播放地址');
    let parsed;
    try { parsed=new URL(url); } catch (_) { throw Park.error('PARSE','播放地址格式错误'); }
    if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.port) throw Park.error('BLOCKED','播放地址必须为 HTTPS 公网地址');
    const format=/\.mp4(?:$|\?)/i.test(parsed.href)?'mp4':'hls';
    return [{label:'原站线路',url:parsed.href,format,preferred:true,
      headers:{Referer:'https://ygdj35.com/',Origin:'https://ygdj35.com'}}];
  }
});
