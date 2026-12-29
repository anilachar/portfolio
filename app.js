(function () {
  'use strict';

  var hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var gridCards = Array.prototype.slice.call(document.querySelectorAll('#work-grid .card'));
  var dialog = document.getElementById('player');
  var frame = dialog.querySelector('.player-frame');
  var caption = dialog.querySelector('.player-cap');
  var previewTimer = null;
  var previewFrame = null;
  var lastFocus = null;

  // ---- entry: a film leader you tap to roll -------------------------------
  var rootEl = document.documentElement;
  var entry = document.getElementById('entry');
  var entryBtn = document.getElementById('entryOpen');
  var entryCount = document.getElementById('entryCount');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var opened = false;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function revealWork() {
    try { localStorage.setItem('aa-work', '1'); } catch (err) {}
    rootEl.classList.remove('gated');
    var targets = [document.querySelector('.reel'), document.querySelector('.featured')]
      .concat(gridCards)
      .concat([document.querySelector('.about'), document.querySelector('.titles'),
               document.querySelector('.credits'), document.querySelector('.tools'),
               document.querySelector('.contact')])
      .filter(Boolean);
    targets.forEach(function (el, i) {
      el.style.animationDelay = (i * 60) + 'ms';
      el.classList.add('seq', 'in');
    });
    window.setTimeout(function () {
      targets.forEach(function (el) { el.style.animationDelay = ''; });
    }, targets.length * 60 + 1000);
    window.setTimeout(function () {
      document.querySelectorAll('.reveal:not(.in)').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.15) el.classList.add('in');
      });
    }, 240);
  }

  function finishEntry() {
    if (opened) return;
    opened = true;
    entry.classList.add('open');
    window.setTimeout(revealWork, 200);
    window.setTimeout(function () {
      entry.classList.add('done');
      if (entryBtn) entryBtn.blur();
    }, 1000);
  }

  function openEntry() {
    if (opened || !entry) return;
    startBed();                       // must run inside the tap, or it never plays
    if (reduceMotion) { finishEntry(); return; }
    if (entryBtn) entryBtn.classList.add('counting');
    var n = 3;
    if (entryCount) entryCount.textContent = '3';
    var tick = window.setInterval(function () {
      n -= 1;
      if (n > 0) {
        if (entryCount) {
          entryCount.textContent = String(n);
          entryCount.style.animation = 'none';
          void entryCount.offsetWidth;
          entryCount.style.animation = '';
        }
      } else {
        window.clearInterval(tick);
        finishEntry();
      }
    }, 300);
  }

  if (entry && rootEl.classList.contains('gated')) {
    if (entryBtn) entryBtn.addEventListener('click', openEntry);
    entry.addEventListener('click', function (e) { if (e.target === entry) openEntry(); });
  }

  // ---- sound: the track starts on the entry tap ---------------------------
  var bed = document.getElementById('bed');
  var soundBtn = document.getElementById('sound');
  var soundLabel = document.getElementById('soundLabel');
  var bedPlaying = false;
  var BED_SRC = 'assets/audio/bed.m4a';

  function paintSound(on) {
    if (!soundBtn) return;
    soundBtn.hidden = false;
    soundBtn.classList.toggle('on', on);
    soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', on ? 'Mute the music' : 'Play the music');
    if (soundLabel) soundLabel.textContent = on ? 'Sound on' : 'Sound off';
  }

  function startBed() {
    if (!bed || bedPlaying) return;
    if (!bed.getAttribute('src')) bed.setAttribute('src', bed.getAttribute('data-src') || BED_SRC);
    bed.volume = 0.45;
    var p = bed.play();
    if (p && typeof p.then === 'function') {
      p.then(function () { bedPlaying = true; paintSound(true); })
       .catch(function () { bedPlaying = false; });
    }
  }

  if (bed) {
    bed.addEventListener('error', function () { if (soundBtn) soundBtn.hidden = true; });
    // returning visitors get the control straight away; first-timers get it
    // only if the tap actually starts a track, so no dead button appears.
    if (window.fetch && !rootEl.classList.contains('gated')) {
      window.fetch(BED_SRC, { method: 'HEAD' }).then(function (r) {
        if (r && r.ok) paintSound(false);
      }).catch(function () {});
    }
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      if (!bed) return;
      if (!bedPlaying) { startBed(); return; }
      if (bed.paused) {
        bed.play().then(function () { paintSound(true); }).catch(function () {});
      } else {
        bed.pause(); paintSound(false);
      }
    });
  }

  // ---- hero timecode -----------------------------------------------------
  var heroTc = document.getElementById('heroTc');
  if (heroTc && !reduceMotion) {
    var frames = 0;
    var lastPaint = 0;
    window.requestAnimationFrame(function loop(t) {
      if (!document.hidden && t - lastPaint > 80) {
        lastPaint = t;
        frames = (frames + 2) % (25 * 60);
        heroTc.textContent = '00:00:' + pad2(Math.floor(frames / 25)) + ':' + pad2(frames % 25);
      }
      window.requestAnimationFrame(loop);
    });
  }

  // ---- the reel: drag the playhead ---------------------------------------
  var reelTrack = document.getElementById('reelTrack');
  if (reelTrack) {
    var reelFrames = [].slice.call(document.querySelectorAll('.reel-frame'));
    var reelSegs = [].slice.call(reelTrack.querySelectorAll('.reel-seg'));
    var playhead = document.getElementById('reelPlayhead');
    var reelTitle = document.getElementById('reelTitle');
    var reelSub = document.getElementById('reelSub');
    var reelTc = document.getElementById('reelTc');
    var clips = [
      { t: 'Loop', s: 'Editor · HM Films' },
      { t: 'Kanninalle Katti', s: 'Salaga Suri Anna · MRT Music' },
      { t: 'Maddane title track', s: 'Maddane · Lahari Music' },
      { t: 'Kannada Nanna Kannada', s: 'DHPM · Music Bazar' }
    ];
    var reelIdx = 0;

    function paintReel(p) {
      var prog = Math.max(0, Math.min(1, p));
      if (playhead) playhead.style.left = (prog * 100) + '%';
      var i = Math.min(clips.length - 1, Math.floor(prog * clips.length));
      if (i !== reelIdx) {
        reelIdx = i;
        reelFrames.forEach(function (f, k) { f.classList.toggle('is-on', k === i); });
        reelSegs.forEach(function (s, k) { s.classList.toggle('on', k === i); });
        if (reelTitle) reelTitle.textContent = clips[i].t;
        if (reelSub) reelSub.textContent = clips[i].s;
        reelTrack.setAttribute('aria-valuenow', String(i + 1));
        reelTrack.setAttribute('aria-valuetext', clips[i].t + ', ' + clips[i].s);
      }
      if (reelTc) {
        var sec = prog * 48;
        var whole = Math.floor(sec);
        reelTc.textContent = '00:00:' + pad2(whole) + ':' + pad2(Math.floor((sec - whole) * 25));
      }
    }

    function reelPos(e) {
      var r = reelTrack.getBoundingClientRect();
      return (e.clientX - r.left) / r.width;
    }

    reelTrack.addEventListener('pointerdown', function (e) {
      reelTrack.classList.add('dragging');
      if (reelTrack.setPointerCapture) {
        try { reelTrack.setPointerCapture(e.pointerId); } catch (err) {}
      }
      paintReel(reelPos(e));
      e.preventDefault();
    });
    reelTrack.addEventListener('pointermove', function (e) {
      if (!reelTrack.classList.contains('dragging')) return;
      paintReel(reelPos(e));
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      reelTrack.addEventListener(ev, function () { reelTrack.classList.remove('dragging'); });
    });
    reelTrack.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var next = Math.max(0, Math.min(clips.length - 1, reelIdx + (e.key === 'ArrowRight' ? 1 : -1)));
      paintReel((next + 0.5) / clips.length);
    });
    paintReel(0);
  }

  // one motion moment: the outlined surname fills in as soon as the page starts moving
  var heroName = document.querySelector('.hero-name');
  function heroFill() {
    if (!heroName) return;
    heroName.classList.toggle('filled', window.scrollY > 40);
  }
  heroFill();
  window.addEventListener('scroll', heroFill, { passive: true });

  function killPreview() {
    if (previewTimer) { clearTimeout(previewTimer); previewTimer = null; }
    if (previewFrame) { previewFrame.remove(); previewFrame = null; }
  }

  function embedUrl(id, autoplay, mute) {
    return 'https://www.youtube-nocookie.com/embed/' + id +
      '?autoplay=' + (autoplay ? 1 : 0) +
      '&mute=' + (mute ? 1 : 0) +
      '&controls=' + (mute ? 0 : 1) +
      '&modestbranding=1&rel=0&playsinline=1' +
      '&loop=1&playlist=' + id +
      '&iv_load_policy=3';
  }

  function startPreview(card) {
    killPreview();
    var thumb = card.querySelector('.thumb');
    var id = card.querySelector('[data-video]').getAttribute('data-video');
    var ifr = document.createElement('iframe');
    ifr.setAttribute('title', 'Muted preview');
    ifr.setAttribute('tabindex', '-1');
    ifr.setAttribute('aria-hidden', 'true');
    ifr.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
    ifr.src = embedUrl(id, true, true);
    thumb.appendChild(ifr);
    previewFrame = ifr;
  }

  cards.forEach(function (card) {
    var btn = card.querySelector('[data-video]');

    card.addEventListener('pointerenter', function (e) {
      if (!hoverable || e.pointerType !== 'mouse') return;
      if (previewTimer) clearTimeout(previewTimer);
      previewTimer = setTimeout(function () { startPreview(card); }, 230);
    });

    card.addEventListener('pointerleave', function () { killPreview(); });

    btn.addEventListener('click', function () { openPlayer(card); });

    btn.addEventListener('focus', function () {
      if (hoverable) { previewTimer = setTimeout(function () { startPreview(card); }, 400); }
    });
    btn.addEventListener('blur', function () { killPreview(); });
  });

  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var filter = chip.getAttribute('data-filter');
      document.querySelectorAll('.chip').forEach(function (c) {
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      gridCards.forEach(function (card) {
        var show = filter === 'all' || card.getAttribute('data-film') === filter;
        card.hidden = !show;
      });
      killPreview();
    });
  });

  function openPlayer(card) {
    var btn = card.querySelector('[data-video]');
    var id = btn.getAttribute('data-video');
    var title = btn.getAttribute('data-title') || '';
    var sub = btn.getAttribute('data-sub') || '';
    killPreview();
    lastFocus = document.activeElement;

    var ifr = document.createElement('iframe');
    ifr.setAttribute('title', title);
    ifr.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture');
    ifr.setAttribute('allowfullscreen', '');
    ifr.src = embedUrl(id, true, false);
    frame.appendChild(ifr);

    caption.textContent = title + (sub ? ' · ' + sub : '');

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.classList.add('locked');
    var closeBtn = dialog.querySelector('.player-close');
    if (closeBtn) closeBtn.focus();
  }

  function closePlayer() {
    frame.textContent = '';
    if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    document.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  dialog.querySelector('.player-close').addEventListener('click', closePlayer);
  dialog.addEventListener('cancel', function (e) { e.preventDefault(); closePlayer(); });
  dialog.addEventListener('close', function () {
    frame.textContent = '';
    document.body.classList.remove('locked');
  });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) closePlayer();
  });

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Safety net: if the observer has not fired for elements already in view, show them.
  window.addEventListener('load', function () {
    setTimeout(function () {
      document.querySelectorAll('.reveal:not(.in)').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.2) el.classList.add('in');
      });
    }, 900);
  });

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
