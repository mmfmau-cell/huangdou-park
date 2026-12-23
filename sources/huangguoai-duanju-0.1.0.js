// 黄果短剧（huangguoai.com）独立适配器
// Hentai-Park v0.17.0；只使用站点公开只读接口，不实现账号/付费/锁定集绕过。
const ORIGIN = 'https://huangguoai.com';
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
const PAGE_SIZE = 20;
const IMAGE_KEY = 'f5d965df75336270';
const IMAGE_IV = '97b60394abc2fbe1';
const IMAGE_HOSTS = ['pic.qnlycc.cn','new.qnlycc.cn','image.qnlycc.cn','pic.aluxvl.cn','new2.qnlycc.cn','pic.hfdqcn.cn','pic.drleao.cn','new2.drleao.cn','new.drleao.cn'];
const P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffffn;
const A = P - 3n;
const N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n;
const GX = 0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296n;
const GY = 0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5n;
const sessions = Object.create(null);
const queues = Object.create(null);

function utf8(s) { return Array.from(new TextEncoder().encode(String(s))); }
function hex(bytes) { return Array.from(bytes, b => Number(b).toString(16).padStart(2,'0')).join(''); }
function fromHex(s) { const out=[]; for(let i=0;i<s.length;i+=2) out.push(parseInt(s.slice(i,i+2),16)); return out; }
function b64(bytes) { let s=''; for(const b of bytes) s+=String.fromCharCode(b); return btoa(s); }
function unb64(s) { const raw=atob(String(s).replace(/-/g,'+').replace(/_/g,'/')); return Array.from(raw,c=>c.charCodeAt(0)); }
function b64url(bytes) { return b64(bytes).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function fromB64url(s) { return unb64(String(s).replace(/-/g,'+').replace(/_/g,'/')); }
function concat(...parts) { const out=[]; for(const p of parts) out.push(...p); return out; }
function xor(a,b) { return a.map((v,i)=>v^b[i]); }
function mod(x,m=P) { const r=x%m; return r<0n?r+m:r; }
function powMod(base,exp,m=P) { let x=mod(base,m),r=1n; while(exp>0n){if(exp&1n)r=mod(r*x,m);x=mod(x*x,m);exp>>=1n;}return r; }
function toBig(bytes) { let n=0n; for(const b of bytes)n=(n<<8n)|BigInt(b);return n; }
function to32(n) { const out=new Array(32).fill(0); for(let i=31;i>=0;i--){out[i]=Number(n&255n);n>>=8n;}return out; }
function pointAdd(q,r) {
  if(!q)return r;if(!r)return q;
  if(q.x===r.x && mod(q.y+r.y)===0n)return null;
  let slope;
  if(q.x===r.x && q.y===r.y) {
    if(q.y===0n)return null;
    slope=mod((3n*q.x*q.x+A)*powMod(2n*q.y,P-2n));
  } else slope=mod((r.y-q.y)*powMod(r.x-q.x,P-2n));
  const x=mod(slope*slope-q.x-r.x);
  const y=mod(slope*(q.x-x)-q.y);
  return {x,y};
}
function pointMul(k,point) { let r=null,q=point,n=k;while(n>0n){if(n&1n)r=pointAdd(r,q);q=pointAdd(q,q);n>>=1n;}return r; }
async function randomScalar() { const raw=await Park.crypto.randomBytes(32);return (toBig(raw)%(N-1n))+1n; }
async function hmacSha256(key,data) {
  let k=key.slice();
  if(k.length>64)k=await Park.crypto.digestBytes('sha256',k);
  while(k.length<64)k.push(0);
  const inner=xor(k,new Array(64).fill(0x36));
  const outer=xor(k,new Array(64).fill(0x5c));
  const innerHash=await Park.crypto.digestBytes('sha256',concat(inner,data));
  return await Park.crypto.digestBytes('sha256',concat(outer,innerHash));
}
async function hkdf(ikm,salt,info) {
  const prk=await hmacSha256(salt,ikm);
  return await hmacSha256(prk,concat(info,[1]));
}
function ivFor(seq) { return [0,0,0,0,0,0,0,0,(seq>>>24)&255,(seq>>>16)&255,(seq>>>8)&255,seq&255]; }
const AES_SBOX = [
0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16
];
function aesXtime(x) { return ((x<<1)^((x&0x80)?0x11b:0))&255; }
function aesSubWord(w) { return w.map(x=>AES_SBOX[x]); }
function aes256Keys(key) {
  if(key.length!==32)throw new Error('AES-256 key length invalid');
  const w=[];for(let i=0;i<8;i++)w.push(key.slice(i*4,i*4+4));
  const rc=[0,1,2,4,8,16,32,64];
  for(let i=8;i<60;i++){
    let t=w[i-1].slice();
    if(i%8===0){t=aesSubWord([t[1],t[2],t[3],t[0]]);t[0]^=rc[i/8];}
    else if(i%8===4)t=aesSubWord(t);
    w.push(w[i-8].map((v,j)=>v^t[j]));
  }
  const keys=[];for(let r=0;r<=14;r++)keys.push([].concat(...w.slice(r*4,r*4+4)));
  return keys;
}
function aesBlock(input,keys) {
  let s=input.slice();
  for(let i=0;i<16;i++)s[i]^=keys[0][i];
  for(let round=1;round<=14;round++){
    s=s.map(x=>AES_SBOX[x]);
    const t=s.slice();
    for(let row=0;row<4;row++)for(let col=0;col<4;col++)s[row+4*col]=t[row+4*((col+row)&3)];
    if(round!==14){
      for(let col=0;col<4;col++){
        const i=col*4,a=s[i],b=s[i+1],c=s[i+2],d=s[i+3],z=a^b^c^d;
        s[i]=a^z^aesXtime(a^b);s[i+1]=b^z^aesXtime(b^c);
        s[i+2]=c^z^aesXtime(c^d);s[i+3]=d^z^aesXtime(d^a);
      }
    }
    for(let i=0;i<16;i++)s[i]^=keys[round][i];
  }
  return s;
}
function bytesBig(bytes) { let n=0n;for(const b of bytes)n=(n<<8n)|BigInt(b);return n; }
function bigBytes(n) { const out=new Array(16);for(let i=15;i>=0;i--){out[i]=Number(n&255n);n>>=8n;}return out; }
function gf128(x,y) {
  let z=0n,v=y;const r=0xe1000000000000000000000000000000n;
  for(let i=0;i<128;i++){if((x>>(127n-BigInt(i)))&1n)z^=v;v=(v&1n)?(v>>1n)^r:v>>1n;}
  return z;
}
function ghash(h,aad,cipher) {
  let y=0n;
  const feed=bytes=>{for(let i=0;i<bytes.length;i+=16){const block=new Array(16).fill(0);for(let j=0;j<16&&i+j<bytes.length;j++)block[j]=bytes[i+j];y=gf128(y^bytesBig(block),h);}};
  feed(aad);feed(cipher);
  const lengths=((BigInt(aad.length)*8n)<<64n)|(BigInt(cipher.length)*8n);
  return gf128(y^lengths,h);
}
function aesGcmDecryptLarge(ciphertext,key,iv,aad) {
  if(key.length!==32||iv.length!==12||ciphertext.length<16)throw new Error('AES-GCM input invalid');
  const keys=aes256Keys(key),data=ciphertext.slice(0,-16),tag=ciphertext.slice(-16);
  const h=bytesBig(aesBlock(new Array(16).fill(0),keys));
  const j0=iv.concat([0,0,0,1]);
  const auth=bigBytes(bytesBig(aesBlock(j0,keys))^ghash(h,aad,data));
  let diff=0;for(let i=0;i<16;i++)diff|=auth[i]^tag[i];
  if(diff!==0)throw new Error('AES-GCM authentication failed');
  const out=new Array(data.length);let counter=j0.slice();
  for(let offset=0;offset<data.length;offset+=16){
    let n=((counter[12]<<24)>>>0)|((counter[13]<<16)>>>0)|((counter[14]<<8)>>>0)|counter[15];
    n=(n+1)>>>0;counter[12]=(n>>>24)&255;counter[13]=(n>>>16)&255;counter[14]=(n>>>8)&255;counter[15]=n&255;
    const stream=aesBlock(counter,keys),count=Math.min(16,data.length-offset);
    for(let j=0;j<count;j++)out[offset+j]=data[offset+j]^stream[j];
  }
  return out;
}
function safeCover(value) {
  if(!value)return '';
  try {
    const u=new URL(String(value),'https://pic.hfdqcn.cn');
    if(u.protocol!=='https:'||u.username||u.password||u.port)return '';
    const parsed=Park.url.parse(u.href,ORIGIN,[u.hostname]);
    return parsed?parsed.href:'';
  } catch(_){return '';}
}
function parsePage(data,page) {
  const d=data&&typeof data==='object'?data:{};
  const rows=Array.isArray(d.items)?d.items:(Array.isArray(d.list)?d.list:[]);
  const pg=d.pagination||{};
  const items=rows.map(x=>{
    const id=x?.id??x?.video_id;
    const title=String(x?.title||'').trim();
    if(id==null||!title)return null;
    const tags=Array.isArray(x.tags)?x.tags.map(String):[];
    return {id:String(id),title,cover:safeCover(x.cover),coverAspect:9/16,
      subtitle:String(x.badge||x.cate_name||'').trim()||undefined,
      tags:tags.length?tags:undefined};
  }).filter(Boolean);
  const pages=Number(pg.pages||d.pages||0);
  const total=Number(pg.total||d.total||items.length);
  return {items,page:Number(pg.page||d.page||page),total,totalPages:pages||Math.max(1,Math.ceil(total/PAGE_SIZE)),
    hasNext:pages?Number(pg.page||d.page||page)<pages:items.length>=PAGE_SIZE};
}
function assertBiz(value) {
  if(!value||typeof value!=='object')throw Park.error('PARSE','黄果接口响应格式错误');
  if(Number(value.status)!==1)throw Park.error('HTTP',String(value.msg||'黄果接口暂不可用'));
  return value.data;
}
async function requestJson(plugin,url,options={}) {
  const r=await plugin.http.request({url,method:options.method||'GET',headers:{
    Accept:'application/json','Content-Type':'application/json','Referer':ORIGIN+'/',Origin:ORIGIN,'User-Agent':UA
  },json:options.json,timeout:18000});
  if(!r.ok)throw Park.error('HTTP','黄果接口请求失败（HTTP '+r.status+'）：'+String(r.body||'').slice(0,500));
  try{return JSON.parse(String(r.body||''));}catch(_){throw Park.error('PARSE','黄果接口返回无效 JSON');}
}
async function handshake(plugin,scope) {
  let scalar; try { scalar=await randomScalar(); } catch(e) { throw Park.error('PARSE','握手随机数失败：'+String(e?.message||e)); }
  const pub=pointMul(scalar,{x:GX,y:GY});
  const clientPub=[4,...to32(pub.x),...to32(pub.y)];
  let hello; try { hello=await requestJson(plugin,ORIGIN+'/api/'+scope+'/request',{method:'POST',json:{v:1,type:'hello',client_pub:b64url(clientPub)}}); } catch(e) { throw Park.error('HTTP','握手请求失败：'+String(e?.message||e)); }
  if(hello.type!=='hello'||!hello.kid||!hello.sid||!hello.server_pub||!hello.salt||hello.site!=='huangguoai.com')
    throw Park.error('PARSE','黄果加密握手响应不完整');
  const expires=Number(hello.expires_at),serverTime=Number(hello.server_time);
  if(!(expires>serverTime)||expires-serverTime>600)throw Park.error('PARSE','黄果加密会话有效期异常');
  const peer=fromB64url(hello.server_pub);
  if(peer.length!==65||peer[0]!==4)throw Park.error('PARSE','黄果服务端公钥格式错误');
  const q={x:toBig(peer.slice(1,33)),y:toBig(peer.slice(33,65))};
  if(q.x>=P||q.y>=P||mod(q.y*q.y-(q.x*q.x*q.x+A*q.x+0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn))!==0n)
    throw Park.error('PARSE','黄果服务端公钥曲线校验失败');
  const shared=pointMul(scalar,q);
  if(!shared)throw Park.error('PARSE','黄果 ECDH 密钥协商失败');
  const info=utf8('dx150-edge-v1\n'+scope+'\n'+hello.site+'\n'+hello.kid+'\n'+hello.sid);
  const salt=fromB64url(hello.salt);
  let reqKey,resKey; try { reqKey=await hkdf(to32(shared.x),salt,concat(info,utf8('\nreq'))); resKey=await hkdf(to32(shared.x),salt,concat(info,utf8('\nres'))); } catch(e) { throw Park.error('PARSE','HKDF 派生失败：'+String(e?.message||e)); }
  return {scope,kid:hello.kid,sid:hello.sid,info,reqKey:hex(reqKey),resKey:hex(resKey),
    expiresAt:expires,clockOffset:serverTime-Math.floor(Date.now()/1000),seq:0};
}
async function encryptedCall(plugin,scope,path,method='GET',body='') {
  const run=async()=>{
    let stage='session';
    try {
    let s=sessions[scope];
    if(!s||s.expiresAt-Math.floor(Date.now()/1000)<=5||s.seq>=16384){stage='handshake';s=sessions[scope]=await handshake(plugin,scope);}
    const seq=++s.seq,ts=Math.floor(Date.now()/1000)+s.clockOffset;
    stage='visitor';
    const request={request:{method,path,body:body?b64(utf8(body)):'',content_type:body?'application/json':'',visitor_id:await visitorId(),channel_code:''}};
    const plaintext=utf8(JSON.stringify(request));
    stage='encrypt';
    const aad=concat(s.info,utf8('\nreq\n'+seq+'\n'+ts));
    let encrypted; try { encrypted=await Park.crypto.aesGcmEncrypt(hex(plaintext),s.reqKey,hex(ivFor(seq)),hex(aad)); } catch(e) { throw Park.error('PARSE','请求 AES-GCM 失败：'+String(e?.message||e)); }
    const envelope={v:1,type:'call',kid:s.kid,sid:s.sid,seq,ts,ciphertext:b64url(encrypted)};
    stage='call';
    let response; try { response=await requestJson(plugin,ORIGIN+'/api/'+scope+'/request',{method:'POST',json:envelope}); } catch(e) { throw Park.error('HTTP','黄果加密请求提交失败：'+String(e?.message||e)); }
    if(response.type!=='result'||response.kid!==s.kid||response.sid!==s.sid||Number(response.seq)!==seq||Number(response.ts)!==ts)
      throw Park.error('PARSE','黄果加密响应校验失败');
    const resAad=concat(s.info,utf8('\nres\n'+seq+'\n'+ts));
    const responseBytes=fromB64url(response.ciphertext); let plain; try { plain=responseBytes.length>4096?aesGcmDecryptLarge(responseBytes,fromHex(s.resKey),ivFor(seq),resAad):await Park.crypto.aesGcmDecrypt(hex(responseBytes),s.resKey,hex(ivFor(seq)),hex(resAad)); } catch(e) { throw Park.error('PARSE','响应 AES-GCM 失败：'+String(e?.message||e)+'（密文字节='+responseBytes.length+'）'); }
    stage='parse-response';
    const wrapped=JSON.parse(new TextDecoder().decode(new Uint8Array(plain)));
    if(!wrapped||Number(wrapped.status)<200||Number(wrapped.status)>=300){let detail='';try{detail=new TextDecoder().decode(new Uint8Array(unb64(wrapped?.body||''))).slice(0,400);}catch(_){}throw Park.error('HTTP','黄果内部接口请求失败（HTTP '+String(wrapped?.status)+'）：'+detail);}
    const raw=JSON.parse(new TextDecoder().decode(new Uint8Array(unb64(wrapped.body))));
    return assertBiz(raw);
    } catch(e) { throw Park.error('PARSE','黄果加密通道阶段 '+stage+' 失败：'+String(e?.message||e)); }
  };
  const previous=queues[scope]||Promise.resolve();
  const next=previous.then(run,run);
  queues[scope]=next.then(()=>undefined,()=>undefined);
  return next;
}
let visitor='';
async function visitorId(){if(!visitor)visitor=hex(await Park.crypto.randomBytes(16));return visitor;}
async function publicGet(plugin,path) {
  // 公开只读 GET 优先直连；服务端拒绝时通过 public 通道重试。
  try {
    const r=await plugin.http.request({url:ORIGIN+path,headers:{Accept:'application/json',Referer:ORIGIN+'/',Origin:ORIGIN,'User-Agent':UA},timeout:12000});
    if(r.ok){const j=JSON.parse(String(r.body||''));return assertBiz(j);}
  } catch (_) {}
  return encryptedCall(plugin,'public',path);
}
async function dynamicGet(plugin,path){return encryptedCall(plugin,'dynamic',path);}
async function playbackPost(plugin,path){return encryptedCall(plugin,'playback',path,'POST','{}');}
function clean(value){return String(value||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();}

async function detailFromHtml(plugin,id) {
  const url=ORIGIN+'/video/'+encodeURIComponent(id)+'/';
  const r=await plugin.http.request({url,headers:{
    Accept:'text/html,application/xhtml+xml',Referer:ORIGIN+'/',Origin:ORIGIN,'User-Agent':UA
  },timeout:18000});
  if(!r.ok)throw Park.error('HTTP','黄果详情页请求失败（HTTP '+r.status+'）');
  const html=String(r.body||'');
  if(!html||html.length<500)throw Park.error('PARSE','黄果详情页内容为空或不完整');
  const doc=Park.html.parse(html);
  const meta=(selector)=>{const el=doc.querySelector(selector);return el?String(el.getAttribute('content')||''):'';};
  let title=clean(doc.querySelector('h1'))||meta('meta[property="og:title"]')||clean(doc.querySelector('title'));
  title=title.replace(/\s*[|｜-]\s*黄果短剧.*$/,'').trim();
  const description=meta('meta[name="description"]')||meta('meta[property="og:description"]')||clean(doc.querySelector('main p'));
  const cover=safeCover(meta('meta[property="og:image"]')||meta('meta[name="twitter:image"]'));
  const found=new Map();
  const pattern=new RegExp('^/video/'+id+'/ep-([0-9]+)/?$');
  for(const a of doc.querySelectorAll('a[href]')){
    let path='';try{path=new URL(a.getAttribute('href'),url).pathname;}catch(_){continue;}
    const m=pattern.exec(path);if(!m)continue;
    const n=Number(m[1]);if(!Number.isInteger(n)||n<1||found.has(n))continue;
    found.set(n,{id:String(n),title:clean(a)||('第'+n+'集')});
  }
  const chapters=Array.from(found.entries()).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  if(!title&&!chapters.length)throw Park.error('PARSE','黄果详情页未找到有效作品信息');
  return {id:String(id),title:title||('黄果短剧作品 '+id),cover,coverAspect:9/16,
    description:clean(description),subtitle:'',tags:[],chapters};
}

Park.register({
  key:'huangguoai_duanju',
  name:'黄果短剧（huangguoai.com）',
  version:'0.1.2',
  minAppVersion:'0.9.2',
  type:'video',
  category:'aiDrama',
  description:'黄果短剧新站独立适配；公开列表、分类、搜索、详情与 HLS 播放。',
  homepage:ORIGIN+'/',
  domains:['huangguoai.com'],
  linkPatterns:['huangguoai\\.com/video/(\\d+)'],
  idPattern:'^\\d+$',
  network:{mode:'native'},
  imageHeaders:{Referer:ORIGIN+'/'},
  imageDecrypt:{type:'aes-cbc',key:IMAGE_KEY,iv:IMAGE_IV},
  media:{mode:'native',origin:ORIGIN,scope:'session',requestHeaders:{'x-cdn-auth':{scope:'playback-origin'},'x-cdn-app':{scope:'playback-origin'}}},
  browseLayout:'grid',
  defaultFeed:'hot',
  feeds:[
    {key:'latest',label:'最近更新'},
    {key:'original',label:'黄果原创'},
    {key:'ai_duanju',label:'AI短剧'},
    {key:'ai_manju',label:'AI漫剧'},
    {key:'ai_huanlian',label:'AI换脸'},
    {key:'ai_mogai',label:'AI魔改'},
    {key:'hot',label:'热播榜'},
    {key:'recommend',label:'推荐榜'},
    {key:'potential',label:'潜力榜'}
  ],
  async feed(key,{page=1}={}) {
    const p=Math.max(1,Number(page)||1);
    if(key==='latest')return parsePage(await publicGet(this,'/api/home/latest?page='+p),p);
    if(key==='original')return parsePage(await publicGet(this,'/api/videos?is_original=1&sort=new&page='+p+'&size='+PAGE_SIZE),p);
    const categories={ai_duanju:'ai-duanju',ai_manju:'ai-manju',ai_huanlian:'ai-huanlian',ai_mogai:'ai-mogai'};
    if(categories[key]){try{return parsePage(await publicGet(this,'/api/videos/category/'+categories[key]+'?page='+p+'&size='+PAGE_SIZE),p);}catch(e){if(/内容已下线/.test(String(e?.message||e)))return {items:[],page:p,total:0,totalPages:1,hasNext:false};throw e;}}
    if(['hot','recommend','potential'].includes(key)) {
      const data=await publicGet(this,'/api/ranks/'+key);
      const items=(Array.isArray(data?.items)?data.items:[]).map(x=>({
        id:String(x.video_id??x.id??''),title:String(x.title||''),cover:safeCover(x.cover),coverAspect:9/16,
        subtitle:String(x.metric_label||x.cate_name||''),tags:Array.isArray(x.tags)?x.tags.map(String):undefined
      })).filter(x=>x.id&&x.title);
      return {items,page:1,total:items.length,totalPages:1,hasNext:false};
    }
    throw Park.error('NOT_FOUND','未知黄果栏目');
  },
  async search({keyword,page=1}={}) {
    const q=String(keyword||'').trim();if(!q)return {items:[],page:1,hasNext:false};
    const p=Math.max(1,Number(page)||1);
    const data=await dynamicGet(this,'/api/search?q='+encodeURIComponent(q)+'&page='+p);
    return parsePage(data,p);
  },
  async detail(id) {
    const work=String(id||'');if(!/^[0-9]+$/.test(work))throw Park.error('INVALID_ID','黄果作品编号无效');
    let d,apiError=null;
    try { d=await dynamicGet(this,'/api/videos/'+work); }
    catch(e) { apiError=e; }
    if(d&&typeof d==='object'){
      d=d.video&&typeof d.video==='object'?d.video:(d.detail&&typeof d.detail==='object'?d.detail:(d.item&&typeof d.item==='object'?d.item:d));
      const rawEpisodes=Array.isArray(d.episodes)?d.episodes:(Array.isArray(d.episode_list)?d.episode_list:[]);
      const seen=new Set();
      const chapters=rawEpisodes.filter(ep=>Number(ep?.status)===1&&Number.isInteger(Number(ep?.ep_num))&&Number(ep.ep_num)>0)
        .filter(ep=>{const n=Number(ep.ep_num);if(seen.has(n))return false;seen.add(n);return true;})
        .sort((a,b)=>Number(a.ep_num)-Number(b.ep_num))
        .map(ep=>({id:String(Number(ep.ep_num)),title:clean(ep.title)||('第'+Number(ep.ep_num)+'集')}));
      const title=clean(d.title)||('黄果短剧作品 '+work);
      const cover=safeCover(d.cover||d.image||d.poster);
      if(chapters.length||cover||clean(d.description)||clean(d.title)){
        return {id:work,title,cover,coverAspect:9/16,subtitle:String(d.score?('评分 '+d.score):''),
          description:clean(d.description||d.desc),tags:Array.isArray(d.tags)?d.tags.map(x=>clean(x)).filter(Boolean):[],chapters};
      }
    }
    try { return await detailFromHtml(this,work); }
    catch(fallbackError) {
      if(apiError)throw Park.error('PARSE','黄果详情接口与网页详情均未返回有效作品信息：'+String(apiError?.message||apiError));
      throw fallbackError;
    }
  },
  async videos(id,episodeId='_') {
    const work=String(id||'');if(!/^[0-9]+$/.test(work))throw Park.error('INVALID_ID','黄果作品编号无效');
    const d=await dynamicGet(this,'/api/videos/'+work);
    const episodes=Array.isArray(d?.episodes)?d.episodes:[];
    const chosen=episodeId==='_'||!episodeId?episodes.find(ep=>Number(ep?.status)===1):episodes.find(ep=>String(ep.ep_num)===String(episodeId)&&Number(ep?.status)===1);
    if(!chosen)throw Park.error('NOT_FOUND','该集不是官网公开可播放剧集');
    const ep=Number(chosen.ep_num);
    const data=await playbackPost(this,'/api/videos/'+work+'/episodes/'+ep+'/playback');
    const url=String(data?.streams?.main||data?.streams?.preview||'');
    if(!url)throw Park.error('UNSUPPORTED','黄果没有返回可播放的 HLS 地址');
    const parsed=Park.url.parse(url,ORIGIN,['yd-lphu-hls.bustvg.cn','yd-lphu-hls.tjyyjk.cn','yd-lphu-long.hzjvlo.cn','yd-lphu-hls.hzjvlo.cn','yd-hls.hzjvlo.cn','tp2.qnlycc.cn','tp2.drleao.cn','tp3.drleao.cn','tp4.drleao.cn','tp8.drleao.cn']);
    if(!parsed){let host='invalid';try{host=new URL(url).hostname;}catch(_){}throw Park.error('BLOCKED','黄果播放地址不在允许的 HTTPS 媒体范围内（CDN：'+host+'）');}
    const headers={Referer:ORIGIN+'/'};
    if(data?.cdn?.m3u8Enabled){
      if(data.cdn.authKey!=='x-cdn-auth'||typeof data.cdn.authValue!=='string'||!data.cdn.authValue||!/^[0-9]{1,12}$/.test(String(data.cdn.app)))
        throw Park.error('PARSE','黄果 CDN 播放授权参数无效');
      headers['x-cdn-auth']=data.cdn.authValue;
      headers['x-cdn-app']=String(data.cdn.app);
    }
    return [{label:'H.264 原画',url:parsed.href,format:'hls',preferred:true,headers}];
  }
});
);
  for(const a of doc.querySelectorAll('a[href]')){
    let path='';try{path=new URL(a.getAttribute('href'),url).pathname;}catch(_){continue;}
    const m=pattern.exec(path);if(!m)continue;
    const n=Number(m[1]);if(!Number.isInteger(n)||n<1||found.has(n))continue;
    found.set(n,{id:String(n),title:clean(a)||('第'+n+'集')});
  }
  const chapters=Array.from(found.entries()).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  if(!title&&!chapters.length)throw Park.error('PARSE','黄果详情页未找到有效作品信息');
  return {id:String(id),title:title||('黄果短剧作品 '+id),cover,coverAspect:9/16,
    description:clean(description),subtitle:'',tags:[],chapters};
}

Park.register({
  key:'huangguoai_duanju',
  name:'黄果短剧（huangguoai.com）',
  version:'0.1.2',
  minAppVersion:'0.9.2',
  type:'video',
  category:'aiDrama',
  description:'黄果短剧新站独立适配；公开列表、分类、搜索、详情与 HLS 播放。',
  homepage:ORIGIN+'/',
  domains:['huangguoai.com'],
  linkPatterns:['huangguoai\\.com/video/(\\d+)'],
  idPattern:'^\\d+$',
  network:{mode:'native'},
  imageHeaders:{Referer:ORIGIN+'/'},
  imageDecrypt:{type:'aes-cbc',key:IMAGE_KEY,iv:IMAGE_IV},
  media:{mode:'native',origin:ORIGIN,scope:'session',requestHeaders:{'x-cdn-auth':{scope:'playback-origin'},'x-cdn-app':{scope:'playback-origin'}}},
  browseLayout:'grid',
  defaultFeed:'hot',
  feeds:[
    {key:'latest',label:'最近更新'},
    {key:'original',label:'黄果原创'},
    {key:'ai_duanju',label:'AI短剧'},
    {key:'ai_manju',label:'AI漫剧'},
    {key:'ai_huanlian',label:'AI换脸'},
    {key:'ai_mogai',label:'AI魔改'},
    {key:'hot',label:'热播榜'},
    {key:'recommend',label:'推荐榜'},
    {key:'potential',label:'潜力榜'}
  ],
  async feed(key,{page=1}={}) {
    const p=Math.max(1,Number(page)||1);
    if(key==='latest')return parsePage(await publicGet(this,'/api/home/latest?page='+p),p);
    if(key==='original')return parsePage(await publicGet(this,'/api/videos?is_original=1&sort=new&page='+p+'&size='+PAGE_SIZE),p);
    const categories={ai_duanju:'ai-duanju',ai_manju:'ai-manju',ai_huanlian:'ai-huanlian',ai_mogai:'ai-mogai'};
    if(categories[key]){try{return parsePage(await publicGet(this,'/api/videos/category/'+categories[key]+'?page='+p+'&size='+PAGE_SIZE),p);}catch(e){if(/内容已下线/.test(String(e?.message||e)))return {items:[],page:p,total:0,totalPages:1,hasNext:false};throw e;}}
    if(['hot','recommend','potential'].includes(key)) {
      const data=await publicGet(this,'/api/ranks/'+key);
      const items=(Array.isArray(data?.items)?data.items:[]).map(x=>({
        id:String(x.video_id??x.id??''),title:String(x.title||''),cover:safeCover(x.cover),coverAspect:9/16,
        subtitle:String(x.metric_label||x.cate_name||''),tags:Array.isArray(x.tags)?x.tags.map(String):undefined
      })).filter(x=>x.id&&x.title);
      return {items,page:1,total:items.length,totalPages:1,hasNext:false};
    }
    throw Park.error('NOT_FOUND','未知黄果栏目');
  },
  async search({keyword,page=1}={}) {
    const q=String(keyword||'').trim();if(!q)return {items:[],page:1,hasNext:false};
    const p=Math.max(1,Number(page)||1);
    const data=await dynamicGet(this,'/api/search?q='+encodeURIComponent(q)+'&page='+p);
    return parsePage(data,p);
  },
  async detail(id) {
    const work=String(id||'');if(!/^[0-9]+$/.test(work))throw Park.error('INVALID_ID','黄果作品编号无效');
    const d=await dynamicGet(this,'/api/videos/'+work);
    const episodes=Array.isArray(d?.episodes)?d.episodes:[];
    const chapters=episodes.filter(ep=>Number(ep?.status)===1&&Number(ep?.ep_num)>0).map(ep=>({
      id:String(ep.ep_num),title:clean(ep.title)||('第'+ep.ep_num+'集')
    }));
    const cover=safeCover(d.cover);
    return {id:work,title:String(d.title||'黄果短剧作品'),cover,subtitle:String(d.score?('评分 '+d.score):''),
      description:clean(d.description),tags:Array.isArray(d.tags)?d.tags.map(String):[],chapters};
  },
  async videos(id,episodeId='_') {
    const work=String(id||'');if(!/^[0-9]+$/.test(work))throw Park.error('INVALID_ID','黄果作品编号无效');
    const d=await dynamicGet(this,'/api/videos/'+work);
    const episodes=Array.isArray(d?.episodes)?d.episodes:[];
    const chosen=episodeId==='_'||!episodeId?episodes.find(ep=>Number(ep?.status)===1):episodes.find(ep=>String(ep.ep_num)===String(episodeId)&&Number(ep?.status)===1);
    if(!chosen)throw Park.error('NOT_FOUND','该集不是官网公开可播放剧集');
    const ep=Number(chosen.ep_num);
    const data=await playbackPost(this,'/api/videos/'+work+'/episodes/'+ep+'/playback');
    const url=String(data?.streams?.main||data?.streams?.preview||'');
    if(!url)throw Park.error('UNSUPPORTED','黄果没有返回可播放的 HLS 地址');
    const parsed=Park.url.parse(url,ORIGIN,['yd-lphu-hls.bustvg.cn','yd-lphu-hls.tjyyjk.cn','yd-lphu-long.hzjvlo.cn','yd-lphu-hls.hzjvlo.cn','yd-hls.hzjvlo.cn','tp2.qnlycc.cn','tp2.drleao.cn','tp3.drleao.cn','tp4.drleao.cn','tp8.drleao.cn']);
    if(!parsed){let host='invalid';try{host=new URL(url).hostname;}catch(_){}throw Park.error('BLOCKED','黄果播放地址不在允许的 HTTPS 媒体范围内（CDN：'+host+'）');}
    const headers={Referer:ORIGIN+'/'};
    if(data?.cdn?.m3u8Enabled){
      if(data.cdn.authKey!=='x-cdn-auth'||typeof data.cdn.authValue!=='string'||!data.cdn.authValue||!/^[0-9]{1,12}$/.test(String(data.cdn.app)))
        throw Park.error('PARSE','黄果 CDN 播放授权参数无效');
      headers['x-cdn-auth']=data.cdn.authValue;
      headers['x-cdn-app']=String(data.cdn.app);
    }
    return [{label:'H.264 原画',url:parsed.href,format:'hls',preferred:true,headers}];
  }
});
