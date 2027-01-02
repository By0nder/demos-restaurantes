// Interacciones del sitio generado: menú móvil + animaciones de scroll.

/* ---------------------------------------------------------------------------
   ¿ABIERTO AHORA?
   Lee el horario tal como está escrito en la página ("Lun–Dom 12:00 pm – 10:00
   pm", "Lunes a Sábado de 9:00 a 18:00") y responde si el negocio está abierto
   en este momento, con la hora del celular de quien mira.
   Si el texto no se puede interpretar devuelve null y no se muestra nada:
   equivocarse diciendo "cerrado" le cuesta un cliente al dueño.

   Reescrito el 2026-09-08 (auditoría de ANKA). La versión anterior leía SOLO
   las dos primeras horas y el primer rango de días de todo el texto, así que
   con "Lun a Vie 8:00 am - 6:00 pm (refrigerio 1:00 a 2:00 pm) · Sáb 8:00 am -
   1:00 pm · Dom cerrado" el sábado a las 10 de la mañana la portada decía
   "Cerrado" en rojo con el taller abierto. Ahora se parte el texto en tramos
   ("·", "|", ";"), cada tramo lleva sus días y sus rangos de horas, el
   paréntesis de refrigerio parte el tramo en dos, y "cerrado" cierra el día.
   Regla de oro: si algún tramo no se entiende, se devuelve null y no se pinta
   nada — antes que arriesgarse a decir "Cerrado" cuando está abierto.

   Repasado el mismo día tras la revisión adversarial. Cuatro cosas más: los
   separadores de rango raros (− ‐ ‑ y la barra) ya cuentan como guion, la lista
   de días conoce las abreviaturas que la gente escribe de verdad ("Mier",
   "Juev"), los días se buscan en TODO el tramo (los había que los ponen después
   de la hora, y ese tramo se quedaba sin días, o sea abierto los siete) y la
   regla de oro ahora vale en los dos sentidos: un tramo ilegible tapaba el
   "Cerrado" pero dejaba pasar el "Abierto", que es el error que hace que el
   cliente llegue a la puerta cerrada.
--------------------------------------------------------------------------- */

// Palabra completa -> día de la semana (0 = domingo, como Date#getDay).
// Se compara la palabra ENTERA a propósito: "domicilio" empieza con "dom" y con
// la comparación por prefijo un "delivery a domicilio" se leía como domingo.
// Por eso hay que listar UNA POR UNA las abreviaturas que la gente escribe de
// verdad ("Mier", "Juev", "Sabad"): con la lista corta, "Lun, Mier, Juev" se leía
// como si solo abriera el lunes y el sello decía "Cerrado" un miércoles a las 10.
// Los nombres en inglés van por lo mismo: sin ellos "Mon-Fri" se queda sin días y
// el tramo pasa a valer para los siete, que es el error caro (dice "Abierto ahora"
// con el negocio cerrado). Ninguna de estas palabras es palabra corriente en un
// horario en castellano, así que no se pisan con nada.
var PALABRAS_DIA = {
  dom: 0, domi: 0, domin: 0, doming: 0, domingo: 0, domingos: 0,
  sun: 0, sund: 0, sunday: 0, sundays: 0,
  lun: 1, lune: 1, lunes: 1,
  mon: 1, mond: 1, monday: 1, mondays: 1,
  mar: 2, mart: 2, marte: 2, martes: 2,
  tue: 2, tues: 2, tuesday: 2, tuesdays: 2,
  mie: 3, mier: 3, mierc: 3, mierco: 3, miercol: 3, miercole: 3, miercoles: 3,
  wed: 3, weds: 3, wednesday: 3, wednesdays: 3,
  jue: 4, juev: 4, jueve: 4, jueves: 4,
  thu: 4, thur: 4, thurs: 4, thursday: 4, thursdays: 4,
  vie: 5, vier: 5, viern: 5, vierne: 5, viernes: 5,
  fri: 5, frid: 5, friday: 5, fridays: 5,
  sab: 6, saba: 6, sabad: 6, sabado: 6, sabados: 6,
  sat: 6, satur: 6, saturday: 6, saturdays: 6
};

function normalizar(texto) {
  return (
    String(texto == null ? "" : texto)
      .toLowerCase()
      // "9:00 a. m." (así lo escribe Google Maps) ANTES de borrar los puntos: si
      // no, queda "9:00 a m", la hora pierde el meridiano y "9:00 a m - 6:00 p m"
      // se lee como un turno que cruza la medianoche (abierto a las 3 de la
      // madrugada). Es el error caro, así que se arregla en el origen.
      .replace(/\b([ap])\.\s*m\b\.?/g, "$1m")
      // Todos los guiones que existen, no solo el corto y el largo: el signo
      // menos (−), los guiones de Unicode (‐ ‑ ‒) y la raya (―) llegan pegados
      // desde Word y desde las fichas de directorios. Si uno no se convierte en
      // "-", "lun−vie" deja de ser un rango, se lee como dos días sueltos y el
      // sello dice "Cerrado" un miércoles con el negocio abierto. Van escritos
      // con \u… y no con el carácter: el regex tiene que funcionar aunque el
      // archivo se sirva con otra codificación.
      .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g, "-")
      .replace(/\./g, "")
  );
}

// Los horarios llegan escritos de las dos formas ("Sáb" y "Sab", "Mié" y "Mie"),
// así que para reconocer días se compara siempre sin tildes.
function sinTildes(texto) {
  return texto
    .replace(/á/g, "a")
    .replace(/é/g, "e")
    .replace(/í/g, "i")
    .replace(/ó/g, "o")
    .replace(/ú/g, "u");
}

/** "9:30 pm" -> minutos desde medianoche. Devuelve null si no entiende. */
function aMinutos(hora, minuto, sufijo) {
  var h = parseInt(hora, 10);
  var m = minuto ? parseInt(minuto, 10) : 0;
  if (isNaN(h) || h > 24 || m > 59) return null;
  if (sufijo === "pm" && h < 12) h += 12;
  if (sufijo === "am" && h === 12) h = 0;
  return h * 60 + m;
}

/**
 * Días de los que habla un tramo: rango ("lun a vie", "mié-lun", que da la
 * vuelta a la semana) o días sueltos ("sáb", "dom cerrado").
 * null = no hay días escritos, así que el tramo vale para todos los días
 * (es el caso de las miles de demos con "12:00 a 22:00" a secas).
 */
function diasQueAbre(texto) {
  var t = sinTildes(normalizar(texto));

  // Rango. Se recorren todas las parejas "palabra + conector + palabra" y se
  // toma la primera en la que AMBAS son días: así "abierto a diario" o
  // "atención a domicilio" no se cuelan como rango.
  // La barra ("lun/sab") va como conector porque en las fichas de directorios es
  // tan común como el guion; no se convierte a "-" en normalizar() para no tocar
  // cosas como "24/7". Como se exige que las DOS palabras sean días, ninguna
  // frase suelta puede colarse por acá.
  var re = /([a-z]+)\s*(?:-|\/|\ba\b|\bal\b|\bhasta\b)\s*([a-z]+)/g;
  var m;
  while ((m = re.exec(t)) !== null) {
    var desde = PALABRAS_DIA[m[1]];
    var hasta = PALABRAS_DIA[m[2]];
    if (desde === undefined || hasta === undefined) continue;
    var dias = [];
    for (var i = 0, d = desde; i < 7; i++) {
      dias.push(d);
      if (d === hasta) break;
      d = (d + 1) % 7;
    }
    return dias;
  }

  // Días sueltos o lista: "sáb", "dom cerrado", "lun, mié y vie".
  var sueltos = [];
  var palabras = t.match(/[a-z]+/g) || [];
  for (var j = 0; j < palabras.length; j++) {
    var n = PALABRAS_DIA[palabras[j]];
    if (n !== undefined && sueltos.indexOf(n) === -1) sueltos.push(n);
  }
  return sueltos.length ? sueltos : null; // sin días escritos: se asume que abre hoy
}

/** Todas las horas de un texto, en orden: {h, m, suf}. */
function leerHoras(texto) {
  var re = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/g;
  var lista = [];
  var m;
  while ((m = re.exec(texto)) !== null) {
    lista.push({ h: m[1], m: m[2], suf: m[3] || null });
  }
  return lista;
}

/**
 * Une dos horas en un rango [abre, cierra] en minutos.
 * "12:00–4:30 pm": la apertura viene sin am/pm y hereda el sufijo del cierre.
 * Si al heredarlo el rango queda al revés ("10:00 – 5:00 pm"), se deja la
 * lectura de 24 h, que es la única con sentido.
 */
function armarRango(a, b) {
  var ini = aMinutos(a.h, a.m, a.suf);
  var fin = aMinutos(b.h, b.m, b.suf);
  if (ini === null || fin === null) return null;
  if (!a.suf && b.suf) {
    var heredado = aMinutos(a.h, a.m, b.suf);
    if (heredado !== null && heredado < fin) ini = heredado;
  }
  return [ini, fin];
}

/**
 * Empareja las horas de a dos: "12:00–4:30 pm y 6:00–11:00 pm" son dos rangos.
 * Si queda una hora suelta ("desde las 12:00 pm") no hay forma honesta de saber
 * cuándo cierra: se devuelve null y el sello no se pinta.
 */
function armarRangos(horas) {
  if (!horas.length || horas.length % 2 !== 0) return null;
  var rangos = [];
  for (var i = 0; i < horas.length; i += 2) {
    var r = armarRango(horas[i], horas[i + 1]);
    if (!r) return null;
    rangos.push(r);
  }
  return rangos;
}

/** El paréntesis "(refrigerio 1:00 a 2:00 pm)" como rango, si es que lo es. */
function leerReceso(texto) {
  var par = texto.match(/\(([^)]*)\)/);
  if (!par || !/refrigerio|receso|almuerzo|descanso|break/.test(par[1])) return null;
  var rangos = armarRangos(leerHoras(par[1]));
  return rangos && rangos.length === 1 ? rangos[0] : null;
}

/** Parte "8:00 - 18:00" con receso 13:00-14:00 en "8-13" y "14-18". */
function partirPorReceso(rangos, receso) {
  var salida = [];
  for (var i = 0; i < rangos.length; i++) {
    var r = rangos[i];
    if (receso[0] < receso[1] && receso[0] > r[0] && receso[1] < r[1]) {
      salida.push([r[0], receso[0]]);
      salida.push([receso[1], r[1]]);
    } else {
      salida.push(r); // el receso no cae dentro: mejor dejar el tramo entero
    }
  }
  return salida;
}

/**
 * Un tramo ("Sáb 8:00 am - 1:00 pm") -> {dias, rangos}. rangos vacío = cerrado
 * ese día. null = no se entendió.
 */
function leerTramo(tramo) {
  var t = sinTildes(normalizar(tramo));
  var receso = leerReceso(t);
  t = t.replace(/\([^)]*\)/g, " "); // el paréntesis ya se usó; fuera del resto
  var cerrado = /cerrad/.test(t);

  // Los días se buscan en TODO el tramo, no solo antes de la primera cifra: hay
  // fichas que los escriben al final ("De 8:00 am a 5:00 pm, lunes a sábado") y
  // con la búsqueda por prefijo ese tramo se quedaba sin días, lo que equivale a
  // "abre los siete" — el sello decía "Abierto ahora" un domingo con el negocio
  // cerrado. Mirar el tramo entero es seguro porque los días se comparan como
  // palabra completa: "domicilio" o "diario" no son días.
  var corte = t.search(/\d/);
  var dias = diasQueAbre(t);

  var rangos = corte === -1 ? null : armarRangos(leerHoras(t.slice(corte)));
  if (!rangos) return cerrado ? { dias: dias, rangos: [] } : null;
  return { dias: dias, rangos: receso ? partirPorReceso(rangos, receso) : rangos };
}

/** ¿La hora de ahora cae dentro de este rango, en un día que abre? */
function dentroDelRango(rango, dias, hoy, ayer, minutosAhora) {
  var abre = rango[0];
  var cierra = rango[1];
  if (cierra === 0) cierra = 24 * 60; // "12:00 am" de cierre es medianoche
  // Horario que cruza la medianoche (abre 8pm, cierra 2am): antes de la hora de
  // cierre seguimos dentro del turno que empezó AYER; después, solo cuenta si
  // hoy abre y ya pasó la hora de apertura.
  if (cierra <= abre) {
    if (minutosAhora < cierra) return !dias || dias.indexOf(ayer) !== -1;
    return (!dias || dias.indexOf(hoy) !== -1) && minutosAhora >= abre;
  }
  return (!dias || dias.indexOf(hoy) !== -1) && minutosAhora >= abre && minutosAhora < cierra;
}

function estadoHorario(textoOriginal, ahora) {
  var texto = normalizar(textoOriginal);
  var tramos = texto.split(/\s*[·•|;]\s*/);
  var hoy = ahora.getDay();
  var ayer = (hoy + 6) % 7;
  var minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
  var leidos = 0;
  var dudoso = false;
  var abierto = false;

  for (var i = 0; i < tramos.length; i++) {
    if (!/[a-z0-9]/.test(sinTildes(tramos[i]))) continue; // separador suelto
    var info = leerTramo(tramos[i]);
    if (!info) {
      dudoso = true; // un tramo ilegible puede ser justo el de hoy
      continue;
    }
    leidos++;
    for (var j = 0; j < info.rangos.length; j++) {
      if (dentroDelRango(info.rangos[j], info.dias, hoy, ayer, minutosAhora)) {
        abierto = true; // se anota y se sigue: falta ver si algún tramo no se entendió
        break;
      }
    }
  }

  // El sello solo se pinta cuando TODO el horario se entendió, y esto vale en
  // los DOS sentidos. Antes el "abierto" salía desde dentro del bucle, así que un
  // tramo ilegible ("Lun-Vie 9:00-18:00 · feriados consultar") tapaba el
  // "Cerrado" pero no el "Abierto": justo al revés de lo que conviene, porque el
  // cliente que llega a puerta cerrada por creerle a la web no vuelve.
  if (!leidos || dudoso) return null;
  return { abierto: abierto };
}

document.addEventListener("DOMContentLoaded", () => {
  // --- Modo claro / oscuro ---
  // El tema ya se aplicó en el <head> para que no haya fogonazo; aquí solo va
  // el botón, que además recuerda la elección para la próxima visita.
  const btnTema = document.getElementById("tema-toggle");
  if (btnTema) {
    const luna = btnTema.querySelector('[data-icono="luna"]');
    const sol = btnTema.querySelector('[data-icono="sol"]');
    const esOscuro = () => document.documentElement.getAttribute("data-tema") === "oscuro";
    const pintarIcono = () => {
      // Se muestra el icono de lo que se va a activar al tocarlo, no el del
      // estado actual: en modo oscuro se ve el sol, que es lo que ofrece.
      if (luna) luna.classList.toggle("hidden", esOscuro());
      if (sol) sol.classList.toggle("hidden", !esOscuro());
    };
    pintarIcono();
    btnTema.addEventListener("click", () => {
      const oscuro = esOscuro();
      if (oscuro) document.documentElement.removeAttribute("data-tema");
      else document.documentElement.setAttribute("data-tema", "oscuro");
      try {
        localStorage.setItem("tema", oscuro ? "claro" : "oscuro");
      } catch (e) {}
      pintarIcono();
    });
  }

  // --- Sello de "abierto ahora" ---
  document.querySelectorAll("[data-estado-horario]").forEach((nodo) => {
    const estado = estadoHorario(nodo.getAttribute("data-estado-horario"), new Date());
    if (!estado) return;
    nodo.className = "ml-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-sm font-semibold align-middle";
    nodo.innerHTML =
      '<span class="punto-abierto inline-block h-2 w-2 rounded-full" style="background:' +
      (estado.abierto ? "#22c55e" : "#f87171") +
      '"></span>' +
      (estado.abierto ? "Abierto ahora" : "Cerrado");
  });

  // --- Menú móvil ---
  // El botón nace con aria-expanded="false" (header.ejs). Si no se actualiza al
  // abrir, el lector de pantalla anuncia "contraído" con el menú desplegado y
  // el usuario ciego no sabe si su toque hizo algo. El aria-label solo se toca
  // si el botón ya trae uno (es un botón de solo icono).
  const toggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (toggle && mobileMenu) {
    const sincronizar = () => {
      const abierto = !mobileMenu.classList.contains("hidden");
      toggle.setAttribute("aria-expanded", abierto ? "true" : "false");
      if (toggle.hasAttribute("aria-label")) {
        toggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
      }
    };
    toggle.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
      sincronizar();
    });
    mobileMenu.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => {
        mobileMenu.classList.add("hidden");
        sincronizar();
      })
    );
    sincronizar(); // por si el HTML llega con el menú ya abierto
  }

  // --- Animación de aparición al hacer scroll ---
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      // 0.05: con 0.15 las secciones aparecían "tarde" al bajar rápido.
      { threshold: 0.05 }
    );
    revealElements.forEach((el) => observer.observe(el));
    // Red de seguridad: pase lo que pase, nada se queda invisible.
    setTimeout(() => revealElements.forEach((el) => el.classList.add("visible")), 1200);
  } else {
    revealElements.forEach((el) => el.classList.add("visible"));
  }

  // --- Fotos de relevo del hero, diferidas (30-oct-2026, M03) ---
  // Las dos capas que se turnan sobre la foto principal llegan sin `src`
  // (hero.ejs, solo demos): la primera recién se ve a los 8 s, así que se piden
  // 1.5 s después del `load` y ya no le quitan datos a la foto principal. Con
  // ahorro de datos, 2G/3G o "reducir movimiento" (ahí ni se muestran) no se piden.
  window.addEventListener("load", () => setTimeout(() => {
    const c = navigator.connection || {};
    if (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || "") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll("img.hero-capa[data-src]").forEach((im) => {
      if (im.dataset.srcset) im.srcset = im.dataset.srcset;
      im.src = im.dataset.src;
    });
  }, 1500));
});

/* ---------------------------------------------------------------------------
   CARTA EN ACORDEÓN: abrir la categoría a la que apunta el ancla (2026-09-01)
   Los chips del índice enlazan a un <details> cerrado. El navegador salta al
   sitio, pero la pestaña sigue cerrada y el visitante ve solo el título: cree
   que el chip no hizo nada. Aquí se abre y se vuelve a alinear (el salto pasó
   antes de que existiera el contenido). Cubre también llegar con el ancla en
   la URL, como un QR o un link compartido a #carta-postres.
   Los ids son slugs ASCII, así que el hash se lee tal cual, sin decodificar.
--------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  if (!document.querySelector(".categoria")) return; // demos sin la feature: no corre
  const abrirCategoria = () => {
    const cat = document.getElementById(location.hash.slice(1));
    if (!cat || !cat.classList.contains("categoria") || cat.open) return;
    cat.open = true;
    cat.scrollIntoView({ block: "start" });
  };
  window.addEventListener("hashchange", abrirCategoria);
  abrirCategoria();
});

(function () {
var d = document, raiz = d.documentElement;
if (!raiz || !raiz.classList || !raiz.classList.contains("k-anim")) return;
var DURA = 850, DURA_HIJO = 700, PASO = 80, PASO_HIJO = 70;
var WSP = 'a[href^="https://wa.me/"]';
function iniciar() {
var todos = [].slice.call(d.querySelectorAll(".reveal"));
var numeros = [];
todos.forEach(function (el) {
if (!(el.classList.contains("grid") || el.tagName === "UL" || el.tagName === "OL")) return;
var hijos = [].filter.call(el.children, function (h) { return !h.classList.contains("reveal"); });
if (hijos.length < 2) return;
hijos.forEach(function (h, i) { h.classList.add("k-hijo"); h.style.setProperty("--k-i", String(Math.min(i, 8))); });
el.kHijos = Math.min(hijos.length, 9);
});
function preparar(nodo, desde) {
if (!nodo) return;
var tw = d.createTreeWalker(nodo, 4, null), t;
while ((t = tw.nextNode())) {
var m = /(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)/.exec(t.nodeValue);
if (!m) continue;
var crudo = m[1], miles = crudo.indexOf(",") >= 0;
var dec = !miles && crudo.indexOf(".") >= 0 ? crudo.split(".")[1].length : 0;
var valor = parseFloat(crudo.replace(/,/g, ""));
if (!(valor > 0) || dec > 2) return;
var antes = t.nodeValue.slice(0, m.index), despues = t.nodeValue.slice(m.index + crudo.length);
var s = d.createElement("span");
s.className = "k-num";
s.textContent = crudo;
var padre = t.parentNode;
if (antes) padre.insertBefore(d.createTextNode(antes), t);
padre.insertBefore(s, t);
if (despues) padre.insertBefore(d.createTextNode(despues), t);
padre.removeChild(t);
numeros.push({ el: s, valor: valor, dec: dec, miles: miles, crudo: crudo, desde: Math.min(desde || 0, valor) });
return;
}
}
function formato(v, n) {
var s = n.dec ? v.toFixed(n.dec) : String(Math.round(v));
return n.miles ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : s;
}
function contar(n, retraso) {
if (n.va) return;
n.va = true;
var el = n.el;
el.style.minWidth = Math.ceil(el.getBoundingClientRect().width) + "px";
el.textContent = formato(n.desde, n);
setTimeout(function () {
var t0 = null, dura = n.valor >= 100 ? 1500 : 1200;
function paso(t) {
if (t0 === null) t0 = t;
var p = Math.min(1, (t - t0) / dura);
var e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
el.textContent = p === 1 ? n.crudo : formato(n.desde + (n.valor - n.desde) * e, n);
if (p < 1) requestAnimationFrame(paso);
else el.style.minWidth = "";
}
requestAnimationFrame(paso);
}, retraso || 0);
}
var insignia = d.querySelector("#hero .max-w-3xl > p:first-child");
if (insignia && /Google/.test(insignia.textContent)) {
[].forEach.call(insignia.children, function (s) {
if (s.getAttribute("aria-hidden") === "true") return;
preparar(s, /^\s*\d\.\d\s*$/.test(s.textContent) ? 4 : 0);
});
}
[].forEach.call(d.querySelectorAll("#hero dl dd:not([aria-hidden]), #cifras dd"), function (dd) { preparar(dd, 0); });
var resumen = d.querySelector("#testimonios p.reveal");
if (resumen && /Google/.test(resumen.textContent)) {
[].forEach.call(resumen.children, function (s) {
if (s.getAttribute("aria-hidden") === "true") return;
preparar(s, /^\s*\d\.\d\s*$/.test(s.textContent) ? 4 : 0);
});
}
var heroe = d.getElementById("hero");
numeros.forEach(function (n) {
if (!heroe || !heroe.contains(n.el)) return;
var caja = n.el;
while (caja.parentElement && caja.parentElement !== heroe && !caja.parentElement.classList.contains("max-w-3xl")) caja = caja.parentElement;
if (parseFloat(getComputedStyle(caja).opacity) > 0.35) { n.va = true; return; }
contar(n, 120);
});
function mostrar(el, retraso) {
if (el.classList.contains("k-in")) return;
if (retraso) {
el.style.transitionDelay = retraso + "ms";
el.style.setProperty("--k-d", retraso + "ms");
}
el.classList.add("k-in", "visible");
var n = el.kHijos || 0;
var fin = retraso + DURA + 120 + (n ? 140 + (n - 1) * PASO_HIJO + DURA_HIJO : 0) + (el.classList.contains("overflow-hidden") ? 700 : 0);
setTimeout(function () {
el.classList.add("k-hecho");
el.style.transitionDelay = "";
el.style.removeProperty("--k-d");
}, fin);
numeros.forEach(function (x) { if (!x.va && el.contains(x.el)) contar(x, retraso + 200); });
}
function escalonar(lista) {
lista.sort(function (a, b) {
var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
return Math.round(ra.top - rb.top) || (ra.left - rb.left);
});
lista.forEach(function (el, i) { mostrar(el, Math.min(i, 6) * PASO); });
}
var io = new IntersectionObserver(function (entradas) {
var nuevas = [];
entradas.forEach(function (en) {
if (!en.isIntersecting) return;
io.unobserve(en.target);
nuevas.push(en.target);
});
if (nuevas.length) escalonar(nuevas);
}, { rootMargin: "0px 0px -7% 0px" });
todos.forEach(function (el) { io.observe(el); });
var alFondo = false, mirando = false;
function revisarFondo() {
mirando = false;
if (alFondo || window.innerHeight + window.pageYOffset < raiz.scrollHeight - 4) return;
alFondo = true;
escalonar(todos.filter(function (el) { return !el.classList.contains("k-in"); }));
}
addEventListener("scroll", function () {
if (!mirando && !alFondo) { mirando = true; requestAnimationFrame(revisarFondo); }
}, { passive: true });
setTimeout(revisarFondo, 900);
var contacto = d.getElementById("contacto");
if (contacto) {
var ioC = new IntersectionObserver(function (en) {
if (!en[0].isIntersecting) return;
ioC.disconnect();
[].forEach.call(d.querySelectorAll(".barra-movil " + WSP + ', body > a[aria-label="Escribir por WhatsApp"]'), function (a) {
a.classList.add("k-guino");
setTimeout(function () { a.classList.remove("k-guino"); }, 1600);
});
}, { threshold: 0.25 });
ioC.observe(contacto);
}
d.addEventListener("touchstart", function () {}, { passive: true });
}
function arrancar() {
if (!raiz.classList.contains("k-anim")) return;
window.kAnimListo = true;
try { iniciar(); } catch (e) { raiz.classList.remove("k-anim"); }
}
if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", arrancar);
else arrancar();
})();
/* EDIFICIO INTERACTIVO (2-dic-2026, lib/edificio.js). Va al final del main.js SOLO de la demo que trae `edificio`.
   Sin librerías. Lee #ed-datos (JSON), engancha los polígonos de la fachada, la lista por piso, los filtros y la ventana
   con el plano (<template id="ed-plano-X">), la maqueta 3D (CSS 3D desde los ambientes) y «Separar por WhatsApp». */
(function () {
  "use strict";
  var sec = document.getElementById("edificio");
  var fuente = document.getElementById("ed-datos");
  if (!sec || !fuente || sec.getAttribute("data-ed-listo")) return;
  sec.setAttribute("data-ed-listo", "1");
  // Abrir y cerrar la ventana toca el historial (Atrás la cierra): sin esto el navegador restauraba el scroll a destiempo.
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}
  var D;
  try { D = JSON.parse(fuente.textContent); } catch (e) { return; }

  var $ = function (s, r) { return (r || sec).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || sec).querySelectorAll(s)); };
  var porN = {};
  D.unidades.forEach(function (u) { porN[u.n] = u; });
  var EST = { disponible: "Disponible", separado: "Separado", vendido: "Vendido" };
  var miles = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
  var plata = function (n) { return D.moneda + " " + miles(n); };
  var m2t = function (n) { var r = Math.round(n * 10) / 10; return (r % 1 === 0 ? String(r) : r.toFixed(1)); };
  var dormT = function (d) { return d === 0 ? "Monoambiente" : d === 1 ? "1 dormitorio" : d + " dormitorios"; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var chip = function (e) { return '<span class="ed-chip-est ed-' + e + '">' + EST[e] + "</span>"; };
  var ICO_WA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.5 0-.1-.6-1.6-.9-2.1-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8z"/></svg>';

  function mensaje(u) {
    var t = D.tipologias[u.t] || {};
    var p = u.e === "disponible" ? D.mensajes.separar : u.e === "separado" ? D.mensajes.separado : D.mensajes.vendido;
    return D.saludo + p.replace(/\{numero\}/g, u.n).replace(/\{dorm\}/g, dormT(u.d).toLowerCase()).replace(/\{m2\}/g, m2t(u.m2)).replace(/\{precio\}/g, plata(u.pr)).replace(/\{tipo\}/g, t.nombre || "");
  }
  function enlaceWa(u) { return D.wsp ? "https://wa.me/" + D.wsp + "?text=" + encodeURIComponent(mensaje(u)) : ""; }

  // ---------- Fachada: polígonos, tarjeta flotante y ficha ----------
  var lienzo = $(".ed-lienzo");
  var tip = $("[data-ed-tip]");
  var ficha = $("[data-ed-ficha]");
  var polis = $$(".ed-u");
  var minis = $$(".ed-mini");
  var activo = null, fijo = null, ultimoTipo = "mouse";
  polis.forEach(function (p) { p.setAttribute("tabindex", "0"); });

  function poligonoDe(n) { for (var i = 0; i < polis.length; i++) if (polis[i].getAttribute("data-n") === n) return polis[i]; return null; }
  function marcar(n) {
    var u = porN[n];
    polis.forEach(function (p) {
      var pu = porN[p.getAttribute("data-n")];
      p.classList.toggle("ed-activo", !!u && pu.n === u.n);
      p.classList.toggle("ed-piso-luz", !!u && pu.p === u.p && pu.n !== u.n);
    });
    minis.forEach(function (m) { m.classList.toggle("ed-activo", !!u && m.getAttribute("data-n") === n); });
  }

  // En el celular (o con el dedo) la tarjeta es una barra de una línea al pie de la fachada, sobre el lobby: no tapa
  // ningún piso y cada toque en otro departamento la cambia (revisión del 2-dic: la tarjeta grande tapaba 5 de 10 pisos).
  function compacto() { return (lienzo && lienzo.clientWidth < 560) || ultimoTipo === "touch" || ultimoTipo === "pen"; }
  function htmlBarra(u) {
    return '<span class="ed-barra-txt"><span><i class="ed-punto ed-' + u.e + '" aria-hidden="true"></i> <b>Dpto. ' + esc(u.n) + "</b> · " +
      (u.e === "vendido" ? "Vendido" : u.e === "separado" ? "Separado" : "<b>" + plata(u.pr) + "</b>") + "</span><span>" +
      (u.d === 0 ? "Monoambiente" : u.d + "\u00a0dorm.") + " · " + m2t(u.m2) + "\u00a0m² · Piso\u00a0" + u.p +
      '</span></span><button type="button" class="ed-barra-btn" data-ed-abrir="' + esc(u.n) + '">Ver plano →</button>';
  }
  function htmlTip(u, conBoton) {
    var t = D.tipologias[u.t] || {};
    return (conBoton ? '<button type="button" class="ed-tip-x" data-ed-tipx aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' : "") +
      '<div class="ed-tip-cab"><span class="ed-tip-n">Dpto. ' + esc(u.n) + "</span>" + chip(u.e) + "</div>" +
      '<div class="ed-tip-l">Piso ' + u.p + " · " + dormT(u.d) + (u.b ? " · " + u.b + (u.b === 1 ? " baño" : " baños") : "") + "</div>" +
      '<div class="ed-tip-l">' + m2t(u.m2) + " m² techados" + (u.mb ? " + " + m2t(u.mb) + " m² de balcón" : "") + (u.v ? " · " + esc(u.v) : "") + "</div>" +
      (u.e === "vendido" ? '<div class="ed-tip-p">Vendido<small>' + esc(t.nombre || "") + "</small></div>"
        : '<div class="ed-tip-p">' + plata(u.pr) + "<small>" + plata(u.pr / u.m2) + " por m²</small></div>") +
      (conBoton ? '<button type="button" class="ed-tip-btn" data-ed-abrir="' + esc(u.n) + '">Ver plano' + (u.e === "disponible" ? " y separar" : "") + " →</button>"
        : '<div class="ed-tip-ac">Clic para ver el plano' + (u.e === "disponible" ? " y separarlo" : "") + "</div>");
  }

  function ubicarTip(u) {
    var p = poligonoDe(u.n);
    if (!p || !lienzo) return;
    var cl = lienzo.getBoundingClientRect();
    var bb = p.getBoundingClientRect();
    tip.style.left = "0px"; tip.style.top = "0px";
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var margen = 8;
    var x, y;
    if (cl.width < 420) { // celular: centrada a lo ancho, arriba o abajo del departamento
      x = (cl.width - tw) / 2;
      y = bb.top - cl.top - th - 10;
      if (y < margen) y = bb.bottom - cl.top + 10;
    } else {
      var derecha = bb.right - cl.left + 12, izquierda = bb.left - cl.left - tw - 12;
      y = bb.top - cl.top + bb.height / 2 - th / 2;
      if (derecha + tw <= cl.width - margen) x = derecha;
      else if (izquierda >= margen) x = izquierda;
      else { // sin lugar al costado: centrada sobre el departamento, encima o debajo (nunca tapándolo)
        x = Math.max(margen, Math.min(cl.width - tw - margen, bb.left - cl.left + (bb.width - tw) / 2));
        y = bb.top - cl.top - th - 10;
        if (y < margen) y = bb.bottom - cl.top + 10;
      }
    }
    y = Math.max(margen, Math.min(cl.height - th - margen, y));
    tip.style.left = Math.round(x) + "px";
    tip.style.top = Math.round(y) + "px";
  }

  function mostrar(n, conBoton) {
    var u = porN[n];
    if (!u) return;
    activo = n;
    marcar(n);
    var barra = conBoton && compacto();
    tip.innerHTML = barra ? htmlBarra(u) : htmlTip(u, conBoton);
    tip.classList.toggle("ed-fijo", !!conBoton);
    tip.classList.toggle("ed-compacta", !!barra);
    tip.hidden = false;
    if (barra) { tip.style.left = ""; tip.style.top = ""; } else ubicarTip(u);
    pintarFicha(u);
  }
  function ocultar() {
    if (fijo) return;
    activo = null;
    tip.hidden = true;
    marcar(null);
  }
  function soltar() { fijo = null; ocultar(); }

  function pintarFicha(u) {
    if (!ficha) return;
    var t = D.tipologias[u.t] || {};
    var wa = enlaceWa(u);
    ficha.innerHTML =
      '<div class="ed-f-cab"><span class="ed-f-n">Departamento ' + esc(u.n) + "</span>" + chip(u.e) + "</div>" +
      '<div class="ed-f-l">Piso ' + u.p + " · " + esc(t.nombre || "") + "</div>" +
      '<div class="ed-f-l">' + dormT(u.d) + (u.b ? " · " + u.b + (u.b === 1 ? " baño" : " baños") : "") + " · " + m2t(u.m2) + " m²" + (u.mb ? " + " + m2t(u.mb) + " m² de balcón" : "") + "</div>" +
      (u.e === "vendido" ? '<div class="ed-f-p">Vendido</div>' : '<div class="ed-f-p">' + plata(u.pr) + "<small>" + plata(u.pr / u.m2) + " / m²</small></div>") +
      '<div class="ed-f-bt"><button type="button" class="ed-btn ed-btn-' + (u.e === "disponible" ? "2" : "1") + '" data-ed-abrir="' + esc(u.n) + '">Ver plano y 3D</button>' +
      (wa && u.e === "disponible" ? '<a class="ed-btn ed-btn-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">' + ICO_WA + "Separar por WhatsApp</a>" : "") + "</div>";
  }

  polis.forEach(function (p) {
    var n = p.getAttribute("data-n");
    p.addEventListener("pointerdown", function (e) { ultimoTipo = e.pointerType || "mouse"; });
    p.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !fijo) mostrar(n, false); });
    p.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !fijo) ocultar(); });
    p.addEventListener("click", function (e) {
      e.preventDefault();
      if (ultimoTipo === "mouse") { fijo = null; abrir(n); return; }
      if (fijo === n) { abrir(n); return; } // segundo toque en el mismo: abre
      fijo = n;
      mostrar(n, true); // cada toque en otro departamento cambia la selección
    });
    p.addEventListener("focus", function () { if (!fijo && ultimoTipo === "mouse") mostrar(n, false); });
    p.addEventListener("blur", function () { if (!fijo) ocultar(); });
    p.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(n); }
    });
  });
  tip.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ed-abrir]");
    if (b) { abrir(b.getAttribute("data-ed-abrir")); return; }
    if (e.target.closest("[data-ed-tipx]")) soltar();
  });
  document.addEventListener("pointerdown", function (e) {
    if (fijo && !e.target.closest(".ed-tip") && !e.target.closest(".ed-u")) soltar();
  });
  window.addEventListener("resize", function () { if (activo && !tip.hidden && !tip.classList.contains("ed-compacta")) ubicarTip(porN[activo]); });
  document.addEventListener("keydown", function (e) { if (e.key === "Tab") ultimoTipo = "mouse"; });
  sec.addEventListener("click", function (e) {
    var b = e.target.closest(".ed-ficha [data-ed-abrir]");
    if (b) abrir(b.getAttribute("data-ed-abrir"));
  });

  // Lista por piso: con JS abre la ventana (sin JS, el enlace va directo al WhatsApp).
  minis.forEach(function (m) {
    var n = m.getAttribute("data-n");
    m.addEventListener("click", function (e) { e.preventDefault(); abrir(n); });
    m.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !fijo) { marcar(n); pintarFicha(porN[n]); } });
    m.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !fijo) marcar(activo); });
  });

  // ---------- Filtros ----------
  var filtros = $("[data-ed-filtros]");
  var dormSel = "", soloLibres = false;
  if (filtros) filtros.hidden = false;
  function aplicar() {
    var cuenta = { disponible: 0, separado: 0, vendido: 0 };
    D.unidades.forEach(function (u) {
      var entra = (dormSel === "" || String(u.d) === dormSel) && (!soloLibres || u.e === "disponible");
      if (entra) cuenta[u.e]++;
      var p = poligonoDe(u.n);
      if (p) p.classList.toggle("ed-fuera", !entra);
    });
    minis.forEach(function (m) {
      var u = porN[m.getAttribute("data-n")];
      m.classList.toggle("ed-fuera", !((dormSel === "" || String(u.d) === dormSel) && (!soloLibres || u.e === "disponible")));
    });
    $$("[data-ed-cuenta]").forEach(function (b) { b.textContent = cuenta[b.getAttribute("data-ed-cuenta")]; });
  }
  $$(".ed-chip").forEach(function (c) {
    c.addEventListener("click", function () {
      dormSel = c.getAttribute("data-dorm");
      $$(".ed-chip").forEach(function (o) { o.setAttribute("aria-pressed", String(o === c)); });
      aplicar();
    });
  });
  var solo = $("[data-ed-solo]");
  if (solo) solo.addEventListener("change", function () { soloLibres = solo.checked; aplicar(); });

  // ---------- Ventana del departamento ----------
  var modal = $("[data-ed-modal]");
  var vistaPlano = $('[data-ed-vista="plano"]');
  var vistaFotos = $('[data-ed-vista="fotos"]');
  var escena = $("[data-ed-escena]");
  var pestFotos = $('[data-ed-pest="fotos"]');
  var actual = null, maquetaDe = null, giro = null;
  if (modal && modal.parentNode !== document.body) document.body.appendChild(modal); // fuera de la sección: nada lo recorta

  function pestana(cual) {
    $$("[data-ed-pest]", modal).forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-ed-pest") === cual)); });
    $$("[data-ed-vista]", modal).forEach(function (v) { v.hidden = v.getAttribute("data-ed-vista") !== cual; });
    if (cual === "3d" && actual) armarMaqueta(D.tipologias[actual.t]);
    if (cual !== "3d" && giro) giro.parar();
  }
  $$("[data-ed-pest]", modal).forEach(function (b) { b.addEventListener("click", function () { pestana(b.getAttribute("data-ed-pest")); }); });

  function abrir(n) {
    var u = porN[n];
    if (!u || !modal) return;
    fijo = null; ocultar();
    actual = u;
    var t = D.tipologias[u.t] || {};
    $("[data-ed-m-sup]", modal).textContent = "Piso " + u.p + " · " + (t.nombre || "") + (u.v ? " · Vista " + u.v.toLowerCase() : "");
    $("[data-ed-m-tit]", modal).innerHTML = "Departamento " + esc(u.n) + " " + chip(u.e);
    $("[data-ed-pcab]", modal).textContent = u.e === "vendido" ? "" : plata(u.pr) + " · " + m2t(u.m2) + " m²";
    var tpl = document.getElementById("ed-plano-" + u.t);
    vistaPlano.innerHTML = tpl ? tpl.innerHTML : '<p style="padding:1rem">Plano a pedido.</p>';
    var imgs = t.imgs || [];
    pestFotos.hidden = !imgs.length;
    vistaFotos.innerHTML = imgs.map(function (im) { return '<figure><img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="lazy" decoding="async">' + (im.pie ? "<figcaption>" + esc(im.pie) + "</figcaption>" : "") + "</figure>"; }).join("");
    var filas = [
      ["Área techada", m2t(u.m2) + " m²"],
      u.mb ? ["Balcón", m2t(u.mb) + " m²"] : null,
      ["Dormitorios", u.d === 0 ? "Monoambiente" : String(u.d)],
      ["Baños", String(u.b || "—")],
      u.v ? ["Vista", u.v] : null,
      u.e !== "vendido" ? ["Precio por m²", plata(u.pr / u.m2)] : ["Piso", String(u.p)],
    ].filter(Boolean);
    $("[data-ed-datos]", modal).innerHTML = filas.map(function (f) { return "<div><dt>" + f[0] + "</dt><dd>" + esc(f[1]) + "</dd></div>"; }).join("");
    $("[data-ed-precio]", modal).innerHTML = u.e === "vendido" ? "Vendido<small>Le mostramos uno parecido que siga libre.</small>" : plata(u.pr) + "<small>" + (u.e === "separado" ? "Separado por otro comprador: puede quedar libre." : "Precio de preventa") + "</small>";
    var nota = [];
    if (u.e === "disponible" && D.separacion) nota.push("Se separa con " + D.separacion + (D.notaSeparacion ? ". " + D.notaSeparacion : "."));
    if (u.e !== "vendido" && D.cuotaInicial) nota.push("Cuota inicial del " + D.cuotaInicial + " %: " + plata(u.pr * D.cuotaInicial / 100) + ".");
    $("[data-ed-nota]", modal).textContent = nota.join(" ");
    var bt = $("[data-ed-separar]", modal);
    var wa = enlaceWa(u);
    bt.hidden = !wa;
    bt.href = wa || "#";
    bt.className = "ed-separar" + (u.e === "disponible" ? "" : " ed-sec");
    bt.innerHTML = ICO_WA + (u.e === "disponible" ? "Separar por WhatsApp" : u.e === "separado" ? "Avisarme si se libera" : "Pedir uno parecido");
    var demo = $("[data-ed-demo]", modal);
    demo.hidden = !D.avisoDemo;
    demo.textContent = D.avisoDemo || "";
    var par = $("[data-ed-parecidos]", modal);
    var hayParecidos = D.unidades.some(function (o) { return o.e === "disponible" && o.d === u.d && o.n !== u.n; });
    par.hidden = u.e === "disponible" || !hayParecidos;
    maquetaDe = null;
    pestana("plano");
    document.documentElement.classList.add("ed-bloqueo");
    if (typeof modal.showModal === "function") { if (!modal.open) modal.showModal(); } else modal.setAttribute("open", "");
    $(".ed-m-caja", modal).scrollTop = 0;
    try {
      if (history.state && history.state.edDpto) history.replaceState({ edDpto: u.n }, "", "#dpto-" + u.n);
      else history.pushState({ edDpto: u.n }, "", "#dpto-" + u.n);
    } catch (e) {}
  }
  function cerrar() {
    if (giro) giro.parar();
    if (modal.open && typeof modal.close === "function") modal.close(); else modal.removeAttribute("open");
  }
  if (modal) {
    modal.addEventListener("close", function () {
      document.documentElement.classList.remove("ed-bloqueo");
      if (giro) giro.parar();
      // Cerrada con la X, Escape o clic fuera: se saca la entrada «#dpto-N» del historial (Atrás ya no la vuelve a abrir).
      try { if (history.state && history.state.edDpto) history.back(); } catch (e) {}
      var p = actual && poligonoDe(actual.n);
      if (p && ultimoTipo === "mouse") try { p.focus({ preventScroll: true }); } catch (e) {}
    });
    // Atrás (botón del celular o del navegador) con la ventana abierta: la cierra.
    window.addEventListener("popstate", function () { if (modal.open && !(history.state && history.state.edDpto)) modal.close(); });
    modal.addEventListener("click", function (e) { if (e.target === modal) cerrar(); });
    $("[data-ed-cerrar]", modal).addEventListener("click", cerrar);
    $("[data-ed-parecidos]", modal).addEventListener("click", function () {
      var d = String(actual.d);
      cerrar();
      dormSel = d; soloLibres = true;
      if (solo) solo.checked = true;
      $$(".ed-chip").forEach(function (o) { o.setAttribute("aria-pressed", String(o.getAttribute("data-dorm") === d)); });
      aplicar();
      var lienzoTop = lienzo.getBoundingClientRect().top + window.pageYOffset - 90;
      window.scrollTo({ top: lienzoTop, behavior: "smooth" });
    });
  }

  // ---------- Maqueta 3D (CSS 3D desde los ambientes del plano) ----------
  var reducir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function abiertoPorVecino(a, lado, todos) {
    var op = { n: "s", s: "n", e: "o", o: "e" }[lado];
    var L = lados(a)[lado];
    return todos.some(function (b) {
      if (b === a || b[6].indexOf(op) < 0) return false;
      var M = lados(b)[op];
      if (Math.abs(L[0] - L[2]) < 1e-6) return Math.abs(L[0] - M[0]) < 0.02 && Math.min(L[3], M[3]) - Math.max(L[1], M[1]) > 0.05;
      return Math.abs(L[1] - M[1]) < 0.02 && Math.min(L[2], M[2]) - Math.max(L[0], M[0]) > 0.05;
    });
  }
  function tramos(c, hu) { // muro [x1,y1,x2,y2] menos las puertas de su línea (gemela de restarHuecos en lib/edificio.js)
    var horiz = Math.abs(c[1] - c[3]) < 1e-6, k = horiz ? c[1] : c[0];
    var ts = [[horiz ? c[0] : c[1], horiz ? c[2] : c[3]]];
    hu.forEach(function (h) {
      if (h[0] !== (horiz ? "h" : "v") || Math.abs(h[1] - k) > 0.03) return;
      var nuevo = [];
      ts.forEach(function (t) {
        if (h[3] <= t[0] || h[2] >= t[1]) nuevo.push(t);
        else { if (h[2] - t[0] > 0.02) nuevo.push([t[0], h[2]]); if (t[1] - h[3] > 0.02) nuevo.push([h[3], t[1]]); }
      });
      ts = nuevo;
    });
    return ts.map(function (t) { return horiz ? [t[0], k, t[1], k] : [k, t[0], k, t[1]]; });
  }
  function lados(a) { var x = a[2], y = a[3], w = a[4], h = a[5]; return { n: [x, y, x + w, y], s: [x, y + h, x + w, y + h], o: [x, y, x, y + h], e: [x + w, y, x + w, y + h] }; }

  function armarMaqueta(t) {
    if (!t || !t.plano || !escena) return;
    if (maquetaDe === t) { if (giro) giro.seguir(); return; }
    maquetaDe = t;
    var P = t.plano, W = P.w, H = P.h;
    var ancho = escena.clientWidth || 600, alto = escena.clientHeight || 360;
    var s = Math.min(ancho / (Math.max(W, H) * 1.18), alto / (Math.max(W, H) * 0.95)); // px por metro
    var hMuro = 1.05 * s, hBaranda = 1.0 * s, hueco = 0.06;
    var rotulos = [];
    var html = ['<div class="ed-3d-base" style="left:' + (-0.3 * s) + "px;top:" + (-0.3 * s) + "px;width:" + ((W + 0.6) * s) + "px;height:" + ((H + 0.6) * s) + 'px;transform:translateZ(-2px)"></div>'];
    P.a.forEach(function (a) {
      var nombre = a[0], tipo = a[1], x = a[2], y = a[3], w = a[4], h = a[5];
      var area = w * h;
      var texto = nombre, fs = Math.min(15, Math.min(w, h) * s / 5.2);
      var cabe = function (t) { return (0.84 * w * s) / (Math.max(t.length, 1) * 0.6); };
      fs = Math.min(fs, cabe(texto));
      if (fs < 9 && /\s/.test(texto)) { texto = texto.replace(/\s.*/, ""); fs = Math.min(15, Math.min(w, h) * s / 5.2, cabe(texto)); }
      var conRotulo = !a[7] && texto && fs >= 7;
      html.push('<div class="ed-3p ' + tipo + '" style="left:' + x * s + "px;top:" + y * s + "px;width:" + w * s + "px;height:" + h * s + 'px"></div>');
      if (conRotulo) rotulos.push('<div class="ed-3r" style="left:' + x * s + "px;top:" + y * s + "px;width:" + w * s + "px;height:" + h * s + "px;font-size:" + Math.max(7, fs) + "px;transform:translateZ(" + Math.round(hMuro + 3) + 'px)"><span>' + esc(texto) + (area >= 2.2 ? "<small>" + m2t(area) + " m²</small>" : "") + "</span></div>");
      var L = lados(a);
      Object.keys(L).forEach(function (lado) {
        if (a[6].indexOf(lado) >= 0 || abiertoPorVecino(a, lado, P.a)) return;
        var c = L[lado];
        var borde = (lado === "o" && Math.abs(c[0]) < 0.02) || (lado === "e" && Math.abs(c[0] - W) < 0.02) || (lado === "n" && Math.abs(c[1]) < 0.02) || (lado === "s" && Math.abs(c[1] - H) < 0.02);
        var ventanal = (a[8] || "").indexOf(lado) >= 0;
        var vidrio = ((tipo === "balcon" || tipo === "terraza") && borde) || ventanal;
        var hh = vidrio && !ventanal ? hBaranda : hMuro;
        var cls = "ed-3m" + (vidrio ? " vidrio" : borde ? " ext" : "");
        // Cada ambiente pone su muro un poco hacia adentro (hueco): dos ambientes vecinos no dibujan en el mismo plano.
        // Las puertas (P.hu) se restan del muro: queda el vano.
        tramos(c, P.hu || []).forEach(function (t) {
          if (lado === "n" || lado === "s") {
            var yy = (lado === "n" ? t[1] + hueco : t[1] - hueco) * s;
            html.push('<div class="' + cls + '" style="left:' + t[0] * s + "px;top:" + yy + "px;width:" + (t[2] - t[0]) * s + "px;height:" + hh + 'px;transform:rotateX(90deg)"></div>');
          } else {
            var xx = (lado === "o" ? t[0] + hueco : t[0] - hueco) * s;
            html.push('<div class="' + cls + '" style="left:' + xx + "px;top:" + t[1] * s + "px;width:" + (t[3] - t[1]) * s + "px;height:" + hh + 'px;transform:rotateZ(90deg) rotateX(90deg)"></div>');
          }
        });
      });
    });
    escena.innerHTML = '<div class="ed-mundo" style="width:' + W * s + "px;height:" + H * s + 'px">' + html.join("") + rotulos.join("") + "</div>";
    var mundo = escena.firstChild;
    var rot = -32, incl = 56;
    function pintar() { mundo.style.transform = "translate(-50%,-46%) rotateX(" + incl + "deg) rotateZ(" + rot + "deg)"; }
    pintar();
    if (giro) giro.parar();
    var vivo = !reducir, raf = 0, ant = 0;
    function paso(tt) { if (!vivo) return; if (ant) rot += (tt - ant) * 0.006; ant = tt; pintar(); raf = requestAnimationFrame(paso); }
    giro = {
      parar: function () { vivo = false; cancelAnimationFrame(raf); ant = 0; },
      seguir: function () { if (!reducir && !vivo && !tocado) { vivo = true; raf = requestAnimationFrame(paso); } },
    };
    var tocado = false, arr = null;
    if (vivo) raf = requestAnimationFrame(paso);
    escena.onpointerdown = function (e) { tocado = true; giro.parar(); arr = { x: e.clientX, y: e.clientY, r: rot, i: incl }; try { escena.setPointerCapture(e.pointerId); } catch (er) {} };
    escena.onpointermove = function (e) {
      if (!arr) return;
      rot = arr.r + (e.clientX - arr.x) * 0.45;
      incl = Math.max(18, Math.min(74, arr.i - (e.clientY - arr.y) * 0.3));
      pintar();
    };
    escena.onpointerup = escena.onpointercancel = function () { arr = null; };
  }

  // ---------- El WhatsApp flotante de la página no tapa la lista por piso ----------
  var lista = $("[data-ed-lista]");
  if (lista && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { document.documentElement.classList.toggle("ed-lista-vista", es[0].isIntersecting); }, { rootMargin: "0px 0px -15% 0px" }).observe(lista);
  }

  // ---------- Enlace directo: …/#dpto-704 abre ese departamento ----------
  var m = /^#dpto-(.+)$/.exec(location.hash || "");
  if (m && porN[decodeURIComponent(m[1])]) {
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    setTimeout(function () { abrir(decodeURIComponent(m[1])); }, 300);
  }
})();
