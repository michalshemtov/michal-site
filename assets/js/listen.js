/* כפתור הקראה בולט לדפים עם הרבה טקסט (לקח 6 מהמכירה הראשונה, 16.12.2026).
   מקריא את מה שמוצג עכשיו בדף (בלשונית/בשלב הפתוח), מהמקום שבו נמצאים במסך והלאה.
   קול עברי של המכשיר. כשאין קול (למשל בתוך אפליקציה), מופיעה הערה עם הצעה לפתוח בכרום.
   שימוש: <script src="/assets/js/listen.js" defer></script>. אפשר data-root="#id" על התג כדי להקריא רק אזור מסוים. */
(function () {
  if (window.__listen) return; window.__listen = 1;
  var me = document.currentScript, rootSel = (me && me.getAttribute("data-root")) || "main";
  var ok = "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
  var voice = null, playing = false, started = false, cur = null;
  var FEM = /hila|carmit|female|woman|נשי|הילה|כרמית/i, MAL = /asaf|avri|\bmale\b|\bman\b|גבר|אסף|אברי/i;
  function isHe(v) { return /^(he|iw)([-_]|$)/i.test(v.lang || ""); }
  function pick() {
    var l = speechSynthesis.getVoices().filter(isHe);
    var r = function (v) { return (FEM.test(v.name) ? 8 : 0) - (MAL.test(v.name) ? 8 : 0) + (/^he[-_]IL$/i.test(v.lang) ? 4 : 0) + (/natural|online|google/i.test(v.name) ? 2 : 0); };
    l.sort(function (a, b) { return r(b) - r(a); });
    return l[0] || null;
  }
  if (ok) { voice = pick(); if (!voice) { speechSynthesis.onvoiceschanged = function () { voice = voice || pick(); }; setTimeout(function () { voice = voice || pick(); }, 800); } }

  var css = document.createElement("style");
  css.textContent =
    ".foot{padding-bottom:88px!important}" +
    ".lsn-btn{position:fixed;bottom:max(16px,env(safe-area-inset-bottom));inset-inline-start:16px;z-index:60;display:inline-flex;align-items:center;gap:8px;" +
    "min-height:52px;padding:0 20px;border:0;border-radius:999px;background:#7a2e3a;color:#fff;font:800 17px/1 Assistant,Arial,sans-serif;" +
    "box-shadow:0 6px 18px rgba(60,30,20,.28);cursor:pointer}" +
    ".lsn-btn svg{width:22px;height:22px;fill:currentColor;flex:none}" +
    ".lsn-btn[aria-pressed=true]{background:#3a2d29}" +
    ".lsn-btn:focus-visible{outline:3px solid #e8b9a8;outline-offset:3px}" +
    ".lsn-now{background:rgba(232,213,198,.55);border-radius:6px;box-shadow:0 0 0 4px rgba(232,213,198,.55)}" +
    ".lsn-note{position:fixed;bottom:calc(max(16px,env(safe-area-inset-bottom)) + 62px);inset-inline-start:16px;z-index:60;max-width:min(320px,calc(100% - 32px));" +
    "margin:0;padding:10px 14px;border-radius:14px;background:#fffaf5;color:#3a2d29;font:15px/1.45 Assistant,Arial,sans-serif;box-shadow:0 6px 18px rgba(60,30,20,.2)}" +
    "@media print{.lsn-btn,.lsn-note{display:none!important}}";
  document.head.appendChild(css);

  var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
  var ICON_STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>';
  var b = document.createElement("button");
  b.type = "button"; b.className = "lsn-btn"; b.setAttribute("aria-pressed", "false");
  function label(on) { b.innerHTML = (on ? ICON_STOP : ICON_PLAY) + "<span>" + (on ? "לעצור" : "להקשיב לדף") + "</span>"; b.setAttribute("aria-pressed", on ? "true" : "false"); }
  label(false);

  function note(msg) {
    var n = document.querySelector(".lsn-note");
    if (!n) { n = document.createElement("p"); n.className = "lsn-note"; n.setAttribute("role", "status"); document.body.appendChild(n); }
    n.textContent = msg;
    clearTimeout(note.t); note.t = setTimeout(function () { n.remove(); }, 9000);
  }
  function noVoice() { stop(); note("בחלון הזה אין גישה לקול של הטלפון. כדי לשמוע את הדף, פתחו את הקישור בדפדפן כרום או ספארי."); }

  var SEL = "h1,h2,h3,h4,p,li,summary,label,blockquote,dt,dd,figcaption,.read";
  function visible(el) {
    if (!el.getClientRects().length) return false;
    if (el.closest("[aria-hidden=true],nav,script,style,button,.lsn-note,.noread")) return false;
    var s = getComputedStyle(el); return s.visibility !== "hidden";
  }
  function blocks() {
    var root = document.querySelector(rootSel) || document.body;
    var all = [].slice.call(root.querySelectorAll(SEL)).filter(visible);
    all = all.filter(function (el) { var p = el.parentElement && el.parentElement.closest(SEL); return !p || !root.contains(p) || !visible(p); });
    var top = 0;
    for (var i = 0; i < all.length; i++) { if (all[i].getBoundingClientRect().bottom > 60) { top = i; break; } }
    return all.slice(top).map(function (el) {
      var t = "";
      el.childNodes.forEach(function walk(n) {
        if (n.nodeType === 3) t += n.nodeValue;
        else if (n.nodeType === 1) {
          if (n.matches("input,select,textarea")) { if (n.type === "text" && n.value) t += " " + n.value + " "; return; }
          if (n.matches("button,[aria-hidden=true],script,style,.noread") || !n.getClientRects().length) return;
          n.childNodes.forEach(walk);
          if (/^(BR|DIV|P|LI)$/.test(n.tagName)) t += ". ";
        }
      });
      return { el: el, t: t.replace(/\s+/g, " ").replace(/[׳']/g, "").trim() };
    }).filter(function (x) { return /[֐-׿A-Za-z0-9]/.test(x.t); });
  }
  function mark(el) { if (cur) cur.classList.remove("lsn-now"); cur = el; if (el) el.classList.add("lsn-now"); }
  function stop() { playing = false; label(false); mark(null); if (ok) try { speechSynthesis.cancel(); } catch (e) {} }
  function play() {
    if (!ok) return noVoice();
    if (!voice) voice = pick();
    if (!voice && speechSynthesis.getVoices().length) return noVoice();
    var list = blocks(); if (!list.length) return;
    try { speechSynthesis.cancel(); speechSynthesis.resume(); } catch (e) {}
    playing = true; started = false; label(true);
    list.forEach(function (x, k) {
      (x.t.match(/[^.?!:;]+[.?!:;]*/g) || [x.t]).forEach(function (s, j, arr) {
        s = s.trim(); if (!s) return;
        var u = new SpeechSynthesisUtterance(s);
        if (voice) u.voice = voice; u.lang = (voice && voice.lang) || "he-IL"; u.rate = .95;
        u.onstart = function () { started = true; if (j === 0 && playing) { mark(x.el); var r = x.el.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) x.el.scrollIntoView({ block: "center", behavior: "smooth" }); } };
        u.onerror = function (e) { if (e.error === "interrupted" || e.error === "canceled") return; if (!started) noVoice(); };
        if (k === list.length - 1 && j === arr.length - 1) u.onend = function () { if (playing) stop(); };
        speechSynthesis.speak(u);
      });
    });
    if (!voice) setTimeout(function () { if (!started && playing) noVoice(); }, 2500);
  }
  b.onclick = function () { playing ? stop() : play(); };
  // מעבר לשונית/שלב עוצר את ההקראה, כדי שלא תמשיך לקרוא מה שכבר לא על המסך
  document.addEventListener("click", function (e) {
    if (playing && e.target !== b && !b.contains(e.target) && e.target.closest("button,[role=tab],a,summary")) stop();
  }, true);
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); });
  addEventListener("pagehide", stop);
  function add() { document.body.appendChild(b); }
  document.body ? add() : document.addEventListener("DOMContentLoaded", add);
})();
