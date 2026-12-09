// motion-check.mjs — 모션 덱의 멈춤 지점을 전부 캡처하고 검사와 한 장짜리 모음(sheet.png)을 만든다.
// gstack 없이 Chrome의 CDP만 쓴다. 보여 주기 전 점검용이며, PDF와 영상은 motion-capture.sh가 맡는다.
// 사용: node scripts/motion-check.mjs <덱.html 절대경로> <출력 폴더> [--mid] [--skip 항목,...]
//   출력: NN-<장>.<비트>.png, check.json(문제), notes.json(알림), sheet.html, sheet.png
//   종료 코드: 검사 문제가 있으면 1 (알림은 종료 코드에 넣지 않음)
// 검사 항목과 끄는 이름
//   문제: 화면 밖, 글자 겹침, 카드 넘침(런타임 deckMotion.check) / line 선이 글자를 지나감 / margin 여백 넘침, 제목과 자막에 닿은 상자
//         contrast 대비 낮은 글자 / small 20px 미만 글자
//   알림: dim 흐린 글(초점과 spot 때문에 흐려진 글, 제목이나 자막이 가리키는 글이면 "흐린 주제 글") / empty 절반 넘게 빈 화면
//         캔버스 장면만: cut 화면 가장자리에 잘린 부품 / small 작게 보이는 글
// 끄는 법(연출로 의도한 경우만)
//   장 JSON: "checkSkip":["empty@1","dim"]  → 그 장의 1번 비트 빈 화면 알림과 그 장 전체의 흐린 글 알림을 끔
//   일반 장: <section class="slide" data-check-skip="empty">
//   명령행: --skip dim,empty (덱 전체) 또는 --skip 9.2:empty,13:line (멈춤 지점이나 장을 지정)
import { spawn } from "node:child_process"; import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join, resolve } from "node:path"; import { pathToFileURL } from "node:url"; import { inflateSync } from "node:zlib";
const argv=process.argv.slice(2),flags=new Set(argv.filter(a=>a.startsWith("--")));
const skipArg=(()=>{const i=argv.indexOf("--skip");const eq=argv.find(a=>a.startsWith("--skip="));return (eq?eq.slice(7):i>=0?argv[i+1]||"":"").split(",").map(s=>s.trim()).filter(Boolean)})();
const pos=argv.filter((a,i)=>!a.startsWith("--")&&argv[i-1]!=="--skip");
const [srcArg,outArg]=pos; if(!srcArg||!outArg){console.error("사용: node motion-check.mjs <덱.html> <출력 폴더> [--mid] [--skip 항목,...]");process.exit(2)}
const src=resolve(srcArg),out=resolve(outArg); rmSync(out,{recursive:true,force:true}); mkdirSync(out,{recursive:true});
const CHROME=process.env.CHROME||"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT=+process.env.MC_PORT||(20000+process.pid%20000); /* 동시에 여러 덱을 검사해도 겹치지 않게 프로세스 번호로 정함. MC_PORT로 지정 가능 */
const c=spawn(CHROME,["--headless=new",`--remote-debugging-port=${PORT}`,`--user-data-dir=${mkdtempSync(join(tmpdir(),"mc-"))}`,"--no-first-run","--hide-scrollbars","about:blank"],{stdio:"ignore"});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); let ws;
for(let i=0;i<60&&!ws;i++){try{const l=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();ws=l.find(t=>t.type==="page")?.webSocketDebuggerUrl;}catch{} if(!ws) await sleep(250);}
if(!ws){console.error("Chrome에 붙지 못함");c.kill();process.exit(2)}
const w=new WebSocket(ws); await new Promise(r=>w.onopen=r); let id=0; const p=new Map();
w.onmessage=e=>{const m=JSON.parse(e.data); if(m.id&&p.has(m.id)){p.get(m.id)(m.result);p.delete(m.id);}};
const send=(m,pa={})=>new Promise(r=>{const i=++id;p.set(i,r);w.send(JSON.stringify({id:i,method:m,params:pa}));});
const ev=async x=>(await send("Runtime.evaluate",{expression:x,returnByValue:true,awaitPromise:true})).result?.value;
await send("Page.enable"); await send("Emulation.setDeviceMetricsOverride",{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
await send("Page.navigate",{url:pathToFileURL(src).href}); await sleep(3000);
const stops=await ev("deckMotion.stops"); if(!stops){console.error("deckMotion이 없음. 모션 덱(.html, 런타임 포함)인지 확인");w.close();c.kill();process.exit(2)}
const files=[];

/* 화면 안에서 도는 검사. 멈춤 지점마다 한 번 부른다. 좌표는 1920x1080 기준 */
const PROBE=`(()=>{
const sl=[...document.querySelectorAll(".slide")].find(s=>s.classList.contains("active")||s.classList.contains("visible"));if(!sl)return null;
const stage=(document.querySelector(".deck-stage")||document.body).getBoundingClientRect(),K=stage.width/1920||1;
const R=e=>{const r=e.getBoundingClientRect();return{x:(r.left-stage.left)/K,y:(r.top-stage.top)/K,w:r.width/K,h:r.height/K}};
const alpha=e=>{let a=1;for(let n=e;n&&n.nodeType===1&&n!==sl.parentElement;n=n.parentNode){const cs=getComputedStyle(n);if(cs.display==="none"||cs.visibility==="hidden")return 0;a*=parseFloat(cs.opacity)}return a};
const scaleOf=e=>{const m=e.getScreenCTM&&e.getScreenCTM();return m?Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))/K:1};
const rgb=v=>{const n=(v.match(/-?[\\d.]+/g)||[]).map(Number);if(v.startsWith("color("))return[n[0]*255,n[1]*255,n[2]*255,n[3]==null?1:n[3]];return[n[0]||0,n[1]||0,n[2]||0,n[3]==null?1:n[3]]};
let skip=[];try{const j=sl.querySelector('script[type="application/json"]');if(j){const d=JSON.parse(j.textContent);if(Array.isArray(d.checkSkip))skip=d.checkSkip}}catch(e){}
if(sl.dataset.checkSkip)skip=skip.concat(sl.dataset.checkSkip.split(/[\\s,]+/).filter(Boolean));
const res={type:sl.dataset.motion||null,skip,special:!!sl.querySelector(".dm-stage3d,.dm-cv-world"),line:[],margin:[],small:[],dim:[],texts:[],cut:[],tiny:[]};
/* 캔버스 장면: 카메라가 움직이는 장면이라 겹침과 여백은 보지 않고, 화면 가장자리에 걸려 잘린 부품과 작게 보이는 글만 알림으로 */
const world=sl.querySelector(".dm-cv-world");
if(world){world.querySelectorAll(".dm-cv-card,.dm-cv-seg,.dm-cv-chip,.dm-cv-tgl,.dm-cv-text").forEach(e=>{if(alpha(e)<.5)return;const r=R(e);if(r.w<=0||r.h<=0)return;
    const vw=Math.max(0,Math.min(r.x+r.w,1920)-Math.max(r.x,0)),vh=Math.max(0,Math.min(r.y+r.h,1080)-Math.max(r.y,0)),f=vw*vh/(r.w*r.h);const s=((e.classList.contains("dm-cv-seg")?e.parentNode:e).innerText||"").trim().replace(/\s+/g," ").slice(0,24);
    if(f>.08&&f<.985)res.cut.push(s);
    if(f>.5&&e.offsetWidth){const leaf=[...e.querySelectorAll("*")].concat([e]).filter(n=>n.textContent.trim()&&![...n.children].some(c=>c.textContent.trim()));leaf.forEach(n=>{const fs=parseFloat(getComputedStyle(n).fontSize)*(e.getBoundingClientRect().width/e.offsetWidth)/K;if(fs<19.5&&alpha(n)>.3)res.tiny.push({s:n.textContent.trim().slice(0,24),fs:+fs.toFixed(1)})})}})}
if(res.special)return res;
const svgs=[...sl.querySelectorAll("svg.dm-svg")];
/* 글자 */
const T=[...sl.querySelectorAll("text,h1,h2,h3,h4,h5,p,li,td,th,span,div,.dm-tag")].filter(e=>{if(e.tagName!=="text"&&[...e.children].some(c=>c.textContent.trim()))return false;return e.textContent.trim()}).map(e=>{
  const svg=e.tagName==="text",cs=getComputedStyle(e),r=R(e);let a=alpha(e);if(svg)a*=parseFloat(cs.fillOpacity);
  const root=svg&&e.parentNode&&e.parentNode.tagName==="svg";
  const sc=svg?scaleOf(e):(e.offsetWidth?e.getBoundingClientRect().width/e.offsetWidth/K:1);
  return{e,svg,root,cap:e.classList.contains("dm-cap"),s:e.textContent.trim().replace(/\\s+/g," "),r,a,a0:a,fs:parseFloat(cs.fontSize)*sc,sc,col:rgb(svg?cs.fill:cs.color)}}).filter(t=>t.r.w>0&&t.r.h>0&&t.a>.05);
/* spot: 바깥을 덮는 판 아래에 있는 글은 그만큼 흐려짐 */
svgs.forEach(svg=>{const m=[...svg.children].find(n=>n.tagName==="path"&&n.getAttribute("fill-rule")==="evenodd");if(!m)return;const mo=parseFloat(getComputedStyle(m).opacity)||0;if(mo<.05)return;const inv=m.getScreenCTM().inverse();
  T.forEach(t=>{if(!t.svg||!svg.contains(t.e)||!(m.compareDocumentPosition(t.e)&Node.DOCUMENT_POSITION_PRECEDING))return;const b=t.e.getBoundingClientRect(),pt=svg.createSVGPoint();pt.x=b.left+b.width/2;pt.y=b.top+b.height/2;if(m.isPointInFill(pt.matrixTransform(inv)))t.a*=1-mo})});
const onScreen=r=>!(r.x+r.w<0||r.x>1920||r.y+r.h<0||r.y>1080);
const head=T.filter(t=>t.svg&&t.root&&!t.cap&&t.r.y<215&&t.a>.3),cap=T.filter(t=>t.cap&&t.a>.3);
/* (나) 흐린 글: 유효 투명도 0.05~0.45. 제목, 부제, 자막에 나오는 말이면 주제 글 */
const topic=head.concat(cap).map(t=>t.s).join(" ");
T.forEach(t=>{if(t.root||t.cap||!onScreen(t.r)||t.a>=.45)return;const hit=t.s.split(" ").some(w=>w.length>=2&&topic.includes(w));res.dim.push({s:t.s.slice(0,24),a:+t.a.toFixed(2),topic:hit})});
/* (마) 20px 미만 글자 */
T.forEach(t=>{if(onScreen(t.r)&&t.a>=.3&&t.fs<19.5)res.small.push({s:t.s.slice(0,24),fs:+t.fs.toFixed(1)})});
/* (가) 선이 글자를 지나감: 선, 채움 없는 경로, 테두리가 있는 상자와 원과 다각형의 둘레를 5px마다 짚어 글자 상자 안에 드는지 봄 */
const tb=T.filter(t=>t.svg&&t.a>.15).map(t=>{const b=t.e.getBoundingClientRect();return{t,x0:b.left+2,x1:b.right-2,y0:b.top+b.height*.25,y1:b.bottom-b.height*.25}}).filter(r=>r.x1>r.x0&&r.y1>r.y0);
const hitSet=new Set();
const covered=(l,x,y)=>{const st=document.elementsFromPoint(x,y),i=st.indexOf(l);if(i<0)return false;return st.slice(0,i).some(n=>{if(!/^(rect|circle|ellipse|polygon|path)$/.test(n.tagName))return false;const cs=getComputedStyle(n);return cs.fill!=="none"&&parseFloat(cs.fillOpacity)*rgb(cs.fill)[3]*alpha(n)>=.85})};
svgs.forEach(svg=>svg.querySelectorAll("line,path,polyline,rect,polygon,circle,ellipse").forEach(l=>{if(l.closest("defs")||alpha(l)<.15)return;const cs=getComputedStyle(l),tag=l.tagName;
  const closed=tag!=="line"&&tag!=="polyline"&&tag!=="path";const fillNone=cs.fill==="none"||cs.fill==="transparent"||cs.fill.startsWith("rgba(0, 0, 0, 0)");
  if(tag==="path"&&!fillNone)return;if(cs.stroke==="none"||parseFloat(cs.strokeOpacity)<.15||parseFloat(cs.strokeWidth)<=0)return;
  if(closed&&parseFloat(cs.strokeWidth)*scaleOf(l)<1.2)return;
  let L=0;try{L=l.getTotalLength()}catch(e){return}if(!L)return;const m=l.getScreenCTM();if(!m)return;
  let vis=1;if(l.getAttribute("pathLength")==="1"&&/^1[ ,]+1$/.test((l.getAttribute("stroke-dasharray")||"").trim()))vis=1-Math.max(0,parseFloat(l.getAttribute("stroke-dashoffset")||cs.strokeDashoffset)||0);if(vis<=0)return;
  const n=Math.min(1200,Math.max(40,Math.ceil(L*scaleOf(l)*vis/5)));
  for(let k=0;k<=n;k++){const q=l.getPointAtLength(L*vis*k/n);const x=m.a*q.x+m.c*q.y+m.e,y=m.b*q.x+m.d*q.y+m.f;for(const r of tb)if(x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1&&!hitSet.has(r.t.s.slice(0,24))&&!covered(l,x,y))hitSet.add(r.t.s.slice(0,24))}}));
res.line=[...hitSet];
/* (라) 여백 넘침: 안전 영역은 글자 x 110~1810, 상자 x 60~1860. 카메라로 확대된 묶음은 보지 않고, 축소된 묶음은 화면 가장자리에 잘리는지만 봄 */
const name=r=>{const inn=T.filter(t=>t.r.x>=r.x-2&&t.r.x+t.r.w<=r.x+r.w+2&&t.r.y>=r.y-2&&t.r.y+t.r.h<=r.y+r.h+2)[0];return inn?inn.s.slice(0,24):"상자 "+Math.round(r.w)+"x"+Math.round(r.h)};
const mg=new Set();
T.forEach(t=>{if(!t.svg||!onScreen(t.r)||t.a<.15||Math.abs(t.sc-1)>.02)return;if(t.r.x<107||t.r.x+t.r.w>1813)mg.add("글자 "+t.s.slice(0,24))});
const shapes=[];svgs.forEach(svg=>svg.querySelectorAll("g rect,g circle,g ellipse,g polygon").forEach(e=>{if(e.closest("defs"))return;const a=alpha(e);if(a<.15)return;const cs=getComputedStyle(e);
  const fa=(cs.fill==="none"?0:parseFloat(cs.fillOpacity)*rgb(cs.fill)[3]),sa=(cs.stroke==="none"||parseFloat(cs.strokeWidth)<=0?0:parseFloat(cs.strokeOpacity));if(Math.max(fa,sa)*a<.1)return;
  const r=R(e);if(r.w<=0||r.h<=0||!onScreen(r)||r.w>1900)return;shapes.push({r,sc:scaleOf(e)})}));
shapes.forEach(o=>{const r=o.r;if(o.sc>1.02)return;const lo=o.sc<.98?-1:58,hi=o.sc<.98?1921:1862;if(r.x<lo||r.x+r.w>hi||r.y<-1||r.y+r.h>1081)mg.add(name(r))});
res.margin=[...mg].map(s=>({s,why:"안전 영역 밖"}));
const hc=new Set();shapes.forEach(o=>{head.concat(cap).forEach(t=>{const ix=Math.min(o.r.x+o.r.w,t.r.x+t.r.w)-Math.max(o.r.x,t.r.x),iy=Math.min(o.r.y+o.r.h,t.r.y+t.r.h*.8)-Math.max(o.r.y,t.r.y+t.r.h*.2);if(ix>6&&iy>4)hc.add((t.cap?"자막":"제목 줄")+"|"+t.s.slice(0,24))})});
hc.forEach(k=>{const[a,s]=k.split("|");res.margin.push({s,why:a+"에 상자가 닿음"})});
/* 대비 계산에 쓸 글자 상자와 색 */
res.texts=T.filter(t=>onScreen(t.r)&&t.a>=.6&&!t.cap).map(t=>({s:t.s.slice(0,24),x:t.r.x*K+stage.left,y:t.r.y*K+stage.top,w:t.r.w*K,h:t.r.h*K,col:t.col.slice(0,3),a:t.a}));
return res})()`;

/* PNG 읽기(8비트 RGB, RGBA). 빈 화면과 대비는 캡처한 그림에서 잰다 */
function decodePng(buf){let q=8,W,H,bd,ct;const idat=[];while(q<buf.length){const len=buf.readUInt32BE(q),type=buf.toString("latin1",q+4,q+8),d=buf.subarray(q+8,q+8+len);if(type==="IHDR"){W=d.readUInt32BE(0);H=d.readUInt32BE(4);bd=d[8];ct=d[9]}else if(type==="IDAT")idat.push(d);q+=12+len}
  if(bd!==8||(ct!==2&&ct!==6))return null;const ch=ct===6?4:3,raw=inflateSync(Buffer.concat(idat)),st=W*ch,data=Buffer.alloc(W*H*3);let prev=Buffer.alloc(st);
  for(let y=0;y<H;y++){const f=raw[y*(st+1)],line=Buffer.from(raw.subarray(y*(st+1)+1,(y+1)*(st+1)));
    for(let i=0;i<st;i++){const a=i>=ch?line[i-ch]:0,b=prev[i],cc=i>=ch?prev[i-ch]:0;let v=line[i];if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=(a+b)>>1;else if(f===4){const pa=Math.abs(b-cc),pb=Math.abs(a-cc),pc=Math.abs(a+b-2*cc);v+=pa<=pb&&pa<=pc?a:pb<=pc?b:cc}line[i]=v&255}
    for(let x=0;x<W;x++){data[(y*W+x)*3]=line[x*ch];data[(y*W+x)*3+1]=line[x*ch+1];data[(y*W+x)*3+2]=line[x*ch+2]}prev=line}
  return{W,H,data}}
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function modeColor(img,x0,y0,x1,y1,step=1){const cnt=new Map();let best=0,bk=0;for(let y=y0;y<y1;y+=step)for(let x=x0;x<x1;x+=step){const i=(y*img.W+x)*3,k=(img.data[i]>>3)<<10|(img.data[i+1]>>3)<<5|(img.data[i+2]>>3);const n=(cnt.get(k)||0)+1;cnt.set(k,n);if(n>best){best=n;bk=k}}return[((bk>>10)&31)*8+4,((bk>>5)&31)*8+4,(bk&31)*8+4]}
/* (다) 빈 화면: 바탕색과 다른 점이 3% 넘는 40px 칸을 내용으로 보고, 이웃 한 칸까지 넓힌 뒤 본문 영역에서 차지하는 비율 */
const EMPTY_AT=+process.env.MC_EMPTY||.3; /* 이 비율 아래면 알림. 눈으로 보면 절반 넘게 빈 화면이 0.3 아래로 나옴(내용 칸과 그 둘레 한 칸만 세기 때문) */
function fillRatio(img,plain){const bg=modeColor(img,0,0,img.W,img.H,3),C=40,cols=Math.floor(img.W/C),rows=Math.floor(img.H/C),on=new Uint8Array(cols*rows);
  for(let cy=0;cy<rows;cy++)for(let cx=0;cx<cols;cx++){let n=0;for(let y=cy*C;y<cy*C+C;y++)for(let x=cx*C;x<cx*C+C;x++){const i=(y*img.W+x)*3;if(Math.abs(img.data[i]-bg[0])+Math.abs(img.data[i+1]-bg[1])+Math.abs(img.data[i+2]-bg[2])>36)n++}if(n>C*C*.03)on[cy*cols+cx]=1}
  const [x0,y0,x1,y1]=plain?[2,2,cols-2,rows-2]:[2,6,cols-2,24];let tot=0,hit=0;
  for(let cy=y0;cy<y1;cy++)for(let cx=x0;cx<x1;cx++){tot++;let h=0;for(let dy=-1;dy<=1&&!h;dy++)for(let dx=-1;dx<=1;dx++){const yy=cy+dy,xx=cx+dx;if(yy>=0&&yy<rows&&xx>=0&&xx<cols&&on[yy*cols+xx]){h=1;break}}hit+=h}
  return hit/tot}
/* (라) 대비: 글자 상자 안에서 가장 흔한 색을 바탕으로 보고, 글자색(투명도 반영)과의 대비와 상자 안 어느 점과의 대비가 모두 낮으면 문제 */
const CONTRAST_AT=+process.env.MC_CONTRAST||2;
function lowContrast(img,t){const x0=Math.max(0,Math.round(t.x)+1),y0=Math.max(0,Math.round(t.y)+1),x1=Math.min(img.W,Math.round(t.x+t.w)-1),y1=Math.min(img.H,Math.round(t.y+t.h)-1);if(x1-x0<8||y1-y0<8)return null;
  const bg=modeColor(img,x0,y0,x1,y1),col=t.col.map((v,i)=>v*t.a+bg[i]*(1-t.a)),r1=ratio(col,bg);if(r1>=CONTRAST_AT)return null;
  let r2=1;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*img.W+x)*3,r=ratio([img.data[i],img.data[i+1],img.data[i+2]],bg);if(r>r2)r2=r}
  return r2<CONTRAST_AT?Math.max(r1,r2):null}

const skipOf=(stop,kind,local)=>{const [sl,bt]=stop.split(".");return skipArg.some(s=>s===kind||s===`${stop}:${kind}`||s===`${sl}:${kind}`)||local.some(s=>s===kind||s===`${kind}@${bt}`)};
const found=[],notes=[],smallSeen=new Set();
for(let i=0;i<stops.length;i++){ await ev(`deckMotion.goStop(${i},true);1`); await sleep(700); const s=await send("Page.captureScreenshot",{format:"png"}); const f=`${String(i).padStart(2,"0")}-${stops[i]}.png`; const buf=Buffer.from(s.data,"base64"); writeFileSync(join(out,f),buf); files.push(f);
  const stop=stops[i],r=await ev(PROBE); if(!r) continue; const on=k=>!skipOf(stop,k,r.skip); let img=null; try{img=decodePng(buf)}catch{}
  if(on("line")) for(const t of r.line) found.push({stop,kind:"선이 글자를 지나감",text:t});
  if(on("margin")) for(const m of r.margin) found.push({stop,kind:m.why==="안전 영역 밖"?"여백 넘침":"제목, 자막 침범",text:m.why==="안전 영역 밖"?m.s:`${m.why}: ${m.s}`});
  if(on("small")){const sn=stop.split(".")[0],L=r.small.filter(t=>!smallSeen.has(sn+"|"+t.s)); L.forEach(t=>smallSeen.add(sn+"|"+t.s)); /* 같은 장의 같은 글은 한 번만, 멈춤 지점마다 한 건으로 묶음 */
    if(L.length) found.push({stop,kind:"작은 글자",text:`${L.length}개, 가장 작은 글 ${Math.min(...L.map(t=>t.fs))}px: ${L.slice(0,4).map(t=>t.s).join(", ")}${L.length>4?" 외":""}`});
    if(r.tiny.length) notes.push({stop,kind:"작게 보이는 글",text:`${r.tiny.length}개, 가장 작은 글 ${Math.min(...r.tiny.map(t=>t.fs))}px: ${r.tiny.slice(0,3).map(t=>t.s).join(", ")}`});}
  if(on("cut")&&r.cut.length) notes.push({stop,kind:"잘린 부품",text:[...new Set(r.cut)].slice(0,4).join(", ")});
  if(img&&on("contrast")) for(const t of r.texts){const v=lowContrast(img,t); if(v!=null) found.push({stop,kind:"대비 낮음",text:`${t.s} (대비 ${v.toFixed(1)})`});}
  if(on("dim")&&r.dim.length){const tp=r.dim.filter(d=>d.topic),L=tp.length?tp:r.dim; notes.push({stop,kind:tp.length?"흐린 주제 글":"흐린 글",text:L.slice(0,4).map(d=>d.s).join(", ")+(L.length>4?` 외 ${L.length-4}개`:"")+` (투명도 ${Math.min(...L.map(d=>d.a))})`});}
  if(img&&on("empty")){const fr=fillRatio(img,!r.type); if(fr<EMPTY_AT) notes.push({stop,kind:"빈 화면",text:`내용이 본문 영역의 ${Math.round(fr*100)}%`});}
}
// --mid: 비트 중간 화면도 모음에 넣음(움직임 중간이 깨지지 않는지 눈으로 봄). 검사는 멈춤 지점만
if(flags.has("--mid")){const ts=await ev("JSON.stringify(deckMotion.stopTimes)");const T=JSON.parse(ts);const mids=[];
  for(let i=0;i<T.length;i++){const a=i&&T[i-1].at>=T[i].slideStart?T[i-1].at:T[i].slideStart,b=T[i].at;if(b-a<.3)continue;await ev(`deckMotion.seek(${(a+(b-a)*.45).toFixed(3)});1`);await sleep(250);const s=await send("Page.captureScreenshot",{format:"png"});const f=`${String(i).padStart(2,"0")}m-${stops[i]}.png`;writeFileSync(join(out,f),Buffer.from(s.data,"base64"));mids.push([i,f])}
  for(const [i,f] of mids.reverse())files.splice(files.findIndex(x=>x.startsWith(String(i).padStart(2,"0")+"-")),0,f)}
const uniq=a=>{const u={};a.forEach(o=>u[o.stop+o.kind+o.text]=o);return Object.values(u)};
const issues=uniq(JSON.parse(await ev("JSON.stringify(deckMotion.check())")).concat(found)); writeFileSync(join(out,"check.json"),JSON.stringify(issues,null,1)); writeFileSync(join(out,"notes.json"),JSON.stringify(notes,null,1));
// 모음 한 장: 4열 격자, 칸마다 멈춤 지점 번호. 문제가 있는 칸은 빨간 테두리, 알림만 있는 칸은 노란 테두리
const bad=new Set(issues.map(o=>o.stop)),warn=new Set(notes.map(o=>o.stop));
const COLS=4,CW=480,CH=270,ROWS=Math.ceil(files.length/COLS);
const sheet=`<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#fff;display:grid;grid-template-columns:repeat(${COLS},${CW}px);width:${COLS*CW}px}figure{margin:0;position:relative;width:${CW}px;height:${CH}px;outline:1px solid #ddd}img{width:100%;height:100%;display:block}figcaption{position:absolute;left:6px;top:4px;font:700 14px/1 system-ui;color:#fff;background:#c8451f;padding:3px 7px;border-radius:4px}figure.bad::after,figure.warn::after{content:"";position:absolute;inset:0;border:5px solid #d92020;pointer-events:none}figure.warn::after{border-color:#e0a800}</style>`+files.map(f=>{const st=f.replace(/^\d+m?-/,"").replace(".png",""),mid=/^\d+m-/.test(f);return `<figure class="${mid?"":bad.has(st)?"bad":warn.has(st)?"warn":""}"><img src="${f}"><figcaption>${mid?"중간 ":""}${st}</figcaption></figure>`}).join("");
writeFileSync(join(out,"sheet.html"),sheet);
await send("Emulation.setDeviceMetricsOverride",{width:COLS*CW,height:ROWS*CH,deviceScaleFactor:1,mobile:false});
await send("Page.navigate",{url:pathToFileURL(join(out,"sheet.html")).href}); await sleep(1200);
const sh=await send("Page.captureScreenshot",{format:"png",captureBeyondViewport:true}); writeFileSync(join(out,"sheet.png"),Buffer.from(sh.data,"base64"));
console.log(`멈춤 지점 ${stops.length}장, 검사 문제 ${issues.length}건, 알림 ${notes.length}건, 모음 ${join(out,"sheet.png")}`);
issues.forEach(o=>console.log(" ",o.stop,o.kind,o.text));
notes.forEach(o=>console.log("  알림",o.stop,o.kind,o.text));
w.close(); c.kill(); process.exit(issues.length?1:0);
