/* 黄果短剧：Hentai-Park v2 独立适配。仅解析原站 HTML/JSON，不执行远程脚本。 */
const UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/122.0.0.0 Mobile Safari/537.36';
const PUBLIC_PAGES = ['https://huangguo6.com/', 'https://huangguoai.ai/', 'https://hgdhy1.com/way-home'];
const ALLOWED_HOST = /(?:^|\.)(?:huangguo6\.com|huangguoai\.ai|hgdhy1\.com|nx51k64p\.cc|hfdqcn\.cn)$/i;
const START = 'https://huangguo6.com';
const resolver = Park.createDomainResolver({
  initialOrigin: START,
  accept(origin) {
    try { const u = new URL(origin); return u.protocol === 'https:' && !u.port && !u.username && !u.password && ALLOWED_HOST.test(u.hostname); }
    catch (_) { return false; }
  },
  async discover(http) {
    const found = [];
    for (const page of PUBLIC_PAGES) {
      try {
        const r = await http.get(page);
        const html = r.body || '';
        const patterns = [
          /线路\s*\d+\s*地址\s*([a-z0-9][a-z0-9.-]*\.[a-z]+)/gi,
          /https?:\/\/([a-z0-9-]+\.(?:nx51k64p\.cc|hfdqcn\.cn))/gi,
          /routeDomain__[A-Za-z0-9_]+">([a-z0-9][a-z0-9.-]*\.[a-z]{2,})</gi,
          /立即进入\s*(https?:\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,}))/gi,
        ];
        for (const re of patterns) {
          let m;
          while ((m = re.exec(html))) {
            const host = (m[2] || m[1]).toLowerCase();
            if (ALLOWED_HOST.test(host)) found.push('https://' + host);
          }
        }
      } catch (_) {}
    }
    return [...new Set(found)];
  },
  verify(body) { return /hg-card-grid|hg-drama-card|黄果/.test(String(body || '')); },
});

function text(el) { return Park.html.text(el).replace(/\s+/g, ' ').trim(); }
function safeImage(value) {
  try { const u = new URL(String(value || ''), START); return Park.url.parse(u.href, START, [u.hostname])?.href || ''; }
  catch (_) { return ''; }
}
function cardItems(doc) {
  const out = [];
  for (const el of doc.querySelectorAll('.hg-drama-card')) {
    const a = el.querySelector('a[href*="/video/"]');
    const m = a && /\/video\/(\d+)\//.exec(a.getAttribute('href') || '');
    const title = text(el.querySelector('.hg-drama-card__title a')) || text(a);
    if (!m || !title || out.some(x => x.id === m[1])) continue;
    const img = el.querySelector('img');
    const cover = safeImage(img?.getAttribute('data-src') || img?.getAttribute('src'));
    const remarks = [text(el.querySelector('.hg-drama-card__episode')), text(el.querySelector('.hg-drama-card__score'))].filter(Boolean).join(' · ');
    out.push({id:m[1],title,cover,subtitle:remarks});
  }
  return out;
}
function rankItems(doc) {
  const out = [];
  for (const el of doc.querySelectorAll('.hg-rank-item')) {
    const a = el.querySelector('a[href*="/video/"]');
    const m = a && /\/video\/(\d+)\//.exec(a.getAttribute('href') || '');
    const title = text(el.querySelector('.hg-rank-item__title a')) || text(a);
    if (!m || !title || out.some(x => x.id === m[1])) continue;
    const img = el.querySelector('img');
    out.push({id:m[1],title,cover:safeImage(img?.getAttribute('data-src') || img?.getAttribute('src')),
      subtitle:[text(el.querySelector('.hg-rank-item__ep')),text(el.querySelector('.hg-rank-item__score'))].filter(Boolean).join(' · ')});
  }
  return out;
}
function pageCount(doc, page) {
  let max = page;
  for (const el of doc.querySelectorAll('[data-pages]')) max = Math.max(max, Number(el.getAttribute('data-pages')) || 1);
  for (const a of doc.querySelectorAll('a[href]')) {
    const m = /[?&]page=(\d+)(?:&|$)/.exec(a.getAttribute('href') || '');
    if (m) max = Math.max(max, Number(m[1]));
  }
  return max;
}
function htmlDoc(body) { return Park.html.parse(String(body || '')); }
function routeFor(key, options, page) {
  const p = page > 1 ? '/' + page + '/' : '/';
  if (key === 'original') {
    const sub = options?.sub;
    return sub === 'manju' ? '/original/manju' + p : sub === 'duanju' ? '/original/duanju' + p : '/original' + p;
  }
  if (key === 'ai-duanju' || key === 'ai-manju') {
    const tab = ['hot','latest','random'].includes(options?.tab) ? options.tab : 'hot';
    const root = '/' + key;
    if (tab === 'random') return root + '/random' + p;
    if (tab === 'latest') return root + p;
    return root + '/hot' + p;
  }
  if (key === 'newest') return '/newest' + p;
  if (key === 'recommend') return '/recommend' + p;
  if (key === 'ranks') return '/ranks/' + (['hot','recommend','potential'].includes(options?.tab) ? options.tab : 'hot') + '/';
  return null;
}

Park.register({
  key: 'huangguo_shortdrama',
  name: '黄果短剧',
  version: '0.0.1',
  minAppVersion: '0.17.0',
  type: 'video',
  category: 'aiDrama',
  description: '黄果原创短剧、AI短剧与AI漫剧，支持搜索、详情和在线播放',
  homepage: START + '/',
  domains: ['huangguo6.com','huangguoai.ai','hgdhy1.com','nx51k64p.cc','hfdqcn.cn'],
  network: {mode:'native', vpnHint:true},
  media: {mode:'native', scope:'session', origin:START},
  imageHeaders: {Referer: START + '/'},
  imageDecrypt: {type:'aes-cbc', key:'f5d965df75336270', iv:'97b60394abc2fbe1'},
  linkPatterns: ['(?:huangguo6\\.com|huangguoai\\.ai|hgdhy1\\.com)/video/(\\d+)'],
  idPattern: '^\\d+$',
  defaultFeed: 'original',
  feeds: [
    {key:'original',label:'黄果原创',options:[{key:'sub',label:'类型',type:'select',default:'',values:[{value:'',label:'全部'},{value:'manju',label:'漫剧'},{value:'duanju',label:'短剧'}]}]},
    {key:'ai-duanju',label:'AI短剧',options:[{key:'tab',label:'排序',type:'select',default:'hot',values:[{value:'hot',label:'热播'},{value:'latest',label:'最近更新'},{value:'random',label:'随机'}]}]},
    {key:'ai-manju',label:'AI漫剧',options:[{key:'tab',label:'排序',type:'select',default:'hot',values:[{value:'hot',label:'热播'},{value:'latest',label:'最近更新'},{value:'random',label:'随机'}]}]},
    {key:'newest',label:'全部上新'},
    {key:'recommend',label:'更多热播'},
    {key:'ranks',label:'排行榜',options:[{key:'tab',label:'榜单',type:'select',default:'hot',values:[{value:'hot',label:'热播榜'},{value:'recommend',label:'推荐榜'},{value:'potential',label:'飙升榜'}]}]},
  ],
  async request(path, options = {}) {
    const result = await resolver.request(this, path, {headers:{'User-Agent':UA,'Referer':(this._origin || START) + '/','Accept':options.document ? 'text/html,application/xhtml+xml' : 'application/json, text/plain, */*', ...(options.headers || {})}, ...options});
    this._origin = result.origin;
    return result.response;
  },
  async getHtml(path) {
    const r = await this.request(path, {document:true});
    if (!r.ok) throw Park.error('HTTP','黄果站点返回 HTTP {status}',{params:{status:r.status},status:r.status});
    if (r.body.length > 4*1024*1024) throw Park.error('PARSE','黄果页面过大');
    return htmlDoc(r.body);
  },
  async apiGet(path) {
    const r = await this.request(path);
    if (!r.ok) throw Park.error('HTTP','黄果接口返回 HTTP {status}',{params:{status:r.status},status:r.status});
    if (r.body.length > 2*1024*1024) throw Park.error('PARSE','黄果接口响应过大');
    let obj; try {obj=JSON.parse(r.body);} catch (_) {throw Park.error('PARSE','黄果接口数据格式错误');}
    if (!obj || obj.status !== 1) throw Park.error('UNSUPPORTED',String(obj?.msg || '黄果接口暂不可用'));
    return obj.data;
  },
  async feed(key, {page=1,options={}}={}) {
    const n=Math.max(1,Math.floor(Number(page)||1));
    const path=routeFor(key,options,n);
    if (!path) throw Park.error('CONFIG','未知黄果分类');
    const doc=await this.getHtml(path);
    const items=key==='ranks' ? rankItems(doc) : cardItems(doc);
    const totalPages=key==='ranks' ? 1 : pageCount(doc,n);
    return {items,page:n,totalPages,hasNext:n<totalPages};
  },
  async search({keyword,page=1}={}) {
    const q=String(keyword||'').trim();
    const n=Math.max(1,Math.floor(Number(page)||1));
    if (!q) return {items:[],page:1,totalPages:1,hasNext:false};
    const doc=await this.getHtml('/search/video/'+encodeURIComponent(q)+'/'+(n>1?n+'/':''));
    const totalPages=pageCount(doc,n);
    return {items:cardItems(doc),page:n,totalPages,hasNext:n<totalPages};
  },
  async detail(id) {
    const value=String(id);
    if (!/^\d{1,20}$/.test(value)) throw Park.error('NOT_FOUND','黄果短剧编号无效');
    const d=await this.apiGet('/api/videos/'+encodeURIComponent(value));
    const episodes=Array.isArray(d.episodes)?d.episodes:[];
    const count=episodes.length || Number(d.episode_count) || 0;
    const chapters=episodes.map((ep,i)=>({id:String(ep.ep_num ?? i+1),title:String(ep.title || ('第'+(ep.ep_num ?? i+1)+'集'))}));
    const tags=Array.isArray(d.tags)?d.tags.map(x=>String(x)).filter(Boolean):[];
    return {id:String(d.id||value),title:String(d.title||''),cover:safeImage(d.cover),url:(this._origin||START)+'/video/'+value+'/',
      description:String(d.description||''),tags:tags.length?[{namespace:'tag',label:'标签',tags:tags.map(name=>({name,keyword:name}))}]:[],
      subtitle:(d.is_finished?'已完结':'连载中')+' · 共'+count+'集',chapters:chapters.length?chapters:null,
      singleChapterId:chapters.length?undefined:'1'};
  },
  async videos(id, episodeId='_') {
    const vid=String(id), ep=String(episodeId==='_'?'1':episodeId);
    if (!/^\d{1,20}$/.test(vid) || !/^\d{1,8}$/.test(ep)) throw Park.error('NOT_FOUND','黄果分集编号无效');
    // Playback is a POST with possible view-count side effects; deliberately do not retry it.
    const origin=this._origin||START;
    const r=await this.http.post(origin+'/api/videos/'+encodeURIComponent(vid)+'/episodes/'+encodeURIComponent(ep)+'/playback',
      {mode:'native',headers:{'User-Agent':UA,'Referer':origin+'/','Origin':origin,'Content-Type':'application/json'},json:{}});
    if (!r.ok) throw Park.error('HTTP','黄果播放接口返回 HTTP {status}',{params:{status:r.status},status:r.status});
    let obj; try {obj=JSON.parse(r.body);} catch (_) {throw Park.error('PARSE','黄果播放数据格式错误');}
    if (!obj || obj.status!==1) throw Park.error('UNSUPPORTED',String(obj?.msg||'当前分集暂不可播放'));
    const data=obj.data||{}, streams=data.streams||{}, url=String(streams.main||'');
    if (!/^https:\/\//i.test(url)) throw Park.error('UNSUPPORTED','黄果没有返回有效播放地址');
    const headers={};
    const cdn=data.cdn||{};
    if (cdn.authKey && cdn.authValue && /^[a-z0-9-]{1,64}$/i.test(String(cdn.authKey))) headers[String(cdn.authKey)]=String(cdn.authValue);
    headers.Referer=origin+'/';
    const isHls=/\.m3u8(?:\?|$)/i.test(url);
    return [{url,quality:0,label:isHls?'HLS':'MP4',format:isHls?'hls':'mp4',preferred:true,headers}];
  },
});
