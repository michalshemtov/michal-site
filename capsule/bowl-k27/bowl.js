/* מתנת הקפסולה: ציור הכלי, השבירה והזהב. הכול קורה בטלפון, שום דבר לא נשלח ולא נשמר. */
(function(){
'use strict';
var W=1000,H=900;
var COLORS={
  rose:{name:'ורוד עתיק',base:'#ebc8bf',deep:'#bb857b',light:'#f9ebe6',ink:'#a8665a',wash:'#f4e1df'},
  sage:{name:'מרווה',base:'#bfcfb4',deep:'#76926e',light:'#e6eedf',ink:'#506b4b',wash:'#e2ebda'},
  lilac:{name:'לילך',base:'#cfc2dd',deep:'#8d7aa7',light:'#ece5f3',ink:'#69557f',wash:'#e8e0ef'},
  peach:{name:'אפרסק',base:'#f4cbad',deep:'#ca8a62',light:'#fce8d8',ink:'#a9623c',wash:'#fae3d3'},
  terra:{name:'טרקוטה',base:'#e8bfa9',deep:'#b67f66',light:'#f7e4d9',ink:'#9a5c44',wash:'#f5e3d8'},
  sand:{name:'חול',base:'#e6d5bf',deep:'#ad8f69',light:'#f6ecdf',ink:'#856743',wash:'#f1e5d5'}
};
/* לכל כלי צורה משלו וגם מרקם משלו. n: השם, f: לשון נקבה. prof: רוחב הגוף מהשפה (0) ועד הבסיס (1). mz: איפה בגוף יושב הציור */
var SHAPES={
  /* ציור מוכן: src היא התמונה החתוכה, fly הם הפרפרים שבציור (מרכז ורדיוס, ביחס לתמונה), כדי שסדק לא ירוץ על השוליים שלהם. כשמגיע ציור לכלי נוסף, מחליפים את השורה שלו בשורה כזאת */
  pitcher:{n:'קנקן',color:'rose',src:'kankan.webp',fly:[[.578,.322,.058],[.186,.546,.064],[.584,.762,.064]]},
  jug:{color:'sage',n:'כד',tex:'hills',cx:470,cy:168,rx:138,ry:40,D:596,spout:1,mz:[.46,.86],mk:.86,prof:[[1,0],[.8,.09],[.8,.2],[1.3,.36],[1.8,.55],[1.82,.7],[1.4,.89],[.98,1]],
    parts:[{b:[[530,250],[800,110],[880,400],[655,535]],w:[46,36]}]},
  deep:{color:'peach',n:'קערה',f:1,tex:'drip',cx:500,cy:335,rx:395,ry:165,D:385,prof:[[1,0],[.985,.2],[.9,.48],[.7,.78],[.4,1]]},
  tray:{color:'lilac',n:'מגש',tex:'brush',flat:1,cx:500,cy:430,rx:400,ry:232,D:46,sup:5,parts:[{b:[[130,530],[10,540],[10,340],[130,350]],w:[36,36]},{b:[[870,530],[990,540],[990,340],[870,350]],w:[36,36]}]},
  cup:{color:'sand',n:'ספל',tex:'speck',cx:425,cy:262,rx:285,ry:100,D:480,mz:[.2,.6],mk:.9,prof:[[1,0],[1.01,.3],[1,.65],[.9,.89],[.7,1]],
    parts:[{b:[[680,345],[925,300],[935,640],[655,650]],w:[52,44]}]},
  vase:{color:'terra',n:'אגרטל',tex:'cloud',cx:500,cy:150,rx:128,ry:34,D:630,mz:[.5,.86],mk:.84,prof:[[1,0],[.62,.08],[.5,.24],[.72,.4],[1.45,.55],[1.88,.7],[1.72,.87],[1.02,1]]}
};
var MOTIFS={butterfly:'פרפרים',flowers:'פרחים',dots:'נקודות',plain:'בלי ציור'};
var FLY=null;function setButterfly(im){FLY=im}

/* אקראיות קבועה: אותן מילים, אותו כלי */
function hash(s){var a=0xdeadbeef,b=0x41c6ce57;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);return a>>>0}
function rng(s){var a=typeof s==='number'?s:hash(s);return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function noise2(seed){function h(x,y){var n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seed,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967295*2-1}
  return function(x,y){var xi=Math.floor(x),yi=Math.floor(y),u=x-xi,v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);
    var a=h(xi,yi),b=h(xi+1,yi),c=h(xi,yi+1),d=h(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}}
function rgba(hex,a){var n=parseInt(hex.slice(1),16);return'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function mk(w,h){var c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
function poly(ctx,p){ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.closePath()}
function inside(p,x,y){var r=false;for(var i=0,j=p.length-1;i<p.length;j=i++){var a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r}

/* ---------- גאומטריה ---------- */
var geos={};
/* ידית או פיה: רצועה לאורך עקומה, שהרוחב שלה משתנה */
function ribbon(p){var b=p.b,a=[],z=[],n=44;for(var i=0;i<=n;i++){var t=i/n,u=1-t,c=[u*u*u,3*u*u*t,3*u*t*t,t*t*t],e=[-3*u*u,3*u*u-6*u*t,6*u*t-3*t*t,3*t*t],x=0,y=0,dx=0,dy=0;b.forEach(function(q,k){x+=q[0]*c[k];y+=q[1]*c[k];dx+=q[0]*e[k];dy+=q[1]*e[k]});
    var l=Math.hypot(dx,dy)||1,w=(p.w[0]+(p.w[1]-p.w[0])*Math.pow(t,.8))/2;a.push([x-dy/l*w,y+dx/l*w]);z.unshift([x+dy/l*w,y-dx/l*w])}return a.concat(z)}
/* כלי מציור מוכן: קו המתאר נקרא מהשקיפות של התמונה עצמה */
function rasterGeo(shape){var s=SHAPES[shape],im=s.im,k=Math.min(920/im.width,690/im.height),w=im.width*k,h=im.height*k,x=500-w/2,y=Math.min(800-h,480-h/2+40),Q=4,mw=W/Q,mh=H/Q,m=mk(mw,mh),c=m.getContext('2d'),d,i,j,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,b0=1e9,b1=-1e9;
  c.drawImage(im,x/Q,y/Q,w/Q,h/Q);d=c.getImageData(0,0,mw,mh).data;
  function on(i,j){return i>=0&&j>=0&&i<mw&&j<mh&&d[(j*mw+i)*4+3]>110}
  for(j=0;j<mh;j++)for(i=0;i<mw;i++)if(on(i,j)){x0=Math.min(x0,i);x1=Math.max(x1,i);y0=Math.min(y0,j);y1=Math.max(y1,j)}
  for(j=y1-3;j<=y1;j++)for(i=x0;i<=x1;i++)if(on(i,j)){b0=Math.min(b0,i);b1=Math.max(b1,i)}
  s.cx=(b0+b1)/2*Q;return geos[shape]={s:s,at:[x,y,w,h],mx:(x1-x0)/2*Q,fx:(b1-b0)/2*Q,box:[x0*Q,y0*Q,(x1-x0)*Q,(y1-y0)*Q],by:y1*Q-44,has:function(x,y){return on(Math.floor(x/Q),Math.floor(y/Q))}}}
function geometry(shape){
  if(geos[shape])return geos[shape];if(SHAPES[shape].im)return rasterGeo(shape);
  var s=SHAPES[shape],nz=noise2(hash('hand'+shape)),P=s.prof||[[1,0],[1,1]],seg=Math.PI*2/(s.sides||1);
  function lip(t,f){if(!s.spout)return 0;var u=Math.abs(((t%6.2832)+6.2832)%6.2832-Math.PI);return Math.exp(-Math.pow(u/.5,2))*Math.max(0,1-(f||0)/.13)}
  function R(t,f){var k=1;if(s.lobes)k=1+s.amp*(1-(f||0)*.75)*Math.cos(s.lobes*t);
    if(s.sides){var u=((t%seg)+seg)%seg-seg/2;k=1+(Math.cos(seg/2)/Math.cos(u)-1)*(1-(f||0)*.25)}
    if(s.sup)k=Math.pow(Math.pow(Math.abs(Math.cos(t)),s.sup)+Math.pow(Math.abs(Math.sin(t)),s.sup),-1/s.sup);
    return k+.36*lip(t,f)+.006*nz(Math.cos(t)*2+5,Math.sin(t)*2+5)}
  function wd(f){f=Math.max(0,Math.min(1,f));for(var i=0;i<P.length-2&&f>P[i+1][1];)i++;var p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],h=p2[1]-p1[1],t=(f-p1[1])/h;
    var m1=(p2[0]-p0[0])/((p2[1]-p0[1])||1)*h,m2=(p3[0]-p1[0])/((p3[1]-p1[1])||1)*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p1[0]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[0]+(t3-t2)*m2}
  var pt=function(t,k,dy){var r=R(t);return[s.cx+(s.rx-(k||0))*r*Math.cos(t),s.cy+(s.ry-(k||0)*.8)*r*Math.sin(t)+(dy||0)-20*lip(t)]};
  var ring=s.flat?function(f,t){return pt(t,s.D*.45*f,s.D*f)}:function(f,t){var w=wd(f),r=R(t,f);return[s.cx+s.rx*w*r*Math.cos(t),s.cy+s.D*f+s.ry*w*(1-.45*f)*r*Math.sin(t)-20*lip(t,f)]};
  var by=s.flat?s.cy+s.ry+s.D-62:s.cy+s.D,fx=s.flat?s.rx:s.rx*wd(1),mx=0,i,N=160,outer=[],inner=[],right=[],left=[],foot=[],top=[],low=[];
  for(i=0;i<N;i++){outer.push(pt(i/N*Math.PI*2));inner.push(pt(i/N*Math.PI*2,17,3))}
  for(i=0;i<=50;i++){var a=ring(i/50,0),b=ring(i/50,Math.PI);right.push(a);left.unshift(b);mx=Math.max(mx,a[0]-s.cx)}
  for(i=0;i<=(s.flat?60:24);i++){var t=i/(s.flat?60:24)*Math.PI;foot.push(s.flat?ring(1,t):[s.cx+(fx-6)*Math.cos(t),by+26+fx*.2*Math.sin(t)])}
  for(i=1;i<80;i++){top.push(pt(Math.PI+i/80*Math.PI));low.unshift(pt(i/80*Math.PI))}
  var sil=right.concat(foot,left,top),parts=(s.parts||[]).map(ribbon),lid=null;
  if(s.lid){lid=[];for(i=0;i<=40;i++){t=i/40*Math.PI;lid.push([s.cx+(s.rx-6)*Math.cos(t),s.cy+2+(s.ry-4)*Math.sin(t)])}
    for(i=0;i<=16;i++){t=i/16*Math.PI/2;lid.push([s.cx-(s.rx-6)*Math.cos(t)-20*Math.sin(t),s.cy+2-78*Math.sin(t)])}
    for(i=0;i<=24;i++){t=2.2+i/24*(Math.PI*2-1.26);lid.push([s.cx+37*Math.cos(t),s.cy-108+33*Math.sin(t)])}
    for(i=16;i>=0;i--){t=i/16*Math.PI/2;lid.push([s.cx+(s.rx-6)*Math.cos(t)+20*Math.sin(t),s.cy+2-78*Math.sin(t)])}}
  var all=[sil].concat(parts,lid?[lid]:[]),x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;sil.concat(lid||[]).forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
  return geos[shape]={s:s,mx:mx,fx:fx,outer:outer,inner:inner,body:right.concat(foot,left,low),sil:sil,parts:parts,lid:lid,box:[x0,y0,x1-x0,y1-y0],by:by,pt:pt,ring:ring,wd:wd,
    has:function(x,y){for(var i=0;i<all.length;i++)if(inside(all[i],x,y))return true;return false}};
}

/* ---------- צבעי מים ---------- */
var grain;
function getGrain(){if(grain)return grain;grain=mk(220,220);var c=grain.getContext('2d'),d=c.createImageData(220,220),r=rng(77),n=noise2(5);
  for(var i=0;i<d.data.length;i+=4){var x=(i/4)%220,y=(i/4)/220|0,v=r()*.6+(n(x/5,y/5)+1)*.25;d.data[i]=90;d.data[i+1]=62;d.data[i+2]=48;d.data[i+3]=v>.62?(v-.62)*92:0}
  c.putImageData(d,0,0);return grain}
function deform(p,r,k,n){for(var q=0;q<n;q++){var o=[];for(var i=0;i<p.length;i++){var a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),g=(r()+r()+r()-1.5)*k*l,t=.35+r()*.3,an=r()*6.28;
      o.push(a,[a[0]+(b[0]-a[0])*t+Math.cos(an)*g,a[1]+(b[1]-a[1])*t+Math.sin(an)*g])}p=o;k*=.92}return p}
/* כתם צבעי מים: שכבות שקופות עם שוליים לא אחידים, וקצה טיפה כהה */
function blob(ctx,r,x,y,R,col,a){var b=[],n=9,sq=.55+r()*.45,ro=r()*3,i;for(i=0;i<n;i++){var t=i/n*6.283,q=R*(.7+r()*.55);var u=Math.cos(t)*q,v=Math.sin(t)*q*sq;b.push([x+u*Math.cos(ro)-v*Math.sin(ro),y+u*Math.sin(ro)+v*Math.cos(ro)])}
  b=deform(b,r,.42,2);var L=9;ctx.fillStyle=rgba(col,a/L*1.9);for(i=0;i<L;i++){poly(ctx,deform(b,r,.42,3));ctx.fill()}
  ctx.strokeStyle=rgba(col,a*.38);ctx.lineWidth=2;poly(ctx,deform(b,r,.3,3));ctx.stroke()}
function blooms(ctx,r,col,n,box,a){for(var i=0;i<n;i++)blob(ctx,r,box[0]+r()*box[2],box[1]+r()*box[3],50+r()*130,col,a*(.5+r()))}
function granulate(ctx,a,x,y,w,h){ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation='multiply';ctx.fillStyle=ctx.createPattern(getGrain(),'repeat');ctx.fillRect(x||0,y||0,w||W,h||H);ctx.restore()}
function flower(ctx,x,y,Rr,col,r){var a0=r()*6;for(var i=0;i<5;i++){var a=a0+i*Math.PI*.4+(r()-.5)*.2;ctx.save();ctx.translate(x,y);ctx.scale(1,.9);ctx.rotate(a);
    for(var k=0;k<2;k++){ctx.fillStyle=rgba(col,k?.3:.36);ctx.beginPath();ctx.ellipse(Rr*.55,0,Rr*(k?.34:.46),Rr*(k?.28:.42),0,0,7);ctx.fill()}ctx.restore()}
  ctx.fillStyle='rgba(255,246,224,.95)';ctx.beginPath();ctx.arc(x,y,Rr*.2,0,7);ctx.fill();ctx.fillStyle=rgba(col,.8);for(i=0;i<6;i++){ctx.beginPath();ctx.arc(x+(r()-.5)*Rr*.28,y+(r()-.5)*Rr*.28,Rr*.035+1,0,7);ctx.fill()}}
/* הפרפר של מיכל כתבליט עדין, כמו על הקנקן המצויר */
function fly(ctx,x,y,w,ang,deep){if(!FLY)return;var h=w*FLY.height/FLY.width,p=8,e=mk(w+p*2,h+p*2),c=e.getContext('2d');
  function put(col,o){var q=mk(w+p*2,h+p*2),z=q.getContext('2d');z.drawImage(FLY,p+o,p+o,w,h);z.globalCompositeOperation='source-in';z.fillStyle=col;z.fillRect(0,0,q.width,q.height);c.drawImage(q,0,0)}
  put(deep||'#a5776a',1.7);put('#fffaf2',-1.7);c.globalCompositeOperation='destination-out';put('#000',0);
  ctx.save();ctx.translate(x,y);ctx.scale(1,.94);ctx.rotate(ang);ctx.globalAlpha=.85;ctx.drawImage(e,-w/2-p,-h/2-p);ctx.restore()}
var SPOTS={jug:[[.56,2.12,112],[.7,1.45,172],[.5,1.0,96]],deep:[[.36,2.2,128],[.46,1.5,190],[.34,.86,124]],cup:[[.24,2.2,124],[.5,1.4,186],[.17,.95,104]],vase:[[.62,2.1,104],[.76,1.45,160],[.6,1.02,92]],pot:[[.32,2.16,124],[.48,1.5,186],[.3,.92,112]],wave:[[.36,2.14,112],[.4,1.57,172],[.36,1,108]]};
/* פרפרים בפנים הכלי: מיקום ביחס למרכז, גודל וזווית */
var IN={deep:[[.42,-.2,122,.22]],wave:[[.42,-.16,122,.22]],tray:[[-.52,.14,176,-.28],[.02,.3,226,.08],[.54,-.3,156,.3],[-.1,-.52,112,-.1]],plate:[[-.24,-.04,150,-.28],[.18,.2,196,.1],[.16,-.3,108,.3]]};
function motif(ctx,g,kind,c,r,shape){
  var i,t,p,z=g.s.mz||[.18,.48],mk=g.s.mk||1,F=function(f){return z[0]+(f-.18)/.3*(z[1]-z[0])};
  if(g.s.flat)return;
  if(kind==='butterfly')SPOTS[shape].forEach(function(z,i){p=g.ring(z[0],z[1]);fly(ctx,p[0],p[1],z[2],[-.3,.1,.34][i],c.deep)});
  else if(kind==='flowers')[[.2,2.72],[.46,2.36],[.2,2.05],[.48,1.72],[.22,1.44],[.47,1.12],[.2,.86],[.44,.62],[.18,.36]].forEach(function(z,i){p=g.ring(F(z[0]+(r()-.5)*.05),z[1]);flower(ctx,p[0],p[1],((i%2?46:62)+r()*8)*mk,['#c67f78',c.ink,'#d29a5c'][i%3],r)});
  else if(kind==='dots')[.16,.32,.48,.64].forEach(function(f,k){var n=Math.round((15-k*2)*(mk<1?.8:1));f=mk<1?z[0]+k/3*(z[1]-z[0]):f;for(i=0;i<n;i++){t=.16+(i+(k%2)*.5)/n*2.86;if(t>2.98)continue;p=g.ring(f,t);var q=((17-k*2.6)*(.62+.45*Math.sin(t))+r()*2.5)*mk;ctx.fillStyle=rgba(k%2?'#fffaf0':c.ink,k%2?.75:.5);ctx.beginPath();ctx.ellipse(p[0],p[1],q,q*.95,0,0,7);ctx.fill();if(!(k%2)){ctx.fillStyle=rgba(c.ink,.25);ctx.beginPath();ctx.ellipse(p[0]+2,p[1]+3,q*.7,q*.6,0,0,7);ctx.fill()}}});
}
/* הציור בכלי שטוח, מגש או צלחת, יושב בפנים */
function flatMotif(x,g,kind,c){var s=g.s,at=function(a,b){return[s.cx+s.rx*a,s.cy+s.ry*b]};
  if(kind==='flowers'){var q=rng('in');[[-.62,-.12,56],[-.36,.42,74],[-.12,-.34,54],[.12,.3,64],[.36,-.24,70],[.6,.34,58],[.02,.66,40],[-.62,.6,40],[.66,-.46,42]].forEach(function(z,i){var v=s.sup?1:.72,p=at(z[0]*v,z[1]*v);flower(x,p[0],p[1],z[2]*(s.sup?1:.82),['#c67f78',c.ink,'#d29a5c'][i%3],q)})}
  if(kind==='dots')for(var u=0;u<3;u++)for(var n=[30,22,14][u],v=0;v<n;v++){var a=(v+.5*(u%2))/n*6.283,e=.86-u*.2,p=g.pt(a),z=11-u*1.2;x.fillStyle=rgba(u%2?'#fffaf0':c.ink,u%2?.8:.45);x.beginPath();x.ellipse(s.cx+(p[0]-s.cx)*e,s.cy+6+(p[1]-s.cy)*e,z,z*.72,0,0,7);x.fill()}}
/* ---------- מרקמים ---------- */
function path(ctx,pts,close){ctx.beginPath();pts.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});if(close)ctx.closePath()}
function band(g,f0,f1,t0,t1,n){var o=[],i;for(i=0;i<=n;i++)o.push(g.ring(f0,t0+(t1-t0)*i/n));for(i=n;i>=0;i--)o.push(g.ring(f1,t0+(t1-t0)*i/n));return o}
function speckle(ctx,r,box,n,col,a,mx){for(var i=0;i<n;i++){var q=r();ctx.fillStyle=rgba(col,a*(.4+r()*.6));ctx.beginPath();ctx.ellipse(box[0]+r()*box[2],box[1]+r()*box[3],.8+q*q*q*mx,.8+q*q*q*mx*.8,r()*3,0,7);ctx.fill()}}
var TEX={
  drip:{clay:1,body:function(x,g,c,r,B){
    x.fillStyle='#f3e6d6';x.fillRect(0,0,W,H);blooms(x,r,'#d9bfa2',6,B,.2);speckle(x,r,B,260,'#9b7a5c',.4,2.6);
    var D=[[.05,.05,.34],[.17,.05,.2],[.27,.042,.5],[.385,.05,.26],[.5,.055,.6],[.605,.036,.3],[.7,.05,.46],[.81,.045,.22],[.92,.05,.4]],edge=[],k,t,f;
    for(k=0;k<=320;k++){var u=k/320;t=Math.PI*(1-u);f=.17+.02*Math.sin(u*31);D.forEach(function(z){f=Math.max(f,.17+z[2]*Math.exp(-Math.pow(Math.abs(u-z[0])/z[1],3.4)))});edge.push(g.ring(f,t))}
    var up=[];for(k=60;k>=0;k--)up.push(g.pt(Math.PI*(1-k/60)));var P=edge.concat(up);
    x.save();path(x,P,1);x.clip();x.fillStyle=c.base;x.fillRect(0,0,W,H);blooms(x,r,c.deep,9,B,.24);blooms(x,r,'#ffffff',4,B,.28);x.restore();
    x.strokeStyle=rgba(c.deep,.3);x.lineWidth=13;path(x,edge);x.stroke();x.strokeStyle=rgba(c.deep,.62);x.lineWidth=4;path(x,edge);x.stroke();
    x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=4;x.save();x.translate(-3,-11);x.setLineDash([26,60]);path(x,edge);x.stroke();x.restore()}},
  brush:{body:function(x,g,c,r,B){x.fillStyle=c.base;x.fillRect(0,0,W,H);blooms(x,r,c.deep,8,B,.4);x.fillStyle=rgba(c.deep,.2);x.fillRect(0,0,W,H)},
    inside:function(x,g,c,r){var s=g.s;x.lineCap='butt';for(var i=0;i<120;i++){var y=s.cy-s.ry+r()*s.ry*2,x0=s.cx-s.rx-40+r()*s.rx*1.2,l=220+r()*560,a=r()*9;x.strokeStyle=rgba(i%5?(i%3?c.base:c.deep):'#ffffff',i%5?(i%3?.5:.3):.55);x.lineWidth=3+r()*r()*22;x.beginPath();for(var k=0;k<=16;k++)x.lineTo(x0+l*k/16,y+5*Math.sin(k*.5+a));x.stroke()}}},
  hills:{body:function(x,g,c,r,B){
    x.fillStyle='#fdf6ec';x.fillRect(0,0,W,H);blooms(x,r,c.base,6,B,.3);
    [[.3,c.base,.55],[.42,'#ffffff',.5],[.52,c.base,.6],[.63,c.deep,.4],[.75,c.base,.7],[.86,c.deep,.62]].forEach(function(z,i){var n=noise2(61+i*7),e=[],k;for(k=0;k<=80;k++){var t=Math.PI*(1-k/80);e.push(g.ring(z[0]+.055*n(k/17,i)+.014*n(k/4,i+9),t))}
      var P=e.concat([[W,H],[0,H]]);x.save();path(x,P,1);x.clip();x.fillStyle=rgba(z[1],z[2]);x.fillRect(0,0,W,H);blooms(x,r,i%2?'#ffffff':c.deep,3,B,.14);x.restore();x.strokeStyle=rgba(c.deep,.34);x.lineWidth=3;path(x,e);x.stroke()})}},
  bands:{body:function(x,g,c,r,B){
    x.fillStyle=c.light;x.fillRect(0,0,W,H);blooms(x,r,c.base,8,B,.4);
    for(var i=0,f=0;f<1.02;i++){var h=[.07,.022,.1,.03,.05][i%5];x.fillStyle=rgba(i%2?c.deep:c.base,i%2?.42:.55);path(x,band(g,f,f+h,0,Math.PI,40),1);x.fill();f+=h+[.03,.018,.026][i%3]}
    for(f=.02;f<1;f+=.021){var l=[];for(i=0;i<=40;i++)l.push(g.ring(f+.0035*Math.sin(i*.4+f*90),Math.PI*i/40));x.strokeStyle=rgba(r()>.5?c.deep:'#ffffff',.26);x.lineWidth=1.6+r()*1.6;path(x,l);x.stroke()}}},
  ribs:{body:function(x,g,c,r,B){
    x.fillStyle=c.light;x.fillRect(0,0,W,H);x.fillStyle=rgba(c.base,.5);x.fillRect(0,0,W,H);blooms(x,r,c.base,7,B,.35);
    var L=g.s.lobes;for(var k=0;k<L*2;k++){var m=k*Math.PI/L,hw=Math.PI/L/2;[[m-hw,m,c.deep,.34],[m,m+hw*.8,'#ffffff',.42]].forEach(function(z){if(z[1]<=.0||z[0]>=Math.PI||k%2===0&&z[2]!=='#ffffff'&&0)return;if(k%2)x.fillStyle=rgba(z[2],z[3]);else return;var a=[],b=[];for(var q=0;q<=20;q++){a.push(g.ring(q/20,z[0]));b.unshift(g.ring(q/20,z[1]))}path(x,a.concat(b),1);x.fill()});
      if(k%2&&m>0&&m<Math.PI){var l=[];for(var q=0;q<=20;q++)l.push(g.ring(q/20,m));x.strokeStyle=rgba(c.deep,.5);x.lineWidth=3;path(x,l);x.stroke()}}},
    inside:function(x,g,c){var s=g.s,L=s.lobes;for(var k=1;k<L*2;k+=2){var m=k*Math.PI/L,p=g.pt(m,17,3);x.strokeStyle=rgba(c.deep,.34);x.lineWidth=4;x.beginPath();x.moveTo(p[0],p[1]);x.quadraticCurveTo(s.cx+(p[0]-s.cx)*.6,s.cy+(p[1]-s.cy)*.55+20,s.cx+(p[0]-s.cx)*.3,s.cy+s.ry*.3+(p[1]-s.cy)*.25);x.stroke();x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=5;x.translate(6,2);x.stroke();x.translate(-6,-2)}}},
  speck:{clay:1,body:function(x,g,c,r,B){
    x.fillStyle='#e3cdb2';x.fillRect(0,0,W,H);blooms(x,r,'#c4a27e',8,B,.24);speckle(x,r,B,900,'#8a6848',.5,2.4);
    var n=noise2(23),e=[],k;for(k=0;k<=90;k++)e.push(g.ring(.6+.05*n(k/14,3)+.012*n(k/3,8)+.1*(k/90-.5),Math.PI*(1-k/90)));var up=[];for(k=60;k>=0;k--)up.push(g.pt(Math.PI*(1-k/60)));
    x.save();path(x,e.concat(up),1);x.clip();x.fillStyle=c.light;x.fillRect(0,0,W,H);x.fillStyle=rgba(c.base,.6);x.fillRect(0,0,W,H);blooms(x,r,c.base,7,B,.35);speckle(x,r,B,620,'#5e4335',.62,6.5);x.restore();
    x.strokeStyle='rgba(255,252,245,.75)';x.lineWidth=7;path(x,e);x.stroke();x.strokeStyle=rgba(c.deep,.5);x.lineWidth=2.5;path(x,e);x.stroke()},
    inside:function(x,g,c,r){speckle(x,r,[g.s.cx-g.s.rx,g.s.cy-g.s.ry,g.s.rx*2,g.s.ry*2],260,'#5e4335',.55,5.5)}},
  rays:{body:function(x,g,c,r,B){x.fillStyle=c.base;x.fillRect(0,0,W,H);blooms(x,r,c.deep,8,B,.4)},
    inside:function(x,g,c,r){var s=g.s,n=36,k,q,m=.6,at=function(t,e){var p=g.pt(t,17,3);return[s.cx+(p[0]-s.cx)*e,s.cy+(p[1]-s.cy)*e+(1-e)*22]};
      for(k=0;k<n;k++){var a=[],b=[];for(q=0;q<=5;q++){var t=(k+q/5)/n*Math.PI*2;a.push(at(t,1));b.unshift(at(t,m))}x.fillStyle=k%2?rgba(c.deep,.3+r()*.12):'rgba(255,255,255,'+(.3+r()*.2)+')';path(x,a.concat(b),1);x.fill();x.strokeStyle=rgba(c.deep,.28);x.lineWidth=2;path(x,[a[0],b[5]]);x.stroke()}
      var w=[];for(k=0;k<90;k++)w.push(at(k/90*Math.PI*2,m));x.save();path(x,w,1);x.clip();x.fillStyle=c.light;x.fillRect(0,0,W,H);blooms(x,r,c.base,6,[s.cx-270,s.cy-170,540,340],.36);x.strokeStyle=rgba(c.deep,.3);x.lineWidth=26;path(x,w,1);x.stroke();x.restore();x.strokeStyle=rgba(c.deep,.55);x.lineWidth=4;path(x,w,1);x.stroke()}},
  cloud:{body:function(x,g,c,r,B){
    var o={'#ebc8bf':'#f2d9b4','#bfcfb4':'#eadfb0','#cfc2dd':'#f0cbd0','#f4cbad':'#ecc0c0','#e6d5bf':'#cfd6bd'}[c.base]||'#f2d3a8';
    x.fillStyle='#fdf7ee';x.fillRect(0,0,W,H);for(var i=0;i<13;i++)blob(x,r,B[0]+r()*B[2],B[1]+r()*B[3],80+r()*150,[c.base,o,c.deep,c.base][i%4],[.62,.6,.26,.5][i%4]);blooms(x,r,'#ffffff',5,B,.5)}}
};
function paintBowl(d,k){
  k=k||1;if(SHAPES[d.shape].im){var rg=geometry(d.shape),rc=mk(W*k,H*k),rx=rc.getContext('2d');rx.imageSmoothingQuality='high';rx.scale(k,k);rx.drawImage.apply(rx,[SHAPES[d.shape].im].concat(rg.at));if(k===1)rg.mask=rc;rc.geo=rg;return rc}
  var c=COLORS[d.color],g=geometry(d.shape),s=g.s,T=TEX[s.tex],cv=mk(W*k,H*k),x=cv.getContext('2d'),r=rng('paint'+d.color+d.shape),gr,sh=T.clay?'#a08062':c.deep,B=[s.cx-g.mx,s.cy,g.mx*2,s.D+60];x.scale(k,k);
  /* ידיות ופיה, מאחורי הגוף */
  function extra(P,col,soft){var e=mk(cv.width,cv.height),y=e.getContext('2d'),b=[1e9,1e9,-1e9,-1e9];P.forEach(function(p){b=[Math.min(b[0],p[0]),Math.min(b[1],p[1]),Math.max(b[2],p[0]),Math.max(b[3],p[1])]});y.scale(k,k);poly(y,P);y.clip();
    var Q=[b[0],b[1],b[2]-b[0],b[3]-b[1]];y.fillStyle=c.light;y.fillRect(0,0,W,H);y.fillStyle=rgba(col,.72);y.fillRect(0,0,W,H);blooms(y,r,soft?'#ffffff':sh,4,Q,.3);if(s.tex==='speck')speckle(y,r,Q,150,'#5e4335',.6,5);
    var q=y.createLinearGradient(b[0],b[1],b[2],b[3]);q.addColorStop(0,'rgba(255,255,255,.3)');q.addColorStop(.5,rgba(sh,.04));q.addColorStop(1,rgba(sh,soft?.26:.42));y.fillStyle=q;y.fillRect(0,0,W,H);
    y.lineJoin='round';y.save();y.translate(4,5);y.strokeStyle='rgba(255,255,255,.55)';y.lineWidth=7;poly(y,P);y.stroke();y.restore();y.strokeStyle=rgba(sh,.2);y.lineWidth=16;poly(y,P);y.stroke();granulate(y,.9);y.strokeStyle=rgba(c.deep,.6);y.lineWidth=5;poly(y,P);y.stroke();
    x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(e,0,0);x.restore()}
  g.parts.forEach(function(P){extra(P,T.clay?'#e3cdb2':c.base)});
  /* גוף */
  x.save();poly(x,g.body);x.clip();T.body(x,g,c,r,B);
  motif(x,g,d.motif,c,rng('m'+d.shape),d.shape);
  /* נפח: אור משמאל, צל מימין ולמטה */
  gr=x.createLinearGradient(s.cx-g.mx,0,s.cx+g.mx,0);gr.addColorStop(0,rgba(sh,.28));gr.addColorStop(.14,rgba(sh,.06));gr.addColorStop(.3,'rgba(255,255,255,.24)');gr.addColorStop(.5,rgba(sh,.02));gr.addColorStop(1,rgba(sh,.46));x.fillStyle=gr;x.fillRect(0,0,W,H);
  gr=x.createLinearGradient(0,s.cy+s.D*.45,0,g.by+40);gr.addColorStop(0,rgba(sh,0));gr.addColorStop(1,rgba(sh,.3));x.fillStyle=gr;x.fillRect(0,0,W,H);
  if(!s.flat){gr=x.createLinearGradient(0,g.by-4,0,g.by+30);gr.addColorStop(0,rgba(c.deep,0));gr.addColorStop(.25,rgba(c.deep,.4));gr.addColorStop(1,rgba(c.deep,.12));x.fillStyle=gr;x.fillRect(s.cx-g.fx-2,g.by-4,g.fx*2+4,70)}
  granulate(x,T.clay?1.0:.8);
  x.strokeStyle=rgba(c.deep,.18);x.lineWidth=14;poly(x,g.body);x.stroke();x.strokeStyle=rgba(c.deep,.55);x.lineWidth=5;poly(x,g.body);x.stroke();x.restore();
  /* שפה */
  x.fillStyle='#fffaf3';poly(x,g.outer);x.fill();x.fillStyle=rgba(c.base,.34);x.fill();
  /* פנים */
  x.save();poly(x,g.inner);x.clip();x.fillStyle=c.light;x.fillRect(0,0,W,H);x.fillStyle=rgba(c.base,.5);x.fillRect(0,0,W,H);
  if(!s.flat){x.save();x.translate(s.cx,s.cy+s.ry*.34);x.scale(1,s.ry/s.rx);gr=x.createRadialGradient(0,0,0,0,0,s.rx*.62);gr.addColorStop(0,rgba(c.deep,.28));gr.addColorStop(.7,rgba(c.deep,.18));gr.addColorStop(.9,rgba(c.deep,.26));gr.addColorStop(1,rgba(c.deep,0));x.fillStyle=gr;x.beginPath();x.arc(0,0,s.rx*.62,0,7);x.fill();x.restore()}
  var I=[s.cx-s.rx,s.cy-s.ry,s.rx*2,s.ry*2];if(!s.flat){blooms(x,r,c.deep,6,I,.12);blooms(x,r,'#ffffff',3,I,.22)}
  if(T.inside)T.inside(x,g,c,r);
  if(d.motif==='butterfly')(IN[d.shape]||[]).forEach(function(z){fly(x,s.cx+s.rx*z[0],s.cy+s.ry*z[1],z[2],z[3],c.deep)});
  if(s.flat)flatMotif(x,g,d.motif,c);
  gr=x.createLinearGradient(s.cx-s.rx,s.cy-s.ry,s.cx+s.rx*.6,s.cy+s.ry);gr.addColorStop(0,rgba(c.deep,.6));gr.addColorStop(.45,rgba(c.deep,.2));gr.addColorStop(1,'rgba(255,255,255,.24)');x.fillStyle=gr;x.fillRect(0,0,W,H);
  granulate(x,.8);x.strokeStyle=rgba(c.deep,.5);x.lineWidth=7;poly(x,g.inner);x.stroke();x.restore();
  x.strokeStyle=rgba(c.deep,.5);x.lineWidth=2.4;poly(x,g.outer);x.stroke();
  x.lineCap='round';x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=7;x.beginPath();for(var i=0;i<=16;i++){var p=g.pt(2.45-i/16*.75,8,1);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}x.stroke();
  if(g.lid){x.lineCap='butt';extra(g.lid,c.base,1);x.strokeStyle=rgba(c.deep,.4);x.lineWidth=3;x.beginPath();x.ellipse(s.cx,s.cy-74,30,8,0,0,Math.PI);x.stroke();x.strokeStyle=rgba(c.deep,.32);x.lineWidth=9;x.beginPath();x.ellipse(s.cx,s.cy-14,s.rx*.74,s.ry*.66,0,.2,Math.PI-.2);x.stroke()}
  cv.geo=g;return cv;
}

/* ---------- שבירה ----------
   מכה בנקודה שלא במרכז, ממנה יוצאים סדקים לא שווים, ואליהם מתחברים סדקים משניים. כל בחירה פותחת סדק אחד.
   הידית נשברת לבד, במקום ובזווית משלה, ואף פעם לא בהמשך של סדק מהגוף. */
var GQ=4,GW=W/GQ,GH=H/GQ;
/* אנטומיה: מה גוף ומה ידית. ידית היא חלק דק שמחובר לגוף בשני מקומות */
function anatomy(g){
  if(g.an)return g.an;
  var N=GW*GH,m=new Uint8Array(N),i,x,y,k,RAD=11;
  for(y=0;y<GH;y++)for(x=0;x<GW;x++)m[y*GW+x]=g.has(x*GQ+2,y*GQ+2)?1:0;
  function dist(on){var d=new Float32Array(N),a=1,b=1.414;for(i=0;i<N;i++)d[i]=on(i)?0:1e6;
    for(y=1;y<GH;y++)for(x=1;x<GW-1;x++){i=y*GW+x;d[i]=Math.min(d[i],d[i-1]+a,d[i-GW]+a,d[i-GW-1]+b,d[i-GW+1]+b)}
    for(y=GH-2;y>=0;y--)for(x=GW-2;x>0;x--){i=y*GW+x;d[i]=Math.min(d[i],d[i+1]+a,d[i+GW]+a,d[i+GW+1]+b,d[i+GW-1]+b)}return d}
  var inn=dist(function(i){return!m[i]||i<GW||i>=N-GW}),op=dist(function(i){return inn[i]>RAD}),lab=new Int16Array(N),area=0,comps=[],handles=[];
  for(i=0;i<N;i++){area+=m[i];if(m[i]&&op[i]>RAD+.7)lab[i]=-1}
  function near(i){return[i-1,i+1,i-GW,i+GW]}
  function flood(st,ok,put){var q=[st],o=[];put(st);while(q.length){var c=q.pop();o.push(c);near(c).forEach(function(n){if(n>=0&&n<N&&ok(n)){put(n);q.push(n)}})}return o}
  for(i=0;i<N;i++)if(lab[i]===-1)comps.push(flood(i,function(n){return lab[n]===-1},function(n){lab[n]=comps.length+1}));
  comps.forEach(function(c,ci){
    var id=ci+1,ct={},cl=[];if(c.length>area*.012)c.forEach(function(i){near(i).forEach(function(n){if(m[n]&&!lab[n])ct[i]=1})});
    var keys=Object.keys(ct).map(Number),left={};keys.forEach(function(k){left[k]=1});
    while(keys.some(function(k){return left[k]})){var st=keys.filter(function(k){return left[k]})[0],q=[st],o=[];left[st]=0;while(q.length){var a=q.pop();o.push(a);keys.forEach(function(b){if(left[b]&&Math.abs(a%GW-b%GW)<4&&Math.abs((a/GW|0)-(b/GW|0))<4){left[b]=0;q.push(b)}})}cl.push(o)}
    cl.sort(function(a,b){return b.length-a.length});
    if(cl.length<2){c.forEach(function(i){lab[i]=0});return}
    /* מרחק לאורך הידית, מחיבור לחיבור */
    var A=cl[0],Z=cl[1],u=new Float32Array(N).fill(-1),q=A.slice(),h=0;A.forEach(function(i){u[i]=0});
    while(h<q.length){var a=q[h++];near(a).forEach(function(n){if(lab[n]===id&&u[n]<0){u[n]=u[a]+1;q.push(n)}})}
    var end=Math.min.apply(0,Z.map(function(i){return u[i]})),bins=[],nb=Math.max(8,Math.round(end/4));
    c.forEach(function(i){if(u[i]<0||u[i]>end)return;var b=Math.min(nb-1,Math.floor(u[i]/end*nb)),o=bins[b]||(bins[b]=[0,0,0]);o[0]+=i%GW*GQ+2;o[1]+=(i/GW|0)*GQ+2;o[2]++});
    var line=bins.filter(Boolean).map(function(o){return[o[0]/o[2],o[1]/o[2]]});for(k=0;k<3;k++)line=line.map(function(p,z){var a=line[Math.max(0,z-1)],b=line[Math.min(line.length-1,z+1)];return z&&z<line.length-1?[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]:p});
    function cen(a){var x=0,y=0;a.forEach(function(i){x+=i%GW*GQ+2;y+=(i/GW|0)*GQ+2});return[x/a.length,y/a.length]}
    /* מסכה רכה של הידית, קצת רחבה מהקו שלה כלפי חוץ */
    var hc=mk(GW,GH),hx=hc.getContext('2d'),dd=hx.createImageData(GW,GH);for(i=0;i<N;i++){var on=lab[i]===id;if(!on&&!m[i])for(var dy=-2;dy<3&&!on;dy++)for(var dx=-2;dx<3;dx++)if(lab[i+dy*GW+dx]===id){on=true;break}if(on)dd.data[i*4+3]=255}hx.putImageData(dd,0,0);
    handles.push({id:id,line:line,mask:hc,ends:[cen(A),cen(Z)],contact:A.concat(Z).map(function(i){return[i%GW*GQ+2,(i/GW|0)*GQ+2]})})});
  function at(x,y){x=x/GQ|0;y=y/GQ|0;return x<0||y<0||x>=GW||y>=GH?-1:m[y*GW+x]?lab[y*GW+x]:-1}
  var grid=[],bx=[1e9,1e9,-1e9,-1e9],sx=0,sy=0;for(y=8;y<H;y+=16)for(x=8;x<W;x+=16)if(at(x,y)===0){grid.push([x,y]);sx+=x;sy+=y;bx=[Math.min(bx[0],x),Math.min(bx[1],y),Math.max(bx[2],x),Math.max(bx[3],y)]}
  return g.an={at:at,body:function(x,y){return at(x,y)===0},handles:handles,grid:grid,c:[sx/grid.length,sy/grid.length],box:bx};
}
function dst(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function minD(p,pts){var m=1e9;for(var i=0;i<pts.length;i++){var d=(p[0]-pts[i][0])*(p[0]-pts[i][0])+(p[1]-pts[i][1])*(p[1]-pts[i][1]);if(d<m)m=d}return Math.sqrt(m)}
function adiff(a,b){var d=Math.abs(a-b)%6.2832;return d>Math.PI?6.2832-d:d}
/* סדק: קטעים באורך לא אחיד, קשת קלה בכל קטע ושבירת כיוון ביניהם */
function walk(r,an,st,ang,stop,max){
  var p=[st[0],st[1]],base=ang,cur=ang,o=[],seg=0,arc=0,S=7,out=false,exit=null,len=0;
  while(len<max){
    if(seg<=0){seg=34+r()*r()*120;arc=(r()-.5)*.011*S;cur=base+(r()-.5)*1.25;if(len>60&&r()<.3)base+=(r()-.5)*.9}
    if(out){var t=Math.atan2(p[1]-an.c[1],p[0]-an.c[0]);cur=t}
    cur+=arc;p=[p[0]+Math.cos(cur)*S,p[1]+Math.sin(cur)*S];len+=S;seg-=S;
    var q=[p[0]+(r()-.5)*1.9,p[1]+(r()-.5)*1.9],b=an.body(q[0],q[1]);
    if(out&&b&&dst(q,exit)>22)return null;
    if(!b&&!out){out=true;exit=q}
    if(stop&&stop(q)){return{pts:o,hit:q,exit:exit,ang:ang}}
    o.push(q);
    if(q[0]<-55||q[1]<-55||q[0]>W+55||q[1]>H+55)return{pts:o,hit:q,exit:exit,ang:ang}}
  return stop===null?{pts:o,exit:null,ang:ang}:null}
function frame(){var o=[],a=-60,b=W+60,c=H+60,k;for(k=a;k<b;k+=10)o.push([k,a]);for(k=a;k<c;k+=10)o.push([b,k]);for(k=b;k>a;k-=10)o.push([k,c]);for(k=c;k>a;k-=10)o.push([a,k]);return o}
function nearest(V,p){var b=0,m=1e9;for(var i=0;i<V.length;i++){var d=dst(V[i],p);if(d<m){m=d;b=i}}return b}
function cutPoly(V,i,j,L){var A=[],B=[],k;for(k=i;;k=(k+1)%V.length){A.push(V[k]);if(k===j)break}for(k=j;;k=(k+1)%V.length){B.push(V[k]);if(k===i)break}return[A.concat(L.slice().reverse()),B.concat(L)]}
var steps={};
/* המצב אחרי k בחירות. כל בחירה מוסיפה סדק אחד ולא מזיזה את הקודמים */
function grow(d,g,ids){
  var key=d.shape+'|'+ids.join('|');if(steps[key])return steps[key];
  var an=anatomy(g),n=ids.length,bx=an.box,bw=bx[2]-bx[0],bh=bx[3]-bx[1],flies=(g.s.fly||[]).map(function(f){return[g.at[0]+f[0]*g.at[2],g.at[1]+f[1]*g.at[3],f[2]*g.at[2]]});
  if(!n){return steps[key]={pieces:[{poly:frame(),cells:an.grid}],cracks:[],exits:[],hub:null}}
  var prev=grow(d,g,ids.slice(0,-1)),r=rng(key),S={pieces:prev.pieces.slice(),cracks:prev.cracks.slice(),exits:prev.exits.slice(),hub:prev.hub,rad:prev.rad,joints:(prev.joints||[]).slice()},total=an.grid.length,best=null,c,i;
  if(!S.hub){for(i=0;i<60;i++){var side=r()<.5?-1:1,q=[an.c[0]+side*bw*(.1+r()*.17),an.c[1]+bh*(-.24+r()*.36)];if(!an.body(q[0],q[1])||![[60,0],[-60,0],[0,60],[0,-60]].every(function(o){return an.body(q[0]+o[0],q[1]+o[1])}))continue;var f=flies.length?Math.min.apply(0,flies.map(function(z){return dst(z,q)/z[2]})):9;if(!S.hub||f>1.5){S.hub=q;if(f>1.5)break}}S.rad=[];S.nr=r()<.55?3:4}
  S.nr=S.nr||prev.nr;S.rad=(S.rad||[]).slice();
  function flyCost(L){var k=0;flies.forEach(function(z){var m=1e9;L.forEach(function(p){m=Math.min(m,dst(p,z)/z[2])});if(m>.3&&m<1.12)k+=5;else if(m<=.3)k+=.8});return k}
  function exitCost(e){if(!e)return 0;var k=0;an.handles.forEach(function(h){var m=minD(e,h.contact);if(m<95)k+=2+(95-m)/9});var m=S.exits.length?minD(e,S.exits):1e9;if(m<90)k+=(90-m)/14;
    /* לא קו שיורד ישר מהשפה לבסיס */
    if(S.exits.some(function(z){return Math.abs(z[1]-e[1])>bh*.72&&Math.abs(z[0]-e[0])<bw*.17}))k+=5;return k}
  function vert(L){var a=L[0],b=L[L.length-1];S.cracks.length;return Math.abs(b[1]-a[1])>bh*.55&&Math.abs(b[0]-a[0])<bw*.12?4:0}
  function areas(P,two){var a=[],b=[];P.cells.forEach(function(p){(inside(two[0],p[0],p[1])?a:b).push(p)});return[a,b]}
  var first=S.rad.length<S.nr&&n<=S.nr;
  if(first){
    for(i=0;i<34;i++){
      var ang=r()*6.283,k=0;S.rad.forEach(function(a){var z=adiff(a,ang);if(z<.85)k+=(0.85-z)*14;if(z>2.72)k+=(z-2.72)*14+1.5});
      if(n===1&&Math.abs(Math.cos(ang))<.4)k+=2;if(k>7)continue;
      var pi=-1;S.pieces.forEach(function(P,z){if(pi<0&&inside(P.poly,S.hub[0]+Math.cos(ang)*16,S.hub[1]+Math.sin(ang)*16))pi=z});if(pi<0)continue;
      var P=S.pieces[pi],L1=n===2?S.cracks[0].full:null,w=walk(r,an,S.hub,ang,function(q){return!inside(P.poly,q[0],q[1])},1900);if(!w||!w.exit)continue;
      if(L1&&w.pts.some(function(p,z){return z>7&&minD(p,L1)<34}))continue;
      var vis=w.pts.filter(function(p){return an.body(p[0],p[1])});if(vis.length<9)continue;
      if(n>2&&vis.some(function(p,z){return z>8&&z<vis.length-1&&minD(p,P.poly)<20}))k+=5;
      /* גם הקו הכולל, דרך נקודת המכה, לא נעשה ישר */
      S.cracks.forEach(function(o){var a=o.vis[o.vis.length-1],b=vis[vis.length-1],z=adiff(Math.atan2(a[1]-S.hub[1],a[0]-S.hub[0]),Math.atan2(b[1]-S.hub[1],b[0]-S.hub[0]));if(z>2.75)k+=(z-2.75)*16+2});
      k+=flyCost(vis)+exitCost(w.exit)+vert(vis)+r()*1.2;
      if(!best||k<best.k)best={k:k,w:w,pi:pi,vis:vis,ang:ang}}
    if(best){var w=best.w,P=S.pieces[best.pi];S.rad.push(best.ang);S.exits.push(w.exit);
      if(n===1){S.cracks.push({full:w.pts,vis:best.vis,lvl:0,k:0})}
      else{var i0,j0,L;if(n===2){var a=S.cracks[0].full;i0=nearest(P.poly,a[a.length-1]);j0=nearest(P.poly,w.hit);L=a.slice().reverse().concat([S.hub],w.pts)}else{i0=nearest(P.poly,S.hub);j0=nearest(P.poly,w.hit);L=w.pts}
        var two=cutPoly(P.poly,i0,j0,L),ar=areas(P,two);S.pieces.splice(best.pi,1,{poly:two[0],cells:ar[0]},{poly:two[1],cells:ar[1]});S.cracks.push({full:w.pts,vis:best.vis,lvl:0,k:n-1})}}
  }else{
    var target=[.035,.06,.1,.16,.24][Math.floor(r()*5)],order=S.pieces.map(function(P,z){return{z:z,a:P.cells.length/total}}).sort(function(a,b){return b.a-a.a});
    for(i=0;i<46;i++){
      var pick=r()<.72?order[0]:order[Math.min(order.length-1,1+Math.floor(r()*2))],P=S.pieces[pick.z],k=pick===order[0]?0:.6,V=P.poly;if(pick.a<.05)continue;
      var cand=[];S.cracks.forEach(function(c,z){for(var y=4;y<c.vis.length-4;y++)cand.push(c.vis[y])});cand=cand.filter(function(p){return V.indexOf(p)>=0});if(!cand.length)continue;
      var st=cand[Math.floor(r()*cand.length)],vi=V.indexOf(st),a=V[(vi+V.length-2)%V.length],b=V[(vi+2)%V.length],nn=Math.atan2(b[0]-a[0],-(b[1]-a[1]));
      if(!inside(V,st[0]+Math.cos(nn)*14,st[1]+Math.sin(nn)*14))nn+=Math.PI;var ang=nn+(r()-.5)*1.5,x0=[st[0]+Math.cos(ang)*4,st[1]+Math.sin(ang)*4],go=0;
      var w=walk(r,an,x0,ang,function(q){go++;return go>1&&!inside(V,q[0],q[1])},1500);if(!w||w.pts.length<8)continue;
      var vis=w.pts.filter(function(p){return an.body(p[0],p[1])});if(vis.length<8)continue;
      var j0=nearest(V,w.hit),gap=Math.min(Math.abs(j0-vi),V.length-Math.abs(j0-vi));if(gap<9)continue;
      var jm=S.joints.concat([S.hub]).length?minD(st,S.joints.concat([S.hub])):1e9;if(jm<48)k+=(48-jm)/9;if(!w.exit){var j2=minD(V[j0],S.joints.concat([S.hub]));if(j2<44)k+=(44-j2)/9}
      if(vis.some(function(p,z){return z>6&&z<vis.length-6&&minD(p,V)<20}))k+=5;
      k+=flyCost(vis)+exitCost(w.exit)+vert(vis)+r();if(best&&k>best.k)continue;
      var L=[st].concat(w.pts),two=cutPoly(V,vi,j0,w.pts),ar=areas(P,two),sm=Math.min(ar[0].length,ar[1].length)/total;if(sm<.016)continue;
      k+=Math.abs(Math.log(sm/target))*1.5;
      if(!best||k<best.k)best={k:k,pi:pick.z,two:two,ar:ar,vis:[st].concat(vis),w:w,st:st,end:w.exit?null:V[j0]}}
    if(best){S.pieces.splice(best.pi,1,{poly:best.two[0],cells:best.ar[0]},{poly:best.two[1],cells:best.ar[1]});S.joints.push(best.st);if(best.end){S.joints.push(best.end);best.vis.push(best.end)}else S.exits.push(best.w.exit);S.cracks.push({full:best.w.pts,vis:best.vis,lvl:1,k:n-1})}
  }
  return steps[key]=S;
}
function fracture(d,words,shards){
  var g=geometry(d.shape),an=anatomy(g),sd=hash(d.shape+words.join('·')),r=rng(sd+shards*7),ids=words.slice(),i,k;
  for(i=0;i<shards;i++)ids.push('__'+i);
  var S=grow(d,g,ids),im=!!g.s.im,mxx=an.c[0],rr=(an.box[2]-an.box[0])/2+8;
  function rnd(x){var u=(x-mxx)/rr;return Math.sqrt(Math.max(0,1-u*u))}
  var cells=S.pieces.map(function(P,i){var x=0,y=0;P.cells.forEach(function(p){x+=p[0];y+=p[1]});var n=P.cells.length||1;return{i:i,x:x/n,y:y/n,n:P.cells.length,poly:P.poly,text:null,edges:[],seams:[],own:[]}}),seams=[];
  function cellAt(x,y){for(var i=0;i<cells.length;i++)if(cells[i].poly&&inside(cells[i].poly,x,y))return i;return-1}
  function seam(a,b,pts,w,o){if(pts.length<3)return;var s={a:a,b:b,pts:pts.map(function(p,z){return{x:p[0],y:p[1],on:false,v:0,w:o&&o.taper?Math.max(.28,1-.8*(o.rev?1-z/(pts.length-1):z/(pts.length-1))):1}}),done:false,w:w*(im?.74+.32*rnd(pts[pts.length>>1][0]):1),k:o?o.k:0,open:o&&o.open};seams.push(s);cells[a].seams.push(s);if(b!==a)cells[b].seams.push(s)}
  /* סדקים קטנים שנעצרים באמצע */
  var extra=[],want=shards?1+Math.floor(r()*2.6):0;
  for(i=0;i<90&&extra.length<want;i++){var c=S.cracks[Math.floor(r()*S.cracks.length)],st=c.vis[5+Math.floor(r()*Math.max(1,c.vis.length-10))];if(!st||minD(st,S.joints.concat([S.hub]))<55)continue;
    var ang=r()*6.283,w=walk(r,an,[st[0]+Math.cos(ang)*5,st[1]+Math.sin(ang)*5],ang,null,48+r()*88);if(!w||w.pts.length<6)continue;
    var A=cellAt(w.pts[2][0],w.pts[2][1]);if(A<0||w.pts.some(function(p,z){return!an.body(p[0],p[1])||(z>3&&(minD(p,cells[A].poly)<17||!inside(cells[A].poly,p[0],p[1])))}))continue;
    if((g.s.fly||[]).some(function(f){var z=[g.at[0]+f[0]*g.at[2],g.at[1]+f[1]*g.at[3]];return minD(z,w.pts)<f[2]*g.at[2]*1.2}))continue;
    if(extra.some(function(e){return minD(st,e.pts)<120}))continue;extra.push({pts:[st].concat(w.pts),a:A})}
  /* כל סדק מתחלק לקטעים לפי שתי החתיכות שהוא מפריד */
  S.cracks.forEach(function(c,ci){
    var v=c.vis,wd=c.lvl?.62+rng(sd+ci*31)()*.42:.98+rng(sd+ci*31)()*.34,runs=[],cur=null;if(c.lvl===0)v=[S.hub].concat(v);
    if(cells.length===1){seam(0,0,v.concat(im&&S.exits[0]?[S.exits[0]]:[]),wd,{taper:1,rev:1,k:c.k,open:1});return}
    v.forEach(function(p,z){var a=v[Math.max(0,z-1)],b=v[Math.min(v.length-1,z+1)],l=dst(a,b)||1,nx=-(b[1]-a[1])/l*6,ny=(b[0]-a[0])/l*6,L=cellAt(p[0]+nx,p[1]+ny),R=cellAt(p[0]-nx,p[1]-ny);
      if(L<0||R<0||L===R){if(cur)cur.pts.push(p);else(runs.pend=runs.pend||[]).push(p);return}
      var id=Math.min(L,R)+'-'+Math.max(L,R);if(!cur||cur.id!==id){var nw={id:id,a:L,b:R,pts:cur?[cur.pts[cur.pts.length-1]]:(runs.pend||[])};runs.push(nw);cur=nw}cur.pts.push(p)});
    /* קטע זעיר נבלע בשכן שלו */
    for(k=runs.length-1;k>=0;k--)if(runs[k].pts.length<5&&runs.length>1){var q=runs.splice(k,1)[0];if(k>0)runs[k-1].pts=runs[k-1].pts.concat(q.pts.slice(1));else runs[0].pts=q.pts.concat(runs[0].pts.slice(1))}
    if(runs.length&&im){var last=runs[runs.length-1],e=last.pts[last.pts.length-1],z=c.full.indexOf(e);if(z>=0&&c.full[z+1]&&!an.body(c.full[z+1][0],c.full[z+1][1]))last.pts=last.pts.concat(c.full.slice(z+1,z+3))}
    runs.forEach(function(q){seam(q.a,q.b,q.pts,wd,{k:c.k})})});
  extra.forEach(function(e){seam(e.a,e.a,e.pts,.62,{taper:1,k:-1,open:1})});
  /* הידיות */
  var solid=cells.slice();
  an.handles.forEach(function(h,hi){
    var own=h.ends.map(function(e){var z=null,m=1e9;solid.forEach(function(c){S.pieces[c.i].cells.forEach(function(p){var q=dst(p,e);if(q<m){m=q;z=c}})});return z}),L=h.line,n=L.length,cuts=[];
    if(!shards){own[0].own.push({h:h,poly:null});return}
    var two=r()<.6,spots=[];
    for(k=0;k<90;k++){var u=.14+r()*.72,z=Math.max(2,Math.min(n-3,Math.round(u*n))),p=L[z],t=Math.atan2(L[z+2][1]-L[z-2][1],L[z+2][0]-L[z-2][0]),tilt=(r()<.5?-1:1)*(.22+r()*.5),a=t+Math.PI/2+tilt,cost=r()*.7;
      /* רחוק מההמשך של כל סדק שיוצא מהגוף לכיוון הידית, ולא באותו גובה שלו */
      S.cracks.forEach(function(c){var v=c.vis,e=v[v.length-1],b=v[Math.max(0,v.length-9)],l=dst(e,b)||1,dx=(e[0]-b[0])/l,dy=(e[1]-b[1])/l,f=(p[0]-e[0])*dx+(p[1]-e[1])*dy,o=Math.abs((p[0]-e[0])*dy-(p[1]-e[1])*dx);if(f>0&&o<85){var al=Math.abs(Math.cos(a)*dx+Math.sin(a)*dy);cost+=(85-o)/12+(al>.8?6:0)}if((p[0]-an.c[0])*(e[0]-an.c[0])>0&&Math.abs(p[1]-e[1])<62)cost+=(62-Math.abs(p[1]-e[1]))/12});
      spots.push({z:z,p:p,a:a,cost:cost})}
    spots.sort(function(a,b){return a.cost-b.cost});cuts=[spots[0]];if(two){var s2=spots.filter(function(q){return Math.abs(q.z-cuts[0].z)>n*.24&&q.cost<2.2&&adiff(q.a,cuts[0].a)>.25})[0];if(s2)cuts.push(s2)}cuts.sort(function(a,b){return a.z-b.z});
    cuts.forEach(function(c){var o=[],bend=(r()-.5)*15,b2=(r()-.5)*9,q;for(q=-56;q<=56;q+=7){var f=bend*Math.exp(-q*q/260)+b2*Math.sin(q/11)+(r()-.5)*1.6;o.push([c.p[0]+Math.cos(c.a)*q-Math.sin(c.a)*f,c.p[1]+Math.sin(c.a)*q+Math.cos(c.a)*f])}
      var mid=8,lo=mid,hi=mid;while(lo>0&&an.at(o[lo-1][0],o[lo-1][1])===h.id)lo--;while(hi<16&&an.at(o[hi+1][0],o[hi+1][1])===h.id)hi++;c.line=o.slice(Math.max(0,lo-2),Math.min(17,hi+3));c.vis=o.slice(Math.max(0,lo-(im?1:0)),Math.min(17,hi+(im?2:1)))});
    /* רצועות לאורך הידית, בין שבר לשבר */
    var ids2=[own[0]];if(cuts.length>1){var fr={i:cells.length,poly:null,text:null,edges:[],seams:[],own:[],n:40},mz=L[(cuts[0].z+cuts[1].z)>>1];fr.x=mz[0];fr.y=mz[1];cells.push(fr);ids2.push(fr)}ids2.push(own[1]);
    ids2.forEach(function(c,z){var from=z?cuts[z-1]:null,to=cuts[z]||null,a=from?from.z:0,b=to?to.z:n-1,A=[],B=[],HW=62;
      function pt(q){var p=L[Math.max(0,Math.min(n-1,q))],e=L[Math.max(0,Math.min(n-1,q)-1)],f=L[Math.min(n-1,Math.max(0,q)+1)],l=dst(e,f)||1,tx=(f[0]-e[0])/l,ty=(f[1]-e[1])/l,x=p[0],y=p[1];if(q<0){x+=tx*q*16;y+=ty*q*16}if(q>n-1){x+=tx*(q-n+1)*16;y+=ty*(q-n+1)*16}return[[x-ty*HW,y+tx*HW],[x+ty*HW,y-tx*HW]]}
      for(var q=from?a+2:-6;q<=(to?b-2:n+5);q++){var e=pt(q);A.push(e[0]);B.unshift(e[1])}
      function side(c){return dst(c.line[0],pt(c.z)[0])<dst(c.line[0],pt(c.z)[1])?c.line:c.line.slice().reverse()}
      c.own.push({h:h,poly:A.concat(to?side(to):[],B,from?side(from).slice().reverse():[])})});
    cuts.forEach(function(c,z){seam(ids2[z].i,ids2[z+1].i,c.vis,.72+r()*.3,{k:-1,open:ids2[z]===ids2[z+1]})})});
  /* לכל מילה חתיכה משלה, ליד הסדק שהיא פתחה */
  var free=solid.slice();words.forEach(function(w,wi){var c=S.cracks[wi],m=1e9,b=null,mid=c&&c.vis[c.vis.length>>1];free.forEach(function(z){var q=mid?minD(mid,z.poly)*3+dst(mid,[z.x,z.y]):0;if(q<m){m=q;b=z}});if(b){b.text=w;free.splice(free.indexOf(b),1)}});
  return{geo:g,an:an,cells:cells,seams:seams,seed:sd,last:words.length-1};
}
function buildSprites(fr,bowl){
  var r=rng(fr.seed+fr.cells.length),src=mk(W,H),sx=src.getContext('2d'),full=mk(W,H),fx=full.getContext('2d');sx.drawImage(bowl,0,0);
  /* סדק שנעצר באמצע נראה כקו דק עד שהזהב מכסה אותו */
  sx.save();sx.globalCompositeOperation='source-atop';sx.lineCap='round';sx.strokeStyle='rgba(84,52,42,.7)';fr.seams.forEach(function(s){if(!s.open)return;for(var i=1;i<s.pts.length;i++){var a=s.pts[i-1],b=s.pts[i];sx.lineWidth=2.8*b.w+.5;sx.beginPath();sx.moveTo(a.x,a.y);sx.lineTo(b.x,b.y);sx.stroke()}});sx.restore();
  fr.cells.forEach(function(c){
    /* המסכה: החתיכה בגוף, בלי הידיות, ועוד חלק הידית שמחובר אליה */
    fx.setTransform(1,0,0,1,0,0);fx.globalCompositeOperation='source-over';fx.clearRect(0,0,W,H);fx.fillStyle='#000';
    if(c.poly){poly(fx,c.poly);fx.fill();fx.globalCompositeOperation='destination-out';fr.an.handles.forEach(function(h){fx.drawImage(h.mask,0,0,W,H)})}
    fx.globalCompositeOperation='lighter';c.own.forEach(function(o){fx.save();if(o.poly){poly(fx,o.poly);fx.clip()}fx.drawImage(o.h.mask,0,0,W,H);fx.restore()});
    fx.globalCompositeOperation='source-in';fx.drawImage(src,0,0);
    var x0=W,y0=H,x1=0,y1=0,ps=[];if(c.poly)ps=ps.concat(c.poly);c.own.forEach(function(o){ps=ps.concat(o.poly||o.h.line.reduce(function(a,p){return a.concat([[p[0]-60,p[1]-60],[p[0]+60,p[1]+60]])},[]))});
    ps.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
    x0=Math.max(0,Math.floor(x0)-2);y0=Math.max(0,Math.floor(y0)-2);x1=Math.min(W,Math.ceil(x1)+2);y1=Math.min(H,Math.ceil(y1)+2);
    var cv=mk(x1-x0,y1-y0);cv.getContext('2d').drawImage(full,-x0,-y0);
    var ed=mk(cv.width,cv.height),y=ed.getContext('2d');y.drawImage(cv,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#c9ae93';y.fillRect(0,0,ed.width,ed.height);
    c.spr=cv;c.edge=ed;c.bx=x0;c.by=y0;
    var dx=c.x-500,dy=c.y-470,l=Math.hypot(dx,dy)||1;c.dx=dx/l;c.dy=dy/l;c.far=Math.min(1,l/330);c.rot=(r()-.5)*2;c.loose=1;
  });
}
/* ---------- זהב ---------- */
function goldFill(ctx,shift){var g=ctx.createLinearGradient(shift*400-200,0,shift*400+900,800),s=['#c38c2e','#ecca70','#fcedb0','#dcab46','#b98129','#e8c05c','#fdf1c2','#d09b37','#ecca70','#b98129'];s.forEach(function(c,i){g.addColorStop(i/(s.length-1),c)});return g}
/* בכלי מצויר הזהב נחתך בדיוק בקו המתאר, ולא גולש ממנו */
var goldCv=null;
function drawGold(ctx,fr,shift){
  if(!fr.geo.mask)return strokeGold(ctx,fr,shift,1);
  var K=1.4;if(!goldCv)goldCv=mk(W*K,H*K);var x=goldCv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,goldCv.width,goldCv.height);x.setTransform(K,0,0,K,0,0);
  strokeGold(x,fr,shift,.86);x.globalCompositeOperation='destination-in';x.drawImage(fr.geo.mask,0,0,W,H);ctx.drawImage(goldCv,0,0,W,H)}
function strokeGold(ctx,fr,shift,thin){
  var n=noise2(fr.seed%4999+1),pass,W0=11.5*thin;
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(pass=0;pass<3;pass++){
    ctx.strokeStyle=pass===0?'rgba(112,70,18,.62)':pass===1?goldFill(ctx,shift||0):'rgba(255,249,220,.85)';
    fr.seams.forEach(function(sm){for(var i=1;i<sm.pts.length;i++){var a=sm.pts[i-1],b=sm.pts[i],v=Math.min(a.v,b.v);if(v<=.02)continue;
      var wd=W0*sm.w*b.w*(1+.4*n(b.x/46,b.y/46)+.2*n(b.x/15,b.y/15))*(.35+.65*v);
      if(pass===2&&n(b.x/30+9,b.y/30)<-.12)continue;
      ctx.lineWidth=pass===0?wd+3.4:pass===1?wd:wd*.2;var o=pass===2?-wd*.2:pass===0?1.2:0;
      ctx.beginPath();ctx.moveTo(a.x+o,a.y+o);ctx.lineTo(b.x+o,b.y+o);ctx.stroke()}});
  }
  /* טיפות זהב ליד הסדק */
  ctx.fillStyle=goldFill(ctx,shift||0);
  fr.seams.forEach(function(sm,k){for(var i=3;i<sm.pts.length-2;i+=5){var p=sm.pts[i];if(p.v<.9)continue;var q=n(p.x/3+k,p.y/3);if(q>.35){ctx.beginPath();ctx.arc(p.x+n(i,k)*26,p.y+n(k,i)*26,1.3+q*2.6,0,7);ctx.fill()}}});
  ctx.restore();
}
/* בכלי מצויר הסדק נחתך בדיוק בשולי הכלי */
function drawCracks(ctx,fr,prog){
  if(!fr.geo.mask)return strokeCracks(ctx,fr,prog);
  var K=1.4;if(!goldCv)goldCv=mk(W*K,H*K);var x=goldCv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,goldCv.width,goldCv.height);x.setTransform(K,0,0,K,0,0);
  strokeCracks(x,fr,prog);x.globalCompositeOperation='destination-in';x.drawImage(fr.geo.mask,0,0,W,H);ctx.drawImage(goldCv,0,0,W,H)}
function strokeCracks(ctx,fr,prog){
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  [['rgba(255,255,255,.65)',2.4,1.8],['rgba(74,45,36,.82)',3.1,0]].forEach(function(z){ctx.strokeStyle=z[0];ctx.lineWidth=z[1];fr.seams.forEach(function(sm){var m=sm.k===fr.last?Math.max(2,Math.ceil(sm.pts.length*(prog==null?1:prog))):sm.pts.length;ctx.beginPath();for(var i=0;i<m&&i<sm.pts.length;i++){var p=sm.pts[i];i?ctx.lineTo(p.x+z[2],p.y+z[2]):ctx.moveTo(p.x+z[2],p.y+z[2])}ctx.stroke()})});
  ctx.restore();
}
function shadow(ctx,geo,a){var s=geo.s;ctx.save();ctx.translate(s.cx+16,geo.by+34);ctx.scale(1,.16);var R=Math.min(430,geo.fx*2.4),g=ctx.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(96,62,44,'+.34*a+')');g.addColorStop(.5,'rgba(96,62,44,'+.17*a+')');g.addColorStop(1,'rgba(96,62,44,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();ctx.restore()}
function drawPieces(ctx,fr,burst){
  fr.cells.forEach(function(c){
    var o=burst*(70+110*c.far),ro=(c.loose*.02+burst*.3)*c.rot,ox=(c.x-500)*.085*c.loose+c.dx*o,oy=(c.y-450)*.085*c.loose+c.dy*o*.8+burst*26*Math.abs(c.rot);
    [c.edge,c.spr].forEach(function(im,k){ctx.save();ctx.translate(c.x+ox,c.y+oy+(k?0:6*Math.min(1,c.loose+burst)));ctx.rotate(ro);ctx.drawImage(im,c.bx-c.x,c.by-c.y);ctx.restore()});
  });
}

/* ---------- טקסט בעברית על התמונה ---------- */
function wrap(ctx,text,max){var out=[],line='';text.split(/ +/).forEach(function(w){
    while(ctx.measureText(w).width>max){var k=w.length;while(k>1&&ctx.measureText(w.slice(0,k)).width>max)k--;if(line){out.push(line);line=''}out.push(w.slice(0,k));w=w.slice(k)}
    var t=line?line+' '+w:w;if(line&&ctx.measureText(t).width>max){out.push(line);line=w}else line=t});if(line)out.push(line);return out}
function fit(ctx,text,wt,max,hMax,big,small){var f,l,lh;for(f=big;f>=small;f-=2){ctx.font=wt+' '+f+'px Assistant, Arial, sans-serif';l=wrap(ctx,text,max);lh=f*1.2;if(l.length*lh<=hMax)break}
  /* איזון שורות: בלי מילה בודדת בסוף */
  if(l.length>1){var lo=max*.5,hi=max;for(var i=0;i<12;i++){var m=(lo+hi)/2;if(wrap(ctx,text,m).length<=l.length)hi=m;else lo=m}l=wrap(ctx,text,hi)}
  return{f:f,lines:l,lh:lh,h:l.length*lh}}
function card(o){ /* o: bowl, fr, color, mode, crack, line */
  var CW=1080,CH=1350,cv=mk(CW,CH),x=cv.getContext('2d'),c=COLORS[o.color],r=rng(o.fr.seed+o.fr.cells.length*7);
  x.fillStyle='#fffaf4';x.fillRect(0,0,CW,CH);
  [[90,120,300,'#cbdcc4',.32],[980,200,260,'#f3dcc4',.42],[1010,1000,250,'#d9cfe6',.36],[60,980,280,'#f0d3cb',.3],[540,1340,330,'#cbdcc4',.24],[560,30,240,'#efe2c4',.4]].forEach(function(b){blob(x,r,b[0],b[1],b[2],b[3],b[4])});granulate(x,.55,0,0,CW,CH);
  var only=o.mode==='bowl',sc=only?1.03:.88,by=only?210:78;
  x.save();x.translate(CW/2-500*sc,by);x.scale(sc,sc);shadow(x,o.fr.geo,1);x.drawImage(o.bowl,0,0);drawGold(x,o.fr,.12);x.restore();
  x.direction='rtl';x.textAlign='center';x.textBaseline='alphabetic';
  var top=880,room=335,y;
  if(!only){
    var crack=o.mode==='both'?o.crack:'',a=null,b;
    if(crack){x.fillStyle='#7d675d';a=fit(x,crack,500,900,room*.36,46,26)}
    b=fit(x,o.line,800,920,room-(a?a.h+22:0),crack?62:70,30);
    var tot=b.h+(a?a.h+22:0);y=top+(room-tot)/2;
    if(a){x.font='500 '+a.f+'px Assistant, Arial, sans-serif';x.fillStyle='#7d675d';a.lines.forEach(function(l,i){x.fillText(l,CW/2,y+a.lh*(i+.8))});y+=a.h+22}
    x.font='800 '+b.f+'px Assistant, Arial, sans-serif';x.fillStyle='#3d5a47';b.lines.forEach(function(l,i){x.fillText(l,CW/2,y+b.lh*(i+.8))});
  }
  x.fillStyle='#8a7368';x.font='600 27px Assistant, Arial, sans-serif';x.fillText('הכלי שלי, סוף 2026',CW/2,1268);
  x.font='400 23px Assistant, Arial, sans-serif';x.fillText('מיכל שם טוב | הקפסולה',CW/2,1303);
  return cv;
}
/* רקע הדף: כתמי צבעי מים רכים */
function wash(cv,color){var c=COLORS[color],x=cv.getContext('2d'),w=cv.width,h=cv.height,m=Math.min(w,h),r=rng('bg'+color);x.clearRect(0,0,w,h);
  [[.96,.03,.42,c.base,.34],[.02,.3,.26,'#f3e0c8',.42],[.03,.97,.42,'#cbdcc4',.4],[1,.8,.28,'#dcd2e8',.34]].forEach(function(b){blob(x,r,w*b[0],h*b[1],m*b[2],b[3],b[4])})}
window.Bowl={wash:wash,setButterfly:setButterfly,W:W,H:H,COLORS:COLORS,SHAPES:SHAPES,MOTIFS:MOTIFS,paintBowl:paintBowl,fracture:fracture,buildSprites:buildSprites,drawGold:drawGold,drawCracks:drawCracks,drawPieces:drawPieces,shadow:shadow,card:card,geometry:geometry,hash:hash};
})();
