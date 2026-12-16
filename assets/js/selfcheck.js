/* מנוע שאלונים "להכיר את עצמי" · מיכל שם טוב
   לא שואלים מגדר, שואלים איך לפנות: f = בלשון נקבה, m = בלשון זכר, p = ברבים.
   טקסט לפי הפנייה: "נקבה|זכר|רבים". בכל אלמנט עם data-g="נקבה|זכר|רבים" הטקסט מוחלף לפי הבחירה.
   טקסט בלי "|" (ניטרלי ביחיד) מקבל ברבים המרה של כינויים: לך→לכם, שלך→שלכם, עצמך→עצמכם וכו'.
   שימוש: SelfCheck({questions:[{t:'נקבה|זכר|רבים', d:'key'}], options:[...], onDone:function(answers,g){...}})
   כפתורי התחלה: <button data-start="f">, <button data-start="m"> ו-<button data-start="p"> */
(function(){
var KEY='self_gender';
function load(){try{return localStorage.getItem(KEY)}catch(e){return null}}
function save(g){try{localStorage.setItem(KEY,g)}catch(e){}}
var gender=load()||'f';
var PL={'לך':'לכם','שלך':'שלכם','עצמך':'עצמכם','אצלך':'אצלכם','אותך':'אתכם','איתך':'איתכם','ממך':'מכם','בשבילך':'בשבילכם','עלייך':'עליכם','עליך':'עליכם','אלייך':'אליכם','אליך':'אליכם','בך':'בכם','לעצמך':'לעצמכם','מעצמך':'מעצמכם','בעצמך':'בעצמכם'};
function plural(t){return t.replace(/(^|[^\u0590-\u05ff])(ו?)([\u0590-\u05ff]+)(?=$|[^\u0590-\u05ff])/g,function(m,a,v,w){return PL[w]?a+v+PL[w]:m})}
function G(s){if(s==null)return '';var p=String(s).split('|');
  if(gender==='m'&&p.length>1)return p[1];
  if(gender==='p')return p.length>2?p[2]:plural(p.length>1?p[1]:p[0]);
  return p[0]}
function apply(){document.querySelectorAll('[data-g]').forEach(function(el){el.textContent=G(el.getAttribute('data-g'))});
  document.querySelectorAll('[data-start]').forEach(function(b){b.classList.toggle('alt',b.getAttribute('data-start')!==gender)})}
window.G=G;
/* גיל: a=18-25 b=26-35 c=36-50 d=51+ (נשמר בין הכלים) */
var AKEY='self_age';var age=null;try{age=localStorage.getItem(AKEY)}catch(e){}
window.SelfAge={get:function(){return age},set:function(a){age=a;try{localStorage.setItem(AKEY,a)}catch(e){}
  document.querySelectorAll('.age-seg button').forEach(function(b){b.classList.toggle('sel',b.dataset.v===age)});
  if(window.LeadCapsule&&LeadCapsule.refresh)LeadCapsule.refresh()},
  labels:{a:'18-25',b:'26-35',c:'36-50',d:'51+'}};
/* שורת גיל: כל אלמנט עם class="age-seg" מקבל ארבעה כפתורים */
function ageRows(){document.querySelectorAll('.age-seg').forEach(function(box){if(box.dataset.done)return;box.dataset.done=1;
  ['a','b','c','d'].forEach(function(v){var b=document.createElement('button');b.type='button';b.dataset.v=v;b.textContent=SelfAge.labels[v];if(v===age)b.classList.add('sel');b.onclick=function(){SelfAge.set(v)};box.appendChild(b)})})}
document.addEventListener('DOMContentLoaded',ageRows);
window.SelfGender={get:function(){return gender},set:function(g){gender=g;save(g);apply();if(window.LeadCapsule&&LeadCapsule.refresh)LeadCapsule.refresh()},apply:apply};
document.addEventListener('DOMContentLoaded',apply);

window.SelfCheck=function(cfg){
  var $=function(id){return document.getElementById(id)};
  var Q=cfg.questions,O=cfg.options,ans=new Array(Q.length),i=0;
  var intro=$('intro'),quiz=$('quiz'),result=$('result');
  function show(){
    $('qn').textContent=(document.documentElement.lang==='en'?'Question '+(i+1)+' of '+Q.length:'שאלה '+(i+1)+' מתוך '+Q.length);
    $('pbar').style.width=(i/Q.length*100)+'%';
    $('qt').textContent=G(Q[i].t);
    var box=$('ans');box.innerHTML='';
    O.forEach(function(o,v){var b=document.createElement('button');b.type='button';b.textContent=G(o);
      if(ans[i]===v)b.style.borderColor='var(--wine)';
      b.onclick=function(){ans[i]=v;if(i<Q.length-1){i++;show()}else{finish()}};box.appendChild(b)});
    $('qback').hidden=i===0;
  }
  function finish(){$('pbar').style.width='100%';quiz.hidden=true;result.hidden=false;window.scrollTo({top:0});cfg.onDone(ans,gender)}
  document.querySelectorAll('[data-start]').forEach(function(b){b.onclick=function(){SelfGender.set(b.getAttribute('data-start'));intro.hidden=true;quiz.hidden=false;i=0;show();window.scrollTo({top:0})}});
  $('qback').onclick=function(){if(i>0){i--;show()}};
  var again=$('again');if(again)again.onclick=function(){ans=new Array(Q.length);result.hidden=true;intro.hidden=false;window.scrollTo({top:0})};
};
window.SelfCheck.bars=function(el,items,max){
  el.innerHTML='';
  items.forEach(function(it){var d=document.createElement('div');d.className='bar';
    var b=document.createElement('b');var a=document.createElement('span');a.textContent=it.label;var c=document.createElement('span');c.textContent=Math.round(it.value/max*100)+'%';b.append(a,c);
    var t=document.createElement('div');t.className='t';var f=document.createElement('i');t.appendChild(f);d.append(b,t);el.appendChild(d);
    setTimeout(function(){f.style.width=(it.value/max*100)+'%'},60)});
};
window.SelfCheck.two=function(parent,aim,small){var two=document.createElement('div');two.className='two';(document.documentElement.lang==='en'?[['The aspiration',aim],['A small step',small]]:[['השאיפה',aim],['צעד קטן',small]]).forEach(function(x){var d=document.createElement('div');var b=document.createElement('b');b.textContent=x[0];d.append(b,document.createTextNode(G(x[1])));two.appendChild(d)});parent.appendChild(two)};
})();
