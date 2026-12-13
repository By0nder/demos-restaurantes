/* Asistente del asesor inmobiliario — demo navegable (13-dic-2026, Kallari).
   Una sola página sin servidor: los datos de ejemplo están en datos.js y se arman en hora de Lima al abrir, para que
   la demo siempre se vea «de hoy». Nada sale a nadie: los botones que en la vida real mandarían algo solo lo explican. */
(() => {
  'use strict';
  const D = window.DATOS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => nb(String(s == null ? '' : s)).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const punto = (t) => (/[.!?]$/.test(t) ? t : t + '.');
  const del = (corto) => corto.replace(/^el /, 'del ').replace(/^la /, 'de la ');
  const NBSP = '\u00a0';
  // Que «S/ 1,900», «10:00 a. m.», «24 h» o «68 m²» nunca se partan al final de una línea.
  const nb = (t) => t.replace(/(S\/|US\$) (?=\d)/g, '$1' + NBSP).replace(/(\d) ([ap])\. m\./g, '$1' + NBSP + '$2.' + NBSP + 'm.').replace(/(\d) (h|m²)(?=[\s.,;:)<]|$)/g, '$1' + NBSP + '$2');
  const prom = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const WA_KALLARI = 'https://wa.me/51941571821?text=Hola%20Jos%C3%A9%2C%20vi%20la%20demo%20del%20asistente%20para%20asesores';
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');

  /* ───────── Fechas (todo en hora de Lima, UTC-5 todo el año) ───────── */
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const Q = new URLSearchParams(location.search);
  const AHORA = (() => {
    const t = new Date(Date.now() - 5 * 36e5);
    const f = Q.get('fecha'); const h = Q.get('hora');
    if (f && /^\d{4}-\d{2}-\d{2}$/.test(f)) { const [y, m, d] = f.split('-').map(Number); t.setUTCFullYear(y, m - 1, d); }
    if (h && /^\d{1,2}:\d{2}$/.test(h)) { const [a, b] = h.split(':').map(Number); t.setUTCHours(a, b, 0, 0); }
    return t;
  })();
  const HOY = AHORA.toISOString().slice(0, 10);
  const MIN = AHORA.getUTCHours() * 60 + AHORA.getUTCMinutes();
  const F = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const iso = (dt) => dt.toISOString().slice(0, 10);
  const sumar = (s, n) => { const d = F(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const dif = (a, b) => Math.round((F(b) - F(a)) / 864e5);
  const dsem = (s) => F(s).getUTCDay();
  const dnum = (s) => +s.slice(8, 10);
  const esFeriado = (s) => !!D.feriados[s];
  const diaDeVisitas = (s) => dsem(s) !== 0 && !esFeriado(s);
  const hab = (n) => { let d = HOY; let k = 0; const p = n > 0 ? 1 : -1; while (k < Math.abs(n)) { d = sumar(d, p); if (diaDeVisitas(d)) k++; } return d; };
  const mins = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
  const horaTxt = (h) => { const [a, b] = h.split(':').map(Number); let x = a % 12; if (x === 0) x = 12; return `${x}:${String(b).padStart(2, '0')}${NBSP}${a >= 12 ? 'p.' + NBSP + 'm.' : 'a.' + NBSP + 'm.'}`; };
  const reloj12 = (h) => horaTxt(h).split(/[ \u00a0]/)[0];
  const diaN = (s) => `${DIAS[dsem(s)]} ${dnum(s)}`;
  const diaC = (s) => `${DIAS_C[dsem(s)]} ${dnum(s)}`;
  const diaLargo = (s) => `${DIAS[dsem(s)]} ${dnum(s)} de ${MESES[+s.slice(5, 7) - 1]}`;
  const futuro = (f, h) => f > HOY || (f === HOY && mins(h) > MIN);
  const relDia = (s) => { const k = dif(HOY, s); return k === 0 ? 'hoy' : k === -1 ? 'ayer' : k === 1 ? 'mañana' : diaC(s); };
  const relLargo = (s) => { const k = dif(HOY, s); return k === 0 ? 'Hoy' : k === -1 ? 'Ayer' : k === 1 ? 'Mañana' : cap(diaLargo(s)); };
  function cuando(f, h) {
    const k = dif(HOY, f); const m = mins(h);
    if (k === 0) return `${m < 300 ? 'esta madrugada' : 'hoy'}, ${horaTxt(h)}`;
    if (k === -1) return `${m >= 1140 ? 'anoche' : 'ayer'}, ${horaTxt(h)}`;
    if (k === 1) return `mañana, ${horaTxt(h)}`;
    return `${diaC(f)}, ${horaTxt(h)}`;
  }
  const rangoDe = (s) => (dsem(s) === 6 ? D.horario.sabado : D.horario.semana);
  function fuera(f, h) {
    if (dsem(f) === 0 || esFeriado(f)) return true;
    const r = rangoDe(f); const m = mins(h);
    return m < mins(r[0]) || m >= mins(r[1]);
  }
  function porqueFuera(f, h) {
    if (esFeriado(f)) return 'feriado';
    const w = dsem(f); if (w === 0) return 'domingo';
    const r = rangoDe(f); const m = mins(h);
    if (m < mins(r[0])) return m < 300 ? 'de madrugada' : 'antes de su horario';
    if (w === 6) return m >= 1140 ? 'sábado de noche' : 'sábado por la tarde';
    return 'de noche';
  }
  function minutosHastaAbrir(f, h) { // cuánto esperaba ese mensaje hasta que usted vuelve a atender
    const m = mins(h); let d = f;
    for (let i = 0; i < 12; i++) {
      if (diaDeVisitas(d)) {
        const r = rangoDe(d); const ab = mins(r[0]); const ci = mins(r[1]);
        if (i > 0) return dif(f, d) * 1440 + ab - m;
        if (m < ab) return ab - m;
        if (m < ci) return 0;
      }
      d = sumar(d, 1);
    }
    return 0;
  }
  const duracion = (min) => { const h = Math.floor(min / 60); const m = Math.round(min % 60); return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`; };

  /* ───────── Dinero ───────── */
  const dinero = (n, mon) => (mon === 'USD' ? 'US$' : 'S/') + NBSP + nf.format(Math.round(n));
  const precio = (i) => dinero(i.precio, i.moneda) + (i.op === 'alquiler' ? ' al mes' : '');
  function precioOtro(i) {
    const paso = i.op === 'venta' ? 1000 : 10;
    const v = i.moneda === 'USD' ? i.precio * D.tc : i.precio / D.tc;
    return `≈ ${i.moneda === 'USD' ? 'S/' : 'US$'} ${nf.format(Math.round(v / paso) * paso)}${i.op === 'alquiler' ? ' al mes' : ''}`;
  }

  /* ───────── Inmuebles e interesados armados en hora de Lima ───────── */
  const INM = Object.fromEntries(D.inmuebles.map((i) => [i.id, i]));
  const etiqueta = (i) => `${i.tipo === 'Casa' ? 'Casa' : 'Depa'} en ${i.distrito}`;
  const FOTO_ALT = {
    'jm-sala': 'Sala-comedor con ventanal', 'jm-cocina': 'Cocina con lavandería', 'jm-dormitorio': 'Dormitorio principal', 'jm-edificio': 'Fachada del edificio',
    'mir-sala': 'Sala amoblada con balcón', 'sb-sala': 'Sala con vista al parque', 'mag-vista': 'Vista al mar desde la sala', 'pl-sala': 'Sala con cocina abierta',
    'sur-casa': 'Fachada con jardín', 'lin-sala': 'Sala-comedor', 'bar-sala': 'Sala del departamento'
  };
  const foto = (id, cls = '', sizes = '(min-width: 720px) 600px, 100vw', lazy = true) =>
    `<img class="${cls}" src="fotos/${id}-600.webp" srcset="fotos/${id}-600.webp 600w, fotos/${id}-1200.webp 1200w" sizes="${sizes}" width="600" height="400" alt="${esc(FOTO_ALT[id] || 'Foto del inmueble')} (foto de ejemplo)"${lazy ? ' loading="lazy"' : ''} decoding="async">`;

  function textoDias(t, vis) {
    return String(t)
      .replace(/\{hab:(-?\d+)(?::(c|dia))?\}/g, (_, n, k) => { const s = hab(+n); return k === 'c' ? diaC(s) : k === 'dia' ? DIAS[dsem(s)] : diaN(s); })
      .replace(/\{visito\}/g, () => (vis ? diaN(vis.f) : ''));
  }
  const tempDe = (n) => (n >= 75 ? 'caliente' : n >= 45 ? 'tibio' : 'frio');
  const TEMP = { caliente: { t: 'Caliente', i: 'llama' }, tibio: { t: 'Tibio', i: 'tibio' }, frio: { t: 'Frío', i: 'copo' } };

  function armar(p) {
    const vis = p.visito ? { f: hab(p.visito.hab), h: p.visito.h } : null;
    const resolver = (ayer) => {
      const fecha = (s, f0) => {
        if (s.hab != null) return hab(s.hab);
        if (s.dv != null) return sumar(vis.f, s.dv);
        if (s.seg) return sumar(vis.f, 1);
        if (s.d != null) return sumar(HOY, s.d === 0 && ayer ? -1 : s.d);
        return f0;
      };
      let f = fecha(p.llego, null); let h = p.llego.h;
      return p.chat.map((m0) => {
        const m = ayer && m0.alt ? Object.assign({}, m0, { d: m0.alt.d, h: m0.alt.h }) : m0;
        f = fecha(m, f); if (m.h !== '=') h = m.h;
        return Object.assign({}, m, { f, h, t: textoDias(m.t, vis), opciones: m.opciones ? m.opciones.map((o) => cap(textoDias(o, vis))) : null });
      });
    };
    const choca = (ms) => ms.some((m) => !m.segui && !(m.d > 0) && futuro(m.f, m.h));
    let msgs = resolver(false);
    if (choca(msgs)) msgs = resolver(true);
    msgs.forEach((m) => { m.prog = futuro(m.f, m.h); if (m.tDentro && !fuera(m.f, m.h)) m.t = m.tDentro; });
    msgs = msgs.filter((m, i) => !(m.soloEnviado && msgs[i - 1] && msgs[i - 1].prog));
    const o = Object.assign({}, p, { msgs, vis, temp: tempDe(p.puntaje), llegoF: msgs[0].f, llegoH: msgs[0].h });
    o.ini = p.nombre.split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase();
    if (p.paso && p.paso.hab != null) o.paso = Object.assign({}, p.paso, { f: hab(p.paso.hab) });
    const ag = msgs.find((m) => m.agenda); if (ag) o.agendo = { f: ag.f, h: ag.h, fuera: fuera(ag.f, ag.h) };
    const sg = msgs.find((m) => m.segui);
    if (sg) {
      const despues = msgs.slice(msgs.indexOf(sg) + 1);
      o.seg = { f: sg.f, h: sg.h, prog: sg.prog, t: sg.t, respondio: despues.some((m) => m.de === 'el') };
    }
    return o;
  }
  const INT = D.interesados.map(armar).sort((a, b) => b.puntaje - a.puntaje);
  const porId = Object.fromEntries(INT.map((p) => [p.id, p]));
  const ESTRELLA = INT.find((p) => p.estrella);
  const lugarDe = (p) => (p.inm ? etiqueta(INM[p.inm]) : 'Vende su depa en Pueblo Libre');

  function pasoTexto(p, corto) {
    const s = p.paso;
    if (s.tipo === 'visita') return `Visita ${corto ? relDia(s.f) : 'el ' + diaN(s.f)}, ${horaTxt(s.h)}${s.estado === 'Por confirmar' ? ' · por confirmar' : ''}`;
    if (s.tipo === 'llamada') return `Llamada ${corto ? relDia(s.f) : 'el ' + diaN(s.f)}, ${horaTxt(s.h)}`;
    if (s.tipo === 'seguimiento') return p.seg && p.seg.prog ? `Seguimiento programado: ${cuando(p.seg.f, p.seg.h)}` : p.seg && p.seg.respondio ? 'Respondió el seguimiento' : 'Seguimiento enviado · sin respuesta';
    return s.t;
  }

  /* Lo que le toca a usted (el asistente no lo responde solo). */
  const PARA = [];
  INT.forEach((p) => {
    const ultEl = [...p.msgs].reverse().find((m) => m.de === 'el');
    if (p.oferta) PARA.push({ p, f: ultEl.f, h: ultEl.h, i: 'oferta', t: `${p.nombre} ofrece ${dinero(p.oferta.monto, p.oferta.moneda)} por ${INM[p.inm].corto}`, sub: `Precio publicado: ${dinero(INM[p.inm].precio, INM[p.inm].moneda)}. ${p.paso.con} el ${diaN(p.paso.f)} a las ${horaTxt(p.paso.h)} (por confirmar).`, por: 'Las ofertas siempre se las pasa a usted.' });
    if (p.propietario) PARA.push({ p, f: p.llegoF, h: p.llegoH, i: 'llave', t: `${p.nombre} quiere vender su depa en Pueblo Libre`, sub: punto(`${p.capta.inmueble} · ${p.capta.estado.toLowerCase()}. Usted lo llama el ${diaN(p.paso.f)} a las ${horaTxt(p.paso.h)}`), por: 'Los propietarios son suyos: el asistente solo agenda la llamada.' });
    if (p.pregunta) PARA.push({ p, f: ultEl.f, h: ultEl.h, i: 'info', t: `${p.nombre} pregunta si el precio ${del(INM[p.inm].corto)} es negociable`, sub: punto(`Tiene visita el ${diaN(p.paso.f)} a las ${horaTxt(p.paso.h)}`), por: 'Precios y comisiones los ve usted, nunca el asistente.' });
  });

  /* Agenda: lo que viene y lo que ya se visitó. */
  const AGENDA = INT.filter((p) => p.paso && (p.paso.tipo === 'visita' || p.paso.tipo === 'llamada'))
    .map((p) => ({ p, f: p.paso.f, h: p.paso.h, tipo: p.paso.tipo, estado: p.paso.estado, con: p.paso.con, inm: p.inm ? INM[p.inm] : null }))
    .sort((a, b) => (a.f + a.h).localeCompare(b.f + b.h));
  const HECHAS = INT.filter((p) => p.vis).sort((a, b) => (b.vis.f + b.vis.h).localeCompare(a.vis.f + a.vis.h));

  /* Semana: todos los que escribieron en los últimos 7 días. */
  const SEMANA = [];
  INT.forEach((p) => { const k = dif(HOY, p.llegoF); if (k <= 0 && k >= -6) SEMANA.push({ f: p.llegoF, h: p.llegoH, inm: p.inm, p, res: `${pasoTexto(p, true)} · ${TEMP[p.temp].t.toLowerCase()}` }); });
  D.extrasSemana.forEach((x) => { const f = x.hab != null ? hab(x.hab) : sumar(HOY, x.d); if (dif(HOY, f) >= -6) SEMANA.push({ f, h: x.h, inm: x.inm, res: x.res }); });
  SEMANA.forEach((x) => { x.fuera = fuera(x.f, x.h); x.porque = x.fuera ? porqueFuera(x.f, x.h) : ''; x.espera = x.fuera ? minutosHastaAbrir(x.f, x.h) : 0; });
  SEMANA.sort((a, b) => (b.f + b.h).localeCompare(a.f + a.h));
  const FUERA = SEMANA.filter((x) => x.fuera);
  const K = {
    total: SEMANA.length,
    fuera: FUERA.length,
    espera: prom(FUERA.map((x) => x.espera)),
    visitas: AGENDA.filter((a) => a.tipo === 'visita').length,
    citasFuera: INT.filter((p) => p.agendo && p.agendo.fuera && dif(p.agendo.f, HOY) <= 6).length,
    calientes: INT.filter((p) => p.temp === 'caliente').length,
    resp: Math.round(prom(INT.map((p) => p.resp)))
  };
  const lugarSemana = (x) => (x.inm ? etiqueta(INM[x.inm]) : 'Propietario: vende su depa en Pueblo Libre');

  /* ───────── Piezas ───────── */
  const tempChip = (t) => `<span class="temp t-${t}">${ico(TEMP[t].i, 'ico-xs')}${TEMP[t].t}</span>`;
  const av = (p, cls = '') => `<span class="av t-${p.temp} ${cls}" aria-hidden="true">${esc(p.ini)}</span>`;
  const puntaje = (p) => `<span class="punt t-${p.temp}" aria-label="Puntaje ${p.puntaje} de 100"><b>${p.puntaje}</b><span class="barra"><i style="width:${p.puntaje}%"></i></span></span>`;
  const pie = () => '<p class="pie-nota">Asistente hecho por Kallari · <a href="https://somoskallari.com" target="_blank" rel="noopener">somoskallari.com</a></p>';
  function cinta() {
    return `<div class="demo-cinta"><span><b>Demo con datos de ejemplo:</b> los inmuebles, los interesados y las fotos son inventados.</span>` +
      `<button class="btn btn-3 btn-chico" type="button" data-acc="instalar">${ico('instalar', 'ico-s')} Instalar</button></div>`;
  }
  function cta(titulo = 'Póngalo a contestar sus avisos') {
    return `<section class="cta"><div class="cta__t"><h2>${titulo}</h2><p>Responde con sus inmuebles, sus precios y sus horarios de visita, y le deja a usted lo que es suyo: ofertas, comisiones y propietarios.</p></div>` +
      `<div class="cta__b"><a class="btn btn-wa btn-grande" href="${WA_KALLARI}" target="_blank" rel="noopener">${ico('wa')} Lo quiero con mis avisos</a><small>Le responde José, de Kallari</small></div></section>`;
  }

  /* Conversación estilo WhatsApp (la ve el asesor: lo del interesado a la izquierda, lo del asistente a la derecha). */
  function fichaMini(id) {
    const i = INM[id];
    return `<a class="wa-ficha" href="#/ficha/${i.id}">${foto(i.fotos[0], '', '300px')}<span class="wa-ficha__t"><b>${esc(etiqueta(i))} · ${esc(dinero(i.precio, i.moneda))}${i.op === 'alquiler' ? ' al mes' : ''}</b><span>${i.area} m² · ${i.dorm} dorm. · ${i.banos} baño${i.banos > 1 ? 's' : ''}${i.mant ? ` · mant. S/ ${nf.format(i.mant)}` : ''}</span><span class="wa-ficha__ver">Ver ficha completa</span></span></a>`;
  }
  function burbuja(m) {
    if (m.de === 'nota') return `<div class="wa-nota">${ico('rayo', 'ico-xs')}<span>${esc(m.t)}</span></div>`;
    const mia = m.de === 'asis';
    const hora = horaTxt(m.h).replace(/ /g, NBSP);
    const marca = mia ? (m.prog ? `<span class="wa-prog">${ico('reloj', 'ico-xs')}Programado · ${esc(cuando(m.f, m.h))}</span>` : `<time>${ico('rayo', 'ico-xxs')}${hora}${ico('check2', 'ico-xxs visto')}</time>`) : `<time>${hora}</time>`;
    const opc = m.opciones ? `<span class="wa-opc">${m.opciones.map((o) => `<span>${esc(o)}</span>`).join('')}</span>` : '';
    return `<div class="burbuja${mia ? ' mia' : ''}${m.prog ? ' prog' : ''}">${m.ficha ? fichaMini(m.ficha) : ''}<span class="burbuja__t">${esc(m.t)}</span>${marca}</div>${opc}`;
  }
  function chatHTML(msgs) {
    let dia = ''; let out = '';
    msgs.forEach((m) => { if (m.f !== dia) { dia = m.f; out += `<div class="wa-dia">${esc(relLargo(m.f))}</div>`; } out += burbuja(m); });
    return out;
  }

  /* ───────── Marco ───────── */
  const SECC = [
    { id: 'hoy', t: 'Hoy', i: 'hoy' },
    { id: 'interesados', t: 'Interesados', i: 'interesados' },
    { id: 'visitas', t: 'Visitas', i: 'visitas' },
    { id: 'cartera', t: 'Cartera', i: 'cartera' },
    { id: 'resumen', t: 'Resumen', i: 'resumen' }
  ];
  const seccionDe = (v) => (v === 'interesado' ? 'interesados' : v === 'ficha' ? 'cartera' : v);
  function pintarMarco(v) {
    const s = seccionDe(v);
    const cur = (id) => (s === id ? ' aria-current="page"' : '');
    const marca = (id) => (id === 'hoy' && PARA.length ? `<b class="punto" aria-label="${PARA.length} para usted">${PARA.length}</b>` : '');
    const tema = temaActual() === 'oscuro';
    $('#riel').innerHTML = `<a class="riel__marca" href="#/hoy"><span class="monograma" aria-hidden="true">${esc(D.asesor.ini)}</span><span class="riel__nombre">${esc(D.asesor.nombre)}<small>${esc(D.asesor.rol)}</small></span></a>` +
      `<span class="activo activo--riel"><i></i>Asistente activo</span>` +
      SECC.map((x) => `<a class="riel__item" href="#/${x.id}"${cur(x.id)}>${ico(x.i)}<span>${x.t}</span>${marca(x.id)}</a>`).join('') +
      `<div class="riel__pie"><a class="riel__item" href="#/ajustes"${cur('ajustes')}>${ico('ajustes')}<span>Ajustes</span></a>` +
      `<button class="riel__item" type="button" data-acc="tema">${ico(tema ? 'sol' : 'luna')}<span>${tema ? 'Modo claro' : 'Modo oscuro'}</span></button>` +
      `<a class="riel__cta" href="${WA_KALLARI}" target="_blank" rel="noopener">${ico('wa', 'ico-s')}<span>Lo quiero</span></a></div>`;
    $('#tope').innerHTML = `<a class="tope__marca" href="#/hoy"><span class="monograma" aria-hidden="true">${esc(D.asesor.ini)}</span><span class="tope__txt"><span class="tope__nombre">${esc(D.asesor.nombre)} <small>· ${esc(D.asesor.rol)}</small></span><span class="tope__sub"><i></i>Asistente activo</span></span></a>` +
      `<button class="tope__btn" type="button" data-acc="tema" aria-label="${tema ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}">${ico(tema ? 'sol' : 'luna')}</button>` +
      `<a class="tope__btn" href="#/ajustes" aria-label="Ajustes del asistente"${cur('ajustes')}>${ico('ajustes')}</a>`;
    $('#pestanas').innerHTML = SECC.map((x) => `<a class="pestana" href="#/${x.id}"${cur(x.id)}>${ico(x.i)}<span>${x.t}</span>${marca(x.id)}</a>`).join('');
  }

  /* ───────── HOY ───────── */
  const ANOTA = [
    ['inm', 'Inmueble', () => `${etiqueta(INM[ESTRELLA.inm])} · ${dinero(INM[ESTRELLA.inm].precio, INM[ESTRELLA.inm].moneda)}`],
    ['pago', 'Forma de pago', () => ESTRELLA.pago],
    ['presupuesto', 'Presupuesto', () => ESTRELLA.presupuesto],
    ['mudanza', 'Mudanza', () => ESTRELLA.mudanza],
    ['temp', 'Temperatura', () => `${TEMP[ESTRELLA.temp].t} · ${ESTRELLA.puntaje} de 100`],
    ['visita', 'Visita', () => `${cap(diaN(ESTRELLA.paso.f))}, ${horaTxt(ESTRELLA.paso.h)}`]
  ];
  const REP = { n: 0, activo: false, t: null, obs: null };
  const repTotal = () => ESTRELLA.msgs.length;
  function anotado(k) { const i = ESTRELLA.msgs.findIndex((m) => m.anota === k); return i >= 0 && i < REP.n; }
  function checklist() {
    return `<ul class="anota" id="anota">${ANOTA.map(([k, t, v]) => { const ok = anotado(k); return `<li data-k="${k}" data-ok="${ok ? 1 : 0}"><span class="anota__i">${ico(ok ? 'check' : 'reloj', 'ico-s')}</span><span><span class="anota__k">${t}</span><span class="anota__v">${ok ? esc(v()) : 'Esperando…'}</span></span></li>`; }).join('')}</ul>`;
  }
  function telefono() {
    const shown = ESTRELLA.msgs.slice(0, REP.n);
    const ult = reloj12(shown.length ? shown[shown.length - 1].h : ESTRELLA.llegoH);
    return `<div class="telefono"><div class="telefono__pant">` +
      `<div class="tel-barra"><span id="tel-hora">${ult}</span><span class="tel-barra__i">${ico('senal', 'ico-xs')}${ico('bateria', 'ico-xs')}</span></div>` +
      `<div class="wa-cab"><span class="wa-cab__atras">${ico('atras', 'ico-s')}</span>${av(ESTRELLA, 'av-s')}<span class="wa-cab__n"><b>${esc(ESTRELLA.nombre)}</b><small id="tel-estado">${REP.n >= repTotal() ? 'en línea' : 'escribió por su aviso de Urbania'}</small></span><span class="wa-cab__i">${ico('tel', 'ico-s')}${ico('puntos', 'ico-s')}</span></div>` +
      `<div class="wa-chat" id="tel-chat" role="log" aria-live="off" aria-label="Conversación de ejemplo entre ${esc(ESTRELLA.nombre)} y el asistente de ${esc(D.asesor.nombre)}">${chatHTML(shown)}</div>` +
      `<div class="wa-pie" aria-hidden="true"><span class="wa-pie__in">${ico('cara', 'ico-s')}<span>Mensaje</span>${ico('clip', 'ico-s')}</span><span class="wa-pie__mic">${ico('mic', 'ico-s')}</span></div>` +
      `</div></div>`;
  }
  function controles() {
    const fin = REP.n >= repTotal();
    return `<div class="rep-ctrl" id="rep-ctrl">${fin ? `<button class="btn btn-3 btn-chico" type="button" data-acc="rep-otra">${ico('repetir', 'ico-s')} Ver de nuevo</button>` : `<button class="btn btn-3 btn-chico" type="button" data-acc="rep-saltar">${ico('saltar', 'ico-s')} Ver todo de una vez</button>`}<span class="rep-ctrl__t">${fin ? 'Así lo encontró Sofía al despertar.' : 'Conversación de anoche, en repetición rápida.'}</span></div>`;
  }
  function otrosAvisos() {
    const c = ESTRELLA;
    const fila = (o) => {
      let r;
      if (o.h) r = mins(o.h) <= MIN ? `Le respondió hoy a las ${horaTxt(o.h)}: ${duracion(1440 - mins(c.llegoH) + mins(o.h))} después` : 'Todavía no le responde';
      else r = o.visto ? 'Vio el mensaje y no respondió' : 'No respondió';
      return `<li><span class="otro__d"><b>${esc(o.donde)}</b><small>${esc(o.quien)}</small></span><span class="otro__r">${esc(r)}</span></li>`;
    };
    const alguno = D.otrosAvisos.some((o) => o.h && mins(o.h) <= MIN);
    return `<section class="tarjeta pad otros"><h2 class="mini-t">Esa misma noche, ${esc(c.nombre.split(' ')[0])} escribió a ${D.otrosAvisos.length} avisos más</h2>` +
      `<ul class="otros__l"><li class="otro--suyo"><span class="otro__d"><b>Su aviso: ${esc(etiqueta(INM[c.inm]).replace('Depa en', 'Depa de 3 dorm. en'))}</b><small>Usted, con su asistente</small></span><span class="otro__r">Le respondió en ${c.resp} segundos y le agendó la visita</span></li>${D.otrosAvisos.map(fila).join('')}</ul>` +
      `<p class="otros__fin">${alguno ? `Cuando los demás contestaron, ${esc(c.nombre.split(' ')[0])} ya tenía su visita con usted.` : `Mientras los demás duermen, ${esc(c.nombre.split(' ')[0])} ya tiene su visita con usted.`}</p>` +
      `<p class="nota">Escena de ejemplo: así compite su aviso a las 11 de la noche.</p></section>`;
  }
  function kpis() {
    return `<div class="kpis">` +
      `<div class="kpi kpi--noche"><b>${K.fuera}<small> de ${K.total}</small></b><span>interesados le escribieron cuando usted no atendía</span></div>` +
      `<div class="kpi"><b>${K.citasFuera}</b><span>citas agendadas de noche, en feriado o en su día libre</span></div>` +
      `<div class="kpi"><b>${AGENDA.length}</b><span>visitas y llamadas en su agenda para esta semana</span></div>` +
      `<div class="kpi"><b>${K.resp}&nbsp;s</b><span>en contestar, de día, de noche y en feriado</span></div></div>`;
  }
  function itemPara(x) {
    return `<a class="para" href="#/interesado/${x.p.id}"><span class="para__i">${ico(x.i)}</span><span class="para__c"><b>${esc(x.t)}</b><span>${esc(x.sub)}</span><small>${esc(cap(cuando(x.f, x.h)))} · ${esc(x.por)}</small></span>${ico('flecha', 'ico-s para__f')}</a>`;
  }
  function filaInt(p, compacta) {
    return `<a class="fila-int" href="#/interesado/${p.id}">${av(p)}<span class="fila-int__c"><span class="fila-int__n"><b>${esc(p.nombre)}</b>${tempChip(p.temp)}${p.propietario ? '<span class="tag">Propietario</span>' : ''}</span>` +
      `<span class="fila-int__i">${esc(lugarDe(p))} · ${esc(p.fuente)} · ${esc(cuando(p.llegoF, p.llegoH))}</span>` +
      (compacta ? '' : `<span class="fila-int__m">${esc(p.motivo)}</span>`) +
      `<span class="fila-int__p">${ico(p.paso.tipo === 'visita' ? 'visitas' : p.paso.tipo === 'llamada' ? 'tel' : 'rayo', 'ico-xs')}${esc(pasoTexto(p, true))}</span></span>${puntaje(p)}</a>`;
  }
  function filaVisita(a, conDia) {
    const quien = a.tipo === 'llamada' ? `Llamada a ${a.p.nombre} · propietario` : a.p.nombre;
    const que = a.inm ? etiqueta(a.inm) : `${a.p.capta.inmueble} · lo llama usted`;
    const [hn, hs] = horaTxt(a.h).split(/[ \u00a0](.+)/);
    return `<a class="visita" href="#/interesado/${a.p.id}"><span class="visita__h"><b>${hn}</b><small>${hs}</small>${conDia ? `<small class="visita__d">${esc(relDia(a.f))}</small>` : ''}</span>` +
      `<span class="visita__c"><b>${esc(quien)}</b><span>${esc(que)}${a.con ? ' · ' + esc(a.con.toLowerCase()) : ''}</span></span>` +
      `<span class="estado ${a.estado === 'Por confirmar' ? 'e-pend' : 'e-ok'}">${esc(a.estado)}</span></a>`;
  }
  function notis() { // pantalla bloqueada de Sofía esa noche (solo en pantallas anchas)
    const c = ESTRELLA; const ag = c.msgs.find((m) => m.agenda);
    const n = (i, app, h, t, sub) => `<div class="noti"><span class="noti__app">${ico(i, 'ico-xs')}${app}<time>${horaTxt(h)}</time></span><b>${esc(t)}</b><span>${esc(sub)}</span></div>`;
    return `<div class="noche__notis" aria-hidden="true">` +
      n('wa', 'WhatsApp', c.msgs[0].h, c.nombre, c.msgs[0].t) +
      n('rayo', 'Su asistente', c.msgs[1].h, `Le respondió en ${c.resp} segundos`, 'Le mandó la ficha con fotos y la está calificando.') +
      n('visitas', 'Agenda', ag.h, `Visita: ${diaN(c.paso.f)}, ${horaTxt(c.paso.h)}`, `${etiqueta(INM[c.inm])} · ${c.nombre} · ${TEMP[c.temp].t.toLowerCase()}`) + '</div>';
  }
  function vistaHoy() {
    const c = ESTRELLA;
    const top = INT.filter((p) => p.temp === 'caliente').slice(0, 4);
    const prox = AGENDA.slice(0, 4);
    return `<section class="vista vista-hoy">${cinta()}` +
      `<header class="noche"><p class="noche__etq">${ico('luna', 'ico-s')}<span>${cap(cuando(c.llegoF, c.llegoH))} · ${esc(c.nombre)}</span></p>` +
      `<h1>Escribió a 5 avisos. Se quedó con el primero que le respondió.</h1>` +
      `<p class="noche__sub">Esta vez fue usted: su asistente le contestó en ${c.resp} segundos, le mandó la ficha, la calificó y le agendó la visita. Usted dormía.</p>` +
      `<ul class="noche__datos"><li><b>${c.resp} s</b><span>en responder</span></li><li><b>3 min</b><span>de conversación</span></li><li><b>${esc(cap(relDia(c.paso.f)))}</b><span>visita a las ${horaTxt(c.paso.h)}</span></li></ul>${notis()}</header>` +
      `<div class="hoy-grid"><div class="hoy-tel">${telefono()}${controles()}</div>` +
      `<div class="hoy-lado"><section class="tarjeta pad"><h2 class="mini-t">Lo que anotó mientras ${esc(c.nombre.split(' ')[0])} escribía</h2>${checklist()}</section>${otrosAvisos()}</div></div>` +
      `<h2 class="sec-t">Su semana con el asistente</h2>${kpis()}` +
      `<h2 class="sec-t">Para usted <span class="cuenta">${PARA.length}</span></h2><p class="sec-sub">Lo que el asistente no responde solo: se lo pasa al instante.</p><div class="para-l">${PARA.map(itemPara).join('')}</div>` +
      `<div class="dos-col"><section><h2 class="sec-t">Los más calientes <a href="#/interesados">Ver todos</a></h2><div class="lista">${top.map((p) => filaInt(p, true)).join('')}</div></section>` +
      `<section><h2 class="sec-t">Próximas visitas <a href="#/visitas">Ver agenda</a></h2><div class="lista">${prox.map((a) => filaVisita(a, true)).join('')}</div></section></div>` +
      `${cta()}${pie()}</section>`;
  }

  /* Reproducción de la conversación de anoche. */
  function repPaso() {
    const chat = $('#tel-chat');
    if (!chat) { REP.activo = false; return; }
    if (REP.n >= repTotal()) { repFin(); return; }
    const m = ESTRELLA.msgs[REP.n];
    const estado = $('#tel-estado');
    let espera = 420;
    if (m.de === 'el') { if (estado) estado.textContent = 'escribiendo…'; espera = REP.n === 0 ? 700 : 1300; }
    else if (m.de === 'asis') { chat.insertAdjacentHTML('beforeend', '<div class="burbuja mia escribe" id="tel-escribe" aria-hidden="true"><i></i><i></i><i></i></div>'); chat.scrollTop = chat.scrollHeight; espera = 700; }
    REP.t = setTimeout(() => {
      const ch = $('#tel-chat'); if (!ch) { REP.activo = false; return; }
      const e = $('#tel-escribe'); if (e) e.remove();
      const prev = REP.n ? ESTRELLA.msgs[REP.n - 1].f : null;
      if (m.f !== prev) ch.insertAdjacentHTML('beforeend', `<div class="wa-dia">${esc(relLargo(m.f))}</div>`);
      ch.insertAdjacentHTML('beforeend', nb(burbuja(m)));
      REP.n++;
      ch.scrollTop = ch.scrollHeight;
      const hora = $('#tel-hora'); if (hora) hora.textContent = reloj12(m.h);
      const est = $('#tel-estado'); if (est) est.textContent = 'en línea';
      if (m.anota) { const li = $(`#anota li[data-k="${m.anota}"]`); if (li) { const a = ANOTA.find((x) => x[0] === m.anota); li.dataset.ok = '1'; li.innerHTML = nb(`<span class="anota__i">${ico('check', 'ico-s')}</span><span><span class="anota__k">${a[1]}</span><span class="anota__v">${esc(a[2]())}</span></span>`); li.classList.add('recien'); } }
      REP.t = setTimeout(repPaso, m.de === 'el' ? 500 : 650);
    }, espera);
  }
  function repFin() { REP.activo = false; const c = $('#rep-ctrl'); if (c) c.outerHTML = controles(); const est = $('#tel-estado'); if (est) est.textContent = 'en línea'; }
  function repIniciar() { if (REP.activo || REP.n >= repTotal()) return; REP.activo = true; repPaso(); }
  function repParar() { clearTimeout(REP.t); REP.activo = false; }
  function repPreparar() {
    if (REP.obs) { REP.obs.disconnect(); REP.obs = null; }
    if (reducido.matches && REP.n === 0) { REP.n = repTotal(); repRedibujar(); return; }
    if (REP.n >= repTotal()) return;
    const tel = $('.telefono'); if (!tel) return;
    if (!('IntersectionObserver' in window)) { repIniciar(); return; }
    REP.obs = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting)) { REP.obs.disconnect(); REP.obs = null; setTimeout(repIniciar, 350); } }, { threshold: 0.35 });
    REP.obs.observe(tel);
  }
  function repRedibujar() {
    const t = $('.telefono'); if (t) t.outerHTML = nb(telefono());
    const a = $('#anota'); if (a) a.outerHTML = nb(checklist());
    const c = $('#rep-ctrl'); if (c) c.outerHTML = controles();
    const ch = $('#tel-chat'); if (ch) ch.scrollTop = ch.scrollHeight;
  }

  /* ───────── INTERESADOS ───────── */
  let filtro = 'todos';
  function vistaInteresados() {
    const n = (t) => INT.filter((p) => p.temp === t).length;
    const lista = filtro === 'todos' ? INT : INT.filter((p) => p.temp === filtro);
    const chip = (id, t) => `<button class="filtro" type="button" data-acc="filtro" data-f="${id}" aria-pressed="${filtro === id}">${t}</button>`;
    return `<section class="vista">${cinta()}<div class="cab"><h1>Interesados</h1><p class="sub">Ordenados por qué tan cerca están de comprar o alquilar. El asistente los califica en la misma conversación: forma de pago, presupuesto y fecha de mudanza.</p></div>` +
      `<div class="filtros" role="group" aria-label="Filtrar por temperatura">${chip('todos', `En conversación <b>${INT.length}</b>`)}${chip('caliente', `Calientes <b>${n('caliente')}</b>`)}${chip('tibio', `Tibios <b>${n('tibio')}</b>`)}${chip('frio', `Fríos <b>${n('frio')}</b>`)}</div>` +
      `<p class="nota nota-int">En los últimos 7 días le escribieron ${K.total}; aquí están los ${INT.length} que siguen en conversación con su asistente. El conteo completo de la semana está en Resumen.</p>` +
      `<div class="lista" id="lista-int">${lista.map((p) => filaInt(p)).join('')}</div>` +
      `<p class="nota">Puntaje de 0 a 100: sube si la forma de pago, el presupuesto y la fecha calzan con el inmueble; baja si solo está mirando.</p>${pie()}</section>`;
  }
  function vistaInteresado(id) {
    const p = porId[id];
    if (!p) return vistaInteresados();
    const i = p.inm ? INM[p.inm] : null;
    const para = PARA.filter((x) => x.p === p);
    const dato = (k, v) => `<div class="dato"><span>${k}</span><b>${esc(v)}</b></div>`;
    const califica = p.propietario
      ? dato('Su inmueble', p.capta.inmueble) + dato('Estado', p.capta.estado) + dato('Quiere', p.capta.quiere) + dato('Llegó por', p.fuente)
      : dato('Busca', `${etiqueta(i)} · ${precio(i)}`) + dato('Forma de pago', p.pago) + dato('Presupuesto', p.presupuesto) + dato('Mudanza', p.mudanza) + dato('Quiénes', p.quienes) + dato('Llegó por', p.fuente);
    let sig = `<p class="sig__t">${ico(p.paso.tipo === 'visita' ? 'visitas' : p.paso.tipo === 'llamada' ? 'tel' : 'rayo', 'ico-s')}<b>${esc(pasoTexto(p))}</b></p>`;
    if (p.paso.tipo === 'visita') sig += `<p class="sig__s">Recordatorio con la ubicación: ${esc(cuando(p.paso.f, '08:00'))} · programado.</p>`;
    if (p.paso.tipo === 'llamada') sig += '<p class="sig__s">La llamada la hace usted, desde su número.</p>';
    if (p.seg && p.paso.tipo === 'seguimiento') sig += `<p class="sig__s">${p.seg.prog ? 'Le preguntará «¿Qué le pareció?» 24 horas después de la visita.' : 'Si no contesta, el asistente no insiste: queda para que usted lo llame.'}</p>`;
    return `<section class="vista vista-int"><a class="volver" href="#/interesados">${ico('atras', 'ico-s')} Interesados</a>` +
      `<div class="int-cab">${av(p, 'av-l')}<div><h1>${esc(p.nombre)}</h1><p class="int-cab__s">${tempChip(p.temp)}${p.propietario ? '<span class="tag">Propietario</span>' : ''}<span>${esc(p.fuente)} · ${esc(cuando(p.llegoF, p.llegoH))}</span></p></div>${puntaje(p)}</div>` +
      (para.length ? para.map((x) => `<div class="alerta">${ico(x.i, 'ico-s')}<span><b>Para usted:</b> ${esc(x.t)}. ${esc(x.por)}</span></div>`).join('') : '') +
      `<div class="int-grid"><div class="int-izq"><section class="tarjeta pad"><h2 class="mini-t">Lo que anotó el asistente</h2><div class="datos">${califica}</div><p class="motivo">${esc(p.motivo)}</p></section>` +
      `<section class="tarjeta pad sig"><h2 class="mini-t">Lo que sigue</h2>${sig}</section>` +
      `<div class="acciones"><button class="btn btn-1" type="button" data-acc="tomar" data-id="${p.id}">${ico('mano', 'ico-s')} Tomar la conversación</button>` +
      (i ? `<a class="btn btn-3" href="#/ficha/${i.id}">${ico('cartera', 'ico-s')} Ver la ficha que le mandó</a>` : '') + `</div></div>` +
      `<section class="tarjeta conv"><h2 class="mini-t conv__t">Conversación en su WhatsApp</h2><div class="wa-chat wa-chat--estatico">${chatHTML(p.msgs)}</div></section></div>${pie()}</section>`;
  }

  /* ───────── VISITAS ───────── */
  function vistaVisitas() {
    const dias = [...new Set(AGENDA.map((a) => a.f))];
    const bloque = (f) => {
      const citas = AGENDA.filter((a) => a.f === f);
      const conVisitas = citas.some((a) => a.tipo === 'visita');
      return `<section class="dia"><h2 class="dia__t">${esc(relLargo(f) === 'Mañana' ? 'Mañana, ' + diaLargo(f) : cap(diaLargo(f)))}<span>${citas.length} ${citas.length === 1 ? 'cita' : 'citas'}</span></h2>` +
        (conVisitas ? `<p class="dia__r">${ico('reloj', 'ico-xs')}A las 8:00 a. m. el asistente les recuerda la visita y les manda la ubicación.</p>` : '') +
        `<div class="lista">${citas.map((a) => filaVisita(a)).join('')}</div></section>`;
    };
    const hecha = (p) => {
      const i = INM[p.inm];
      let estado; let cls;
      if (p.seg.prog) { estado = `Programado: ${cuando(p.seg.f, p.seg.h)}`; cls = 'e-pend'; }
      else if (p.seg.respondio) { estado = 'Respondió'; cls = 'e-ok'; }
      else { estado = 'Sin respuesta · no insiste'; cls = 'e-gris'; }
      const resp = p.seg.respondio ? (p.oferta ? `Respondió con una oferta de ${dinero(p.oferta.monto, p.oferta.moneda)}: se la pasó a usted.` : 'Respondió.') : '';
      return `<a class="seg" href="#/interesado/${p.id}"><span class="seg__c"><b>${esc(p.nombre)} · ${esc(etiqueta(i))}</b><span class="seg__v">Visitó ${esc(cuando(p.vis.f, p.vis.h))}</span>` +
        `<span class="seg__m">«${esc(p.seg.t)}»</span>${resp ? `<span class="seg__r">${esc(resp)}</span>` : ''}</span><span class="estado ${cls}">${esc(estado)}</span></a>`;
    };
    return `<section class="vista">${cinta()}<div class="cab"><h1>Visitas</h1><p class="sub">El asistente ofrece dos horarios suyos, anota la cita y la recuerda el mismo día con la ubicación. ${esc(punto('Sus horarios de visita: ' + D.visitasTexto.toLowerCase()))}</p></div>` +
      `<div class="vis-grid"><div>${dias.map(bloque).join('')}</div>` +
      `<aside><h2 class="sec-t">Después de la visita</h2><p class="sec-sub">24 horas después pregunta «¿Qué le pareció?». Si no le contestan, no insiste.</p><div class="lista">${HECHAS.map(hecha).join('')}</div></aside></div>${pie()}</section>`;
  }

  /* ───────── CARTERA y FICHA ───────── */
  function vistaCartera() {
    const tarjeta = (i) => {
      const sem = SEMANA.filter((x) => x.inm === i.id).length;
      const ag = AGENDA.filter((a) => a.inm === i).length;
      return `<article class="inm tarjeta"><a class="inm__foto" href="#/ficha/${i.id}">${foto(i.fotos[0], '', '(min-width: 1200px) 360px, (min-width: 640px) 50vw, 100vw')}<span class="inm__op">${i.op === 'venta' ? 'Venta' : 'Alquiler'}</span></a>` +
        `<div class="inm__c"><p class="inm__p">${esc(precio(i))}</p><h2 class="inm__t">${esc(i.titulo)}</h2><p class="inm__d">${esc(i.distrito)} · ${i.area}${NBSP}m² · ${i.dorm} dorm.${i.mant ? ` · mant. S/${NBSP}${nf.format(i.mant)}` : ''}</p>` +
        `<p class="inm__s"><span><b>${sem}</b> le escribieron esta semana</span><span><b>${ag}</b> en agenda</span></p><p class="inm__pt">${esc(i.portales.join(' · '))}</p>` +
        `<div class="inm__b"><a class="btn btn-3 btn-chico" href="#/ficha/${i.id}">Ver ficha</a><button class="btn btn-wa btn-chico" type="button" data-acc="compartir" data-id="${i.id}">${ico('wa', 'ico-s')} Compartir</button></div></div></article>`;
    };
    return `<section class="vista">${cinta()}<div class="cab"><h1>Cartera</h1><p class="sub">${D.inmuebles.length} inmuebles publicados en sus portales. De cada uno, el asistente sabe el precio, el mantenimiento, las condiciones y las respuestas a las preguntas de siempre.</p></div>` +
      `<div class="cartera">${D.inmuebles.map(tarjeta).join('')}</div>${pie()}</section>`;
  }
  function vistaFicha(id) {
    const i = INM[id]; if (!i) return vistaCartera();
    const spec = (v, k, ic) => `<div class="spec">${ico(ic, 'ico-s')}<b>${v}</b><span>${k}</span></div>`;
    const mv = i.op === 'venta' && i.moneda && (i.moneda === 'USD' ? i.precio * D.tc : i.precio) <= D.mivivienda;
    const fotos = i.fotos.map((f, n) => foto(f, '', '(min-width: 1024px) 680px, 100vw', n > 0)).join('');
    return `<section class="vista vista-ficha"><a class="volver" href="#/cartera">${ico('atras', 'ico-s')} Cartera</a>` +
      `<p class="ficha-etq">${ico('ojo', 'ico-s')} Así la ve el interesado: el asistente la manda en el chat.</p>` +
      `<div class="ficha-grid"><div class="ficha-fotos"><div class="galeria" id="galeria" tabindex="0" aria-label="Fotos del inmueble">${fotos}</div>${i.fotos.length > 1 ? `<div class="galeria__pts" aria-hidden="true">${i.fotos.map((_, n) => `<i${n === 0 ? ' class="on"' : ''}></i>`).join('')}</div><p class="nota">Deslice para ver las ${i.fotos.length} fotos.</p>` : ''}</div>` +
      `<div class="ficha-c"><p class="ficha-op">${i.op === 'venta' ? 'Venta' : 'Alquiler'} · ${esc(i.tipo)}</p><h1>${esc(i.titulo)}</h1><p class="ficha-lug">${ico('pin', 'ico-s')}${esc(i.distrito)} · ${esc(i.ref)}</p>` +
      `<p class="ficha-precio">${esc(precio(i))}<small>${esc(precioOtro(i))}</small></p>` +
      `<div class="specs">${spec(`${i.area} m²`, i.terreno ? `de terreno · ${i.techada} m² construidos` : `${i.techada} m² techados`, 'area')}${spec(i.dorm, i.dorm === 1 ? 'dormitorio' : 'dormitorios', 'cama')}${spec(i.banos, i.banos === 1 ? 'baño' : 'baños', 'bano')}${spec(i.est || 'Sin', i.est === 1 ? 'estacionamiento' : 'estacionamientos', 'auto')}${spec(esc(i.piso), i.terreno ? 'casa' : 'piso', 'cartera')}${spec(esc(i.antig), 'antigüedad', 'reloj')}</div>` +
      (i.mant ? `<p class="ficha-mant"><b>Mantenimiento: S/${NBSP}${nf.format(i.mant)} al mes.</b> Incluye ${esc(i.mantIncluye)}.</p>` : '') +
      (i.condiciones ? `<p class="ficha-mant"><b>Para entrar:</b> ${esc(i.condiciones)}.</p>` : '') +
      (i.op === 'venta' ? `<p class="ficha-mv">${ico(mv ? 'check' : 'info', 'ico-s')}${mv ? `Entra en crédito Mivivienda (valor máximo S/${NBSP}${nf.format(D.mivivienda)}).` : `No entra en Mivivienda: pasa el valor máximo de S/ ${nf.format(D.mivivienda)}.`}</p>` : '') +
      `<ul class="chips">${i.extras.map((x) => `<li class="chip">${esc(x)}</li>`).join('')}</ul>` +
      `<div class="acciones"><button class="btn btn-1" type="button" data-acc="agendar" data-id="${i.id}">${ico('visitas', 'ico-s')} Agendar visita</button><button class="btn btn-wa" type="button" data-acc="compartir" data-id="${i.id}">${ico('wa', 'ico-s')} Compartir por WhatsApp</button></div></div></div>` +
      `<section class="tarjeta pad qa"><h2 class="mini-t">Lo que el asistente responde solo de este inmueble</h2><dl>${i.preguntas.map(([q, a]) => `<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join('')}</dl><p class="nota">Si le preguntan algo que no está aquí, no inventa: se lo pasa a usted.</p></section>${pie()}</section>`;
  }

  /* ───────── RESUMEN ───────── */
  const etiquetaPunto = (x) => `${cap(diaC(x.f))}, ${horaTxt(x.h)} · ${x.p ? x.p.nombre + ' · ' : ''}${lugarSemana(x)} · ${x.res} · ${x.fuera ? 'fuera de su horario (' + x.porque + ')' : 'en su horario'}`;
  function grafico() {
    const dias = Array.from({ length: 7 }, (_, k) => sumar(HOY, k - 6));
    const pct = (m) => (m / 1440 * 100).toFixed(2);
    const cols = dias.map((f) => {
      let bandas;
      if (dsem(f) === 0 || esFeriado(f)) bandas = [[0, 1440]];
      else { const r = rangoDe(f); bandas = [[0, mins(r[0])], [mins(r[1]), 1440]]; }
      const pts = SEMANA.filter((x) => x.f === f).sort((a, b) => mins(a.h) - mins(b.h));
      let prev = -999; let lado = 0;
      const puntos = pts.map((x) => {
        const m = mins(x.h); lado = m - prev < 50 ? (lado <= 0 ? 1 : -1) : 0; prev = m;
        return `<button type="button" class="pto ${x.fuera ? 'es-fuera' : 'es-dentro'}" style="top:${pct(m)}%;left:${50 + lado * 22}%" data-acc="punto" data-i="${SEMANA.indexOf(x)}" aria-label="${esc(etiquetaPunto(x))}"><i></i></button>`;
      }).join('');
      return `<div class="gcol${f === HOY ? ' es-hoy' : ''}">${bandas.map(([a, z]) => `<span class="banda" style="top:${pct(a)}%;height:${pct(z - a)}%"></span>`).join('')}${puntos}</div>`;
    }).join('');
    const pies = dias.map((f) => `<span class="gdia${f === HOY ? ' es-hoy' : ''}"><b>${f === HOY ? 'Hoy' : cap(DIAS_C[dsem(f)])}</b><span>${dnum(f)}</span>${esFeriado(f) ? '<em>feriado</em>' : dsem(f) === 0 ? '<em>libre</em>' : ''}</span>`).join('');
    const ejes = [['12 a. m.', 0], ['6 a. m.', 25], ['12 m.', 50], ['6 p. m.', 75], ['12 a. m.', 100]].map(([t, y]) => `<span style="top:${y}%">${t}</span>`).join('');
    return `<figure class="grafico"><figcaption class="sr">Llegada de los ${K.total} interesados de los últimos 7 días por día y hora; ${K.fuera} llegaron fuera de su horario.</figcaption>` +
      `<ul class="leyenda"><li><i class="ley es-fuera"></i>Fuera de su horario <b>${K.fuera}</b></li><li><i class="ley es-dentro"></i>En su horario <b>${K.total - K.fuera}</b></li><li><i class="ley-banda"></i>Horas en que usted no atiende</li></ul>` +
      `<div class="gcuerpo"><div class="gejes" aria-hidden="true">${ejes}</div><div class="gcols" id="gcols">${cols}<div class="tip" id="tip" role="tooltip" hidden></div></div></div>` +
      `<div class="gpies" aria-hidden="true">${pies}</div></figure>`;
  }
  function tablaSemana() {
    return `<details class="tabla-ver"><summary>Ver los ${K.total} como tabla</summary><div class="tabla-scroll"><table><thead><tr><th scope="col">Día y hora</th><th scope="col">Interesado e inmueble</th><th scope="col">Qué pasó</th><th scope="col">¿Usted atendía?</th></tr></thead><tbody>` +
      SEMANA.map((x) => `<tr><td>${esc(cap(diaC(x.f)))}, ${esc(horaTxt(x.h))}</td><td>${x.p ? esc(x.p.nombre) + ' · ' : ''}${esc(lugarSemana(x))}</td><td>${esc(x.res)}</td><td>${x.fuera ? 'No: ' + esc(x.porque) : 'Sí'}</td></tr>`).join('') +
      `</tbody></table></div></details>`;
  }
  function vistaResumen() {
    const h = Math.round(K.espera / 60);
    const fila = (x) => `<li><span class="rl__h"><b>${esc(cap(diaC(x.f)))}</b>${esc(horaTxt(x.h))}</span><span class="rl__c"><b>${x.p ? esc(x.p.nombre) + ' · ' : ''}${esc(lugarSemana(x))}</b><span>${esc(x.res)}</span></span><span class="rl__p">${esc(x.porque)}</span></li>`;
    return `<section class="vista">${cinta()}<div class="cab"><p class="cab__etq">Últimos 7 días</p><h1>Esta semana, ${K.fuera} de ${K.total} interesados le escribieron cuando usted no atendía.</h1>` +
      `<p class="sub">De noche, de madrugada, en su día libre o en feriado. Sin asistente, esos mensajes esperaban en promedio ${h} horas su respuesta. Con su asistente, ${K.resp} segundos.</p></div>` +
      `<section class="tarjeta pad"><h2 class="mini-t">A qué hora le escriben</h2>${grafico()}${tablaSemana()}</section>` +
      `<div class="versus"><section class="vs vs--sin"><h2>${ico('luna', 'ico-s')} Sin asistente</h2><ul><li>Esperaban <b>${h} horas</b> en promedio, hasta que usted volvía a atender.</li><li>El de las 11 p. m. ya escribió a <b>otros 4 avisos</b>.</li><li>Los califica uno por uno, <b>al día siguiente</b>.</li></ul></section>` +
      `<section class="vs vs--con"><h2>${ico('rayo', 'ico-s')} Con su asistente</h2><ul><li>Respuesta en <b>${K.resp} segundos</b>, a cualquier hora.</li><li><b>${K.citasFuera} citas</b> agendadas mientras usted no atendía.</li><li>Cada uno llega <b>calificado</b>: pago, presupuesto y fecha.</li></ul></section></div>` +
      `<p class="costo">${ico('oferta', 'ico-s')}<span>Un aviso destacado en Urbania cuesta S/${NBSP}${D.urbaniaDestacado} al mes más IGV (tarifa para profesionales, diciembre de 2026). Cada interesado que se va sin respuesta es plata de ese aviso que se pierde.</span></p>` +
      `<h2 class="sec-t">Los que le escribieron fuera de su horario</h2><ul class="rl">${FUERA.map(fila).join('')}</ul>${cta('¿Y sus avisos? Que nadie se quede sin respuesta')}${pie()}</section>`;
  }

  /* ───────── AJUSTES ───────── */
  const AJ = [
    { g: 'Lo que contesta solo', items: [['precio', 'Precio, mantenimiento y lo que incluye'], ['ficha', 'Manda la ficha con fotos'], ['regl', 'Mascotas, estacionamiento y reglamento'], ['req', 'Requisitos para alquilar'], ['mv', `Si entra en Mivivienda (valor máximo S/${NBSP}${nf.format(D.mivivienda)})`], ['agenda', 'Agenda visitas en sus horarios']] },
    { g: 'Lo que siempre le pasa a usted', fijo: true, items: [['ofertas', 'Ofertas y pedidos de descuento'], ['comision', 'Preguntas por comisión'], ['prop', 'Propietarios que quieren vender o alquilar'], ['quejas', 'Quejas o lo que no sabe responder']] },
    { g: 'Seguimiento', items: [['recordar', 'Recordatorio con la ubicación el día de la visita, 8:00 a. m.'], ['despues', '«¿Qué le pareció?» 24 horas después de la visita'], ['parecido', 'Avisa a quien buscaba algo parecido cuando entra un inmueble nuevo'], ['insiste', 'Si no le contestan, no insiste: se lo deja a usted']] }
  ];
  let AJV = {};
  try { AJV = JSON.parse(localStorage.getItem('aa-ajustes')) || {}; } catch (e) { AJV = {}; }
  const ajOn = (k) => AJV[k] !== false;
  function vistaAjustes() {
    const grupo = (g) => `<section class="tarjeta pad aj"><h2 class="mini-t">${g.fijo ? ico('candado', 'ico-s') : ''}${esc(g.g)}</h2>` +
      g.items.map(([k, t]) => { const on = g.fijo ? true : ajOn(k); return `<div class="aj__f"><span id="aj-${k}">${esc(t)}</span><button class="switch" type="button" role="switch" aria-checked="${on}" aria-labelledby="aj-${k}"${g.fijo ? ' aria-disabled="true" data-fijo="1"' : ''} data-acc="ajuste" data-k="${k}"></button></div>`; }).join('') +
      (g.fijo ? '<p class="nota">Estas no se apagan: el asistente nunca negocia precios ni habla de comisiones.</p>' : '') + '</section>';
    return `<section class="vista">${cinta()}<div class="cab"><h1>Ajustes del asistente</h1><p class="sub">Usted decide qué contesta solo y qué le pasa a usted. En la demo, los cambios se guardan solo en este navegador.</p></div>` +
      `<div class="aj-grid">${AJ.map(grupo).join('')}<section class="tarjeta pad aj"><h2 class="mini-t">${ico('reloj', 'ico-s')}Horarios</h2>` +
      `<div class="datos"><div class="dato"><span>El asistente contesta</span><b>Las 24 horas, todos los días</b></div><div class="dato"><span>Usted atiende</span><b>${esc(D.horarioTexto)}</b></div><div class="dato"><span>Visitas</span><b>${esc(D.visitasTexto)}</b></div><div class="dato"><span>Se presenta como</span><b>«Soy el asistente virtual de ${esc(D.asesor.nombre)}»</b></div></div></section></div>` +
      `<section class="tarjeta pad pasos"><h2 class="mini-t">Cómo empezar con sus avisos</h2><ol><li><b>Nos pasa sus avisos</b> (Urbania, Adondevivir, Marketplace o su web) y sus horarios de visita.</li><li><b>Lo conectamos al WhatsApp</b> donde le escriben sus interesados.</li><li><b>Usted revisa las primeras conversaciones</b> y nos dice qué ajustar.</li></ol></section>` +
      `${cta()}${pie()}</section>`;
  }

  /* ───────── HOJAS (diálogos) ───────── */
  const hoja = $('#hoja');
  let alCerrar = null;
  function abrirHoja({ etq, titulo, cuerpo, pie: piso = '' }) {
    const a = $('#aviso'); if (a && a.parentNode === hoja) document.body.appendChild(a);
    hoja.innerHTML = nb(`<div class="hoja__cab"><h2 id="hoja-titulo">${etq ? `<span class="etq">${etq}</span>` : ''}${titulo}</h2><button class="hoja__cerrar" type="button" data-acc="cerrar" aria-label="Cerrar">${ico('cerrar')}</button></div><div class="hoja__cuerpo">${cuerpo}</div>${piso ? `<div class="hoja__pie">${piso}</div>` : ''}`);
    if (!hoja.open) hoja.showModal();
    const c = $('.hoja__cuerpo', hoja); if (c) c.scrollTop = 0;
  }
  function cerrarHoja() { if (hoja.open) hoja.close(); }
  hoja.addEventListener('close', () => { const a = $('#aviso'); if (a && a.parentNode === hoja) document.body.appendChild(a); const f = alCerrar; alCerrar = null; if (f) f(); });
  hoja.addEventListener('click', (ev) => { if (ev.target === hoja) cerrarHoja(); });
  function aviso(t) {
    const a = $('#aviso'); const dentro = hoja.open ? hoja : document.body; if (a.parentNode !== dentro) dentro.appendChild(a);
    a.innerHTML = nb(`${ico('check', 'ico-s')}<span>${t}</span>`); a.classList.add('ver');
    clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('ver'), 3400);
  }
  const urlFicha = (id) => location.href.split('#')[0].split('?')[0] + '#/ficha/' + id;
  function hojaCompartir(id) {
    const i = INM[id]; const url = urlFicha(id);
    abrirHoja({
      etq: 'Compartir por WhatsApp', titulo: esc(etiqueta(i)),
      cuerpo: `<p class="sub">Así le llega al interesado: el enlace se abre con las fotos y los datos, sin descargar nada.</p>` +
        `<div class="wa-prev"><div class="burbuja mia"><span class="wa-prev__card">${foto(i.fotos[0], '', '320px', false)}<span class="wa-prev__t"><b>${esc(etiqueta(i))} · ${esc(precio(i))}</b><span>${i.area}${NBSP}m² · ${i.dorm} dorm. · ${i.banos} baño${i.banos > 1 ? 's' : ''}${i.mant ? ` · mantenimiento S/${NBSP}${nf.format(i.mant)}` : ''}</span><small>${esc(location.host || 'su-ficha')}</small></span></span><span class="burbuja__t">Le comparto la ficha ${esc(del(i.corto))}: ${esc(url)}</span><time>${horaTxt(String(AHORA.getUTCHours()).padStart(2, '0') + ':' + String(AHORA.getUTCMinutes()).padStart(2, '0'))}</time></div></div>` +
        `<p class="nota">En la demo no se envía nada. El enlace de esta ficha sí funciona: puede copiarlo y abrirlo.</p>`,
      pie: `<button class="btn btn-1" type="button" data-acc="copiar" data-url="${esc(url)}">${ico('copiar', 'ico-s')} Copiar enlace</button><button class="btn btn-3" type="button" data-acc="cerrar">Cerrar</button>`
    });
  }
  function hojaAgendar(id) {
    const i = INM[id]; const d1 = hab(1); const d2 = hab(2);
    const op = [[d1, '11:30'], [d1, '17:00'], [d2, '09:30']]; // libres: no chocan con la agenda de ejemplo
    abrirHoja({
      etq: 'Agendar visita', titulo: esc(etiqueta(i)),
      cuerpo: `<p class="sub">Cuando un interesado pide visitar, el asistente le ofrece horarios libres de su agenda y anota la cita. Toque uno para ver qué pasa:</p>` +
        `<div class="horas">${op.map(([f, h]) => `<button class="hora" type="button" data-acc="hora" data-t="${esc(diaN(f) + ', ' + horaTxt(h))}">${esc(cap(diaN(f)))}<b>${horaTxt(h)}</b></button>`).join('')}</div>` +
        `<p class="nota">${esc(punto('Sus horarios de visita: ' + D.visitasTexto.toLowerCase()))} Nunca ofrece una hora que ya está ocupada.</p>`,
      pie: '<button class="btn btn-3" type="button" data-acc="cerrar">Cerrar</button>'
    });
  }
  function hojaInstalar() {
    abrirHoja({
      etq: 'Como una aplicación', titulo: 'Instalar en su celular',
      cuerpo: `<p class="sub">Queda con su ícono en la pantalla de inicio y se abre a pantalla completa, sin la barra del navegador.</p>
        <ol class="pasos-l"><li><b>iPhone (Safari)</b>Toque el botón Compartir (el cuadrado con la flecha) y luego «Agregar a inicio».</li>
        <li><b>Android (Chrome)</b>Toque los tres puntos de arriba a la derecha y luego «Instalar aplicación» o «Agregar a la pantalla principal».</li>
        <li><b>Laptop (Chrome o Edge)</b>En la barra de direcciones, toque el ícono de instalar.</li></ol>`,
      pie: `${instalador ? '<button class="btn btn-1" type="button" data-acc="instalar-ya">Instalar ahora</button>' : ''}<button class="btn btn-3" type="button" data-acc="cerrar">Entendido</button>`
    });
  }
  let instalador = null;
  window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); instalador = ev; });

  /* ───────── Tooltip del gráfico ───────── */
  let tipFijo = null;
  function verTip(btn) {
    const tip = $('#tip'); const box = $('#gcols'); if (!tip || !box) return;
    const x = SEMANA[+btn.dataset.i]; if (!x) return;
    tip.textContent = '';
    const l1 = document.createElement('b'); l1.textContent = `${cap(diaC(x.f))}, ${horaTxt(x.h)}`;
    const l2 = document.createElement('span'); l2.textContent = (x.p ? x.p.nombre + ' · ' : '') + lugarSemana(x);
    const l3 = document.createElement('span'); l3.textContent = x.res;
    const l4 = document.createElement('em'); l4.textContent = x.fuera ? `Fuera de su horario: ${x.porque}` : 'En su horario';
    tip.append(l1, l2, l3, l4);
    tip.hidden = false;
    const b = btn.getBoundingClientRect(); const c = box.getBoundingClientRect();
    const w = tip.offsetWidth; const hgt = tip.offsetHeight;
    let left = b.left - c.left + b.width / 2 - w / 2; left = Math.max(0, Math.min(left, c.width - w));
    let top = b.top - c.top - hgt - 6; if (top < 0) top = b.bottom - c.top + 6;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }
  function ocultarTip() { const t = $('#tip'); if (t) t.hidden = true; tipFijo = null; }
  document.addEventListener('mouseover', (ev) => { const b = ev.target.closest && ev.target.closest('.pto'); if (b) verTip(b); });
  document.addEventListener('mouseout', (ev) => { const b = ev.target.closest && ev.target.closest('.pto'); if (b && !tipFijo && !b.contains(ev.relatedTarget)) ocultarTip(); });
  document.addEventListener('focusin', (ev) => { const b = ev.target.closest && ev.target.closest('.pto'); if (b) verTip(b); });
  document.addEventListener('focusout', (ev) => { const b = ev.target.closest && ev.target.closest('.pto'); if (b) ocultarTip(); });

  /* ───────── Tema ───────── */
  function temaActual() { return document.documentElement.dataset.tema === 'oscuro' ? 'oscuro' : 'claro'; }
  function cambiarTema() {
    const n = temaActual() === 'oscuro' ? 'claro' : 'oscuro';
    document.documentElement.dataset.tema = n;
    try { localStorage.setItem('aa-tema', n); } catch (e) { /* sin almacenamiento */ }
    const m = $('meta[name="theme-color"]'); if (m) m.content = n === 'oscuro' ? '#111A2B' : '#FFFFFF';
    pintar(true);
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let guardado = null; try { guardado = localStorage.getItem('aa-tema'); } catch (x) { /* nada */ }
    if (guardado) return;
    document.documentElement.dataset.tema = e.matches ? 'oscuro' : 'claro'; pintar(true);
  });

  /* ───────── Acciones ───────── */
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-acc]');
    if (!el) { if (tipFijo && !ev.target.closest('#tip')) ocultarTip(); return; }
    const acc = el.dataset.acc;
    if (acc === 'tema') cambiarTema();
    else if (acc === 'instalar') hojaInstalar();
    else if (acc === 'instalar-ya') { if (instalador) { instalador.prompt(); instalador = null; } cerrarHoja(); }
    else if (acc === 'cerrar') cerrarHoja();
    else if (acc === 'rep-saltar') { repParar(); REP.n = repTotal(); repRedibujar(); }
    else if (acc === 'rep-otra') { repParar(); REP.n = 0; repRedibujar(); repIniciar(); }
    else if (acc === 'filtro') { filtro = el.dataset.f; pintar(true); }
    else if (acc === 'compartir') hojaCompartir(el.dataset.id);
    else if (acc === 'agendar') hojaAgendar(el.dataset.id);
    else if (acc === 'hora') { cerrarHoja(); aviso(`${esc(punto('Así quedaría: visita el ' + el.dataset.t))} El asistente la anota en su agenda y le manda la ubicación ese día. En la demo no se guarda.`); }
    else if (acc === 'copiar') {
      const u = el.dataset.url;
      const ok = () => aviso('Enlace copiado. Ábralo en otra pestaña para ver la ficha.');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, () => aviso('No se pudo copiar: mantenga presionado el enlace para copiarlo.'));
      else aviso('No se pudo copiar: mantenga presionado el enlace para copiarlo.');
    }
    else if (acc === 'tomar') aviso('Desde aquí escribe usted y el asistente se calla en ese chat. En la demo no se envía nada.');
    else if (acc === 'ajuste') {
      if (el.dataset.fijo) { aviso('Esta siempre le llega a usted: el asistente no negocia ni habla de comisiones.'); return; }
      const k = el.dataset.k; AJV[k] = !ajOn(k);
      try { localStorage.setItem('aa-ajustes', JSON.stringify(AJV)); } catch (e) { /* nada */ }
      el.setAttribute('aria-checked', String(ajOn(k)));
      aviso(ajOn(k) ? 'Encendido: el asistente lo contesta solo.' : 'Apagado: esa pregunta se la pasa a usted.');
    }
    else if (acc === 'punto') { if (tipFijo === el) { ocultarTip(); } else { verTip(el); tipFijo = el; } }
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && tipFijo) ocultarTip(); });
  document.addEventListener('scroll', (ev) => {
    const g = ev.target && ev.target.id === 'galeria' ? ev.target : null; if (!g) return;
    const n = Math.round(g.scrollLeft / Math.max(1, g.clientWidth));
    $$('.galeria__pts i').forEach((p, k) => p.classList.toggle('on', k === n));
  }, true);

  /* ───────── Ruta y pintado ───────── */
  function ruta() { const h = location.hash.replace(/^#\/?/, '').split('?')[0] || 'hoy'; const [v, a] = h.split('/'); return { v, a }; }
  const VISTAS = ['hoy', 'interesados', 'interesado', 'visitas', 'cartera', 'ficha', 'resumen', 'ajustes'];
  let rutaPrevia = '';
  function pintar(mantener) {
    const r = ruta();
    const v = VISTAS.includes(r.v) ? r.v : 'hoy';
    if (v !== 'hoy') repParar();
    pintarMarco(v);
    const html = v === 'interesados' ? vistaInteresados() : v === 'interesado' ? vistaInteresado(r.a) : v === 'visitas' ? vistaVisitas()
      : v === 'cartera' ? vistaCartera() : v === 'ficha' ? vistaFicha(r.a) : v === 'resumen' ? vistaResumen() : v === 'ajustes' ? vistaAjustes() : vistaHoy();
    const main = $('#contenido'); const clave = v + '/' + (r.a || ''); const y = window.scrollY;
    main.innerHTML = nb(html);
    const vista = $('.vista', main);
    if (mantener === true || clave === rutaPrevia) { if (vista) vista.style.animation = 'none'; window.scrollTo(0, y); }
    else { window.scrollTo(0, 0); if (rutaPrevia) main.focus({ preventScroll: true }); }
    if (v === 'hoy') { const ch = $('#tel-chat'); if (ch) ch.scrollTop = ch.scrollHeight; if (REP.activo) { /* sigue solo */ } else repPreparar(); }
    rutaPrevia = clave;
    const tit = { hoy: 'Hoy', interesados: 'Interesados', interesado: porId[r.a] ? porId[r.a].nombre : 'Interesados', visitas: 'Visitas', cartera: 'Cartera', ficha: INM[r.a] ? etiqueta(INM[r.a]) : 'Cartera', resumen: 'Resumen de la semana', ajustes: 'Ajustes' }[v];
    document.title = `${tit} · Asistente de ${D.asesor.nombre}`;
  }
  if (Q.get('depurar') === '1') window.__aa = { INT, SEMANA, AGENDA, K, PARA, HOY, MIN };
  window.addEventListener('hashchange', () => { if (hoja.open) { alCerrar = null; hoja.close(); } ocultarTip(); pintar(false); });
  pintar(false);
})();
