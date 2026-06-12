/* Celebrações da Cultura Alemã — montagem + motion */
(function () {
  'use strict';
  var DATA = window.CELEBRACOES || [];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  /* ---------- 1. montar seções ---------- */
  var sectionsEl = document.getElementById('sections');
  var dotsEl = document.getElementById('dots');

  DATA.forEach(function (c, i) {
    var n = String(i + 1).padStart(2, '0');
    var webp = c.img.replace(/\.jpg$/, '.webp');
    var facts = c.fatos.map(function (f) {
      return '<div class="fact"><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>';
    }).join('');

    var sec = document.createElement('section');
    sec.className = 'cele';
    sec.id = c.id;
    sec.style.setProperty('--accent', c.cor);
    sec.setAttribute('aria-labelledby', c.id + '-h');
    sec.innerHTML =
      '<div class="cele__index" aria-hidden="true">' + n + '</div>' +
      '<div class="wrap cele__grid">' +
        '<div class="cele__media">' +
          '<div class="cele__photo">' +
            '<picture>' +
              '<source srcset="' + webp + '" type="image/webp">' +
              '<img class="reveal-img" src="' + c.img + '" alt="' + esc(c.nome) + ' — ' + esc(c.traducao) + '" loading="lazy" decoding="async">' +
            '</picture>' +
            '<div class="bar" style="background:' + c.cor + '"></div>' +
          '</div>' +
          '<div class="cele__badge"><img src="assets/svg/' + c.id + '.svg" alt="" aria-hidden="true"></div>' +
        '</div>' +
        '<div class="cele__body">' +
          '<div class="cele__head reveal">' +
            '<div class="when"><b>' + esc(c.quando) + '</b><span>· ' + esc(c.local) + '</span></div>' +
            '<h2 class="cele__name" id="' + c.id + '-h">' + esc(c.nome) + '<span class="de">' + esc(c.traducao) + '</span></h2>' +
          '</div>' +
          '<div class="panels">' +
            '<div class="panel reveal"><h3><span class="em">●</span> O que é</h3><p>' + esc(c.oque) + '</p></div>' +
            '<div class="panel reveal"><h3><span class="em">●</span> Como surgiu</h3><p>' + esc(c.surgiu) + '</p></div>' +
          '</div>' +
          '<div class="facts reveal">' + facts + '</div>' +
        '</div>' +
      '</div>';
    sectionsEl.appendChild(sec);

    var dot = document.createElement('a');
    dot.href = '#' + c.id;
    dot.setAttribute('data-label', c.nome);
    dot.setAttribute('aria-label', 'Ir para ' + c.nome);
    dot.dataset.target = c.id;
    dotsEl.appendChild(dot);
  });

  /* ---------- 2. ilustrações flutuantes no hero ---------- */
  var heroBg = document.getElementById('heroBg');
  if (heroBg && DATA.length) {
    var spots = [[8, 22], [78, 16], [16, 70], [88, 64], [50, 40]];
    DATA.forEach(function (c, i) {
      var p = spots[i % spots.length];
      var s = document.createElement('span');
      s.style.left = p[0] + '%'; s.style.top = p[1] + '%';
      s.innerHTML = '<img src="assets/svg/' + c.id + '.svg" alt="" style="width:100%;height:100%;filter:saturate(0)">';
      heroBg.appendChild(s);
    });
  }

  /* ---------- 3. contadores ---------- */
  function animateCount(el) {
    var target = parseFloat(el.dataset.count);
    if (isNaN(target)) return;
    var suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = target + suffix; return; }
    var start = null, dur = 1100;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- 4. barra de progresso ---------- */
  var progress = document.getElementById('progress');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 5. navegação por pontos (IntersectionObserver) ---------- */
  var dotMap = {};
  Array.prototype.forEach.call(dotsEl.children, function (d) { dotMap[d.dataset.target] = d; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && dotMap[e.target.id]) {
          Array.prototype.forEach.call(dotsEl.children, function (d) { d.classList.remove('is-active'); });
          dotMap[e.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    DATA.forEach(function (c) { var el = document.getElementById(c.id); if (el) io.observe(el); });
  }

  /* ---------- 6. animações GSAP ---------- */
  function initMotion() {
    var heroCounters = document.querySelectorAll('.hero [data-count]');

    if (reduced || !window.gsap) {
      // sem motion: garante tudo visível e dispara contadores na entrada
      document.querySelectorAll('.reveal').forEach(function (el) { el.style.opacity = 1; el.style.transform = 'none'; });
      document.querySelectorAll('.reveal-img').forEach(function (el) { el.style.clipPath = 'none'; });
      heroCounters.forEach(animateCount);
      return;
    }

    var gsap = window.gsap;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

    // hero: entrada encadeada
    gsap.timeline()
      .from('.hero [data-anim]', { y: 28, opacity: 0, duration: .7, ease: 'power3.out', stagger: .12, delay: .15 });
    heroCounters.forEach(function (el) { setTimeout(function () { animateCount(el); }, 450); });

    // hero bg parallax suave
    if (window.ScrollTrigger) {
      gsap.to('#heroBg', { yPercent: 22, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }

    // reveal genérico
    document.querySelectorAll('.reveal').forEach(function (el) {
      gsap.to(el, {
        opacity: 1, y: 0, duration: .7, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    // imagens: revelação por clip + parallax
    document.querySelectorAll('.reveal-img').forEach(function (img) {
      gsap.to(img, {
        clipPath: 'inset(0 0 0% 0)', duration: .9, ease: 'power3.out',
        scrollTrigger: { trigger: img, start: 'top 82%' }
      });
      gsap.fromTo(img, { yPercent: -8 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: img.closest('.cele') || img, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    window.addEventListener('load', function () { window.ScrollTrigger && window.ScrollTrigger.refresh(); });
  }

  // os scripts do GSAP usam defer (ordem garantida); inicializa após o DOM/defer
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMotion);
  } else {
    initMotion();
  }
})();
