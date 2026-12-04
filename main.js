(function(){
var PH='918726508969',$=function(s,r){return(r||document).querySelector(s)};
// live open/closed (IST, 8 AM - 10 PM)
function status(){var h=+new Date().toLocaleString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',hour12:false})%24,o=h>=8&&h<22;
document.querySelectorAll('.openstatus').forEach(function(e){e.className='openstatus pill '+(o?'open':'closed');e.textContent=o?'Open Now \u00b7 Closes 10 PM':'Closed \u00b7 Opens 8 AM'})}
status();setInterval(status,60000);
// menu
var b=$('#burger'),n=$('#nav');if(b)b.onclick=function(){var x=n.classList.toggle('open');b.setAttribute('aria-expanded',x)};
if(n)n.addEventListener('click',function(e){if(e.target.tagName==='A')n.classList.remove('open')});
function wa(t){return 'https://wa.me/'+PH+'?text='+encodeURIComponent(t)}
function esc(s){return s}
// enquiry
var enq=$('#enq');if(enq)enq.onsubmit=function(e){e.preventDefault();var f=new FormData(enq);
location.href=wa("Hello I'd Print, I have an enquiry.\nName: "+f.get('name')+"\nPhone: "+f.get('phone')+"\nService: "+f.get('service')+"\nQuestion: "+f.get('q'))};
// order
var ord=$('#ord');if(!ord)return;
var svc=$('#svc'),q=new URLSearchParams(location.search).get('service');if(q)svc.value=q;
var files=[],cam=$('#cam'),gal=$('#gal'),cm=$('#cm'),cv=$('#cv'),cx=cv.getContext('2d'),zm=$('#zm'),mx=$('#mx'),pre=$('#pre');
var P=[['Passport photo',3.5,4.5,413,531],['Signature',7,3,420,180],['Square',1,1,600,600],['Free (4:3)',4,3,800,600]];
var S,ratio,OW,OH,fw=320,fh,ox,oy,sc,cur=0,name='photo',drag=null;
P.forEach(function(p,i){var x=document.createElement('button');x.type='button';x.textContent=p[0];x.onclick=function(){setP(i)};pre.appendChild(x)});
function setP(i){cur=i;zm.dataset.k=1;[].forEach.call(pre.children,function(c,j){c.classList.toggle('on',j===i)});ratio=P[i][1]/P[i][2];OW=P[i][3];OH=P[i][4];fh=Math.round(fw/ratio);cv.width=fw;cv.height=fh;zm.value=1;fit();draw()}
function fit(){sc=Math.max(fw/S.width,fh/S.height);ox=(fw-S.width*sc*zm.value)/2;oy=(fh-S.height*sc*zm.value)/2}
function clamp(){var k=sc*zm.value,dw=S.width*k,dh=S.height*k;ox=Math.min(0,Math.max(fw-dw,ox));oy=Math.min(0,Math.max(fh-dh,oy))}
function draw(){clamp();var k=sc*zm.value;cx.fillStyle='#222';cx.fillRect(0,0,fw,fh);cx.drawImage(S,ox,oy,S.width*k,S.height*k)}
function open(file){name=(file.name||'photo').replace(/\.[^.]+$/,'');var im=new Image();im.onload=function(){var m=1600,r=Math.min(1,m/Math.max(im.width,im.height));S=document.createElement('canvas');S.width=im.width*r;S.height=im.height*r;S.getContext('2d').drawImage(im,0,0,S.width,S.height);URL.revokeObjectURL(im.src);cm.hidden=false;setP(0)};im.src=URL.createObjectURL(file)}
[cam,gal].forEach(function(i){i.onchange=function(){if(i.files[0])open(i.files[0]);i.value=''}});
zm.oninput=function(){var k0=sc*zm.dataset.k||1;var cxm=fw/2,cym=fh/2,old=(zm.dataset.k||1),nw=zm.value;ox=cxm-(cxm-ox)*nw/old;oy=cym-(cym-oy)*nw/old;zm.dataset.k=nw;draw()};
cv.onpointerdown=function(e){drag=[e.clientX,e.clientY,ox,oy];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=function(e){if(!drag)return;var r=fw/cv.getBoundingClientRect().width;ox=drag[2]+(e.clientX-drag[0])*r;oy=drag[3]+(e.clientY-drag[1])*r;draw()};
cv.onpointerup=function(){drag=null};
$('#rot').onclick=function(){var t=document.createElement('canvas');t.width=S.height;t.height=S.width;var c=t.getContext('2d');c.translate(t.width,0);c.rotate(Math.PI/2);c.drawImage(S,0,0);S=t;zm.value=1;zm.dataset.k=1;fit();draw()};
$('#no').onclick=function(){cm.hidden=true};
$('#ok').onclick=function(){clamp();var o=document.createElement('canvas');o.width=OW;o.height=OH;var k=sc*zm.value,r=OW/fw;o.getContext('2d').drawImage(S,ox*r,oy*r,S.width*k*r,S.height*k*r);
var lim=+mx.value*1024,qu=.92;(function t(){o.toBlob(function(bl){if(lim&&bl.size>lim&&qu>.2){qu-=.08;t();return}add(bl,P[cur][0])},'image/jpeg',qu)})()};
function add(bl,lab){cm.hidden=true;files.push({bl:bl,url:URL.createObjectURL(bl),n:lab.toLowerCase().replace(/\W+/g,'-')+'-'+(files.length+1)+'.jpg',lab:lab});render()}
function render(){var l=$('#flist');l.innerHTML='';files.forEach(function(f,i){var li=document.createElement('li');li.innerHTML='<img alt="" src="'+f.url+'"><span>'+f.lab+' ('+Math.round(f.bl.size/1024)+' KB)</span><button type="button">Remove</button>';li.lastChild.onclick=function(){files.splice(i,1);render()};l.appendChild(li)})}
ord.onsubmit=function(e){e.preventDefault();var f=new FormData(ord),d=new Date(),no='IDP-'+String(d.getFullYear()).slice(2)+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2)+'-'+Math.floor(1000+Math.random()*9000);
var s=svc.options[svc.selectedIndex].text;
var m="*New order - I'd Print*\nOrder no: "+no+"\nName: "+f.get('name')+"\nPhone: "+f.get('phone')+"\nService: "+s+"\nDetails: "+(f.get('details')||'-')+"\nDocuments: "+(files.length?files.length+' file(s), sending in this chat':'will send in this chat')+"\nDelivery: Same day or within 2 working days\nPayment: to be settled on WhatsApp";
var dn=$('#done');dn.hidden=false;dn.innerHTML='<h3>Order ready</h3><p class="no">'+no+'</p><p>Tap the button to send your order on WhatsApp. Then send your documents in the same chat. Payment is settled on WhatsApp, not on this website.</p><div class="btns"><a class="btn order" target="_blank" rel="noopener" href="'+wa(m)+'">Send on WhatsApp</a></div>';
if(files.length){var u=document.createElement('ul');u.className='flist';files.forEach(function(x){var li=document.createElement('li');li.innerHTML='<img alt="" src="'+x.url+'"><span>'+x.n+'</span><a download="'+x.n+'" href="'+x.url+'">Save</a>';u.appendChild(li)});dn.appendChild(document.createTextNode('Save your cropped files, then attach them in WhatsApp:'));dn.appendChild(u)}
dn.scrollIntoView({behavior:'smooth',block:'start'})};
})();
