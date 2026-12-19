import { loadSource } from '/tmp/Hentai-Park/tools/source-runner/host.mjs';

// Verify the current versioned install artifact in CI.
const checks=[];
function check(name,ok,detail=''){checks.push({name,ok,detail});console.log((ok?'PASS ':'FAIL ')+name+(detail?' '+detail:''));}
const {manifest,call}=await loadSource('yeguo-duanju.js');
check('manifest loads',manifest.key==='yeguo_duanju'&&manifest.type==='video',manifest.version);
check('valid HLS native session media permission',manifest.media?.mode==='native'&&manifest.media?.scope==='session'&&manifest.media?.origin==='https://ygdj35.com');
check('AES-CBC cover decrypt declared',manifest.imageDecrypt?.type==='aes-cbc');
const first=await call('feed','original',{page:1});
check('original feed',Array.isArray(first.items)&&first.items.length>0,'items='+(first.items?.length||0));
check('original cover URL',!!first.items?.[0]?.cover,'cover='+(first.items?.[0]?.cover||'none'));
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
const item=first.items?.[0];
if(item){
 const detail=await call('detail',item.id);
 check('detail and chapters',!!detail.title&&Array.isArray(detail.chapters)&&detail.chapters.length>0,'chapters='+(detail.chapters?.length||0));
 const stream=await call('videos',item.id,detail.chapters[0].id);
 check('video resolver',Array.isArray(stream)&&!!stream[0]?.url,stream[0]?.format||'');
  if(stream[0]?.url){try{const u=new URL(stream[0].url);console.log('MEDIA_ORIGIN',u.origin,'MEDIA_FORMAT',stream[0].format);check('external CDN host',u.origin!=='https://ygdj35.com',u.origin);}catch{}}
 if(stream[0]?.url){
  const response=await fetch(stream[0].url,{headers:{Range:'bytes=0-0'},signal:AbortSignal.timeout(15000)});
  check('media endpoint',response.status===200||response.status===206,'HTTP '+response.status);
 }
}
console.log('SUMMARY',JSON.stringify(checks));
if(checks.some(x=>!x.ok)) process.exitCode=1;
