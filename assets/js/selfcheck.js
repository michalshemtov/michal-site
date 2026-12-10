/* מנוע שאלונים "להכיר את עצמי" · מיכל שם טוב
   שימוש: SelfCheck({questions:[{t:'...', d:'key'}], options:['..',..], onDone:function(answers){...}}) */
(function(){
window.SelfCheck=function(cfg){
  var $=function(id){return document.getElementById(id)};
  var Q=cfg.questions,O=cfg.options,ans=new Array(Q.length),i=0;
  var intro=$('intro'),quiz=$('quiz'),result=$('result');
  function show(){
    $('qn').textContent='שאלה '+(i+1)+' מתוך '+Q.length;
    $('pbar').style.width=(i/Q.length*100)+'%';
    $('qt').textContent=Q[i].t;
    var box=$('ans');box.innerHTML='';
    O.forEach(function(o,v){var b=document.createElement('button');b.type='button';b.textContent=o;
      if(ans[i]===v)b.style.borderColor='var(--wine)';
      b.onclick=function(){ans[i]=v;if(i<Q.length-1){i++;show()}else{finish()}};box.appendChild(b)});
    $('qback').hidden=i===0;
  }
  function finish(){$('pbar').style.width='100%';quiz.hidden=true;result.hidden=false;window.scrollTo({top:0});cfg.onDone(ans)}
  $('start').onclick=function(){intro.hidden=true;quiz.hidden=false;i=0;show();window.scrollTo({top:0})};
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
})();
