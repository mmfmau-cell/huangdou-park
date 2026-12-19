import { loadSource } from '/tmp/Hentai-Park/tools/source-runner/host.mjs';
import { createDecipheriv } from 'node:crypto';

// Verify the current versioned install artifact in CI.
const checks=[];
function check(name,ok,detail=''){checks.push({name,ok,detail});console.log((ok?'PASS ':'FAIL ')+name+(detail?' '+detail:''));}
const {manifest,call}=await loadSource('yeguo-duanju.js');
check('manifest loads',manifest.key==='yeguo_duanju'&&manifest.type==='video',manifest.version);
check('valid HLS native session media permission',manifest.media?.mode==='native'&&manifest.media?.scope==='session'&&manifest.media?.origin==='https://ygdj35.com');
check('image CDN browser permission declared',manifest.imageNetwork?.mode==='browser'&&manifest.imageNetwork?.origin==='https://ygdj35.com'&&manifest.imageNetwork?.domains?.includes('pic.biacea.cn'));
check('AES-CBC cover decrypt declared',manifest.imageDecrypt?.type==='aes-cbc');
const first=await call('feed','original',{page:1});
check('original feed',Array.isArray(first.items)&&first.items.length>0,'items='+(first.items?.length||0));
check('original cover URL',!!first.items?.[0]?.cover,'cover='+(first.items?.[0]?.cover||'none'));

if(first.items?.[0]?.cover){
 const cr=await fetch(first.items[0].cover,{signal:AbortSignal.timeout(20000)});
 const raw=Buffer.from(await cr.arrayBuffer());
 const isImage=b=>b.length>12&&((b[0]===0x89&&b.toString('ascii',1,4)==='PNG')||(b[0]===0xff&&b[1]===0xd8)||(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')||(b.toString('ascii',0,3)==='GIF'));
 let decoded=raw;
 if(!isImage(decoded)&&manifest.imageDecrypt?.type==='aes-cbc'){
  try { const key=Buffer.from(manifest.imageDecrypt.key,'utf8'),iv=Buffer.from(manifest.imageDecrypt.iv,'utf8');const d=createDecipheriv(`aes-${key.length*8}-cbc`,key,iv);decoded=Buffer.concat([d.update(raw),d.final()]); } catch {}
 }
 check('cover image HTTP response',cr.ok,'HTTP '+cr.status+' bytes='+raw.length+' type='+(cr.headers.get('content-type')||''));
 check('cover image decodes',isImage(decoded),'signature='+decoded.subarray(0,12).toString('hex'));

 const enc=Buffer.from(first.items[0].cover,'utf8').toString('base64').replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
 const proxyUrl='https://tvboxsaber.dpdns.org/ygpic?u='+enc;
 try {
  const pr=await fetch(proxyUrl,{signal:AbortSignal.timeout(20000)});
  const pb=Buffer.from(await pr.arrayBuffer());
  check('legacy image proxy HTTP response',pr.ok,'HTTP '+pr.status+' bytes='+pb.length+' type='+(pr.headers.get('content-type')||''));
  check('legacy image proxy decodes',isImage(pb),'signature='+pb.subarray(0,12).toString('hex'));
 } catch(e) { check('legacy image proxy request',false,String(e)); }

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
