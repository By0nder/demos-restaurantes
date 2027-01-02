(function () {
"use strict";
var sec = document.getElementById("edificio");
var fuente = document.getElementById("ed-datos");
if (!sec || !fuente || sec.getAttribute("data-ed-listo")) return;
sec.setAttribute("data-ed-listo", "1");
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
var m2t = function (n, d) { var f = (d || D.dec) === 2 ? 100 : 10; return String(Math.round(n * f) / f); };
var dormT = function (d) { return d === 0 ? "Monoambiente" : d === 1 ? "1 dormitorio" : d + " dormitorios"; };
var pisoT = function (p) { return (D.pn && D.pn[p]) || "Piso " + p; };
var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
var chip = function (e) { return '<span class="ed-chip-est ed-' + e + '">' + EST[e] + "</span>"; };
var ICO_WA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.5 0-.1-.6-1.6-.9-2.1-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8z"/></svg>';
function mensaje(u) {
var t = D.tipologias[u.t] || {};
var p = u.e === "disponible" ? D.mensajes.separar : u.e === "separado" ? D.mensajes.separado : D.mensajes.vendido;
return D.saludo + p.replace(/\{numero\}/g, u.n).replace(/\{dorm\}/g, dormT(u.d).toLowerCase()).replace(/\{m2\}/g, m2t(u.m2)).replace(/\{precio\}/g, plata(u.pr)).replace(/\{tipo\}/g, t.nombre || "");
}
function enlaceWa(u) { return D.wsp ? "https://wa.me/" + D.wsp + "?text=" + encodeURIComponent(mensaje(u)) : D.mu ? "#dpto-" + u.n : ""; }
function avisarMensaje(e, n) { if (!D.mu) return; e.preventDefault(); sec.dispatchEvent(new CustomEvent("ed-mensaje", { detail: { u: porN[n], texto: mensaje(porN[n]) } })); }
var deEjemplo = function (u) { var t = D.tipologias[u.t] || {}; return D.mu ? " · " + esc(t.np || D.mu.precio) : ""; };
var precioMu = function (u) { return ((D.tipologias[u.t] || {}).np ? "{precio} de ejemplo" : D.mu.barra).replace("{precio}", plata(u.pr)); };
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
function compacto() { return (lienzo && lienzo.clientWidth < 560) || ultimoTipo === "touch" || ultimoTipo === "pen" || (D.mu && chica()); }
function chica() { return window.matchMedia("(max-width:899px)").matches; }
function htmlBarra(u) {
if (D.mu) return '<span class="ed-barra-txt"><span class="ed-barra-1"><span><i class="ed-punto ed-' + u.e + '" aria-hidden="true"></i> <b>Dpto. ' + esc(u.n) + "</b></span><span>· " +
(u.d === 0 ? "Monoambiente" : u.d + "\u00a0dorm.") + "</span><span>· " + m2t(u.m2) + "\u00a0m²</span></span><span>" +
(u.e === "disponible" ? esc(precioMu(u)).replace(plata(u.pr), "<b>$&</b>") : EST[u.e] + " en este ejemplo") +
'</span></span><button type="button" class="ed-barra-btn" data-ed-abrir="' + esc(u.n) + '">Ver plano →</button>';
return '<span class="ed-barra-txt"><span><i class="ed-punto ed-' + u.e + '" aria-hidden="true"></i> <b>Dpto. ' + esc(u.n) + "</b> · " +
(u.e === "vendido" ? "Vendido" : u.e === "separado" ? "Separado" : "<b>" + plata(u.pr) + "</b>") + "</span><span>" +
(u.d === 0 ? "Monoambiente" : u.d + "\u00a0dorm.") + " · " + m2t(u.m2) + "\u00a0m² · " + pisoT(u.p).replace(" ", "\u00a0") +
'</span></span><button type="button" class="ed-barra-btn" data-ed-abrir="' + esc(u.n) + '">Ver plano →</button>';
}
function htmlTip(u, conBoton) {
var t = D.tipologias[u.t] || {};
return (conBoton ? '<button type="button" class="ed-tip-x" data-ed-tipx aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' : "") +
'<div class="ed-tip-cab"><span class="ed-tip-n">Dpto. ' + esc(u.n) + "</span>" + chip(u.e) + "</div>" +
'<div class="ed-tip-l">' + pisoT(u.p) + " · " + dormT(u.d) + (u.b ? " · " + u.b + (u.b === 1 ? " baño" : " baños") : "") + "</div>" +
'<div class="ed-tip-l">' + m2t(u.m2) + " m² techados" + (u.mb ? " + " + m2t(u.mb) + " m² de balcón" : "") + (u.v ? " · " + esc(u.v) : "") + "</div>" +
(u.e === "vendido" ? '<div class="ed-tip-p">Vendido<small>' + esc(t.nombre || "") + "</small></div>"
: '<div class="ed-tip-p">' + plata(u.pr) + "<small>" + plata(u.pr / u.m2) + " por m²" + deEjemplo(u) + "</small></div>") +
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
if (cl.width < 420) {
x = (cl.width - tw) / 2;
y = bb.top - cl.top - th - 10;
if (y < margen) y = bb.bottom - cl.top + 10;
} else {
var derecha = bb.right - cl.left + 12, izquierda = bb.left - cl.left - tw - 12;
y = bb.top - cl.top + bb.height / 2 - th / 2;
if (derecha + tw <= cl.width - margen) x = derecha;
else if (izquierda >= margen) x = izquierda;
else {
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
'<div class="ed-f-l">' + pisoT(u.p) + " · " + esc(t.nombre || "") + "</div>" +
'<div class="ed-f-l">' + dormT(u.d) + (u.b ? " · " + u.b + (u.b === 1 ? " baño" : " baños") : "") + " · " + m2t(u.m2) + " m²" + (u.mb ? " + " + m2t(u.mb) + " m² de balcón" : "") + "</div>" +
(u.e === "vendido" ? '<div class="ed-f-p">Vendido</div>' : '<div class="ed-f-p">' + plata(u.pr) + "<small>" + plata(u.pr / u.m2) + " / m²" + deEjemplo(u) + "</small></div>") +
'<div class="ed-f-bt"><button type="button" class="ed-btn ed-btn-' + (u.e === "disponible" ? "2" : "1") + '" data-ed-abrir="' + esc(u.n) + '">Ver plano y 3D</button>' +
(wa && u.e === "disponible" ? '<a class="ed-btn ed-btn-wa" href="' + esc(wa) + '"' + (D.mu ? ' data-ed-msg="' + esc(u.n) + '">' : ' target="_blank" rel="noopener">') + ICO_WA + "Separar por WhatsApp</a>" : "") + "</div>";
if (D.mu) sec.dispatchEvent(new CustomEvent("ed-ficha", { detail: { u: u, ficha: ficha } }));
}
polis.forEach(function (p) {
var n = p.getAttribute("data-n");
p.addEventListener("pointerdown", function (e) { ultimoTipo = e.pointerType || "mouse"; });
p.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !fijo) mostrar(n, false); });
p.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !fijo) ocultar(); });
p.addEventListener("click", function (e) {
e.preventDefault();
if (ultimoTipo === "mouse") { fijo = null; abrir(n); return; }
if (fijo === n) { abrir(n); return; }
fijo = n;
mostrar(n, true);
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
if (fijo && !D.mu && !e.target.closest(".ed-tip") && !e.target.closest(".ed-u")) soltar();
});
window.addEventListener("resize", function () { if (activo && !tip.hidden && !tip.classList.contains("ed-compacta")) ubicarTip(porN[activo]); });
document.addEventListener("keydown", function (e) { if (e.key === "Tab") ultimoTipo = "mouse"; });
sec.addEventListener("click", function (e) {
var b = e.target.closest(".ed-ficha [data-ed-abrir]");
if (b) abrir(b.getAttribute("data-ed-abrir"));
b = e.target.closest(".ed-ficha [data-ed-msg]");
if (b) { abrir(b.getAttribute("data-ed-msg")); avisarMensaje(e, b.getAttribute("data-ed-msg")); }
});
minis.forEach(function (m) {
var n = m.getAttribute("data-n");
m.addEventListener("click", function (e) { e.preventDefault(); abrir(n); });
m.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !fijo) { marcar(n); pintarFicha(porN[n]); } });
m.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !fijo) marcar(activo); });
});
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
var modal = $("[data-ed-modal]");
var vistaPlano = $('[data-ed-vista="plano"]');
var vistaFotos = $('[data-ed-vista="fotos"]');
var escena = $("[data-ed-escena]");
var pestFotos = $('[data-ed-pest="fotos"]');
var actual = null, maquetaDe = null, giro = null;
if (modal && modal.parentNode !== document.body) document.body.appendChild(modal);
function pestana(cual) {
$$("[data-ed-pest]", modal).forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-ed-pest") === cual)); });
$$("[data-ed-vista]", modal).forEach(function (v) { v.hidden = v.getAttribute("data-ed-vista") !== cual; });
if (cual === "3d" && actual) armarMaqueta(D.tipologias[actual.t]);
if (cual !== "3d" && giro) giro.parar();
}
$$("[data-ed-pest]", modal).forEach(function (b) { b.addEventListener("click", function () { pestana(b.getAttribute("data-ed-pest")); }); });
var mayus = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
function abrir(n) {
var u = porN[n];
if (!u || !modal) return;
fijo = null; ocultar();
actual = u;
var t = D.tipologias[u.t] || {};
$("[data-ed-m-sup]", modal).textContent = pisoT(u.p) + " · " + (t.nombre || "") + (u.v ? " · Vista " + u.v.toLowerCase() : "");
$("[data-ed-m-tit]", modal).innerHTML = "Departamento " + esc(u.n) + " " + chip(u.e);
$("[data-ed-pcab]", modal).textContent = u.e === "vendido" ? "" : D.mu ? precioMu(u) + " · " + m2t(u.m2) + "\u00a0m²" : plata(u.pr) + " · " + m2t(u.m2) + " m²";
var tpl = document.getElementById("ed-plano-" + u.t);
vistaPlano.innerHTML = tpl ? tpl.innerHTML : '<p style="padding:1rem">Plano a pedido.</p>';
var imgs = t.imgs || [];
pestFotos.hidden = !imgs.length;
vistaFotos.innerHTML = imgs.map(function (im) { return '<figure><img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="lazy" decoding="async">' + (im.pie ? "<figcaption>" + esc(im.pie) + "</figcaption>" : "") + "</figure>"; }).join("");
var filas = [
[D.mu ? "Área" : "Área techada", m2t(u.m2) + " m²"],
u.mb ? ["Balcón", m2t(u.mb) + " m²"] : null,
["Dormitorios", u.d === 0 ? "Monoambiente" : String(u.d)],
["Baños", String(u.b || "—")],
u.v ? ["Vista", u.v] : null,
u.e !== "vendido" ? [D.mu ? "Por m² (ejemplo)" : "Precio por m²", plata(u.pr / u.m2)] : ["Piso", String(u.p)],
].filter(Boolean);
$("[data-ed-datos]", modal).innerHTML = filas.map(function (f) { return "<div><dt>" + f[0] + "</dt><dd>" + esc(f[1]) + "</dd></div>"; }).join("");
$("[data-ed-precio]", modal).innerHTML = u.e === "vendido" ? "Vendido<small>Le mostramos uno parecido que siga libre.</small>" : plata(u.pr) + "<small>" + (u.e === "separado" ? "Separado por otro comprador: puede quedar libre." + (D.mu ? " " + esc(mayus(t.np || D.mu.precio)) + "." : "") : D.mu ? esc(mayus(t.np || D.mu.precio)) : "Precio de preventa") + "</small>";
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
try { if (history.state && history.state.edDpto) history.back(); } catch (e) {}
var p = actual && poligonoDe(actual.n);
if (p && ultimoTipo === "mouse") try { p.focus({ preventScroll: true }); } catch (e) {}
});
window.addEventListener("popstate", function () { if (modal.open && !(history.state && history.state.edDpto)) modal.close(); });
modal.addEventListener("click", function (e) { if (e.target === modal) cerrar(); });
$("[data-ed-cerrar]", modal).addEventListener("click", cerrar);
if (D.mu) $("[data-ed-separar]", modal).addEventListener("click", function (e) { avisarMensaje(e, actual.n); });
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
function tramos(c, hu) {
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
function corto(s) { return D.mu ? s.replace(/^Dormitorio /, "Dorm. ").replace(/^Dorm\. p/, "P").replace(/^(Baño) p.*/, "$1").replace(/^Lavandería$/, "Lavand.").replace(/^Sala-comedor$/, "Sala") : s.replace(/\s.*/, ""); }
function armarMaqueta(t) {
if (!t || !t.plano || !escena) return;
if (maquetaDe === t) { if (giro) giro.seguir(); return; }
maquetaDe = t;
var P = t.plano, W = P.w, H = P.h;
var ancho = escena.clientWidth || 600, alto = escena.clientHeight || 360;
var diag = Math.sqrt(W * W + H * H);
var s = D.mu ? Math.min(ancho / (diag * 1.05), alto / (diag * 0.63 + 1.75)) : Math.min(ancho / (Math.max(W, H) * 1.18), alto / (Math.max(W, H) * 0.95));
var hMuro = 1.05 * s, hBaranda = 1.0 * s, hueco = 0.06;
var rotulos = [];
var html = ['<div class="ed-3d-base" style="left:' + (-0.3 * s) + "px;top:" + (-0.3 * s) + "px;width:" + ((W + 0.6) * s) + "px;height:" + ((H + 0.6) * s) + 'px;transform:translateZ(-2px)"></div>'];
P.a.forEach(function (a) {
var nombre = a[0], tipo = a[1], x = a[2], y = a[3], w = a[4], h = a[5];
var area = w * h;
var tope = Math.min(15, Math.min(w, h) * s / (D.mu ? 4.2 : 5.2)), texto = nombre, fs = tope;
var cabe = function (t) { return (0.84 * w * s) / (Math.max(t.length, 1) * 0.6); };
fs = Math.min(fs, cabe(texto));
if (fs < 9 && (D.mu || /\s/.test(texto))) { texto = corto(texto); fs = Math.min(tope, cabe(texto)); }
var conRotulo = !a[7] && texto && fs >= 7;
html.push('<div class="ed-3p ' + tipo + '" style="left:' + x * s + "px;top:" + y * s + "px;width:" + w * s + "px;height:" + h * s + 'px"></div>');
if (conRotulo) rotulos.push('<div class="ed-3r" style="left:' + x * s + "px;top:" + y * s + "px;width:" + w * s + "px;height:" + h * s + "px;font-size:" + Math.max(7, fs) + "px;transform:translateZ(" + Math.round(hMuro + 3) + 'px)"><span>' + esc(texto) + (area >= 2.2 && !(D.mu && fs < 9) ? "<small>" + m2t(area, 1) + " m²</small>" : "") + "</span></div>");
var L = lados(a);
Object.keys(L).forEach(function (lado) {
if (a[6].indexOf(lado) >= 0 || abiertoPorVecino(a, lado, P.a)) return;
var c = L[lado];
var borde = (lado === "o" && Math.abs(c[0]) < 0.02) || (lado === "e" && Math.abs(c[0] - W) < 0.02) || (lado === "n" && Math.abs(c[1]) < 0.02) || (lado === "s" && Math.abs(c[1] - H) < 0.02);
var ventanal = (a[8] || "").indexOf(lado) >= 0;
var vidrio = ((tipo === "balcon" || tipo === "terraza") && borde) || ventanal;
var hh = vidrio && !ventanal ? hBaranda : hMuro;
var cls = "ed-3m" + (vidrio ? " vidrio" : borde ? " ext" : "");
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
function lejos() { var r = incl * Math.PI / 180; return Math.min(1, 0.95 * alto / ((diag * Math.cos(r) * 1.13 + 2.1 * Math.sin(r)) * s)).toFixed(3); }
function pintar() { mundo.style.transform = "translate(-50%,-46%) " + (D.mu ? "scale(" + lejos() + ") " : "") + "rotateX(" + incl + "deg) rotateZ(" + rot + "deg)"; }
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
var lista = $("[data-ed-lista]");
if (lista && "IntersectionObserver" in window) {
new IntersectionObserver(function (es) { document.documentElement.classList.toggle("ed-lista-vista", es[0].isIntersecting); }, { rootMargin: "0px 0px -15% 0px" }).observe(lista);
}
if (D.mu) sec.edificio = {
unidades: D.unidades, porN: porN, modal: modal, poligonoDe: poligonoDe, minis: minis, aplicar: aplicar, abrir: abrir, cerrar: cerrar, marcar: marcar,
elegir: function (n) { soltar(); if (chica()) { fijo = n; mostrar(n, true); } else { marcar(n); pintarFicha(porN[n]); } },
actual: function () { return actual && actual.n; },
};
var m = /^#dpto-(.+)$/.exec(location.hash || "");
if (m && porN[decodeURIComponent(m[1])]) {
try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
setTimeout(function () { abrir(decodeURIComponent(m[1])); }, 300);
}
})();
(function () {
"use strict";
var sec = document.getElementById("edificio"), ed = sec && sec.edificio, M = window.MU || {};
if (!ed || !ed.modal) return;
var raiz = document.documentElement, modal = ed.modal;
var $ = function (s, r) { return (r || document).querySelector(s); };
var chico = window.matchMedia("(max-width:899px)");
var enFicha = null;
sec.addEventListener("ed-ficha", function (e) {
var u = e.detail.u, tpl = document.getElementById("ed-plano-" + u.t);
enFicha = u.n;
if (tpl) {
var b = document.createElement("button");
b.type = "button"; b.className = "mu-plano";
b.setAttribute("data-ed-abrir", u.n);
b.setAttribute("aria-label", "Ver el plano de ejemplo del departamento " + u.n);
b.innerHTML = tpl.innerHTML + "<small>Plano de ejemplo</small>";
var s = b.firstElementChild, t = s && s.querySelector("title");
if (t) t.remove();
if (s) {
s.setAttribute("aria-hidden", "true"); s.removeAttribute("aria-labelledby"); s.removeAttribute("role");
Array.prototype.forEach.call(s.querySelectorAll(".ed-cota,.ed-calle,.ed-rot-m2"), function (x) { x.remove(); });
var v = s.viewBox.baseVal;
s.setAttribute("viewBox", [v.x + 0.85, v.y + 0.85, v.width - 1.7, v.height - 1.7].join(" "));
}
e.detail.ficha.appendChild(b);
}
if (u.e === "disponible") {
var p = document.createElement("p");
p.className = "mu-prueba"; p.textContent = "Pruébelo: verá el mensaje que le llegaría a su equipo.";
e.detail.ficha.appendChild(p);
}
});
var lienzo = $(".ed-lienzo", sec);
lienzo.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && enFicha && !chico.matches) ed.marcar(enFicha); });
var afuera = function (n) { return ed.poligonoDe(n).classList.contains("ed-fuera"); };
function alFiltrar() {
if (!enFicha || !afuera(enFicha)) return;
var aqui = ed.porN[enFicha].p, mejor = null, dif = 1e9;
ed.unidades.forEach(function (u) {
var d = Math.abs(u.p - aqui) + (u.e === "disponible" ? 0 : 100);
if (d < dif && !afuera(u.n)) { dif = d; mejor = u.n; }
});
if (mejor) ed.elegir(mejor);
}
sec.addEventListener("click", function (e) { if (e.target.closest(".ed-chip")) alFiltrar(); });
sec.addEventListener("change", alFiltrar);
var caja = $(".ed-m-caja", modal), cuerpo = $(".ed-m-cuerpo", modal), actual = null;
caja.appendChild(document.getElementById("mu-msg").content.cloneNode(true));
var panel = $("[data-mu-msg]", modal), confirmar = $("[data-mu-confirmar]", panel), sigue = $("[data-mu-sigue]", panel);
var enMensaje = function () { return !!(history.state && history.state.edMsg); };
function ocultarPanel() {
if (panel.hidden) return;
panel.hidden = true; cuerpo.hidden = false; cuerpo.style.display = "";
if (modal.open) { caja.scrollTop = 0; try { $("[data-ed-separar]", modal).focus({ preventScroll: true }); } catch (e) {} }
}
function volver() { if (enMensaje()) history.back(); else ocultarPanel(); }
sec.addEventListener("ed-mensaje", function (e) {
actual = e.detail.u;
$("[data-mu-texto]", panel).textContent = e.detail.texto.replace(/S\/ /g, "S/\u00a0").replace(/ m²/g, "\u00a0m²");
$("[data-mu-hora]", panel).textContent = new Date().toLocaleTimeString("es-PE", { hour: "numeric", minute: "2-digit" });
confirmar.hidden = sigue.hidden = actual.e !== "disponible";
cuerpo.style.display = "none"; panel.hidden = false; caja.scrollTop = 0;
try { history.pushState({ edDpto: actual.n, edMsg: 1 }, "", "#dpto-" + actual.n); } catch (er) {}
panel.focus({ preventScroll: true });
});
$("[data-mu-volver]", panel).addEventListener("click", volver);
window.addEventListener("popstate", function () { if (!enMensaje()) ocultarPanel(); });
modal.addEventListener("cancel", function (e) { if (!panel.hidden) { e.preventDefault(); volver(); } });
modal.addEventListener("close", function () {
var dos = enMensaje();
ocultarPanel();
if (dos) try { history.replaceState({}, ""); history.go(-2); } catch (e) {}
}, true);
modal.addEventListener("close", function () { if (ed.actual()) { ed.elegir(ed.actual()); alFiltrar(); } });
var aviso = $("[data-mu-aviso]"), avisoT = $("[data-mu-aviso-t]"), ultimo = null, reloj = 0;
function poner(n, estado) {
var u = ed.porN[n], p = ed.poligonoDe(n), antes = u.e;
u.e = estado;
if (p) {
p.classList.remove("ed-" + antes); p.classList.add("ed-" + estado);
p.setAttribute("aria-label", p.getAttribute("aria-label").replace(/[^,]+$/, " " + estado));
}
ed.minis.forEach(function (m) {
if (m.getAttribute("data-n") !== n) return;
var em = $("em", m);
if (!m.getAttribute("data-precio")) m.setAttribute("data-precio", em.innerHTML);
m.classList.remove("ed-" + antes); m.classList.add("ed-" + estado);
em.innerHTML = estado === "disponible" ? m.getAttribute("data-precio") : "Separado";
});
ed.aplicar(); ed.elegir(n);
}
function cerrarAviso() { aviso.hidden = true; clearTimeout(reloj); }
confirmar.addEventListener("click", function () {
var n = actual.n;
ultimo = n;
ed.cerrar();
var solo = $("[data-ed-solo]", sec), todos = $('.ed-chip[data-dorm=""]', sec);
if (solo && solo.checked) solo.click();
if (todos && afuera(n)) todos.click();
poner(n, "separado");
avisoT.textContent = "Así queda el " + n + " cuando ustedes lo confirman.";
aviso.hidden = false;
clearTimeout(reloj); reloj = setTimeout(cerrarAviso, 20000);
var p = ed.poligonoDe(n);
setTimeout(function () { if (p) { var r = p.getBoundingClientRect(); if (r.top < 60 || r.bottom > aviso.getBoundingClientRect().top - 12) p.scrollIntoView({ block: "center" }); } }, 60);
});
sec.addEventListener("click", function (e) { if (e.target.closest(".ed-u,.ed-mini,.ed-chip,.ed-solo")) cerrarAviso(); });
$("[data-mu-deshacer]").addEventListener("click", function () { if (ultimo) poner(ultimo, "disponible"); ultimo = null; cerrarAviso(); });
if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { raiz.classList.toggle("mu-sin-fachada", !es[0].isIntersecting); if (!es[0].isIntersecting) cerrarAviso(); }, { rootMargin: "-20% 0px -22% 0px" }).observe(lienzo);
var lista = $("[data-ed-lista]", sec), pisos = $(".ed-pisos", lista);
var ver = document.createElement("button");
ver.type = "button"; ver.className = "mu-ver-lista"; ver.setAttribute("aria-expanded", "false");
ver.innerHTML = "<span>Ver la lista de los " + M.total + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';
lista.insertBefore(ver, pisos);
ver.addEventListener("click", function () {
var si = lista.classList.toggle("mu-abierta");
ver.setAttribute("aria-expanded", String(si));
ver.firstChild.textContent = (si ? "Cerrar la lista de los " : "Ver la lista de los ") + M.total;
});
if (M.n && ed.porN[M.n]) {
ed.elegir(M.n);
var p0 = ed.poligonoDe(M.n);
if (p0) { p0.classList.add("mu-late"); p0.addEventListener("animationend", function () { p0.classList.remove("mu-late"); }); }
}
})();
