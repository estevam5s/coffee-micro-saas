/* ============================================================
   Côra · Café Artesanal — Interações
   Progressive enhancement: o HTML é marcado com .js no <head>,
   então se este arquivo falhar o conteúdo permanece visível.
   ============================================================ */
(function () {
  'use strict';

  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Navbar: estado ao rolar ---------- */
  var nav = $('#nav');
  function onScrollNav() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 30);
  }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------- Drawer mobile ---------- */
  var toggle = $('#navToggle');
  var drawer = $('#drawer');
  var scrim  = $('#scrim');
  var lastFocus = null;

  function openMenu() {
    lastFocus = document.activeElement;
    document.body.classList.add('menu-open');
    document.body.style.overflow = 'hidden';
    if (toggle) { toggle.setAttribute('aria-expanded', 'true'); toggle.setAttribute('aria-label', 'Fechar menu'); }
    var first = drawer && drawer.querySelector('a');
    if (first) first.focus();
  }
  function closeMenu() {
    document.body.classList.remove('menu-open');
    document.body.style.overflow = '';
    if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Abrir menu'); }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function toggleMenu() {
    if (document.body.classList.contains('menu-open')) closeMenu(); else openMenu();
  }
  if (toggle) toggle.addEventListener('click', toggleMenu);
  if (scrim)  scrim.addEventListener('click', closeMenu);
  if (drawer) $$('a', drawer).forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* ---------- Reveal ao entrar na viewport ---------- */
  var reveals = $$('.reveal');
  if (RM || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { revObs.observe(el); });
  }

  /* ---------- Contadores animados ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (RM) { el.textContent = target.toLocaleString('pt-BR') + suffix; return; }
    var dur = 1600, start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      var val = Math.round(target * eased);
      el.textContent = val.toLocaleString('pt-BR') + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$('[data-count]');
  if (!('IntersectionObserver' in window)) {
    counters.forEach(animateCount);
  } else {
    var cObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); obs.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cObs.observe(el); });
  }

  /* ---------- Filtros do cardápio ---------- */
  var filterBtns = $$('.filters button');
  var prodGrid = $('#prodGrid');
  var cards = prodGrid ? $$('.pcard', prodGrid) : [];
  var emptyState = null;
  if (prodGrid) {
    emptyState = document.createElement('p');
    emptyState.className = 'prod-empty';
    emptyState.setAttribute('role', 'status');
    emptyState.hidden = true;
    emptyState.textContent = 'Nada nesta categoria por enquanto — em breve, novidades.';
    prodGrid.after(emptyState);
  }
  function applyFilter(filter) {
    var shown = 0;
    cards.forEach(function (card) {
      var match = filter === 'all' || card.getAttribute('data-cat') === filter;
      card.classList.toggle('hide', !match);
      if (match) shown++;
    });
    if (emptyState) emptyState.hidden = shown !== 0;
  }
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active'); btn.setAttribute('aria-pressed', 'true'); btn.setAttribute('aria-selected', 'true');
      applyFilter(btn.getAttribute('data-filter'));
    });
  });

  /* ---------- Adicionar ao carrinho (toast) ---------- */
  var toast = $('#toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l4 4 10-10"/></svg>' + msg;
    toast.style.opacity = '1';
    toast.style.visibility = 'visible';
    toast.style.transform = 'translate(-50%,0)';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.visibility = 'hidden';
      toast.style.transform = 'translate(-50%,20px)';
    }, 2600);
  }
  $$('[data-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      showToast('<strong>' + btn.getAttribute('data-add') + '</strong> adicionado ao pedido');
    });
  });

  /* ---------- FAQ accordion ---------- */
  $$('.acc').forEach(function (acc) {
    var q = $('.acc__q', acc);
    var a = $('.acc__a', acc);
    if (!q || !a) return;
    a.id = a.id || ('acc-panel-' + Math.random().toString(36).slice(2, 7));
    q.setAttribute('aria-controls', a.id);
    a.setAttribute('role', 'region');
    q.addEventListener('click', function () {
      var open = acc.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
      a.style.maxHeight = open ? a.scrollHeight + 'px' : '';
    });
  });
  // Recalcula altura aberta ao redimensionar
  window.addEventListener('resize', function () {
    $$('.acc.open .acc__a').forEach(function (a) { a.style.maxHeight = a.scrollHeight + 'px'; });
  });

  /* ---------- Galeria + Lightbox ---------- */
  var gitems = $$('.gitem');
  var lb = $('#lightbox');
  var lbImg = $('#lbImg');
  var lbCap = $('#lbCap');
  var lbClose = $('#lbClose');
  var lbPrev = $('#lbPrev');
  var lbNext = $('#lbNext');
  var lbIndex = 0;
  var lbLastFocus = null;
  var gData = gitems.map(function (g) {
    return { tone: g.getAttribute('data-tone') || 'ph--espresso', cap: g.getAttribute('data-cap') || '' };
  });
  function lbRender() {
    if (!lbImg) return;
    var d = gData[lbIndex];
    lbImg.className = 'ph ' + d.tone;
    lbImg.innerHTML = '<div class="ph__noise"></div>';
    if (lbCap) lbCap.textContent = d.cap;
  }
  function lbOpen(i) {
    if (!lb) return;
    lbLastFocus = document.activeElement;
    lbIndex = i; lbRender();
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }
  function lbCloseFn() {
    if (!lb) return;
    lb.classList.remove('open');
    document.body.style.overflow = '';
    if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus();
  }
  function lbGo(dir) {
    lbIndex = (lbIndex + dir + gData.length) % gData.length;
    lbRender();
  }
  gitems.forEach(function (g, i) { g.addEventListener('click', function () { lbOpen(i); }); });
  if (lbClose) lbClose.addEventListener('click', lbCloseFn);
  if (lbPrev) lbPrev.addEventListener('click', function () { lbGo(-1); });
  if (lbNext) lbNext.addEventListener('click', function () { lbGo(1); });
  if (lb) lb.addEventListener('click', function (e) { if (e.target === lb) lbCloseFn(); });

  /* ---------- Teclado global (ESC + setas na lightbox) ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lb && lb.classList.contains('open')) lbCloseFn();
      else if (document.body.classList.contains('menu-open')) closeMenu();
    }
    if (lb && lb.classList.contains('open')) {
      if (e.key === 'ArrowLeft') lbGo(-1);
      else if (e.key === 'ArrowRight') lbGo(1);
    }
  });

  /* ---------- Newsletter: validação, carregamento, sucesso ---------- */
  var form = $('#newsForm');
  if (form) {
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var fName = $('#nName');
    var fEmail = $('#nEmail');
    var newsBlock = form.closest('.news') || form.parentNode;
    var submitBtn = form.querySelector('button[type="submit"]');

    function fieldWrap(input) { return input.closest('.field'); }
    function validate(input, ok) {
      var w = fieldWrap(input);
      if (w) w.classList.toggle('invalid', !ok);
      input.setAttribute('aria-invalid', ok ? 'false' : 'true');
      return ok;
    }
    [fName, fEmail].forEach(function (inp) {
      if (!inp) return;
      inp.addEventListener('input', function () {
        var w = fieldWrap(inp);
        if (w && w.classList.contains('invalid')) {
          validate(inp, inp === fEmail ? emailRe.test(inp.value.trim()) : inp.value.trim().length > 0);
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var okName = validate(fName, fName.value.trim().length > 0);
      var okMail = validate(fEmail, emailRe.test(fEmail.value.trim()));
      if (!okName || !okMail) {
        var firstBad = !okName ? fName : fEmail;
        if (firstBad) firstBad.focus();
        return;
      }
      // estado de carregamento
      if (submitBtn) {
        submitBtn.classList.add('is-loading');
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
      }
      setTimeout(function () {
        if (newsBlock) newsBlock.classList.add('done');
        var ok = newsBlock && newsBlock.querySelector('.ok');
        if (ok) { ok.setAttribute('role', 'status'); ok.setAttribute('tabindex', '-1'); ok.focus(); }
      }, RM ? 0 : 900);
    });
  }

  /* ---------- FAB: mostra após o hero ---------- */
  var fab = $('#fab');
  function onScrollFab() {
    if (!fab) return;
    fab.classList.toggle('hidden', window.scrollY < window.innerHeight * 0.55);
  }
  onScrollFab();
  window.addEventListener('scroll', onScrollFab, { passive: true });

})();
