// Ofisin ekranı: api/ofis adresinden kim ne yapıyor bilgisini alır, çalışanları yerine yürütür, tıklananı anlatır.
{
const $=i=>document.getElementById(i), INK='#1c1b18';
let L=document.documentElement.lang; // dil Hub'ın Ayarlar panelinde seçilir, sunucu sayfaya yazar
const t=p=>Array.isArray(p)?p[L=='tr'?0:1]:p;
const still=matchMedia('(prefers-reduced-motion:reduce)');

// Odalar api/odalar listesinden gelir. Bilinen işlerin kendi eşyası var; yenisi rengini ve eşyasını kimliğinden alır.
const BILINEN={'hedef-adalari':['#3fa9bd','#ecd09a','ada'],'nereye-gitti':['#f2b544','#c58a57','para'],adabar:['#4a6a86','#a9b7bf','dolap'],finito:['#c3dc3c','#d9b382','cay'],'developer-hub':['#48515c','#7d8892','sunucu']};
const RENK=[['#b7598a','#e3c3a0'],['#5b8f5a','#d9c08c'],['#7a63b8','#cbbfd6'],['#d9703f','#ead2ab'],['#2f7f86','#b9cdc6'],['#a3483f','#dcb48f'],['#5277c9','#c4cbd9'],['#8c7a35','#dccf9f'],['#3d8f74','#c9d8b8'],['#96624a','#e2cdb2']],ESYA=['kitap','bitki','tahta','kutu'];
const CAYODA={id:'~cay',n:['Çay ocağı','Tea corner'],wall:'#f0705c',floor:['#f6ead2','#ecd3b4'],e:'ocak'},ORTAKODA={id:'~ortak',n:['Ortak masa','Shared table'],wall:'#8a7f6a',floor:['#d9cfb8','#cdc1a6']}; // ortak masa koridorda; yalnız gereken kadar yer kaplar
let ROOMS=[CAYODA,ORTAKODA],CAY=0,ORTAK=1;
function odaKur(D){const dolu=new Set();const R=D.map(o=>{const r={id:o.id,n:o.ad};let b=BILINEN[o.id];
  if(!b){let h=0;for(const c of o.id)h=(h*31+c.charCodeAt())>>>0;let i=h%RENK.length;while(dolu.size<RENK.length&&dolu.has(i))i=(i+1)%RENK.length;dolu.add(i);b=[...RENK[i],ESYA[h%7%ESYA.length]]}
  r.wall=b[0];r.floor=[b[1],dark(b[1],.94)];r.e=b[2];return r});
 ROOMS=[...R,CAYODA,ORTAKODA];CAY=R.length;ORTAK=CAY+1}
const KIND={yaz:['Dosya düzenliyor','Editing a file'],oku:['Okuyor','Reading'],kos:['Komut çalıştırıyor','Running a command'],ara:['Araştırıyor','Researching'],arac:['Araç kullanıyor','Using a tool'],ajan:['Yardımcısını bekliyor','Waiting for a helper'],dusun:['Düşünüyor','Thinking'],sor:['Seni bekliyor','Waiting for you'],bitti:['Molada','On a break']};
const NE={yaz:f=>[f+' dosyasını düzenliyor','Editing '+f],oku:f=>[f+' içine bakıyor','Looking at '+f],kos:f=>[f+' çalıştırıyor','Running '+f]};
const YAPTI={yaz:['düzenledi','edited'],oku:['okudu','read'],kos:['çalıştırdı','ran'],ara:['Araştırma yaptı','Did some research'],arac:['Araç kullandı','Used a tool'],ajan:['Yardımcı çağırdı','Called a helper'],sor:['Sana sordu','Asked you']};
const eski=l=>{const f=l.ne,y=YAPTI[l.tur]||YAPTI.arac;return f?[f+' '+y[0],y[1][0].toUpperCase()+y[1].slice(1)+' '+f]:{yaz:['Dosya düzenledi','Edited a file'],oku:['Dosyalara baktı','Looked through files'],kos:['Komut çalıştırdı','Ran a command']}[l.tur]||y};
const DR=k=>'y-d-'+(k=='sor'?'dikkat':k=='bitti'?'pasif':'surer'); // ortak durum renkleri
const is=s=>s.ne&&NE[s.tur]?NE[s.tur](s.ne):s.tur=='sor'?['Cevabını ya da iznini bekliyor','Waiting for your answer or permission']:s.tur=='bitti'?['İşini bitirdi, çay içiyor','Finished, having tea']:KIND[s.tur]||KIND.arac;

/* ---- çalışanlar: adı ve görünüşü oturumun kimliğinden gelir, sayfa yenilenince değişmez ---- */
const YUZ=[[['Ataş','Clip'],'#f1c39b','#5a3522','#e8543f','bun'],[['Kalem','Pencil'],'#c98b5e','#221a18','#2f7fd1','short','gl'],[['Pergel','Compass'],'#f5d2b3','#d98a2b','#2c9c77','long'],[['Silgi','Eraser'],'#8a5a3c','#1f1a1c','#f3f0e6','curly'],[['Raptiye','Pin'],'#eab58c','#8b2f2a','#f0c02e','cap'],[['Cetvel','Ruler'],'#d9a071','#d8d3c8','#6b4a9a','short','hp'],[['Delgeç','Punch'],'#f1c39b','#2c4b6e','#ff8f3c','long','gl'],
 [['Zımba','Stapler'],'#c98b5e','#5a3522','#4ecac0','curly'],[['Defter','Notebook'],'#f5d2b3','#221a18','#c9477a','bun','gl'],[['Makas','Scissors'],'#8a5a3c','#1f1a1c','#d7f04a','short'],[['Bant','Tape'],'#eab58c','#d98a2b','#4a6a86','cap'],[['Fırça','Brush'],'#d9a071','#8b2f2a','#f3f0e6','long','hp'],[['Tebeşir','Chalk'],'#f1c39b','#d8d3c8','#2c9c77','curly','gl'],[['Zarf','Envelope'],'#8a5a3c','#221a18','#e8543f','cap'],[['Mühür','Stamp'],'#f5d2b3','#5a3522','#6b4a9a','short','gl'],[['Gönye','Triangle'],'#c98b5e','#2c4b6e','#f0c02e','bun'],[['İletki','Protractor'],'#eab58c','#221a18','#2f7fd1','long'],[['Sünger','Sponge'],'#d9a071','#1f1a1c','#ff8f3c','curly','hp'],[['Kaşe','Marker'],'#f1c39b','#8b2f2a','#48515c','bun','hp'],[['Ajanda','Planner'],'#8a5a3c','#1f1a1c','#c3dc3c','long']];
let A=[],ilk=true,kopuk=false;
const cur=a=>({k:a.tur});
function yeni(id){let h=0;for(const c of id)h=(h*31+c.charCodeAt())>>>0;const n=YUZ.length;let i=h%n,tur=0;
 for(let d=0;A.some(a=>a.i==i);d++)i=d<n?(h+d+1)%n:n+d-n; // yirmiden çoksa aynı yüzler numarayla sürer
 tur=i/n|0;const[ad,skin,hair,top,st,ek]=YUZ[i%n];
 return{id,i,n:t(ad)+(tur?' '+(tur+1):''),skin,hair,top,st,gl:ek=='gl',hp:ek=='hp',path:[],at:KAPI,to:KAPI,seat:null,rest:null}}

/* ---- piksel karakterler ---- */
const FR=["....hhhhhh....","...hhhhhhhh...","..hhhhhhhhhh..","..hhhsssshhh..","..hhsssssshh..","..hssssssssh..","..hsessssesh..","..ssessssess..","...ssssssss...","....ssSSss....","...cccccccc...","..cccccccccc..","..cCccccccCc..","..cCccccccCc..","..sCccccccCs..","...cccccccc..."];
const BK=[...FR.slice(0,3),"..hhhhhhhhhh..","..hhhhhhhhhh..","..hhhhhhhhhh..","..hhhhhhhhhh..","..hHhhhhhhHh..","...HHhhhhHH...","....ssssss....",...FR.slice(10)];
const LEG={0:["...pppppppp...","...ppp..ppp...","...ppp..ppp...","...kkk..kkk..."],1:["...pppppppp...","...ppp..ppp...","...kkk..ppp...","........kkk..."],2:["...pppppppp...","...ppp..ppp...","...ppp..kkk...","...kkk........"],sit:["...pppppppp...","...pp....pp...","...kk....kk..."]};
function dark(c,f=.72){return '#'+[1,3,5].map(i=>Math.round(parseInt(c.substr(i,2),16)*f).toString(16).padStart(2,'0')).join('')}
const cache={};
function sprite(a,face,leg,arm){
 const key=[a.i,face,leg,arm].join();if(cache[key])return cache[key];
 const g=new Map(),put=(x,y,c)=>c?g.set(x+','+y,c):g.delete(x+','+y);
 const col={h:a.hair,H:dark(a.hair),s:a.skin,S:dark(a.skin,.82),e:INK,c:a.top,C:dark(a.top,.8),p:'#3a4152',k:'#24211f'};
 [...(face=='b'?BK:FR),...LEG[leg]].forEach((r,y)=>[...r].forEach((c,x)=>c!='.'&&put(x,y,col[c])));
 const h=a.hair,H=dark(h);
 if(a.st=='bun')for(let y=-3;y<0;y++)for(let x=5;x<9;x++)put(x,y,y==-1?H:h);
 if(a.st=='long')for(let y=7;y<12;y++){put(2,y,h);put(11,y,h);if(face=='b')for(let x=3;x<11;x++)put(x,y,x%3?h:H)}
 if(a.st=='curly')[[1,2],[1,4],[12,2],[12,4],[3,0],[10,0],[5,-1],[8,-1],[1,6],[12,6]].forEach(p=>{put(...p,h);put(p[0],p[1]+1,h)});
 if(a.st=='cap'){for(let y=0;y<4;y++)for(let x=2;x<12;x++)if(g.has(x+','+y)||y>1)put(x,y,y==3?'#1f6f8b':'#2f9fc4');if(face!='b')for(let x=1;x<13;x++)put(x,4,'#1f6f8b')}
 if(a.gl&&face!='b'){[[3,6],[5,6],[8,6],[10,6],[3,7],[5,7],[8,7],[10,7],[4,5],[9,5],[4,8],[9,8],[6,6],[7,6]].forEach(p=>put(...p,'#4b4038'))}
 if(a.hp){for(let x=3;x<11;x++)put(x,-1,'#2b2b33');[[1,4],[1,5],[1,6],[12,4],[12,5],[12,6],[2,0],[11,0],[2,1],[11,1]].forEach(p=>put(...p,'#ff7a66'))}
 if(arm=='up'||arm=='up2'){const d=arm=='up2'?1:0;[11,12,13,14].forEach(y=>put(11,y,null));for(let y=5;y<12;y++)put(12,y,a.top),put(13,y,dark(a.top,.8));for(let y=1;y<5;y++)for(let x=12;x<14;x++)put(x+d,y,a.skin)}
 if(arm=='paper'||arm=='paper2')for(let y=11;y<17;y++)for(let x=3;x<11;x++)put(x,y,(y%2==0&&x>3&&x<(arm=='paper2'?8:10))?'#8d99a6':'#ffffff');
 if(arm=='tea'){for(let y=11;y<15;y++)for(let x=5;x<9;x++)put(x,y,y==11?'#fff':'#c8432a');put(4,13,a.skin);put(9,13,a.skin)}
 if(arm=='type'){put(1,11,a.skin);put(12,12,a.skin)}if(arm=='type2'){put(1,12,a.skin);put(12,11,a.skin)}
 const c=document.createElement('canvas');c.width=20;c.height=26;const x=c.getContext('2d');
 x.fillStyle=INK;for(const k of g.keys()){const[p,q]=k.split(',').map(Number);x.fillRect(p+2,q+4,3,1);x.fillRect(p+3,q+3,1,3)}
 for(const[k,v]of g){const[p,q]=k.split(',').map(Number);x.fillStyle=v;x.fillRect(p+3,q+4,1,1)}
 return cache[key]=c}
function face(cv,a){cv.width=cv.height=16;const x=cv.getContext('2d');x.fillStyle=ROOMS[a.r].wall;x.fillRect(0,0,16,16);x.drawImage(sprite(a,'f',0,''),-2,-1)}

/* ---- yerleşim ---- */
let G,K=1,bg,phone,izgara='';const RH=104,SIRA=60,cv=$('cv'),ctx=cv.getContext('2d'),KAPI={r:-1,s:0};
// Masa sayısı çalışana göre artar: odalarda sıra başına iki, ortak masada her odanın altında iki.
let sira=[];
function siraBul(){const m=i=>Math.max(-1,...A.map(a=>i==CAY?a.rest??-1:a.r==i?a.seat??-1:-1));
 ROOMS.forEach((_,i)=>{sira[i]=Math.max(sira[i]??(i<CAY?1:0),i==CAY?Math.ceil((m(i)-2)/5):Math.ceil((m(i)+1)/(i==ORTAK?(G?.sut||3)*2:2)))})}
// Kaç sütun: ekrana en büyük sığan. Oda azken üç, on beş civarında dört ya da beş çıkar.
function sutunSec(n,w,aw,ah){let en=0,sec=1;for(let c=1;c<=6&&c<=n;c++){const o=Math.ceil(n/c),W=c*(w+3)+3+(o>2?27:0),m=A.filter(a=>a.r==ORTAK).length,H=o*(RH+3)+Math.ceil(o/2)*27+(m&&Math.ceil(m/(c*2))*SIRA+12),k=Math.min(aw/W,ah/H);if(k>en+.01){en=k;sec=c}}return sec}
function layout(){
 phone=innerWidth<=560;const w=phone?116:124,c=phone?22:24,b=3,N=CAY+1;
 const main=$('main');const cs=getComputedStyle(main),aw=main.clientWidth-parseFloat(cs.paddingLeft)*2-(innerWidth>=960?300:0),d=devicePixelRatio||1;
 // Odalar pencerenin boyuna da sığar; geniş ekranda sayfa hiç kaymaz. Telefonda yalnız ene bakılır.
 const genis=innerWidth>=960,ah=phone?1/0:genis?$('work').clientHeight:Math.max(380,innerHeight-190);
 const sut=phone?2:sutunSec(N,w,aw,ah);G={sut};siraBul();
 const boy=i=>i==CAY?RH+Math.max(0,sira[i])*26:RH+(sira[i]-1)*SIRA,H=[];for(let i=0;i<N;i++){const o=i/sut|0;H[o]=Math.max(H[o]||0,boy(i))}
 const hs=sira[ORTAK],HH=hs?hs*SIRA+(phone?28:12):0,sol=!phone&&H.length>2?c+b:0; // ikiden çok sıra varsa koridorları soldaki geçit bağlar
 // Bilgisayarda iki sıra oda bir koridora bakar: üsttekinin kapısı altta, alttakinin kapısı üstte.
 const ust=[],kor=[];let y=b;H.forEach((h,o)=>{ust[o]=y;y+=h+b;if(!phone&&o%2==0){const e=o?0:HH;kor.push({y:y-b,h:e+c+b*2,cy:y+e+c/2+8});y+=e+c+b}});
 G={w,sut,HH,sol,kor,bos:[],W:phone?w*2+c+b*4:sol+sut*(w+b)+b,H:phone?y+(HH&&HH+b):y};
 const koy=(r,i)=>{const co=i%sut,ro=i/sut|0;Object.assign(r,{co,ro,h:H[ro],x:phone?(co?w+c+b*3:b):sol+b+co*(w+b),y:ust[ro],alt:!phone&&ro%2==1,cy:phone?0:kor[ro/2|0].cy});return r};
 for(let i=0;i<N;i++){const r=koy(ROOMS[i],i);r.out=phone&&!r.co?0:1;r.ay=r.y+(i<CAY&&sira[i]>1?80:86)}
 for(let i=N;i<H.length*sut;i++)G.bos.push(koy({},i));
 G.hy=phone?y:kor[0].y+b;Object.assign(ROOMS[ORTAK],{x:b,y:G.hy-2,h:HH,out:1,cy:phone?0:kor[0].cy});
 G.cx=b*2+w+c/2;G.cy=phone?0:kor[0].cy;
 let k=Math.min(aw/G.W,Math.max(1.25,ah/G.H))*d,f=Math.floor(k);
 if(f>=1&&f/k>=.84)k=f;
 K=k/d;const back=Math.ceil(k);
 cv.width=G.W*back;cv.height=G.H*back;cv.style.width=G.W*K+'px';cv.style.height=G.H*K+'px';$('stage').classList.toggle('kay',genis&&G.H*K>ah+1);ctx.setTransform(back,0,0,back,0,0);ctx.imageSmoothingEnabled=false;
 cv.style.imageRendering=back==k?'pixelated':'auto';
 A.forEach(a=>{const p=yer(a.at);a.x=p.x;a.y=p.y;a.path=[];a.to=a.at});paintBg();place()}
// Bir yerin koordinatı: x,y durulan nokta, al önündeki geçit, mid masaların arasındaki boşluk
function yer({r:i,s}){
 if(i<0)return phone?{x:G.cx,y:12}:{x:10,y:G.cy};
 const r=ROOMS[i];
 if(i==CAY){const e=s-3,[x,y]=e<0?[[G.w-37,60],[29,70],[G.w-20,60]][s]:[14+e%5*(G.w-28)/4,122+(e/5|0)*26];return{x:r.x+x,y:r.y+y,al:r.ay,mid:r.x+G.w/2,r}}
 const n=i==ORTAK?G.sut*2:2,o=s/n|0,oda=i==ORTAK?{x:phone?((s%n)>>1?G.w+31:3):G.sol+3+((s%n)>>1)*(G.w+3)}:r,y=r.y+70+o*SIRA;
 return{x:oda.x+(s%2?G.w-27:27),y,al:y+(i==ORTAK||o<sira[i]-1?10:16),mid:oda.x+G.w/2,r,o,hol:i==ORTAK}}
const cikis=p=>!p.r?[[p.x,p.y]]:phone?p.hol||!p.o?[[p.x,p.al],[G.cx,p.al]]:[[p.x,p.al],[p.mid,p.al],[p.mid,p.r.ay],[G.cx,p.r.ay]]:[[p.x,p.al],[p.mid,p.al],[p.mid,p.r.cy]];
const bos=(dolu,s=0)=>{while(dolu.includes(s))s++;return s};
const hedef=a=>a.git?KAPI:a.tur=='bitti'?{r:CAY,s:a.rest}:{r:a.r,s:a.seat};
const ayni=(p,q)=>p.r==q.r&&p.s==q.s;
// Yürürken yön değişmez: önce varılan yere gider, gerekirse oradan yeniden kalkar. Böylece duvardan geçilmez.
function go(a){if(a.path.length)return;const h=hedef(a);if(ayni(a.at,h))return;const p=yer(h);
 if(still.matches){a.x=p.x;a.y=p.y;a.at=h;return}
 a.to=h;const o=yer(a.at),f=o.r?o.r.cy:G.cy,g=p.r?p.r.cy:G.cy,x=3+G.sol/2;
 a.path=[...cikis(o),...(!phone&&f!=g?[[x,f],[x,g]]:[]),...cikis(p).reverse(),[p.x,p.y]]}

/* ---- ofisin sabit çizimi ---- */
function paintBg(){bg=document.createElement('canvas');bg.width=G.W;bg.height=G.H;const g=bg.getContext('2d');
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},B=(x,y,w,h,c)=>{R(x,y,w,h,INK);R(x+1,y+1,w-2,h-2,c)};
 R(0,0,G.W,G.H,INK);
 for(const corr of phone?[[G.w+6,3,22,G.H-6],...(G.HH?[[3,G.hy,G.W-6,G.HH]]:[]),...G.bos.map(r=>[r.x-3,r.y,G.w+3,r.h])]:[...G.kor.map(q=>[3,q.y+3,G.W-6,q.h-6]),...(G.sol?[[3,3,G.sol-3,G.H-6]]:[]),...G.bos.map(r=>[r.x,r.y-(r.alt?3:0),G.w,r.h+(r.alt?3:0)])]){
 R(...corr,'#d9cfb8');for(let x=0;x<corr[2];x+=12)for(let y=0;y<corr[3];y+=12)if((x+y)/12%2)R(corr[0]+x,corr[1]+y,Math.min(12,corr[2]-x),Math.min(12,corr[3]-y),'#cdc1a6')}
 if(phone)R(G.cx-11,0,22,3,'#cdc1a6');else R(0,G.cy-14,3,20,'#cdc1a6'); // giriş kapısı
 const h=new Date().getHours(),night=h<7||h>=18;
 masalar(R,B,ORTAK);
 for(const r of G.bos)for(const x of[r.x+14,r.x+G.w-28])bitki(R,B,x,r.y+r.h-34);
 for(const[i,r]of ROOMS.slice(0,CAY+1).entries()){const{x,y}=r,w=G.w,X=x+(w>>1),RH=r.h;
  R(x,y,w,RH,r.floor[0]);
  if(i==CAY){for(let a=0;a<w;a+=10)for(let b=30;b<RH;b+=10)if((a+b)/10%2)R(x+a,y+b,Math.min(10,w-a),Math.min(10,RH-b),r.floor[1])}
  else for(let b=36;b<RH;b+=8){R(x,y+b,w,1,r.floor[1]);for(let a=(b*7)%31;a<w;a+=31)R(x+a,y+b-7,1,7,r.floor[1])}
  R(x,y,w,30,r.wall);R(x,y,w,2,dark(r.wall,1.0));R(x,y+27,w,3,dark(r.wall,.7));R(x,y+30,w,2,dark(r.floor[1],.85));
  // kapı
  if(phone)R(r.co?x-3:x+w,y+72,3,26,'#cdc1a6');
  else if(!r.alt)R(X-11,y+RH,22,3,'#cdc1a6');
  else{R(X-11,y-3,22,33,INK);R(X-9,y-3,18,33,'#cdc1a6');R(X-9,y+6,18,2,dark('#cdc1a6',.8))}
  // pencere
  if(phone||!r.alt){B(X-12,y+13,24,13,night?'#22335a':'#a9e4f2');R(X-1,y+13,2,13,INK);if(night){R(X+5,y+15,3,3,'#fff3b8');R(X-8,y+17,1,1,'#fff');R(X-5,y+20,1,1,'#fff')}else{R(X-9,y+18,6,2,'#fff');R(X+4,y+20,5,2,'#fff')}R(X-13,y+26,26,2,'#f6f3ea')}
  // halı
  const mat=dark(r.wall,.85);if(i<CAY){R(X-24,y+RH-28,48,20,mat);R(X-22,y+RH-26,44,16,r.wall);R(X-20,y+RH-24,40,12,mat)}
  const ox=r.out?x+w-20:x+3,oy=y+RH-24,wx=x+w-36,wy=y+3;
  if(i<CAY)masalar(R,B,i);
  if(r.e=='ada'){B(wx,wy,28,14,'#8fdcea');R(wx+4,wy+5,7,3,'#f3d58a');R(wx+5,wy+4,5,2,'#5cae4a');R(wx+16,wy+8,8,3,'#f3d58a');R(wx+18,wy+6,4,3,'#5cae4a');R(wx+12,wy+6,1,1,'#e8543f');R(wx+14,wy+7,1,1,'#e8543f');
   B(ox+4,oy+14,10,8,'#d8693f');R(ox+8,oy,2,14,'#8a5a34');[[0,-2],[2,-5],[9,-5],[11,-2]].forEach(([a,b])=>R(ox+a,oy+b,7,3,'#3f9b52'));R(ox+7,oy-4,4,3,'#57bb62')}
  if(r.e=='para'){B(wx,wy,28,14,'#fff');[[3,4],[8,7],[13,5],[18,9],[23,6]].forEach(([a,b],n)=>R(wx+a,wy+12-b,3,b,n==3?'#e8543f':'#2c9c77'));
   B(ox,oy+4,17,18,'#68757f');B(ox+3,oy+7,11,11,'#8896a0');R(ox+7,oy+11,3,3,INK);R(ox+3,oy+1,6,3,'#f0c02e');R(ox+3,oy-1,6,1,'#c9941a');R(ox+10,oy+2,5,2,'#f0c02e')}
  if(r.e=='dolap'){B(wx,wy,28,14,'#cfe6ef');R(wx+7,wy+2,14,4,INK);R(wx+9,wy+3,2,2,'#d7f04a');R(wx+5,wy+9,18,2,'#9dbccb');
   B(ox,oy-6,17,28,'#d98a4a');[0,1,2].forEach(n=>{B(ox+2,oy-4+n*8,13,8,'#eaa566');R(ox+7,oy-1+n*8,3,1,INK)})}
  if(r.e=='cay'){B(wx+7,wy,14,14,'#d7f04a');[[3,7],[4,8],[5,9],[6,8],[7,7],[8,6],[9,5],[10,4]].forEach(([a,b])=>R(wx+7+a,wy+b,1,2,INK));
   B(ox,oy+6,17,6,'#a86a3d');R(ox+2,oy+12,2,10,INK);R(ox+13,oy+12,2,10,INK);R(ox+6,oy-1,6,2,'#fff');R(ox+7,oy+1,4,4,'#c8432a');R(ox+5,oy+5,8,1,'#fff')}
  if(r.e=='sunucu'){B(wx,wy,28,14,'#1f2a30');R(wx+6,wy+4,1,1,'#d7f04a');[[7,5],[6,6],[5,7],[6,8],[7,9],[20,5],[21,6],[22,7],[21,8],[20,9],[15,4],[14,6],[13,8],[12,10]].forEach(([a,b])=>R(wx+a,wy+b,2,1,'#d7f04a'));
   B(ox,oy-10,17,32,'#2a3138');for(let n=0;n<4;n++)B(ox+2,oy-8+n*7,13,6,'#3f4953');r.led=[ox,oy]}
  if(r.e=='kitap'){B(wx,wy,28,14,'#f6f3ea');R(wx+4,wy+4,14,1,'#8d99a6');R(wx+4,wy+7,20,1,'#8d99a6');R(wx+4,wy+10,10,1,'#8d99a6');
   B(ox,oy-8,17,30,'#a86a3d');for(let n=0;n<3;n++){R(ox+2,oy-6+n*9,13,7,'#5a3522');for(let m=0;m<4;m++)R(ox+3+m*3,oy-5+n*9+(m+n)%2,2,6-(m+n)%2,['#e8543f','#d7f04a','#4ecac0','#f6f3ea'][(m+n)%4])}}
  if(r.e=='bitki'){B(wx,wy,28,14,'#a9e4f2');R(wx+2,wy+9,24,3,'#5cae4a');R(wx+19,wy+3,4,4,'#f0c02e');bitki(R,B,ox+2,oy+2)}
  if(r.e=='tahta'){B(wx,wy,28,14,'#fff');[[3,3,'#f0c02e'],[12,3,'#ff7a66'],[20,3,'#4ecac0'],[3,8,'#d7f04a'],[12,8,'#7fd6ea']].forEach(([a,b,c])=>R(wx+a,wy+b,5,4,c));B(ox,oy+2,17,20,'#c98a52');R(ox+3,oy+8,11,1,INK);R(ox+3,oy+14,11,1,INK)}
  if(r.e=='kutu'){B(wx+4,wy,20,14,'#f6f3ea');R(wx+13,wy+3,2,5,INK);R(wx+13,wy+7,5,2,INK);B(ox,oy+8,17,14,'#d9a05b');R(ox+7,oy+9,3,12,'#f3d58a');B(ox+3,oy-3,12,11,'#c98a52');R(ox+8,oy-2,2,9,'#f3d58a')}
  if(r.e=='ocak'){const mx=phone||r.alt?X-15:x+8;B(x+8,y+32,42,20,'#a86a3d');R(x+9,y+33,40,6,'#f6f3ea');R(x+28,y+42,1,9,INK);
   B(x+36,y+19,12,15,'#e8c14a');R(x+39,y+16,6,4,INK);R(x+40,y+17,4,2,'#fff');R(x+33,y+27,3,2,INK);[13,20,27].forEach(a=>{R(x+a,y+30,3,4,'#c8432a');R(x+a-1,y+34,5,1,'#fff')});
   B(x+w-49,y+34,42,14,'#2c9c77');B(x+w-51,y+42,6,16,'#23805f');B(x+w-11,y+42,6,16,'#23805f');R(x+w-45,y+47,34,8,'#3bb78c');R(x+w-28,y+47,1,8,INK);R(x+w-45,y+55,34,2,INK);
   B(mx,y+79,30,14,'#c98a52');r.cat=r.out?[x+w-26,y+88]:[x+4,y+88];const[a,b]=r.cat;B(a-1,b+3,24,10,'#4ecac0')}
 }}
const imza=()=>A.map(a=>a.r+'.'+a.seat).sort().join();
function bitki(R,B,x,y){B(x+2,y+12,10,8,'#d8693f');R(x+6,y+4,2,8,'#3f7a3f');[[0,2],[7,0],[1,7],[8,6]].forEach(([a,b])=>R(x+a,y+b,6,4,'#3f9b52'));R(x+4,y-2,5,4,'#57bb62')}
function masalar(R,B,i){const n=sira[i]*(i==ORTAK?G.sut*2:2);for(let s=0;s<n;s++){const p=yer({r:i,s});desk(R,B,p.x,p.y-70,A.some(a=>a.r==i&&a.seat==s))}}
function desk(R,B,cx,y,used){B(cx-19,y+36,38,12,'#b87643');R(cx-18,y+37,36,6,'#d99a5f');R(cx-17,y+48,3,8,INK);R(cx+14,y+48,3,8,INK);
 if(used){B(cx-11,y+18,22,16,'#2b2f36');R(cx-3,y+34,6,3,INK);R(cx-7,y+39,14,3,'#f6f3ea')}else{R(cx-12,y+33,10,4,'#fff');R(cx-12,y+35,10,1,'#8d99a6');B(cx+4,y+29,7,8,'#3f9b52')}}

/* ---- kare kare çizim ---- */
let sel=null,selRoom=null,T=0,hearts=0;
const P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
function screen(a){if(a.seat==null)return;const p=yer({r:a.r,s:a.seat}),x=p.x-9,y=p.y-50,s=cur(a).k,away=a.path.length||!ayni(a.at,{r:a.r,s:a.seat}),f=T*4|0;
 P(x,y,18,12,away?'#3b444d':s=='sor'?'#4a4038':s=='kos'||s=='arac'?'#14201b':s=='ara'?'#bfe6f5':'#20303f');if(away)return;
 if(s=='yaz')for(let n=0;n<5;n++){const q=(n+(f/6|0)+a.i)%7,l=[9,12,6,10,4,11,7][q];P(x+1+(q%3),y+1+n*2,n==4?Math.min(l,f%6*2+1):l,1,['#d7f04a','#7fd6ea','#ff9f8f','#f6f3ea'][q%4])}
 if(s=='kos'||s=='arac'){P(x+2,y+2,6,1,'#7be08a');P(x+2,y+4,10,1,'#7be08a');P(x+2,y+8,14,2,'#2f4a3c');P(x+2,y+8,f%15,2,'#d7f04a')}
 if(s=='ara'){P(x+2,y+1,14,2,'#fff');for(let n=0;n<3;n++)P(x+2,y+4+n*3,n%2?9:12,1,'#4a6a86');P(x+3+f%11,y+5,3,3,INK);P(x+4+f%11,y+6,1,1,'#fff')}
 if(s=='oku'){P(x+3,y+1,12,11,'#f6f3ea');for(let n=0;n<4;n++)P(x+5,y+3+n*2,n%2?6:8,1,'#8d99a6')}
 if(s=='dusun'||s=='ajan')for(let n=0;n<3;n++)P(x+4+n*4,y+5,2,2,(f>>1)%4>n?'#f6f3ea':'#4a6a86');
 if(s=='sor')P(x+2,y+2,(T*2|0)%2?3:0,1,'#ff7a66')}
function draw(){ctx.drawImage(bg,0,0);
 for(const a of A)screen(a);
 for(const{led}of ROOMS)if(led)for(let n=0;n<4;n++)for(let m=0;m<3;m++)P(led[0]+4+m*3,led[1]-5+n*7,1,1,Math.sin(T*(3+m)+n*2.3+m)>0?'#d7f04a':'#ff7a66');
 const c5=ROOMS[CAY];for(let n=0;n<3;n++){const q=(T*5+n*4)%12;P(c5.x+42+(Math.sin(q+n)>0?1:0),c5.y+14-q*.8,1,2,'#ffffffaa')}
 cat(...c5.cat);
 // karanlık odalar
 ROOMS.forEach((r,i)=>{if(i<CAY&&!A.some(a=>a.at.r==i&&!a.path.length))P(r.x,r.y,G.w,r.h,'#141d3a80')});
 for(const a of[...A].sort((p,q)=>p.y-q.y)){const k=cur(a).k,x=Math.round(a.x),y=Math.round(a.y),f=T*5+a.i|0;
  let im,sit=0;
  if(a.path.length){const up=a.path[0][1]<a.y-1;im=sprite(a,up?'b':'f',still.matches?0:1+(T*7|0)%2,'');P(x-6,y-1,12,2,'#1c1b1840')}
  else if(a.at.r==CAY){sit=a.rest==0||a.rest==2;im=sprite(a,'f',sit?'sit':0,(f/8|0)%4?'tea':'')}
  else{sit=1;const fr=k=='sor'||k=='oku';if(fr){P(x-8,y-14,16,12,INK);P(x-7,y-13,14,10,'#4b5563')}
   im=sprite(a,fr?'f':'b','sit',k=='sor'?((T*3|0)%2?'up':'up2'):k=='oku'?((f/9|0)%2?'paper':'paper2'):k=='dusun'||k=='ajan'?'':f%2?'type':'type2')}
  ctx.drawImage(im,x-10,y-(sit?24:25));
  if(sit&&k!='bitti'){if(k!='sor'&&k!='oku'){P(x-7,y-12,14,8,INK);P(x-6,y-11,12,6,'#4b5563')}P(x-1,y-3,2,3,INK);P(x-5,y,10,1,INK)}
  if(k=='sor'&&!a.path.length){const b=Math.sin(T*4)>0?1:0;P(x-6,y-39-b,11,11,INK);P(x-5,y-38-b,9,9,'#ff7a66');P(x-2,y-28-b,3,2,INK);P(x-1,y-37-b,1,4,'#fff');P(x-1,y-32-b,1,2,'#fff')}
  else if(sel==a){const b=Math.sin(T*4)>0?1:0;P(x-5,y-32-b,9,3,INK);P(x-4,y-31-b,7,1,'#d7f04a');P(x-3,y-29-b,5,2,INK);P(x-2,y-29-b,3,1,'#d7f04a');P(x-1,y-27-b,1,1,INK)}}}
function cat(x,y){const b=Math.sin(T*1.5)>0?1:0,o='#ee9440',d='#c96f24';
 P(x+2,y-1-b,17,10+b,INK);P(x+3,y-b,15,8+b,o);P(x+7,y-b,2,3,d);P(x+11,y-b,2,3,d);
 P(x,y+1,9,8,INK);P(x+1,y-1,2,3,INK);P(x+6,y-1,2,3,INK);P(x+1,y+2,7,6,o);P(x+2,y+5,2,1,INK);P(x+5,y+5,2,1,INK);
 P(x+10,y+6,10,3,INK);P(x+10,y+7,Math.sin(T*2)>.4?9:8,1,d);
 if(hearts>0){for(const n of[0,1]){const hx=x+4+n*8,hy=y-6-n*3-(2-hearts)*5;P(hx,hy,2,2,'#e8543f');P(hx+3,hy,2,2,'#e8543f');P(hx,hy+1,5,2,'#e8543f');P(hx+1,hy+3,3,1,'#e8543f');P(hx+2,hy+4,1,1,'#e8543f')}}
 else if(!still.matches){const q=T%3;P(x+10+q*2,y-5-q*3,3,1,INK);P(x+11+q*2,y-4-q*3,1,1,INK);P(x+10+q*2,y-3-q*3,3,1,INK)}}

/* ---- düğmeler ---- */
const stage=$('stage'),mk=(c,f)=>{const b=document.createElement('button');b.className=c;b.onclick=f;stage.append(b);return b};
function tabela(){ROOMS.forEach((r,i)=>{r.b=mk('sign',()=>pick(null,i));r.b.title=t(r.n)})}
const catB=mk('cat',()=>{hearts=2});
function place(){for(const r of ROOMS){r.b.style.transform=`translate(${(r.x+3)*K}px,${(r.y+2)*K}px)`;r.b.style.maxWidth=(G.w-6)*K+'px'}
 const c=ROOMS[CAY].cat;catB.style.cssText=`width:44px;height:44px;transform:translate(${(c[0]+11)*K-22}px,${(c[1]+4)*K-22}px)`;
 ROOMS[ORTAK].b.hidden=!G.HH}
// Odanın herhangi bir yerine basmak da tabelasına basmak gibidir.
const odaAt=e=>{const q=cv.getBoundingClientRect(),x=(e.clientX-q.left)/K,y=(e.clientY-q.top)/K;return ROOMS.findIndex((r,i)=>i<=CAY&&x>=r.x&&x<r.x+G.w&&y>=r.y&&y<r.y+r.h)};
cv.onclick=e=>{const i=odaAt(e);if(i>=0)pick(null,i)};cv.onmousemove=e=>cv.style.cursor=odaAt(e)<0?'':'pointer';
// Uygulama odası İşler'deki sayfasını açar; çay ocağı ile ortak masa yandaki kutuda kalır.
function pick(a,room=null){if(room!=null&&room<CAY){parent.location.hash=ROOMS[room].id;return}sel=a;selRoom=room;panel();list();
 if(a&&innerWidth<960){const y=a.b.getBoundingClientRect();if(y.bottom>innerHeight*.44)scrollBy({top:y.bottom-innerHeight*.36,behavior:still.matches?'auto':'smooth'})}}

/* ---- yazılar ---- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const dur=s=>{s=Math.max(0,s|0);const h=s/3600|0,m=s/60%60|0,e=L=='tr'?[' sa ',' dk ',' sn']:[' h ',' min ',' s'];return((h?h+e[0]:'')+(m?m+e[1]:'')+(h?'':s%60+e[2])).trim()};
const ago=s=>{const m=s/60|0,h=m/60|0;return m<1?t(['az önce','just now']):L=='tr'?(h?h+' sa':m+' dk')+' önce':(h?h+' h':m+' min')+' ago'};
// Yalnız değişen yazılar yeniden basılır; klavyeyle seçili düğme yerinde kalır.
function bas(p,html){if(p._h==html)return false;const f=p.contains(document.activeElement)?document.activeElement:null,s=f&&(f.id?'#'+f.id:`[data-a="${f.dataset.a}"]`);p._h=html;p.innerHTML=html;if(s)p.querySelector(s)?.focus({preventScroll:true});return true}
const bul=id=>A.find(a=>a.id==id);
function panel(){const p=$('panel');p.className=sel||selRoom!=null?'':'none';$('main').classList.toggle('open',!p.className);
 const shut=`<button id="shut" aria-label="${t(['Kapat','Close'])}">×</button>`;
 if(sel){const a=sel,k=cur(a).k,u=a.ust&&bul(a.ust);
  if(bas(p,shut+`<div class="top"><canvas></canvas><div><h2>${esc(a.n)}</h2><p>${esc(t(ROOMS[a.r].n))}</p></div></div>
  <div><span class="y-durum ${DR(k)}">${t(KIND[k])}</span></div><p class="now">${esc(t(is(a)))}</p>
  <p class="fine"><span id="el"></span></p>
  ${a.ust?`<p class="fine">${u?esc(t([u.n+' için çalışan yardımcı','Helper working for '+u.n])):t(['Yardımcı','Helper'])}</p>`:''}
  ${k=='sor'?`<p class="fine">${t(['Cevabı Claude’da verirsin, burada el kendiliğinden iner.','Answer in Claude and the hand goes down by itself.'])}</p>`:''}
  <p class="fine">${t(['Klasör: ','Folder: '])}${esc(a.proje)}</p>
  ${a.son.length?`<div><h3>${t(['Son adımları','Recent steps'])}</h3><ul id="log">${a.son.slice(0,5).map((l,i)=>`<li><span>${esc(t(eski(l)))}</span><time data-i="${i}"></time></li>`).join('')}</ul></div>`:''}`))face(p.querySelector('canvas'),a)}
 else if(selRoom!=null){const r=ROOMS[selRoom],who=A.filter(a=>!a.git&&(selRoom==CAY?cur(a).k=='bitti':a.r==selRoom&&cur(a).k!='bitti'));
  bas(p,shut+`<div class="top"><h2>${esc(t(r.n))}</h2></div><p>${selRoom==CAY?t(['İşini bitiren burada dinlenir, yeni iş gelince masasına döner.','Whoever finishes rests here and goes back when new work arrives.']):!who.length?t(['Şu an kimse çalışmıyor, ışıklar kapalı.','Nobody is working right now, so the lights are off.']):selRoom==ORTAK?t(['Listedeki uygulamalara ait olmayan işler burada yapılır.','Work that belongs to none of the listed apps happens here.']):t(['Bu projede çalışanlar:','Working on this project:'])}</p><ul id="room">${who.map(a=>`<li><button class="big" data-a="${esc(a.id)}">${esc(a.n)}</button><span>${esc(t(is(a)))}</span></li>`).join('')}</ul>`);
  p.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>pick(bul(b.dataset.a)))}
 else bas(p,A.length?`<h2>${t(['Bir çalışana bas','Click a worker'])}</h2><p>${t(['Ne yaptığı burada görünür. Odaya basınca uygulamanın sayfası açılır.','You will see what they are doing here. Click a room to open that app.'])}</p>`:`<h2>${t(['Ofis boş','The office is empty'])}</h2><p>${t(['Claude Code açınca ilk çalışan kapıdan girer.','Open Claude Code and the first worker walks in.'])}</p>`);
 if($('shut'))$('shut').onclick=()=>pick(null);tick()}
function tick(){const n=Date.now();if(sel){if($('el'))$('el').textContent=t({sor:['Bekleme süresi: ','Waiting for: '],bitti:['Molada: ','On a break for: ']}[sel.tur]||['Bu adımda: ','On this step: '])+dur((n-sel.bas)/1e3);
 document.querySelectorAll('#log time').forEach(e=>{const l=sel.son[e.dataset.i];if(l)e.textContent=ago((n-l.bas)/1e3)})}}
function list(){const G=A.filter(a=>!a.git);
 if(bas($('staff'),G.map(a=>`<li><button data-a="${esc(a.id)}" aria-pressed="${sel==a}"><canvas></canvas><span><b>${esc(a.n)}</b><small>${esc(t(ROOMS[a.tur=='bitti'?CAY:a.r].n))}, ${t(KIND[cur(a).k]).toLocaleLowerCase(L)}</small></span><i class="y-dn ${DR(cur(a).k)}" aria-hidden="true"></i></button></li>`).join('')))
 $('staff').querySelectorAll('button').forEach(b=>{const a=bul(b.dataset.a);face(b.firstChild,a);b.onclick=()=>pick(a)});
 ROOMS.forEach((r,i)=>{r.b.textContent=t(r.n);r.b.setAttribute('aria-pressed',selRoom==i)});catB.setAttribute('aria-label',t(['Kediyi sev','Pet the cat']));
 A.forEach(a=>{a.b.setAttribute('aria-pressed',sel==a);a.b.setAttribute('aria-label',a.n+', '+t(KIND[cur(a).k]))});
 const w=G.filter(a=>cur(a).k=='sor').length,b=G.filter(a=>cur(a).k=='bitti').length,c=G.length-w-b;
 const s=kopuk?t(['Bilgi gelmiyor. Programı kapatıp yeniden aç.','No information is coming in. Close the program and open it again.']):ilk?'':!G.length?t(['Şu an açık Claude Code yok','No Claude Code is open right now']):t([`${c} çalışıyor, ${w?w+' seni bekliyor, ':''}${b} molada`,`${c} working, ${w?w+' waiting for you, ':''}${b} on a break`]);
 if($('sum').textContent!=s)$('sum').textContent=s}
function texts(){document.documentElement.lang=L;document.title=t(['Ofis','Office']);
 $('foot').textContent=t(['Bilgi yalnız bilgisayarında kalır. Mesajların, dosyalarının içi ve komutların buraya gelmez.','The information stays on your computer. Your messages, file contents and commands never come here.']);
 list();panel()}

/* ---- akış: gerçek oturumlar ---- */
function guncelle(D){
 const gelen=new Set(D.map(k=>k.id));
 for(const a of A)if(!gelen.has(a.id))a.git=true;
 for(const k of D){let a=bul(k.id);
  if(!a){a=yeni(k.id);const p=yer(KAPI);a.x=p.x;a.y=p.y;A.push(a);a.b=mk('who',()=>pick(a));const s=document.createElement('span');s.textContent=a.n;a.b.append(s)}
  const r=ROOMS.findIndex(x=>x.id==k.oda),yeniOda=r<0||r==CAY?ORTAK:r;if(!KIND[k.tur])k.tur='arac';
  if(a.r!=yeniOda||k.tur=='bitti')a.seat=null;
  Object.assign(a,k,{r:yeniOda,git:false});
  if(k.tur!='bitti'){a.rest=null;a.seat??=bos(A.filter(b=>b!=a&&b.r==a.r).map(b=>b.seat))}
  else a.rest??=bos(A.filter(b=>b!=a).map(b=>b.rest))}
 const once=sira.join();siraBul();if(ilk)A.forEach(a=>a.at=hedef(a));
 if(ilk||sira.join()!=once)layout();else if(imza()!=izgara)paintBg();izgara=imza();
 if(ilk&&innerWidth>=960)sel=A.find(a=>a.tur=='sor')||A.find(a=>a.tur!='bitti')||null;
 ilk=false;A.forEach(go);temizle();list();panel()}
function temizle(){const G=A.filter(a=>a.git&&!a.path.length&&a.at.r<0);if(!G.length)return;for(const a of G){a.b.remove();if(sel==a)sel=null}A=A.filter(a=>!G.includes(a));list();panel()}
// Liste değişince (yeni iş, çıkarılan iş) odalar yeniden kurulur, herkes yerine oturur. Yalnız son iş değiştiyse ofis yerinden oynamaz.
const imzaOda=D=>JSON.stringify(D.map(o=>[o.id,o.ad]));let odaAn=0,odaIz='';
function odaGuncelle(D){odaAn=Date.now();const iz=imzaOda(D);
 if(iz==odaIz)return;
 odaIz=iz;const eskiSec=selRoom==null?null:ROOMS[selRoom].id;ROOMS.forEach(r=>r.b?.remove());odaKur(D);tabela();sira=[];
 selRoom=eskiSec==null?null:ROOMS.findIndex(r=>r.id==eskiSec);if(selRoom<0)selRoom=null;
 for(const a of A){const r=ROOMS.findIndex(x=>x.id==a.oda);a.r=r<0?ORTAK:r;a.seat=a.rest=null;a.path=[]}
 for(const a of A)if(a.tur=='bitti')a.rest=bos(A.map(b=>b.rest));else a.seat=bos(A.filter(b=>b!=a&&b.r==a.r).map(b=>b.seat));
 for(const a of A)a.at=hedef(a);layout();izgara=imza()}
// Hub başka sayfadayken ofis arkada bekler: ne sorar ne çizer, dönünce kaldığı yerden sürer.
const gizli=()=>document.hidden||!!frameElement?.dataset.gizli;
async function sor(){
 if(!gizli()||ilk){let D=null;try{if(Date.now()-odaAn>1e4){const c=await fetch('api/odalar',{signal:AbortSignal.timeout(2e4)});if(c.ok)odaGuncelle(await c.json())}
  const c=await fetch('api/ofis',{signal:AbortSignal.timeout(5000)});if(c.ok)D=await c.json()}catch{}
  kopuk=!Array.isArray(D);if(kopuk)list();else guncelle(D)}
 setTimeout(sor,1500)}
let last=performance.now(),sec=0,saat=new Date().getHours();
function step(dt){T+=still.matches?0:dt;hearts=Math.max(0,hearts-dt);
 for(const a of A){if(!a.path.length)continue;
  let m=34*dt;while(a.path.length&&m>0){const[x,y]=a.path[0],d=Math.hypot(x-a.x,y-a.y);if(d<=m){a.x=x;a.y=y;m-=d;a.path.shift()}else{a.x+=(x-a.x)/d*m;a.y+=(y-a.y)/d*m;m=0}}
  if(!a.path.length){a.at=a.to;go(a)}}
 temizle();if((sec+=dt)>=1){sec%=1;tick();const s=new Date().getHours();if(s!=saat){saat=s;paintBg()}}}
function loop(n){if(gizli()){last=n;requestAnimationFrame(loop);return}step(Math.min(.1,(n-last)/1e3));last=n;draw();
 const w=Math.max(40,20*K),h=Math.max(44,28*K);for(const a of A)a.b.style.width=w+'px',a.b.style.height=h+'px',a.b.style.transform=`translate(${a.x*K-w/2}px,${(a.y-11)*K-h/2}px)`;
 requestAnimationFrame(loop)}
// Telefonda adres çubuğu boyu oynatır, orada yalnız en değişince yeniden kurulur.
let lw=innerWidth,lh=innerHeight;addEventListener('resize',()=>{if(innerWidth!=lw||innerWidth>560&&innerHeight!=lh){lw=innerWidth;lh=innerHeight;layout()}});
tabela();layout();texts();requestAnimationFrame(loop);sor();
}
