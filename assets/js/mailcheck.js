/* בדיקת טעויות הקלדה בכתובת מייל ("התכוונת ל־gmail.com?").
   לקח מהמכירה הראשונה של "על השולחן" (16.12.2026): קונה כתב gmai.com והגישה לא הגיעה.
   עובד על כל שדה מייל באתר, גם בטפסים של רב מסר שנטענים אחר כך.
   כשיש הצעה: מופיעה שורה מתחת לשדה עם כפתור תיקון. לחיצה ראשונה על כפתור השליחה נעצרת פעם אחת כדי שיראו את ההצעה. */
(function () {
  if (window.__mailcheck) return; window.__mailcheck = 1;
  var DOMAINS = ["gmail.com", "walla.co.il", "walla.com", "hotmail.com", "hotmail.co.il", "yahoo.com", "outlook.com",
    "outlook.co.il", "icloud.com", "live.com", "me.com", "bezeqint.net", "012.net.il", "netvision.net.il", "zahav.net.il",
    "smile.net.il", "013.net", "inter.net.il", "googlemail.com", "msn.com", "aol.com", "protonmail.com", "mac.com"];
  var FIX = { "gmai.com": "gmail.com", "gmial.com": "gmail.com", "gamil.com": "gmail.com", "gmail.co": "gmail.com",
    "gmail.co.il": "gmail.com", "gmail.il": "gmail.com", "gmal.com": "gmail.com", "gnail.com": "gmail.com", "gmail.con": "gmail.com",
    "gmail.cim": "gmail.com", "gmail.om": "gmail.com", "gmail.cm": "gmail.com", "gmaill.com": "gmail.com", "gmali.com": "gmail.com",
    "gimail.com": "gmail.com", "gmeil.com": "gmail.com", "g.mail.com": "gmail.com", "gemail.com": "gmail.com",
    "wala.co.il": "walla.co.il", "walla.co": "walla.co.il", "walla.co.l": "walla.co.il", "walla.il": "walla.co.il",
    "hotmai.com": "hotmail.com", "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com", "hotmail.co": "hotmail.com",
    "homail.com": "hotmail.com", "yahoo.co": "yahoo.com", "yaho.com": "yahoo.com", "outlook.co": "outlook.com",
    "outlok.com": "outlook.com", "icloud.co": "icloud.com", "iclod.com": "icloud.com", "icoud.com": "icloud.com" };
  var en = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;
  var T = en ? { q: "Did you mean ", fix: "Yes, fix it", no: "No, it's correct" }
             : { q: "התכוונת ל־", fix: "כן, לתקן", no: "לא, זה נכון" };

  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var p = [], i, j;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      var c = [i];
      for (j = 1; j <= b.length; j++) {
        var x = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) x = Math.min(x, p[j - 2] + 1);
        c[j] = x;
      }
      p = c;
    }
    return p[b.length];
  }
  function suggest(v) {
    v = String(v || "").trim().toLowerCase().replace(/\s+/g, "");
    var at = v.lastIndexOf("@");
    if (at < 1 || at === v.length - 1) return "";
    var user = v.slice(0, at), raw = v.slice(at + 1), dom = raw.replace(/\.+$/, "").replace(/,/g, ".");
    if (DOMAINS.indexOf(dom) > -1) return dom === raw ? "" : user + "@" + dom;
    var best = FIX[dom] || "", bd = 3;
    if (!best) DOMAINS.forEach(function (d) { var n = lev(dom, d); if (n < bd && n <= (d.length > 9 ? 2 : 1)) { bd = n; best = d; } });
    return best ? user + "@" + best : "";
  }
  function isMail(el) {
    if (!el || el.tagName !== "INPUT") return false;
    var n = (el.name || "") + " " + (el.id || "");
    return el.type === "email" || el.autocomplete === "email" || /\[1_Fixed\]|e-?mail/i.test(n);
  }
  function box(el) {
    var h = el.__mcBox;
    if (h && h.isConnected) return h;
    h = document.createElement("p");
    h.className = "mailcheck"; h.setAttribute("role", "status"); h.setAttribute("aria-live", "polite");
    h.style.cssText = "margin:6px 0 2px;font-size:15px;line-height:1.4;color:#7a2e3a;text-align:start";
    el.insertAdjacentElement("afterend", h);
    el.__mcBox = h;
    return h;
  }
  function btn(txt, bold) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = txt;
    b.style.cssText = "font:inherit;margin-inline-start:8px;padding:4px 12px;border-radius:999px;cursor:pointer;" +
      (bold ? "background:#7a2e3a;color:#fff;border:0;font-weight:700" : "background:transparent;color:#7a2e3a;border:1px solid #c9a9a0");
    return b;
  }
  function setVal(el, v) {
    var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
    d && d.set ? d.set.call(el, v) : (el.value = v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function check(el) {
    var s = el.__mcOk === el.value ? "" : suggest(el.value), h = el.__mcBox;
    el.__mcPending = s;
    if (!s) { if (h) h.remove(); return; }
    h = box(el); h.textContent = "";
    var q = document.createElement("span"); q.textContent = T.q;
    var b = document.createElement("b"); b.dir = "ltr"; b.textContent = s;
    q.appendChild(b); q.appendChild(document.createTextNode("?"));
    var y = btn(T.fix, 1), n = btn(T.no, 0);
    y.onclick = function () { setVal(el, s); el.__mcPending = ""; h.remove(); };
    n.onclick = function () { el.__mcOk = el.value; el.__mcPending = ""; h.remove(); };
    h.appendChild(q); h.appendChild(y); h.appendChild(n);
  }
  document.addEventListener("focusout", function (e) { if (isMail(e.target)) check(e.target); }, true);
  document.addEventListener("change", function (e) { if (isMail(e.target)) check(e.target); }, true);
  function scope(t) {
    var f = t.closest("form, .RMFORM, .rv-form");
    if (f) return f;
    for (var a = t.parentElement, k = 0; a && k < 4; a = a.parentElement, k++)
      if ([].some.call(a.querySelectorAll("input"), isMail)) return a;
    return null;
  }
  function guard(e) {
    var t = e.target && e.target.closest && e.target.closest("button, input[type=submit], a.submitButtonContainer, .submitButton");
    if (!t || (t.type === "button" && !t.classList.contains("submitButton"))) return;
    if (t.closest(".mailcheck")) return;
    var root = scope(t), hit = null;
    if (!root) return;
    root.querySelectorAll("input").forEach(function (i) { if (!hit && isMail(i)) { check(i); if (i.__mcPending && !i.__mcShown) hit = i; } });
    if (!hit) return;
    hit.__mcShown = 1;
    e.preventDefault(); e.stopImmediatePropagation();
    if (hit.__mcBox) hit.__mcBox.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  document.addEventListener("click", guard, true);
  document.addEventListener("submit", function (e) {
    var hit = null;
    e.target.querySelectorAll && e.target.querySelectorAll("input").forEach(function (i) { if (!hit && isMail(i)) { check(i); if (i.__mcPending && !i.__mcShown) hit = i; } });
    if (!hit) return;
    hit.__mcShown = 1; e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  window.mailSuggest = suggest;
})();
