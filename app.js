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

  // first-visit gate: name, what he does, contact and one button. Clicking it
  // reveals the work one item at a time; returning visitors never see the gate.
  var gateBtn = document.getElementById('reveal-work');
  var rootEl = document.documentElement;

  function revealWork(e) {
    if (e) e.preventDefault();
    try { localStorage.setItem('aa-work', '1'); } catch (err) {}
    rootEl.classList.remove('gated');

    var targets = [document.querySelector('.featured')]
      .concat(gridCards)
      .concat([document.querySelector('.about'), document.querySelector('.tools'),
               document.querySelector('.credits'), document.querySelector('.contact')])
      .filter(Boolean);

    targets.forEach(function (el, i) {
      el.style.animationDelay = (i * 80) + 'ms';
      el.classList.add('seq', 'in');
    });

    var work = document.getElementById('work');
    if (work) {
      if (work.scrollIntoView) { work.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      else { window.location.hash = '#work'; }
    }

    window.setTimeout(function () {
      targets.forEach(function (el) { el.style.animationDelay = ''; });
    }, targets.length * 80 + 1200);
  }

  if (rootEl.classList.contains('gated') && gateBtn) {
    gateBtn.addEventListener('click', revealWork);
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
