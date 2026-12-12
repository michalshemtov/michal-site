/**
 * גיבוי הרשמות מהאתר לגוגל שיט.
 * מדביקים בגוגל שיט: הרחבות > Apps Script, ואז פריסה > פריסה חדשה > אפליקציית אינטרנט,
 * "הפעלה בתור: אני", "למי יש גישה: כל אחד". את הכתובת שמתקבלת שמים ב-_data/settings.yml תחת forms.backup_url.
 */
function doPost(e) {
  var p = (e && e.parameter) || {};
  var email = String(p.email || '').trim();
  if (!email || email.indexOf('@') < 0 || email.length > 200) return ContentService.createTextOutput('skip');
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(['תאריך', 'שם', 'מייל', 'רשימה ברב מסר', 'עמוד']);
  var clean = function (v) { v = String(v || '').slice(0, 200); return /^[=+\-@]/.test(v) ? "'" + v : v; };
  sheet.appendRow([new Date(), clean(p.name), clean(email), clean(p.list), clean(p.page)]);
  return ContentService.createTextOutput('ok');
}
