// אלבום תאילנד 2026 · זיכרונות המשפחה (פרויקט Apps Script נפרד)
// דף באתר: /thailand-2026/  ·  אחרי הפריסה, כתובת ה-Web app נכנסת לדף, בתוך album-data, בשדה memories.url
// פריסה: Deploy > New deployment > Web app · Execute as: Me · Who has access: Anyone
//
// מה הוא עושה: שומר כל זיכרון שבן משפחה כותב באלבום כשורה בגיליון בדרייב של מיכל,
// ומחזיר לדף את כל הזיכרונות כדי שכולם יראו אותם. בפעם הראשונה הוא יוצר את הגיליון לבד.
// מחיקה או תיקון של זיכרון: פשוט מוחקים או מתקנים את השורה בגיליון "אלבום תאילנד · זיכרונות המשפחה".

var TOKEN = 'LOI8rMqDrcHxRtz-q49yDyvJ'; // אותו ערך כמו memories.token בדף
var WHO = ['מיכל', 'אריאל', 'ניב', 'נתנאל', 'רום'];
var CHAPTERS = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'all'];
var MAX_PER_HOUR = 60;

function sheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss;
  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create('אלבום תאילנד · זיכרונות המשפחה');
    props.setProperty('SHEET_ID', ss.getId());
    var sh0 = ss.getSheets()[0];
    sh0.setName('זיכרונות');
    sh0.appendRow(['id', 'time', 'chapter', 'moment_id', 'moment', 'who', 'text']);
    sh0.setRightToLeft(true);
  }
  return ss.getSheets()[0];
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(s, max) {
  return String(s || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function doGet(e) {
  if (!e || !e.parameter || e.parameter.t !== TOKEN) return out_({ ok: false });
  var rows = sheet_().getDataRange().getValues().slice(1);
  var items = rows.filter(function (r) { return r[0] && r[6]; }).map(function (r) {
    return { id: String(r[0]), ts: r[1] instanceof Date ? r[1].getTime() : r[1], ch: String(r[2]), m: String(r[3]), mt: String(r[4]), who: String(r[5]), text: String(r[6]) };
  });
  return out_({ ok: true, items: items });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var d = JSON.parse(e.postData.contents);
    if (!d || d.t !== TOKEN || !d.item) return out_({ ok: false });
    var it = d.item;
    var who = clean_(it.who, 20), ch = clean_(it.ch, 10), text = clean_(it.text, 1200);
    if (WHO.indexOf(who) < 0 || CHAPTERS.indexOf(ch) < 0 || !text) return out_({ ok: false });
    var cache = CacheService.getScriptCache();
    var n = Number(cache.get('n') || 0);
    if (n >= MAX_PER_HOUR) return out_({ ok: false });
    cache.put('n', String(n + 1), 3600);
    var rec = { id: Utilities.getUuid().slice(0, 8), ts: Date.now(), ch: ch, m: clean_(it.m, 30), mt: clean_(it.mt, 80), who: who, text: text };
    sheet_().appendRow([rec.id, new Date(rec.ts), rec.ch, rec.m, rec.mt, rec.who, rec.text]);
    return out_({ ok: true, item: rec });
  } catch (err) {
    return out_({ ok: false });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
