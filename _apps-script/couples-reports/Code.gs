// שאלון אבחון זוגי · דוחות (פרויקט Apps Script פרטי)
// פריסה: Web app · Execute as: Me · Who has access: Only myself
// רק מיכל, כשהיא מחוברת לחשבון הגוגל שלה, יכולה לפתוח את הדף ולהריץ את הפעולות כאן.
// כל פעולה בודקת שוב שהמשתמשת היא מיכל.
// שירות מתקדם: Drive API (Services > Drive API) למחיקה סופית, בלי לעבור באשפה.

var OWNER = 'mic.shem.tov@gmail.com';
var FOLDER_ID = '1DNVQEQlFwFTNh5xi7pQxPN-E64AMaKlo';
var SITE = 'https://michalshemtov.com/couples/questionnaire/';
// מאיפה נטען קוד הדוחות (app.js, app.css). בדרך כלל אותו דף באתר.
var ASSETS = SITE;
var RETAIN_DAYS = 0; // 0 = שומרים עד שמיכל מוחקת

function guard() {
  var me = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  if (me !== OWNER) throw new Error('אין גישה');
}

function doGet(e) {
  guard();
  var t = HtmlService.createTemplateFromFile('Index');
  t.params = JSON.stringify({ p: (e && e.parameter.p) || '', t: (e && e.parameter.t) || '', id: (e && e.parameter.id) || '' });
  t.site = SITE;
  t.assets = ASSETS;
  return t.evaluate().setTitle('שאלון אבחון זוגי · דוחות')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

function all_() {
  var it = DriveApp.getFolderById(FOLDER_ID).getFiles(), list = [];
  while (it.hasNext()) {
    var f = it.next();
    if (f.isTrashed()) continue;
    try { list.push({ file: f, rec: JSON.parse(f.getBlob().getDataAsString()) }); } catch (x) {}
  }
  return list;
}

function remove_(file) { Drive.Files.remove(file.getId()); }

function purge_(list) {
  if (!RETAIN_DAYS) return list;
  var cut = Date.now() - RETAIN_DAYS * 864e5;
  return list.filter(function (x) { if (x.rec.time < cut) { remove_(x.file); return false; } return true; });
}

// רשימה לדף הראשי: בלי תשובות, רק שמות, תאריכים וקודים
function listAll() {
  guard();
  var list = purge_(all_());
  var codes = JSON.parse(PropertiesService.getScriptProperties().getProperty('codes') || '{}');
  return {
    people: list.map(function (x) { var r = x.rec; return { id: r.id, time: r.time, code: r.code, name: r.name, partner: r.partner, g: r.g, pair: r.pair }; }),
    codes: codes, site: SITE, retain: RETAIN_DAYS
  };
}

function getPair(pair) {
  guard();
  var rows = all_().filter(function (x) { return pair && x.rec.pair === pair; }).map(function (x) { return x.rec; });
  rows.sort(function (a, b) { return a.time - b.time; });
  return rows;
}

function getOne(id) {
  guard();
  var x = all_().filter(function (x) { return x.rec.id === id; })[0];
  return x ? [x.rec] : [];
}

function newCode(label) {
  guard();
  var props = PropertiesService.getScriptProperties();
  var codes = JSON.parse(props.getProperty('codes') || '{}');
  var code = rid(8);
  codes[code] = { label: String(label || '').slice(0, 60), time: Date.now() };
  props.setProperty('codes', JSON.stringify(codes));
  return { code: code, link: SITE + '?c=' + code };
}

function dropCode(code) {
  guard();
  var props = PropertiesService.getScriptProperties();
  var codes = JSON.parse(props.getProperty('codes') || '{}');
  delete codes[code];
  props.setProperty('codes', JSON.stringify(codes));
  return true;
}

// מחיקה סופית של זוג (שני הקבצים) או של מילוי בודד
function deletePair(pair) {
  guard();
  var n = 0, code = '';
  all_().forEach(function (x) { if (pair && x.rec.pair === pair) { code = x.rec.code || code; remove_(x.file); n++; } });
  if (code) dropCode(code);
  return n;
}

function deleteOne(id) {
  guard();
  var n = 0;
  all_().forEach(function (x) { if (x.rec.id === id) { remove_(x.file); n++; } });
  return n;
}

// חיבור ידני של שני מילויים בודדים, כשהשמות לא התאימו
function linkTwo(id1, id2) {
  guard();
  if (!id1 || !id2 || id1 === id2) return '';
  var xs = all_().filter(function (x) { return (x.rec.id === id1 || x.rec.id === id2) && !x.rec.pair; });
  if (xs.length !== 2) return '';
  var p = rid(10);
  xs.forEach(function (x) { x.rec.pair = p; x.file.setContent(JSON.stringify(x.rec)); });
  return p;
}

function unlink(pair) {
  guard();
  all_().forEach(function (x) { if (pair && x.rec.pair === pair) { x.rec.pair = ''; x.file.setContent(JSON.stringify(x.rec)); } });
  return true;
}

function rid(n) {
  var abc = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Math.random());
  for (var i = 0; i < n; i++) s += abc[(bytes[i] + 256) % abc.length];
  return s;
}
