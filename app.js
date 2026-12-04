/* Nathalie Mendoza Jiménez · Abogada — interacciones de la web (sin librerías).
   Todo el texto está en el HTML; este archivo solo anima y muestra/oculta. */
(function () {
  'use strict';
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Cabecera sólida al bajar + botón flotante de WhatsApp */
  var cab = $('#cabecera'), flot = $('#wa-flotante');
  function alDesplazar() {
    var y = window.scrollY;
    if (cab) cab.classList.toggle('solida', y > 40 || document.body.classList.contains('menu-abierto'));
    if (flot) flot.classList.toggle('visible', y > window.innerHeight * 0.6);
    pasosProgreso();
  }

  /* Menú del celular */
  var menuBtn = $('.menu-boton'), menu = $('#menu-movil');
  function cerrarMenu() {
    document.body.classList.remove('menu-abierto');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    alDesplazar();
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      var abrir = !document.body.classList.contains('menu-abierto');
      document.body.classList.toggle('menu-abierto', abrir);
      menuBtn.setAttribute('aria-expanded', String(abrir));
      alDesplazar();
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMenu(); });
  }

  /* Frase que cambia sola en la portada */
  var frases = $$('.rotador li');
  if (frases.length > 1 && !quieto) {
    var i = 0;
    setInterval(function () {
      var actual = frases[i];
      actual.classList.remove('activa'); actual.classList.add('sale');
      setTimeout(function () { actual.classList.remove('sale'); }, 800);
      i = (i + 1) % frases.length;
      frases[i].classList.add('activa');
    }, 2500);
  }

  /* Selector «¿Qué te está pasando?» (pestañas accesibles) */
  var tabs = $$('.situacion');
  function elegir(tab, enfocar) {
    tabs.forEach(function (t) {
      var si = t === tab;
      t.setAttribute('aria-selected', String(si));
      t.tabIndex = si ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.classList.toggle('activa', si);
    });
    if (enfocar) tab.focus();
    var cont = tab.parentNode;
    if (cont.scrollWidth > cont.clientWidth) cont.scrollTo({ left: tab.offsetLeft - 20, behavior: quieto ? 'auto' : 'smooth' });
    if (window.innerWidth < 1000) {
      var p = document.getElementById(tab.getAttribute('aria-controls'));
      var r = p && p.getBoundingClientRect();
      if (r && (r.top > window.innerHeight * 0.7 || r.top < 60)) p.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' });
    }
  }
  tabs.forEach(function (t, n) {
    t.addEventListener('click', function () { elegir(t); });
    t.addEventListener('keydown', function (e) {
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); elegir(tabs[(n + d + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); elegir(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); elegir(tabs[tabs.length - 1], true); }
    });
  });

  /* Paneles de áreas: en el celular se abren al tocarlos */
  $$('.panel-cab').forEach(function (b) {
    b.addEventListener('click', function () {
      if (window.innerWidth >= 1000) { var ir = $('.panel-ir', b.parentNode); if (ir) ir.focus(); return; }
      var panel = b.parentNode, abrir = !panel.classList.contains('abierto');
      panel.classList.toggle('abierto', abrir);
      b.setAttribute('aria-expanded', String(abrir));
    });
  });

  /* Línea dorada de «Cómo trabajamos» según el avance de la página */
  var pasos = $('#pasos'), listaPasos = $$('.paso');
  function pasosProgreso() {
    if (!pasos) return;
    var r = pasos.getBoundingClientRect(), vh = window.innerHeight;
    var p = quieto ? 1 : Math.min(1, Math.max(0, (vh * 0.75 - r.top) / (r.height + vh * 0.15)));
    if (window.innerWidth >= 1000 && !quieto) p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (vh * 0.45)));
    pasos.style.setProperty('--p', p.toFixed(3));
    listaPasos.forEach(function (li, k) { li.classList.toggle('activo', p >= k / Math.max(1, listaPasos.length - 1) - 0.02); });
  }

  /* Cifras que suben */
  function contar(el) {
    var fin = parseInt(el.getAttribute('data-hasta'), 10), t0 = null, dur = 1600;
    if (quieto || !fin) { el.textContent = fin; return; }
    function paso(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(fin * e);
      if (k < 1) requestAnimationFrame(paso);
    }
    el.textContent = '0';
    requestAnimationFrame(paso);
    setTimeout(function () { el.textContent = fin; }, dur + 400);
  }

  /* Aparición suave al bajar */
  if ('IntersectionObserver' in window && !quieto) {
    var io = new IntersectionObserver(function (ent) {
      ent.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('visto');
        $$('[data-hasta]', e.target).forEach(contar);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    $$('.revelar').forEach(function (el) { io.observe(el); });
  } else {
    $$('.revelar').forEach(function (el) { el.classList.add('visto'); });
  }

  /* Índice de las páginas de áreas: resalta la sección que se está leyendo */
  var enlacesIndice = $$('.indice a[href^="#"]');
  if (enlacesIndice.length && 'IntersectionObserver' in window) {
    var porId = {};
    enlacesIndice.forEach(function (a) { porId[a.getAttribute('href').slice(1)] = a; });
    var ioIndice = new IntersectionObserver(function (ent) {
      ent.forEach(function (e) {
        if (!e.isIntersecting) return;
        enlacesIndice.forEach(function (a) { a.classList.remove('actual'); a.removeAttribute('aria-current'); });
        var a = porId[e.target.id];
        if (a) { a.classList.add('actual'); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(porId).forEach(function (id) { var s = document.getElementById(id); if (s) ioIndice.observe(s); });
  }

  window.addEventListener('scroll', alDesplazar, { passive: true });
  window.addEventListener('resize', alDesplazar);
  alDesplazar();
})();
