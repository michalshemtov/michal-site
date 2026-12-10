/* מנוע שאלונים "להכיר את עצמי" · מיכל שם טוב
   טקסט מגדרי: "נקבה|זכר". בכל אלמנט עם data-g="נקבה|זכר" הטקסט מוחלף לפי המסלול שנבחר.
   שימוש: SelfCheck({questions:[{t:'נקבה|זכר', d:'key'}], options:[...], onDone:function(answers,g){...}})
   כפתורי התחלה: <button data-start="f"> ו-<button data-start="m"> */
(function(){
var KEY='self_gender';
function load(){try{return localStorage.getItem(KEY)}catch(e){return null}}
function save(g){try{localStorage.setItem(KEY,g)}catch(e){}}
var gender=load()||'f';
function G(s){if(s==null)return '';var p=String(s).split('|');return gender==='m'&&p.length>1?p[1]:p[0]}
function apply(){document.querySelectorAll('[data-g]').forEach(function(el){el.textContent=G(el.getAttribute('data-g'))});
  document.querySelectorAll('[data-start]').forEach(function(b){b.classList.toggle('alt',b.getAttribute('data-start')!==gender)})}
window.G=G;
window.SelfGender={get:function(){return gender},set:function(g){gender=g;save(g);apply()},apply:apply};
document.addEventListener('DOMContentLoaded',apply);

window.SelfCheck=function(cfg){
  var $=function(id){return document.getElementById(id)};
  var Q=cfg.questions,O=cfg.options,ans=new Array(Q.length),i=0;
  var intro=$('intro'),quiz=$('quiz'),result=$('result');
  function show(){
    $('qn').textContent='שאלה '+(i+1)+' מתוך '+Q.length;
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
window.SelfCheck.two=function(parent,aim,small){var two=document.createElement('div');two.className='two';[['השאיפה',aim],['צעד קטן',small]].forEach(function(x){var d=document.createElement('div');var b=document.createElement('b');b.textContent=x[0];d.append(b,document.createTextNode(G(x[1])));two.appendChild(d)});parent.appendChild(two)};
})();
