/* Plantilla a medida «infraestructura»: menú, rack que se toca y formulario a WhatsApp o correo. */
(function () {
  var ham = document.querySelector('.ham'), menu = document.getElementById('menu');
  if (ham && menu) {
    var cerrar = function () { menu.hidden = true; ham.setAttribute('aria-expanded', 'false'); };
    ham.addEventListener('click', function () { var a = ham.getAttribute('aria-expanded') === 'true'; menu.hidden = a; ham.setAttribute('aria-expanded', String(!a)); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrar(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });
  }

  var rack = document.querySelector('.rack'), datos = document.getElementById('rack-datos');
  if (rack && datos) {
    var D = JSON.parse(datos.textContent), U = [].slice.call(rack.querySelectorAll('.u')), i = 0, reloj = null;
    var caja = document.querySelector('.ficha-c');
    var f = function (n) { return caja.querySelector('[data-f="' + n + '"]'); };
    var poner = function (k) {
      i = k; var u = U[k], x = D[u.getAttribute('data-u')];
      U.forEach(function (o) { o.classList.toggle('on', o === u); o.setAttribute('aria-pressed', String(o === u)); });
      rack.classList.add('vivo');
      f('nombre').textContent = x.nombre; f('texto').textContent = x.texto; f('enlace').href = x.enlace;
      caja.classList.remove('entra'); void caja.offsetWidth; caja.classList.add('entra');
    };
    var parar = function () { clearInterval(reloj); reloj = null; };
    U.forEach(function (u, k) {
      u.addEventListener('click', function () { parar(); poner(k); });
      u.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { parar(); if (i !== k) poner(k); } });
      u.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); parar(); poner(k); } });
    });
    poner(0);
    // Sin tocar nada, el rack se recorre solo una vez para que se note que se puede tocar.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      caja.setAttribute('aria-live', 'off');
      var vueltas = 0;
      reloj = setInterval(function () { if (document.hidden) return; poner((i + 1) % U.length); if (++vueltas >= U.length) parar(); }, 3200);
      rack.addEventListener('focusin', function () { parar(); caja.setAttribute('aria-live', 'polite'); });
    }
  }

  var form = document.getElementById('form');
  if (form) {
    var via = 'wsp';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.getAttribute('data-via'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var x = form.elements, t = function (n) { return x[n].value.trim(); }, err = form.querySelector('.err');
      if (!t('empresa') || !t('nombre')) { err.hidden = false; x[t('empresa') ? 'nombre' : 'empresa'].focus(); return; }
      err.hidden = true;
      var m = 'Hola, vi su página web y quisiera una cotización.\nEmpresa: ' + t('empresa') + '\nNombre: ' + t('nombre') + '\nNecesito: ' + t('servicio') +
        (t('lugar') ? '\nDónde: ' + t('lugar') : '') + (t('detalle') ? '\nDetalle: ' + t('detalle') : '');
      if (via === 'correo') location.href = 'mailto:' + form.dataset.correo + '?subject=' + encodeURIComponent('Cotización: ' + t('servicio')) + '&body=' + encodeURIComponent(m);
      else window.open('https://wa.me/' + form.dataset.wsp + '?text=' + encodeURIComponent(m), '_blank', 'noopener');
    });
  }
})();
