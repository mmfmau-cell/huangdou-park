import { loadSource, probeImage, Park } from '../Hentai-Park/tools/source-runner/host.mjs';
import { createDecipheriv } from 'node:crypto';

const checks=[];
function check(name,ok,detail=''){checks.push({name,ok,detail});console.log((ok?'PASS ':'FAIL ')+name+(detail?' '+detail:''));}
function decryptCover(bytes){
  const decipher=createDecipheriv('aes-128-cbc',Buffer.from('f5d965df75336270','utf8'),Buffer.from('97b60394abc2fbe1','utf8'));
  return Buffer.concat([decipher.update(bytes),decipher.final()]);
}
const randomBytes=await Park.crypto.randomBytes(32);
check('native crypto randomBytes',Array.isArray(randomBytes)&&randomBytes.length===32,'length='+(randomBytes?.length||0));
const digest=await Park.crypto.digestBytes('sha256',randomBytes);
check('native crypto SHA-256',Array.isArray(digest)&&digest.length===32,'length='+(digest?.length||0));
const testKey='00'.repeat(32),testIv='00'.repeat(12);
const testCipher=await Park.crypto.aesGcmEncrypt('010203',testKey,testIv,'');
check('native crypto AES-GCM encrypt',Array.isArray(testCipher)&&testCipher.length===19,'length='+(testCipher?.length||0));
const testPlain=await Park.crypto.aesGcmDecrypt(testCipher.map(x=>x.toString(16).padStart(2,'0')).join(''),testKey,testIv,'');
check('native crypto AES-GCM decrypt',Array.isArray(testPlain)&&testPlain.join(',')==='1,2,3','plain='+(testPlain||[]).join(','));
const {manifest,call}=await loadSource('huangguoai-duanju-0.1.0.js');
check('manifest loads',manifest.key==='huangguoai_duanju'&&manifest.type==='video',manifest.version);
check('image AES-CBC config',manifest.imageDecrypt?.type==='aes-cbc'&&manifest.imageDecrypt.key==='f5d965df75336270');
check('HLS native session media permission',manifest.media?.mode==='native'&&manifest.media?.scope==='session'&&manifest.media?.origin==='https://huangguoai.com');
check('HLS CDN headers declared',!!manifest.media?.requestHeaders?.['x-cdn-auth']&&!!manifest.media?.requestHeaders?.['x-cdn-app']);
check('cover native image transport',!manifest.imageNetwork||manifest.imageNetwork.mode==='native');
check('cover Referer and AES decrypt configured',manifest.imageHeaders?.Referer==='https://huangguoai.com/'&&manifest.imageDecrypt?.type==='aes-cbc');
// Diagnose raw latest-feed image fields and host availability before asserting normalized cards.
try {
 const rawResp=await fetch('https://huangguoai.com/api/home/latest?page=1',{headers:{Accept:'application/json',Referer:'https://huangguoai.com/','Origin':'https://huangguoai.com','User-Agent':'Mozilla/5.0'},signal:AbortSignal.timeout(15000)});
 const rawJson=await rawResp.json();
 const rawRows=Array.isArray(rawJson?.data?.items)?rawJson.data.items:(Array.isArray(rawJson?.data?.list)?rawJson.data.list:[]);
 console.log('LATEST_RAW_DIAG',JSON.stringify({http:rawResp.status,topKeys:Object.keys(rawJson||{}),dataKeys:Object.keys(rawJson?.data||{}),rows:rawRows.slice(0,5).map(x=>({id:x.id,title:x.title,keys:Object.keys(x||{}),images:Object.fromEntries(Object.entries(x||{}).filter(([k,v])=>/cover|poster|image|pic|thumb/i.test(k)&&typeof v==='string'))}))}));
 for(const [i,item] of rawRows.slice(0,10).entries()){
  const candidates=Object.entries(item||{}).filter(([k,v])=>/cover|poster|image|pic|thumb/i.test(k)&&typeof v==='string');
  for(const [field,url] of candidates.slice(0,4)){
   try{const u=new URL(url,'https://huangguoai.com');const rr=await fetch(u.href,{headers:{Referer:'https://huangguoai.com/'},signal:AbortSignal.timeout(8000)});console.log('LATEST_IMAGE_PROBE',i,item.id,field,u.hostname,'HTTP',rr.status,'bytes',Number(rr.headers.get('content-length')||0));}
   catch(e){console.log('LATEST_IMAGE_PROBE',i,item.id,field,new URL(url,'https://huangguoai.com').hostname,'ERROR',String(e));}
  }
 }
} catch(e) { console.log('LATEST_RAW_DIAG_ERROR',String(e)); }
const latest=await call('feed','latest',{page:1});
check('latest feed page 1',Array.isArray(latest.items)&&latest.items.length>0,'items='+(latest.items?.length||0));
check('vertical cover ratio',latest.items?.every(x=>x.coverAspect===9/16),'ratio='+latest.items?.[0]?.coverAspect);
check('cover URLs are public HTTPS',latest.items?.every(x=>!x.cover||String(x.cover).startsWith('https://')),'covers='+(latest.items?.filter(x=>x.cover).length||0));
if(latest.items?.[0]?.cover){
 try {
  const latestImage=await probeImage(latest.items[0].cover,{Referer:'https://huangguoai.com/'});
  check('latest feed cover HTTP',latestImage.status>=200&&latestImage.status<300,'HTTP '+latestImage.status+' bytes='+latestImage.bytes);
  const latestRaw=await fetch(latest.items[0].cover,{headers:{Referer:'https://huangguoai.com/'},signal:AbortSignal.timeout(15000)});
  const latestEncrypted=Buffer.from(await latestRaw.arrayBuffer());
  const latestPlain=decryptCover(latestEncrypted);
  const latestJpeg=latestPlain[0]===0xff&&latestPlain[1]===0xd8&&latestPlain[2]===0xff;
  check('latest feed cover AES decrypt',latestJpeg,'signature='+latestPlain.subarray(0,4).toString('hex')+' bytes='+latestPlain.length);
 } catch(e) { check('latest feed cover decrypt',false,String(e)); }
}else check('latest feed cover decrypt',false,'first latest item has no cover URL');
const second=await call('feed','latest',{page:2});
check('latest feed page 2',Array.isArray(second.items)&&second.items.length>0,'items='+(second.items?.length||0));
const original=await call('feed','original',{page:1});
check('original feed',Array.isArray(original.items)&&original.items.length>0,'items='+(original.items?.length||0));
for(const key of ['ai_duanju','ai_manju','ai_huanlian','ai_mogai']){
 const page=await call('feed',key,{page:1});
 check('category '+key,Array.isArray(page.items),'items='+(page.items?.length||0)+(page.items?.length?'':' (empty/offline accepted)'));
}
for(const key of ['hot','recommend','potential']){
 const page=await call('feed',key,{page:1});
 check('rank '+key,Array.isArray(page.items)&&page.items.length>0,'items='+(page.items?.length||0));
}
const search=await call('search',{keyword:'短剧',page:1});
check('search',Array.isArray(search.items)&&search.items.length>0,'items='+(search.items?.length||0));
const item=latest.items[0];
const detail=await call('detail',item.id);
check('detail metadata',!!detail.title&&detail.id===item.id,'title='+detail.title);
check('public chapters only',Array.isArray(detail.chapters)&&detail.chapters.length>0,'chapters='+(detail.chapters?.length||0));
check('detail cover URL',!!detail.cover,'cover='+(detail.cover||''));
if(detail.cover){
 try{
  const image=await probeImage(detail.cover,{Referer:'https://huangguoai.com/'});
  check('cover encrypted image HTTP',image.status>=200&&image.status<300,'HTTP '+image.status+' bytes='+image.bytes);
  const raw=await fetch(detail.cover,{headers:{Referer:'https://huangguoai.com/'},signal:AbortSignal.timeout(15000)});
  const encrypted=Buffer.from(await raw.arrayBuffer());
  const plain=decryptCover(encrypted);
  const jpeg=plain[0]===0xff&&plain[1]===0xd8&&plain[2]===0xff;
  check('cover AES decrypt and JPEG signature',jpeg,'signature='+plain.subarray(0,4).toString('hex')+' bytes='+plain.length);
 }catch(e){check('cover decrypt',false,String(e));}
}
const publicChapter=detail.chapters[0];
if(publicChapter){
 const videos=await call('videos',item.id,publicChapter.id);
 check('HLS playback resolver',Array.isArray(videos)&&!!videos[0]?.url&&videos[0]?.format==='hls',videos[0]?.url||'');
  check('HLS headers use only declared media headers',!!videos[0]?.headers?.Referer&&Object.keys(videos[0]?.headers||{}).every(k=>['Referer','x-cdn-auth','x-cdn-app'].includes(k)),Object.keys(videos[0]?.headers||{}).join(','));
 if(videos[0]?.url){
  const response=await fetch(videos[0].url,{headers:videos[0].headers||{},signal:AbortSignal.timeout(15000)});
  const text=await response.text();
  check('HLS manifest',response.ok&&text.startsWith('#EXTM3U'),'HTTP '+response.status+' '+text.slice(0,24));
  const keyMatch=/URI="([^"]+\.key[^"]*)"/i.exec(text);
  const segment=text.split('\n').map(x=>x.trim()).find(x=>x&&!x.startsWith('#')&&/\.ts(?:\?|$)/i.test(x));
  if(keyMatch){
   const keyUrl=new URL(keyMatch[1],videos[0].url).href;
   const kr=await fetch(keyUrl,{headers:videos[0].headers||{},signal:AbortSignal.timeout(15000)});
   const kb=Buffer.from(await kr.arrayBuffer());
   check('HLS AES-128 key',kr.ok&&kb.length===16,'HTTP '+kr.status+' bytes='+kb.length);
  }else check('HLS AES-128 key',false,'key URI not found');
  if(segment){
   const segmentUrl=new URL(segment,videos[0].url).href;
   const sr=await fetch(segmentUrl,{headers:{...(videos[0].headers||{}),Range:'bytes=0-1023'},signal:AbortSignal.timeout(15000)});
   check('HLS segment endpoint',sr.status===200||sr.status===206,'HTTP '+sr.status);
  }else check('HLS segment endpoint',false,'segment URL not found');
 }
}
// Regression test for the exact user-reported detail page: /video/2833/
try {
 const target=await call('detail','2833');
 check('target 2833 detail metadata',!!target.title&&String(target.id)==='2833','title='+target.title);
 check('target 2833 episodes 1 and 2',Array.isArray(target.chapters)&&target.chapters.length>=2,'chapters='+(target.chapters?.length||0));
 for(const chapter of (target.chapters||[]).slice(0,2)){
  try{
   const targetVideos=await call('videos','2833',chapter.id);
   check('target 2833 episode '+chapter.id+' playback resolver',Array.isArray(targetVideos)&&!!targetVideos[0]?.url&&targetVideos[0]?.format==='hls',targetVideos?.[0]?.url||'');
  }catch(e){check('target 2833 episode '+chapter.id+' playback resolver',false,String(e));}
 }
}catch(e){check('target 2833 detail request',false,String(e));}
console.log('SUMMARY',JSON.stringify(checks));
if(checks.some(x=>!x.ok))process.exitCode=1;
