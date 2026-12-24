/* הקראה בקול הקריינית: מנגן קבצים מוקלטים ברצף, מתוך כפתורי .nr-btn (ראו _includes/narration.html).
   לחיצה: מתחיל. עוד לחיצה: עוצר במקום. עוד לחיצה: ממשיך מאותה נקודה. */
(function () {
  if (window.__narration) return; window.__narration = 1;
  var css = document.createElement("style");
  css.textContent =
    ".nr-btn{display:inline-flex;align-items:center;gap:10px;min-height:48px;margin:0 0 20px;padding:0 22px;border-radius:999px;border:1.5px solid var(--acc,#7a2e3a);background:#fffaf5;color:var(--acc,#7a2e3a);font:inherit;font-weight:700;cursor:pointer}" +
    ".nr-btn:focus-visible{outline:3px solid #e8b9a8;outline-offset:3px}" +
    ".nr-ic{width:0;height:0;border-style:solid;border-width:7px 0 7px 12px;border-color:transparent transparent transparent currentColor}" +
    ".nr-btn[aria-pressed=true] .nr-ic{width:12px;height:14px;border:0;border-inline:4px solid currentColor}" +
    "@media print{.nr-btn{display:none!important}}";
  document.head.appendChild(css);
  var audio = new Audio(), cur = null; audio.preload = "none";
  function ui(b, on, text) { b.setAttribute("aria-pressed", on ? "true" : "false"); b.querySelector(".nr-t").textContent = text; }
  function src(b) { return b.dataset.files.split(",")[b._i].trim() + "?v=" + b.dataset.v; }
  function run(b) { var p = audio.play(); if (p) p.catch(function (e) { if (e.name !== "AbortError" && cur === b) fail(b); }); ui(b, true, "לעצור"); }
  function load(b) { audio.src = src(b); run(b); }
  function fail(b) { cur = null; b._i = 0; ui(b, false, "ההקלטה לא נטענה, לנסות שוב"); }
  function reset() { if (!cur) return; var b = cur; cur = null; b._i = 0; audio.pause(); ui(b, false, b.dataset.label); }
  audio.addEventListener("ended", function () { var b = cur; if (!b) return; if (++b._i < b.dataset.files.split(",").length) load(b); else reset(); });
  audio.addEventListener("error", function () { if (cur) fail(cur); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".nr-btn"); if (!b) return;
    if (cur === b) { if (audio.paused) run(b); else { audio.pause(); ui(b, false, "להמשיך להקשיב"); } return; }
    reset(); cur = b; b._i = 0; load(b);
  });
  // כשהאזור של הכפתור מוסתר (למשל אחרי שליחת טופס) אפשר לעצור עם narrationStop()
  window.narrationStop = reset;
  addEventListener("pagehide", reset);
})();
