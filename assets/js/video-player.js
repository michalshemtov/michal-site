/* נגן הסרטונים של האתר.
   הסרטונים נשארים ביוטיוב (מהיר וחינמי), אבל מוצגים בנגן בעיצוב האתר:
   תמונת פתיחה וכפתור משלנו, פס שליטה משלנו, ובסוף מסך סיום משלנו במקום הסרטונים המוצעים של יוטיוב.
   הסימון נוצר ב-_includes/video.html (ו-en/video.html) עם class="video-frame yt". */
(function () {
  var frames = document.querySelectorAll('.video-frame.yt[data-yt]');
  if (!frames.length) return;

  var en = (document.documentElement.lang || '').indexOf('en') === 0;
  var T = en
    ? { play: 'Play', pause: 'Pause', mute: 'Mute', unmute: 'Unmute', full: 'Full screen', again: 'Watch again', seek: 'Video progress', name: 'Michal Shem Tov · Emotional therapist' }
    : { play: 'ניגון', pause: 'השהיה', mute: 'השתקה', unmute: 'ביטול השתקה', full: 'מסך מלא', again: 'לצפות שוב', seek: 'התקדמות הסרטון', name: 'מיכל שם טוב · מטפלת רגשית' };

  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="w" d="M15.5 9a4 4 0 0 1 0 6M17.8 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    muted: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="w" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>',
    full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="w" d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/></svg>',
    again: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="w" d="M5 12a7 7 0 1 0 2.2-5.1M5 4.5v4h4"/></svg>'
  };

  var apiPromise = null;
  function loadApi() {
    if (apiPromise) return apiPromise;
    apiPromise = new Promise(function (resolve) {
      if (window.YT && window.YT.Player) return resolve(window.YT);
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (prev) prev(); resolve(window.YT); };
      var s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      document.head.appendChild(s);
    });
    return apiPromise;
  }

  var players = [];
  function fmt(t) {
    t = Math.max(0, Math.floor(t || 0));
    var m = Math.floor(t / 60), s = t % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  }
  var canFull = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);

  function setup(frame) {
    var id = frame.getAttribute('data-yt');
    var title = frame.getAttribute('data-title') || '';
    var playLink = frame.querySelector('.yt-play');
    var player = null, timer = null, idle = null, started = false;

    playLink.addEventListener('click', function (e) {
      e.preventDefault();
      if (player && player.playVideo) { player.playVideo(); return; }
      start();
    });
    // מתחילים לטעון את יוטיוב כבר כשהאצבע נוגעת, כדי שהסרטון יעלה מהר
    playLink.addEventListener('pointerdown', loadApi, { passive: true });

    function start() {
      frame.classList.add('is-loading');
      loadApi().then(function (YT) {
        var holder = el('div', 'yt-holder');
        var target = el('div');
        holder.appendChild(target);
        frame.insertBefore(holder, frame.firstChild);
        buildUi();
        player = new YT.Player(target, {
          host: 'https://www.youtube-nocookie.com',
          videoId: id,
          playerVars: { autoplay: 1, controls: 0, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3, disablekb: 1, fs: 0, cc_load_policy: 0, hl: en ? 'en' : 'iw' },
          events: {
            onReady: function () { player.playVideo(); setTimeout(function () { if (!started) frame.classList.remove('is-loading'); }, 2500); },
            onStateChange: onState
          }
        });
        var iframe = player.getIframe && player.getIframe();
        if (iframe) { iframe.title = title; iframe.setAttribute('tabindex', '-1'); }
        players.push({ frame: frame, get: function () { return player; } });
      });
    }

    var ui = {};
    function buildUi() {
      ui.shield = el('button', 'yt-shield');
      ui.shield.type = 'button';
      ui.shield.setAttribute('aria-label', T.pause);
      ui.bar = el('div', 'yt-bar');
      ui.bar.dir = 'ltr';
      ui.toggle = el('button', 'yt-btn yt-toggle', ICON.pause);
      ui.toggle.type = 'button';
      ui.toggle.setAttribute('aria-label', T.pause);
      ui.seek = el('input', 'yt-seek');
      ui.seek.type = 'range'; ui.seek.min = 0; ui.seek.max = 1000; ui.seek.step = 1; ui.seek.value = 0;
      ui.seek.setAttribute('aria-label', T.seek);
      ui.time = el('span', 'yt-time', '0:00');
      ui.mute = el('button', 'yt-btn yt-mute', ICON.vol);
      ui.mute.type = 'button';
      ui.mute.setAttribute('aria-label', T.mute);
      ui.bar.appendChild(ui.toggle); ui.bar.appendChild(ui.seek); ui.bar.appendChild(ui.time); ui.bar.appendChild(ui.mute);
      if (canFull) {
        ui.full = el('button', 'yt-btn yt-full', ICON.full);
        ui.full.type = 'button';
        ui.full.setAttribute('aria-label', T.full);
        ui.bar.appendChild(ui.full);
        ui.full.addEventListener('click', function () {
          var d = document;
          if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
          else (frame.requestFullscreen || frame.webkitRequestFullscreen).call(frame);
        });
      }
      ui.end = el('div', 'yt-end');
      var again = el('button', 'yt-again', ICON.again + '<span>' + T.again + '</span>');
      again.type = 'button';
      ui.end.appendChild(again);
      var ctaUrl = frame.getAttribute('data-cta-url');
      if (ctaUrl) {
        var cta = el('a', 'yt-cta');
        cta.href = ctaUrl;
        cta.textContent = frame.getAttribute('data-cta') || '';
        ui.end.appendChild(cta);
      }
      ui.end.appendChild(el('p', 'yt-sign', T.name));
      frame.appendChild(ui.shield); frame.appendChild(ui.bar); frame.appendChild(ui.end);

      ui.shield.addEventListener('click', togglePlay);
      ui.toggle.addEventListener('click', togglePlay);
      again.addEventListener('click', function () { player.seekTo(0, true); player.playVideo(); });
      ui.mute.addEventListener('click', function () {
        if (player.isMuted()) player.unMute(); else player.mute();
        setTimeout(syncMute, 60);
      });
      ui.seek.addEventListener('input', function () {
        var d = player.getDuration() || 0;
        player.seekTo(d * ui.seek.value / 1000, true);
        paint();
      });
      ['pointermove', 'touchstart', 'focusin'].forEach(function (ev) {
        frame.addEventListener(ev, wake, { passive: true });
      });
    }

    function syncMute() {
      var m = player.isMuted();
      ui.mute.innerHTML = m ? ICON.muted : ICON.vol;
      ui.mute.setAttribute('aria-label', m ? T.unmute : T.mute);
    }
    function togglePlay() {
      if (!player) return;
      if (player.getPlayerState() === 1) player.pauseVideo(); else player.playVideo();
    }
    function wake() {
      frame.classList.add('is-awake');
      clearTimeout(idle);
      idle = setTimeout(function () { frame.classList.remove('is-awake'); }, 2600);
    }
    function paint() {
      var d = player.getDuration() || 0, c = player.getCurrentTime() || 0;
      var p = d ? c / d : 0;
      if (document.activeElement !== ui.seek) ui.seek.value = Math.round(p * 1000);
      ui.seek.style.setProperty('--p', (p * 100).toFixed(2) + '%');
      ui.time.textContent = fmt(c) + ' / ' + fmt(d);
    }
    function onState(e) {
      var s = e.data;
      frame.classList.toggle('is-playing', s === 1);
      frame.classList.toggle('is-paused', s === 2);
      frame.classList.toggle('is-ended', s === 0);
      if (s === 1) {
        started = true;
        frame.classList.add('is-started');
        frame.classList.remove('is-loading');
        ui.toggle.innerHTML = ICON.pause; ui.toggle.setAttribute('aria-label', T.pause);
        ui.shield.setAttribute('aria-label', T.pause);
        clearInterval(timer); timer = setInterval(paint, 250);
        syncMute(); wake();
        players.forEach(function (o) {
          var p = o.get();
          if (o.frame !== frame && p && p.getPlayerState && p.getPlayerState() === 1) p.pauseVideo();
        });
      } else {
        clearInterval(timer);
        ui.toggle.innerHTML = ICON.play; ui.toggle.setAttribute('aria-label', T.play);
        ui.shield.setAttribute('aria-label', T.play);
        if (s === 0 || s === 2) paint();
      }
    }
  }

  for (var i = 0; i < frames.length; i++) setup(frames[i]);
})();
