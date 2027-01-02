/* Diseño a medida «arquitectura»: filtro de proyectos por servicio, índice corto en el celular, menú y visor de
   imágenes. Sin dependencias. Sin JS la página se lee entera: se ven todos los proyectos y cada imagen abre su archivo. */
(function () {
  'use strict';

  var rejilla = document.querySelector('#proyectos .obras');
  var obras = rejilla ? rejilla.querySelectorAll('.obra[data-filtros]') : [];
  var nota = rejilla ? rejilla.querySelector('.obra--pendiente') : null;
  function cuantos(n) { return n === 1 ? '1 proyecto' : n + ' proyectos'; }

  // En el celular el índice nace con los 5 primeros proyectos y un botón para ver el resto.
  var VISIBLES = 5;
  var mas = null;
  function abrirTodos() {
    if (!mas) return;
    rejilla.classList.remove('obras--corta');
    mas.hidden = true;
  }
  var pideProyecto = /^#proyecto-/.test(window.location.hash);
  if (rejilla && obras.length > VISIBLES + 1 && window.matchMedia('(max-width: 41.99em)').matches && !pideProyecto) {
    mas = document.createElement('button');
    mas.type = 'button';
    mas.className = 'boton boton--linea obras__mas';
    mas.textContent = 'Ver los otros ' + cuantos(obras.length - VISIBLES);
    rejilla.classList.add('obras--corta');
    rejilla.parentNode.insertBefore(mas, rejilla.nextSibling);
    mas.addEventListener('click', abrirTodos);
  }

  // Filtro de proyectos: los botones nacen ocultos; sin JS no aparecen.
  var grupo = document.querySelector('.filtros');
  var botones = grupo ? grupo.querySelectorAll('.filtro') : [];
  var estado = document.querySelector('.filtros__estado');
  function filtrar(boton) {
    var clave = boton.getAttribute('data-filtro');
    var visibles = 0;
    if (clave) abrirTodos();
    botones.forEach(function (b) { b.setAttribute('aria-pressed', b === boton ? 'true' : 'false'); });
    obras.forEach(function (o) {
      var entra = !clave || (' ' + o.getAttribute('data-filtros') + ' ').indexOf(' ' + clave + ' ') >= 0;
      o.hidden = !entra;
      if (entra) visibles++;
    });
    if (nota) nota.hidden = !!clave;
    if (estado) {
      estado.hidden = !clave;
      estado.textContent = clave ? boton.firstChild.textContent.trim() + ': ' + cuantos(visibles) : '';
    }
  }
  if (grupo && obras.length) {
    grupo.hidden = false;
    grupo.addEventListener('click', function (ev) {
      var boton = ev.target.closest('.filtro');
      if (boton) filtrar(boton);
    });
  }

  // Un enlace a un proyecto (desde Servicios o Clientes) puede apuntar a uno plegado o fuera del filtro elegido:
  // antes de saltar se despliega el índice y se vuelve a «Todos».
  function mostrarProyecto() {
    abrirTodos();
    if (botones.length && botones[0].getAttribute('aria-pressed') !== 'true') filtrar(botones[0]);
  }
  if (rejilla) {
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('a[href*="#proyecto-"]');
      if (a) mostrarProyecto();
    }, true);
    window.addEventListener('hashchange', function () {
      if (!/^#proyecto-/.test(window.location.hash)) return;
      mostrarProyecto();
      var destino = document.getElementById(window.location.hash.slice(1));
      if (destino) destino.scrollIntoView();
    });
  }

  // Menú del celular: se cierra al elegir una sección, al tocar fuera o con Escape.
  var menu = document.querySelector('.menu');
  if (menu) {
    menu.addEventListener('click', function (ev) { if (ev.target.closest('nav a')) menu.open = false; });
    document.addEventListener('click', function (ev) { if (menu.open && !menu.contains(ev.target)) menu.open = false; });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  }

  // Visor: cada imagen con a.amplia se abre a pantalla completa, con anterior y siguiente (botones, flechas o el dedo).
  var enlaces = Array.prototype.slice.call(document.querySelectorAll('a.amplia'));
  if (enlaces.length && window.HTMLDialogElement) {
    var flecha = '<svg class="i" aria-hidden="true" focusable="false"><use href="#i-flecha"/></svg>';
    var visor = document.createElement('dialog');
    visor.className = 'visor';
    visor.setAttribute('aria-label', 'Imagen ampliada');
    visor.innerHTML = '<div class="visor__barra"><span class="visor__cuenta" aria-live="polite"></span>' +
      '<button class="visor__boton visor__cerrar" type="button" autofocus>Cerrar</button></div>' +
      '<div class="visor__lienzo"><img class="visor__img" alt=""></div>' +
      '<div class="visor__pie"><button class="visor__boton visor__ant" type="button" aria-label="Imagen anterior">' + flecha + '</button>' +
      '<p class="visor__texto"></p>' +
      '<button class="visor__boton visor__sig" type="button" aria-label="Imagen siguiente">' + flecha + '</button></div>';
    document.body.appendChild(visor);
    var grande = visor.querySelector('.visor__img');
    var texto = visor.querySelector('.visor__texto');
    var cuenta = visor.querySelector('.visor__cuenta');
    var actual = 0;
    var pedida = '';          // la imagen que el visor está mostrando o esperando
    var carga = new Image();  // baja la versión grande sin tocar lo que se ve
    grande.addEventListener('load', function () { grande.classList.remove('visor__img--carga'); });
    function mostrar(i) {
      actual = (i + enlaces.length) % enlaces.length;
      var a = enlaces[actual];
      var mini = a.querySelector('img');
      var url = a.href;
      grande.alt = mini ? mini.alt : '';
      texto.textContent = a.getAttribute('data-pie') || '';
      cuenta.textContent = (actual + 1) + ' / ' + enlaces.length;
      if (pedida === url) return;
      pedida = url;
      // La caja toma desde ya el tamaño de la versión grande (data-w y data-h): al cambiar la miniatura por ella no hay salto.
      var w = a.getAttribute('data-w') || (mini && mini.getAttribute('width'));
      var h = a.getAttribute('data-h') || (mini && mini.getAttribute('height'));
      if (w && h) { grande.width = w; grande.height = h; grande.style.setProperty('--w', w); grande.style.setProperty('--h', h); }
      // Al instante se ve la miniatura, que ya está en la página; la versión grande la reemplaza cuando termina de bajar.
      var previa = mini && mini.complete && mini.naturalWidth ? (mini.currentSrc || mini.src) : '';
      if (previa === url) { grande.src = url; return; }
      if (previa) { grande.classList.remove('visor__img--carga'); grande.src = previa; }
      else grande.classList.add('visor__img--carga');
      carga.onload = function () { if (pedida === url) grande.src = url; };
      carga.onerror = function () { if (pedida === url && !previa) grande.src = url; };
      carga.src = url;
    }
    enlaces.forEach(function (a, i) {
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return; // abrir en otra pestaña sigue funcionando
        ev.preventDefault();
        mostrar(i);
        if (!visor.open) visor.showModal();
      });
    });
    // Al cerrar, el foco vuelve a la imagen que se estaba viendo (no a la primera que se abrió). Se hace aquí y no en
    // el evento «close», que el navegador despacha con el siguiente cuadro y puede tardar.
    function cerrar() {
      if (visor.open) visor.close();
      if (enlaces[actual]) enlaces[actual].focus();
    }
    visor.querySelector('.visor__cerrar').addEventListener('click', cerrar);
    visor.querySelector('.visor__ant').addEventListener('click', function () { mostrar(actual - 1); });
    visor.querySelector('.visor__sig').addEventListener('click', function () { mostrar(actual + 1); });
    visor.querySelector('.visor__lienzo').addEventListener('click', function (ev) { if (ev.target !== grande) cerrar(); });
    visor.addEventListener('cancel', function (ev) { ev.preventDefault(); cerrar(); }); // Escape o el botón «atrás» del celular
    visor.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowLeft') mostrar(actual - 1);
      if (ev.key === 'ArrowRight') mostrar(actual + 1);
    });
    // Pasar con el dedo: solo un gesto de un dedo, más horizontal que vertical y con la página sin ampliar. Con la
    // imagen ampliada con dos dedos (para leer un plano), arrastrar es moverse por ella, no cambiar de lámina.
    var x0 = null, y0 = 0;
    function ampliado() { return !!window.visualViewport && window.visualViewport.scale > 1.05; }
    visor.addEventListener('touchstart', function (ev) {
      if (ev.touches.length === 1 && !ampliado()) { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; } else x0 = null;
    }, { passive: true });
    visor.addEventListener('touchend', function (ev) {
      if (x0 === null) return;
      var dx = ev.changedTouches[0].clientX - x0;
      var dy = ev.changedTouches[0].clientY - y0;
      x0 = null;
      if (ampliado()) return;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) mostrar(actual + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
})();
