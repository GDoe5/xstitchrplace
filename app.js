{
// ---- settings ----
const CONTACT_URL='mailto:xstitchrplace@gmail.com?subject=My%20name%20on%20the%20website'; // swap for the contact form's link
const STORED=new Set(Array.isArray(LOCAL)?LOCAL:Object.values(LOCAL)),have=n=>STORED.has(n); // photos kept in this site
const photoURL=(n,w)=>`${w>200?'photos':'thumbs'}/${n}.webp`;

const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)'),phone=matchMedia('(max-width:820px)'),touch=matchMedia('(hover:none)');
const L='ABCDEFGHIJKLMNOPQRST',ids=[];
for(let y=1;y<=20;y++)for(const x of L)ids.push(x+String(y).padStart(2,'0'));
const xy=s=>[L.indexOf(s[0]),+s.slice(1)-1];
const day=t=>{const[a,b,c]=t.split('-').map(Number);return new Date(a,b-1,c)};
const fmt=(t,o={day:'numeric',month:'long',year:'numeric'})=>day(t).toLocaleDateString('en-GB',o);
const el=(tag,p={},...k)=>{const e=Object.assign(document.createElement(tag),p);e.append(...k);return e};
$('updated').textContent=fmt(INFO.updated);
document.querySelectorAll('[data-contact]').forEach(a=>a.href=CONTACT_URL);

// ---- stitched lettering ----
function cross(g,x,y,s,col){// one cross stitch: an under thread, then an over thread that catches the light
  const a=s*.17,b=s-a;g.lineCap='round';
  const line=(c,w,x1,y1,x2,y2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x+x1,y+y1);g.lineTo(x+x2,y+y2);g.stroke()};
  line(col[1],s*.44,a,a,b,b);line(col[0],s*.32,a,a,b,b);line(col[1],s*.56,a,b,b,a);line(col[0],s*.44,a,b,b,a);
  if(s>3)line(col[2],s*.1,s*.36,s*.56,s*.62,s*.3);
}
function setTitle(e,t=e.dataset.t??e.textContent){
  e.dataset.t=t;
  const css=getComputedStyle(e);let s=parseFloat(css.getPropertyValue('--cell'))||5;const col=css.getPropertyValue('--thread').trim().split(/\s+/);
  const q=getComputedStyle(e.parentElement),box=e.closest('.top')?200:e.parentElement.clientWidth-parseFloat(q.paddingLeft)-parseFloat(q.paddingRight);if(!(box>0)){e.textContent=t;return}
  const wide=w=>[...w].reduce((n,c)=>n+(LETTERS[c]?.[0]||3),0);
  if(e.id==='when')s=Math.min(s,box/(wide('September 2022')+1));// the longest month always fits on one line, so nothing below it moves
  const max=box/s,lines=[''];
  for(const w of t.split(' ')){const l=lines.at(-1);if(!l)lines[lines.length-1]=w;else if(wide(l+' '+w)<=max)lines[lines.length-1]=l+' '+w;else lines.push(w)}
  const W=Math.max(...lines.map(wide)),H=lines.length*13+1,k=Math.min(3,Math.max(2,devicePixelRatio||1)),c=el('canvas',{width:W*s*k,height:H*s*k}),g=c.getContext('2d');
  c.style.cssText=`width:${W*s}px;height:${H*s}px`;c.setAttribute('aria-hidden','true');g.scale(k,k);
  lines.forEach((l,i)=>{let x=0;for(const ch of l){const q=LETTERS[ch];if(q)for(let y=0;y<14;y++)for(let b=0;b<q[0];b++)if(q[y+1]>>(q[0]-1-b)&1)cross(g,(x+b)*s,(i*13+y)*s,s,col);x+=q?q[0]:3}});
  e.replaceChildren(el('span',{className:'vh',textContent:t}),c);
  // sit the stitches in the holes of the fabric
  if(!e.closest('dialog')){const f=parseFloat(css.getPropertyValue('--weave')),q=c.getBoundingClientRect(),dx=(q.left+scrollX)%f,dy=(q.top+scrollY)%f;c.style.transform=`translate(${-dx}px,${-dy}px)`}
}
const titles=()=>document.querySelectorAll('[data-stitch]').forEach(e=>{if(e.offsetParent||e.dataset.t)setTitle(e)});

// ---- drawing ----
const art=new Image(),done=ids.filter(s=>SECTIONS[s].d).sort((a,b)=>SECTIONS[a].d<SECTIONS[b].d?-1:1);
const weave=(()=>{const c=el('canvas',{width:10,height:10}),g=c.getContext('2d');g.fillStyle='#f6f6f3';g.fillRect(0,0,10,10);g.fillStyle='#dcdcd6';g.fillRect(0,0,3,3);return c})();
const FINISHED='#2f9e57',ARRIVED='#7b35b8',ALLOCATED='#f2c12e',RESTART='#e65d29';
function draw(cv,isOn,tint,given){// tint: optional, gives the colour to wash a section with
  const g=cv.getContext('2d'),k=cv.width/20;
  g.imageSmoothingEnabled=cv.width<2000;
  g.fillStyle=g.createPattern(weave,'repeat');g.fillRect(0,0,cv.width,cv.width);
  g.globalAlpha=.16;g.drawImage(art,0,0,cv.width,cv.width);g.globalAlpha=1;
  for(const s of ids)if(isOn(s)){const[x,y]=xy(s);g.drawImage(art,x*100,y*100,100,100,x*k,y*k,k,k);
    const wash=tint?.(s);if(wash){g.fillStyle=wash;g.globalAlpha=.42;g.fillRect(x*k,y*k,k,k);g.globalAlpha=1}}
  else if(given?.(s)){const[x,y]=xy(s);g.fillStyle=ALLOCATED;g.globalAlpha=.58;g.fillRect(x*k,y*k,k,k);g.globalAlpha=1}
  g.fillStyle='#000';for(let i=0;i<=20;i++){const w=(i%5?1:3)*cv.width/1000,p=Math.min(i*k,cv.width-w);g.globalAlpha=i%5?.45:.9;g.fillRect(p,0,w,cv.width);g.fillRect(0,p,cv.width,w)}g.globalAlpha=1;
}

// ---- home ----
const now=new Date(),start=new Date(2022,3,9);
let mo=(now.getFullYear()-2022)*12+now.getMonth()-3-(now.getDate()<start.getDate()?1:0);
$('age').textContent=`${Math.floor(mo/12)} years${mo%12?` and ${mo%12} month${mo%12>1?'s':''}`:''}`;
$('left').textContent=`${done.length} sections are finished`;
$('people').textContent=`${INFO.signups} people have signed up along the way. Today ${INFO.stitchers} stitchers in ${INFO.countries} countries have completed stitching, and some have stitched ten or more. ${INFO.received} finished sections have been collected in one place, waiting for assembly.`;
STORY.forEach(([when,text])=>$('story').append(el('li',{},el('time',{textContent:when}),el('p',{},...text.map(x=>Array.isArray(x)?el('a',{textContent:x[0],href:x[1]}):x)))));

// ---- stitched again ----
const again=ids.filter(s=>SECTIONS[s].h),redone=again.filter(s=>SECTIONS[s].d),todo=again.filter(s=>!SECTIONS[s].d);
$('redone').textContent=redone.length;$('todo').textContent=todo.length;$('lost').textContent=again.length;
$('extra').textContent=(redone.reduce((n,s)=>n+SECTIONS[s].h.length,0)*100).toLocaleString('en-GB');
const thrice=redone.filter(s=>SECTIONS[s].h.length===2);if(thrice.length)$('thrice').textContent=` ${thrice.join(' and ')} ${thrice.length>1?'have':'has'} been stitched three times.`;
if(!todo.length)$('left2').hidden=$('todoh').hidden=true;
const links=(id,a)=>$(id).append(...a.map(s=>el('a',{href:'#'+s.toLowerCase(),textContent:s})));links('redonel',redone);links('todol',todo);

// ---- canvas and time ----
const months=[];
for(let y=2022,m=3;y<now.getFullYear()||(y===now.getFullYear()&&m<=now.getMonth());m===11?(m=0,y++):m++)months.push(`${y}-${String(m+1).padStart(2,'0')}`);
const end=months.length-1;
const on=(t,m)=>!!t&&t.startsWith(m),till=(t,m)=>!!t&&t.slice(0,7)<=m;// did it happen in, or by the end of, this month?
const old=s=>SECTIONS[s].h||[];// earlier versions: [finished, given up on]
const isFin=(s,m)=>till(SECTIONS[s].d,m)||old(s).some(([a,b])=>till(a,m)&&!till(b,m)),isArr=(s,m)=>till(SECTIONS[s].r,m),isLost=(s,m)=>old(s).some(x=>till(x[1],m));
const newFin=(s,m)=>on(SECTIONS[s].d,m)||old(s).some(x=>on(x[0],m)),newArr=(s,m)=>on(SECTIONS[s].r,m),newLost=(s,m)=>old(s).some(x=>on(x[1],m));
const isAll=(s,m)=>!isFin(s,m)&&SECTIONS[s].a.some(([a,b])=>till(a,m)&&!till(b,m)),newAll=(s,m)=>SECTIONS[s].a.some(x=>on(x[0],m));// with a stitcher, and not finished yet
const many=f=>months.map(m=>ids.filter(s=>f(s,m)).length),fin=many(newFin),arr=many(newArr),all=many(newAll),lost=many(newLost),top=Math.max(...fin.map((n,i)=>n+arr[i]));
$('bars').append(...fin.map((n,i)=>{const t=n+arr[i],e=el('i');e.style.height=t/top*100+'%';if(t)e.style.background=`linear-gradient(${ARRIVED} ${arr[i]/t*100}%,${FINISHED} 0)`;return e}));
const cells={};
ids.forEach((s,i)=>{const b=cells[s]=el('button',{type:'button',tabIndex:i?-1:0});b.dataset.s=s;
  b.setAttribute('aria-label',s+(SECTIONS[s].n?', '+SECTIONS[s].n:'')+(SECTIONS[s].d?', finished '+fmt(SECTIONS[s].d):', not finished'));$('cells').append(b)});
$('cols').append(...[...L].map(c=>el('span',{textContent:c})));$('rows').append(...ids.filter(s=>s[0]==='A').map(s=>el('span',{textContent:s.slice(1)})));
const mark=s=>{const[x,y]=s?xy(s):[-1,-1];[...$('cols').children].forEach((e,i)=>e.classList.toggle('on',i===x));[...$('rows').children].forEach((e,i)=>e.classList.toggle('on',i===y))};
$('time').max=end;$('time').value=end;
function show(i){
  const m=months[i],count=f=>ids.filter(s=>f(s,m)).length,now=(s,f)=>i<end&&f(s,m);// changed in the chosen month: full colour, with a border
  if(art.complete)draw($('big'),s=>isFin(s,m),s=>now(s,newFin)||now(s,newArr)?'':isArr(s,m)?ARRIVED:FINISHED,s=>isAll(s,m));
  for(const s of ids)cells[s].className=now(s,newArr)?'new arr':now(s,newLost)&&!isFin(s,m)?'new lost':now(s,newFin)?'new fin':'';
  [...$('bars').children].forEach((b,j)=>b.className=j===i?'now':j<i?'on':'');
  const name=fmt(m+'-01',{month:'long',year:'numeric'});
  setTitle($('when'),i===end?'Today':name);
  const plus=n=>i<end&&n?`+${n}`:'';
  const nf=count(isFin),na=count(isArr),nl=count(isLost),ng=count(isAll);
  $('nall').textContent=`${ng} allocated`;$('pall').textContent=plus(all[i]);$('nfin').textContent=`${nf} finished`;$('narr').textContent=`${na} received for assembly`;$('nlost').textContent=`${nl} had to start over`;
  $('pfin').textContent=plus(fin[i]);$('parr').textContent=plus(arr[i]);$('plost').textContent=plus(lost[i]);
  $('time').setAttribute('aria-valuetext',`${name}, ${ng} allocated, ${nf} finished, ${na} received for assembly, ${nl} had to start over`);
}
let timer;
const stop=()=>{clearInterval(timer);timer=0;$('play').textContent=phone.matches?'Play':'Play from the start'};
$('time').oninput=e=>{stop();show(+e.target.value)};
$('play').onclick=()=>{
  if(timer)return stop();
  $('play').textContent='Stop';let i=0;$('time').value=0;show(0);
  timer=setInterval(()=>{$('time').value=++i;show(i);if(i>=end)stop()},calm.matches?600:160);
};
const named=s=>s+(SECTIONS[s].n?': '+SECTIONS[s].n:'');
let pick='',finger=false;// with a finger, small squares are chosen first and opened second
const rest=()=>{$('hover').textContent=pick?named(pick):touch.matches?'Tap a square':'';mark(pick)};
const choose=s=>{cells[pick]?.removeAttribute('data-pick');pick=s;if(s)cells[s].setAttribute('data-pick','');$('open').hidden=!s;rest()};
const label=e=>{const s=e.target.dataset?.s;if(s&&!finger)$('hover').textContent=named(s);if(!finger)mark(s)};
$('cells').addEventListener('pointerdown',e=>finger=e.pointerType==='touch');
$('cells').onpointerover=label;$('cells').addEventListener('focusin',label);
$('cells').onpointerleave=rest;
$('cells').onclick=e=>{const s=e.target.dataset.s;if(!s)return;
  if(finger&&s!==pick&&e.target.offsetWidth<40)choose(s);else location.hash=s.toLowerCase();finger=false};
$('open').onclick=()=>location.hash=pick.toLowerCase();
touch.addEventListener('change',rest);rest();
$('cells').onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-20,ArrowDown:20}[e.key],i=ids.indexOf(e.target.dataset.s);
  if(!d||!ids[i+d])return;e.preventDefault();e.target.tabIndex=-1;const b=cells[ids[i+d]];b.tabIndex=0;b.focus()};
let zoom=1;
function setZoom(z,x,y){// keeps whatever is at x, y in place
  const c=$('scroller'),q=c.getBoundingClientRect(),k=$('rows').offsetWidth,w=c.scrollWidth-k;x=x==null?q.width/2:x-q.left;y=y==null?q.height/2:y-q.top;x-=k;y-=k;// the rulers don't grow
  const fx=(c.scrollLeft+x)/w,fy=(c.scrollTop+y)/w;zoom=Math.min(6,Math.max(1,z));
  c.style.setProperty('--z',zoom);c.style.setProperty('--b',(zoom>3?8:zoom>1.5?5:3)+'px');c.classList.toggle('deep',zoom>3);c.classList.toggle('in',zoom>1);
  c.scrollLeft=fx*(c.scrollWidth-k)-x;c.scrollTop=fy*(c.scrollWidth-k)-y;
  $('zoom').querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.z===zoom));
}
$('zoom').addEventListener('click',e=>{const z=+e.target.dataset.z;if(z)setZoom(z)});
{// pinch
  const c=$('scroller'),gap=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);let from;
  c.addEventListener('touchstart',e=>{from=e.touches.length===2?{d:gap(e.touches),z:zoom}:null},{passive:true});
  c.addEventListener('touchmove',e=>{const t=e.touches;if(!from||t.length!==2)return;e.preventDefault();setZoom(from.z*gap(t)/from.d,(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2)},{passive:false});
  c.addEventListener('touchend',()=>from=null);
}
$('go').onsubmit=e=>{e.preventDefault();const m=$('jump').value.trim().toUpperCase().match(/^([A-T])\s*0?(\d{1,2})$/),s=m&&m[1]+m[2].padStart(2,'0');
  if(SECTIONS[s]){$('gomsg').textContent='';location.hash=s.toLowerCase()}else $('gomsg').textContent='Sections run from A01 to T20. Try something like G08.'};

// ---- one section ----
const my=t=>fmt(t,{month:'short',year:'numeric'}),dmy=t=>fmt(t,{day:'numeric',month:'short',year:'numeric'});
function timeline(s){// a strip of months, then what happened and when
  const o=SECTIONS[s],ev=[],add=(t,c,text,label,n=1)=>ev.push([t,n,c,text,label||my(t)]),gone=old(s).map(x=>x[1]),again=t=>{const i=gone.findIndex(g=>on(g,t.slice(0,7)));return i>=0&&!!gone.splice(i,1)};// each restart is mentioned once
  o.a.forEach(([from,to],i)=>{
    const p=o.a[i-1],when=my(from);
    if(!p)add(from,'all','Allocated',when);
    else{const x=again(p[1]);if((day(from)-day(p[1]))/864e5<32)add(from,x?'lost':'all',x?'Started over with a new stitcher':'Reallocated',when);
      else{add(p[1],x?'lost':'none',x?'Had to start over':'Unallocated');add(from,'all','Reallocated',when)}}
    if(to&&!o.a[i+1]){const x=again(to);add(to,x?'lost':'none',x?'Had to start over':'Unallocated')}
  });
  old(s).forEach(([f,g])=>{add(f,'fin','Finished',dmy(f),2);if(!o.a.some(x=>x[1]===g))add(g,'lost','Had to start over')});
  if(o.d)add(o.d,'fin','Finished',dmy(o.d),2);
  if(o.r)add(o.r<o.d?o.d:o.r,'arr','Received for assembly','',3);
  ev.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]);
  $('strip2').replaceChildren(...months.map(m=>el('i',{className:newLost(s,m)?'lost':isArr(s,m)?'arr':isFin(s,m)?'fin':isAll(s,m)?'all':'none'})));
  $('events').replaceChildren(...ev.map(([,,c,text,label])=>el('li',{},el('i',{className:c}),el('time',{textContent:label}),el('span',{textContent:text}))));
}
const status={Received:'Finished and received for assembly',Complete:'Finished, with the stitcher','To be sent':'Finished, ready to post',Sent:'Finished, in the post','In progress':'Being stitched now',Allocated:'Has a stitcher, not started',Unallocated:'Needs a stitcher','To reallocate':'Needs a stitcher'};
let photos=[],at=0,open='',note='';
const SIGNS=[...'●■▲◆★+×♥♣♠▼◄►○□△◇☆/\\=−|~ZNSLTHVU'],dark=h=>parseInt(h.slice(0,2),16)*.3+parseInt(h.slice(2,4),16)*.59+parseInt(h.slice(4),16)*.11<130;
function pattern(s){// the section as a chart: gridlines every 10 stitches, and one symbol per thread
  const k=12,m=k*100,c=el('canvas',{width:m,height:m}),g=c.getContext('2d'),[x,y]=xy(s);
  const t=el('canvas',{width:100,height:100}),q=t.getContext('2d',{willReadFrequently:true});q.drawImage(art,x*100,y*100,100,100,0,0,100,100);
  g.imageSmoothingEnabled=false;g.drawImage(t,0,0,m,m);
  const px=q.getImageData(0,0,100,100).data,ix={};THREADS.forEach((t,i)=>ix[parseInt(t[0],16)]=i);g.font='700 9px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
    for(let i=0;i<1e4;i++){const n=ix[px[i*4]<<16|px[i*4+1]<<8|px[i*4+2]];if(n==null)continue;g.fillStyle=dark(THREADS[n][0])?'#ffffffb0':'#000000b0';g.fillText(SIGNS[n],i%100*k+k/2,(i/100|0)*k+k/2+.5)}
    g.fillStyle='#0003';for(let i=1;i<100;i++){g.fillRect(i*k,0,1,m);g.fillRect(0,i*k,m,1)}
  g.fillStyle='#000a';for(let i=0;i<=10;i++){const p=Math.min(i*k*10,m-2);g.fillRect(p,0,2,m);g.fillRect(0,p,m,2)}
  c.setAttribute('role','img');c.setAttribute('aria-label','Cross stitch pattern for '+s);return c}
const peek=p=>{const c=el('canvas',{width:144,height:144});const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(p,0,0,144,144);return c};// the whole pattern, shrunk for the thumbnail
const crop=(s,w=100)=>{const c=el('canvas',{width:w,height:w}),g=c.getContext('2d'),[x,y]=xy(s);g.imageSmoothingEnabled=false;g.drawImage(art,x*100,y*100,100,100,0,0,w,w);c.setAttribute('role','img');c.setAttribute('aria-label','Original r/place pixels for '+s);return c};
function caption(){
  const p=photos[at],b=$('strip').querySelectorAll('button');
  b.forEach((e,i)=>e.setAttribute('aria-current',i===at));
  $('prev').disabled=at<=0;$('next').disabled=at>=photos.length-1;
  if(!p)return;
  if(!p[0]){$('cap').textContent=at?'The pattern: one symbol for each thread':note||'The original r/place pixel art';return centre(b[at])}
  const parts=[p[1].startsWith('final')?'Finished':`Photo ${at-1} of ${photos.length-2}`];if(isBack(p))parts.push('the back of the fabric');
  if(p[2])parts.push('added '+fmt(p[2]));if(p[3])parts.push('later lost in the post');
  if(photos.length-2<SECTIONS[open].p.length)parts.push(`showing ${photos.length-2} of ${SECTIONS[open].p.length} photos`);
  $('cap').textContent=parts.join(', ');
  centre(b[at]);
}
const isBack=p=>/b$/.test(p[1]);// file names ending in B show the back of the fabric
const centre=t=>{const st=$('strip');st.scrollTo({left:t.offsetLeft-st.offsetLeft-st.clientWidth/2+36,behavior:calm.matches?'auto':'smooth'})};
const to=(i,smooth=true)=>{const s=$('slides');s.scrollTo({left:i*s.clientWidth,behavior:smooth&&!calm.matches?'smooth':'instant'})};
$('slides').onscroll=()=>{const s=$('slides'),i=Math.round(s.scrollLeft/s.clientWidth);if(i!==at&&photos[i]){at=i;caption()}};
$('prev').onclick=()=>to(at-1);$('next').onclick=()=>to(at+1);
addEventListener('resize',()=>{if(open)to(at,false)});
function openSection(s){
  const o=SECTIONS[s],d=$('sec'),fresh=!d.open;open=s;stop();
$('name').textContent=o.n||'';$('name').hidden=!o.n;
  const who=c=>c?c.replace(/^r:/,'u/').replace(/^d?:/,''):'Anonymous';
  const rows=[['Stitched by',!o.d?'':o.w==null?who(o.c):o.c||o.w?who(o.c)+' and '+who(o.w):'Two anonymous stitchers'],['Status',status[o.s]||o.s],['In the picture',o.f||'']];
  $('facts').replaceChildren(...rows.filter(r=>r[1]).flatMap(([a,b])=>[el('dt',{textContent:a}),el('dd',{textContent:b})]));
  timeline(s);
  const[x,y]=xy(s),g=$('near').getContext('2d');g.clearRect(0,0,300,300);g.drawImage(art,x*100-100,y*100-100,300,300,0,0,300,300);
  $('nearb').replaceChildren(...[-1,0,1].flatMap(b=>[-1,0,1].map(a=>{const n=L[x+a]&&y+b>=0&&y+b<20?L[x+a]+String(y+b+1).padStart(2,'0'):'';
    if(!n)return el('span');const e=el('button',{textContent:n,disabled:!a&&!b});e.setAttribute('aria-label',a||b?'Open section '+n:'This section');e.onclick=()=>location.hash=n.toLowerCase();return e})));
  const th=STITCHES[s].filter(t=>t[1]>1),num=i=>THREADS[i][1]==='BLANC'?'Blanc':THREADS[i][1];
  $('floss').replaceChildren(...th.map(([i,n])=>{const c=THREADS[i][3],e=el('i',{title:`DMC ${num(i)} ${THREADS[i][2]}: ${n.toLocaleString('en-GB')} stitches`,textContent:n>=1000?num(i):''});e.style.cssText=`flex:${n};background:#${c};color:${dark(c)?'#fff':'#000'}`;return e}));
  $('key').replaceChildren(...th.map(([i,n],j)=>{const w=el('b',{textContent:SIGNS[i]}),c=THREADS[i][3];w.style.cssText=`background:#${c};color:${dark(c)?'#fff':'#000'}`;
    return el('tr',{hidden:j>7},el('td',{},w,num(i)),el('td',{textContent:THREADS[i][2]}),el('td',{textContent:n.toLocaleString('en-GB')}))}));
  $('more').hidden=th.length<9;$('more').textContent=`Show all ${th.length} threads`;
  $('slides').replaceChildren(el('figure',{},crop(s,1200)));$('strip').replaceChildren();photos=[];at=0;$('cap').textContent='';$('prev').disabled=$('next').disabled=true;
  if(fresh){
    d.showModal();d.focus();
    const r=cells[s].getBoundingClientRect(),q=d.getBoundingClientRect();
    if(!calm.matches&&r.width)d.animate([{transformOrigin:'0 0',transform:`translate(${r.left-q.left}px,${r.top-q.top}px) scale(${r.width/q.width},${r.height/q.height})`},{transformOrigin:'0 0',transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
  setTitle($('ref'),s);setTitle($('flossh'),`${th.length} DMC threads`);d.querySelector('.info').scrollTop=0;d.scrollTop=0;
  const all=o.p||[],got=all.filter(p=>have(p[0]));photos=[['','pixels',''],['','pattern',''],...got];const chart=pattern(s);
  note=got.length?'':all.length?'This section’s photos aren’t on the site yet, so here’s the original pixel art.':'No photos of this section yet, so here’s the original pixel art.';
  const im=(p,w,lazy)=>{const i=el('img',{alt:'',decoding:'async'});if(lazy)i.loading='lazy';i.src=photoURL(p[0],w);return i};
  $('slides').replaceChildren(...photos.map((p,i)=>{if(i<2)return el('figure',{},i?chart:crop(s,1200));const e=im(p,1400,i<photos.length-1);e.alt=`${s} ${p[1].startsWith('final')?'finished':'in progress, photo '+(i-1)}`;return el('figure',{},e)}));
  const k=[];photos.forEach((p,i)=>{if(photos[i-1]?.[3]&&!p[3])k.push(el('span',{textContent:'Lost in the post'}));
    const b=el('button',{type:'button'},i>1?im(p,160,true):i?peek(chart):crop(s),i<2?['Pixel art','Pattern'][i]:isBack(p)?'Back':p[1].startsWith('final')?'Finished':p[2]?fmt(p[2],{month:'short',year:'numeric'}):'Photo '+(i-1));b.setAttribute('aria-label',i>1?`Photo ${i-1}`:['Pixel art','Pattern'][i]);b.onclick=()=>to(i);k.push(b)});
  $('strip').replaceChildren(...k);
  const front=photos.findIndex(p=>p[1]==='final');
  at=!got.length?0:front>0?front:photos.findLastIndex(p=>!isBack(p));to(at,false);caption();
}
$('more').onclick=()=>{for(const r of $('key').children)r.hidden=false;$('more').hidden=true};
$('close').onclick=()=>$('sec').close();
$('sec').onclick=e=>{if(e.target===$('sec'))$('sec').close()};
$('sec').onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&photos[at+d]){e.preventDefault();to(at+d)}};
$('sec').onclose=()=>{const s=open;open='';closed=!!s;if(s&&view==='home')location.hash='home';else if(s){location.hash='canvas';for(const b of $('cells').children)b.tabIndex=-1;cells[s].tabIndex=0;cells[s].focus({preventScroll:true})}};

// ---- moving between views ----
let view='',closed=false;// the page behind an open section, which is where closing it goes back to
function route(){
  const h=location.hash.slice(1),s=h.toUpperCase(),isS=!!SECTIONS[s],back=$('sec').open;if(!isS)view=h==='canvas'?'canvas':'home';else view||='canvas';const canvas=view==='canvas';
  $('v-home').hidden=canvas;$('v-canvas').hidden=!canvas;
  document.querySelectorAll('nav a').forEach(a=>a.hash===(canvas?'#canvas':'#home')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  titles();
  if(isS)openSection(s);else{if($('sec').open){open='';$('sec').close()}if(!canvas)stop();if(!back&&!closed)scrollTo(0,0);closed=false}
}
addEventListener('hashchange',route);
let lastW=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lastW){lastW=innerWidth;titles()}});
// on a phone, the picture sits right under the title
const settle=()=>{const p=$('pic');phone.matches?document.querySelector('.hero h1').after(p):document.querySelector('.hero .wrap').append(p);if(!timer)stop();titles()};
phone.addEventListener('change',settle);settle();
document.fonts?.ready.then(()=>titles());
art.onload=()=>{draw($('mini'),s=>SECTIONS[s].d);draw($('twice'),s=>SECTIONS[s].h);show(+$('time').value);route()};
// Opened straight from a folder, browsers won't let a page read the pixels of an image file, so use the copy inside canvas.js.
if(location.protocol==='file:')document.body.append(el('script',{src:'canvas.js',onload:()=>art.src=CANVAS}));
else art.src='canvas.png';
}
