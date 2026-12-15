// שאלון אבחון זוגי · קליטה (פרויקט Apps Script ציבורי)
// דף באתר: /couples/questionnaire/  ·  כתובת ה-Web app נכנסת ל-_data/settings.yml תחת couples_questionnaire.send_url
// פריסה: Web app · Execute as: Me · Who has access: Anyone
//
// מה הוא עושה: מקבל את התשובות של בן או בת זוג אחד, שומר אותן כקובץ JSON בתיקייה הפרטית בדרייב של מיכל,
// מחבר לבן או בת הזוג (לפי קוד הזוג מהקישור, ובלי קוד לפי השמות), וכשהשני מסיים שולח למיכל מייל אחד עם שלושה קישורים.
// אין כאן שום פעולת קריאה: הדוחות נפתחים רק בפרויקט הנפרד "שאלון אבחון זוגי · דוחות", שרק מיכל יכולה לפתוח.

var OWNER = 'mic.shem.tov@gmail.com';
var FOLDER_ID = '1DNVQEQlFwFTNh5xi7pQxPN-E64AMaKlo';
var VIEWER_URL = ''; // כתובת ה-Web app של "שאלון אבחון זוגי · דוחות"
var MAX_PER_HOUR = 40;

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse(e.postData.contents);
    var a = d.answers;
    if (!a || typeof a !== 'object' || !isArr(a.q2, 68) || !isArr(a.ll, 30) || !isArr(a.q3, 10) || !isArr(a.q1, 57)) return out(false);
    if (a.g !== 'f' && a.g !== 'm') return out(false);
    var cache = CacheService.getScriptCache();
    var n = Number(cache.get('n') || 0);
    if (n >= MAX_PER_HOUR) return out(false);
    cache.put('n', String(n + 1), 3600);

    var rec = {
      id: rid(10),
      time: Date.now(),
      code: String(d.couple || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 20),
      name: clean(d.name || a.me),
      partner: clean(d.partner || a.pa),
      g: a.g,
      pair: '',
      answers: a
    };
    var body = JSON.stringify(rec);
    if (body.length > 300000) return out(false);

    var folder = DriveApp.getFolderById(FOLDER_ID);
    var all = readAll(folder);
    var mate = findMate(rec, all);
    if (mate) {
      rec.pair = rid(10);
      mate.rec.pair = rec.pair;
      mate.file.setContent(JSON.stringify(mate.rec));
    }
    folder.createFile(rec.id + '.json', JSON.stringify(rec), 'application/json');
    if (mate) notify(mate.rec, rec);
    return out(true);
  } catch (err) {
    console.error(err);
    return out(false);
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function doGet() { return out(true); }

function findMate(rec, all) {
  var open = all.filter(function (x) { return !x.rec.pair && x.rec.g; });
  open.sort(function (x, y) { return y.rec.time - x.rec.time; });
  if (rec.code) {
    for (var i = 0; i < open.length; i++) if (open[i].rec.code === rec.code) return open[i];
  }
  if (rec.partner) {
    for (var j = 0; j < open.length; j++) {
      var o = open[j].rec;
      if (o.code && rec.code && o.code !== rec.code) continue;
      if (norm(o.name) === norm(rec.partner) && norm(o.partner) === norm(rec.name)) return open[j];
    }
  }
  return null;
}

function notify(a, b) {
  var names = (a.name || 'ללא שם') + ' ו' + (b.name || 'ללא שם');
  var link = function (t) { return VIEWER_URL + '?p=' + a.pair + '&t=' + t; };
  var html = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px;line-height:1.7">' +
    '<p>' + esc(names) + ' סיימו את שאלון האבחון הזוגי.</p>' +
    '<p><a href="' + link('c') + '">הסיכום הזוגי</a><br>' +
    '<a href="' + link('a') + '">הדוח של ' + esc(a.name || 'בן או בת הזוג הראשון') + '</a><br>' +
    '<a href="' + link('b') + '">הדוח של ' + esc(b.name || 'בן או בת הזוג השני') + '</a></p>' +
    '<p style="color:#7b6a61;font-size:13px">הקישורים נפתחים רק כשאת מחוברת לחשבון הגוגל שלך.</p></div>';
  MailApp.sendEmail({ to: OWNER, subject: 'שאלון אבחון זוגי · ' + names, name: 'שאלון אבחון זוגי', htmlBody: html,
    body: names + ' סיימו את השאלון. הסיכום הזוגי: ' + link('c') });
}

function readAll(folder) {
  var it = folder.getFiles(), list = [];
  while (it.hasNext()) {
    var f = it.next();
    if (f.isTrashed()) continue;
    try { list.push({ file: f, rec: JSON.parse(f.getBlob().getDataAsString()) }); } catch (e) {}
  }
  return list;
}

function isArr(v, n) { return Array.isArray(v) && v.length === n; }
function clean(s) { return String(s || '').replace(/[\r\n<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); }
function norm(s) { return String(s || '').replace(/[^֐-׿A-Za-z0-9]/g, '').toLowerCase(); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function rid(n) {
  var abc = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Math.random());
  for (var i = 0; i < n; i++) s += abc[(bytes[i] + 256) % abc.length];
  return s;
}
function out(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
