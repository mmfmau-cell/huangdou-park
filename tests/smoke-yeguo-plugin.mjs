import { loadSource } from '/tmp/Hentai-Park/tools/source-runner/host.mjs';

const checks=[];
function check(name,ok,detail=''){checks.push({name,ok,detail});console.log((ok?'PASS ':'FAIL ')+name+(detail?' '+detail:''));}
const {manifest,call}=await loadSource('yeguo-duanju.js');
check('manifest loads',manifest.key==='yeguo_duanju'&&manifest.type==='video',manifest.version);
check('valid HLS native session media permission',manifest.media?.mode==='native'&&manifest.media?.scope==='session'&&manifest.media?.origin==='https://ygdj35.com');
check('cover image proxy permission',manifest.imageNetwork?.mode==='browser'&&manifest.imageNetwork?.origin==='https://tvboxsaber.dpdns.org'&&manifest.imageNetwork?.domains?.includes('tvboxsaber.dpdns.org'));
const first=await call('feed','original',{page:1});
check('original feed',Array.isArray(first.items)&&first.items.length>0,'items='+(first.items?.length||0));
check('vertical poster ratio on feed',first.items?.every(x=>x.coverAspect===9/16),'coverAspect='+first.items?.[0]?.coverAspect);
const cover=first.items?.[0]?.cover||'';
check('original cover URL',!!cover,'cover='+cover);
if(cover){
 try{
  const u=new URL(cover);
  check('cover uses image proxy host',u.hostname==='tvboxsaber.dpdns.org',u.hostname);
  const response=await fetch(cover,{signal:AbortSignal.timeout(20000)});
  const bytes=Buffer.from(await response.arrayBuffer());
  const valid=bytes.length>12&&((bytes[0]===0x89&&bytes.toString('ascii',1,4)==='PNG')||(bytes[0]===0xff&&bytes[1]===0xd8)||(bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')||(bytes.toString('ascii',0,3)==='GIF'));
  check('cover image HTTP response',response.ok,'HTTP '+response.status+' bytes='+bytes.length+' type='+(response.headers.get('content-type')||''));
  check('cover image decodes',valid,'signature='+bytes.subarray(0,12).toString('hex'));
 }catch(e){check('cover image request and decode',false,String(e));}
}
const second=await call('feed','original',{page:2});
check('original page 2',Array.isArray(second.items)&&second.items.length>0,'items='+(second.items?.length||0));
const explore=await call('feed','explore',{page:1});
check('explore feed',Array.isArray(explore.items)&&explore.items.length>0,'items='+(explore.items?.length||0));
const rank=await call('feed','rank',{page:1,options:{rank:'week'}});
check('rank feed',Array.isArray(rank.items)&&rank.items.length>0,'items='+(rank.items?.length||0));
const urge=await call('feed','urge',{page:1,options:{period:'week'}});
check('urge feed',Array.isArray(urge.items)&&urge.items.length>0,'items='+(urge.items?.length||0));
const search=await call('search',{keyword:'短剧',page:1});
check('search',Array.isArray(search.items)&&search.items.length>0,'items='+(search.items?.length||0));
check('vertical poster ratio on search',search.items?.every(x=>x.coverAspect===9/16),'coverAspect='+search.items?.[0]?.coverAspect);
const item=first.items?.[0];
if(item){
 const detail=await call('detail',item.id);
 check('detail and chapters',!!detail.title&&Array.isArray(detail.chapters)&&detail.chapters.length>0,'chapters='+(detail.chapters?.length||0));
 check('detail cover URL',!!detail.cover&&/^https:\/\//.test(detail.cover),'cover='+(detail.cover||'missing'));
 check('detail cover portrait ratio',detail.coverAspect===9/16,'coverAspect='+detail.coverAspect);
 if(detail.cover){try{const response=await fetch(detail.cover,{signal:AbortSignal.timeout(20000)});const bytes=Buffer.from(await response.arrayBuffer());const valid=bytes.length>12&&((bytes[0]===0x89&&bytes.toString('ascii',1,4)==='PNG')||(bytes[0]===0xff&&bytes[1]===0xd8)||(bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')||(bytes.toString('ascii',0,3)==='GIF'));check('detail cover image response',response.ok&&valid,'HTTP '+response.status+' bytes='+bytes.length+' signature='+bytes.subarray(0,12).toString('hex'));}catch(e){check('detail cover image response',false,String(e));}}
 const stream=await call('videos',item.id,detail.chapters[0].id);
 check('video resolver',Array.isArray(stream)&&!!stream[0]?.url,stream[0]?.format||'');
 if(stream[0]?.url){
  const u=new URL(stream[0].url);
  console.log('MEDIA_ORIGIN',u.origin,'MEDIA_FORMAT',stream[0].format);
  check('external CDN host',u.origin!=='https://ygdj35.com',u.origin);
  const response=await fetch(stream[0].url,{headers:{Range:'bytes=0-0'},signal:AbortSignal.timeout(15000)});
  check('media endpoint',response.status===200||response.status===206,'HTTP '+response.status);
 }
}
console.log('SUMMARY',JSON.stringify(checks));
if(checks.some(x=>!x.ok)) process.exitCode=1;
