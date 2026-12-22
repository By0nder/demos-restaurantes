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
/* ESCENAS (21-dic-2026, lib/escena.js): la portada que se toca. Al final del main.js SOLO de las demos que la llevan. */
(function () {
  "use strict";
  var d = document, sec = d.getElementById("escena"), fuente = d.getElementById("escena-datos");
  if (!sec || !fuente) return;
  var D; try { D = JSON.parse(fuente.textContent); } catch (e) { return; }
  var hero = sec.parentNode, lienzo = sec.querySelector("[data-esc-lienzo]"), titular = sec.querySelector("[data-esc-titular]");
  var mando = hero.querySelector("[data-esc-controles]"), cta = hero.querySelector("[data-esc-cta]"), dir = sec.getAttribute("data-dir");
  var quieto = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var E = {}, oyentes = [], controles = D.controles || [];
  /* En el celular, la barra de abajo ES el botón de la escena: lleva lo elegido y el espacio queda para la pieza. */
  var barra = d.querySelector('.barra-movil a[href*="wa.me"]');
  if (barra && D.wsp) [].forEach.call(barra.childNodes, function (n) { if (n.nodeType === 3 && n.nodeValue.trim()) n.nodeValue = D.cta; });
  function el(t, c, h) { var x = d.createElement(t); if (c) x.className = c; if (h != null) x.textContent = h; return x; }
  function foto(n, f) { var i = new Image(); i.onload = function () { f(i); }; i.src = dir + n + ".webp"; return i; }
  function buscar(c, v) { return c.ops.filter(function (o) { return String(o.v) === String(v); })[0]; }

  function texto(c) {
    var v = E[c.id];
    if (c.tipo === "rango") return v == 1 && c.uno ? c.uno : (c.m || "").replace("{v}", v);
    if (c.tipo === "texto") return v && c.escrito ? c.m.replace("{v}", v) : ""; // el nombre de muestra no va en el mensaje
    if (c.tipo === "cantidad") return c.ops.filter(function (o) { return v[o.v]; }).map(function (o) { return v[o.v] + " " + o.m + (v[o.v] > 1 && !/s$/.test(o.m) ? "s" : ""); }).join(", ") || "lo que le cuento por aquí";
    var o = buscar(c, v); return o ? o.m : "";
  }
  function enlace() {
    if (!D.wsp) return;
    var m = D.mensaje;
    controles.forEach(function (c) { m = m.split("{" + c.id + "}").join(texto(c)); });
    if (D.motor === "partes") { var z = D.zonas.filter(function (x) { return x.id === E.zona; })[0]; if (!z) return; m = m.split("{zona}").join(z.m); if (D.mensaje[0] === "{") m = m[0].toUpperCase() + m.slice(1); }
    if (D.motor === "recorrido") m = m.split("{lugar}").join(E.lugar || D.rec.lugar);
    var u = "https://wa.me/" + D.wsp + "?text=" + encodeURIComponent(D.saludo + m.replace(/ +/g, " ") + (D.marca || ""));
    cta.href = u; if (barra) barra.href = u;
  }
  function poner(id, v) {
    E[id] = v;
    var p = ((D.porOpcion || {})[id] || {})[v]; if (p) for (var k in p) { E[k] = p[k]; } // la mampara no mide lo que una ventana
    enlace(); oyentes.forEach(function (f) { f(E, id); }); if (p) for (k in p) oyentes.forEach(function (f) { f(E, k); });
  }

  /* Controles: una fila de pestañas y, debajo, solo las opciones de la pestaña elegida. Así todo entra en la primera pantalla. */
  function armarControles() {
    if (!controles.length) return;
    var pest = el("div", "esc-pest"), cuerpo = el("div", "esc-cuerpo");
    pest.setAttribute("role", "tablist");
    var filas = controles.map(function (c, i) {
      var f = el("div", "esc-fila esc-t-" + (c.tipo || "opciones"));
      if (c.tipo === "rango") {
        var r = el("input"), s = el("output", "esc-val");
        r.type = "range"; r.min = c.min; r.max = c.max; r.step = c.paso || 1; r.value = E[c.id]; r.setAttribute("aria-label", c.t);
        var pinta = function () { s.textContent = r.value + (c.unidad || "") + (c.mesas ? " · " + Math.ceil(r.value / c.mesas) + " mesas" : ""); r.style.setProperty("--p", (100 * (r.value - c.min) / (c.max - c.min)) + "%"); };
        r.addEventListener("input", function () { pinta(); poner(c.id, +r.value); });
        oyentes.push(function (_, id) { if (id === c.id && +r.value !== Math.round(E[c.id])) { r.value = E[c.id]; pinta(); } });
        pinta(); f.appendChild(r); f.appendChild(s);
      } else if (c.tipo === "texto") {
        var t = el("input"); t.type = "text"; t.value = E[c.id]; t.maxLength = c.max || 14; t.placeholder = c.ph || ""; t.setAttribute("aria-label", c.t);
        t.addEventListener("input", function () { c.escrito = true; poner(c.id, t.value.trim()); }); f.appendChild(t);
      } else c.ops.forEach(function (o) {
        var b = el("button", "esc-op"); b.type = "button";
        if (c.tipo === "color") { b.style.setProperty("--c", o.c || o.v); b.appendChild(el("i")); b.appendChild(el("span", "", o.t)); }
        else if (c.tipo === "imagen") { var im = el("img"); im.src = dir + "tatu-" + o.v + ".webp"; im.alt = o.t; b.appendChild(im); }
        else b.appendChild(el("span", "", o.t));
        if (c.tipo === "cantidad") {
          var n = el("em"), menos = el("button", "esc-menos", "−"); menos.type = "button"; menos.setAttribute("aria-label", "Quitar " + o.t);
          var caja = el("div", "esc-cant"); b.appendChild(n); caja.appendChild(b); caja.appendChild(menos);
          var pn = function () { var k = E[c.id][o.v] || 0; n.textContent = k || "+"; caja.classList.toggle("es-on", k > 0); };
          var mas = function (q) { return function () { var x = {}; for (var k in E[c.id]) x[k] = E[c.id][k]; x[o.v] = Math.max(0, Math.min(8, (x[o.v] || 0) + q)); poner(c.id, x); pn(); }; };
          b.addEventListener("click", mas(1)); menos.addEventListener("click", mas(-1)); pn(); f.appendChild(caja);
        } else {
          var est = function () {
            if (o.no) { var no = E[o.no[0]] === o.no[1]; b.hidden = no; if (no && String(E[c.id]) === String(o.v)) { poner(c.id, c.ops[0].v); return; } }
            b.setAttribute("aria-pressed", String(String(E[c.id]) === String(o.v)));
          };
          b.addEventListener("click", function () { poner(c.id, o.v); }); oyentes.push(est); est(); f.appendChild(b);
        }
      });
      if (controles.length > 1) {
        var p = el("button", "", c.t); p.type = "button"; p.setAttribute("role", "tab");
        p.addEventListener("click", function () { ver(i); }); pest.appendChild(p);
      }
      cuerpo.appendChild(f); return f;
    });
    function ver(i) { filas.forEach(function (f, j) { f.hidden = j !== i; if (pest.children[j]) pest.children[j].setAttribute("aria-selected", String(j === i)); }); }
    if (controles.length > 1) mando.appendChild(pest);
    mando.appendChild(cuerpo); ver(0);
  }
  controles.forEach(function (c) { E[c.id] = c.def != null ? c.def : c.ops[0].v; });

  /* LIMPIAR: la foto sucia es un lienzo encima de la limpia; el dedo la borra. Sola limpia una franja al empezar, para que se
     entienda. Con 55 % borrado termina sola. El dedo que baja la página en vertical NO se bloquea: solo el gesto de costado. */
  function limpiar() {
    /* Lo elegido se confirma arriba: la foto es una sola y sin esto parecía que el botón no hacía nada. */
    oyentes.push(function (_, id) { var c = controles.filter(function (q) { return q.id === id; })[0], o = c && buscar(c, E[id]); if (o) titular.textContent = o.r || o.t + ": pregunte por WhatsApp"; });
    var goma = null, paso2 = 0, c = el("canvas"), x = c.getContext("2d"), listo = false, tocado = false, W, H, ult = null, m = el("canvas"), mx = m.getContext("2d", { willReadFrequently: true });
    m.width = m.height = 24;
    foto(D.sucio, function (suc) { foto(D.limpio, function (lim) {
      lim.className = "esc-limpia"; lim.alt = ""; lienzo.appendChild(lim); lienzo.appendChild(c);
      var viejo = lienzo.querySelector("img:not(.esc-limpia)");
      function medir() { var r = lienzo.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1); W = c.width = Math.round(r.width * k); H = c.height = Math.round(r.height * k); pintar(); }
      function pintar() { x.globalCompositeOperation = "source-over"; var s = Math.max(W / suc.width, H / suc.height); x.drawImage(suc, (W - suc.width * s) / 2, (H - suc.height * s) * (D.y == null ? .5 : D.y), suc.width * s, suc.height * s); x.globalCompositeOperation = "destination-out"; mx.clearRect(0, 0, 24, 24); }
      medir(); if (viejo) viejo.remove();
      function borrar(a, b) {
        /* esponja de borde difuminado, con el borde un poco irregular: sin círculos ni óvalos recortados */
        var R = W * D.pincel, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / (R * .16)));
        if (!goma || goma.r !== R) { goma = el("canvas"); goma.r = R; goma.width = goma.height = Math.ceil(R * 2.6); var gx = goma.getContext("2d"), q = goma.width / 2, gr = gx.createRadialGradient(q, q, R * .2, q, q, q); gr.addColorStop(0, "rgba(0,0,0,.62)"); gr.addColorStop(.45, "rgba(0,0,0,.36)"); gr.addColorStop(.75, "rgba(0,0,0,.1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); gx.fillStyle = gr; gx.fillRect(0, 0, goma.width, goma.width); }
        for (var i = 1; i <= n; i++) { paso2++; var s = 1 + .16 * Math.sin(paso2 * 1.7), u = goma.width * s / 2; x.drawImage(goma, a[0] + (b[0] - a[0]) * i / n - u + R * .1 * Math.sin(paso2 * 2.9), a[1] + (b[1] - a[1]) * i / n - u + R * .1 * Math.cos(paso2 * 2.3), u * 2, u * 2); }
        mx.lineCap = "round"; mx.lineWidth = 24 * D.pincel * 1.5; mx.beginPath(); mx.moveTo(a[0] / W * 24, a[1] / H * 24); mx.lineTo(b[0] / W * 24 + .1, b[1] / H * 24); mx.stroke();
      }
      function cuanto() { var p = mx.getImageData(0, 0, 24, 24).data, n = 0; for (var i = 3; i < p.length; i += 4) if (p[i] > 90) n++; return n / 576; }
      function acabar() { if (listo) return; listo = true; c.classList.add("esc-fuera"); titular.textContent = D.listo; hero.classList.add("esc-listo"); }
      function pto(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
      c.addEventListener("pointerdown", function (e) { tocado = true; ult = pto(e); borrar(ult, ult); try { c.setPointerCapture(e.pointerId); } catch (z) {} });
      c.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" && !e.buttons) { if (!ult) { ult = pto(e); return; } } else if (!ult) return; tocado = true; var p = pto(e); borrar(ult, p); ult = p; if (cuanto() > .5) acabar(); });
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { c.addEventListener(n, function () { ult = null; }); });
      window.addEventListener("resize", function () { if (!listo && Math.abs(lienzo.getBoundingClientRect().width - c.clientWidth) > 2) medir(); });
      var otra = el("button", "esc-otra", "Otra vez"); otra.type = "button"; lienzo.parentNode.appendChild(otra);
      otra.addEventListener("click", function () { listo = false; medir(); c.classList.remove("esc-fuera"); hero.classList.remove("esc-listo"); titular.textContent = D.titular; });
      /* La muestra: una pasada en zigzag con el «dedo» a la vista. */
      var mano = el("span", "esc-mano"); lienzo.appendChild(mano);
      var t0 = null, prev = null, ruta = function (t) { return [W * (.16 + .5 * t), H * (.5 + .17 * Math.sin(t * 15 + .6) - .05 * t)]; };
      function paso(t) {
        if (tocado) { mano.remove(); return; }
        if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / 1700), p = ruta(k); if (prev) borrar(prev, p); prev = p;
        mano.style.transform = "translate(" + (p[0] / W * c.clientWidth) + "px," + (p[1] / H * c.clientHeight) + "px)";
        if (k < 1) requestAnimationFrame(paso); else setTimeout(function () { mano.remove(); }, 500);
      }
      if (quieto) { borrar(ruta(0), ruta(1)); mano.remove(); } else setTimeout(function () { requestAnimationFrame(paso); }, 700);
    }); });
  }

  /* COLOCAR: el diseño se arrastra sobre la piel; dos dedos lo giran y agrandan. */
  function colocar() {
    var im = el("img", "esc-tatu"), P = { x: .5, y: .52 }, dedos = {}, ini = null;
    im.alt = ""; im.draggable = false; lienzo.appendChild(im);
    /* El diseño vive en la piel: una copia de la foto recortada con la silueta del brazo, para que nunca flote sobre el fondo. */
    foto(D.foto, function (f) {
      var c = el("canvas"), n = 420, x; c.width = c.height = n; x = c.getContext("2d"); x.drawImage(f, 0, 0, n, n); var p; try { p = x.getImageData(0, 0, n, n); } catch (z) { return; }
      for (var i = 0; i < p.data.length; i += 4) { var l = p.data[i]; p.data[i + 3] = Math.max(0, Math.min(255, (l - 46) * 7)); } x.putImageData(p, 0, 0);
      var caja = el("div", "esc-piel"), u = "url(" + c.toDataURL() + ")"; f.alt = ""; caja.style.webkitMaskImage = u; caja.style.maskImage = u; caja.appendChild(f); lienzo.appendChild(caja); caja.appendChild(im);
    });
    function pintar(_, id) {
      if (!id || id === "diseno") im.src = dir + "tatu-" + E.diseno + ".webp";
      im.style.left = P.x * 100 + "%"; im.style.top = P.y * 100 + "%"; im.style.width = E.tam * 3 + "%";
      im.style.transform = "translate(-50%,-50%) rotate(" + E.giro + "deg)";
    }
    oyentes.push(pintar); pintar();
    function lista() { return Object.keys(dedos).map(function (k) { return dedos[k]; }); }
    function base() { var l = lista(); ini = { P: { x: P.x, y: P.y }, tam: E.tam, giro: E.giro, l: l.map(function (p) { return p.slice(); }) }; }
    im.addEventListener("pointerdown", function (e) { e.preventDefault(); dedos[e.pointerId] = [e.clientX, e.clientY]; try { im.setPointerCapture(e.pointerId); } catch (z) {} base(); hero.classList.add("esc-tocado"); });
    lienzo.addEventListener("pointerdown", function (e) { if (e.target === im || !lista().length) return; dedos[e.pointerId] = [e.clientX, e.clientY]; base(); });
    lienzo.addEventListener("pointermove", function (e) {
      if (!dedos[e.pointerId]) return; dedos[e.pointerId] = [e.clientX, e.clientY];
      var l = lista(), r = lienzo.getBoundingClientRect();
      if (l.length === 1) { P.x = Math.min(.85, Math.max(.15, ini.P.x + (l[0][0] - ini.l[0][0]) / r.width)); P.y = Math.min(.92, Math.max(.08, ini.P.y + (l[0][1] - ini.l[0][1]) / r.height)); }
      else if (ini.l.length > 1) {
        var v = function (a) { return [a[1][0] - a[0][0], a[1][1] - a[0][1]]; }, a = v(ini.l), b = v(l);
        var g = ini.giro + (Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])) * 180 / Math.PI; g = Math.round(((g + 540) % 360) - 180);
        poner("giro", g); poner("tam", Math.round(Math.min(20, Math.max(6, ini.tam * Math.hypot(b[0], b[1]) / Math.max(1, Math.hypot(a[0], a[1]))))));
      }
      pintar();
    });
    ["pointerup", "pointercancel"].forEach(function (n) { window.addEventListener(n, function (e) { if (dedos[e.pointerId]) { delete dedos[e.pointerId]; base(); } }); });
  }

  /* FOTO (22-dic-2026): fotos reales del rubro en su lugar, una por combinación («torta-{pisos}-{deco}»). Lo que en la foto es verde
     puro se repinta con el color elegido guardando su textura y su luz. Encima, según el rubro: el nombre escrito en la torta, el vidrio
     de la ventana, las medidas o lo que ya se subió al camión. La primera imagen llega ya pintada (`previa`): nunca se ve el verde. */
  function fotos() {
    var hoja = lienzo.querySelector(".esc-hoja"), listas = {}, turno = 0, actual = null, zona = D.zonasFoto || {};
    function abrir(id) { for (var k in D.fotoSi || {}) if (k !== id && D.foto.indexOf("{" + id + "}") >= 0 && D.fotoSi[k][E[k]]) { var c = controles.filter(function (x) { return x.id === k; })[0]; poner(k, c.ops.filter(function (o) { return !D.fotoSi[k][o.v]; })[0].v); return true; } }
    function nombre() { for (var k in D.fotoSi || {}) if (D.fotoSi[k][E[k]]) return D.fotoSi[k][E[k]]; return D.foto.replace(/\{(\w+)\}/g, function (_, k) { return E[k]; }); }
    function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
    function color() { var c = controles.filter(function (x) { return x.id === D.tinte; })[0], o = c && buscar(c, E[c.id]); return o ? hex(o.c || o.v) : null; }
    function preparar(im, cual) {
      var c = el("canvas"); c.width = im.width; c.height = im.height; var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
      var P = { im: im, c: c, w: im.width, h: im.height }; if (!D.tinte) return P;
      var A = x.getImageData(0, 0, P.w, P.h), p = A.data, n = 0, i, r, g, b, mx, v, a, hg = new Uint32Array(256), hm = new Uint32Array(256), tot = 0, no = null, ab = D.amplio ? .1 : .2;
      /* lo que se ve por el vidrio no se repinta */
      if (D.cristal && (zona[cual] || {}).panos) { var q = el("canvas"), qx; q.width = P.w; q.height = P.h; qx = q.getContext("2d", { willReadFrequently: true }); trazo(qx, P, zona[cual].panos); qx.fill(); no = qx.getImageData(0, 0, P.w, P.h).data; }
      var idx = new Uint32Array(p.length / 4), al = new Uint8Array(p.length / 4), lu = new Uint8Array(p.length / 4), mi = new Uint8Array(p.length / 4);
      for (i = 0; i < p.length; i += 4) {
        r = p[i]; g = p[i + 1]; b = p[i + 2]; mx = r > b * .9 ? r : b * .9; v = g - mx; if (v < 3 || (no && no[i + 3] && v < g * .34)) continue;
        a = Math.min(1, Math.max(0, (v / g - .04) / ab)) * Math.min(1, v / 9); if (a <= 0) continue;
        idx[n] = i; al[n] = a * 255; lu[n] = g; mi[n] = r < b ? r : b; n++; p[i + 1] = mx; if (a > .9) { hg[g]++; hm[r < b ? r : b]++; tot++; }
      }
      /* borde del tinte suavizado (3 × 3): sin escalones ni bloques en lo oscuro de la foto */
      if (D.amplio) {
        var M = new Uint8Array(P.w * P.h), S = new Uint8Array(n); for (i = 0; i < n; i++) M[idx[i] / 4] = al[i];
        for (i = 0; i < n; i++) { var o = idx[i] / 4, w = P.w; if (o < w + 1 || o > M.length - w - 2) { S[i] = al[i]; continue; } S[i] = (M[o] * 4 + (M[o - 1] + M[o + 1] + M[o - w] + M[o + w]) * 2 + M[o - w - 1] + M[o - w + 1] + M[o + w - 1] + M[o + w + 1]) / 16; }
        al = S;
      }
      function medio(h, q) { var s = 0; for (var k = 0; k < 256; k++) { s += h[k]; if (s >= tot * q) return k; } return 128; }
      P.A = A; P.n = n; P.idx = idx; P.al = al; P.lu = lu; P.mi = mi; P.med = Math.max(30, medio(hg, .62)); P.alto = Math.max(P.med, medio(hg, .93)); P.bri = medio(hm, .8);
      return P;
    }
    function tintar(P, x) {
      var col = color(), N = new ImageData(new Uint8ClampedArray(P.A.data), P.w, P.h), B = N.data, mate = E.acabado === "mate", bal = E.estilo === "balayage", raiz = [52, 33, 25], j, k;
      var claro = (col[0] * .3 + col[1] * .59 + col[2] * .11) / 255, pal = Math.min(1, Math.max(0, (claro - .6) / .25)), gam = .9 - .28 * pal, alto = .5 - .4 * pal, med = P.med + (P.alto - P.med) * pal * (D.palido || 1);
      for (k = 0; k < P.n; k++) {
        var i = P.idx[k], a = P.al[k] / 255, L = P.lu[k] / med, luz = L < 1 ? Math.pow(L, gam) : 1 + (L - 1) * alto, br = mate ? 0 : Math.max(0, P.mi[k] - P.bri) * 1.15 * (1 - pal), p = col;
        if (bal) { var h = (i / 4 / P.w) / P.h, y0 = zona.raiz || .3, z = Math.min(1, Math.max(0, (h - y0) / .3)); z = z * z * (3 - 2 * z); p = [0, 1, 2].map(function (j) { return raiz[j] + (col[j] - raiz[j]) * z; }); }
        for (j = 0; j < 3; j++) B[i + j] = P.A.data[i + j] * (1 - a) + Math.min(255, p[j] * luz + br) * a;
      }
      x.putImageData(N, 0, 0);
    }
    /* El nombre, escrito con manga sobre la torta y curvado con ella. */
    function letrero(P, x, z, vuelta) {
      var t = E[D.texto]; if (!t || !z) return; var w = P.w, k = 3, c = el("canvas"), y = c.getContext("2d"), alto = z.alto * w, f = "700 " + alto * k + "px 'Dancing Script',cursive";
      y.font = f; var an = y.measureText(t).width, max = z.ancho * w * k, e = Math.min(1, max / an); c.width = Math.ceil(an * e) + 40; c.height = Math.ceil(alto * k * 1.7);
      var os = color(), oscura = os && os[0] * .3 + os[1] * .59 + os[2] * .11 < 110, tinta = oscura ? ["#fff3df", "#ffffff", "rgba(0,0,0,.5)"] : ["#4b2214", "#8a4a30", "rgba(60,20,10,.38)"];
      y.font = f; y.textBaseline = "middle"; y.textAlign = "center"; y.translate(c.width / 2, c.height / 2); y.scale(e, e); y.lineJoin = y.lineCap = "round";
      y.shadowColor = tinta[2]; y.shadowBlur = alto * .12 * k; y.shadowOffsetY = alto * .07 * k; y.fillStyle = y.strokeStyle = tinta[0]; y.lineWidth = alto * .05 * k; y.strokeText(t, 0, 0); y.shadowColor = "transparent"; y.fillText(t, 0, 0);
      y.globalAlpha = .55; y.strokeStyle = tinta[1]; y.lineWidth = alto * .022 * k; y.strokeText(t, -alto * .012 * k, -alto * .02 * k);
      var R = z.radio * w, W = c.width / k, H = c.height / k; for (var u = 0; u < c.width; u += 2) { var th = (u / k - W / 2) / R + (vuelta || 0); th = Math.atan2(Math.sin(th), Math.cos(th)); if (Math.abs(th) > 1.5) continue; x.drawImage(c, u, 0, 2, c.height, z.x * w + R * Math.sin(th), z.y * w - H / 2 + z.curva * w * (Math.cos(th) - 1), 2 / k * Math.cos(th) + .6, H); }
    }
    /* El vidrio: bronce y gris oscurecen lo de atrás; el pavonado lo desenfoca. */
    function trazo(x, P, panos) { x.beginPath(); panos.forEach(function (q) { q.forEach(function (p, i) { x[i ? "lineTo" : "moveTo"](p[0] / 100 * P.w, p[1] / 100 * P.h); }); x.closePath(); }); }
    function vidrio(P, x, panos) {
      var v = E[D.cristal]; if (!panos || v === "claro") return;
      x.save(); trazo(x, P, panos); x.clip();
      if (v === "arenado") { var m = el("canvas"); m.width = 64; m.height = Math.round(64 * P.h / P.w); var y = m.getContext("2d"); y.imageSmoothingQuality = "high"; var s = el("canvas"); s.width = s.height = 160; s.getContext("2d").drawImage(x.canvas, 0, 0, 160, 160); y.drawImage(s, 0, 0, m.width, m.height); x.imageSmoothingQuality = "high"; x.drawImage(m, 0, 0, P.w, P.h); x.fillStyle = "rgba(238,243,243,.36)"; x.fillRect(0, 0, P.w, P.h); }
      else { x.globalCompositeOperation = "multiply"; x.fillStyle = v === "bronce" ? "#c8a47e" : "#8b969b"; x.fillRect(0, 0, P.w, P.h); }
      x.restore();
    }
    /* El camión: cada cosa elegida se sube a su sitio desde una sola lámina de recortes. Sin lavadora debajo, el sofá va al piso. */
    function carga(P, x, L) {
      var q = E[D.carga];
      ["ropero", "cama", "refri", "lavadora", "sofa", "cajas", "mesa"].forEach(function (k) { for (var i = 1; i <= Math.min(q[k] || 0, k === "cajas" ? 5 : 1); i++) {
        var r = (zona.cosas || {})[k === "cajas" ? k + i : k]; if (!r) continue; var w = P.w / 100;
        x.drawImage(L, r[0], r[1], r[2], r[3], r[4] * w, (r[5] + (k === "sofa" && !q.lavadora ? zona.baja : 0)) * w, r[6] * w, r[7] * w);
      } });
    }
    var cot = null;
    function cotas(z) {
      if (!D.cotas || !z) return; if (!cot) { cot = [el("b", "esc-cota esc-ch"), el("b", "esc-cota esc-cv")]; cot.forEach(function (c) { c.appendChild(el("span")); hoja.appendChild(c); }); }
      var cab = d.querySelector(".esc-cab"), hr = hoja.getBoundingClientRect(), y0 = window.innerWidth < 900 && cab && hr.height ? (cab.getBoundingClientRect().bottom - hr.top) / hr.height * 100 + 2 : 0; if (y0 > z[1]) z = [z[0], y0, z[2], z[3], Math.max(z[4] || z[1] + 11, y0 + 4)]; // nunca encima del nombre
      cot[0].style.cssText = "left:" + z[0] + "%;width:" + (z[2] - z[0]) + "%;top:" + (z[4] || z[1] + 11) + "%"; cot[1].style.cssText = "top:" + z[1] + "%;height:" + (z[3] - z[1]) + "%;left:" + (z[0] + 11) + "%";
      cot[0].firstChild.textContent = E.ancho + " cm"; cot[1].firstChild.textContent = (E.alto || "") + " cm"; cot[1].hidden = !E.alto;
    }
    function dar(P, n) {
      var c = el("canvas"); c.width = P.w; c.height = P.h; var x = c.getContext("2d"); if (P.A) tintar(P, x); else x.drawImage(P.im, 0, 0);
      var z = zona[n] || {}; if (D.cristal) vidrio(P, x, z.panos); if (D.texto) letrero(P, x, z.letra); if (D.carga) carga(P, x, listas[D.lleno].im);
      return c;
    }
    /* GIRAR (22-dic-2026; Midwar: «respecto a las tortas, no veo nada manejable»): la vuelta entera de la torta en una lámina de cuadros. El dedo
       la gira de costado y sigue un poco al soltarla; el color, y el nombre escrito encima, dan la vuelta con ella. */
    var G = { f: 0, v: 0, on: false }, vueltas = {}, lz = null;
    function girar(P, n) {
      var g = D.giro && D.giro[n]; G.base = null; G.g = g; G.P = P; G.n = n; if (lz) lz.hidden = true; if (!g) { hero.classList.remove("esc-gira"); return; }
      if (!lz) {
        lz = el("canvas", "esc-vuelta"); hoja.appendChild(lz); lienzo.style.touchAction = "pan-y"; var a = null;
        lienzo.addEventListener("pointerdown", function (e) { a = [e.clientX, G.f]; G.v = 0; G.sola = false; G.on = true; G.u = e.clientX; });
        lienzo.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" && !e.buttons) a = null; if (!a || !G.L) return; if (Math.abs(e.clientX - a[0]) > 4) hero.classList.add("esc-tocado"); var p = G.g.n * G.g.s * .9 / hoja.clientWidth; G.f = a[1] + (e.clientX - a[0]) * p; G.v = (e.clientX - G.u) * p; G.u = e.clientX; cuadro(); });
        ["pointerup", "pointercancel", "pointerleave"].forEach(function (q) { lienzo.addEventListener(q, function () { if (a) { a = null; G.on = false; requestAnimationFrame(sigue); } }); });
      }
      G.L = vueltas[n] || null; if (G.L) { hero.classList.add("esc-gira"); G.f = Math.round(G.f); if (g.t) topar(); if (G.f % g.n) cuadro(); return; }
      foto("giro-" + n, function (im) { vueltas[n] = { im: im, q: [], t: [] }; if (G.n !== n) return; G.L = vueltas[n]; hero.classList.add("esc-gira"); if (!G.vio && !quieto) { G.vio = G.sola = true; var t0 = null; requestAnimationFrame(function sola(t) { if (!G.sola || !G.L) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / 5200); G.f = G.g.t ? (G.g.n - 1) * Math.pow(Math.sin(k * Math.PI), 2) : G.g.n * (k < .5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2); cuadro(); if (k < 1) requestAnimationFrame(sola); }); } });
    }
    /* Suelta: sigue un poco y se acomoda en un cuadro nítido, nunca en los 3 últimos (ahí la vuelta se funde con el inicio). */
    function sigue() {
      if (G.on || !G.g) return; var n = G.g.n; if (G.g.t) topar();
      if (Math.abs(G.v) > .06) { G.v *= .94; G.f += G.v; } else { var m = Math.round(G.f), i = ((m % n) + n) % n; if (!G.g.t && i > n - 4) m += i > n - 3 ? n - i : n - 4 - i; var q = m - G.f; if (Math.abs(q) < .02) { G.f = m; return cuadro(); } G.f += q * .16; }
      cuadro(); requestAnimationFrame(sigue);
    }
    function lamina(i) {
      var g = G.g, L = G.L, P = G.P, q = L.q[i], y; if (L.t[i]) return L.t[i]; if (!q) { var c = el("canvas"), w = g.w, h = g.h; c.width = w; c.height = h; c.getContext("2d").drawImage(L.im, (i % g.c) * w, Math.floor(i / g.c) * h, w, h, 0, 0, w, h); q = L.q[i] = preparar(c, G.n); q.med = P.med; q.alto = P.alto; q.bri = P.bri; }
      var d1 = L.t[i] = el("canvas"); d1.width = q.w; d1.height = q.h; y = d1.getContext("2d"); tintar(q, y); if (!L.m) L.m = velo(q.w, q.h); y.globalCompositeOperation = "destination-in"; y.drawImage(L.m, 0, 0); return d1;
    }
    function topar() { var f = Math.max(0, Math.min(G.g.n - 1, G.f)); if (f !== G.f) { G.f = f; G.v = 0; } } // `t`: gira de un lado al otro, sin vuelta entera
    function cuadro() {
      if (G.pide) return; G.pide = true; requestAnimationFrame(function () {
        G.pide = false; var g = G.g, L = G.L, P = G.P; if (!g || !L) return; if (g.t) topar(); var u = ((G.f % g.n) + g.n) % g.n, i = Math.floor(u), k = u - i, fase = u / g.n * g.s * (g.t ? .3 : 1);
        if (u < .02 || (!g.t && u > g.n - .02)) { lz.hidden = true; if (viejas && G.tapa) { viejas.style.visibility = ""; G.tapa = false; } return; }
        var x = lz.getContext("2d"); if (!G.base) { lz.width = P.w; lz.height = P.h; L.t = []; G.base = el("canvas"); G.base.width = P.w; G.base.height = P.h; tintar(P, G.base.getContext("2d")); }
        x.globalAlpha = 1; x.drawImage(G.base, 0, 0); x.drawImage(lamina(i), g.x * P.w, g.y * P.h, g.a * P.w, g.b * P.h); if (k > .04) { x.globalAlpha = k; x.drawImage(lamina((i + 1) % g.n), g.x * P.w, g.y * P.h, g.a * P.w, g.b * P.h); x.globalAlpha = 1; }
        letrero(P, x, (zona[G.n] || {}).letra, fase * 2 * Math.PI); lz.hidden = false; G.tapa = true;
      });
    }
    /* Borde difuminado: el recorte que gira se funde con la foto quieta. */
    function velo(w, h) { var m = el("canvas"), x = m.getContext("2d"), b = Math.round(w * .06), i; m.width = w; m.height = h; for (i = 0; i <= b; i++) { x.fillStyle = "rgba(0,0,0," + 1 / (b - i + 1) + ")"; x.globalCompositeOperation = "source-over"; x.fillRect(i, i, w - 2 * i, h - 2 * i); } return m; }
    function traer(n, f) { if (listas[n]) return f(listas[n]); foto(n, function (im) { listas[n] = listas[n] || preparar(im, n); f(listas[n]); }); }
    var viejas = null;
    function pintar(_, id) {
      if (abrir(id)) return;
      var n = nombre(), t, c = controles.filter(function (q) { return q.id === id; })[0]; cotas((zona[n] || {}).cota); if (c && c.tipo === "rango") return; t = ++turno;
      hoja.classList.add("esc-espera");
      function ya(P) { if (t !== turno) return; var nueva = dar(P, n), otra = n !== actual || !viejas; actual = n; hoja.classList.remove("esc-espera"); if (otra && !quieto) { nueva.className = "esc-entra"; } hoja.insertBefore(nueva, cot ? cot[0] : null); var sale = viejas; viejas = nueva; hero.setAttribute("data-foto", n); girar(P, n); setTimeout(function () { if (sale) sale.remove(); var p = hoja.querySelector("img"); if (p) p.remove(); }, otra && !quieto ? 460 : 0); }
      traer(n, function (P) { if (D.lleno) traer(D.lleno, function () { ya(P); }); else ya(P); });
    }
    oyentes.push(pintar);
    /* Al primer toque se bajan las fotos de las opciones vecinas, para que cambiar sea al instante. */
    mando.addEventListener("pointerdown", function () { controles.forEach(function (c) { if (c.ops && D.foto.indexOf("{" + c.id + "}") >= 0) { var v = E[c.id]; c.ops.forEach(function (o) { E[c.id] = o.v; (new Image()).src = dir + nombre() + ".webp"; }); E[c.id] = v; } }); }, { once: true });
    if (D.texto && d.fonts) { var l = el("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&display=swap"; l.onload = function () { d.fonts.load("700 40px 'Dancing Script'").then(function () { pintar(); }); }; l.onerror = function () { pintar(); }; d.head.appendChild(l); } else pintar();
  }

  /* PARTES: puntos sobre la foto. Con dos fotos, la segunda es el despiece: se desarma solo al entrar y vuelve con el botón. */
  function partes() {
    /* La cámara (22-dic): al tocar una pieza se acerca a ella; tocar fuera, la misma pieza o «Ver todo» la aleja. */
    var piso = lienzo.querySelector(".esc-hoja"), cam = piso; if (!cam) { cam = piso = el("div", "esc-cam"); [].slice.call(lienzo.childNodes).forEach(function (q) { cam.appendChild(q); }); lienzo.appendChild(cam); }
    cam.classList.add("esc-acerca"); var cerca = null;
    function camara(z) {
      cerca = z; var r = lienzo.getBoundingClientRect(), W = cam.offsetWidth, H = cam.offsetHeight, s = z ? 1.75 : 1, x0 = (W - r.width) / 2, y0 = (H - r.height) / 2, x = 0, y = 0;
      if (z) { var lim = function (v, t, v0, v1) { return Math.min(v0, Math.max(t - v1, v)); }, px = z.x / 100 * W, py = z.y / 100 * H; x = lim(x0 + r.width / 2 - px * s, x0 + r.width, x0, W * s); y = lim(y0 + r.height * (piso === cam && window.innerWidth < 900 ? .56 : .5) - py * s, y0 + r.height, y0, H * s); }
      cam.style.setProperty("--z", s); cam.style.setProperty("--cx", x + "px"); cam.style.setProperty("--cy", y + "px"); hero.classList.toggle("esc-cerca", !!z); rotulo();
    }
    function rotulo() { if (!bot) return; bot.textContent = cerca ? "Ver todo" : D.foto2 ? (abierto ? "Armar" : D.deslizador) : ""; bot.hidden = !cerca && !D.foto2; }
    var f2 = null, puntos = [], ficha = el("div", "esc-ficha"), abierto = false;
    function mover(si) { abierto = si; hero.classList.toggle("esc-abierto", si); rotulo(); }
    D.zonas.forEach(function (z) {
      var b = el("button", "esc-punto" + (z.x > 62 ? " esc-izq" : "")); b.type = "button"; b.style.left = z.x + "%"; b.style.top = z.y + "%"; b.appendChild(el("i")); b.appendChild(el("span", "", z.t));
      b.addEventListener("click", function (e) { e.stopPropagation(); if (cerca === z) camara(null); else { elegir(z); camara(z); } }); puntos.push(b); piso.appendChild(b);
      z.b = b;
    });
    /* El rótulo de la pieza va donde no tape a otro punto. */
    function lado(b) {
      var t = b.querySelector("span"), W = cam.offsetWidth, L = [b.classList.contains("esc-izq") ? "esc-izq" : "", b.classList.contains("esc-izq") ? "" : "esc-izq", "esc-sobre", "esc-bajo"], r = lienzo.getBoundingClientRect(), c = cam.getBoundingClientRect(), x0 = r.left - c.left, x1 = x0 + r.width, w = t.offsetWidth, h = t.offsetHeight; if (!w || !W) return;
      var ok = L.filter(function (q) { var x = b.offsetLeft + 22, y = b.offsetTop + 22, i = q === "esc-izq" ? x - 12 - w : q ? x - w / 2 : x + 12, a = q === "esc-sobre" ? y - 14 - h : q === "esc-bajo" ? y + 14 : y - h / 2; return i >= x0 && i + w <= x1 && !puntos.some(function (o) { if (o === b) return false; var u = o.offsetLeft + 22, v = o.offsetTop + 22; return u > i - 14 && u < i + w + 14 && v > a - 14 && v < a + h + 14; }); })[0];
      if (ok == null) return; ["esc-izq", "esc-sobre", "esc-bajo"].forEach(function (q) { b.classList.toggle(q, q === ok); });
    }
    function elegir(z) { E.zona = z.id; puntos.forEach(function (p) { p.setAttribute("aria-pressed", String(p === z.b)); }); if (!cerca) lado(z.b); [].forEach.call(ficha.children, function (c) { c.setAttribute("aria-pressed", String(c.z === z)); if (c.z === z && ficha.scrollTo) ficha.scrollTo({ left: c.offsetLeft - ficha.clientWidth / 2 + c.offsetWidth / 2, behavior: "smooth" }); }); info.textContent = z.d || ""; enlace(); if (f2 && !abierto) mover(true); }
    var info = el("p", "esc-info"); ficha.className = "esc-fila esc-t-opciones";
    D.zonas.forEach(function (z) { var b = el("button", "esc-op"); b.type = "button"; b.z = z; b.appendChild(el("span", "", z.t)); b.addEventListener("click", function () { elegir(z); camara(z); }); ficha.appendChild(b); });
    mando.appendChild(ficha); mando.appendChild(info);
    var bot = el("button", "esc-otra esc-ver"); bot.type = "button"; sec.appendChild(bot); bot.addEventListener("click", function () { if (cerca) camara(null); else mover(!abierto); }); rotulo();
    lienzo.addEventListener("click", function () { if (cerca) camara(null); }); window.addEventListener("resize", function () { if (cerca) camara(cerca); });
    if (D.foto2) {
      foto(D.foto2, function (i) { f2 = i; i.className = "esc-f2"; i.alt = ""; cam.insertBefore(i, cam.children[1] || null); setTimeout(function () { mover(true); }, quieto ? 0 : 900); });
    } else hero.classList.add("esc-abierto");
    if (D.zonas[0]) elegir(D.zonas[0]);
  }

  /* RECORRIDO (22-dic-2026; Midwar: «movían a través del edificio, cliqueaban y salía el departamento»). Tres paradas y una cámara:
     fachada de noche → maqueta del departamento → ambiente. Donde pasa el dedo se prenden las luces; al tocar, la cámara entra. */
  function recorrido() {
    var R = D.rec, capas = {}, ahora = null, piso = null, viajando = false, yendo = false, dado = null, luego = null;
    var pie = el("div", "esc-ir"), atras = el("button", "esc-otra esc-ver esc-atras", R.atras); atras.type = "button"; atras.hidden = true; sec.appendChild(atras); sec.appendChild(pie);
    var viejo = lienzo.querySelector(".esc-plano");
    function capa(n, tipo) {
      if (capas[n]) return capas[n]; var c = el("div", "esc-capa esc-c-" + tipo), h = el("div", "esc-plano"), i = new Image(); i.alt = ""; i.draggable = false; i.src = dir + n + ".webp"; h.appendChild(i); c.appendChild(h); c.hidden = true; lienzo.appendChild(c);
      return (capas[n] = { n: n, c: c, h: h, i: i, tipo: tipo, x: 0 });
    }
    function lista(k, f) { if (k.i.complete) f(); else { var t = setTimeout(function () { sec.classList.add("esc-espera"); }, 250), z = function () { if (!t) return; clearTimeout(t); t = 0; sec.classList.remove("esc-espera"); f(); }; k.i.onload = z; k.i.onerror = z; } } // una foto que no carga no deja la portada trabada
    /* Mirar alrededor: el plano es más ancho que la pantalla y se arrastra de costado. */
    function tope(k) { return Math.max(0, (k.h.offsetWidth - k.c.clientWidth) / 2); }
    function correr(k, x) { var m = tope(k); k.x = Math.max(-m, Math.min(m, x)); k.h.style.setProperty("--x", k.x + "px"); }
    function arrastra(k) {
      var a = null; k.c.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; a = [e.clientX, k.x, 0]; k.toco = true; });
      k.c.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" && !e.buttons) a = null; if (!a) return; a[2] = Math.max(a[2], Math.abs(e.clientX - a[0])); if (a[2] > 5) { hero.classList.add("esc-tocado"); k.h.style.transition = "none"; correr(k, a[1] + (e.clientX - a[0]) * 1.15); k.h.style.setProperty("--g", Math.max(-1, Math.min(1, (e.clientX - a[0]) / 160))); } });
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { k.c.addEventListener(n, function () { if (a) { k.h.style.transition = ""; k.h.style.setProperty("--g", 0); } a = null; }); });
    }
    /* La cámara: la parada de donde sale crece hacia el punto tocado y se va en movimiento; la siguiente llega frenando. */
    function viaje(k, p, vuelve, f) {
      if (viajando || k === ahora) return; viajando = true; hero.classList.add("esc-viaje"); var v = ahora; ahora = k;
      lista(k, function () {
        k.c.hidden = false; lienzo.appendChild(k.c); var fin = function () { if (v) v.c.hidden = true; viajando = false; hero.classList.remove("esc-viaje"); if (f) f(); if (luego) { var g = luego; luego = null; g(); } };
        if (!v || quieto || !k.c.animate) return fin();
        var o = p ? p[0] + "% " + p[1] + "%" : "50% 50%"; (vuelve ? k : v).c.style.transformOrigin = o; (vuelve ? v : k).c.style.transformOrigin = "50% 50%";
        if (vuelve) lienzo.insertBefore(k.c, v.c); else lienzo.insertBefore(k.c, null);
        var s = v.tipo === "fachada" || (vuelve && k.tipo === "fachada") ? 5.2 : 3;
        if (!vuelve) { v.c.animate([{ transform: "scale(1)", filter: "blur(0)", easing: "cubic-bezier(.6,0,.9,.5)" }, { transform: "scale(" + s + ")", filter: "blur(3px)" }], { duration: 820, fill: "none" });
          k.c.animate([{ opacity: 0, transform: "scale(.62)", filter: "blur(5px)", offset: 0 }, { opacity: 0, transform: "scale(.62)", filter: "blur(5px)", offset: .42, easing: "cubic-bezier(.1,.7,.2,1)" }, { opacity: 1, filter: "blur(0)", offset: .66 }, { opacity: 1, transform: "scale(1)", filter: "blur(0)", offset: 1 }], { duration: 1350 }).onfinish = fin; }
        else { k.c.animate([{ transform: "scale(" + s + ")", filter: "blur(3px)", easing: "cubic-bezier(.1,.6,.2,1)" }, { transform: "scale(1)", filter: "blur(0)" }], { duration: 950 }); v.c.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.6)" }], { duration: 420, fill: "forwards" }).onfinish = function (e) { setTimeout(function () { fin(); e.target.cancel(); }, 540); }; }
      });
    }
    function decir(t) { titular.textContent = t; }
    function chips(l, on) {
      pie.innerHTML = ""; l.forEach(function (a) { var b = el("button", "", a.t); b.type = "button"; b.setAttribute("aria-pressed", String(a.id === on)); b.addEventListener("click", function () { ambiente(a); }); pie.appendChild(b); });
      var s = pie.querySelector('[aria-pressed="true"]'); if (s && pie.scrollTo) pie.scrollTo({ left: s.offsetLeft - pie.clientWidth / 2 + s.offsetWidth / 2, behavior: "smooth" });
    }

    /* 1. La fachada */
    var F = capa(R.fachada, "fachada"), luz = null, tag = el("button", "esc-tag"), num = el("b"), tx = el("span"), t1 = el("strong"), t2 = el("em"); tag.type = "button"; tx.appendChild(t1); tx.appendChild(t2); tag.appendChild(num); tag.appendChild(tx); F.h.appendChild(tag);
    /* Con el dedo, el rótulo va fijo abajo: flotando tapaba las ventanas de al lado y el toque entraba a otra. Con mouse, flota junto a lo que se señala. */
    var mq = window.matchMedia("(max-width:899px),(hover:none)");
    function ancla() { var f = mq.matches; hero.classList.toggle("esc-fijo", f); (f ? sec : F.h).appendChild(tag); if (piso) prender(piso, 1); }
    if (R.luces) { luz = new Image(); luz.src = dir + R.luces + ".webp"; luz.alt = ""; luz.className = "esc-luz"; F.h.appendChild(luz); }
    var zonas = R.zonas.map(function (z) {
      var b = el("button", "esc-zona"); b.type = "button"; b.style.cssText = "left:" + z.x + "%;top:" + z.y + "%;width:" + z.w + "%;height:" + z.h + "%"; b.setAttribute("aria-label", (z.n ? R.prefijo + z.n + ", " : "") + z.t + ". Entrar");
      b.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" && z !== piso && !viajando && !yendo && (e.movementX || e.movementY)) mirar(z); }); b.addEventListener("focus", function () { if (!viajando && !yendo && ahora === F) mirar(z); }); b.addEventListener("click", function () { entrar(z); }); F.h.appendChild(b); z.b = b; return z;
    });
    /* La etiqueta va al centro de lo tocado, pero nunca se sale de la pantalla. */
    function centro(z) { var h = F.h.offsetWidth, c = F.c.clientWidth, m = z.x + z.w / 2, i = (h - c) / 2, t = (tag.offsetWidth || 170) / 2 + 10; return h && c > 2 * t ? Math.max(i + t, Math.min(i + c - t, h * m / 100)) / h * 100 : m; }
    /* Pasar por encima solo prende la luz; lo elegido (y el mensaje) cambia al tocar. */
    function mirar(z) { hero.classList.add("esc-tocado"); prender(z, 1); }
    F.c.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && dado && ahora === F && !viajando && !yendo) prender(dado, 1); });
    function prender(z, muestra) {
      if (z.va && (!muestra || z === zonas[R.arranca || 0])) R.ambientes.forEach(function (q) { if (q.id === z.va) (new Image()).src = dir + q.f + ".webp"; });
      piso = z; if (!muestra) hero.classList.add("esc-tocado"); zonas.forEach(function (q) { q.b.classList.toggle("es-on", q === z); });
      if (luz) luz.style.clipPath = "inset(" + z.y + "% " + (100 - z.x - z.w) + "% " + (100 - z.y - z.h) + "% " + z.x + "%)";
      num.textContent = z.n || ""; num.hidden = !z.n; t1.textContent = z.t; t2.textContent = hero.classList.contains("esc-fijo") ? R.lista || D.titular : "Toque para entrar"; tag.style.left = centro(z) + "%"; tag.style.top = (z.y > 68 ? z.y : z.y + z.h) + "%"; tag.classList.toggle("es-arriba", z.y > 68);
      if (!muestra) { dado = z; E.lugar = z.m; for (var k in z.pone || {}) poner(k, z.pone[k]); enlace(); }
    }
    function entrar(z) { if (viajando || yendo) return; yendo = true; prender(z); setTimeout(function () { yendo = false; if (R.maqueta) abrirMaqueta(z); else ambiente(R.ambientes.filter(function (a) { return a.id === z.va; })[0], [z.x + z.w / 2, z.y + z.h / 2]); }, quieto ? 0 : 260); }
    function enPantalla(k, x, y) { var h = k.h.getBoundingClientRect(), c = k.c.getBoundingClientRect(); return [(h.left - c.left + h.width * x / 100) / c.width * 100, (h.top - c.top + h.height * y / 100) / c.height * 100]; }
    tag.addEventListener("click", function () { if (piso) entrar(piso); });

    /* La obra crece: la barra descubre, de abajo hacia arriba, primero el casco y luego la casa terminada. */
    var et = (R.etapas || []).map(function (n) { var i = new Image(); i.src = dir + n + ".webp"; i.alt = ""; i.className = "esc-etapa"; F.h.insertBefore(i, zonas[0].b); return i; });
    function crecer(v) {
      if (!et.length) return; var corte = function (q) { return "inset(0 0 " + Math.max(0, Math.min(100, q * 108 - 4)) + "% 0)"; };
      et[0].style.clipPath = corte(v / 50); et[1].style.clipPath = corte(v / 50 - 1); et[0].style.zIndex = 2; et[1].style.zIndex = 1;
      et[0].hidden = v >= 50; et[1].hidden = v >= 100; hero.classList.toggle("esc-creciendo", v < 100); if (ahora === F) decir(v >= 100 ? R.lista : v < 8 ? R.inicio || "El terreno" : v < 50 ? "Levantando la estructura" : v < 60 ? "Casco terminado"  : "Acabados"); if (v >= 100 && ahora === F && !piso) { dado = zonas[R.arranca || 0]; prender(dado, 1); }
    }
    oyentes.push(function (_, id) { if (id === "avance") { if (ahora !== F && ahora) atras.click(); crecer(E.avance); } if (R.elige && id === R.elige) { var a = R.ambientes.filter(function (q) { return q.id === E[id]; })[0]; if (ahora === F) { if (!yendo && dado && dado.va !== E[id]) { dado = zonas.filter(function (z) { return z.va === E[id]; })[0] || dado; prender(dado, 1); E.lugar = dado.m; enlace(); } } else if (a && ahora && ahora.a !== a) ambiente(a); } });

    /* 2. La maqueta */
    var M = null;
    function abrirMaqueta(z, vuelve) {
      if (!M) { M = capa(R.maqueta, "maqueta"); arrastra(M); R.ambientes.forEach(function (a) { if (a.x == null) return; var b = el("button", "esc-punto esc-pin"); b.type = "button"; b.style.left = a.x + "%"; b.style.top = a.y + "%"; b.appendChild(el("i")); b.appendChild(el("span", "", a.t)); b.addEventListener("click", function () { ambiente(a, null, true); }); M.h.appendChild(b); }); }
      var p = vuelve ? enPantalla(M, vuelve.x, vuelve.y) : enPantalla(F, z.x + z.w / 2, z.y + z.h / 2);
      viaje(M, p, !!vuelve, function () { atras.hidden = false; atras.textContent = R.atras; decir(z.n ? R.prefijo + z.n : R.dentro); boton(); chips(R.ambientes); hero.setAttribute("data-parada", "maqueta"); R.ambientes.forEach(function (a) { capa(a.f, "ambiente"); }); });
    }

    /* 3. El ambiente */
    function ambiente(a, desde, deMaqueta) {
      if (!a) return; if (viajando) { luego = function () { if (ahora !== F) ambiente(a); }; return; } var k = capa(a.f, "ambiente"); if (!k.lista) { k.lista = true; arrastra(k); }
      var p = desde ? enPantalla(F, desde[0], desde[1]) : ahora === M && a.x != null ? enPantalla(M, a.x, a.y) : null; correr(k, 0); if (ahora !== F && k !== ahora) { decir(a.r || a.t); chips(R.ambientes, a.id); }
      viaje(k, p, false, function () { k.a = a; atras.hidden = false; atras.textContent = R.maqueta ? "Ver plano" : R.atras; boton(); decir(a.r || a.t); chips(R.ambientes, a.id); hero.setAttribute("data-parada", "ambiente"); for (var q in a.pone || {}) poner(q, a.pone[q]);
        if (!k.vio && !k.toco && !quieto && tope(k) > 30) { k.vio = true; k.h.style.transition = "transform 1.6s cubic-bezier(.4,0,.3,1)"; correr(k, -tope(k) * .45); setTimeout(function () { if (k.toco) return; correr(k, 0); setTimeout(function () { if (!k.toco) k.h.style.transition = ""; }, 1600); }, 1500); } });
    }
    atras.addEventListener("click", function () {
      if (ahora === F) return; if (viajando) { luego = function () { atras.click(); }; return; } if (ahora !== M && M) return abrirMaqueta(piso, ahora.a && ahora.a.x != null ? ahora.a : { x: 50, y: 50 });
      var z = piso || zonas[0], va = ahora.a && ahora.a.id; if (!R.maqueta && va && z.va !== va) z = zonas.filter(function (q) { return q.va === va; })[0] || z; dado = z; E.lugar = z.m; prender(z, 1); enlace(); atras.hidden = true; pie.innerHTML = ""; decir(""); viaje(F, enPantalla(F, z.x + z.w / 2, z.y + z.h / 2), true, function () { decir(R.lista && E.avance >= 100 ? R.lista : D.titular); hero.setAttribute("data-parada", "fachada"); });
    });

    function boton() { hero.style.setProperty("--esc-b", atras.offsetWidth + "px"); }
    window.addEventListener("resize", function () { for (var n in capas) if (!capas[n].c.hidden) correr(capas[n], capas[n].x); if (piso && !viajando) prender(piso, 1); });
    if (mq.addEventListener) mq.addEventListener("change", ancla);
    /* Muestra: al entrar, las luces suben piso por piso y se quedan en uno. */
    lista(F, function () {
      F.c.hidden = false; if (viejo) viejo.remove(); ahora = F; hero.setAttribute("data-parada", "fachada"); var fin = zonas[R.arranca || 0], i = 0; dado = fin; ancla(); if (R.maqueta) (new Image()).src = dir + R.maqueta + ".webp";
      if (et.length) { if (quieto) { crecer(100); return prender(fin, 1); } var t0 = null, barra = mando.querySelector('input[type="range"]'), toco = false; barra.addEventListener("pointerdown", function () { toco = true; hero.classList.add("esc-tocado"); }); crecer(0); decir(D.titular);
        return void setTimeout(function () { requestAnimationFrame(function sube(t) { if (toco || ahora !== F) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / 3400); poner("avance", Math.round(k * 100)); if (k < 1) requestAnimationFrame(sube); else prender(fin, 1); }); }, 900); }
      if (quieto) return prender(fin, 1); (function sube() { if (hero.classList.contains("esc-tocado") || ahora !== F) return; if (i >= zonas.length) return prender(fin, 1); prender(zonas[i++], 1); if (zonas[i - 1] === fin && i > 1) return; setTimeout(sube, 130); })();
    });
  }

  /* Una palabra larga con letra ancha no se sale de su columna. */
  var h1 = hero.querySelector(".esc-h1");
  function caber() { h1.style.fontSize = ""; var w = h1.clientWidth, n = h1.scrollWidth; if (w && n > w + 1) h1.style.fontSize = Math.floor(parseFloat(getComputedStyle(h1).fontSize) * w / n * 98) / 100 + "px"; }
  if (h1) { caber(); window.addEventListener("resize", caber); if (d.fonts) d.fonts.ready.then(caber); window.addEventListener("load", caber); }

  armarControles(); enlace();
  if (D.ayuda) { var a = el("p", "esc-ayuda", D.ayuda); sec.appendChild(a); }
  ({ limpiar: limpiar, probar: colocar, partes: partes, foto: fotos, recorrido: recorrido })[D.motor]();
})();
