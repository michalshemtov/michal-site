/* גיבוי הרשמות: כל טופס שנשלח לרב מסר נשלח במקביל גם לגוגל שיט של מיכל.
   הכתובת נקבעת ב-_data/settings.yml תחת forms.backup_url. ריק = אין גיבוי, והטפסים עובדים כרגיל. */
(function(){
  var url = (document.currentScript && document.currentScript.getAttribute('data-backup')) || '';
  if (!url) return;
  document.addEventListener('submit', function(e){
    var f = e.target;
    if (!f || !f.action || f.action.indexOf('responder.co.il') < 0) return;
    var get = function(n){ var el = f.querySelector('[name="'+n+'"]'); return el ? el.value : ''; };
    var data = new URLSearchParams({
      name: get('fields[subscribers_name]'),
      email: get('fields[subscribers_email]'),
      list: get('form_id'),
      page: location.pathname
    });
    try { fetch(url, {method:'POST', mode:'no-cors', body:data, keepalive:true}); } catch(err) {}
  }, true);
})();
