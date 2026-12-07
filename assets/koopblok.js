/* Maatwerk-koopblok: kiezen -> foto en samenvatting wisselen mee -> stap 2 gegevens -> bedankt (demo, verstuurt niets) */
document.querySelectorAll('[data-kb]').forEach(function (kb) {
  var state = {};
  var main = kb.querySelector('[data-kb-img]');
  var cap = kb.querySelector('[data-kb-cap]');
  var summary = kb.querySelector('[data-kb-summary]');
  var nextBtn = kb.querySelector('[data-kb-next]');
  var bar = kb.querySelector('[data-kb-bar]');
  var stepLbl = kb.querySelector('[data-kb-step]');
  var groups = Array.from(new Set(Array.from(kb.querySelectorAll('.kb-opt')).map(function (b) { return b.dataset.group; })));

  function swap(src, caption) {
    if (!main || !src) return;
    main.classList.add('is-swapping');
    var img = new Image();
    img.onload = function () {
      main.src = src;
      if (cap && caption) cap.textContent = caption;
      requestAnimationFrame(function () { main.classList.remove('is-swapping'); });
    };
    img.src = src;
    kb.querySelectorAll('[data-kb-thumb]').forEach(function (t) { t.classList.toggle('is-active', t.dataset.src === src); });
  }

  function render() {
    var done = groups.filter(function (g) { return state[g]; }).length;
    if (bar) bar.style.setProperty('--p', Math.round((done / groups.length) * 50) + '%');
    if (summary) {
      var parts = groups.map(function (g) { return state[g]; }).filter(Boolean);
      summary.textContent = parts.length ? parts.join(' · ') : 'Nog niets gekozen';
    }
    if (nextBtn) nextBtn.disabled = !state[groups[0]];
  }

  kb.querySelectorAll('.kb-opt').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var g = btn.dataset.group;
      kb.querySelectorAll('.kb-opt[data-group="' + g + '"]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', 'true');
      state[g] = btn.dataset.label || btn.textContent.trim();
      if (btn.dataset.img) swap(btn.dataset.img, btn.dataset.cap);
      render();
    });
  });

  kb.querySelectorAll('[data-kb-thumb]').forEach(function (t) {
    t.addEventListener('click', function () { swap(t.dataset.src, t.dataset.cap); });
  });

  function go(step) {
    kb.querySelectorAll('[data-kb-panel]').forEach(function (p) { p.hidden = p.dataset.kbPanel !== String(step); });
    if (stepLbl) stepLbl.textContent = step > 2 ? 2 : step;
    if (bar) bar.style.setProperty('--p', step === 1 ? '50%' : '100%');
    if (step === 1) render();
    var first = kb.querySelector('[data-kb-panel="' + step + '"] input, [data-kb-panel="' + step + '"] h3');
    if (first && step !== 1) first.focus({ preventScroll: true });
  }
  if (nextBtn) nextBtn.addEventListener('click', function () { go(2); });
  kb.querySelectorAll('[data-kb-back]').forEach(function (b) { b.addEventListener('click', function () { go(1); }); });
  var form = kb.querySelector('form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    go(3);
  });
  var file = kb.querySelector('input[type=file]');
  var fileLbl = kb.querySelector('[data-kb-file]');
  if (file && fileLbl) file.addEventListener('change', function () {
    fileLbl.textContent = file.files.length ? file.files[0].name : 'Tekening, schets of foto toevoegen';
  });
  render();
});

/* Kleine reveal bij scrollen, uit bij reduced motion */
(function () {
  var els = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach(function (e) { e.classList.add('is-in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  els.forEach(function (e) { io.observe(e); });
})();

/* Mobiel menu */
document.querySelectorAll('[data-menu-toggle]').forEach(function (b) {
  b.addEventListener('click', function () {
    var open = document.body.classList.toggle('menu-open');
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
});

/* YouTube pas laden na klik (sneller en privacyvriendelijker) */
document.querySelectorAll('[data-yt]').forEach(function (box) {
  var btn = box.querySelector('.yt-play');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.yt + '?autoplay=1&rel=0&modestbranding=1';
    f.title = 'Bedrijfsvideo Van Veen Metal Products';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    box.innerHTML = '';
    box.appendChild(f);
  });
});

/* Keuzechips op dienstpagina: keuze zichtbaar, meegeven aan offerteknop */
document.querySelectorAll('[data-chips]').forEach(function (box) {
  var cta = box.querySelector('[data-chips-cta]');
  var base = cta ? cta.getAttribute('href') : '';
  box.querySelectorAll('[data-chip]').forEach(function (b) {
    b.addEventListener('click', function () {
      box.querySelectorAll('[data-chip="' + b.dataset.chip + '"]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      if (cta) {
        var q = [];
        box.querySelectorAll('[data-chip][aria-pressed=true]').forEach(function (x) { q.push(x.dataset.chip + '=' + encodeURIComponent(x.textContent.trim())); });
        cta.setAttribute('href', base + '?dienst=' + (cta.dataset.dienst || '') + '&' + q.join('&'));
      }
    });
  });
});

/* Contactformulier (demo, verstuurt niets) */
document.querySelectorAll('[data-ct]').forEach(function (f) {
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    var done = f.querySelector('.ct-done');
    if (done) done.hidden = false;
    f.querySelector('button[type=submit]').disabled = true;
  });
});

/* Collega-slider: bladeren per pagina, geen scrollbalk */
document.querySelectorAll('[data-slider]').forEach(function (box) {
  var items = Array.from(box.children), page = 0;
  var nav = box.nextElementSibling, prev = nav.querySelector('[data-prev]'), next = nav.querySelector('[data-next]');
  function per() { return getComputedStyle(box).gridTemplateColumns.split(' ').length; }
  function show() {
    var n = per(), pages = Math.ceil(items.length / n);
    if (page > pages - 1) page = pages - 1;
    items.forEach(function (it, i) { it.hidden = Math.floor(i / n) !== page; });
    prev.disabled = page === 0; next.disabled = page >= pages - 1;
  }
  prev.addEventListener('click', function () { page--; show(); });
  next.addEventListener('click', function () { page++; show(); });
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (dx < -40 && !next.disabled) { page++; show(); } else if (dx > 40 && !prev.disabled) { page--; show(); }
  });
  addEventListener('resize', show); show();
});
