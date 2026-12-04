(function(){
var $=function(s){return document.querySelector(s)},W=1011,H=638,AW=2480,AH=3508,R=W/H,SC=300/72,GX=47,TOP=41;
var T=[
['multi','5 in 1 Card','a','Batch Print','Add up to 5 cards of any type and print them together on one A4 sheet.',''],
['aadhaar','Aadhaar Card','n','Popular','e-Aadhaar and Masked Aadhaar PDF to CR80 card size.','Password: first 4 CAPITAL letters of the name + birth year, e.g. ABCD1998'],
['pan','PAN Card','n','NSDL / UTI','e-PAN PDF with front and back sides.','Password: date of birth as DDMMYYYY'],
['voter','Voter ID (e-EPIC)','n','ECI','Election Commission e-EPIC PDF to card size.',''],
['dl','Driving Licence','n','Sarathi','Parivahan Driving Licence PDF or scan.',''],
['apaar','APAAR (ABC ID)','n','New','Academic Bank of Credits ID card for PVC printing.',''],
['ayushman','Ayushman Card','h','PM-JAY','PMJAY golden card PDF to dual-sided layout.',''],
['abha','ABHA Health Card','h','ABDM','ABHA health account card for PVC printing.',''],
['sehat','10 Lakh Health Card','h','State Scheme','State government health card PDF.',''],
['udid','UDID Disability Card','h','Divyangjan','Swavlamban card for persons with disabilities.',''],
['eshram','e-Shram Card','l','NDUW','Unorganised workers card to standard layout.',''],
['uan','UAN Card','l','UAN','EPFO Universal Account Number card.',''],
['labour','Labour / BOCW Card','l','BOCW / Laal Kapi','Labour welfare board card, wallet size.',''],
['kisan','Kisan Card (KC)','l','KC','Kisan and PM-Kisan card documents.',''],
['smart','Smart Cropper','a','Any PDF','Any ID PDF or scan: auto-crop or drag your own box.',''],
['photo','Passport Photo Studio','p','30 / 42 Photos','Many people, copy counters, smart crop, A4 sheet.','']
],CATS=[['a','All Tools'],['n','National ID'],['h','Health & Welfare'],['l','Labour & Employment'],['p','Photo Studio']];
var tool,pairs=[],cur=-1,drag=null,PH=[],cap=30,PS={30:[413,531,5,6],42:[378,472,6,7]};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function dl(c,n){c.toBlob(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)})}
function pr(c){var u=c.toDataURL('image/png'),w=window.open('');if(!w){alert('Allow pop-ups to print');return}w.document.write('<title>Print</title><style>@page{size:A4;margin:0}body{margin:0}img{width:210mm;height:297mm;display:block}</style><img src="'+u+'" onload="setTimeout(function(){print()},200)">');w.document.close()}
// ---- tool grid ----
var cat='a';
$('#cats').innerHTML=CATS.map(function(c){return'<button type="button" data-c="'+c[0]+'">'+c[1]+'</button>'}).join('');
function grid(){[].forEach.call($('#cats').children,function(b){b.className=b.dataset.c==cat?'on':''});
$('#tg').innerHTML=T.filter(function(t){return cat=='a'||t[2]==cat}).map(function(t){return'<a class="tc'+(t[0]==tool?' on':'')+'" href="#'+t[0]+'"><span class="bd">'+t[3]+'</span><h3>'+t[1]+'</h3><p>'+t[4]+'</p><b>'+(t[0]=='photo'?'35 \u00d7 45 mm \u2022 A4 grid':'85.6 \u00d7 54 mm \u2022 CR80')+'</b></a>'}).join('')}
$('#cats').onclick=function(e){if(e.target.dataset.c){cat=e.target.dataset.c;grid()}};
function route(){var id=location.hash.slice(1),t=T.filter(function(x){return x[0]==id})[0];tool=t?id:null;grid();$('#ws').hidden=!t;if(!t)return;
$('#wt').textContent=t[1];$('#wh').innerHTML=esc(t[4])+(t[5]?'<br><b>'+esc(t[5])+'</b>':'');$('#cw').hidden=id=='photo';$('#pw').hidden=id!='photo';
$('#wt').scrollIntoView({behavior:'smooth',block:'start'})}
window.onhashchange=route;
// ---- password modal ----
function ask(m){return new Promise(function(r){var f=$('#pm');$('#pmm').textContent=m;$('#pmi').value='';f.hidden=false;$('#pmi').focus();f.onsubmit=function(e){e.preventDefault();f.hidden=true;r($('#pmi').value)};$('#pmc').onclick=function(){f.hidden=true;r(null)}})}
// ---- load file -> page canvases ----
async function load(f){var pages=[];
if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name)){var buf=new Uint8Array(await f.arrayBuffer()),pw,pdf,t=T.filter(function(x){return x[0]==tool})[0];
for(;;){try{pdf=await pdfjsLib.getDocument({data:buf.slice(),password:pw}).promise;break}catch(e){if(e.name!=='PasswordException')throw e;pw=await ask((pw!==undefined?'Wrong password. ':'This PDF is password protected. ')+(t&&t[5]?t[5]:'Enter the PDF password.'));if(pw===null)return null}}
for(var i=1;i<=pdf.numPages&&i<=4;i++){var pg=await pdf.getPage(i),vp=pg.getViewport({scale:SC}),c=mk(vp.width,vp.height);await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;pages.push(c)}}
else{pages.push(await new Promise(function(ok,no){var im=new Image();im.onload=function(){var k=Math.min(1,3600/Math.max(im.width,im.height)),c=mk(im.width*k,im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c)};im.onerror=no;im.src=URL.createObjectURL(f)}))}
return pages}
// ---- auto detect card rectangles ----
function dil(m,w,h,r){var o=new Uint8Array(w*h),p=new Uint8Array(w*h),x,y,k,a;for(y=0;y<h;y++)for(x=0;x<w;x++)if(m[y*w+x])for(k=-r;k<=r;k++){a=x+k;if(a>=0&&a<w)o[y*w+a]=1}
for(y=0;y<h;y++)for(x=0;x<w;x++)if(o[y*w+x])for(k=-r;k<=r;k++){a=y+k;if(a>=0&&a<h)p[a*w+x]=1}return p}
function detect(c,pi){var s=5,r=3,w=c.width/s|0,h=c.height/s|0,t=mk(w,h),x=t.getContext('2d'),i,out=[];x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(c,0,0,w,h);
var d=x.getImageData(0,0,w,h).data,m=new Uint8Array(w*h);for(i=0;i<w*h;i++)m[i]=(d[i*4]+d[i*4+1]+d[i*4+2])<690?1:0;m=dil(m,w,h,r);
var seen=new Uint8Array(w*h),st,q,qx,qy,n,x0,y0,x1,y1;
for(i=0;i<w*h;i++){if(!m[i]||seen[i])continue;x0=w;y0=h;x1=0;y1=0;st=[i];seen[i]=1;
while(st.length){q=st.pop();qx=q%w;qy=q/w|0;if(qx<x0)x0=qx;if(qx>x1)x1=qx;if(qy<y0)y0=qy;if(qy>y1)y1=qy;
[qx>0?q-1:-1,qx<w-1?q+1:-1,qy>0?q-w:-1,qy<h-1?q+w:-1].forEach(function(n){if(n>=0&&m[n]&&!seen[n]){seen[n]=1;st.push(n)}})}
x0+=r;y0+=r;x1-=r;y1-=r;var bw=x1-x0+1,bh=y1-y0+1;if(bw<w*.3||bh<h*.07||(bw>w*.97&&bh>h*.97))continue;var a=bw/bh,B={p:pi,x:x0*s,y:y0*s,w:bw*s,h:bh*s};
if(a>=1.35&&a<=1.85)out.push(B);
else if(a>=2.8&&a<=3.5){var hw=B.w/2;out.push({p:pi,x:B.x,y:B.y,w:hw,h:B.h},{p:pi,x:B.x+hw,y:B.y,w:hw,h:B.h})}
else if(a>=.74&&a<=.92){var hh=B.h/2;out.push({p:pi,x:B.x,y:B.y,w:B.w,h:hh},{p:pi,x:B.x,y:B.y+hh,w:B.w,h:hh})}}
out.sort(function(a,b){return Math.abs(a.y-b.y)>a.h*.5?a.y-b.y:a.x-b.x});return out}
function auto(p){var all=[];p.doc.forEach(function(c,i){all=all.concat(detect(c,i))});p.f=all[0]||null;p.b=all[1]||null;p.pg=p.f?p.f.p:0;return all.length}
// ---- crop + sheet ----
function crop(p,r){var o=mk(W,H),x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);if(!r)return o;var k=tool=='smart'?Math.min(W/r.w,H/r.h):0,dw=k?r.w*k:W,dh=k?r.h*k:H;x.drawImage(p.doc[r.p],r.x,r.y,r.w,r.h,(W-dw)/2,(H-dh)/2,dw,dh);return o}
function used(){return pairs.reduce(function(s,p){return s+p.n},0)}
function rebuild(p){p.fc=crop(p,p.f);p.bc=crop(p,p.b)}
function sheet(){var c=$('#sh'),x=c.getContext('2d'),ox=(AW-2*W-GX)/2|0,rows=[];x.fillStyle='#fff';x.fillRect(0,0,AW,AH);
pairs.forEach(function(p){for(var k=0;k<p.n;k++)rows.push(p)});rows.slice(0,5).forEach(function(p,i){var y=TOP+i*(H+GX);[[p.fc,ox],[p.bc,ox+W+GX]].forEach(function(a){x.drawImage(a[0],a[1],y);x.lineWidth=2;x.strokeStyle='#000';x.strokeRect(a[1]+1,y+1,W-2,H-2)})});
$('#used').textContent='Rows used: '+used()+' / 5';var on=pairs.length>0;['#dsh','#dpr','#dfr','#dbk'].forEach(function(s){$(s).disabled=!on});c.style.opacity=on?1:.35}
function list(){$('#pl').innerHTML=pairs.map(function(p,i){return'<li'+(i==cur?' style="border-color:var(--o)"':'')+'><span>'+esc(p.name)+'</span><span class="acts"><select data-i="'+i+'" aria-label="Copies">'+[1,2,3,4,5].map(function(n){return'<option'+(n==p.n?' selected':'')+'>'+n+'</option>'}).join('')+'</select><button type="button" data-e="'+i+'" style="color:var(--b)">Edit</button><button type="button" data-r="'+i+'">Remove</button></span></li>'}).join('')}
function show(i){cur=i;list();pv()}
$('#pl').onchange=function(e){var i=+e.target.dataset.i,p=pairs[i],o=p.n;p.n=+e.target.value;if(used()>5){p.n=o;alert('One A4 sheet holds 5 rows only.')}list();sheet()};
$('#pl').onclick=function(e){var d=e.target.dataset;if(d.e!==undefined)show(+d.e);if(d.r!==undefined){pairs.splice(+d.r,1);cur=Math.min(cur,pairs.length-1);list();pv();sheet()}};
// ---- page preview with drag crop ----
function pv(){var c=$('#pv'),p=pairs[cur];$('#pvw').hidden=!p;if(!p)return;var s=p.doc[p.pg],k=Math.min(1,900/s.width);c.width=s.width*k;c.height=s.height*k;var x=c.getContext('2d');x.drawImage(s,0,0,c.width,c.height);
[['f','#0a35b8','Front'],['b','#ff7a0a','Back']].forEach(function(a){var r=p[a[0]];if(!r||r.p!=p.pg)return;x.lineWidth=4;x.strokeStyle=a[1];x.strokeRect(r.x*k,r.y*k,r.w*k,r.h*k);x.fillStyle=a[1];x.font='bold 18px sans-serif';x.fillText(a[2],r.x*k+6,r.y*k+22)});
$('#pgl').textContent='Page '+(p.pg+1)+' / '+p.doc.length;$('#pvn').textContent=p.name}
function pt(e){var c=$('#pv'),b=c.getBoundingClientRect(),p=pairs[cur],k=c.width/p.doc[p.pg].width;return[(e.clientX-b.left)*c.width/b.width/k,(e.clientY-b.top)*c.height/b.height/k]}
$('#pv').onpointerdown=function(e){if(cur<0||(e.pointerType==='touch'&&!this.classList.contains('draw')))return;drag={s:pt(e),m:document.querySelector('[name=md]:checked').value};this.setPointerCapture(e.pointerId)};
$('#pv').onpointermove=function(e){if(!drag)return;var p=pairs[cur],q=pt(e),s=drag.s,w=Math.abs(q[0]-s[0]),h=tool=='smart'?Math.abs(q[1]-s[1]):w/R;if(w<8)return;p[drag.m]={p:p.pg,x:Math.min(q[0],s[0]),y:tool=='smart'?Math.min(q[1],s[1]):(q[1]<s[1]?s[1]-h:s[1]),w:w,h:h};pv()};
$('#pv').onpointerup=function(){if(!drag)return;drag=null;var p=pairs[cur];rebuild(p);sheet()};
$('#pv').onpointercancel=function(){drag=null;pv()};
$('#dm').onclick=function(){var on=$('#pv').classList.toggle('draw');this.textContent=on?'Crop mode ON (tap to scroll again)':'Tap here to draw crop box'};
$('#pp').onclick=function(){var p=pairs[cur];if(p){p.pg=(p.pg+p.doc.length-1)%p.doc.length;pv()}};$('#pn').onclick=function(){var p=pairs[cur];if(p){p.pg=(p.pg+1)%p.doc.length;pv()}};
$('#rd').onclick=function(){var p=pairs[cur];if(!p)return;var n=auto(p);rebuild(p);pv();sheet();say(n)};
function say(n){$('#st').textContent=n>=2?'Front and back found automatically. Check the preview.':n==1?'Only 1 card found. Choose "Back" and drag on the page to set it.':'Card not found automatically. Choose Front or Back and drag on the page to crop.'}
async function add(files){for(var i=0;i<files.length;i++){var f=files[i];if(used()>=5){alert('One A4 sheet holds 5 rows. Remove a card first.');break}
$('#st').textContent='Reading '+f.name+' ...';try{var doc=await load(f);if(!doc)continue;var p={doc:doc,name:f.name,n:1,pg:0};var n=auto(p);rebuild(p);pairs.push(p);cur=pairs.length-1;list();pv();sheet();say(n)}catch(e){console.error(e);$('#st').textContent='Could not read '+f.name+'. Try another file.'}}}
$('#up').onchange=function(){add([].slice.call(this.files));this.value=''};
var dz=$('#dz');dz.ondragover=function(e){e.preventDefault()};dz.ondrop=function(e){e.preventDefault();add([].slice.call(e.dataTransfer.files))};
$('#dsh').onclick=function(){dl($('#sh'),'idprint-a4-sheet-300dpi.png')};$('#dpr').onclick=function(){pr($('#sh'))};
$('#dfr').onclick=function(){if(pairs[cur])dl(pairs[cur].fc,'front-300dpi.png')};$('#dbk').onclick=function(){if(pairs[cur])dl(pairs[cur].bc,'back-300dpi.png')};
// ---- passport photo studio ----
function psrc(p){var d=PS[cap],ar=d[0]/d[1],bw=Math.min(p.im.width,p.im.height*ar),bh=bw/ar,w=bw/p.z,h=bh/p.z;return[Math.min(p.im.width-w,Math.max(0,p.cx*p.im.width-w/2)),Math.min(p.im.height-h,Math.max(0,p.cy*p.im.height-h/2)),w,h]}
async function pauto(p){if(window.FaceDetector){try{var f=await new FaceDetector().detect(p.im);if(f[0]){var b=f[0].boundingBox,ar=PS[cap][0]/PS[cap][1],bh=Math.min(p.im.height,p.im.width/ar);p.cx=(b.x+b.width/2)/p.im.width;p.cy=(b.y+b.height*.62)/p.im.height;p.z=Math.max(1,Math.min(3,bh/(b.height*2.3)))}}catch(e){}}}
function pused(){return PH.reduce(function(s,p){return s+p.n},0)}
function thumb(p){var d=PS[cap],c=p.t;c.width=d[0]/4;c.height=d[1]/4;var s=psrc(p);c.getContext('2d').drawImage(p.im,s[0],s[1],s[2],s[3],0,0,c.width,c.height)}
function psheet(){var d=PS[cap],pw=d[0],ph=d[1],cols=d[2],rows=d[3],c=$('#ps'),x=c.getContext('2d'),gx=(AW-cols*pw)/(cols+1),gy=(AH-rows*ph)/(rows+1),i=0;x.fillStyle='#fff';x.fillRect(0,0,AW,AH);x.lineWidth=2;x.strokeStyle='#999';
PH.forEach(function(p){var s=psrc(p);for(var k=0;k<p.n;k++){var px=gx+(i%cols)*(pw+gx),py=gy+(i/cols|0)*(ph+gy);x.drawImage(p.im,s[0],s[1],s[2],s[3],px,py,pw,ph);x.strokeRect(px,py,pw,ph);i++}});
$('#pcount').textContent='Photos used: '+pused()+' / '+cap;$('#pbar').value=pused();$('#pbar').max=cap;['#pdl','#ppr'].forEach(function(s){$(s).disabled=!PH.length});c.style.opacity=PH.length?1:.35}
function plist(){var L=$('#phl');L.innerHTML='';PH.forEach(function(p,i){var li=document.createElement('li');li.className='ph1';p.t=document.createElement('canvas');li.appendChild(p.t);
var b=document.createElement('div');b.innerHTML='<label>Copies <span class="cp"><button type="button" data-d="-1">\u2212</button><b>'+p.n+'</b><button type="button" data-d="1">+</button></span></label><label>Zoom <input type="range" min="1" max="3" step=".05" value="'+p.z+'" data-k="z"></label><label>Up / Down <input type="range" min="0" max="1" step=".01" value="'+p.cy+'" data-k="cy"></label><label>Left / Right <input type="range" min="0" max="1" step=".01" value="'+p.cx+'" data-k="cx"></label><button type="button" data-x="1">Remove</button>';li.appendChild(b);
b.oninput=function(e){var k=e.target.dataset.k;if(k){p[k]=+e.target.value;thumb(p);psheet()}};
b.onclick=function(e){var d=e.target.dataset;if(d.d){var n=p.n+ +d.d;if(n<1||pused()-p.n+n>cap)return;p.n=n;b.querySelector('b').textContent=n;psheet()}if(d.x){PH.splice(i,1);plist()}};
L.appendChild(li);thumb(p)});psheet()}
$('#pup').onchange=function(){var fs=[].slice.call(this.files);this.value='';fs.forEach(function(f){var im=new Image();im.onload=async function(){var p={im:im,z:1,cx:.5,cy:.42,n:Math.max(0,Math.min(6,cap-pused()))};if(!p.n){alert('Sheet is full ('+cap+' photos).');return}await pauto(p);PH.push(p);plist()};im.src=URL.createObjectURL(f)})};
$('#pcap').onchange=function(){cap=+this.value;PH.forEach(function(p){p.n=Math.max(1,p.n)});while(pused()>cap&&PH.length){var l=PH[PH.length-1];if(l.n>1)l.n--;else PH.pop()}plist()};
$('#pdl').onclick=function(){dl($('#ps'),'passport-photos-a4-300dpi.png')};$('#ppr').onclick=function(){pr($('#ps'))};
// ---- preview shows only the used rows (download/print still use full A4) ----
function trim(){var c=$('#sh'),n=Math.max(1,Math.min(5,used()));c.style.aspectRatio=AW+'/'+(2*TOP+n*H+(n-1)*GX);c.style.objectFit='cover';c.style.objectPosition='top'}
function ptrim(){var d=PS[cap],g=(AH-d[3]*d[1])/(d[3]+1),r=Math.max(1,Math.ceil(pused()/d[2])),c=$('#ps');c.style.aspectRatio=AW+'/'+Math.min(AH,Math.round(g+r*(d[1]+g)));c.style.objectFit='cover';c.style.objectPosition='top'}
var _sheet=sheet,_psheet=psheet;sheet=function(){_sheet();trim()};psheet=function(){_psheet();ptrim()};
// ---- init ----
if(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js';
var cs=$('#sh');cs.width=AW;cs.height=AH;var ps=$('#ps');ps.width=AW;ps.height=AH;sheet();psheet();route();
})();
