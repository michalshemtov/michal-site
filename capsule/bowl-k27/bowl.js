/* הקערה שלי: ציור הקערה, השבירה והזהב. הכול קורה בטלפון, שום דבר לא נשלח ולא נשמר. */
(function(){
'use strict';
var W=1000,H=900;
var COLORS={
  rose:{name:'ורוד עתיק',base:'#e6bdb5',deep:'#b0706a',light:'#f7e3dd',ink:'#8a4a4a',wash:'#f3ddd6'},
  sage:{name:'מרווה',base:'#bfcfb4',deep:'#76926e',light:'#e6eedf',ink:'#506b4b',wash:'#e2ebda'},
  lilac:{name:'לילך',base:'#cfc2dd',deep:'#8d7aa7',light:'#ece5f3',ink:'#69557f',wash:'#e8e0ef'},
  peach:{name:'אפרסק',base:'#f4cbad',deep:'#ca8a62',light:'#fce8d8',ink:'#a9623c',wash:'#fae3d3'},
  sand:{name:'חול',base:'#e6d5bf',deep:'#ad8f69',light:'#f6ecdf',ink:'#856743',wash:'#f1e5d5'}
};
var SHAPES={
  deep:{name:'עמוקה',cx:500,cy:330,rx:405,ry:178,D:390,fx:150},
  wide:{name:'רחבה',cx:500,cy:380,rx:445,ry:238,D:290,fx:190},
  wave:{name:'גלית',cx:500,cy:355,rx:415,ry:215,D:340,fx:160,lobes:7,amp:.04},
  cup:{name:'קערית תה',cx:500,cy:270,rx:320,ry:128,D:480,fx:140,round:1}
};
var MOTIFS={branch:'ענף',flowers:'פרחים',dots:'נקודות',plain:'חלקה'};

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
function geometry(shape){
  var s=SHAPES[shape],nz=noise2(hash('hand'+shape)),pt=function(t,k,dy){var R=1+(s.lobes?s.amp*Math.cos(s.lobes*t+.6):0)+.006*nz(Math.cos(t)*2+5,Math.sin(t)*2+5);
    return[s.cx+(s.rx-(k||0))*R*Math.cos(t),s.cy+(s.ry-(k||0)*.8)*R*Math.sin(t)+(dy||0)]};
  var outer=[],inner=[],i,N=140;
  for(i=0;i<N;i++){outer.push(pt(i/N*Math.PI*2));inner.push(pt(i/N*Math.PI*2,17,3))}
  function bez(a,b,c,d,n){var o=[];for(var k=0;k<=n;k++){var t=k/n,m=1-t;o.push([m*m*m*a[0]+3*m*m*t*b[0]+3*m*t*t*c[0]+t*t*t*d[0],m*m*m*a[1]+3*m*m*t*b[1]+3*m*t*t*c[1]+t*t*t*d[1]])}return o}
  var R0=pt(0),L0=pt(Math.PI),by=s.cy+s.D,k1=s.round?.72:.5,k2=s.round?1.75:1.75;
  var right=bez(R0,[R0[0]-(s.round?-4:6),s.cy+s.D*k1],[s.cx+s.fx*k2,by-10],[s.cx+s.fx,by],40);
  var left=bez([s.cx-s.fx,by],[s.cx-s.fx*k2,by-10],[L0[0]+(s.round?-4:6),s.cy+s.D*k1],L0,40);
  var foot=[];for(i=0;i<=24;i++){var t=i/24*Math.PI;foot.push([s.cx+(s.fx-6)*Math.cos(t),by+24+s.fx*.2*Math.sin(t)])}
  var top=[];for(i=1;i<70;i++)top.push(pt(Math.PI+i/70*Math.PI));
  var low=[];for(i=69;i>0;i--)low.push(pt(i/70*Math.PI));
  /* גוף: מהשפה הקדמית ומטה. צללית: הכול יחד */
  var body=right.concat(foot,left,low), sil=right.concat(foot,left,top);
  return{s:s,outer:outer,inner:inner,body:body,sil:sil,by:by,pt:pt,
    ring:function(f,t){var w=s.rx*(1-Math.pow(f,s.round?3.2:2)*(1-s.fx*1.25/s.rx))*.97;return[s.cx+w*Math.cos(t),s.cy+s.D*f*.9+s.ry*(w/s.rx)*Math.sin(t)*(1-.25*f)]}}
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
function leaf(ctx,x,y,ang,len,wd,col,a){ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  for(var k=0;k<2;k++){ctx.fillStyle=rgba(col,a*(k?.55:.75));ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(len*.3,-wd*(k?.7:1),len*.75,-wd*.8,len*(k?.9:1),0);ctx.bezierCurveTo(len*.7,wd*(k?.4:.8),len*.3,wd*(k?.5:.9),0,0);ctx.fill()}
  ctx.strokeStyle=rgba('#ffffff',.35);ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(len*.12,0);ctx.lineTo(len*.8,-1);ctx.stroke();ctx.restore()}
function flower(ctx,x,y,R,col,r){var a0=r()*6;for(var i=0;i<5;i++){var a=a0+i*Math.PI*.4+(r()-.5)*.25;ctx.save();ctx.translate(x,y);ctx.scale(1,.9);ctx.rotate(a);
    for(var k=0;k<2;k++){ctx.fillStyle=rgba(col,k?.28:.34);ctx.beginPath();ctx.ellipse(R*.58,0,R*(k?.36:.48),R*(k?.22:.34),0,0,7);ctx.fill()}ctx.restore()}
  ctx.fillStyle='rgba(255,248,232,.85)';ctx.beginPath();ctx.arc(x,y,R*.17,0,7);ctx.fill();ctx.fillStyle=rgba(col,.8);for(i=0;i<5;i++){ctx.beginPath();ctx.arc(x+(r()-.5)*R*.26,y+(r()-.5)*R*.26,R*.035+1,0,7);ctx.fill()}}
function motif(ctx,g,kind,c,r){
  var i,t,p,q;
  if(kind==='branch'){
    var f=g.s.round?.42:.36,prev=null;ctx.strokeStyle=rgba(c.ink,.6);ctx.lineCap='round';
    for(i=0;i<=60;i++){t=2.86-i/60*2.58;p=g.ring(f+.07*Math.sin(i/60*7),t);if(prev){ctx.lineWidth=2.5+1.6*Math.sin(i/60*Math.PI);ctx.beginPath();ctx.moveTo(prev[0],prev[1]);ctx.lineTo(p[0],p[1]);ctx.stroke()}
      if(prev&&i%4===2){var a=Math.atan2(p[1]-prev[1],p[0]-prev[0]),sd=i%8===2?-1:1,sq=.55+.45*Math.sin(t);leaf(ctx,p[0],p[1],a+sd*(.75+r()*.35),(58+r()*26)*(.6+.4*sq),13+r()*5,i%12===2?c.deep:c.ink,.62)}prev=p}
  }else if(kind==='flowers'){
    [[.3,2.65],[.5,2.2],[.24,1.98],[.52,1.55],[.27,1.3],[.5,.98],[.29,.62],[.55,.52]].forEach(function(z,i){p=g.ring(z[0]+(r()-.5)*.05,z[1]);var R=(i%2?34:48)+r()*8;leaf(ctx,p[0],p[1],r()*6,R*1.25,9,'#7f9470',.5);leaf(ctx,p[0],p[1],r()*6,R*1.1,8,'#7f9470',.45);flower(ctx,p[0],p[1],R,i%3?c.ink:c.deep,r)});
  }else if(kind==='dots'){
    [.2,.36,.52].forEach(function(f,k){var n=15-k*2;for(i=0;i<n;i++){t=.2+(i+(k%2)*.5)/(n)*2.8;if(t>2.95)continue;p=g.ring(f,t);var R=(15-k*2.6)*(.72+.35*Math.sin(t))+r()*2.5;ctx.fillStyle=rgba(c.ink,.42);ctx.beginPath();ctx.ellipse(p[0],p[1],R,R*.95,0,0,7);ctx.fill();ctx.fillStyle=rgba(c.ink,.24);ctx.beginPath();ctx.ellipse(p[0]+2,p[1]+3,R*.7,R*.6,0,0,7);ctx.fill()}});
  }else{
    /* חלקה: זיגוג כהה שנוזל מהשפה */
    var pts=[];for(i=0;i<=90;i++){t=Math.PI-i/90*Math.PI;var nn=noise2(9);pts.push(g.ring(Math.max(.04,.2+.13*nn(i/7,1)+.06*nn(i/3,4)),t))}
    var up=[];for(i=90;i>=0;i--)up.push(g.pt(Math.PI-i/90*Math.PI));
    ctx.fillStyle=rgba(c.deep,.26);poly(ctx,pts.concat(up));ctx.fill();ctx.strokeStyle=rgba(c.deep,.32);ctx.lineWidth=3;ctx.beginPath();pts.forEach(function(q,i){i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.stroke();
  }
}
function paintBowl(d){
  var c=COLORS[d.color],g=geometry(d.shape),s=g.s,cv=mk(W,H),x=cv.getContext('2d'),r=rng('paint'+d.color+d.shape+d.motif),gr;
  /* גוף */
  x.save();poly(x,g.body);x.clip();
  x.fillStyle=c.light;x.fillRect(0,0,W,H);
  gr=x.createLinearGradient(s.cx-s.rx,0,s.cx+s.rx,0);gr.addColorStop(0,rgba(c.base,.75));gr.addColorStop(.28,rgba(c.base,.38));gr.addColorStop(.62,rgba(c.base,.85));gr.addColorStop(1,rgba(c.deep,.62));x.fillStyle=gr;x.fillRect(0,0,W,H);
  gr=x.createLinearGradient(0,s.cy+s.D*.35,0,g.by+40);gr.addColorStop(0,rgba(c.deep,0));gr.addColorStop(1,rgba(c.deep,.42));x.fillStyle=gr;x.fillRect(0,0,W,H);
  blooms(x,r,c.deep,9,[s.cx-s.rx,s.cy,s.rx*2,s.D],.13);blooms(x,r,'#ffffff',5,[s.cx-s.rx,s.cy,s.rx*1.4,s.D],.22);
  motif(x,g,d.motif,c,r);
  gr=x.createLinearGradient(0,g.by-6,0,g.by+26);gr.addColorStop(0,rgba(c.deep,0));gr.addColorStop(.25,rgba(c.deep,.4));gr.addColorStop(1,rgba(c.deep,.12));x.fillStyle=gr;x.fillRect(0,g.by-6,W,60);
  granulate(x,1);
  x.strokeStyle=rgba(c.deep,.2);x.lineWidth=16;poly(x,g.body);x.stroke();x.strokeStyle=rgba(c.deep,.55);x.lineWidth=5;poly(x,g.body);x.stroke();
  x.restore();
  /* שפה */
  x.fillStyle='#fffaf3';poly(x,g.outer);x.fill();x.fillStyle=rgba(c.base,.38);x.fill();
  /* פנים */
  x.save();poly(x,g.inner);x.clip();
  x.fillStyle=c.light;x.fillRect(0,0,W,H);x.fillStyle=rgba(c.base,.55);x.fillRect(0,0,W,H);
  gr=x.createLinearGradient(s.cx-s.rx,s.cy-s.ry,s.cx+s.rx*.6,s.cy+s.ry);gr.addColorStop(0,rgba(c.deep,.62));gr.addColorStop(.45,rgba(c.deep,.24));gr.addColorStop(1,rgba('#ffffff',.3));x.fillStyle=gr;x.fillRect(0,0,W,H);
  x.save();x.translate(s.cx,s.cy+s.ry*.34);x.scale(1,s.ry/s.rx);gr=x.createRadialGradient(0,0,0,0,0,s.rx*.62);gr.addColorStop(0,rgba(c.deep,.3));gr.addColorStop(.7,rgba(c.deep,.2));gr.addColorStop(.9,rgba(c.deep,.3));gr.addColorStop(1,rgba(c.deep,0));x.fillStyle=gr;x.beginPath();x.arc(0,0,s.rx*.62,0,7);x.fill();x.restore();
  blooms(x,r,c.deep,8,[s.cx-s.rx,s.cy-s.ry,s.rx*2,s.ry*2],.12);blooms(x,r,'#ffffff',3,[s.cx,s.cy-s.ry*.3,s.rx*.8,s.ry],.2);
  granulate(x,1);
  x.strokeStyle=rgba(c.deep,.5);x.lineWidth=7;poly(x,g.inner);x.stroke();x.restore();
  x.strokeStyle=rgba(c.deep,.5);x.lineWidth=2.4;poly(x,g.outer);x.stroke();
  /* נצנוץ אור */
  x.lineCap='round';x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=7;x.beginPath();for(var i=0;i<=16;i++){var p=g.pt(2.45-i/16*.75,8,1);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}x.stroke();
  cv.geo=g;return cv;
}

/* ---------- שבירה: כל בחירה היא נקודה, וסביבה חתיכה ---------- */
function seedsFor(d,words,shards){
  var g=geometry(d.shape),s=g.s,out=[],key=d.shape+d.color+d.motif;
  function put(id,named,dmin){var r=rng(key+'|'+id),best=null,bd=-1;for(var k=0;k<90;k++){var x=s.cx+(r()*2-1)*s.rx*.93,y=s.cy-s.ry*.9+r()*(s.ry*.9+s.D+10);if(!inside(g.sil,x-48,y)||!inside(g.sil,x+48,y)||!inside(g.sil,x,y-34)||!inside(g.sil,x,y+38))continue;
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
function shadow(ctx,geo,a){var s=geo.s;ctx.save();ctx.translate(s.cx+16,geo.by+34);ctx.scale(1,.16);var R=s.fx*2.3,g=ctx.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(96,62,44,'+.34*a+')');g.addColorStop(.5,'rgba(96,62,44,'+.17*a+')');g.addColorStop(1,'rgba(96,62,44,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();ctx.restore()}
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
  x.fillStyle='#fdf9f3';x.fillRect(0,0,CW,CH);
  [[90,120,300,c.base,.3],[980,200,260,'#f3cdb8',.3],[1010,1000,250,c.base,.24],[60,980,280,'#f3cdb8',.22],[540,1330,330,c.base,.2],[560,30,240,'#e9dfc8',.4]].forEach(function(b){blob(x,r,b[0],b[1],b[2],b[3],b[4])});granulate(x,.55,0,0,CW,CH);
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
    x.font='800 '+b.f+'px Assistant, Arial, sans-serif';x.fillStyle='#5e2a33';b.lines.forEach(function(l,i){x.fillText(l,CW/2,y+b.lh*(i+.8))});
  }
  x.fillStyle='#8a7368';x.font='600 27px Assistant, Arial, sans-serif';x.fillText('הקערה שלי, סוף 2026',CW/2,1268);
  x.font='400 23px Assistant, Arial, sans-serif';x.fillText('מיכל שם טוב | הקפסולה',CW/2,1303);
  return cv;
}
window.Bowl={W:W,H:H,COLORS:COLORS,SHAPES:SHAPES,MOTIFS:MOTIFS,paintBowl:paintBowl,fracture:fracture,buildSprites:buildSprites,drawGold:drawGold,drawCracks:drawCracks,drawPieces:drawPieces,shadow:shadow,card:card,geometry:geometry,hash:hash};
})();
