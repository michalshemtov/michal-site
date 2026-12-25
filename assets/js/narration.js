/* הקראה בקול הקריינית: מנגן קבצים מוקלטים ברצף, מתוך כפתורי .nr-btn (ראו _includes/narration.html).
   לחיצה: מתחיל. עוד לחיצה: עוצר במקום. עוד לחיצה: ממשיך מאותה נקודה.
   לחצני המהירות: ×1 הוא הקצב שהוקלט. גובה הקול לא משתנה, והבחירה נשמרת בין קטעים ובין דפים. */
(function () {
  if (window.__narration) return; window.__narration = 1;
  var css = document.createElement("style");
  css.textContent =
    ".nr{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 20px}" +
    ".nr-sp{display:inline-flex;gap:2px;padding:2px;border-radius:999px;border:1.5px solid var(--nude-2,#e6d6c9);background:#fffaf5}" +
    ".nr-sp button{min-width:46px;min-height:44px;margin:0;padding:0 6px;border:0;border-radius:999px;background:none;color:var(--acc,#7a2e3a);font:inherit;font-size:.95rem;font-weight:700;direction:ltr;cursor:pointer}" +
    ".nr-sp button[aria-pressed=true]{background:var(--acc,#7a2e3a);color:#fff}" +
    ".nr-btn{display:inline-flex;align-items:center;gap:10px;min-height:48px;margin:0;padding:0 22px;border-radius:999px;border:1.5px solid var(--acc,#7a2e3a);background:#fffaf5;color:var(--acc,#7a2e3a);font:inherit;font-weight:700;cursor:pointer}" +
    ".nr-btn:focus-visible,.nr-sp button:focus-visible{outline:3px solid #e8b9a8;outline-offset:3px}" +
    ".nr-ic{width:0;height:0;border-style:solid;border-width:7px 0 7px 12px;border-color:transparent transparent transparent currentColor}" +
    ".nr-btn[aria-pressed=true] .nr-ic{width:12px;height:14px;border:0;border-inline:4px solid currentColor}" +
    "@media print{.nr{display:none!important}}";
  document.head.appendChild(css);
  var audio = new Audio(), cur = null; audio.preload = "none";
  var SP = [1, 1.2, 1.5, 1.75, 2], KEY = "nr-speed", sp = 1;
  audio.preservesPitch = audio.webkitPreservesPitch = audio.mozPreservesPitch = true;
  function saved() { try { var n = +localStorage.getItem(KEY); if (SP.indexOf(n) > -1) sp = n; } catch (e) {} }
  function speed() {
    // טעינת קובץ חדש מחזירה את playbackRate ל-defaultPlaybackRate, ולכן קובעים את שניהם
    audio.defaultPlaybackRate = audio.playbackRate = sp;
    document.querySelectorAll(".nr-sp button").forEach(function (x) { x.setAttribute("aria-pressed", +x.dataset.sp === sp ? "true" : "false"); });
  }
  document.querySelectorAll(".nr").forEach(function (n) {
    var g = document.createElement("span"); g.className = "nr-sp"; g.setAttribute("role", "group"); g.setAttribute("aria-label", "מהירות ההקראה");
    SP.forEach(function (v) {
      var x = document.createElement("button"); x.type = "button"; x.dataset.sp = v; x.textContent = "×" + v;
      x.setAttribute("aria-label", v === 1 ? "מהירות רגילה" : "מהירות כפול " + v); g.appendChild(x);
    });
    n.appendChild(g);
  });
  saved(); speed();
  function ui(b, on, text) { b.setAttribute("aria-pressed", on ? "true" : "false"); b.querySelector(".nr-t").textContent = text; }
  function src(b) { return b.dataset.files.split(",")[b._i].trim() + "?v=" + b.dataset.v; }
  function run(b) { var p = audio.play(); if (p) p.catch(function (e) { if (e.name !== "AbortError" && cur === b) fail(b); }); ui(b, true, "לעצור"); }
  function load(b) { audio.src = src(b); run(b); }
  function fail(b) { cur = null; b._i = 0; ui(b, false, "ההקלטה לא נטענה, לנסות שוב"); }
  function reset() { if (!cur) return; var b = cur; cur = null; b._i = 0; audio.pause(); ui(b, false, b.dataset.label); }
  audio.addEventListener("ended", function () { var b = cur; if (!b) return; if (++b._i < b.dataset.files.split(",").length) load(b); else reset(); });
  audio.addEventListener("error", function () { if (cur) fail(cur); });
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var x = e.target.closest(".nr-sp button");
    if (x) { sp = +x.dataset.sp; try { localStorage.setItem(KEY, sp); } catch (err) {} speed(); return; }
    var b = e.target.closest(".nr-btn"); if (!b) return;
    if (cur === b) { if (audio.paused) run(b); else { audio.pause(); ui(b, false, "להמשיך להקשיב"); } return; }
    reset(); cur = b; b._i = 0; load(b);
  });
  // כשהאזור של הכפתור מוסתר (למשל אחרי שליחת טופס) אפשר לעצור עם narrationStop()
  // narrationStop(כפתור) עוצר רק אם הכפתור הזה מתנגן
  window.narrationStop = function (b) { if (!b || b === cur) reset(); };
  addEventListener("pagehide", function () { reset(); });
  addEventListener("pageshow", function () { saved(); speed(); });
})();
