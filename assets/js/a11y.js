/* כפתור נגישות עדין: גודל טקסט, ניגודיות, עצירת תנועה. הבחירה נשמרת בדפדפן בלבד */
(function(){
  if(window.__a11y)return;window.__a11y=1;
  var d=document,H=d.documentElement,KEY='site-a11y',en=(H.lang||'he').slice(0,2)==='en';
  var T=en?{open:'Accessibility',size:'Text size',less:'Smaller text',more:'Larger text',con:'Stronger contrast',still:'Stop motion',reset:'Reset',close:'Close',st:'Accessibility statement',url:'/en/accessibility/'}
          :{open:'נגישות',size:'גודל הטקסט',less:'להקטין את הטקסט',more:'להגדיל את הטקסט',con:'ניגודיות חזקה',still:'עצירת תנועה',reset:'איפוס',close:'סגירה',st:'הצהרת נגישות',url:'/accessibility/'};
  var S={z:0,c:0,m:0},STEPS=[1,1.15,1.3,1.5];
  try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');S.z=Math.min(3,Math.max(0,+o.z||0));S.c=o.c?1:0;S.m=o.m?1:0}catch(e){}

  var css=d.createElement('style');
  css.textContent=
   'html.a11y-still *,html.a11y-still *::before,html.a11y-still *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}'+
   'html.a11y-still .sd-wait path{stroke-dashoffset:0!important}'+
   'html.a11y-big input,html.a11y-big textarea,html.a11y-big select{max-width:100%;min-width:0}html.a11y-big .ido-bar,html.a11y-big .header-inner{flex-wrap:wrap}'+
   'html.a11y-big :is(p,li,summary,footer) :not(button,button *),html.a11y-big :is(p,summary){white-space:normal!important}'+
   'html.a11y-big :is(.mast,summary,.stack,.table,.chapters-x) *,html.a11y-big a[href^="mailto:"]{overflow-wrap:anywhere;min-width:0}html.a11y-big .mast>*{min-width:0}'+
   '#a11y{position:fixed;right:10px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:55;font-family:"Assistant",Arial,sans-serif;line-height:1.3;color:#302823;transition:bottom .2s}'+
   '#a11y.a11y-left{right:auto;left:10px}#a11y.a11y-left #a11y-p{right:auto;left:0}'+
   '#a11y *{box-sizing:border-box}'+
   '#a11y button{font:inherit;color:inherit;cursor:pointer;margin:0}'+
   '#a11y :focus-visible{outline:3px solid #574a69;outline-offset:2px}'+
   /* העיגול הנראה 36, שטח הלחיצה 44 */
   '#a11y #a11y-b{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:#574a69}'+
   '#a11y-b span{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;border:1px solid #8b7c9b;background:#f3eef7;box-shadow:0 2px 8px #59413218}'+
   '#a11y-b:hover span,#a11y-b[aria-expanded=true] span{background:#e4daed}'+
   '#a11y-b svg{width:21px;height:21px;display:block}'+
   '#a11y-p{position:absolute;right:0;bottom:54px;width:250px;max-width:calc(100vw - 28px);max-height:calc(100vh - 110px);overflow:auto;padding:14px 16px 12px;border-radius:18px;background:#fffdf9;border:1px solid #dfd2c5;box-shadow:0 12px 32px #59413226;font-size:16px}'+
   '#a11y-p[hidden]{display:none}'+
   '.a11y-r{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:46px;padding:0;border:0;border-bottom:1px solid #eee4d9;background:none;text-align:start}'+
   '.a11y-z{display:flex;gap:6px}'+
   '#a11y .a11y-z button{width:44px;height:38px;padding:0;border:1px solid #8b7c9b;border-radius:12px;background:#f3eef7;color:#574a69;font-weight:700;font-size:15px}'+
   '#a11y .a11y-z button+button{font-size:20px}'+
   '#a11y .a11y-z button[aria-disabled=true]{color:#8a8290;border-color:#d8d0de;background:#faf7fb;cursor:default}'+
   '.a11y-s{flex:none;position:relative;width:42px;height:24px;border-radius:99px;background:#8d8178}'+
   '.a11y-s::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff}'+
   '[aria-pressed=true]>.a11y-s{background:#5f7351}[aria-pressed=true]>.a11y-s::after{left:21px}'+
   '.a11y-f{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:4px;font-size:15px}'+
   '#a11y .a11y-f a,#a11y .a11y-f button{display:inline-flex;align-items:center;min-height:40px;padding:0;border:0;background:none;color:#574a69;text-decoration:underline;text-underline-offset:3px}'+
   '@media (forced-colors:active){.a11y-s{border:1px solid}.a11y-s::after{background:ButtonText}}'+
   '@media print{#a11y{display:none}}';
  d.head.appendChild(css);

  var box=d.createElement('div');box.id='a11y';
  box.innerHTML='<button id="a11y-b" type="button" aria-expanded="false" aria-controls="a11y-p" aria-label="'+T.open+'"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.6" r="1.9"/><path d="M4.8 9.2c4.6 1.3 9.8 1.3 14.4 0M12 10.2v4.6M12 14.8l-3 6M12 14.8l3 6"/></svg></span></button>'+
   '<div id="a11y-p" role="group" aria-label="'+T.open+'" hidden>'+
   '<div class="a11y-r"><span>'+T.size+'</span><span class="a11y-z"><button type="button" data-z="-1" aria-label="'+T.less+'">'+(en?'A':'א')+'</button><button type="button" data-z="1" aria-label="'+T.more+'">'+(en?'A':'א')+'</button></span></div>'+
   '<button class="a11y-r" type="button" data-t="c"><span>'+T.con+'</span><span class="a11y-s"></span></button>'+
   '<button class="a11y-r" type="button" data-t="m"><span>'+T.still+'</span><span class="a11y-s"></span></button>'+
   '<div class="a11y-f"><a href="'+T.url+'">'+T.st+'</a><button type="button" data-x>'+T.reset+'</button></div>'+
   '<span role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></span></div>';
  d.body.appendChild(box);
  var b=box.querySelector('#a11y-b'),p=box.querySelector('#a11y-p'),live=box.querySelector('[role=status]');

  /* רק אלמנטים שיש בהם טקסט ישיר, ובלי הכפתור עצמו */
  var touched=[];
  function clear(){touched.forEach(function(t){
    ['font-size','color'].forEach(function(k){if(t[k]===undefined)return;if(t[k])t.e.style.setProperty(k,t[k],t[k+'!']);else t.e.style.removeProperty(k)})});touched=[]}
  function lum(c){var m=c.match(/[\d.]+/g);if(!m||(m.length>3&&+m[3]<.1))return null;
    var v=m.slice(0,3).map(function(x){x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]}
  function paint(){
    mo.disconnect();clear();
    if(S.z||S.c){
      var w=d.createTreeWalker(d.body,4),n,els=[],seen=new Set();
      while(n=w.nextNode()){var e=n.parentElement;if(!n.data.trim()||seen.has(e)||box.contains(e)||/^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEXTAREA)$/.test(e.tagName))continue;seen.add(e);els.push(e)}
      d.querySelectorAll('input,textarea,select').forEach(function(e){if(!box.contains(e))els.push(e)});
      /* קודם מודדים הכול ורק אחר כך משנים, כדי שהגדלה לא תוכפל */
      var plan=els.map(function(e){var s=getComputedStyle(e);return{e:e,fs:parseFloat(s.fontSize),l:lum(s.color)}});
      plan.forEach(function(q){var t={e:q.e},st=q.e.style;
        if(S.z){t['font-size']=st.getPropertyValue('font-size');t['font-size!']=st.getPropertyPriority('font-size');
          /* כותרות גדולות גדלות פחות, כדי שלא יישברו בטלפון */
          var k=1+(STEPS[S.z]-1)*(q.fs>26?.45:1);st.setProperty('font-size',(q.fs*k).toFixed(1)+'px','important')}
        if(S.c&&q.l!==null){t.color=st.getPropertyValue('color');t['color!']=st.getPropertyPriority('color');
          st.setProperty('color',q.l<.4?'#140d0a':'#fff','important')}
        touched.push(t)});
      mo.observe(d.body,{childList:true,subtree:true});
    }
  }
  var tm;function later(){clearTimeout(tm);tm=setTimeout(paint,150)}
  var mo=new MutationObserver(function(r){if(r.some(function(x){return !box.contains(x.target)}))later()});
  var lastW=innerWidth;addEventListener('resize',function(){place();side();if(innerWidth!==lastW){lastW=innerWidth;if(S.z||S.c)later()}});

  function ui(){
    H.classList.toggle('a11y-still',!!S.m);H.classList.toggle('a11y-big',!!S.z);
    box.querySelectorAll('[data-t]').forEach(function(x){x.setAttribute('aria-pressed',S[x.dataset.t]?'true':'false')});
    box.querySelector('[data-z="-1"]').setAttribute('aria-disabled',S.z===0);
    box.querySelector('[data-z="1"]').setAttribute('aria-disabled',S.z===3);
  }
  function save(){try{if(S.z||S.c||S.m)localStorage.setItem(KEY,JSON.stringify(S));else localStorage.removeItem(KEY)}catch(e){}}
  function show(o,back){p.hidden=!o;b.setAttribute('aria-expanded',o?'true':'false');if(back)b.focus()}
  b.addEventListener('click',function(){show(p.hidden)});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden)show(false,box.contains(d.activeElement))});
  d.addEventListener('click',function(e){if(!p.hidden&&!box.contains(e.target))show(false)});
  p.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.z){S.z=Math.min(3,Math.max(0,S.z+ +x.dataset.z));live.textContent=T.size+' '+Math.round(STEPS[S.z]*100)+'%'}
    else if(x.dataset.t)S[x.dataset.t]=S[x.dataset.t]?0:1;
    else if('x' in x.dataset)S={z:0,c:0,m:0};
    save();ui();paint();
  });

  /* אם יש פס קנייה או פס הקראה בתחתית, הכפתור יושב מעליו */
  function place(){var h=0;d.querySelectorAll('.ido-bar,.tts-bar').forEach(function(x){var r=x.getBoundingClientRect();if(r.height&&r.top<innerHeight&&getComputedStyle(x).visibility!=='hidden')h=Math.max(h,innerHeight-r.top)});box.style.bottom=h?(h+12)+'px':''}
  /* בכלים החינמיים כפתור ההקראה כבר יושב בפינה הימנית, אז עוברים לשמאלית */
  function side(){var l=d.querySelector('.lsn-btn');if(!l)return;var r=l.getBoundingClientRect();if(r.width)box.classList.toggle('a11y-left',r.left+r.width/2>innerWidth/2)}
  side();addEventListener('load',side);new MutationObserver(function(r,o){if(d.querySelector('.lsn-btn')){side();o.disconnect()}}).observe(d.body,{childList:true});
  place();addEventListener('load',place);addEventListener('scroll',place,{passive:true});
  /* הפס מחליק פנימה, אז מודדים שוב כשהוא סיים לזוז */
  d.addEventListener('transitionend',function(e){if(e.target.matches&&e.target.matches('.ido-bar,.tts-bar'))place()});
  d.querySelectorAll('.ido-bar,.tts-bar').forEach(function(x){new MutationObserver(function(){place();setTimeout(place,450)}).observe(x,{attributes:true})});
  ui();if(S.z||S.c){paint();addEventListener('load',paint)}
})();
