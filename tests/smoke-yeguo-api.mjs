import { createDecipheriv } from 'node:crypto';

const UA = 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36';
const PORTAL = 'https://ygdj35.com/';
const FALLBACK = ['https://www.yeguodj.com'];
const KEY = '2acf7e91e9864673';
const IV = '1c29882d3ddfcfd6';
const COMMON = {
  bundleId: 'com.pwa.mater', version: '1.3.2', oauth_type: 'web',
  language: 'zh', via: 'pwa', oauth_id: '7d05538c4b8a5e74e82f93c0dab0163c',
  token: '', trace_id: '7d05538c4b8a5e74e82f93c0dab0163c'
};
const checks = [];
function check(name, ok, detail='') {
  checks.push({name, ok, detail});
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ': '+detail : ''));
}
function decodePortal(html) {
  const m = /Base64\\.decode\\(\\s*["']([^"']+)["']\\s*\\)/.exec(html || '');
  return m ? Buffer.from(m[1], 'base64').toString('utf8') : '';
}
function discover(html) {
  const decoded = decodePortal(html);
  const out = [];
  for (const name of ['lineAry','backupLine']) {
    const m = new RegExp('var\\s+'+name+'\\s*=\\s*\\[([\\s\\S]*?)\\]').exec(decoded);
    if (!m) continue;
    for (const x of m[1].matchAll(/["']([^"']+)["']/g)) {
      const u=x[1].replace(/\\\\\\//g,'/').replace(/\\/+$/,'');
      if (/^https:\\/\\//.test(u) && !out.includes(u)) out.push(u);
    }
  }
  return out;
}
function decrypt(value) {
  const data = Buffer.from(String(value||''), 'base64');
  const d = createDecipheriv('aes-128-cbc', Buffer.from(KEY), Buffer.from(IV));
  return JSON.parse(Buffer.concat([d.update(data),d.final()]).toString('utf8'));
}
async function api(origin,path,params={}) {
  const form = new URLSearchParams();
  for (const [k,v] of Object.entries({...COMMON,...params})) if(v!==undefined&&v!==null) form.set(k,String(v));
  const res=await fetch(origin+'/api.php'+path,{method:'POST',headers:{
    'User-Agent':UA,'Content-Type':'application/x-www-form-urlencoded',
    Accept:'application/json',Referer:origin+'/',Origin:origin
  },body:form.toString(),signal:AbortSignal.timeout(18000)});
  if(!res.ok) throw new Error('HTTP '+res.status+' '+path);
  const outer=await res.json();
  if(!outer||outer.errcode!==0||!outer.data) throw new Error('outer response rejected '+path);
  const plain=decrypt(outer.data);
  if(plain.status!==1) throw new Error('API status '+plain.status+' '+path);
  return plain.data;
}
const portalRes=await fetch(PORTAL,{headers:{'User-Agent':UA},signal:AbortSignal.timeout(15000)});
const portalHtml=await portalRes.text();
const origins=[...discover(portalHtml),...FALLBACK].filter((v,i,a)=>a.indexOf(v)===i);
let origin='';
for(const candidate of origins){
  try{
    const data=await api(candidate,'/api/theater/exploreList',{page:1,limit:1});
    if(Array.isArray(data?.list)){origin=candidate;check('official line discovery + API ping',true,new URL(candidate).hostname);break;}
  }catch{}
}
if(!origin) throw new Error('No published official line passed API ping');
const original=await api(origin,'/api/theater/originalList',{page:1,limit:20});
check('original feed page 1',Array.isArray(original?.list)&&original.list.length>0,'items='+ (original?.list?.length||0));
const explore=await api(origin,'/api/theater/exploreList',{page:1,limit:20});
check('explore feed',Array.isArray(explore?.list),'items='+(explore?.list?.length||0));
const rank=await api(origin,'/api/theater/videoRank',{page:1,limit:20,rank:'week'});
check('weekly rank feed',Array.isArray(rank?.list),'items='+(rank?.list?.length||0));
const urge=await api(origin,'/api/urge/rank',{page:1,limit:20,period:'week'});
check('urge rank feed',Array.isArray(urge?.list),'items='+(urge?.list?.length||0));
const first=original.list?.[0];
if(first){
  const id=String(first.video_id??first.id);
  const detail=await api(origin,'/api/playlet/detail',{video_id:id});
  check('detail + episodes',!!detail?.title&&Array.isArray(detail?.episodes),'episodes='+(detail?.episodes?.length||0));
  const ep=(detail.episodes||[]).find(x=>x&&x.id);
  if(ep){
    const playback=await api(origin,'/api/playlet/play',{video_id:id,episode_id:ep.id});
    const media=playback?.video_url||(Array.isArray(playback?.video_lines)?playback.video_lines[0]?.url:'');
    check('episode playback URL',!!media,media?new URL(media).hostname:'empty');
    if(media){
      const head=await fetch(media,{method:'GET',headers:{'User-Agent':UA,Range:'bytes=0-0'},signal:AbortSignal.timeout(15000)});
      check('media endpoint probe',head.status===200||head.status===206,'HTTP '+head.status);
    }
  }else check('episode playback URL',false,'no episode id');
}
const search=await api(origin,'/api/search/result',{keyword:'短剧',page:1,limit:20});
check('search',Array.isArray(search?.list),'items='+(search?.list?.length||0));
console.log('SUMMARY',JSON.stringify(checks));
if(checks.some(x=>!x.ok)) process.exitCode=1;
