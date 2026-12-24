/* מתנת הקפסולה: ציור הכלי, השבירה והזהב. הכול קורה בטלפון, שום דבר לא נשלח ולא נשמר. */
(function(){
'use strict';
var W=1000,H=900;
/* הצבעים לבחירה. base: העיגול והרקע. p,c: לאן הולכים הצבע והקרם של הציור */
var COLORS={
  rose:{name:'ורוד עתיק',base:'#e3b6b4',p:[212,150,150],c:[240,221,205]},
  peach:{name:'אפרסק',base:'#f5c8a4',p:[241,182,140],c:[251,230,205]},
  butter:{name:'צהוב חמאה',base:'#f1dfa0',p:[236,212,138],c:[250,241,208]},
  sage:{name:'מרווה',base:'#b7ccab',p:[154,178,143],c:[234,230,208]},
  lilac:{name:'לילך',base:'#d3bdd4',p:[194,166,192],c:[239,228,224]},
  stone:{name:'אפור אבן',base:'#c3c3bf',p:[168,168,165],c:[231,229,223]},
  plum:{name:'שזיף בהיר',base:'#c39db3',p:[168,122,146],c:[234,217,220]},
  terra:{name:'טרקוטה',base:'#dc9c80',p:[206,132,106],c:[243,219,200]},
  sand:{name:'חול',base:'#e2d0b0',p:[210,186,150],c:[243,232,212]},
  mocha:{name:'מוקה',base:'#b79d8a',p:[160,128,106],c:[229,214,198]}
};
/* הכלים המצוירים. n: השם, f: לשון נקבה, color: הצבע שבו הכלי צויר (הוא נשאר בלי עיבוד). p,c: הצבע והקרם שיש בציור עצמו.
   hd: עד איזה חצי עובי משהו הוא ידית. fly: הפרפרים שבציור (מרכז ורדיוס, ביחס לתמונה), כדי שסדק לא ירוץ על השוליים שלהם */
var SHAPES={
  pitcher:{n:'קנקן',color:'rose',src:'kankan.webp',p:[204,140,132],c:[241,224,208],hd:11,ax:1,z:[.27,.92,.045],fly:[[.578,.322,.058],[.186,.546,.064],[.584,.762,.064]]},
  jug:{n:'כד',color:'sage',src:'kad.webp',p:[171,177,130],c:[230,216,188],hd:5,z:[.165,.95,.03],zt:.27,fly:[[.661,.236,.065],[.211,.417,.073],[.695,.631,.077]]},
  deep:{n:'קערה',f:1,color:'peach',src:'keara.webp',p:[230,163,136],c:[242,223,202],z:[.27,.88,.06],fly:[[.220,.475,.060],[.720,.329,.062],[.555,.710,.060]]},
  tray:{n:'מגש',color:'lilac',src:'magash.webp',p:[198,171,184],c:[224,207,193],hd:5,z:[.16,.84,0],flat:[.105,.895],fly:[[.259,.451,.043],[.667,.285,.043],[.513,.705,.043]]},
  cup:{n:'ספל',color:'sand',src:'sefel.webp',p:[218,177,139],c:[240,225,208],hd:11,mix:.35,ax:1,z:[.2,.88,.06],fly:[[.170,.448,.057],[.575,.300,.062],[.409,.739,.062]]},
  vase:{n:'אגרטל',color:'terra',src:'agartal.webp',p:[206,138,116],c:[240,222,204],z:[.07,.95,.03],zt:.36,fly:[[.232,.557,.081],[.660,.394,.077],[.749,.746,.081]]}
};

/* הדוגמאות המובלטות. הפרפרים הם הציור המקורי; השאר נבנות על בסיס נקי (name-clean.webp) */
var MOTIFS={butterfly:'פרפרים',dots:'נקודות',waves:'גלים',stripes:'פסים',flowers:'פרחים',plain:'חלק'};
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
/* כלי מציור מוכן: קו המתאר נקרא מהשקיפות של התמונה עצמה */
function rasterGeo(shape){var s=SHAPES[shape],im=s.im,k=Math.min(920/im.width,690/im.height),w=im.width*k,h=im.height*k,x=500-w/2,y=Math.min(800-h,480-h/2+40),Q=4,mw=W/Q,mh=H/Q,m=mk(mw,mh),c=m.getContext('2d'),d,i,j,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,b0=1e9,b1=-1e9;
  c.drawImage(im,x/Q,y/Q,w/Q,h/Q);d=c.getImageData(0,0,mw,mh).data;
  function on(i,j){return i>=0&&j>=0&&i<mw&&j<mh&&d[(j*mw+i)*4+3]>110}
  for(j=0;j<mh;j++)for(i=0;i<mw;i++)if(on(i,j)){x0=Math.min(x0,i);x1=Math.max(x1,i);y0=Math.min(y0,j);y1=Math.max(y1,j)}
  for(j=y1-3;j<=y1;j++)for(i=x0;i<=x1;i++)if(on(i,j)){b0=Math.min(b0,i);b1=Math.max(b1,i)}
  s.cx=(b0+b1)/2*Q;return geos[shape]={s:s,at:[x,y,w,h],mx:(x1-x0)/2*Q,fx:(b1-b0)/2*Q,box:[x0*Q,y0*Q,(x1-x0)*Q,(y1-y0)*Q],by:y1*Q-44,has:function(x,y){return on(Math.floor(x/Q),Math.floor(y/Q))}}}
function geometry(shape){return geos[shape]||rasterGeo(shape)}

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
function granulate(ctx,a,x,y,w,h){ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation='multiply';ctx.fillStyle=ctx.createPattern(getGrain(),'repeat');ctx.fillRect(x||0,y||0,w||W,h||H);ctx.restore()}

/* שינוי צבע: מטריצה אחת שמעבירה את הצבע של הציור לצבע שנבחר, את הקרם לקרם שמתאים לו, ומשאירה לבן לבן. כך הכתמים, הברק והפרפרים נשמרים.
   mix: בספל הצבע והקרם קרובים מדי, אז רוב השינוי הולך לפי הבהירות */
function matrix(S,T){
  var a=S.p,b=S.c,w=[255,255,255],P=T.p,C=T.c;
  function det(x,y,z){return x[0]*(y[1]*z[2]-y[2]*z[1])-y[0]*(x[1]*z[2]-x[2]*z[1])+z[0]*(x[1]*y[2]-x[2]*y[1])}
  function cross(x,y){return[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]}
  if(S.mix){var l=function(q){return .299*q[0]+.587*q[1]+.114*q[2]},t=(l(b)-l(a))/(255-l(a));C=C.map(function(v,i){return S.mix*v+(1-S.mix)*(P[i]+(255-P[i])*t+(b[i]-a[i]-(255-a[i])*t)*.4)})}
  var d=det(a,b,w),R=[cross(b,w),cross(w,a),cross(a,b)],M=[];
  for(var i=0;i<3;i++)for(var j=0;j<3;j++)M.push((P[i]*R[0][j]+C[i]*R[1][j]+255*R[2][j])/d);
  return M}
function tintTo(cv,S,color){if(color===S.color)return;var M=matrix(S,COLORS[color]),x=cv.getContext('2d'),I=x.getImageData(0,0,cv.width,cv.height),a=I.data,n=a.length,i,r,g,b;
  for(i=0;i<n;i+=4)if(a[i+3]){r=a[i];g=a[i+1];b=a[i+2];a[i]=M[0]*r+M[1]*g+M[2]*b;a[i+1]=M[3]*r+M[4]*g+M[5]*b;a[i+2]=M[6]*r+M[7]*g+M[8]*b}
  x.putImageData(I,0,0)}
/* ---------- דוגמאות מובלטות ----------
   הדוגמה מצוירת כמפת גובה שעוקבת אחרי הגוף, ואז מוארת מלמעלה משמאל, באותו צבע של הכלי */
/* המרכז וחצי הרוחב של הגוף בכל גובה, בלי הידיות */
function profile(g){if(g.pf)return g.pf;var an=anatomy(g),y0=g.at[1],h=g.at[3],o=[],i,x,y,S=g.s;
  for(i=0;i<=60;i++){y=y0+h*i/60;var a=1e9,b=-1e9;for(x=2;x<W;x+=4)if(an.body(x,Math.min(y,y0+h-6))){a=Math.min(a,x);b=Math.max(b,x)}o.push(a<b?[a,b]:o[i-1]||[g.at[0],g.at[0]+g.at[2]])}
  /* קפיצה קטנה ליד חיבור של ידית מתיישרת */
  function med(k){var v=o.map(function(p){return p[k]});return v.map(function(q,i){var w=v.slice(Math.max(0,i-4),i+5).sort(function(a,b){return a-b});return w[w.length>>1]}).map(function(q,i,u){var w=u.slice(Math.max(0,i-2),i+3);return w.reduce(function(a,b){return a+b},0)/w.length})}
  var L=med(0),R=med(1);
  /* ידית מצד ימין: הצד השמאלי מכתיב, סביב הציר של הבסיס */
  if(S.ax)R=L.map(function(q){return 2*S.cx-q});
  if(S.flat){L=L.map(function(){return g.at[0]+g.at[2]*S.flat[0]});R=R.map(function(){return g.at[0]+g.at[2]*S.flat[1]})}
  return g.pf=function(v){var q=Math.max(0,Math.min(59.999,v*60)),i=q|0,f=q-i;return[(L[i]+(L[i+1]-L[i])*f+R[i]+(R[i+1]-R[i])*f)/2,(R[i]+(R[i+1]-R[i])*f-L[i]-(L[i+1]-L[i])*f)/2]}}
/* נקודה על הכלי: t מצד לצד (-1 עד 1, לפי הזווית), v מלמעלה למטה. מחזיר מקום וכמה הוא פונה אלינו */
function onBody(g,t,v){var S=g.s,p=profile(g)(v),fl=!!S.flat,c=fl?1:Math.cos(t*1.5);return[p[0]+p[1]*(fl?t:Math.sin(t*1.5)/Math.sin(1.5)),g.at[1]+g.at[3]*(v+S.z[2]*(fl?0:c-.6)),c]}
/* איפה יושבים פרחים (או פרפרים), כדי שהסדקים יתחשבו בהם */
function spots(g,mo){
  if(mo==='flowers'){if(g.fl)return g.fl;var S=g.s,z=[S.zt?S.zt-.03:S.z[0],S.z[1]],r=rng('fl'+S.src),R=S.flat?35:Math.min(42,profile(g)((z[0]+z[1])/2)[1]*.19),o=[],rows=S.flat?2:Math.max(2,Math.round((z[1]-z[0])*g.at[3]/(R*3.1))),i,j;
    for(i=0;i<rows;i++){var v=z[0]+(z[1]-z[0])*(i+.5)/rows,hw=profile(g)(v)[1],dt=R*(S.flat?4.3:3.5)/(hw*(S.flat?1:1.42)),m=S.flat?.9:.84;
      for(j=-12;j<=12;j++){var t=(j+(i%2?.5:0)+(S.flat?0:.12))*dt;if(Math.abs(t)>m)continue;var p=onBody(g,t+(r()-.5)*dt*.16,v+(r()-.5)*.03);if(p[2]>.3)o.push([p[0],p[1],R*(.84+r()*.28),p[2],r()*6.28])}}
    return g.fl=o}
  return mo==='butterfly'||!mo?(g.s.fly||[]).map(function(f){return[g.at[0]+f[0]*g.at[2],g.at[1]+f[1]*g.at[3],f[2]*g.at[2]]}):[]}
function relief(g,mo){
  var S=g.s,z=S.z,cv=mk(W,H),x=cv.getContext('2d'),i,j,h=g.at[3]*(z[1]-z[0]);x.lineCap='round';x.lineJoin='round';
  /* קו מובלט: כמה מעברים, מרחב ושקוף לצר ואטום */
  function ridge(pts,w,a){[[1.9,.12],[1.4,.2],[1,.3],[.55,.38]].forEach(function(q){for(var k=1;k<pts.length;k++){var u=pts[k-1],b=pts[k],f=Math.max(.35,Math.min(1,(b[2]||1)*1.5));x.strokeStyle='rgba(0,0,0,'+q[1]*a+')';x.lineWidth=w*q[0]*f;x.beginPath();x.moveTo(u[0],u[1]);x.lineTo(b[0],b[1]);x.stroke()}})}
  function line(fn,w,a,n){var o=[];for(var k=0;k<=n;k++)o.push(fn(k/n));
    /* מצויר כנתיב אחד, כדי שלא יצטברו חיבורים */
    [[1.9,.12],[1.4,.2],[1,.3],[.55,.38]].forEach(function(q){x.strokeStyle='rgba(0,0,0,'+q[1]*a+')';x.lineWidth=w*q[0];x.beginPath();o.forEach(function(p,k){k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});x.stroke()})}
  if(mo==='dots'){var step=Math.max(46,Math.min(60,h/7)),rows=Math.max(3,Math.round(h/step)),r=rng('d'+S.src);
    for(i=0;i<rows;i++){var v=z[0]+(z[1]-z[0])*(i+.5)/rows,hw=profile(g)(v)[1],n=Math.max(3,Math.round(hw*(S.flat?2:3)/(step*1.12)));for(j=0;j<n;j++){var t=((j+.25+(i%2)*.5)/n)*2-1,p=onBody(g,t,v);if(p[2]<.26)continue;
      var R=8.6*(.94+r()*.14);x.save();x.translate(p[0],p[1]);x.scale(Math.max(.45,Math.sqrt(p[2])),1);var q=x.createRadialGradient(0,0,0,0,0,R);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.45,'rgba(0,0,0,.86)');q.addColorStop(.8,'rgba(0,0,0,.45)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.beginPath();x.arc(0,0,R,0,7);x.fill();x.restore()}}}
  if(mo==='waves'){var rw=rng('w'+S.src),zw=S.zt||z[0],hv=g.at[3]*(z[1]-zw),nw=Math.max(3,Math.round(hv/92)),am=S.flat?.05:15/g.at[3],big=0;for(i=0;i<9;i++)big=Math.max(big,profile(g)(i/8)[1]);
    for(i=0;i<nw;i++){(function(v,p1,p2,k){var q0=S.flat?1:profile(g)(v)[1]/big;k*=.45+.55*q0;line(function(q){var t=q*2-1;return onBody(g,t*.985,v+am*(.55+.45*q0)*(Math.sin(t*k+p1)+.35*Math.sin(t*k*1.9+p2)))},5.2,.95,70)})(zw+(z[1]-zw)*(i+.5)/nw,i*1.15+rw()*.9,rw()*6,(S.flat?6.5:3.9)+rw()*.8)}}
  if(mo==='stripes'){var ns=S.flat?17:S.zt?11:15;for(i=0;i<ns;i++){(function(t){var e=S.flat?0:(1-Math.cos(t*1.5))*.02;line(function(q){return onBody(g,t,z[0]+e+(z[1]-z[0]-e)*q)},4.6*(S.flat?1:Math.max(.5,Math.sqrt(Math.cos(t*1.5)))),.9,46)})(((i+.5)/ns*2-1)*(S.flat?.97:.95))}}
  if(mo==='flowers')spots(g,mo).forEach(function(f){x.save();x.translate(f[0],f[1]);x.scale(Math.max(.5,f[3]),1);x.rotate(f[4]);var R=f[2];
    for(i=0;i<5;i++){x.save();x.rotate(i*Math.PI*.4);line(function(q){var a=q*Math.PI*2,u=R*.62+Math.cos(a)*R*.4,v=Math.sin(a)*R*.31*(1+.25*Math.cos(a));return[u,v]},3.4,.95,26);x.restore()}
    var q=x.createRadialGradient(0,0,0,0,0,R*.2);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.6,'rgba(0,0,0,.8)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.beginPath();x.arc(0,0,R*.2,0,7);x.fill();x.restore()});
  return cv}
/* הכלי עם הדוגמה, לפני הצבע. נשמרים רק האחרונים */
/* חלון קרוב על הגוף, לתמונה הקטנה של הדוגמה */
function zoom(shape,mo){var g=geometry(shape),z=g.s.z;if(mo==='butterfly'){var f=spots(g,mo).sort(function(a,b){return b[2]-a[2]})[0],q=f[2]*3.7;return[f[0]-q/2,f[1]-q*.375,q,q*.75]}var p=profile(g)((z[0]+z[1])*.52),w=Math.max(230,Math.min(400,p[1]*1.4)),h=w*.75,y=g.at[1]+g.at[3]*(z[0]+z[1])*.52;return[p[0]-w/2,y-h/2,w,h]}
var bases=[];
function base(shape,mo){
  var g=geometry(shape),S=g.s,key=shape+'|'+mo,i;for(i=0;i<bases.length;i++)if(bases[i].k===key){bases.push(bases.splice(i,1)[0]);return bases[bases.length-1].c}
  var cv=mk(W,H),x=cv.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage.apply(x,[S.im].concat(g.at));
  if(mo!=='butterfly'){x.globalCompositeOperation='source-atop';x.drawImage.apply(x,[S.fix].concat(g.at));x.globalCompositeOperation='source-over';
    if(mo!=='plain'){var hc=relief(g,mo),hx=hc.getContext('2d');hx.globalCompositeOperation='destination-out';anatomy(g).handles.forEach(function(q){hx.drawImage(q.mask,0,0,W,H)});
      var bx=Math.max(4,Math.floor(g.at[0])-2),by=Math.max(4,Math.floor(g.at[1])),bw=Math.min(W-8-bx,Math.ceil(g.at[2])+4),bh=Math.min(H-8-by,Math.ceil(g.at[3])+4),A=hx.getImageData(bx,by,bw,bh).data,I=x.getImageData(bx,by,bw,bh),D=I.data,px,py,k,n;
      function at(a,b){return A[((b<0?0:b>=bh?bh-1:b)*bw+(a<0?0:a>=bw?bw-1:a))*4+3]}
      for(py=0;py<bh;py++)for(px=0;px<bw;px++){k=(py*bw+px)*4;if(!D[k+3])continue;
        var c=at(px,py),l=at(px-2,py-2),rr=at(px+2,py+2),far=at(px-5,py-6);if(!c&&!l&&!rr&&!far)continue;
        var s=(rr-l)/255*1.25+(at(px,py+2)-at(px,py-2))/255*.35,sh=Math.max(0,far-c)/255*.13;
        if(s>0){var w=Math.min(.72,s*.62);for(n=0;n<3;n++)D[k+n]+=(255-D[k+n])*w}else{sh+=Math.min(.24,-s*.2)}
        if(sh>0){D[k]*=1-sh*.85;D[k+1]*=1-sh*1.1;D[k+2]*=1-sh*1.15}}
      x.putImageData(I,bx,by)}}
  bases.push({k:key,c:cv});if(bases.length>8)bases.shift();return cv}
function paintBowl(d,k){k=k||1;var S=SHAPES[d.shape],g=geometry(d.shape),cv=mk(W*k,H*k),x=cv.getContext('2d'),mo=d.motif&&S.fix?d.motif:'butterfly';x.imageSmoothingQuality='high';
  if(mo==='butterfly'){x.scale(k,k);x.drawImage.apply(x,[S.im].concat(g.at))}else x.drawImage(base(d.shape,mo),0,0,W*k,H*k);
  tintTo(cv,S,d.color);if(k===1)g.mask=cv;cv.geo=g;return cv}

/* ---------- שבירה ----------
   מכה בנקודה שלא במרכז, ממנה יוצאים סדקים לא שווים, ואליהם מתחברים סדקים משניים. כל בחירה פותחת סדק אחד.
   הידית נשברת לבד, במקום ובזווית משלה, ואף פעם לא בהמשך של סדק מהגוף. */
var GQ=4,GW=W/GQ,GH=H/GQ;
/* אנטומיה: מה גוף ומה ידית. ידית היא חלק דק שמחובר לגוף בשני מקומות */
function anatomy(g){
  if(g.an)return g.an;
  var N=GW*GH,m=new Uint8Array(N),i,x,y,k,RAD=g.s.hd||0;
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
    var id=ci+1,ct={},cl=[];if(c.length>area*.008)c.forEach(function(i){near(i).forEach(function(n){if(m[n]&&!lab[n])ct[i]=1})});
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
  var key=d.shape+'|'+(d.motif==='flowers'?'f|':d.motif&&d.motif!=='butterfly'?'n|':'')+ids.join('|');if(steps[key])return steps[key];
  var an=anatomy(g),n=ids.length,bx=an.box,bw=bx[2]-bx[0],bh=bx[3]-bx[1],flies=spots(g,d.motif);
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
  /* שהזהב יגיע לכל הכלי: כמה מהגוף נשאר רחוק מכל סדק */
  var reach=Math.sqrt(bw*bh)*.2,far=an.grid.filter(function(p,z){return z%5===0});function bare(L){var q=0,z,y,ok;for(z=0;z<far.length;z++){ok=1;for(y=0;y<L.length;y+=3)if(Math.abs(L[y][0]-far[z][0])<reach&&Math.abs(L[y][1]-far[z][1])<reach){ok=0;break}q+=ok}return q/(an.grid.length/5)}
  S.cracks.forEach(function(c){far=far.filter(function(f){return minD(f,c.vis)>reach})});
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
      k+=flyCost(vis)+exitCost(w.exit)+vert(vis)+r()*1.2+bare(vis)*(n===1?7:11);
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
      k+=flyCost(vis)+exitCost(w.exit)+vert(vis)+r()+bare(vis)*11;if(best&&k>best.k)continue;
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
  var S=grow(d,g,ids),im=true,mxx=an.c[0],rr=(an.box[2]-an.box[0])/2+8;
  function rnd(x){var u=(x-mxx)/rr;return Math.sqrt(Math.max(0,1-u*u))}
  var cells=S.pieces.map(function(P,i){var x=0,y=0;P.cells.forEach(function(p){x+=p[0];y+=p[1]});var n=P.cells.length||1;return{i:i,x:x/n,y:y/n,n:P.cells.length,poly:P.poly,text:null,edges:[],seams:[],own:[]}}),seams=[];
  function cellAt(x,y){for(var i=0;i<cells.length;i++)if(cells[i].poly&&inside(cells[i].poly,x,y))return i;return-1}
  function seam(a,b,pts,w,o){if(pts.length<3)return;var s={a:a,b:b,pts:pts.map(function(p,z){return{x:p[0],y:p[1],on:false,v:0,w:o&&o.taper?Math.max(.28,1-.8*(o.rev?1-z/(pts.length-1):z/(pts.length-1))):1}}),done:false,w:w*(im?.74+.32*rnd(pts[pts.length>>1][0]):1),k:o?o.k:0,open:o&&o.open};seams.push(s);cells[a].seams.push(s);if(b!==a)cells[b].seams.push(s)}
  /* סדקים קטנים שנעצרים באמצע */
  var extra=[],want=shards?1+Math.floor(r()*2.6):0;
  for(i=0;i<90&&extra.length<want;i++){var c=S.cracks[Math.floor(r()*S.cracks.length)],st=c.vis[5+Math.floor(r()*Math.max(1,c.vis.length-10))];if(!st||minD(st,S.joints.concat([S.hub]))<55)continue;
    var ang=r()*6.283,w=walk(r,an,[st[0]+Math.cos(ang)*5,st[1]+Math.sin(ang)*5],ang,null,48+r()*88);if(!w||w.pts.length<6)continue;
    var A=cellAt(w.pts[2][0],w.pts[2][1]);if(A<0||w.pts.some(function(p,z){return!an.body(p[0],p[1])||(z>3&&(minD(p,cells[A].poly)<17||!inside(cells[A].poly,p[0],p[1])))}))continue;
    if(spots(g,d.motif).some(function(z){return minD(z,w.pts)<z[2]*1.2}))continue;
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
  var solid=cells.slice(),prevCuts=null;
  an.handles.forEach(function(h,hi){
    var own=h.ends.map(function(e){var z=null,m=1e9;solid.forEach(function(c){S.pieces[c.i].cells.forEach(function(p){var q=dst(p,e);if(q<m){m=q;z=c}})});return z}),L=h.line,n=L.length,cuts=[];
    if(!shards){own[0].own.push({h:h,poly:null});return}
    var two=g.s.hd>8&&r()<.6&&!(prevCuts&&prevCuts.length>1),spots=[];if(prevCuts&&own[0]===own[1]&&r()<.3){own[0].own.push({h:h,poly:null});return}
    for(k=0;k<90;k++){var u=.14+r()*.72,z=Math.max(2,Math.min(n-3,Math.round(u*n))),p=L[z],t=Math.atan2(L[z+2][1]-L[z-2][1],L[z+2][0]-L[z-2][0]),tilt=(r()<.5?-1:1)*(.22+r()*.5),a=t+Math.PI/2+tilt,cost=r()*.7;
      /* רחוק מההמשך של כל סדק שיוצא מהגוף לכיוון הידית, ולא באותו גובה שלו */
      S.cracks.forEach(function(c){var v=c.vis,e=v[v.length-1],b=v[Math.max(0,v.length-9)],l=dst(e,b)||1,dx=(e[0]-b[0])/l,dy=(e[1]-b[1])/l,f=(p[0]-e[0])*dx+(p[1]-e[1])*dy,o=Math.abs((p[0]-e[0])*dy-(p[1]-e[1])*dx);if(f>0&&o<85){var al=Math.abs(Math.cos(a)*dx+Math.sin(a)*dy);cost+=(85-o)/12+(al>.8?6:0)}if((p[0]-an.c[0])*(e[0]-an.c[0])>0&&Math.abs(p[1]-e[1])<62)cost+=(62-Math.abs(p[1]-e[1]))/12});
      /* שתי ידיות לא נשברות כמו תמונת ראי */
      if(prevCuts)prevCuts.forEach(function(q){var dy=Math.abs(p[1]-q.p[1]),lim=n*3.4;if(dy<lim)cost+=2+(lim-dy)/lim*4;if(Math.abs(Math.sin(a+q.a))<.35)cost+=2});
      spots.push({z:z,p:p,a:a,cost:cost})}
    spots.sort(function(a,b){return a.cost-b.cost});cuts=[spots[0]];if(two){var s2=spots.filter(function(q){return Math.abs(q.z-cuts[0].z)>n*.24&&q.cost<2.2&&adiff(q.a,cuts[0].a)>.25})[0];if(s2)cuts.push(s2)}cuts.sort(function(a,b){return a.z-b.z});prevCuts=cuts;
    cuts.forEach(function(c){var o=[],bend=(r()-.5)*15,b2=(r()-.5)*9,q;for(q=-56;q<=56;q+=7){var f=bend*Math.exp(-q*q/260)+b2*Math.sin(q/11)+(r()-.5)*1.6;o.push([c.p[0]+Math.cos(c.a)*q-Math.sin(c.a)*f,c.p[1]+Math.sin(c.a)*q+Math.cos(c.a)*f])}
      var mid=8,lo=mid,hi=mid;while(lo>0&&an.at(o[lo-1][0],o[lo-1][1])===h.id)lo--;while(hi<16&&an.at(o[hi+1][0],o[hi+1][1])===h.id)hi++;c.line=o.slice(Math.max(0,lo-2),Math.min(17,hi+3));c.vis=o.slice(Math.max(0,lo-(im?1:0)),Math.min(17,hi+(im?2:1)))});
    /* רצועות לאורך הידית, בין שבר לשבר */
    var ids2=[own[0]];if(cuts.length>1){var fr={i:cells.length,poly:null,text:null,edges:[],seams:[],own:[],n:40},mz=L[(cuts[0].z+cuts[1].z)>>1];fr.x=mz[0];fr.y=mz[1];cells.push(fr);ids2.push(fr)}ids2.push(own[1]);
    ids2.forEach(function(c,z){var from=z?cuts[z-1]:null,to=cuts[z]||null,a=from?from.z:0,b=to?to.z:n-1,A=[],B=[],HW=(g.s.hd||0)*GQ*1.1+14;
      function pt(q){var p=L[Math.max(0,Math.min(n-1,q))],e=L[Math.max(0,Math.min(n-1,q)-1)],f=L[Math.min(n-1,Math.max(0,q)+1)],l=dst(e,f)||1,tx=(f[0]-e[0])/l,ty=(f[1]-e[1])/l,x=p[0],y=p[1];if(q<0){x+=tx*q*16;y+=ty*q*16}if(q>n-1){x+=tx*(q-n+1)*16;y+=ty*(q-n+1)*16}return[[x-ty*HW,y+tx*HW],[x+ty*HW,y-tx*HW]]}
      for(var q=from?a+2:-6;q<=(to?b-2:n+5);q++){var e=pt(q);A.push(e[0]);B.unshift(e[1])}
      function side(c){return dst(c.line[0],pt(c.z)[0])<dst(c.line[0],pt(c.z)[1])?c.line:c.line.slice().reverse()}
      c.own.push({h:h,poly:A.concat(to?side(to):[],B,from?side(from).slice().reverse():[])})});
    cuts.forEach(function(c,z){seam(ids2[z].i,ids2[z+1].i,c.vis,.72+r()*.3,{k:-1,open:ids2[z]===ids2[z+1]})})});
  /* לכל מילה חתיכה משלה, ליד הסדק שהיא פתחה */
  var free=solid.slice();words.forEach(function(w,wi){var c=S.cracks[wi],m=1e9,b=null,mid=c&&c.vis[c.vis.length>>1];free.forEach(function(z){var q=mid?minD(mid,z.poly)*3+dst(mid,[z.x,z.y]):0;if(q<m){m=q;b=z}});if(b){b.text=w;free.splice(free.indexOf(b),1)}});
  return{rich:/butter|sand|peach/.test(d.color),geo:g,an:an,cells:cells,seams:seams,seed:sd,last:words.length-1};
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
/* על כלי בהיר (חמאה, חול, אפרסק) הזהב עמוק יותר, כדי שלא ייבלע */
function goldFill(ctx,shift,rich){var g=ctx.createLinearGradient(shift*400-200,0,shift*400+900,800),s=rich?['#a96f1c','#d6a23c','#efcd78','#c48a2a','#9c6418','#cf9a36','#f0d284','#b67c22','#d6a23c','#9c6418']:['#c38c2e','#ecca70','#fcedb0','#dcab46','#b98129','#e8c05c','#fdf1c2','#d09b37','#ecca70','#b98129'];s.forEach(function(c,i){g.addColorStop(i/(s.length-1),c)});return g}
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
    ctx.strokeStyle=pass===0?fr.rich?'rgba(98,58,14,.74)':'rgba(112,70,18,.62)':pass===1?goldFill(ctx,shift||0,fr.rich):'rgba(255,249,220,.85)';
    fr.seams.forEach(function(sm){for(var i=1;i<sm.pts.length;i++){var a=sm.pts[i-1],b=sm.pts[i],v=Math.min(a.v,b.v);if(v<=.02)continue;
      var wd=W0*sm.w*b.w*(1+.4*n(b.x/46,b.y/46)+.2*n(b.x/15,b.y/15))*(.35+.65*v);
      if(pass===2&&n(b.x/30+9,b.y/30)<-.12)continue;
      ctx.lineWidth=pass===0?wd+3.4:pass===1?wd:wd*.2;var o=pass===2?-wd*.2:pass===0?1.2:0;
      ctx.beginPath();ctx.moveTo(a.x+o,a.y+o);ctx.lineTo(b.x+o,b.y+o);ctx.stroke()}});
  }
  /* טיפות זהב ליד הסדק */
  ctx.fillStyle=goldFill(ctx,shift||0,fr.rich);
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
window.Bowl={wash:wash,W:W,H:H,COLORS:COLORS,MOTIFS:MOTIFS,zoom:zoom,SHAPES:SHAPES,paintBowl:paintBowl,fracture:fracture,buildSprites:buildSprites,drawGold:drawGold,drawCracks:drawCracks,drawPieces:drawPieces,shadow:shadow,card:card,geometry:geometry,hash:hash};
})();
