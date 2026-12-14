// שאלון אבחון זוגי → מייל למיכל
// דף באתר: /couples/questionnaire/  ·  כתובת ה-Web app נכנסת ל-_data/settings.yml תחת couples_questionnaire.send_url
// לא שומר שום דבר: מקבל את הדוח, שולח מייל אחד ומסיים.
// פריסה: Deploy > New deployment > Web app · Execute as: Me · Who has access: Anyone

var TO = 'mic.shem.tov@gmail.com';
var MAX_PER_HOUR = 40;

var CSS = 'body{font-family:Arial,sans-serif;color:#3a2d29;line-height:1.5}' +
  '.report{font-size:15px}.part{color:#7a2e3a;font-weight:bold;margin:0 0 4px}.muted{color:#7b6a61}' +
  'h2{color:#7a2e3a;margin:6px 0}h3{margin:18px 0 6px}h4{margin:12px 0 4px}' +
  'table{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0}' +
  'th,td{text-align:right;padding:6px;border-bottom:1px solid #e6d6c9;vertical-align:top}th{color:#7b6a61}' +
  '.sent-l{list-style:none;padding:0}.sent-l li{padding:5px 0;border-bottom:1px solid #e6d6c9}.sent-l span{color:#7b6a61}' +
  '.flag{background:#f3e6dc;border:2px solid #3a2d29;border-radius:10px;padding:12px 14px;margin:12px 0}' +
  '.note{background:#f3e6dc;border-radius:10px;padding:10px 12px;margin:12px 0}';

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var name = clean(d.name), partner = clean(d.partner);
    var html = String(d.html || '');
    if (!html || html.length > 400000) return out(false);
    var cache = CacheService.getScriptCache();
    var n = Number(cache.get('n') || 0);
    if (n >= MAX_PER_HOUR) return out(false);
    cache.put('n', String(n + 1), 3600);
    var subject = 'שאלון אבחון זוגי · ' + (name || 'ללא שם') + (partner ? ' ו' + partner : '');
    MailApp.sendEmail({
      to: TO,
      subject: subject,
      name: 'שאלון אבחון זוגי',
      htmlBody: '<html><head><style>' + CSS + '</style></head><body dir="rtl">' + html + '</body></html>'
    });
    return out(true);
  } catch (err) {
    return out(false);
  }
}

function doGet() { return out(true); }

function clean(s) { return String(s || '').replace(/[\r\n<>]/g, ' ').trim().slice(0, 60); }

function out(ok) {
  return ContentService.createTextOutput(JSON.stringify({ok: ok})).setMimeType(ContentService.MimeType.JSON);
}
