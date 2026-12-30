/* Plantilla a medida «sst»: menú, plano que se toca, vencimiento del ITSE, documentos, validador y formulario. */
(function () {
  var $ = function (s, d) { return (d || document).querySelector(s); }, $$ = function (s, d) { return [].slice.call((d || document).querySelectorAll(s)); };
  var W = document.body.getAttribute('data-wsp');
  var wsp = function (t) { return 'https://wa.me/' + W + '?text=' + encodeURIComponent('Hola, vi su página web y ' + t); };

  var ham = $('.ham'), menu = $('#menu');
  if (ham && menu) {
    var cerrar = function () { menu.hidden = true; ham.setAttribute('aria-expanded', 'false'); ham.setAttribute('aria-label', 'Abrir el menú'); };
    ham.addEventListener('click', function () { if (!menu.hidden) return cerrar(); menu.hidden = false; ham.setAttribute('aria-expanded', 'true'); ham.setAttribute('aria-label', 'Cerrar el menú'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { cerrar(); ham.focus(); } });
  }

  /* Plano: cada señal se marca «Lo tengo» o «Me falta» y la lista sale armada por WhatsApp. */
  var datos = $('#plano-datos');
  if (datos) {
    var P = JSON.parse(datos.textContent), S = $$('.sn'), cas = $$('.cas i'), M = {}, k = 0, espera = null;
    var f = function (n) { return $('[data-p="' + n + '"]'); }, bot = $$('.marca button');
    var inicial = f('enviar').href;
    var nombres = function (v) { return P.filter(function (x, i) { return M[i] === v; }).map(function (x) { return x.nombre; }); };
    var ver = function (i) {
      clearTimeout(espera); k = i;
      S.forEach(function (s, j) { s.setAttribute('aria-pressed', String(j === i)); });
      f('nombre').textContent = P[i].nombre; f('texto').textContent = P[i].texto;
      bot.forEach(function (b) { b.setAttribute('aria-pressed', String(M[i] === b.getAttribute('data-m'))); });
    };
    var contar = function () {
      var si = nombres('si'), no = nombres('no'), n = si.length + no.length, sin = nombres(undefined);
      S.forEach(function (s, i) {
        s.classList.toggle('es-si', M[i] === 'si'); s.classList.toggle('es-no', M[i] === 'no');
        s.setAttribute('aria-label', P[i].nombre + (M[i] === 'si' ? ': lo tengo' : M[i] === 'no' ? ': me falta' : ''));
        cas[i].className = M[i] ? 'es-' + M[i] : '';
      });
      f('cuenta').textContent = n < P.length ? n + ' de ' + P.length + ' revisados' + (no.length ? ', ' + (no.length === 1 ? 'falta 1' : 'faltan ' + no.length) : '')
        : no.length ? 'Le ' + (no.length === 1 ? 'falta 1' : 'faltan ' + no.length) + ' de estos ' + P.length : 'Tiene estos ' + P.length + '. Falta revisar los demás';
      f('enviar').href = !n ? inicial : wsp('revisé mi local para el certificado ITSE.' + (no.length ? '\nMe falta: ' + no.join(', ') + '.' : '') + (si.length ? '\nTengo: ' + si.join(', ') + '.' : '') +
        (n && sin.length ? '\nPor revisar: ' + sin.join(', ') + '.' : '') + (n === P.length && !no.length ? '\nQuisiera que revisen lo demás.' : '\nQuisiera su asesoría.'));
    };
    S.forEach(function (s, i) {
      s.addEventListener('click', function () { ver(i); });
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ver(i); } });
    });
    bot.forEach(function (b) {
      b.addEventListener('click', function () {
        clearTimeout(espera);
        var m = b.getAttribute('data-m'); if (M[k] === m) delete M[k]; else M[k] = m;
        contar(); ver(k);
        if (!M[k]) return;
        for (var j = 1; j < P.length; j++) { var q = (k + j) % P.length; if (!M[q]) { espera = setTimeout(ver, 520, q); return; } }
      });
    });
  }

  /* Vencimiento del ITSE: dos años desde la expedición. */
  var fecha = $('#fecha');
  if (fecha) {
    var caja = $('#calc'), cota = $('.cota', caja), res = $('.calc-r', caja), bt = $('.b', caja), DIA = 864e5;
    var hoy = function () { var h = new Date(); return new Date(h.getFullYear(), h.getMonth(), h.getDate()); };
    var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
    var largo = function (d) { return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' }); };
    fecha.max = iso(hoy());
    var poner = function (titulo, resto, mal) { res.className = 'calc-r' + (mal ? ' mal' : ''); res.textContent = ''; var b = document.createElement('strong'); b.textContent = titulo; res.appendChild(b); res.appendChild(document.createTextNode(' ' + resto)); };
    var calcular = function () {
      var t = fecha.value.split('-').map(Number), h = hoy();
      cota.className = 'cota'; $('i', cota).style.transform = ''; bt.hidden = true;
      if (t.length !== 3 || !t[0] || t[0] < 2000) { res.className = 'calc-r'; res.textContent = 'Aquí verá la fecha exacta y los días que le quedan.'; return; }
      var e = new Date(t[0], t[1] - 1, t[2]), v = new Date(t[0] + 2, t[1] - 1, t[2]);
      if (v.getMonth() !== e.getMonth()) v = new Date(t[0] + 2, t[1], 0);
      if (e > h) return poner('Esa fecha todavía no llega', 'Ponga la fecha de expedición, no la de vencimiento.', true);
      var q = Math.round((v - h) / DIA), d = Math.abs(q), pas = Math.min(1, (h - e) / (v - e)), dias = d === 1 ? '1 día' : d + ' días';
      cota.className = 'cota on' + (q < 0 ? ' vencio' : q <= 60 ? ' vence' : '');
      $('i', cota).style.transform = 'scaleX(' + pas + ')'; $('b', cota).style.left = pas * 100 + '%';
      if (q < 0) poner('Venció el ' + largo(v), 'Hace ' + dias + ' que su local está sin certificado vigente.', true);
      else if (q === 0) poner('Vence hoy, ' + largo(v), 'La renovación se pide antes de que venza.', true);
      else poner('Vence el ' + largo(v), (d === 1 ? 'Le queda ' : 'Le quedan ') + dias + '. La renovación se pide antes de que venza.', false);
      $('span', bt).textContent = q < 0 ? 'Pedir un certificado nuevo' : 'Pedir mi renovación';
      bt.href = wsp('mi certificado ITSE ' + (q < 0 ? 'venció' : 'vence') + ' el ' + largo(v) + '. Quisiera ' + (q < 0 ? 'sacar uno nuevo.' : 'renovarlo.'));
      bt.hidden = false;
    };
    fecha.addEventListener('input', calcular); fecha.addEventListener('change', calcular);
    if (fecha.value) calcular();
  }

  /* Documentos: lo que no se marca es lo que falta. */
  var docs = $('#docs');
  if (docs) {
    var C = $$('input', docs), txt = $('.docs-p p', docs), env = $('.docs-p .b', docs);
    var lista = function () {
      var si = C.filter(function (c) { return c.checked; }).map(function (c) { return c.value; }), no = C.filter(function (c) { return !c.checked; }).map(function (c) { return c.value; });
      txt.textContent = !si.length ? '0 de ' + C.length + ' marcados' : no.length ? (no.length === 1 ? 'Le falta 1 de ' : 'Le faltan ' + no.length + ' de ') + C.length : 'Tiene los ' + C.length + ' documentos';
      $('span', env).textContent = no.length ? 'Enviar lo que me falta' : 'Pedir que los revisen';
      env.href = wsp('quisiera asesoría para homologar a mi empresa como proveedor.' + (!si.length ? '' : no.length ? '\nMe falta: ' + no.join('; ') + '.' : '\nTengo los ' + C.length + ' documentos y quisiera que los revisen.') + (no.length && si.length ? '\nYa tengo: ' + si.join('; ') + '.' : ''));
    };
    C.forEach(function (c) { c.addEventListener('change', lista); });
    lista();
  }

  /* El validador de certificados se carga recién cuando lo piden. */
  var vali = $('#vali');
  if (vali) $('.b', vali).addEventListener('click', function (e) {
    e.preventDefault();
    var u = vali.getAttribute('data-url'), fr = document.createElement('iframe'), marco = document.createElement('div'), pie = document.createElement('p'), a = document.createElement('a');
    fr.src = u; fr.title = 'Validador de certificados'; a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Abrirlo en otra pestaña'; pie.appendChild(a);
    var logo = $('.logo img').cloneNode(); logo.className = 'vali-l'; marco.className = 'vali-m'; marco.style.setProperty('--corte', (vali.getAttribute('data-corte') || 0) + 'px'); marco.appendChild(fr);
    vali.textContent = ''; vali.appendChild(logo); vali.appendChild(marco); vali.appendChild(pie); fr.focus();
  });

  /* En celular el botón flotante se aparta mientras se usa el plano o el formulario: ahí ya hay botones de WhatsApp. */
  var flota = $('.flota'), tapa = [];
  if (flota && 'IntersectionObserver' in window) {
    var ojo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var j = tapa.indexOf(e.target); if (e.isIntersecting && j < 0) tapa.push(e.target); if (!e.isIntersecting && j >= 0) tapa.splice(j, 1); });
      flota.classList.toggle('fuera', tapa.length > 0);
    }, { rootMargin: '-55% 0px 0px 0px' });
    [$('#plano'), $('#docs'), $('#form')].forEach(function (x) { if (x) ojo.observe(x); });
  }

  var form = $('#form');
  if (form) {
    var via = 'wsp';
    $$('[data-via]', form).forEach(function (b) { b.addEventListener('click', function () { via = b.getAttribute('data-via'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var x = form.elements, t = function (n) { return x[n].value.trim(); }, err = $('.err', form);
      if (!t('nombre')) { err.hidden = false; x.nombre.setAttribute('aria-invalid', 'true'); x.nombre.focus(); return; }
      err.hidden = true; x.nombre.removeAttribute('aria-invalid');
      var m = 'quisiera una cotización.\nNombre: ' + t('nombre') + (t('empresa') ? '\nNegocio: ' + t('empresa') : '') + '\nNecesito: ' + t('servicio') + (t('distrito') ? '\nDistrito: ' + t('distrito') : '') + (t('detalle') ? '\nDetalle: ' + t('detalle') : '');
      if (via === 'correo') location.href = 'mailto:' + form.getAttribute('data-correo') + '?subject=' + encodeURIComponent('Cotización: ' + t('servicio')) + '&body=' + encodeURIComponent('Hola, vi su página web y ' + m);
      else window.open(wsp(m), '_blank', 'noopener');
    });
  }
})();
