/* Plantilla a medida «contable» (28-nov-2026): lib/medida/contable.js. Sin dependencias.
   Datos en <script type="application/json" id="c-datos">. Todo lo que guarda va en try/catch: sin
   localStorage la página funciona igual. */
(function () {
  'use strict';
  var doc = document, raiz = doc.documentElement;
  var D = {};
  try { D = JSON.parse(doc.getElementById('c-datos').textContent); } catch (e) { D = {}; }
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var guardar = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var leer = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Modo oscuro (misma clave «tema» que las demás demos) ── */
  var btnTema = $('[data-tema-btn]');
  var metaColor = $('meta[name="theme-color"]');
  var colorClaro = metaColor ? metaColor.getAttribute('content') : '';
  function pintarTema() {
    var oscuro = raiz.getAttribute('data-tema') === 'oscuro';
    if (btnTema) {
      btnTema.setAttribute('aria-label', oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
      btnTema.setAttribute('title', oscuro ? 'Modo claro' : 'Modo oscuro');
    }
    if (metaColor) metaColor.setAttribute('content', oscuro ? '#0D1612' : colorClaro);
  }
  if (btnTema) btnTema.addEventListener('click', function () {
    var oscuro = raiz.getAttribute('data-tema') === 'oscuro';
    if (oscuro) raiz.removeAttribute('data-tema'); else raiz.setAttribute('data-tema', 'oscuro');
    guardar('tema', oscuro ? 'claro' : 'oscuro');
    pintarTema();
  });
  pintarTema();

  /* ── Menú del celular ── */
  var menu = $('#menu-movil'), abrir = $('[data-menu-abrir]'), cerrar = $('[data-menu-cerrar]');
  function cerrarMenu(volver) {
    if (!menu || menu.hidden) return;
    menu.hidden = true; doc.body.style.overflow = '';
    if (abrir) { abrir.setAttribute('aria-expanded', 'false'); if (volver) abrir.focus(); }
  }
  if (menu && abrir) {
    abrir.addEventListener('click', function () {
      menu.hidden = false; doc.body.style.overflow = 'hidden'; abrir.setAttribute('aria-expanded', 'true');
      var primero = $('nav a', menu); if (primero) primero.focus();
    });
    if (cerrar) cerrar.addEventListener('click', function () { cerrarMenu(true); });
    $$('nav a', menu).forEach(function (a) { a.addEventListener('click', function () { cerrarMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMenu(true); });
  }

  /* ── Cabecera con borde al bajar y WhatsApp flotante cuando el del hero ya no se ve ── */
  var cab = $('#cabecera'), flota = $('#flota'), ctaHero = $('#cta-hero');
  function alBajar() { if (cab) cab.classList.toggle('es-bajo', window.scrollY > 8); }
  window.addEventListener('scroll', alBajar, { passive: true }); alBajar();
  if (flota) {
    if (ctaHero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { flota.classList.toggle('es-visible', !e.isIntersecting && e.boundingClientRect.top < 0); });
      }).observe(ctaHero);
    } else flota.classList.add('es-visible');
  }

  /* ── Fechas de Lima ── */
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  var MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var zona = typeof D.zona === 'number' ? D.zona : -5;
  function ahoraLima() { return new Date(Date.now() + zona * 3600000); }
  function hoy() { var x = ahoraLima(); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()); }
  function fecha(iso) { var p = iso.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function corta(t) { var x = new Date(t); return DIAS_C[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MESES_C[x.getUTCMonth()]; }
  function larga(t) { var x = new Date(t); return DIAS[x.getUTCDay()] + ' ' + x.getUTCDate() + ' de ' + MESES[x.getUTCMonth()]; }
  function mesDe(p) { return MESES[+p.split('-')[1] - 1]; }
  function anioDe(p) { return p.split('-')[0]; }
  var DIA = 86400000;

  /* ── Cronograma: último dígito del RUC → fecha y días que faltan ── */
  var cron = $('[data-cron]'), C = D.cronograma;
  if (cron && C && C.periodos && C.periodos.length) (function () {
    var periodos = C.periodos.map(function (p) { return { p: p.p, v: p.v.map(fecha) }; });
    var grupoDe = function (dig) { return dig < 2 ? dig : Math.floor(dig / 2) + 1; }; // 0,1,2-3,4-5,6-7,8-9
    var filas = $$('tbody tr', cron), elMes = $('[data-cr-mes]', cron), elPer = $('[data-cr-periodo]', cron);
    var res = $('[data-cr-res]', cron), elN = $('[data-cr-n]', cron), elU = $('[data-cr-unidad]', cron), elT = $('[data-cr-texto]', cron);
    var elVencio = $('[data-cr-vencio]', cron), btnWa = $('[data-cr-wa]', cron), digitos = $('[data-cr-digitos]', cron);
    var botones = $$('[data-d]', cron);
    var tabla = $('.c-tabla', cron);

    function indicePara(g, h) { for (var i = 0; i < periodos.length; i++) if (periodos[i].v[g] >= h) return i; return -1; }
    function pintarPeriodo(i) {
      var p = periodos[i];
      if (elMes) elMes.textContent = mesDe(p.p);
      if (elPer) elPer.textContent = 'Período ' + mesDe(p.p) + ' ' + anioDe(p.p);
      filas.forEach(function (tr, g) {
        var t = tr.querySelector('time');
        if (t && p.v[g] != null) { t.textContent = corta(p.v[g]); t.setAttribute('datetime', new Date(p.v[g]).toISOString().slice(0, 10)); }
      });
    }
    var h = hoy();
    var base = indicePara(6, h);
    if (base < 0) {
      // El cronograma del JSON ya pasó: no se muestran fechas viejas como si fueran de ahora.
      if (tabla) tabla.hidden = true;
      var t0 = $('.c-libro__t', cron); if (t0) t0.textContent = '¿Cuándo vence su declaración de este mes?';
      if (elPer) elPer.textContent = '';
      return;
    }
    pintarPeriodo(base);
    if (digitos) digitos.hidden = false;

    function elegir(dig, animar) {
      var g = grupoDe(dig), hh = hoy();
      var i = indicePara(g, hh);
      if (i < 0) return;
      botones.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-d') === dig)); });
      pintarPeriodo(i);
      filas.forEach(function (tr, k) { tr.classList.toggle('es-suyo', k === g); });
      var vence = periodos[i].v[g];
      var n = Math.round((vence - hh) / DIA);
      elN.textContent = n === 0 ? '0' : String(n);
      elU.textContent = n === 0 ? 'vence hoy' : n === 1 ? 'día' : 'días';
      var cuando = n === 0 ? 'vence <strong>hoy, ' + larga(vence) + '</strong>' : n === 1 ? 'vence <strong>mañana, ' + larga(vence) + '</strong>' : 'vence el <strong>' + larga(vence) + '</strong>';
      elT.innerHTML = 'Su RUC termina en ' + dig + ': su declaración de ' + mesDe(periodos[i].p) + ' ' + cuando + '.';
      res.hidden = false;
      res.classList.toggle('es-urgente', n <= 3);
      if (animar && !reducido) { res.classList.remove('es-nuevo'); void res.offsetWidth; res.classList.add('es-nuevo'); }
      // ¿Se le acaba de pasar la del mes anterior? (hasta 10 días después)
      var avisoVencio = '';
      if (i > 0 && C.vencio) {
        var antes = periodos[i - 1].v[g];
        var dias = Math.round((hh - antes) / DIA);
        if (dias >= 1 && dias <= 10) avisoVencio = C.vencio.replace('{mes}', mesDe(periodos[i - 1].p)).replace('{fecha}', larga(antes));
      }
      elVencio.textContent = avisoVencio; elVencio.hidden = !avisoVencio;
      if (btnWa && D.wa) btnWa.href = D.wa + encodeURIComponent(C.mensajeDigito.replace('{digito}', dig));
      guardar('contable-ruc', String(dig));
    }
    botones.forEach(function (b) { b.addEventListener('click', function () { elegir(+b.getAttribute('data-d'), true); }); });
    var guardado = leer('contable-ruc');
    if (guardado != null && /^[0-9]$/.test(guardado)) elegir(+guardado, false);
  })();

  /* ── La cinta de la sumadora se «imprime» al llegar ── */
  var caja = $('[data-imprimir]');
  if (caja) {
    if (reducido || !('IntersectionObserver' in window)) caja.classList.add('es-impreso');
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { caja.classList.add('es-impreso'); io.disconnect(); } });
      }, { threshold: 0.35 });
      io.observe(caja);
    }
  }

  /* ── Cotizador: qué plan le toca y el WhatsApp con todo escrito ── */
  var form = $('[data-coti]'), K = D.cotizador;
  if (form && K) (function () {
    var res = $('[data-coti-res]', form), err = $('[data-coti-error]', form);
    var valor = function (id) { var el = form.querySelector('[data-id="' + id + '"]'); return el ? String(el.value || '').trim() : ''; };
    var plan = function (nombre) { for (var i = 0; i < K.planes.length; i++) if (K.planes[i].nombre === nombre) return K.planes[i]; return null; };
    var cumple = function (si) {
      for (var id in si) if (Object.prototype.hasOwnProperty.call(si, id) && si[id].indexOf(valor(id)) >= 0) return true;
      return false;
    };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    function sugerencia() {
      var hay = K.campos.some(function (f) { return f.tipo !== 'texto' && valor(f.id); });
      if (!hay) return null;
      var s = null;
      for (var i = 0; i < K.sugerencias.length && !s; i++) if (cumple(K.sugerencias[i].si)) s = K.sugerencias[i];
      var r;
      if (s && s.plan && plan(s.plan)) { var p = plan(s.plan); r = { titulo: 'Plan ' + p.nombre, precio: p.precio, detalle: p.para }; }
      else if (s) r = { titulo: s.titulo, precio: s.precio || '', detalle: s.detalle || '' };
      else { var e = plan('Empresa') || K.planes[0]; r = e ? { titulo: 'Plan ' + e.nombre, precio: e.precio, detalle: 'Le confirmamos por WhatsApp si es el que le toca.' } : null; }
      if (r && K.extra && cumple(K.extra.si)) r.extra = K.extra.texto;
      return r;
    }
    function pintar() {
      var s = sugerencia();
      if (!s) { res.innerHTML = '<p class="c-sug__vacio">' + esc(K.vacio) + '</p>'; return; }
      res.innerHTML = '<p class="c-sug__plan"><strong>' + esc(s.titulo) + '</strong>' + (s.precio ? '<span>' + esc(s.precio) + '</span>' : '') + '</p>' +
        (s.detalle ? '<p class="c-sug__det">' + esc(s.detalle) + '</p>' : '') + (s.extra ? '<p class="c-sug__extra">' + esc(s.extra) + '</p>' : '');
    }
    form.addEventListener('change', pintar);
    form.addEventListener('input', function (e) { var c = e.target.closest('.c-campo'); if (c) c.classList.remove('es-error'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var faltan = [];
      K.campos.forEach(function (f) {
        var el = form.querySelector('[data-id="' + f.id + '"]');
        var mal = f.requerido && !valor(f.id);
        if (el) { el.closest('.c-campo').classList.toggle('es-error', mal); el.setAttribute('aria-invalid', String(mal)); }
        if (mal) faltan.push(f);
      });
      if (faltan.length) {
        err.textContent = faltan.length === 1 ? 'Complete el campo marcado en rojo: ' + faltan[0].etiqueta.toLowerCase() + '.' : 'Complete los ' + faltan.length + ' campos marcados en rojo.';
        err.hidden = false;
        var primero = form.querySelector('[data-id="' + faltan[0].id + '"]'); if (primero) primero.focus();
        return;
      }
      err.hidden = true;
      var lineas = [K.saludo];
      K.campos.forEach(function (f) { if (f.id !== 'nombre' && valor(f.id)) lineas.push('- ' + f.etiqueta + ': ' + valor(f.id)); });
      var s = sugerencia();
      if (s) lineas.push('', 'La página me sugiere: ' + s.titulo + (s.precio ? ' (' + s.precio + ')' : '') + '.');
      if (valor('nombre')) lineas.push('', 'Mi nombre es ' + valor('nombre') + '.');
      var url = D.wa + encodeURIComponent(lineas.join('\n'));
      var w = window.open(url, '_blank', 'noopener');
      if (!w) window.location.href = url;
    });
  })();

  /* ── Horario: abierto o cerrado ahora (hora de Lima) ── */
  var estado = $('[data-abierto]'), Hh = D.horario;
  if (estado && Hh && Hh.dias && Hh.dias.length) (function () {
    var x = ahoraLima(), dia = x.getUTCDay(), min = x.getUTCHours() * 60 + x.getUTCMinutes();
    var aMin = function (s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; };
    var horaTxt = function (s) { var p = s.split(':'), hh = +p[0], mm = +p[1], h12 = hh % 12 === 0 ? 12 : hh % 12; return h12 + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + (hh === 12 && !mm ? ' m.' : hh < 12 ? ' a. m.' : ' p. m.'); };
    var deHoy = Hh.dias.filter(function (r) { return r.dia === dia; })[0];
    var txt, abierto = false;
    if (deHoy && min >= aMin(deHoy.abre) && min < aMin(deHoy.cierra)) { abierto = true; txt = 'Abierto ahora · hasta las ' + horaTxt(deHoy.cierra); }
    else {
      var prox = null;
      for (var k = 0; k < 8 && !prox; k++) {
        var dd = (dia + k) % 7;
        var r = Hh.dias.filter(function (q) { return q.dia === dd; })[0];
        if (r && (k > 0 || min < aMin(r.abre))) prox = { k: k, r: r };
      }
      txt = 'Cerrado ahora' + (prox ? ' · abrimos ' + (prox.k === 0 ? 'hoy' : prox.k === 1 ? 'mañana' : 'el ' + DIAS[(dia + prox.k) % 7]) + ' a las ' + horaTxt(prox.r.abre) : '');
    }
    estado.textContent = txt; estado.classList.toggle('es-cerrado', !abierto); estado.hidden = false;
    (Hh.filas || []).forEach(function (dias, i) {
      if (dias.indexOf(dia) >= 0) { var tr = $('[data-fila="' + i + '"]'); if (tr) tr.classList.add('es-hoy'); }
    });
  })();
})();
