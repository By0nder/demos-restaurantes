/* Plantilla a medida «contable», versión 2 «la firma» (28-nov-2026): lib/medida/contable.js. Sin dependencias.
   Datos en <script type="application/json" id="f-datos">. Todo lo guardado va en try/catch: sin localStorage
   la página funciona igual. */
(function () {
  'use strict';
  var doc = document, raiz = doc.documentElement;
  var D = {};
  try { D = JSON.parse(doc.getElementById('f-datos').textContent); } catch (e) { D = {}; }
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var guardar = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var leer = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hayIO = 'IntersectionObserver' in window;

  /* ── Modo oscuro (misma clave «tema» que las demás demos) ── */
  var btnTema = $('[data-tema-btn]');
  function pintarTema() {
    var oscuro = raiz.getAttribute('data-tema') === 'oscuro';
    if (btnTema) { btnTema.setAttribute('aria-label', oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'); btnTema.setAttribute('title', oscuro ? 'Modo claro' : 'Modo oscuro'); }
  }
  if (btnTema) btnTema.addEventListener('click', function () {
    var oscuro = raiz.getAttribute('data-tema') === 'oscuro';
    if (oscuro) raiz.removeAttribute('data-tema'); else raiz.setAttribute('data-tema', 'oscuro');
    guardar('tema', oscuro ? 'claro' : 'oscuro');
    pintarTema(); escenaArriba();
  });

  /* ── Menú ── */
  var menu = $('#menu-movil'), abrir = $('[data-menu-abrir]'), cerrar = $('[data-menu-cerrar]');
  function cerrarMenu(volver) {
    if (!menu || menu.hidden) return;
    menu.hidden = true; doc.body.style.overflow = '';
    if (abrir) { abrir.setAttribute('aria-expanded', 'false'); if (volver) abrir.focus(); }
  }
  if (menu && abrir) {
    abrir.addEventListener('click', function () {
      menu.hidden = false; doc.body.style.overflow = 'hidden'; abrir.setAttribute('aria-expanded', 'true');
      var a = $('nav a', menu); if (a) a.focus();
    });
    if (cerrar) cerrar.addEventListener('click', function () { cerrarMenu(true); });
    $$('nav a', menu).forEach(function (a) { a.addEventListener('click', function () { cerrarMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMenu(true); });
  }

  /* ── La cabecera toma el color de la escena que tiene debajo; el WhatsApp flotante sale tras la portada ── */
  var cab = $('#cabecera'), metaColor = $('meta[name="theme-color"]');
  var colores = { azul: '#1B2A80', rojo: '#C12E1F', noche: '#0D1230' };
  function escenaArriba() {
    var y = (cab ? cab.offsetHeight : 60) / 2, tono = 'azul';
    $$('[data-tono]').some(function (s) { var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) { tono = s.getAttribute('data-tono'); return true; } return false; });
    if (cab && cab.getAttribute('data-sobre') !== tono) cab.setAttribute('data-sobre', tono);
    if (metaColor) metaColor.setAttribute('content', tono === 'papel' ? (getComputedStyle(raiz).getPropertyValue('--papel').trim() || '#F3F0E6') : (colores[tono] || colores.azul));
  }
  var pendiente = false;
  window.addEventListener('scroll', function () { if (!pendiente) { pendiente = true; requestAnimationFrame(function () { pendiente = false; escenaArriba(); }); } }, { passive: true });
  window.addEventListener('resize', escenaArriba);
  pintarTema(); escenaArriba();
  var flota = $('#flota'), cta = $('#cta-portada');
  if (flota) {
    if (cta && hayIO) new IntersectionObserver(function (es) { es.forEach(function (e) { flota.classList.toggle('es-visible', !e.isIntersecting && e.boundingClientRect.top < 0); }); }).observe(cta);
    else flota.classList.add('es-visible');
  }

  /* ── Fechas de Lima ── */
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  var MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var zona = typeof D.zona === 'number' ? D.zona : -5, DIA = 86400000;
  function ahoraLima() { return new Date(Date.now() + zona * 3600000); }
  function hoy() { var x = ahoraLima(); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()); }
  function fecha(iso) { var p = iso.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function fx(t) { return new Date(t); }
  function corta(t) { var x = fx(t); return DIAS_C[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + MESES_C[x.getUTCMonth()]; }
  function larga(t) { var x = fx(t); return DIAS[x.getUTCDay()] + ' ' + x.getUTCDate() + ' de ' + MESES[x.getUTCMonth()]; }
  function diaMes(t) { var x = fx(t); return x.getUTCDate() + ' de ' + MESES[x.getUTCMonth()]; }
  function mesDe(p) { return MESES[+p.split('-')[1] - 1]; }
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ── Su fecha: último número del RUC → día gigante y días que faltan ── */
  var caja = $('[data-fecha]'), F = D.fecha;
  if (caja && F && F.periodos && F.periodos.length) (function () {
    var periodos = F.periodos.map(function (p) { return { p: p.p, v: p.v.map(fecha) }; });
    var grupoDe = function (dig) { return dig < 2 ? dig : Math.floor(dig / 2) + 1; }; // 0, 1, 2-3, 4-5, 6-7, 8-9
    var num = $('[data-f-num]', caja), mes = $('[data-f-mes]', caja), txt = $('[data-f-txt]', caja), faltan = $('[data-f-faltan]', caja);
    var vencio = $('[data-f-vencio]', caja), btn = $('[data-f-wa]', caja), teclas = $('[data-f-teclas]', caja), dia = $('.f-dia', caja);
    var botones = $$('[data-d]', caja), filas = $$('.f-todas tbody tr', caja);
    function indicePara(g, h) { for (var i = 0; i < periodos.length; i++) if (periodos[i].v[g] >= h) return i; return -1; }
    function tabla(i, g) {
      filas.forEach(function (tr, k) {
        var t = tr.querySelector('time');
        if (t) { t.textContent = corta(periodos[i].v[k]); t.setAttribute('datetime', fx(periodos[i].v[k]).toISOString().slice(0, 10)); }
        tr.classList.toggle('es-suyo', k === g);
      });
    }
    var base = indicePara(6, hoy());
    if (base < 0) { // el cronograma del JSON ya pasó: no se muestran fechas viejas como si fueran de ahora
      num.textContent = ''; mes.textContent = ''; txt.textContent = ''; var td = $('.f-todas', caja); if (td) td.hidden = true;
      return;
    }
    function rango(i) {
      var p = periodos[i];
      num.setAttribute('data-rango', '');
      num.textContent = fx(p.v[0]).getUTCDate() + '–' + fx(p.v[6]).getUTCDate();
      mes.textContent = MESES[fx(p.v[6]).getUTCMonth()];
      txt.textContent = F.rango.replace('{mes}', mesDe(p.p)).replace('{desde}', diaMes(p.v[0])).replace('{hasta}', diaMes(p.v[6]));
      tabla(i, -1);
    }
    rango(base);
    teclas.hidden = false;
    function elegir(dig, animar) {
      var g = grupoDe(dig), h = hoy(), i = indicePara(g, h);
      if (i < 0) return;
      botones.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-d') === dig)); });
      var v = periodos[i].v[g], n = Math.round((v - h) / DIA), x = fx(v);
      num.removeAttribute('data-rango');
      num.textContent = String(x.getUTCDate());
      mes.textContent = MESES[x.getUTCMonth()] + ', ' + DIAS[x.getUTCDay()];
      var partes = F.resultado.replace('{mes}', mesDe(periodos[i].p)).split('{fecha}');
      txt.innerHTML = esc(partes[0]) + (partes.length > 1 ? '<strong>' + esc(larga(v)) + '</strong>' + esc(partes[1]) : '');
      faltan.textContent = n === 0 ? 'Vence hoy' : n === 1 ? 'Falta 1 día' : 'Faltan ' + n + ' días';
      faltan.classList.toggle('es-urgente', n <= 3);
      faltan.hidden = false;
      tabla(i, g);
      var aviso = '';
      if (i > 0 && F.vencio) {
        var antes = periodos[i - 1].v[g], d = Math.round((h - antes) / DIA);
        if (d >= 1 && d <= 10) aviso = F.vencio.replace('{mes}', mesDe(periodos[i - 1].p)).replace('{fecha}', larga(antes));
      }
      vencio.textContent = aviso; vencio.hidden = !aviso;
      if (btn && D.wa) btn.href = D.wa + encodeURIComponent(F.mensajeDigito.replace('{digito}', dig));
      if (animar && !reducido && dia) { dia.classList.remove('es-nuevo'); void dia.offsetWidth; dia.classList.add('es-nuevo'); }
      guardar('contable-ruc', String(dig));
    }
    botones.forEach(function (b) { b.addEventListener('click', function () { elegir(+b.getAttribute('data-d'), true); }); });
    var g0 = leer('contable-ruc');
    if (g0 != null && /^[0-9]$/.test(g0)) elegir(+g0, false);
  })();

  /* ── La multa sube de 0 a su monto al llegar ── */
  $$('[data-contar]').forEach(function (el) {
    var meta = +el.getAttribute('data-contar');
    if (!meta || reducido || !hayIO) return;
    var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.disconnect();
        var t0 = performance.now(), dur = 1300;
        (function paso(t) {
          var k = Math.min(1, Math.max(0, (t - t0) / dur)), suave = 1 - Math.pow(1 - k, 4);
          el.textContent = fmt(meta * suave);
          if (k < 1) requestAnimationFrame(paso);
        })(t0);
      });
    }, { threshold: 0.5 });
    el.textContent = fmt(0);
    io.observe(el);
  });

  /* ── Títulos y cifras grandes aparecen al llegar ── */
  if (hayIO && !reducido) {
    var vis = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('es-visto'); vis.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.f-h2, .f-siete__num, .f-contacto__t, .f-voz').forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('f-aparece'); vis.observe(el); }
    });
  }

  /* ── ¿Qué plan le toca? Una pregunta a la vez ── */
  var form = $('[data-quiz]'), K = D.cotizador;
  if (form && K) (function () {
    var pasos = $$('.f-q', form), fin = $('[data-q-fin]', form), res = $('[data-q-res]', form), barra = $('[data-q-barra]', form);
    var atras = $('[data-q-atras]', form), otra = $('[data-q-reiniciar]', form), nombre = $('[data-q-nombre]', form);
    var actual = 0;
    var valor = function (id) { var el = form.querySelector('input[name="q-' + id + '"]:checked'); return el ? el.value : ''; };
    var plan = function (n) { for (var i = 0; i < K.planes.length; i++) if (K.planes[i].nombre === n) return K.planes[i]; return null; };
    var cumple = function (si) { for (var id in si) if (Object.prototype.hasOwnProperty.call(si, id) && si[id].indexOf(valor(id)) >= 0) return true; return false; };
    function sugerencia() {
      var s = null;
      for (var i = 0; i < K.sugerencias.length && !s; i++) if (cumple(K.sugerencias[i].si)) s = K.sugerencias[i];
      var r;
      if (s && s.plan && plan(s.plan)) { var p = plan(s.plan); r = { titulo: 'Plan ' + p.nombre, precio: p.precio, detalle: p.para }; }
      else if (s) r = { titulo: s.titulo, precio: s.precio || '', detalle: s.detalle || '' };
      else { var e = plan('Empresa') || K.planes[0]; r = { titulo: 'Plan ' + e.nombre, precio: e.precio, detalle: 'Le confirmamos por WhatsApp si es el que le toca.' }; }
      if (K.extra && cumple(K.extra.si)) r.extra = K.extra.texto;
      return r;
    }
    function ir(n, enfocar) {
      actual = Math.max(0, Math.min(pasos.length - 1, n));
      pasos.forEach(function (p, i) { p.classList.toggle('es-actual', i === actual); });
      if (barra) barra.style.width = Math.round(100 * actual / (pasos.length - 1)) + '%';
      atras.hidden = actual === 0;
      if (pasos[actual] === fin) {
        var s = sugerencia();
        res.innerHTML = '<p class="f-sug__plan">' + esc(s.titulo) + '</p>' + (s.precio ? '<p class="f-sug__precio">' + esc(s.precio) + '</p>' : '') +
          (s.detalle ? '<p class="f-sug__det">' + esc(s.detalle) + '</p>' : '') + (s.extra ? '<p class="f-sug__extra">' + esc(s.extra) + '</p>' : '');
      }
      if (enfocar) { var l = pasos[actual].querySelector('legend') || pasos[actual].querySelector('.f-q__paso'); if (l) { l.setAttribute('tabindex', '-1'); l.focus({ preventScroll: true }); } }
    }
    form.addEventListener('change', function (e) {
      if (e.target.type !== 'radio') return;
      if (pasos.indexOf(e.target.closest('.f-q')) === actual) setTimeout(function () { ir(actual + 1, true); }, reducido ? 0 : 220);
    });
    atras.addEventListener('click', function () { ir(actual - 1, true); });
    if (otra) otra.addEventListener('click', function () { form.reset(); ir(0, true); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var lineas = [K.saludo];
      K.campos.forEach(function (f) { if (valor(f.id)) lineas.push('- ' + f.etiqueta.replace(/^¿/, '').replace(/\?$/, '') + ': ' + valor(f.id)); });
      var s = sugerencia();
      lineas.push('', 'La página me sugiere: ' + s.titulo + (s.precio ? ' (' + s.precio + ')' : '') + '.');
      var nom = nombre && nombre.value.trim();
      if (nom) lineas.push('', 'Mi nombre es ' + nom + '.');
      var url = D.wa + encodeURIComponent(lineas.join('\n'));
      var w = window.open(url, '_blank', 'noopener');
      if (!w) window.location.href = url;
    });
    ir(0, false);
  })();

  /* ── Horario: abierto o cerrado ahora (hora de Lima) ── */
  var estado = $('[data-abierto]'), Hh = D.horario;
  if (estado && Hh && Hh.dias && Hh.dias.length) (function () {
    var x = ahoraLima(), d = x.getUTCDay(), min = x.getUTCHours() * 60 + x.getUTCMinutes();
    var aMin = function (s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; };
    var hTxt = function (s) { var p = s.split(':'), hh = +p[0], mm = +p[1], h12 = hh % 12 === 0 ? 12 : hh % 12; return h12 + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + (hh === 12 && !mm ? ' m.' : hh < 12 ? ' a. m.' : ' p. m.'); };
    var deDia = function (dd) { return Hh.dias.filter(function (r) { return r.dia === dd; })[0]; };
    var hoyH = deDia(d), t, abierto = false;
    if (hoyH && min >= aMin(hoyH.abre) && min < aMin(hoyH.cierra)) { abierto = true; t = 'Abierto ahora · hasta las ' + hTxt(hoyH.cierra); }
    else {
      var prox = null;
      for (var k = 0; k < 8 && !prox; k++) { var r = deDia((d + k) % 7); if (r && (k > 0 || min < aMin(r.abre))) prox = { k: k, r: r }; }
      t = 'Cerrado ahora' + (prox ? ' · abrimos ' + (prox.k === 0 ? 'hoy' : prox.k === 1 ? 'mañana' : 'el ' + DIAS[(d + prox.k) % 7]) + ' a las ' + hTxt(prox.r.abre) : '');
    }
    estado.textContent = t; estado.classList.toggle('es-cerrado', !abierto); estado.hidden = false;
    (Hh.filas || []).forEach(function (dias, i) { if (dias.indexOf(d) >= 0) { var tr = $('[data-fila="' + i + '"]'); if (tr) tr.classList.add('es-hoy'); } });
  })();
})();
