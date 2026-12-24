/* הקערה שלי: ציור הקערה, השבירה והזהב. הכול קורה בטלפון, שום דבר לא נשלח ולא נשמר. */
(function(){
'use strict';
var W=1000,H=900;
var COLORS={
  rose:{name:'ורוד עתיק',base:'#ebc8bf',deep:'#bb857b',light:'#f9ebe6',ink:'#a8665a',wash:'#f4e1df'},
  sage:{name:'מרווה',base:'#bfcfb4',deep:'#76926e',light:'#e6eedf',ink:'#506b4b',wash:'#e2ebda'},
  lilac:{name:'לילך',base:'#cfc2dd',deep:'#8d7aa7',light:'#ece5f3',ink:'#69557f',wash:'#e8e0ef'},
  peach:{name:'אפרסק',base:'#f4cbad',deep:'#ca8a62',light:'#fce8d8',ink:'#a9623c',wash:'#fae3d3'},
  sand:{name:'חול',base:'#e6d5bf',deep:'#ad8f69',light:'#f6ecdf',ink:'#856743',wash:'#f1e5d5'}
};
/* לכל קערה צורה משלה וגם מרקם משלה. prof: רוחב הגוף מהשפה (0) ועד הבסיס (1) */
var SHAPES={
  deep:{name:'עמוקה, זיגוג נוזל',tex:'drip',cx:500,cy:335,rx:395,ry:165,D:385,prof:[[1,0],[.985,.2],[.9,.48],[.7,.78],[.4,1]]},
  wide:{name:'רחבה, משיכות מכחול',tex:'brush',cx:500,cy:390,rx:455,ry:235,D:255,prof:[[1,0],[.93,.3],[.76,.62],[.52,1]]},
  wave:{name:'גלית, עם צלעות',tex:'ribs',cx:500,cy:350,rx:410,ry:200,D:345,lobes:9,amp:.055,prof:[[1,0],[.88,.28],[.7,.58],[.5,.84],[.4,1]]},
  cup:{name:'קערית תה, חימר מנומר',tex:'speck',cx:500,cy:270,rx:300,ry:112,D:475,prof:[[1,0],[1.03,.3],[1.02,.62],[.86,.87],[.5,1]]},
  facet:{name:'מצולעת',tex:'facet',cx:500,cy:330,rx:420,ry:185,D:380,sides:8,prof:[[1,0],[.84,.36],[.62,.74],[.42,1]]},
  moon:{name:'עגולה, עננים',tex:'cloud',cx:500,cy:290,rx:262,ry:92,D:430,prof:[[1,0],[1.3,.13],[1.5,.4],[1.38,.7],[.98,.92],[.6,1]]}
};
var MOTIFS={butterfly:'פרפרים',flowers:'פרחים',dots:'נקודות',plain:'בלי ציור'};
var FLY=null;function setButterfly(im){FLY=im}

/* אקראיות קבועה: אותן מילים, אותה קערה */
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
function geometry(shape){
  if(geos[shape])return geos[shape];
  var s=SHAPES[shape],nz=noise2(hash('hand'+shape)),P=s.prof,seg=Math.PI*2/(s.sides||1);
  function R(t,f){var k=1;if(s.lobes)k=1+s.amp*(1-(f||0)*.75)*Math.cos(s.lobes*t);
    if(s.sides){var u=((t%seg)+seg)%seg-seg/2;k=1+(Math.cos(seg/2)/Math.cos(u)-1)*(1-(f||0)*.25)}
    return k+.006*nz(Math.cos(t)*2+5,Math.sin(t)*2+5)}
  function wd(f){f=Math.max(0,Math.min(1,f));for(var i=0;i<P.length-2&&f>P[i+1][1];)i++;var p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],h=p2[1]-p1[1],t=(f-p1[1])/h;
    var m1=(p2[0]-p0[0])/((p2[1]-p0[1])||1)*h,m2=(p3[0]-p1[0])/((p3[1]-p1[1])||1)*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p1[0]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[0]+(t3-t2)*m2}
  var pt=function(t,k,dy){var r=R(t);return[s.cx+(s.rx-(k||0))*r*Math.cos(t),s.cy+(s.ry-(k||0)*.8)*r*Math.sin(t)+(dy||0)]};
  var ring=function(f,t){var w=wd(f),r=R(t,f);return[s.cx+s.rx*w*r*Math.cos(t),s.cy+s.D*f+s.ry*w*(1-.45*f)*r*Math.sin(t)]};
  var by=s.cy+s.D,fx=s.rx*wd(1),mx=0,i,N=160,outer=[],inner=[],right=[],left=[],foot=[],top=[],low=[];
  for(i=0;i<N;i++){outer.push(pt(i/N*Math.PI*2));inner.push(pt(i/N*Math.PI*2,17,3))}
  for(i=0;i<=50;i++){var a=ring(i/50,0),b=ring(i/50,Math.PI);right.push(a);left.unshift(b);mx=Math.max(mx,a[0]-s.cx)}
  for(i=0;i<=24;i++){var t=i/24*Math.PI;foot.push([s.cx+(fx-6)*Math.cos(t),by+26+fx*.2*Math.sin(t)])}
  for(i=1;i<80;i++){top.push(pt(Math.PI+i/80*Math.PI));low.unshift(pt(i/80*Math.PI))}
  return geos[shape]={s:s,mx:mx,fx:fx,outer:outer,inner:inner,body:right.concat(foot,left,low),sil:right.concat(foot,left,top),by:by,pt:pt,ring:ring};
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
/* הפרפר של מיכל, בצבעי המים המקוריים שלו */
function fly(ctx,x,y,w,ang){if(!FLY)return;var h=w*FLY.height/FLY.width;ctx.save();ctx.translate(x,y);ctx.scale(1,.94);ctx.rotate(ang);
  ctx.save();ctx.scale(1,h/w);var g=ctx.createRadialGradient(0,0,0,0,0,w*.62);g.addColorStop(0,'rgba(255,252,246,.8)');g.addColorStop(.62,'rgba(255,252,246,.55)');g.addColorStop(1,'rgba(255,252,246,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,w*.62,0,7);ctx.fill();ctx.restore();
  ctx.globalAlpha=.9;ctx.drawImage(FLY,-w/2,-h/2,w,h);ctx.restore()}
var SPOTS={deep:[[.36,2.2,128],[.46,1.5,190],[.34,.86,124]],wide:[[.5,1.57,104]],wave:[[.36,2.14,112],[.4,1.57,172],[.36,1,108]],cup:[[.24,2.2,124],[.5,1.35,186],[.17,.95,104]],facet:[[.36,2.16,120],[.42,1.57,176],[.36,.98,116]],moon:[[.34,2.16,146],[.52,1.45,214],[.26,.9,128]]};
/* פרפרים בפנים הקערה: מיקום ביחס למרכז, גודל וזווית */
var IN={deep:[[.42,-.2,122,.22]],wide:[[-.46,.02,158,-.28],[.06,.42,214,.08],[.5,-.24,140,.3]],wave:[[.42,-.16,122,.22]],facet:[[.4,-.12,124,.22]]};
function motif(ctx,g,kind,c,r,shape){
  var i,t,p;
  if(kind==='butterfly')SPOTS[shape].forEach(function(z,i){p=g.ring(z[0],z[1]);fly(ctx,p[0],p[1],z[2],[-.3,.1,.34][i])});
  else if(kind==='flowers')[[.2,2.72],[.46,2.36],[.2,2.05],[.48,1.72],[.22,1.44],[.47,1.12],[.2,.86],[.44,.62],[.18,.36]].forEach(function(z,i){p=g.ring(z[0]+(r()-.5)*.05,z[1]);flower(ctx,p[0],p[1],(i%2?46:62)+r()*8,['#c67f78',c.ink,'#d29a5c'][i%3],r)});
  else if(kind==='dots')[.16,.32,.48,.64].forEach(function(f,k){var n=15-k*2;for(i=0;i<n;i++){t=.16+(i+(k%2)*.5)/n*2.86;if(t>2.98)continue;p=g.ring(f,t);var q=(17-k*2.6)*(.62+.45*Math.sin(t))+r()*2.5;ctx.fillStyle=rgba(k%2?'#fffaf0':c.ink,k%2?.75:.5);ctx.beginPath();ctx.ellipse(p[0],p[1],q,q*.95,0,0,7);ctx.fill();if(!(k%2)){ctx.fillStyle=rgba(c.ink,.25);ctx.beginPath();ctx.ellipse(p[0]+2,p[1]+3,q*.7,q*.6,0,0,7);ctx.fill()}}});
}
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
  brush:{body:function(x,g,c,r,B){
    x.fillStyle='#fbf3e8';x.fillRect(0,0,W,H);
    for(var i=0;i<95;i++){var f=r()*.98,t0=r()*2.6,t1=Math.min(Math.PI,t0+.5+r()*2),w=3+r()*r()*20;x.lineCap='butt';x.strokeStyle=rgba(i%5?(i%3?c.base:c.deep):'#ffffff',i%5?(i%3?.5:.34):.6);x.lineWidth=w;var o=[];for(var k=0;k<=24;k++)o.push(g.ring(f+.012*Math.sin(k*.6+i),t0+(t1-t0)*k/24));path(x,o);x.stroke()}},
    inside:function(x,g,c,r){var s=g.s;for(var i=0;i<80;i++){var q=.12+r()*.9,t0=r()*6.28,t1=t0+.6+r()*2.6;x.strokeStyle=rgba(i%5?(i%3?c.base:c.deep):'#ffffff',i%5?(i%3?.5:.3):.55);x.lineWidth=3+r()*r()*18;x.beginPath();x.ellipse(s.cx,s.cy+s.ry*.2*(1-q),s.rx*q,s.ry*q,0,t0,t1);x.stroke()}}},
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
  facet:{hard:1,body:function(x,g,c,r,B){
    x.fillStyle=c.light;x.fillRect(0,0,W,H);var n=g.s.sides,sh=[.16,.72,.3,.95],k;
    for(k=0;k<n/2;k++){var t0=Math.PI*k/(n/2),t1=Math.PI*(k+1)/(n/2),P=band(g,0,1.02,t0,t1,10);x.save();path(x,P,1);x.clip();x.fillStyle=rgba(c.base,.35+.5*sh[(k+1)%4]);x.fillRect(0,0,W,H);x.fillStyle=rgba(c.deep,.3*sh[(k+3)%4]);x.fillRect(0,0,W,H);blooms(x,r,k%2?'#ffffff':c.deep,3,[P[5][0]-150,g.s.cy,300,g.s.D],.18);x.restore()}
    for(k=1;k<n/2;k++){var l=[];for(var q=0;q<=20;q++)l.push(g.ring(q/20*1.02,Math.PI*k/(n/2)));x.strokeStyle='rgba(255,252,245,.8)';x.lineWidth=7;path(x,l);x.stroke();x.strokeStyle=rgba(c.deep,.45);x.lineWidth=2;x.save();x.translate(4,0);path(x,l);x.stroke();x.restore()}},
    inside:function(x,g,c){var s=g.s,n=s.sides,b=[],k;for(k=0;k<n;k++){var p=g.pt(k*2*Math.PI/n,17,3);b.push([p,[s.cx+(p[0]-s.cx)*.42,s.cy+s.ry*.3+(p[1]-s.cy)*.38]])}
      for(k=0;k<n;k++){var u=b[k],v=b[(k+1)%n];x.fillStyle=rgba(k%2?c.deep:'#ffffff',k%2?.17:.2);path(x,[u[0],v[0],v[1],u[1]],1);x.fill();x.strokeStyle='rgba(255,252,245,.6)';x.lineWidth=4;path(x,u);x.stroke()}x.fillStyle=rgba(c.deep,.16);path(x,b.map(function(z){return z[1]}),1);x.fill()}},
  cloud:{body:function(x,g,c,r,B){
    var o={'#ebc8bf':'#f2d9b4','#bfcfb4':'#eadfb0','#cfc2dd':'#f0cbd0','#f4cbad':'#ecc0c0','#e6d5bf':'#cfd6bd'}[c.base]||'#f2d3a8';
    x.fillStyle='#fdf7ee';x.fillRect(0,0,W,H);for(var i=0;i<13;i++)blob(x,r,B[0]+r()*B[2],B[1]+r()*B[3],80+r()*150,[c.base,o,c.deep,c.base][i%4],[.62,.6,.26,.5][i%4]);blooms(x,r,'#ffffff',5,B,.5)}}
};
function paintBowl(d,k){
  k=k||1;var c=COLORS[d.color],g=geometry(d.shape),s=g.s,T=TEX[s.tex],cv=mk(W*k,H*k),x=cv.getContext('2d'),r=rng('paint'+d.color+d.shape),gr,sh=T.clay?'#a08062':c.deep,B=[s.cx-g.mx,s.cy,g.mx*2,s.D+60];x.scale(k,k);
  /* גוף */
  x.save();poly(x,g.body);x.clip();T.body(x,g,c,r,B);
  motif(x,g,d.motif,c,rng('m'+d.shape),d.shape);
  /* נפח: אור משמאל, צל מימין ולמטה */
  gr=x.createLinearGradient(s.cx-g.mx,0,s.cx+g.mx,0);gr.addColorStop(0,rgba(sh,.28));gr.addColorStop(.14,rgba(sh,.06));gr.addColorStop(.3,'rgba(255,255,255,.24)');gr.addColorStop(.5,rgba(sh,.02));gr.addColorStop(1,rgba(sh,.46));x.fillStyle=gr;x.fillRect(0,0,W,H);
  gr=x.createLinearGradient(0,s.cy+s.D*.45,0,g.by+40);gr.addColorStop(0,rgba(sh,0));gr.addColorStop(1,rgba(sh,.3));x.fillStyle=gr;x.fillRect(0,0,W,H);
  gr=x.createLinearGradient(0,g.by-4,0,g.by+30);gr.addColorStop(0,rgba(c.deep,0));gr.addColorStop(.25,rgba(c.deep,.4));gr.addColorStop(1,rgba(c.deep,.12));x.fillStyle=gr;x.fillRect(s.cx-g.fx-2,g.by-4,g.fx*2+4,70);
  granulate(x,T.clay?1.0:.8);
  x.strokeStyle=rgba(c.deep,.18);x.lineWidth=14;poly(x,g.body);x.stroke();x.strokeStyle=rgba(c.deep,.55);x.lineWidth=5;poly(x,g.body);x.stroke();x.restore();
  /* שפה */
  x.fillStyle='#fffaf3';poly(x,g.outer);x.fill();x.fillStyle=rgba(c.base,.34);x.fill();
  /* פנים */
  x.save();poly(x,g.inner);x.clip();x.fillStyle=c.light;x.fillRect(0,0,W,H);x.fillStyle=rgba(c.base,.5);x.fillRect(0,0,W,H);
  if(s.tex!=='facet'){x.save();x.translate(s.cx,s.cy+s.ry*.34);x.scale(1,s.ry/s.rx);gr=x.createRadialGradient(0,0,0,0,0,s.rx*.62);gr.addColorStop(0,rgba(c.deep,.28));gr.addColorStop(.7,rgba(c.deep,.18));gr.addColorStop(.9,rgba(c.deep,.26));gr.addColorStop(1,rgba(c.deep,0));x.fillStyle=gr;x.beginPath();x.arc(0,0,s.rx*.62,0,7);x.fill();x.restore()}
  var I=[s.cx-s.rx,s.cy-s.ry,s.rx*2,s.ry*2];if(s.tex!=='brush'&&s.tex!=='facet'){blooms(x,r,c.deep,6,I,.12);blooms(x,r,'#ffffff',3,I,.22)}
  if(T.inside)T.inside(x,g,c,r);
  if(d.motif==='butterfly')(IN[d.shape]||[]).forEach(function(z){fly(x,s.cx+s.rx*z[0],s.cy+s.ry*z[1],z[2],z[3])});
  if(d.shape==='wide'&&d.motif==='flowers'){var q=rng('in');[[-.52,-.05,58],[-.2,.45,72],[.2,.02,50],[.5,.36,62],[.55,-.3,46]].forEach(function(z,i){flower(x,s.cx+s.rx*z[0],s.cy+s.ry*z[1],z[2],['#c67f78',c.ink,'#d29a5c'][i%3],q)})}
  if(d.shape==='wide'&&d.motif==='dots')for(var u=0;u<3;u++)for(var v=0;v<26-u*7;v++){var a=v/(26-u*7)*6.283,e=.84-u*.17;x.fillStyle=rgba(u%2?'#fffaf0':c.ink,u%2?.75:.45);x.beginPath();x.ellipse(s.cx+s.rx*e*Math.cos(a),s.cy+8+s.ry*e*Math.sin(a),13-u*2,9-u,0,0,7);x.fill()}
  gr=x.createLinearGradient(s.cx-s.rx,s.cy-s.ry,s.cx+s.rx*.6,s.cy+s.ry);gr.addColorStop(0,rgba(c.deep,.6));gr.addColorStop(.45,rgba(c.deep,.2));gr.addColorStop(1,'rgba(255,255,255,.24)');x.fillStyle=gr;x.fillRect(0,0,W,H);
  granulate(x,.8);x.strokeStyle=rgba(c.deep,.5);x.lineWidth=7;poly(x,g.inner);x.stroke();x.restore();
  x.strokeStyle=rgba(c.deep,.5);x.lineWidth=2.4;poly(x,g.outer);x.stroke();
  x.lineCap='round';x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=7;x.beginPath();for(var i=0;i<=16;i++){var p=g.pt(2.45-i/16*.75,8,1);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}x.stroke();
  cv.geo=g;return cv;
}

/* ---------- שבירה: כל בחירה היא נקודה, וסביבה חתיכה ---------- */
function seedsFor(d,words,shards){
  var g=geometry(d.shape),s=g.s,out=[],key=d.shape+d.color+d.motif;
  function put(id,named,dmin){var r=rng(key+'|'+id),best=null,bd=-1;for(var k=0;k<90;k++){var x=s.cx+(r()*2-1)*g.mx*.93,y=s.cy-s.ry*.9+r()*(s.ry*.9+s.D+10);if(!inside(g.sil,x-48,y)||!inside(g.sil,x+48,y)||!inside(g.sil,x,y-34)||!inside(g.sil,x,y+38))continue;
      var m=1e9;out.forEach(function(o){m=Math.min(m,Math.hypot(o.x-x,(o.y-y)*1.15))});if(m>=dmin){best=[x,y];break}if(m>bd){bd=m;best=[x,y]}}
    out.push({x:best[0],y:best[1],text:named?id:null})}
  put('__base',false,0);
  words.forEach(function(w,i){put(w,true,i<5?250:i<9?200:165)});
  for(var i=0;i<shards;i++)put('__s'+i+words.join('·'),false,115);
  return out;
}
function fracture(d,words,shards){
  var g=geometry(d.shape),seeds=seedsFor(d,words,shards),n=seeds.length,all=seeds.slice(),i,j,k;
  var sd=hash(d.shape+d.color+d.motif),n1=noise2(sd%9973),n2=noise2(sd%7919+3);
  function warp(p){var x=p[0],y=p[1];return[x+n1(x/210,y/210)*24+n1(x/72,y/72)*10+n1(x/26,y/26)*4.2,y+n2(x/210,y/210)*24+n2(x/72,y/72)*10+n2(x/26,y/26)*4.2]}
  for(i=0;i<14;i++){var a=i/14*Math.PI*2;all.push({x:500+2600*Math.cos(a),y:450+2600*Math.sin(a),ghost:1})}
  var edges=[],cells=seeds.map(function(s,i){return{i:i,x:s.x,y:s.y,text:s.text,edges:[],seams:[]}});
  for(i=0;i<n;i++)for(j=i+1;j<all.length;j++){
    var A=all[i],B=all[j],mx=(A.x+B.x)/2,my=(A.y+B.y)/2,dx=-(B.y-A.y),dy=B.x-A.x,L=Math.hypot(dx,dy);dx/=L;dy/=L;
    var t0=-9000,t1=9000;
    for(k=0;k<all.length&&t0<t1;k++){if(k===i||k===j)continue;var C=all[k],nx=C.x-A.x,ny=C.y-A.y,cc=(C.x*C.x+C.y*C.y-A.x*A.x-A.y*A.y)/2,q=nx*dx+ny*dy,v=cc-(nx*mx+ny*my);
      if(Math.abs(q)<1e-9){if(v<0)t1=t0-1}else if(q>0)t1=Math.min(t1,v/q);else t0=Math.max(t0,v/q)}
    if(t1-t0<.5)continue;
    var P=[mx+dx*t0,my+dy*t0],Q=[mx+dx*t1,my+dy*t1],len=t1-t0,m=Math.max(1,Math.min(260,Math.ceil(len/8))),line=[];
    for(k=0;k<=m;k++)line.push(warp([P[0]+(Q[0]-P[0])*k/m,P[1]+(Q[1]-P[1])*k/m]));
    var e={a:i,b:B.ghost?-1:j,line:line,mid:[(P[0]+Q[0])/2,(P[1]+Q[1])/2]};
    cells[i].edges.push(e);if(!B.ghost)cells[j].edges.push(e);
    if(!B.ghost){var run=[],best=[];line.forEach(function(p){if(inside(g.sil,p[0],p[1]))run.push(p);else{if(run.length>best.length)best=run;run=[]}});if(run.length>best.length)best=run;
      if(best.length>1){var sm={a:i,b:j,pts:best.map(function(p){return{x:p[0],y:p[1],on:false,v:0}}),done:false,w:.75+rng(sd+i*31+j)()*.6};edges.push(sm);cells[i].seams.push(sm);cells[j].seams.push(sm)}}
  }
  cells.forEach(function(c){
    var es=c.edges.map(function(e){var a=Math.atan2(e.mid[1]-c.y,e.mid[0]-c.x),l=e.line,p=l[0],q=l[l.length-1],cr=(p[0]-c.x)*(q[1]-c.y)-(p[1]-c.y)*(q[0]-c.x);return{a:a,l:cr>=0?l:l.slice().reverse()}}).sort(function(u,v){return u.a-v.a});
    c.poly=[];es.forEach(function(e){c.poly=c.poly.concat(e.l)});
  });
  return{geo:g,cells:cells,seams:edges,seed:sd};
}
function buildSprites(fr,bowl){
  var g=fr.geo,r=rng(fr.seed+fr.cells.length);
  fr.cells.forEach(function(c){
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;c.poly.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
    x0=Math.max(0,Math.floor(x0)-2);y0=Math.max(0,Math.floor(y0)-2);x1=Math.min(W,Math.ceil(x1)+2);y1=Math.min(H,Math.ceil(y1)+2);
    var cv=mk(x1-x0,y1-y0),x=cv.getContext('2d');x.translate(-x0,-y0);poly(x,c.poly);x.clip();x.drawImage(bowl,0,0);
    var ed=mk(cv.width,cv.height),y=ed.getContext('2d');y.drawImage(cv,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#c9ae93';y.fillRect(0,0,ed.width,ed.height);
    c.spr=cv;c.edge=ed;c.bx=x0;c.by=y0;
    var dx=c.x-500,dy=c.y-470,l=Math.hypot(dx,dy)||1;c.dx=dx/l;c.dy=dy/l;c.far=Math.min(1,l/330);c.rot=(r()-.5)*2;c.loose=1;
  });
}
/* ---------- זהב ---------- */
function goldFill(ctx,shift){var g=ctx.createLinearGradient(shift*400-200,0,shift*400+900,800),s=['#b98228','#e9c566','#fbeaa8','#d3a03c','#a87322','#e2b852','#fdf0bd','#c8932f','#e9c566','#a87322'];s.forEach(function(c,i){g.addColorStop(i/(s.length-1),c)});return g}
function drawGold(ctx,fr,shift){
  var n=noise2(fr.seed%4999+1),pass,W0=11.5;
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(pass=0;pass<3;pass++){
    ctx.strokeStyle=pass===0?'rgba(112,70,18,.62)':pass===1?goldFill(ctx,shift||0):'rgba(255,249,220,.85)';
    fr.seams.forEach(function(sm){for(var i=1;i<sm.pts.length;i++){var a=sm.pts[i-1],b=sm.pts[i],v=Math.min(a.v,b.v);if(v<=.02)continue;
      var wd=W0*sm.w*(1+.34*n(b.x/38,b.y/38))*(.35+.65*v);
      if(pass===2&&n(b.x/30+9,b.y/30)<-.12)continue;
      ctx.lineWidth=pass===0?wd+3.4:pass===1?wd:wd*.2;var o=pass===2?-wd*.2:pass===0?1.2:0;
      ctx.beginPath();ctx.moveTo(a.x+o,a.y+o);ctx.lineTo(b.x+o,b.y+o);ctx.stroke()}});
  }
  /* טיפות זהב ליד הסדק */
  ctx.fillStyle=goldFill(ctx,shift||0);
  fr.seams.forEach(function(sm,k){for(var i=3;i<sm.pts.length-2;i+=5){var p=sm.pts[i];if(p.v<.9)continue;var q=n(p.x/3+k,p.y/3);if(q>.35){ctx.beginPath();ctx.arc(p.x+n(i,k)*26,p.y+n(k,i)*26,1.3+q*2.6,0,7);ctx.fill()}}});
  ctx.restore();
}
function drawCracks(ctx,fr,prog){
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  [['rgba(255,255,255,.65)',2.4,1.8],['rgba(74,45,36,.82)',3.1,0]].forEach(function(z){ctx.strokeStyle=z[0];ctx.lineWidth=z[1];fr.seams.forEach(function(sm){var m=Math.max(2,Math.ceil(sm.pts.length*(prog==null?1:prog)));ctx.beginPath();for(var i=0;i<m&&i<sm.pts.length;i++){var p=sm.pts[i];i?ctx.lineTo(p.x+z[2],p.y+z[2]):ctx.moveTo(p.x+z[2],p.y+z[2])}ctx.stroke()})});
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
function wrap(ctx,text,max){var out=[],line='';text.split(/\s+/).forEach(function(w){
    while(ctx.measureText(w).width>max){var k=w.length;while(k>1&&ctx.measureText(w.slice(0,k)).width>max)k--;if(line){out.push(line);line=''}out.push(w.slice(0,k));w=w.slice(k)}
    var t=line?line+' '+w:w;if(line&&ctx.measureText(t).width>max){out.push(line);line=w}else line=t});if(line)out.push(line);return out}
function fit(ctx,text,wt,max,hMax,big,small){var f,l,lh;for(f=big;f>=small;f-=2){ctx.font=wt+' '+f+'px Assistant, Arial, sans-serif';l=wrap(ctx,text,max);lh=f*1.2;if(l.length*lh<=hMax)break}
  /* איזון שורות: בלי מילה בודדת בסוף */
  if(l.length>1){var lo=max*.5,hi=max;for(var i=0;i<12;i++){var m=(lo+hi)/2;if(wrap(ctx,text,m).length<=l.length)hi=m;else lo=m}l=wrap(ctx,text,hi)}
  return{f:f,lines:l,lh:lh,h:l.length*lh}}
function card(o){ /* o: bowl, fr, color, mode, crack, vegam */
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
    b=fit(x,o.vegam,800,920,room-(a?a.h+22:0),crack?62:70,30);
    var tot=b.h+(a?a.h+22:0);y=top+(room-tot)/2;
    if(a){x.font='500 '+a.f+'px Assistant, Arial, sans-serif';x.fillStyle='#7d675d';a.lines.forEach(function(l,i){x.fillText(l,CW/2,y+a.lh*(i+.8))});y+=a.h+22}
    x.font='800 '+b.f+'px Assistant, Arial, sans-serif';x.fillStyle='#3d5a47';b.lines.forEach(function(l,i){x.fillText(l,CW/2,y+b.lh*(i+.8))});
  }
  x.fillStyle='#8a7368';x.font='600 27px Assistant, Arial, sans-serif';x.fillText('הקערה שלי, סוף 2026',CW/2,1268);
  x.font='400 23px Assistant, Arial, sans-serif';x.fillText('מיכל שם טוב | הקפסולה',CW/2,1303);
  return cv;
}
/* רקע הדף: כתמי צבעי מים רכים */
function wash(cv,color){var c=COLORS[color],x=cv.getContext('2d'),w=cv.width,h=cv.height,m=Math.min(w,h),r=rng('bg'+color);x.clearRect(0,0,w,h);
  [[.96,.03,.42,c.base,.34],[.02,.3,.26,'#f3e0c8',.42],[.03,.97,.42,'#cbdcc4',.4],[1,.8,.28,'#dcd2e8',.34]].forEach(function(b){blob(x,r,w*b[0],h*b[1],m*b[2],b[3],b[4])})}
window.Bowl={wash:wash,setButterfly:setButterfly,W:W,H:H,COLORS:COLORS,SHAPES:SHAPES,MOTIFS:MOTIFS,paintBowl:paintBowl,fracture:fracture,buildSprites:buildSprites,drawGold:drawGold,drawCracks:drawCracks,drawPieces:drawPieces,shadow:shadow,card:card,geometry:geometry,hash:hash};
})();
