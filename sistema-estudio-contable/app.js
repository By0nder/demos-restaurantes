/* Sistema del estudio contable — demo navegable GENÉRICA (13-dic-2026, Kallari).
   Una sola página, sin servidor: los datos de ejemplo están en datos.js y lo que el usuario hace (firmar, pedir
   documentos, registrar pagos) se guarda en su navegador para que la demo se sienta real. Todo en hora de Lima.
   El nombre del estudio sale de la URL: ?estudio=Estudio%20Contable%20Ramos (sin él, el de datos.js). */
(() => {
  'use strict';
  const D = window.DATOS;

  /* ───────── El estudio que mira la demo (?estudio=…) ───────── */
  const WA_KALLARI = 'https://wa.me/51941571821?text=' + encodeURIComponent('Hola José, vi la demo del sistema para mi estudio');
  const ES_APP = (() => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } })();
  const nombreDeUrl = () => {
    let n = '';
    try { n = new URLSearchParams(location.search).get('estudio') || ''; } catch (e) { n = ''; }
    // Instalada como app abre sin la URL de la invitación: ahí (y solo ahí) se usa el nombre que trajo esa invitación.
    try { if (n) localStorage.setItem('sec-estudio', n); else if (ES_APP) n = localStorage.getItem('sec-estudio') || ''; } catch (e) { /* sin almacenamiento */ }
    n = n.replace(/[\u0000-\u001f\u007f<>{}[\]\\^`|]/g, ' ').replace(/\s+/g, ' ').trim();
    if (n.length > 64) { // se corta en la última palabra entera y sin un «y», «de» o «&» colgando al final
      const c = n.slice(0, 65);
      n = (/\s/.test(c) ? c.replace(/\s+\S*$/, '') : c.slice(0, 64))
        .replace(/(?:\s+(?:y|e|de|del|la|las|los|el|en|&|[-–·,]))+$/i, '').replace(/[\s,;:·–-]+$/, '');
    }
    if (!/\p{L}/u.test(n)) return '';
    // TODO EN MAYÚSCULAS o todo en minúsculas (como suele venir de Google Maps) → Tipo Título; lo demás se respeta.
    if (n === n.toUpperCase() || n === n.toLowerCase()) {
      const sigla = (w) => (w.length === 2 && !/^(de|la|el|en|lo|al|su|mi|tu|ya)$/i.test(w)) ||
        (w.length >= 3 && w.length <= 4 && (!/[aeiouáéíóú]/i.test(w) || /[^aeiouáéíóúy]{2}$/i.test(w)));
      n = n.split(' ').map((w) => (/^\p{L}+$/u.test(w) && sigla(w) ? w.toUpperCase() : w.toLowerCase())).join(' ')
        .replace(/(^|[\s(&/"«-])(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase())
        .replace(/\b(De|Del|La|Las|Los|El|Y|E|En)\b/g, (w, x, i) => (i ? w.toLowerCase() : w))
        .replace(/\b(S\.?a\.?c\.?|E\.?i\.?r\.?l\.?|S\.?r\.?l\.?|S\.?a\.?a\.?|Cpc|Sac|Eirl|Srl)(?=\s|$|\.)/gi, (w) => w.toUpperCase());
    }
    return n;
  };
  const NOMBRE_URL = nombreDeUrl();
  if (NOMBRE_URL) D.estudio.nombre = NOMBRE_URL;
  const ESTUDIO = D.estudio.nombre;
  // Lo propio del nombre (sin «Estudio Contable», «Asesores», «S.A.C.»…): para el sello y el monograma.
  const GENERICAS = /^(estudios?|contables?|contadore?s?|contadoras?|asesor(?:es|as|a)?|asesor[ií]as?|consultor(?:es|as|a)?|consultor[ií]as?|auditor(?:es|as|a)?|auditor[ií]as?|tributari[oa]s?|asociad[oa]s?|cpc|c\.?p\.?c\.?|empresariales?|integrales?|servicios?|corporaci[oó]n|grupo|group|financier[oa]s?|finanzas|contabilidad(?:es)?|soluci[oó]n|soluciones|jur[ií]dic[oa]s?|abogad[oa]s?|legal(?:es)?|per[uú]|lima|mi|tu|su|y|e|&|de|del|la|las|el|los|en|s\.?a\.?c\.?|e\.?i\.?r\.?l\.?|s\.?r\.?l\.?|s\.?a\.?a?\.?|sac|eirl|srl)$/i;
  const SIN_SOCIEDAD = (n) => n.replace(/(^|\s)(s\.\s?a\.\s?c\.?|e\.\s?i\.\s?r\.\s?l\.?|s\.\s?r\.\s?l\.?|s\.\s?a\.\s?a\.?|s\.\s?a\.?|sac|eirl|srl|saa)(?=\s|$)/gi, ' ');
  const palabrasPropias = (n) => SIN_SOCIEDAD(n).replace(/(^|\s)(\p{Lu})\s*&\s*(\p{Lu})(?=\s|$)/gu, '$1$2&$3').replace(/(?<!\p{L})'|'(?!\p{L})/gu, ' ').replace(/[.,;:()"«»|]/g, ' ').split(/[\s/–—-]+/).filter((w) => w && w !== '&' && !GENERICAS.test(w));
  const conAsociados = /(&|\by\b)\s*asociad[oa]s/i.test(ESTUDIO);
  const PROPIO = (() => {
    const p = palabrasPropias(ESTUDIO);
    if (!p.length) return '';
    // «Prado & Cuzcano»: el & entre las dos palabras propias se queda.
    const re = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (p.length === 2 && new RegExp(re(p[0]) + '\\s*&\\s*' + re(p[1]), 'iu').test(ESTUDIO)) return p[0] + ' & ' + p[1];
    return p.join(' ') + (conAsociados ? ' & Asociados' : '');
  })();
  const MONOGRAMA = (() => {
    const p = palabrasPropias(ESTUDIO).filter((w) => /[\p{L}\p{N}]/u.test(w[0]));
    if (!p.length) { const w = SIN_SOCIEDAD(ESTUDIO).replace(/^estudio\s+/i, '').split(/\s+/).filter((x) => /^\p{L}/u.test(x)); return w.length >= 2 ? (w[0][0] + w[1][0]).toUpperCase() : 'EC'; }
    if (p.length === 1 && p[0].length <= 3) return p[0].toUpperCase(); // «J&M», «ABC»
    if (p.length === 1) return (p[0][0] + (conAsociados ? '&A' : '')).toUpperCase();
    return (p[0][0] + p[1][0]).toUpperCase();
  })();
  // «del Estudio Contable Ramos» / «de Ramos & Asociados» (para «Le escribimos …»).
  const DEL_ESTUDIO = /^estudio\b/i.test(ESTUDIO) ? 'del ' + ESTUDIO : 'de ' + ESTUDIO;
  // Para las métricas: un id por estudio invitado (la invitación trae su nombre en la URL).
  const SLUG = (NOMBRE_URL ? 'sec-' + NOMBRE_URL.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '') : '') || 'sistema-estudio-contable';
  window.KALLARI_DEMO_SLUG = SLUG;
  // Al instalarla en el iPhone o iPad, el ícono lleva el nombre de su estudio.
  // En tablet (720-1279 px) el riel solo muestra el monograma: el nombre va como antetítulo de cada vista (app.css).
  try { document.getElementById('contenido').dataset.estudio = ESTUDIO; } catch (e) { /* nada */ }
  try { const m = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (m && NOMBRE_URL) { const t = ESTUDIO.length <= 24 ? ESTUDIO : PROPIO || ESTUDIO; m.content = t.length <= 24 ? t : t.slice(0, 25).replace(/\s+\S*$/, '') || t.slice(0, 24); } } catch (e) { /* nada */ }
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const nf = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 });
  const nf2 = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const soles = (n) => 'S/ ' + nf.format(Math.round(n));
  const soles2 = (n) => 'S/ ' + nf2.format(n);

  /* Ajustes tributarios de la demo (verificados el 2-dic-2026 con fuentes de SUNAT). */
  const T = {
    igv: 0.18,            // 2026: 15.5 % IGV + 2.5 % IPM; 2027: 15 % + 3 % (Ley 32387): el total sigue en 18 %
    igvRestaurante: 0.105, // restaurantes y hoteles MYPE: 2026 = 8 % + 2.5 %; 2027 = 12 % + 3 % (Ley 31556 mod. por Ley 32219). Se ajusta abajo según el periodo.
    rentaMype: 0.01,      // MYPE Tributario, ingresos del año hasta 300 UIT
    rentaGeneral: 0.015,  // Régimen General: coeficiente o 1.5 %
    rer: 0.015,           // RER: cuota mensual de 1.5 %
    essalud: 0.09,
    sueldoPromedio: 1650,
    uit: 5500
  };

  /* ───────── Fechas (todo en hora de Lima) ───────── */
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const F = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const iso = (dt) => dt.toISOString().slice(0, 10);
  const sumar = (s, n) => { const d = F(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const dif = (a, b) => Math.round((F(b) - F(a)) / 864e5);
  const dsem = (s) => F(s).getUTCDay();
  const dia = (s) => +s.slice(8, 10);
  const mesI = (s) => +s.slice(5, 7) - 1;
  const esHabil = (s) => { const w = dsem(s); return w !== 0 && w !== 6 && !D.feriados[s]; };
  const sumarHabiles = (s, n) => { let d = s; let k = 0; while (k < n) { d = sumar(d, 1); if (esHabil(d)) k++; } return d; };
  const habilesEntre = (a, b) => { let n = 0; let d = a; while (d < b) { d = sumar(d, 1); if (esHabil(d)) n++; } return n; };
  const quintoHabil = (y, m) => { let d = `${y}-${String(m).padStart(2, '0')}-01`; let k = esHabil(d) ? 1 : 0; while (k < 5) { d = sumar(d, 1); if (esHabil(d)) k++; } return d; };
  const corta = (s) => `${DIAS_C[dsem(s)]} ${dia(s)} ${MESES_C[mesI(s)]}`;
  const larga = (s) => `${DIAS[dsem(s)]} ${dia(s)} de ${MESES[mesI(s)]}`;
  const mesDe = (p) => MESES[mesI(p + '-01')];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function hoyLima() {
    const p = new URLSearchParams(location.search).get('hoy');
    if (p && /^\d{4}-\d{2}-\d{2}$/.test(p)) return p;
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  }
  function horaLima() {
    return +new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Lima', hour: '2-digit', hour12: false }).format(new Date());
  }

  let HOY = hoyLima();
  const PERIODOS = Object.keys(D.cronograma).sort();
  // El periodo que se cierra: el primero cuyo último vencimiento (Buenos Contribuyentes) aún no pasa. Si la fecha ya
  // pasó todo el cronograma cargado, la demo se queda en el último periodo (y dice la fecha que muestra).
  let PER = PERIODOS.find((p) => D.cronograma[p][6] >= HOY);
  let FIJA = false;
  if (!PER) { PER = PERIODOS[PERIODOS.length - 1]; FIJA = true; }
  const VENC = D.cronograma[PER];
  const MES_VENC = VENC[0].slice(0, 7);
  const habilN = (mes, n) => { let d = mes + '-01'; let k = esHabil(d) ? 1 : 0; while (k < n) { d = sumar(d, 1); if (esHabil(d)) k++; } return d; };
  // El preliminar del RCE recién se genera desde el día 8 del mes siguiente (RS 040-2022, art. 8-A.2.1) y sin RCE no hay
  // 621: antes de eso nada puede estar listo. La demo arranca el 8.º día hábil del mes de los vencimientos (3 hábiles
  // antes del primero, que es el 11.º): el lunes 14-dic en diciembre de 2026.
  const BASE = habilN(MES_VENC, 8);
  if (FIJA || HOY < BASE) { HOY = BASE; FIJA = true; }
  if (PER >= '2027-01') T.igvRestaurante = 0.15; // Ley 32219: en 2027 los restaurantes MYPE pasan a 12 % + 3 % IPM
  // Meses del calendario: el del periodo anterior, el de ahora y el siguiente (los que tienen cronograma cargado).
  const iPer = PERIODOS.indexOf(PER);
  const MESES_CAL = [PERIODOS[iPer - 1], PER, PERIODOS[iPer + 1]].filter(Boolean).map((p) => D.cronograma[p][0].slice(0, 7));
  // Los textos de ejemplo hablan del mes que se cierra y de los anteriores: {m0} = el que se cierra, {m1} = el anterior…
  const mesMenos = (p, k) => { const [y, m] = p.split('-').map(Number); const t = y * 12 + (m - 1) - k; return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`; };
  const TOK = { m0: mesDe(PER), m1: mesDe(mesMenos(PER, 1)), m2: mesDe(mesMenos(PER, 2)), m3: mesDe(mesMenos(PER, 3)), a3: mesMenos(PER, 3).slice(0, 4) };
  const textoMes = (s) => String(s).replace(/\{(m0|m1|m2|m3|a3)\}/g, (x, k) => TOK[k]);
  Object.values(D.faltantes).flat().forEach((f) => { f.doc = textoMes(f.doc); });
  Object.values(D.diferencias).flat().forEach((d) => { d.texto = textoMes(d.texto); });
  D.buzon.forEach((b) => { b.titulo = textoMes(b.titulo); b.detalle = textoMes(b.detalle); b.pasos = b.pasos.map(textoMes); });
  D.empresas.forEach((e) => { e.obs = e.obs.map(textoMes); });
  const ULT_DIA_PER = dia(sumar(sumar(PER + '-01', 32).slice(0, 7) + '-01', -1));
  D.recibidos.forEach((r) => { r.fecha = r.fecha || `${PER}-${String(Math.min(r.dia, ULT_DIA_PER)).padStart(2, '0')}`; });
  // Honorarios: los cobra el sistema el día 1 de cada mes; «vencido» = debe este mes y el anterior.
  const MES_HON = MESES[mesI(HOY)];
  const MES_HON_ANT = MESES[(mesI(HOY) + 11) % 12];

  /* ───────── Estado de lo que hace el usuario (en su navegador) ───────── */
  const CLAVE = 'sec-sistema-v1';
  const S = Object.assign({ pasos: {}, firmas: {}, firmaGuardada: null, presentadas: {}, pedidos: {}, buzonVisto: {}, buzonHecho: {}, buzonQuien: {}, buzonPasos: {}, pagos: {}, recibidos: {}, autos: {}, vistaEmp: 'lista', recordados: {} }, leer());
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* sin almacenamiento: la demo sigue igual */ } }

  /* ───────── Empresas: grupo, vencimiento, paso del cierre y estado ───────── */
  const EMP = D.empresas;
  const porId = Object.fromEntries(EMP.map((e) => [e.id, e]));
  const GRUPO_DIG = [0, 1, 2, 2, 3, 3, 4, 4, 5, 5];
  const grupo = (e) => (e.buenContribuyente ? 6 : GRUPO_DIG[+e.ruc[10]]);
  const vence = (e, per = PER) => D.cronograma[per][grupo(e)];
  const habilAntes = (s) => { let d = sumar(s, -1); while (!esHabil(d)) d = sumar(d, -1); return d; };
  const venceSire = (e) => habilAntes(vence(e));
  const nombreGrupo = (g) => (g === 6 ? 'Buenos Contrib.' : 'RUC ' + D.grupos[g]);
  const iniciales = (e) => {
    const p = e.corto.replace(/[&.]/g, ' ').split(/\s+/).filter((w) => w && !/^(la|el|los|las|de|del|y|mi)$/i.test(w));
    return ((p[0] || '')[0] + ((p[1] || p[0] || '')[p[1] ? 0 : 1] || '')).toUpperCase();
  };
  const primerNombre = (e) => e.contacto.replace(/^(Dra?\.|Ing\.|Arq\.)\s*/, '').split(' ')[0];
  const trato = (e) => (/^Dra\./.test(e.contacto) ? 'Dra.' : /^Ing\./.test(e.contacto) ? 'Ing.' : /^Arq\./.test(e.contacto) ? 'Arq.' : '');

  const recibidoOk = (doc) => D.recibidos.some((r) => r.doc === doc && S.recibidos[r.id] === 'ok');
  const nombreDoc = (f) => `${f.tipo} ${f.doc}${f.emisor ? ' de ' + f.emisor : ''}`;
  const faltantesDe = (e) => (D.faltantes[e.id] || []).filter((f) => !recibidoOk(f.doc));
  const diferenciasDe = (e) => D.diferencias[e.id] || [];

  function paso(e) {
    if (S.pasos[e.id] != null) return S.pasos[e.id];
    if (vence(e) < HOY || e.perfil >= 5) return 6;
    const avance = Math.floor(Math.max(0, dif(BASE, HOY)) / 3);
    let p = Math.min(4, e.perfil + avance);
    if (p === 2 && !faltantesDe(e).length) p = 3;
    return p;
  }
  const COLOR = { verde: 'var(--verde)', azul: 'var(--azul)', gris: 'var(--gris)', ambar: 'var(--ambar)', rojo: 'var(--rojo)', riesgo: 'var(--rojo)' };
  function estado(e) {
    const p = paso(e);
    const dl = dif(HOY, vence(e));
    if (p >= 6) return { k: 'presentada', t: e.nrus ? 'Cuota pagada' : 'Presentada', c: 'verde', orden: 6 };
    if (dl >= 0 && dl <= 2 && p < 4) return { k: 'riesgo', t: 'En riesgo', c: 'riesgo', orden: 0 };
    if (p === 5) return { k: 'firmada', t: 'Firmada · por presentar', c: 'azul', orden: 2 };
    if (p === 4) return { k: 'firma', t: 'Por firmar', c: 'azul', orden: 1 };
    if (p === 3) return { k: 'borrador', t: 'Preparando borrador', c: 'gris', orden: 4 };
    if (p === 2) { const n = faltantesDe(e).length; return { k: 'docs', t: n === 1 ? 'Falta 1 documento' : `Faltan ${n} documentos`, c: 'ambar', orden: 3 }; }
    if (p === 1) return diferenciasDe(e).length ? { k: 'cruce', t: 'Con diferencias', c: 'rojo', orden: 3 } : { k: 'cruce', t: 'En cruce', c: 'gris', orden: 5 };
    return { k: 'sire', t: 'Bajando SIRE', c: 'gris', orden: 5 };
  }
  const pasoAplica = (e, i) => !(e.nrus && i <= 1);

  /* Los números del mes (montos enteros, como se declaran). */
  function cuentas(e) {
    const r = Math.round;
    if (e.nrus) return { nrus: true, ingresos: e.ventas, compras: e.compras, cuota: e.nrus.cuota, categoria: e.nrus.categoria, total: e.nrus.cuota };
    const exportacion = e.exporta ? r(e.ventas * 0.92) : 0;
    const gravadas = e.ventas - exportacion;
    // Restaurantes MYPE (Ley 31556): ventas en 154/155 y compras en 156/157, las dos a la tasa especial.
    const tasaV = e.restaurante ? T.igvRestaurante : T.igv;
    const igvV = r(gravadas * tasaV);
    const igvC = r(e.compras * tasaV);
    const c140 = igvV - igvC;                 // impuesto resultante o saldo a favor
    const c184 = c140 - e.saldo;              // 184 = 140 − 145
    const perc = e.percepcion ? r(e.compras * (e.id === 'grifo' ? 0.01 : 0.035)) : 0;
    const igv = Math.max(0, c184 - perc);     // 188 cuando hay percepciones (171)
    const saldoSig = Math.max(0, -c184);
    const percSig = Math.max(0, perc - Math.max(0, c184));
    const tasaRenta = /MYPE/.test(e.regimen) ? T.rentaMype : /RER/.test(e.regimen) ? T.rer : T.rentaGeneral;
    const renta = r(e.ventas * tasaRenta);
    const sfe = e.exporta ? saldoSig : 0;     // saldo a favor del exportador: se compensa con la renta (305)
    const sfeAplicado = Math.min(sfe, renta);
    const rentaPagar = renta - sfeAplicado;
    const remun = e.trabajadores * T.sueldoPromedio;
    const essalud = r(remun * T.essalud);
    const detra = e.detraccion ? r(e.ventas * 1.18 * 0.6 * e.detraccion.tasa / 100) : 0;
    return { gravadas, exportacion, tasaV, igvV, igvC, c140, c184, perc, percSig, saldo: e.saldo, igv, saldoSig, sfe, sfeAplicado, tasaRenta, renta, rentaPagar, remun, essalud, detra, total: igv + rentaPagar };
  }

  /* ───────── Piezas de dibujo ───────── */
  // Arriba del sello va lo propio del nombre del estudio; la letra se achica para que entre en el arco (≈ 184 unidades útiles).
  function textoSello() {
    // El nombre sin «Estudio (Contable)» delante si entra cómodo; si no, lo propio (salvo que sea una sigla o palabra corta).
    const sinEstudio = ESTUDIO.replace(/^estudio\s+(contable(\s+|$))?/i, '') || ESTUDIO; // «Estudio Contable» a secas se queda entero
    const propioSirve = PROPIO.replace(/\s*&\s*Asociad[oa]s$/i, '').replace(/[^\p{L}\p{N}]/gu, '').length >= 5;
    let t = SIN_SOCIEDAD(sinEstudio.length <= 24 || !propioSirve ? sinEstudio : PROPIO).replace(/\s+/g, ' ').toUpperCase()
      .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}.)]+$/gu, '').trim() || 'ESTUDIO CONTABLE';
    if (t.length > 30) t = t.replace(/\s*&\s*ASOCIAD[OA]S$/, '');
    if (t.length > 30) { const c = t.slice(0, 30); t = c.slice(0, Math.max(c.lastIndexOf(' '), 12)).trim(); }
    return t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}.)]+$/gu, '').trim() || 'ESTUDIO CONTABLE'; // sin «-» ni «&» colgando tras el recorte
  }
  function sello(id) {
    const s = Object.assign({}, D.estudio.sello, { arriba: textoSello() });
    const fs = Math.min(14.5, 247 / Math.max(s.arriba.length, 1)); const ls = +(fs * 0.165).toFixed(2);
    return `<svg class="sello-svg" viewBox="0 0 200 200" role="img" aria-label="Sello: CPC ${esc(s.arriba)}">` +
      `<defs><filter id="${id}-t" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="7" result="r"/>` +
      `<feColorMatrix in="r" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.8" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>` +
      `<path id="${id}-a1" d="M 30 100 A 70 70 0 0 1 170 100"/><path id="${id}-a2" d="M 31 100 A 69 69 0 0 0 169 100"/></defs>` +
      `<g filter="url(#${id}-t)" fill="none" stroke="currentColor"><circle cx="100" cy="100" r="94" stroke-width="4"/><circle cx="100" cy="100" r="86" stroke-width="1.6"/><circle cx="100" cy="100" r="54" stroke-width="1.6"/>` +
      `<g fill="currentColor" stroke="none" font-family="Narrow K, Arial Narrow, Arial, sans-serif" font-weight="700" letter-spacing="2.4">` +
      `<text font-size="${fs.toFixed(2)}" letter-spacing="${ls}" text-anchor="middle"><textPath href="#${id}-a1" startOffset="50%">${esc(s.arriba)}</textPath></text>` +
      `<text font-size="9.6" letter-spacing="1.1" text-anchor="middle"><textPath href="#${id}-a2" startOffset="50%">${esc(s.abajo.toUpperCase())}</textPath></text>` +
      `<text x="100" y="109" text-anchor="middle" font-family="Narrow K, Arial Narrow, Arial, sans-serif" font-size="40" font-weight="800" letter-spacing="1">${esc(s.centro)}</text>` +
      `<text x="100" y="130" text-anchor="middle" font-size="9.5" letter-spacing="1.6">${esc(s.pie.toUpperCase())}</text>` +
      `<circle cx="22" cy="100" r="3"/><circle cx="178" cy="100" r="3"/></g></g></svg>`;
  }

  /* Foto de un comprobante (dibujada, para la demo). */
  function comprobante(r, cls = 'comprobante') {
    const boleta = /^B/.test(r.doc);
    let semilla = 0; for (const c of r.doc + r.ruc) semilla = (semilla * 31 + c.charCodeAt(0)) % 9973;
    const rnd = () => { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; };
    let qr = '';
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (rnd() > 0.52 || (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5)) qr += `<rect x="${222 + x * 6}" y="${318 + y * 6}" width="6" height="6"/>`;
    let filas = '';
    for (let i = 0; i < 5; i++) { const w = 70 + rnd() * 90; filas += `<rect x="22" y="${150 + i * 22}" width="${w.toFixed(0)}" height="7" rx="2" fill="#C9CCD8"/><rect x="${240 - (20 + rnd() * 20).toFixed(0)}" y="${150 + i * 22}" width="${(20 + rnd() * 20).toFixed(0)}" height="7" rx="2" fill="#C9CCD8"/>`; }
    const nombre = r.emisor.length > 30 ? r.emisor.slice(0, 29) + '…' : r.emisor;
    return `<svg class="${cls}" viewBox="0 0 300 400" role="img" aria-label="Foto de la ${boleta ? 'boleta' : 'factura'} ${esc(r.doc)} de ${esc(r.emisor)}">` +
      `<rect width="300" height="400" rx="8" fill="#FFFEFA"/><rect x="0" y="0" width="300" height="400" rx="8" fill="url(#luz)" opacity=".5"/>` +
      `<defs><linearGradient id="luz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E9E4D8"/></linearGradient></defs>` +
      `<g font-family="Arial, sans-serif" fill="#1d2030"><text x="22" y="40" font-size="12.5" font-weight="700">${esc(nombre)}</text><text x="22" y="58" font-size="9.5">RUC ${esc(r.ruc)}</text><text x="22" y="72" font-size="8.5" fill="#6b7080">Av. Ejemplo 123 · Lima</text>` +
      `<rect x="176" y="86" width="102" height="44" rx="4" fill="none" stroke="#1d2030" stroke-width="1.2"/><text x="227" y="102" text-anchor="middle" font-size="7.6" font-weight="700">${boleta ? 'BOLETA DE VENTA' : 'FACTURA'} ELECTRÓNICA</text><text x="227" y="119" text-anchor="middle" font-size="10" font-weight="700">${esc(r.doc)}</text>` +
      `<text x="22" y="104" font-size="8.5">Fecha: ${dia(r.fecha)}/${r.fecha.slice(5, 7)}/${r.fecha.slice(0, 4)}</text><text x="22" y="118" font-size="8.5">Moneda: SOLES</text>` +
      `${filas}<line x1="22" y1="268" x2="278" y2="268" stroke="#1d2030" stroke-width=".8"/>` +
      `<text x="22" y="288" font-size="9">OP. GRAVADA</text><text x="278" y="288" text-anchor="end" font-size="9">${nf2.format(r.base)}</text>` +
      `<text x="22" y="302" font-size="9">IGV 18 %</text><text x="278" y="302" text-anchor="end" font-size="9">${nf2.format(r.igv)}</text>` +
      `<text x="22" y="322" font-size="11" font-weight="700">TOTAL S/</text><text x="200" y="322" text-anchor="end" font-size="11" font-weight="700">${nf2.format(r.base + r.igv)}</text>${qr}</g></svg>`;
  }

  function chispa(vals, color) {
    const w = 300; const h = 64; const max = Math.max(...vals); const min = Math.min(...vals) * 0.9;
    const pts = vals.map((v, i) => [i * (w / (vals.length - 1)), h - 8 - ((v - min) / (max - min || 1)) * (h - 18)]);
    const linea = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const u = pts[pts.length - 1];
    return `<svg class="chispa" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${linea} L ${w} ${h} L 0 ${h} Z" fill="${color}" opacity=".1"/><path d="${linea}" fill="none" stroke="${color}" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><circle cx="${u[0]}" cy="${u[1]}" r="4" fill="${color}"/></svg>`;
  }

  /* ───────── Marco: riel, tope y pestañas ───────── */
  const SECCIONES = [
    { id: 'hoy', t: 'Hoy', i: 'hoy' },
    { id: 'empresas', t: 'Empresas', i: 'empresas' },
    { id: 'calendario', t: 'Calendario', i: 'calendario' },
    { id: 'buzon', t: 'Buzón SOL', i: 'buzon' },
    { id: 'cobros', t: 'Honorarios', i: 'cobros' }
  ];
  const buzonPendiente = () => D.buzon.filter((b) => !S.buzonHecho[b.id] && !S.buzonVisto[b.id] && b.nueva).length;

  function pintarMarco(v) {
    const marcas = { buzon: buzonPendiente(), hoy: 0 };
    const mono = `<span class="monograma${MONOGRAMA.length > 2 ? ' monograma--3' : ''}" aria-hidden="true">${esc(MONOGRAMA)}</span>`;
    $('#riel').innerHTML = `<a class="riel__marca" href="#/hoy" aria-label="Inicio: ${esc(ESTUDIO)}">${mono}<span class="riel__nombre${ESTUDIO.length > 26 ? ' riel__nombre--largo' : ''}"><span class="riel__n">${esc(ESTUDIO)}</span><small>${esc(D.estudio.etiqueta)}</small></span></a>` +
      SECCIONES.map((s) => `<a class="riel__item" href="#/${s.id}"${v === s.id ? ' aria-current="page"' : ''}>${ico(s.i)}<span>${s.t}</span>${marcas[s.id] ? `<b class="punto">${marcas[s.id]}</b>` : ''}</a>`).join('') +
      `<div class="riel__pie"><a class="riel__item riel__cta" href="${WA_KALLARI}" target="_blank" rel="noopener">${ico('wa')}<span><span class="solo-ancho">Lo quiero para mi estudio</span><span class="solo-angosto">Lo quiero</span></span></a>` +
      `<a class="riel__item" href="#/automatico"${v === 'automatico' ? ' aria-current="page"' : ''}>${ico('auto')}<span>Automático</span></a>` +
      `<button class="riel__btn" type="button" data-acc="tema">${ico(temaActual() === 'oscuro' ? 'sol' : 'luna')}<span>${temaActual() === 'oscuro' ? 'Modo claro' : 'Modo oscuro'}</span></button>` +
      `<div class="riel__yo" title="Usted · CPC"><b>${ico('persona', 'ico-s')}</b><span>Usted<small>CPC · revisa y firma</small></span></div></div>`;
    const largo = ESTUDIO.length > 20;
    $('#tope').innerHTML = `<a class="tope__marca" href="#/hoy">${mono}<span style="min-width:0"><span class="tope__nombre${largo ? ' tope__nombre--largo' : ''}">${esc(ESTUDIO)}</span>${largo ? '' : `<span class="tope__sub">${esc(D.estudio.etiqueta)}</span>`}</span></a>` +
      `<a class="tope__btn tope__wa" href="${WA_KALLARI}" target="_blank" rel="noopener" aria-label="Lo quiero para mi estudio: escribir por WhatsApp">${ico('wa')}</a>` +
      `<button class="tope__btn" type="button" data-acc="buscar" aria-label="Buscar empresa o RUC">${ico('buscar')}</button>` +
      `<a class="tope__btn" href="#/automatico" aria-label="Lo que el sistema hace solo">${ico('auto')}</a>`;
    $('#pestanas').innerHTML = SECCIONES.map((s) => `<a class="pestana" href="#/${s.id}"${v === s.id ? ' aria-current="page"' : ''}>${ico(s.i)}<span>${s.id === 'cobros' ? 'Cobros' : s.id === 'buzon' ? 'Buzón' : s.t}</span>${marcas[s.id] ? `<b class="punto">${marcas[s.id]}</b>` : ''}</a>`).join('');
  }

  /* ───────── HOY ───────── */
  function cintaDemo() {
    return `<div class="demo-cinta"><span><b>Demo con datos de ejemplo.</b> Así se vería <b>${esc(ESTUDIO)}</b> ${FIJA ? 'el' : 'hoy,'} ${larga(HOY)}. Toque todo: nada sale a ningún cliente.</span>` +
      `<span class="btns"><a class="btn btn-wa btn-chico" href="${WA_KALLARI}" target="_blank" rel="noopener">${ico('wa', 'ico-s')} Lo quiero para mi estudio</a><button class="btn btn-3 btn-chico" type="button" data-acc="instalar">${ico('instalar', 'ico-s')} Instalar en su tablet</button></span></div>`;
  }

  function vistaHoy() {
    const h = horaLima();
    const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
    const pendientes = EMP.filter((e) => paso(e) < 6);
    const porFirmar = EMP.filter((e) => paso(e) === 4).sort((a, b) => vence(a).localeCompare(vence(b)));
    const docs = EMP.filter((e) => estado(e).k === 'docs');
    const nuevas = D.buzon.filter((b) => b.nueva && !S.buzonHecho[b.id]);
    const conPlazo = D.buzon.filter((b) => b.plazo && !S.buzonHecho[b.id]).sort((a, b) => fechaLimite(a).localeCompare(fechaLimite(b)));
    const c = resumenCobro();
    const prox = VENC.find((v) => v >= HOY);
    const gProx = VENC.indexOf(prox);
    const nProx = EMP.filter((e) => grupo(e) === gProx).length;
    const faltan = prox ? dif(HOY, prox) : 0;
    const mesP = mesDe(PER);

    let cuenta = '';
    if (prox) {
      cuenta = `<div class="cuenta" role="note"><span class="cuenta__n">${faltan === 0 ? 'Hoy' : faltan}</span><span class="cuenta__t"><b>${faltan === 0 ? 'vence ' + nombreGrupo(gProx) : faltan === 1 ? 'día para el ' + (gProx ? 'próximo' : 'primer') + ' vencimiento' : 'días para el ' + (gProx ? 'próximo' : 'primer') + ' vencimiento'}</b>${corta(prox)} · ${nombreGrupo(gProx)} · ${nProx} ${nProx === 1 ? 'empresa' : 'empresas'}</span></div>`;
    }

    return `<section class="vista">${cintaDemo()}
      <div class="saludo"><div><p class="etq">${cap(larga(HOY))}</p><h1 class="h1" style="margin-top:8px">${saludo}.</h1>
      <p class="saludo__fecha">Cierre de <b>${mesP}</b>: ${pendientes.length ? `quedan <b>${pendientes.length} de ${EMP.length} empresas</b>; vencen del ${corta(VENC[0])} al ${corta(VENC[6])}.` : `<b>las ${EMP.length} empresas ya están presentadas.</b>`}</p></div>${cuenta}</div>
      <div class="kpis">
        <a class="kpi kpi--firma" href="#/empresas?f=firma"><span class="kpi__cab">${ico('firma', 'ico-s')} Esperan su firma</span><span class="kpi__n">${porFirmar.length}</span><span class="kpi__t">${porFirmar.length ? 'La primera vence el ' + corta(vence(porFirmar[0])) : 'Nada pendiente de firma'}</span></a>
        <a class="kpi kpi--buzon" href="#/buzon"><span class="kpi__cab">${ico('buzon', 'ico-s')} Buzón SOL</span><span class="kpi__n">${nuevas.length}</span><span class="kpi__t">${conPlazo.length ? `${nuevas.length === 1 ? 'nueva' : 'nuevas'} · la más urgente: ${esc(porId[conPlazo[0].emp].corto)}, ${diasHabilesTexto(conPlazo[0])}` : 'Sin plazos abiertos'}</span></a>
        <a class="kpi kpi--docs" href="#/empresas?f=docs"><span class="kpi__cab">${ico('doc', 'ico-s')} Faltan documentos</span><span class="kpi__n">${docs.length}</span><span class="kpi__t">${docs.length ? 'empresas · ya se les pidió por WhatsApp' : 'Todo lo de los clientes llegó'}</span></a>
        <a class="kpi kpi--cobro" href="#/cobros"><span class="kpi__cab">${ico('cobros', 'ico-s')} Honorarios de ${MESES[mesI(HOY)]}</span><span class="kpi__n"><small>S/</small>${nf.format(c.cobrado)}</span><span class="kpi__t">de ${soles(c.total)} · ${c.porCobrar} por cobrar</span></a>
      </div>
      ${tablero()}
      <div class="dos-col">
        <section class="tarjeta pad" aria-labelledby="t-dormia"><div class="cab" style="margin-top:0"><div><p class="etq">${ico('auto', 'ico-s')}</p><h2 class="h2" id="t-dormia">Lo que hizo solo desde anoche</h2></div><a class="btn btn-2 btn-chico" href="#/automatico">Qué hace solo</a></div>${feed()}</section>
        ${tarjetaRecibidos()}
      </div>
      <div class="dos-col">
        <section class="tarjeta pad" aria-labelledby="t-mes"><div class="cab" style="margin-top:0"><h2 class="h2" id="t-mes">${cap(MESES[mesI(MES_VENC + '-01')])} también trae</h2><a class="btn btn-2 btn-chico" href="#/calendario">Calendario</a></div>${mesTrae()}</section>
        <section class="tarjeta pad" aria-labelledby="t-resumen"><div class="cab" style="margin-top:0"><div><h2 class="h2" id="t-resumen">Su resumen de las 7:00</h2><p class="sub">Le llega cada mañana a su WhatsApp.</p></div></div><div class="wa-pant">${resumenWhatsApp()}</div></section>
      </div>
    </section>`;
  }

  function tablero() {
    const mesP = mesDe(PER);
    const cols = VENC.map((fecha, g) => {
      const emps = EMP.filter((e) => grupo(e) === g).sort((a, b) => estado(a).orden - estado(b).orden);
      return { fecha, g, emps };
    });
    // Línea del mes: barras apiladas por día de vencimiento + marca de hoy
    const y0 = MES_VENC + '-01';
    const ult = dia(sumar(sumar(y0, 32).slice(0, 7) + '-01', -1));
    const W = innerWidth < 560 ? 430 : 1000; const X = (d) => 14 + (d - 1) * ((W - 28) / (ult - 1));
    const bw = Math.min(22, ((W - 28) / (ult - 1)) * 0.78);
    const u = 13;
    let svg = '';
    for (let d = 1; d <= ult; d++) {
      const s = MES_VENC + '-' + String(d).padStart(2, '0');
      const finde = !esHabil(s);
      svg += D.feriados[s] ? `<rect x="${X(d) - 4}" y="92" width="8" height="8" rx="2" transform="rotate(45 ${X(d)} 96)" fill="var(--ambar)"><title>Feriado: ${D.feriados[s]}</title></rect>` : `<circle cx="${X(d)}" cy="96" r="${finde ? 1.6 : 2.4}" fill="var(--${finde ? 'linea2' : 'tinta3'})"/>`;
    }
    let rotulo = -9;
    cols.forEach((c) => {
      const d = dia(c.fecha); let y = 86;
      c.emps.slice().reverse().forEach((e) => { svg += `<rect x="${X(d) - bw / 2}" y="${y - u + 1}" width="${bw}" height="${u - 2}" rx="3" fill="${COLOR[estado(e).c]}"/>`; y -= u; });
      svg += `<g class="barra" data-acc="col" data-g="${c.g}" role="button" tabindex="0" aria-label="${corta(c.fecha)}: ${c.emps.length} empresas"><rect x="${X(d) - bw / 2 - 3}" y="${y - 4}" width="${bw + 6}" height="${92 - y + 4}" fill="transparent"/></g>`;
      if (W > 600 || d - rotulo >= 2) { svg += `<text x="${X(d)}" y="114" text-anchor="middle" font-size="13" font-weight="800" fill="var(--tinta)">${d}</text>`; rotulo = d; }
    });
    if (HOY.slice(0, 7) === MES_VENC) {
      const hx = X(dia(HOY));
      svg += `<line x1="${hx}" y1="8" x2="${hx}" y2="100" stroke="var(--rojo)" stroke-width="2" stroke-dasharray="4 3"/><rect x="${hx - 22}" y="0" width="44" height="18" rx="9" fill="var(--rojo)"/><text x="${hx}" y="13" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">HOY</text>`;
    } else if (HOY < MES_VENC) {
      svg += `<text x="14" y="13" font-size="11" font-weight="800" fill="var(--rojo)">← hoy, ${corta(HOY)}</text>`;
    }

    const leyenda = [['Presentada', 'verde'], ['Por firmar', 'azul'], ['Preparando', 'gris'], ['Falta del cliente', 'ambar'], ['Diferencias o riesgo', 'rojo']]
      .map(([t, c]) => `<span><i style="--c:${COLOR[c]}"></i>${t}</span>`).join('') + '<span><i style="--c:var(--ambar);transform:rotate(45deg) scale(.8)"></i>Feriado</span>';

    const columnas = cols.map((c) => {
      const vencida = c.fecha < HOY; const esHoy = c.fecha === HOY;
      const listas = c.emps.filter((e) => paso(e) >= 6).length;
      return `<section class="col${vencida ? ' vencida' : ''}${esHoy ? ' es-hoy' : ''}" id="col-${c.g}" aria-label="Vence el ${larga(c.fecha)}, ${nombreGrupo(c.g)}">
        <div class="col__cab"><div><div class="col__sem">${DIAS_C[dsem(c.fecha)]}${esHoy ? ' · hoy' : ''}</div><div class="col__dia">${dia(c.fecha)}</div></div><div class="col__grupo">${c.g === 6 ? 'Buenos<br>Contribuyentes' : 'RUC ' + D.grupos[c.g]}<small>${listas} de ${c.emps.length} listas</small></div></div>
        <div class="col__avance" aria-hidden="true">${c.emps.map((e) => `<i style="--c:${COLOR[estado(e).c]}"></i>`).join('')}</div>
        ${c.emps.map((e) => { const st = estado(e); return `<a class="chip" href="#/empresas/${e.id}" style="--c:${COLOR[st.c]}"><span class="av av-s">${iniciales(e)}</span><span class="chip__t"><span class="chip__n">${esc(e.corto)}</span><span class="chip__e">${st.t}</span></span></a>`; }).join('')}
      </section>`;
    }).join('');

    return `<section class="tarjeta tablero" style="margin-top:16px" aria-labelledby="t-tablero">
      <div class="tablero__cab"><div><p class="etq">Cronograma SUNAT · periodo ${mesP} ${PER.slice(0, 4)}</p><h2 class="h2" id="t-tablero" style="margin-top:6px">Sus empresas, día por día</h2></div><div class="leyenda">${leyenda}</div></div>
      <svg class="linea-mes" viewBox="0 0 ${W} 120" role="img" aria-label="Línea de ${MESES[mesI(MES_VENC + '-01')]}: cuántas empresas vencen cada día y en qué estado están">${svg}</svg>
      <div class="cols" id="cols">${columnas}</div>
    </section>`;
  }

  function feed() {
    const conSire = EMP.filter((e) => !e.nrus).length;
    const nuevas = D.buzon.filter((b) => b.nueva);
    const falt = Object.values(D.faltantes).flat().filter((f) => /Factura/.test(f.tipo)).length;
    const pedidas = Object.keys(D.faltantes).length;
    const c = resumenCobro();
    const items = [
      ['6:00', `Revisó el buzón SOL de las <b>${EMP.length} empresas</b>: ${nuevas.length} notificaciones nuevas.`, nuevas.map((b) => porId[b.emp].corto).join(', ')],
      ['2:14', `Bajó de SUNAT las propuestas del SIRE de ${mesDe(PER)}: <b>${conSire} de ${conSire}</b> empresas.`, 'Con la API oficial del SIRE.'],
      ['2:41', `Validó <b>486 comprobantes</b> de compra en SUNAT.`, '1 dado de baja por el emisor · 1 proveedor no habido.'],
      ['3:05', `Encontró <b>${falt} facturas</b> que están en SUNAT y los clientes no mandaron.`, 'Ya están en la lista de cada empresa.'],
      ['8:00', `Pidió por WhatsApp los documentos que faltan a <b>${pedidas} empresas</b>.`, 'Con la lista exacta, factura por factura.'],
      ['9:12', `Llegaron <b>${D.recibidos.length} comprobantes</b> por WhatsApp y ya los leyó.`, 'Esperan que alguien los revise y registre.'],
      ['Día 1', `Mandó el cobro del honorario de ${MESES[mesI(HOY)]} a las ${EMP.length} empresas: <b>${c.pagadas} ya pagaron</b>.`, 'Con el Yape y la cuenta del estudio.']
    ];
    return `<ol class="feed">${items.map(([h, t, n]) => `<li><span class="feed__h">${h}</span><span class="feed__t">${t}${n ? `<span class="nota">${esc(n)}</span>` : ''}</span></li>`).join('')}</ol>`;
  }

  function tarjetaRecibidos() {
    const quedan = D.recibidos.filter((r) => !S.recibidos[r.id]);
    return `<section class="tarjeta pad" aria-labelledby="t-recibidos"><div class="cab" style="margin-top:0"><div><p class="etq">${ico('wa', 'ico-s')}</p><h2 class="h2" id="t-recibidos">Llegaron por WhatsApp</h2><p class="sub">Fotos de facturas que mandaron sus clientes. El sistema ya leyó los montos y los validó en SUNAT.</p></div></div>
      ${quedan.length ? `<div style="display:flex;gap:10px;margin:6px 0 16px;overflow:hidden">${quedan.slice(0, 4).map((r, i) => `<div style="flex:none;width:92px;transform:rotate(${[-4, 2, -1, 3][i]}deg)">${comprobante(r)}</div>`).join('')}</div>
      <button class="btn btn-1" type="button" data-acc="recibidos">${ico('foto', 'ico-s')} Revisar ${quedan.length} ${quedan.length === 1 ? 'comprobante' : 'comprobantes'}</button>`
      + `<ul class="items" style="margin-top:14px">${Object.entries(quedan.reduce((m, r) => { m[r.emp] = (m[r.emp] || 0) + 1; return m; }, {})).map(([id, n]) => `<li><span class="av av-s" style="background:var(--gris)">${iniciales(porId[id])}</span><span class="items__t"><b>${esc(porId[id].corto)}</b>${n === 1 ? '1 foto' : n + ' fotos'} · ${esc(porId[id].contacto)}</span></li>`).join('')}</ul>`
        : `<p class="vacio">${ico('check')} Todo lo que llegó ya está registrado.</p>`}
    </section>`;
  }

  function eventosDelMes(mes) { // mes = 'YYYY-MM'
    const ev = [];
    const per = PERIODOS.find((p) => D.cronograma[p][0].slice(0, 7) === mes);
    if (per) D.cronograma[per].forEach((f, g) => { const emps = EMP.filter((e) => grupo(e) === g); ev.push({ f, t: `Vence ${nombreGrupo(g)}`, d: (() => { const n621 = emps.filter((e) => !e.nrus).length; const npl = emps.filter((e) => e.trabajadores > 0).length; const nr = emps.length - n621; return `${n621 ? `621 de ${n621} ${n621 === 1 ? 'empresa' : 'empresas'}` : ''}${npl ? ` y PLAME de ${npl}` : ''}${nr ? `${n621 ? '; ' : ''}cuota del Nuevo RUS de ${nr}` : ''} (${mesDe(per)}).${n621 ? ` El RVIE y el RCE vencen un día hábil antes, el ${corta(habilAntes(f))}.` : ''}`; })(), c: 'azul', emps, per }); });
    const [y, m] = mes.split('-').map(Number);
    const afp = quintoHabil(y, m);
    const conPlanilla = EMP.filter((e) => e.trabajadores > 0).length;
    ev.push({ f: afp, t: 'Aportes AFP', d: `Pago en AFPnet de los aportes de ${MESES[(m + 10) % 12]} (${conPlanilla} empresas con planilla).`, c: 'ambar' });
    if (m === 12 || m === 7) ev.push({ f: `${y}-${m === 7 ? '07' : '12'}-15`, t: 'Gratificación', d: `Gratificación de ${m === 7 ? 'julio' : 'diciembre'} con la bonificación extraordinaria de 9 %: ${conPlanilla} empresas con planilla, según su régimen laboral.`, c: 'ambar' });
    // CTS: depósito en los primeros 15 días naturales de mayo y noviembre (si el 15 no es hábil, pasa al siguiente hábil).
    if (m === 5 || m === 11) { let f = `${y}-${m === 5 ? '05' : '11'}-15`; while (!esHabil(f)) f = sumar(f, 1); ev.push({ f, t: 'Depósito de la CTS', d: `CTS del semestre ${m === 5 ? 'noviembre-abril' : 'mayo-octubre'}: ${conPlanilla} empresas con planilla, según su régimen laboral.`, c: 'ambar' }); }
    if (m === 12) ev.push({ f: `${y}-12-31`, t: 'Cierre del año', d: 'Inventario y saldos al 31 de diciembre para la declaración anual de renta.', c: 'gris' });
    Object.entries(D.feriados).forEach(([f, n]) => { if (f.slice(0, 7) === mes) ev.push({ f, t: n, d: 'Feriado: no cuenta para los plazos del buzón SOL.', c: 'gris', feriado: true }); });
    D.buzon.filter((b) => b.plazo && !S.buzonHecho[b.id]).forEach((b) => { const f = fechaLimite(b); if (f.slice(0, 7) === mes) ev.push({ f, t: `Responder: ${porId[b.emp].corto}`, d: `${b.tipo}: ${b.titulo}.`, c: 'rojo', buzon: b.id }); });
    return ev.sort((a, b) => a.f.localeCompare(b.f));
  }

  function mesTrae() {
    const ev = eventosDelMes(MES_VENC).filter((e) => !e.emps && !e.feriado);
    const venc = `<li><span class="fecha-cubo"><b>${dia(VENC[0])}</b><small>al ${dia(VENC[6])}</small></span><span class="items__t"><b>Declaraciones de ${mesDe(PER)}</b>621 de ${EMP.filter((e) => !e.nrus).length} empresas, PLAME de ${EMP.filter((e) => e.trabajadores > 0).length} y la cuota del Nuevo RUS de ${EMP.filter((e) => e.nrus).length}, según el último dígito del RUC.</span></li>`;
    const fer = Object.keys(D.feriados).filter((f) => f.slice(0, 7) === MES_VENC).map(dia);
    return `<ul class="mes-trae">${venc}${ev.map((e) => `<li><span class="fecha-cubo${e.c === 'rojo' ? ' rojo' : ''}"><b>${dia(e.f)}</b><small>${DIAS_C[dsem(e.f)]}</small></span><span class="items__t"><b>${esc(e.t)}</b>${esc(e.d)}</span></li>`).join('')}
      ${fer.length ? `<li><span class="fecha-cubo"><b>${fer.length}</b><small>feriados</small></span><span class="items__t"><b>Feriados: ${fer.join(', ').replace(/, (\d+)$/, ' y $1')}</b>El sistema ya los descuenta al calcular los plazos del buzón SOL.</span></li>` : ''}</ul>`;
  }

  function resumenWhatsApp() {
    const porFirmar = EMP.filter((e) => paso(e) === 4);
    const nuevas = D.buzon.filter((b) => b.nueva && !S.buzonHecho[b.id]);
    const docs = EMP.filter((e) => estado(e).k === 'docs');
    const c = resumenCobro();
    const prox = VENC.find((v) => v >= HOY);
    const t = `<span class="burbuja__de">Sistema del estudio</span>Buenos días. Esto tiene hoy el estudio:\n` +
      `• ${porFirmar.length} declaraciones esperan su firma${prox ? ` (la primera vence el ${corta(prox)})` : ''}.\n` +
      `• ${nuevas.length} notificaciones nuevas en el buzón SOL: ${nuevas.slice(0, 2).map((b) => `${porId[b.emp].corto} (${b.tipo.toLowerCase()})`).join(nuevas.length > 2 ? ', ' : ' y ')}${nuevas.length > 2 ? ' y ' + (nuevas.length - 2) + ' más' : ''}.\n` +
      `• ${docs.length} empresas no mandan todo todavía: ya se les pidió.\n` +
      `• Honorarios: ${soles(c.cobrado)} de ${soles(c.total)}.\n\nPara firmar, abra el sistema en su tablet.`;
    return `<p class="burbuja">${t}<time>7:00</time></p><p class="burbuja mia">Gracias. Firmo en la tarde.<time>7:12</time></p>`;
  }

  /* ───────── EMPRESAS ───────── */
  const FILTROS = [
    { id: 'todas', t: 'Todas', f: () => true },
    { id: 'firma', t: 'Por firmar', f: (e) => paso(e) === 4 },
    { id: 'docs', t: 'Falta del cliente', f: (e) => estado(e).k === 'docs' },
    { id: 'cruce', t: 'Con diferencias', f: (e) => estado(e).k === 'cruce' && diferenciasDe(e).length > 0 },
    { id: 'prep', t: 'Preparando', f: (e) => ['borrador', 'sire', 'firmada'].includes(estado(e).k) || (estado(e).k === 'cruce' && !diferenciasDe(e).length) },
    { id: 'riesgo', t: 'En riesgo', f: (e) => estado(e).k === 'riesgo' },
    { id: 'listas', t: 'Presentadas', f: (e) => paso(e) >= 6 }
  ];
  let busqueda = '';
  let filtro = 'todas';
  const ancho = () => matchMedia('(min-width: 1000px)').matches;

  function filtrar(todas) {
    const q = busqueda.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const f = todas ? FILTROS[0] : FILTROS.find((x) => x.id === filtro) || FILTROS[0];
    return EMP.filter(f.f).filter((e) => !q || (e.razon + ' ' + e.corto + ' ' + e.ruc + ' ' + e.rubro + ' ' + e.contacto).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q))
      .sort((a, b) => vence(a).localeCompare(vence(b)) || estado(a).orden - estado(b).orden);
  }

  function filaEmpresa(e, actual) {
    const st = estado(e); const p = paso(e);
    const segs = D.pasos.map((x, i) => `<i class="${!pasoAplica(e, i) ? 'na' : i < p ? 'ok' : i === p ? 'va' : ''}"></i>`).join('');
    return `<a class="fila" href="#/empresas/${e.id}" style="--c:${COLOR[st.c]}"${actual ? ' aria-current="true"' : ''}><span class="av">${iniciales(e)}</span>
      <span><span class="fila__n">${esc(e.corto)}</span><span class="fila__d"><span class="ruc">${e.ruc}</span><span>${esc(e.regimen.replace('Régimen ', ''))}</span></span></span>
      <span class="fila__der"><span class="fila__vence">${p >= 6 ? 'Lista' : 'Vence ' + corta(vence(e))}</span><span class="segs" aria-label="${st.t}">${segs}</span></span></a>`;
  }

  function vistaEmpresas(id) {
    const q = new URLSearchParams((location.hash.split('?')[1] || ''));
    if (q.get('f')) { filtro = q.get('f'); history.replaceState(null, '', '#/empresas' + (id ? '/' + id : '')); }
    const conDetalle = id && porId[id];
    const totalHon = EMP.reduce((s, e) => s + e.honorario, 0);
    if (conDetalle && !ancho()) return `<section class="vista">${fichaEmpresa(porId[id])}</section>`;
    const contar = (f) => EMP.filter(f.f).length;
    const lista = filtrar();
    const cab = `<div class="cab"><div><h1 class="h1">Empresas</h1><p class="sub">${EMP.length} empresas · ${soles(totalHon)} de honorarios al mes</p></div><button class="btn btn-1" type="button" data-acc="nueva">${ico('mas', 'ico-s')} Nueva empresa</button></div>`;
    const barra = `<div class="barra-filtros"><label class="buscador"><span class="sr">Buscar empresa o RUC</span>${ico('buscar', 'ico-s')}<input id="busca" type="search" inputmode="search" autocomplete="off" placeholder="Buscar por nombre, RUC o rubro" value="${esc(busqueda)}"></label>
      <div class="vistas" role="group" aria-label="Cómo ver"><button type="button" data-acc="vistaEmp" data-v="lista" aria-pressed="${S.vistaEmp !== 'matriz'}">${ico('lista', 'ico-s')} Lista</button><button type="button" data-acc="vistaEmp" data-v="matriz" aria-pressed="${S.vistaEmp === 'matriz'}">${ico('matriz', 'ico-s')} Matriz</button></div></div>
      <div class="filtros" role="group" aria-label="Filtrar" style="margin-bottom:14px">${FILTROS.filter((f) => f.id === 'todas' || contar(f)).map((f) => `<button class="filtro" type="button" data-acc="filtro" data-f="${f.id}" aria-pressed="${filtro === f.id}">${f.t}<b>${contar(f)}</b></button>`).join('')}</div>`;
    if (S.vistaEmp === 'matriz' && !conDetalle) return `<section class="vista">${cab}${barra}${matriz(lista)}</section>`;
    return `<section class="vista">${cab}${barra}
      <div class="maestro${conDetalle ? ' con-detalle' : ''}"><div class="tarjeta lista" id="lista">${lista.map((e) => filaEmpresa(e, e.id === id)).join('') || '<p class="vacio">Ninguna empresa coincide. Pruebe con otro nombre o el RUC.</p>'}</div>
      ${conDetalle ? `<div>${fichaEmpresa(porId[id])}</div>` : ''}</div></section>`;
  }

  function matriz(lista) {
    const cols = ['SIRE', 'Cruce', 'Documentos', '621', 'PLAME', 'Detracciones', 'Buzón SOL', 'Honorario'];
    const celda = (cls, t, title) => `<td><span class="celda ${cls}" title="${esc(title)}">${t}</span></td>`;
    const filas = lista.map((e) => {
      const p = paso(e); const st = estado(e);
      const b = D.buzon.filter((x) => x.emp === e.id && !S.buzonHecho[x.id]);
      const co = cobroDe(e);
      const tds = [
        e.nrus ? celda('na', '—', 'No aplica: Nuevo RUS') : celda(p > 0 ? 'ok' : 'va', p > 0 ? '✓' : '…', p > 0 ? 'Propuesta descargada' : 'Bajando'),
        e.nrus ? celda('na', '—', 'No aplica') : p > 1 ? celda('ok', '✓', 'Cruce listo') : celda(diferenciasDe(e).length ? 'mal' : 'va', diferenciasDe(e).length || '…', diferenciasDe(e).length + ' diferencias'),
        p > 2 ? celda('ok', '✓', 'Completos') : celda(faltantesDe(e).length ? 'ojo' : 'va', faltantesDe(e).length || '…', faltantesDe(e).length + ' por llegar'),
        e.nrus ? celda('na', '—', 'No aplica: paga la cuota del Nuevo RUS') : p >= 6 ? celda('ok', '✓', 'Presentada') : p >= 4 ? celda('va', p === 5 ? 'F' : '✎', p === 5 ? 'Firmada' : 'Por firmar') : celda(st.k === 'riesgo' ? 'mal' : '', '·', 'En preparación'),
        e.trabajadores ? (p >= 6 ? celda('ok', '✓', 'Presentada') : celda('', e.trabajadores, e.trabajadores + ' trabajadores')) : celda('na', '—', 'Sin planilla'),
        e.detraccion ? celda('ok', e.detraccion.tasa + '%', 'SPOT ' + e.detraccion.que) : celda('na', '—', 'No aplica'),
        b.length ? celda(b.some((x) => x.plazo) ? 'mal' : 'ojo', b.length, b.length + ' notificaciones') : celda('ok', '✓', 'Sin notificaciones'),
        co.estado === 'pagado' ? celda('ok', '✓', 'Pagado') : celda(co.estado === 'vencido' ? 'mal' : 'ojo', co.estado === 'vencido' ? '2' : 'S/', co.estado === 'vencido' ? 'Debe 2 meses' : 'Por cobrar')
      ];
      return `<tr><th scope="row"><a href="#/empresas/${e.id}" class="enlace" style="color:inherit">${esc(e.corto)}</a><br><span class="nota ruc">${e.ruc} · vence ${corta(vence(e))}</span></th>${tds.join('')}</tr>`;
    }).join('');
    return `<div class="tarjeta matriz-caja"><table class="matriz"><thead><tr><th scope="col" style="text-align:left">Empresa</th>${cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas}</tbody></table></div>
      <p class="nota" style="margin-top:10px">Verde: listo · azul: en curso o por firmar · ámbar: falta algo del cliente · rojo: requiere atención. Toque una empresa para abrirla.</p>`;
  }

  function fichaEmpresa(e) {
    const st = estado(e); const p = paso(e); const cu = cuentas(e);
    const v = vence(e); const dl = dif(HOY, v);
    const chips = [`<span class="estado e-${st.c === 'riesgo' ? 'riesgo' : st.c}">${st.t}</span>`, `<span class="estado e-gris">${esc(e.regimen)}</span>`];
    if (e.buenContribuyente) chips.push('<span class="estado e-verde">Buen contribuyente</span>');
    if (e.detraccion) chips.push(`<span class="estado e-gris">Detracción ${e.detraccion.tasa} %</span>`);
    if (e.percepcion) chips.push('<span class="estado e-gris">Percepciones</span>');
    if (e.trabajadores) chips.push(`<span class="estado e-gris">${e.trabajadores} en planilla</span>`);

    const pasos = D.pasos.map((x, i) => `<div class="paso ${!pasoAplica(e, i) ? 'na' : i < p ? 'ok' : i === p ? 'va' : ''}" style="--c:${COLOR[st.c]}"><span class="paso__barra"></span><span>${x.corto}</span></div>`).join('');
    const ahora = bloqueAhora(e, p, st);

    const b = D.buzon.filter((x) => x.emp === e.id);
    const falt = faltantesDe(e); const difs = diferenciasDe(e);
    const co = cobroDe(e);

    return `<article class="ficha">
      <a class="ficha__volver" href="#/empresas">${ico('atras', 'ico-s')} Empresas</a>
      <div class="tarjeta"><div class="ficha__cab"><div><p class="etq">${esc(e.rubro)}</p><h1 class="ficha__razon" style="margin-top:6px">${esc(e.razon)}</h1>
        <p class="ficha__datos"><span>RUC <b class="ruc">${e.ruc}</b></span><span>${e.nrus ? 'Cuota del Nuevo RUS' : '621'}: <b>${corta(v)}</b> (${nombreGrupo(grupo(e))})</span>${e.nrus ? '' : `<span>RVIE y RCE: <b>${corta(venceSire(e))}</b></span>`}<span>${esc(e.contacto)} · ${e.cel}</span></p>
        <div class="ficha__chips">${chips.join('')}</div></div>
        <div class="ficha__acc"><button class="btn btn-wa btn-chico" type="button" data-acc="wa" data-id="${e.id}">${ico('wa', 'ico-s')} WhatsApp</button><button class="btn btn-3 btn-chico" type="button" data-acc="cliente" data-id="${e.id}">${ico('ojo', 'ico-s')} Lo que ve el cliente</button></div></div>
        <div style="padding:0 18px 18px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap"><h2 class="h3">Cierre de ${mesDe(PER)}</h2><span class="nota">${p >= 6 ? 'Completo' : dl > 0 ? `Faltan ${dl} ${dl === 1 ? 'día' : 'días'} para el vencimiento` : dl === 0 ? 'Vence hoy' : 'Venció'}</span></div>
        <div class="pasos" role="img" aria-label="Paso ${Math.min(p + 1, 6)} de 6: ${st.t}">${pasos}</div>${ahora}</div></div>

      <div class="bloques">
        <section class="tarjeta pad"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><h2 class="h3">Los números de ${mesDe(PER)}</h2><span class="nota">${p >= 4 ? 'Borrador listo' : 'Estimado al día'}</span></div>${tablaCuentas(e, cu)}
          <p class="nota" style="margin-top:14px">Ventas de los últimos 6 meses</p>${chispa(e.ventasHist, 'var(--azul)')}</section>
        <section class="tarjeta pad"><h2 class="h3">${falt.length || difs.length ? 'Lo que falta para cerrar' : 'Documentos del mes'}</h2>
          ${falt.length || difs.length ? `<ul class="items">${difs.map((d) => `<li style="--c:var(--rojo);--c-f:var(--rojo-f)"><span class="items__ico">${ico('alerta', 'ico-s')}</span><span class="items__t"><b>${d.tipo === 'nohabido' ? 'Proveedor no habido' : d.tipo === 'anulado' ? 'Comprobante dado de baja' : d.tipo === 'fecha' ? 'Fecha de otro periodo' : 'En SUNAT y no en el estudio'}</b>${esc(d.texto)}</span><span class="items__m">${d.monto ? soles(d.monto) : ''}</span></li>`).join('')}
            ${falt.map((f) => `<li style="--c:var(--ambar);--c-f:var(--ambar-f)"><span class="items__ico">${ico('doc', 'ico-s')}</span><span class="items__t"><b>${esc(f.tipo)} ${esc(f.doc)}</b>${esc(f.emisor || 'Lo manda el cliente')}</span><span class="items__m">${f.monto ? soles2(f.monto) : ''}</span></li>`).join('')}</ul>
            ${falt.length ? `<button class="btn btn-wa" type="button" data-acc="pedir" data-id="${e.id}" style="margin-top:12px">${ico('wa', 'ico-s')} ${S.pedidos[e.id] ? 'Volver a pedir' : 'Pedir por WhatsApp'}</button>${S.pedidos[e.id] ? `<p class="nota" style="margin-top:8px">Pedido hoy, ${S.pedidos[e.id]}</p>` : '<p class="nota" style="margin-top:8px">El sistema ya lo pidió esta mañana; el siguiente recordatorio sale solo en 3 días.</p>'}` : ''}`
        : `<ul class="items"><li style="--c:var(--verde);--c-f:var(--verde-f)"><span class="items__ico">${ico('check', 'ico-s')}</span><span class="items__t"><b>Todo llegó</b>${e.nrus ? 'Boletas y compras del mes completas.' : 'Facturas de compra y venta cuadradas con la propuesta de SUNAT.'}</span></li></ul>`}</section>
        <section class="tarjeta pad"><h2 class="h3">Buzón SOL</h2>${b.length ? `<ul class="items">${b.map((x) => { const hecho = S.buzonHecho[x.id]; return `<li style="--c:${hecho ? 'var(--verde)' : x.plazo ? 'var(--rojo)' : 'var(--gris)'};--c-f:${hecho ? 'var(--verde-f)' : x.plazo ? 'var(--rojo-f)' : 'var(--gris-f)'}"><span class="items__ico">${ico(hecho ? 'check' : 'buzon', 'ico-s')}</span><span class="items__t"><b>${esc(x.tipo)}</b>${esc(x.titulo)}</span><button class="btn btn-2 btn-chico" type="button" data-acc="noti" data-id="${x.id}">Abrir</button></li>`; }).join('')}</ul>` : `<ul class="items"><li style="--c:var(--verde);--c-f:var(--verde-f)"><span class="items__ico">${ico('check', 'ico-s')}</span><span class="items__t"><b>Sin notificaciones</b>Revisado hoy a las 6:00 a. m.</span></li></ul>`}</section>
        <section class="tarjeta pad"><h2 class="h3">Honorario</h2><ul class="items"><li style="--c:${co.estado === 'pagado' ? 'var(--verde)' : co.estado === 'vencido' ? 'var(--rojo)' : 'var(--ambar)'};--c-f:${co.estado === 'pagado' ? 'var(--verde-f)' : co.estado === 'vencido' ? 'var(--rojo-f)' : 'var(--ambar-f)'}"><span class="items__ico">${ico('cobros', 'ico-s')}</span><span class="items__t"><b>${co.estado === 'pagado' ? `Pagado el ${co.dia} de ${MESES[mesI(HOY)]} · ${co.medio}` : co.estado === 'vencido' ? `Debe ${MES_HON_ANT} y ${MES_HON}` : 'Por cobrar'}</b>${soles(e.honorario)} al mes${co.estado !== 'pagado' ? ' · el recordatorio sale solo el día 5' : ''}</span>${co.estado !== 'pagado' ? `<button class="btn btn-2 btn-chico" type="button" data-acc="pago" data-id="${e.id}">Registrar pago</button>` : ''}</li></ul>
          ${e.obs.length ? `<p class="nota" style="margin-top:10px">${e.obs.map(esc).join(' · ')}</p>` : ''}</section>
        <section class="tarjeta pad ancho"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><h2 class="h3">Conversación con ${esc(primerNombre(e))}</h2><span class="nota">WhatsApp del estudio</span></div><div class="wa-pant" style="margin-top:12px">${conversacion(e)}</div></section>
      </div>
    </article>`;
  }

  function bloqueAhora(e, p, st) {
    const v = vence(e);
    let t; let b = '';
    if (p >= 6) {
      const pr = S.presentadas[e.id];
      t = `<b>${e.nrus ? 'Cuota del Nuevo RUS pagada' : 'Presentada'}${pr ? ' · N.° de orden ' + pr.orden : ''}</b>La constancia ya le llegó a ${esc(primerNombre(e))} por WhatsApp y está en su portal.`;
      b = `<button class="btn btn-3" type="button" data-acc="cliente" data-id="${e.id}">${ico('ojo', 'ico-s')} Ver su portal</button>`;
    } else if (p === 5) {
      t = `<b>Firmada por usted</b>Falta generar los registros en el SIRE y presentar el 621 hasta el ${larga(v)}. Al registrar el número de orden, la constancia le llega al cliente sola.`;
      b = `<button class="btn btn-1" type="button" data-acc="presentar" data-id="${e.id}">${ico('check', 'ico-s')} Registrar presentación</button>`;
    } else if (p === 4) {
      t = e.nrus ? `<b>Cuota lista</b>Revise y firme. Vence el ${larga(v)}.` : `<b>Lista para su firma</b>Revise los montos y firme con el dedo. Primero se generan el RVIE y el RCE (hasta el ${corta(venceSire(e))}) y luego se presenta el 621 (hasta el ${corta(v)}).`;
      b = `<button class="btn btn-1" type="button" data-acc="firmar" data-id="${e.id}">${ico('firma', 'ico-s')} Revisar y firmar</button>`;
    } else if (p === 3) {
      t = `<b>${esc(D.estudio.equipo[1].nombre.split(' ')[0])} está armando el borrador</b>Preliminar del RVIE y del RCE registrado; falta cuadrar el 621${e.trabajadores ? ' y la PLAME' : ''}. Los registros vencen el ${corta(venceSire(e))}.`;
      b = `<button class="btn btn-2" type="button" data-acc="borrador-listo" data-id="${e.id}">Marcar borrador listo</button>`;
    } else if (p === 2) {
      t = `<b>${st.t}</b>Ya se le pidió a ${esc(primerNombre(e))} por WhatsApp. Cuando mande las fotos, el sistema las lee y las registra.`;
      b = `<button class="btn btn-wa" type="button" data-acc="pedir" data-id="${e.id}">${ico('wa', 'ico-s')} Pedir otra vez</button>`;
    } else if (p === 1) {
      const n = diferenciasDe(e).length;
      t = n ? `<b>El cruce con SUNAT encontró ${n} ${n === 1 ? 'diferencia' : 'diferencias'}</b>Revíselas antes de usar el crédito fiscal.` : '<b>Cruzando con SUNAT</b>Validando cada comprobante de compra.';
      b = n ? `<button class="btn btn-1" type="button" data-acc="cruce" data-id="${e.id}">${ico('alerta', 'ico-s')} Revisar diferencias</button>` : '';
    } else {
      t = '<b>Bajando la propuesta del SIRE</b>En unos minutos queda lista.';
    }
    return `<div class="ahora"><p class="ahora__t">${t}</p>${b ? `<div class="btns">${b}</div>` : ''}</div>`;
  }

  function tablaCuentas(e, cu) {
    if (cu.nrus) return `<table class="cuentas"><tbody><tr><td>Ingresos del mes</td><td>${soles(cu.ingresos)}</td></tr><tr><td>Compras del mes</td><td>${soles(cu.compras)}</td></tr><tr><td>Categoría del Nuevo RUS</td><td>${cu.categoria}</td></tr><tr class="total"><td>Cuota a pagar</td><td>${soles(cu.cuota)}</td></tr></tbody></table>`;
    const c = (n) => `<span class="casilla">${n}</span>`;
    const pct = (x) => String(+(x * 100).toFixed(1)) + ' %';
    const R = e.restaurante;
    const filas = [];
    if (cu.exportacion) filas.push([`${c(106)}Exportaciones facturadas`, soles(cu.exportacion)]);
    filas.push([`${c(R ? 154 : 100)}${R ? 'Ventas gravadas con tasa especial (base)' : 'Ventas netas gravadas (base)'}`, soles(cu.gravadas)]);
    filas.push([`${c(R ? 155 : 101)}IGV de las ventas (${pct(cu.tasaV)}${R ? ', restaurante MYPE' : ''})`, soles(cu.igvV)]);
    filas.push([`${c(R ? 156 : 107)}Compras netas destinadas a ventas gravadas`, soles(e.compras)]);
    filas.push([`${c(R ? 157 : 108)}Crédito fiscal (${pct(cu.tasaV)})`, '− ' + soles(cu.igvC), 'menos']);
    filas.push([`${c(140)}${cu.c140 < 0 ? 'Saldo a favor del periodo' : 'Impuesto resultante'}`, soles(Math.abs(cu.c140))]);
    if (cu.saldo) filas.push([`${c(145)}Saldo a favor del periodo anterior`, '− ' + soles(cu.saldo), 'menos']);
    filas.push([`${c(184)}${cu.c184 < 0 ? (cu.sfe ? 'Saldo a favor del exportador' : 'Saldo a favor para el próximo mes') : 'Tributo a pagar'}`, soles(Math.abs(cu.c184))]);
    if (cu.perc) { filas.push([`${c(171)}Percepciones del periodo`, '− ' + soles(cu.perc), 'menos']); filas.push([`${c(188)}IGV por pagar${cu.percSig ? ' (quedan ' + soles(cu.percSig) + ' de percepciones)' : ''}`, soles(cu.igv)]); }
    filas.push([`${c(301)}Ingresos netos`, soles(e.ventas)]);
    const rentaT = /RER/.test(e.regimen) ? `Cuota del RER (${pct(cu.tasaRenta)})` : /MYPE/.test(e.regimen) ? `${c(312)}Pago a cuenta de renta (${pct(cu.tasaRenta)})` : `${c(312)}Pago a cuenta de renta: el mayor entre el coeficiente (380) y el ${pct(cu.tasaRenta)} (315)`;
    filas.push([rentaT, soles(cu.renta)]);
    if (cu.sfeAplicado) filas.push([`${c(305)}Saldo a favor del exportador aplicado a la renta`, '− ' + soles(cu.sfeAplicado), 'menos']);
    let extra = '';
    if (e.trabajadores) extra += `<tr><td>PLAME: EsSalud (9 % de ${soles(cu.remun)})<br><span class="nota">${e.trabajadores} trabajadores · se paga aparte</span></td><td>${soles(cu.essalud)}</td></tr>`;
    if (cu.detra) extra += `<tr><td>Detracciones recibidas en el Banco de la Nación<br><span class="nota">Se pueden usar para pagar estos impuestos</span></td><td>${soles(cu.detra)}</td></tr>`;
    return `<table class="cuentas"><tbody>${filas.map(([a, b, c]) => `<tr${c ? ` class="${c}"` : ''}><td>${a}</td><td>${b}</td></tr>`).join('')}<tr class="total"><td>Total a pagar (IGV + renta)</td><td>${soles(cu.total)}</td></tr>${cu.sfe ? `<tr><td colspan="2"><span class="nota">Queda ${soles(cu.sfe - cu.sfeAplicado)} de saldo a favor del exportador para compensar o pedir en devolución.</span></td></tr>` : ''}${extra}</tbody></table>`;
  }

  function conversacion(e) {
    const n = primerNombre(e); const tr = trato(e);
    const saludo = tr ? `${tr} ${e.contacto.split(' ').slice(-1)[0]}` : n;
    const cu = cuentas(e); const p = paso(e);
    const m = [];
    m.push(['mia', `Buenos días, ${saludo}. Le escribimos ${DEL_ESTUDIO}${/\.$/.test(DEL_ESTUDIO) ? '' : '.'} Su declaración de ${mesDe(PER)} vence el ${larga(vence(e))}.`, '8:00']);
    const falt = D.faltantes[e.id] || [];
    if (falt.length && p <= 3) {
      m.push(['mia', `Para cerrar el mes nos faltan:\n${falt.map((f) => `• ${nombreDoc(f)}${f.monto ? ` (${soles2(f.monto)})` : ''}`).join('\n')}\nPuede mandarlas por aquí como foto.`, '8:00']);
      const r = D.recibidos.find((x) => x.emp === e.id);
      if (r) { m.push(['', 'Buenos días, ya le mando', '8:41']); m.push(['', `<svg class="foto-mini" viewBox="0 0 300 400" aria-hidden="true">${comprobante(r, 'x').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>${esc(r.doc)}`, '8:43', true]); m.push(['mia', S.recibidos[r.id] === 'ok' ? 'Recibido y registrado. Gracias.' : 'Recibido. Lo estamos revisando.', '8:43']); }
      if (S.pedidos[e.id]) m.push(['mia', `Le recordamos lo que falta para cerrar ${mesDe(PER)}. Con eso presentamos a tiempo.`, S.pedidos[e.id]]);
    } else if (p >= 6) {
      m.push(['mia', `Listo, ${saludo}: su declaración de ${mesDe(PER)} ya se presentó.${cu.nrus ? `\nCuota del Nuevo RUS: ${soles(cu.total)}` : `\nIGV: ${soles(cu.igv)} · Renta: ${soles(cu.renta)}\nTotal: ${soles(cu.total)}`}\nLa constancia está en su portal.`, '10:20']);
      m.push(['', 'Gracias contador', '10:34']);
    } else {
      m.push(['mia', cu.nrus ? `Su cuota de este mes es de ${soles(cu.total)}.` : `Ya tenemos todos sus documentos. Lo que va a pagar este mes, aproximadamente: ${soles(cu.total)}. Le avisamos al presentar.`, '8:01']);
      m.push(['', 'Perfecto, gracias', '9:15']);
    }
    return m.map(([de, t, h, html]) => `<p class="burbuja${de ? ' mia' : ''}">${de ? '<span class="burbuja__de">Estudio · automático</span>' : ''}${html ? t : esc(t)}<time>${h}</time></p>`).join('');
  }

  /* ───────── BUZÓN SOL ───────── */
  const fechaLimite = (b) => sumarHabiles(sumar(HOY, -b.recibido), b.plazo);
  function diasHabilesTexto(b) { const n = habilesEntre(HOY, fechaLimite(b)); return n <= 0 ? 'vence hoy' : n === 1 ? '1 día hábil' : `${n} días hábiles`; }
  let filtroBuzon = 'todas';
  function vistaBuzon() {
    const ord = D.buzon.slice().sort((a, b) => (!!S.buzonHecho[a.id] - !!S.buzonHecho[b.id]) || (!a.plazo - !b.plazo) || (a.plazo && b.plazo ? fechaLimite(a).localeCompare(fechaLimite(b)) : a.recibido - b.recibido));
    const fl = { todas: () => true, respuesta: (b) => b.plazo && !S.buzonHecho[b.id], nuevas: (b) => b.nueva && !S.buzonVisto[b.id] && !S.buzonHecho[b.id], resueltas: (b) => S.buzonHecho[b.id] };
    const nombres = { todas: 'Todas', respuesta: 'Piden respuesta', nuevas: 'Nuevas', resueltas: 'Resueltas' };
    const lista = ord.filter(fl[filtroBuzon]);
    return `<section class="vista"><div class="cab"><div><h1 class="h1">Buzón SOL</h1><p class="sub">Las ${EMP.length} empresas, revisadas hoy a las 6:00 a. m. con su usuario secundario SOL.</p></div></div>
      <div class="filtros" role="group" aria-label="Filtrar" style="margin-bottom:14px">${Object.keys(fl).map((k) => `<button class="filtro" type="button" data-acc="filtroBuzon" data-f="${k}" aria-pressed="${filtroBuzon === k}">${nombres[k]}<b>${D.buzon.filter(fl[k]).length}</b></button>`).join('')}</div>
      <div class="notis">${lista.map(itemNoti).join('') || '<p class="vacio tarjeta">Nada por aquí.</p>'}</div></section>`;
  }
  function itemNoti(b) {
    const e = porId[b.emp]; const hecho = S.buzonHecho[b.id];
    const n = b.plazo ? habilesEntre(HOY, fechaLimite(b)) : null;
    const c = hecho ? 'verde' : b.plazo ? (n <= 3 ? 'rojo' : 'ambar') : 'gris';
    const caja = hecho ? `<b>${ico('check')}</b><small>Resuelta</small>` : b.plazo ? `<b>${Math.max(0, n)}</b><small>${n === 1 ? 'día háb.' : 'días háb.'}</small>` : '<b>i</b><small>Informa</small>';
    const quien = D.estudio.equipo.find((x) => x.id === (S.buzonQuien[b.id] || b.quien));
    return `<button class="noti${b.nueva && !S.buzonVisto[b.id] && !hecho ? ' nueva' : ''}" type="button" data-acc="noti" data-id="${b.id}"><span class="plazo" style="--c:var(--${c});--c-f:var(--${c}-f)">${caja}</span>
      <span><span class="noti__tipo">${esc(b.tipo)}${b.nueva && !S.buzonVisto[b.id] && !hecho ? '<span class="estado e-rojo">Nueva</span>' : ''}</span><span class="noti__tit" style="display:block">${esc(b.titulo)}</span>
      <span class="noti__emp" style="display:block">${esc(e.corto)} · llegó ${b.recibido === 0 ? 'hoy' : b.recibido === 1 ? 'ayer' : 'hace ' + b.recibido + ' días'}${b.plazo && !hecho ? ` · responder hasta el ${corta(fechaLimite(b))}` : ''} · ${esc(quien.nombre.split(' ')[0])}</span></span></button>`;
  }

  /* ───────── CALENDARIO ───────── */
  let mesCal = null; let diaCal = null;
  function vistaCalendario() {
    const meses = MESES_CAL;
    if (!mesCal) mesCal = meses.includes(HOY.slice(0, 7)) ? HOY.slice(0, 7) : MES_VENC;
    const i = meses.indexOf(mesCal);
    const ev = eventosDelMes(mesCal);
    const primero = mesCal + '-01';
    const ult = dia(sumar(sumar(primero, 32).slice(0, 7) + '-01', -1));
    const desfase = (dsem(primero) + 6) % 7;
    if (!diaCal || diaCal.slice(0, 7) !== mesCal) diaCal = HOY.slice(0, 7) === mesCal ? HOY : (ev.find((x) => x.emps) || { f: primero }).f;
    let celdas = '';
    for (let k = 0; k < desfase; k++) celdas += '<span class="dia fuera" aria-hidden="true"></span>';
    for (let d = 1; d <= ult; d++) {
      const s = mesCal + '-' + String(d).padStart(2, '0');
      const evs = ev.filter((x) => x.f === s);
      const cls = ['dia', !esHabil(s) ? 'finde' : '', D.feriados[s] ? 'feriado' : '', s === HOY ? 'es-hoy' : ''].join(' ');
      celdas += `<button class="${cls}" type="button" data-acc="dia" data-d="${s}" aria-pressed="${s === diaCal}" aria-label="${larga(s)}${evs.length ? ': ' + evs.map((x) => x.t).join(', ') : ''}"><span class="dia__n">${d}</span><span class="dia__evs">${evs.map((x) => `<span class="dia__ev" style="--c:var(--${x.c});--c-f:var(--${x.c}-f)">${esc(x.emps ? nombreGrupo(D.cronograma[x.per].indexOf(x.f)) : x.t)}</span>`).join('')}</span></button>`;
    }
    const delDia = ev.filter((x) => x.f === diaCal);
    const panel = `<aside class="tarjeta pad cal-dia" aria-live="polite"><p class="etq">${diaCal === HOY ? 'Hoy' : DIAS[dsem(diaCal)]}</p><h3>${dia(diaCal)} de ${MESES[mesI(diaCal)]}</h3>
      ${delDia.length ? delDia.map((x) => `<div style="margin-top:12px"><span class="estado e-${x.c}">${esc(x.t)}</span><p style="margin-top:8px;font-size:15px">${esc(x.d)}</p>${x.emps ? `<div style="display:grid;gap:6px;margin-top:10px">${x.emps.map((e) => { const st = estado(e); return `<a class="chip" href="#/empresas/${e.id}" style="--c:${COLOR[st.c]}"><span class="av av-s">${iniciales(e)}</span><span class="chip__t"><span class="chip__n">${esc(e.corto)}</span><span class="chip__e">${x.per === PER ? st.t : x.per < PER ? 'Presentada' : 'Pendiente'}</span></span></a>`; }).join('')}</div>` : ''}${x.buzon ? `<button class="btn btn-2 btn-chico" type="button" data-acc="noti" data-id="${x.buzon}" style="margin-top:10px">Abrir notificación</button>` : ''}</div>`).join('') : `<p class="sub" style="margin-top:8px">${esHabil(diaCal) ? 'Nada vence este día.' : 'Día no hábil.'}</p>`}</aside>`;
    return `<section class="vista"><div class="cab"><div><h1 class="h1">Calendario</h1><p class="sub">Lo que vence en sus ${EMP.length} empresas, con feriados y plazos del buzón SOL.</p></div></div>
      <div class="cal-envoltura"><div class="tarjeta pad"><div class="cal-cab"><button class="btn btn-3" type="button" data-acc="mes" data-m="${i - 1}" ${i <= 0 ? 'disabled' : ''} aria-label="Mes anterior">${ico('atras', 'ico-s')}</button><h2 class="h2">${cap(MESES[mesI(primero)])} ${primero.slice(0, 4)}</h2><button class="btn btn-3" type="button" data-acc="mes" data-m="${i + 1}" ${i >= meses.length - 1 ? 'disabled' : ''} aria-label="Mes siguiente">${ico('flecha', 'ico-s')}</button></div>
      <div class="cal">${['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map((d) => `<span class="cal__sem">${d}</span>`).join('')}${celdas}</div>
      <div class="leyenda" style="margin-top:14px"><span><i style="--c:var(--azul)"></i>Declaraciones</span><span><i style="--c:var(--ambar)"></i>Planilla y AFP</span><span><i style="--c:var(--rojo)"></i>Plazos del buzón SOL</span><span><i style="--c:var(--gris)"></i>Feriados y cierre</span></div></div>${panel}</div></section>`;
  }

  /* ───────── HONORARIOS ───────── */
  function cobroDe(e) { return S.pagos[e.id] ? { estado: 'pagado', ...S.pagos[e.id] } : D.cobros[e.id] || { estado: 'pendiente' }; }
  function resumenCobro() {
    let total = 0; let cobrado = 0; let pagadas = 0; let deuda = 0;
    EMP.forEach((e) => { const c = cobroDe(e); total += e.honorario; if (c.estado === 'pagado') { cobrado += e.honorario; pagadas++; } if (c.estado === 'vencido') deuda += e.honorario; });
    return { total, cobrado, pagadas, porCobrar: EMP.length - pagadas, deuda };
  }
  let filtroCobro = 'todos';
  function vistaCobros() {
    const c = resumenCobro(); const pct = c.cobrado / c.total;
    const R = 52; const L = 2 * Math.PI * R;
    const anillo = `<svg class="anillo" viewBox="0 0 128 128" role="img" aria-label="${Math.round(pct * 100)} % cobrado"><circle cx="64" cy="64" r="${R}" fill="none" stroke="var(--linea2)" stroke-width="12"/><circle cx="64" cy="64" r="${R}" fill="none" stroke="var(--verde)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(L * pct).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 64 64)"/><text class="anillo__n" x="64" y="72" text-anchor="middle" font-size="26" fill="var(--tinta)">${Math.round(pct * 100)}%</text></svg>`;
    const hist = D.honorariosHist.slice(); hist[hist.length - 1] = c.total / 1000;
    const max = Math.max(...hist) * 1.12; const W = 600; const H = 190; const bw = W / hist.length;
    const mesHoy = mesI(HOY);
    const barras = hist.map((v, k) => { const h = (v / max) * (H - 40); const m = (mesHoy - (hist.length - 1 - k) + 24) % 12; const ult = k === hist.length - 1; return `<rect x="${k * bw + 8}" y="${H - 24 - h}" width="${bw - 16}" height="${h}" rx="5" fill="${ult ? 'var(--azul)' : 'var(--linea2)'}"/>${ult ? `<rect x="${k * bw + 8}" y="${H - 24 - (c.cobrado / 1000 / max) * (H - 40)}" width="${bw - 16}" height="${(c.cobrado / 1000 / max) * (H - 40)}" rx="5" fill="var(--verde)"/>` : ''}<text x="${k * bw + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tinta3)">${MESES_C[m]}</text>${ult || k === 0 ? `<text x="${k * bw + bw / 2}" y="${H - 30 - h}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--tinta)">${nf.format(v * 1000)}</text>` : ''}`; }).join('');
    const fl = { todos: () => true, cobrar: (e) => cobroDe(e).estado !== 'pagado', pagados: (e) => cobroDe(e).estado === 'pagado' };
    const lista = EMP.filter(fl[filtroCobro]).sort((a, b) => ({ vencido: 0, pendiente: 1, pagado: 2 }[cobroDe(a).estado] - { vencido: 0, pendiente: 1, pagado: 2 }[cobroDe(b).estado]) || b.honorario - a.honorario);
    const filas = lista.map((e) => {
      const co = cobroDe(e); const col = co.estado === 'pagado' ? 'verde' : co.estado === 'vencido' ? 'rojo' : 'ambar';
      return `<div class="fila" style="--c:var(--${col});grid-template-columns:40px 1fr auto"><span class="av">${iniciales(e)}</span><span><a class="fila__n" href="#/empresas/${e.id}" style="text-decoration:none">${esc(e.corto)}</a><span class="fila__d"><span class="num"><b style="color:var(--tinta)">${soles(e.honorario)}</b> al mes</span><span class="estado e-${col}">${co.estado === 'pagado' ? `Pagó el ${co.dia} · ${co.medio}` : co.estado === 'vencido' ? 'Debe 2 meses' : 'Por cobrar'}</span></span></span>
        <span class="btns" style="justify-content:flex-end">${co.estado !== 'pagado' ? `<button class="btn btn-3 btn-chico" type="button" data-acc="recordar" data-id="${e.id}"${S.recordados[e.id] ? ' disabled' : ''}>${ico('wa', 'ico-s')}${S.recordados[e.id] ? 'Recordado' : 'Recordar'}</button><button class="btn btn-2 btn-chico" type="button" data-acc="pago" data-id="${e.id}">Pagó</button>` : `${ico('check', 'ico-s')}`}</span></div>`;
    }).join('');
    return `<section class="vista"><div class="cab"><div><h1 class="h1">Honorarios</h1><p class="sub">${cap(MESES[mesHoy])} ${HOY.slice(0, 4)} · el sistema cobra solo: día 1 el monto y día 5 un recordatorio amable.</p></div></div>
      <div class="resumen-cobro"><div class="tarjeta pad anillo-caja">${anillo}<div><p class="etq">Cobrado</p><p class="grande" style="margin-top:6px">${soles(c.cobrado)}</p><p class="sub" style="margin-top:6px">de ${soles(c.total)} · ${c.pagadas} de ${EMP.length} empresas</p>${c.deuda ? `<p class="estado e-rojo" style="margin-top:10px">${soles(c.deuda * 2)} atrasado</p>` : ''}</div></div>
      <div class="tarjeta pad"><p class="etq">Lo que facturó el estudio · 12 meses</p><svg class="barras" viewBox="0 0 ${W} ${H}" role="img" aria-label="Honorarios de los últimos 12 meses">${barras}</svg></div></div>
      <div class="filtros" role="group" aria-label="Filtrar" style="margin:18px 0 12px">${Object.keys(fl).map((k) => `<button class="filtro" type="button" data-acc="filtroCobro" data-f="${k}" aria-pressed="${filtroCobro === k}">${{ todos: 'Todas', cobrar: 'Por cobrar', pagados: 'Pagadas' }[k]}<b>${EMP.filter(fl[k]).length}</b></button>`).join('')}</div>
      <div class="tarjeta lista">${filas}</div></section>`;
  }

  /* ───────── AUTOMÁTICO ───────── */
  function vistaAutomatico() {
    const on = (a) => (S.autos[a.id] != null ? S.autos[a.id] : a.activo);
    return `<section class="vista"><div class="cab"><div><h1 class="h1">Lo que hace solo</h1><p class="sub">Mientras usted atiende a sus clientes, el sistema trabaja con su usuario secundario SOL, la API del SIRE y el WhatsApp del estudio.</p></div></div>
      <div class="autos">${D.automaticos.map((a) => `<div class="tarjeta auto"><div><h3>${esc(a.titulo)}</h3><span class="auto__cuando">${ico('reloj', 'ico-s')}${esc(a.cuando)}</span><p>${esc(a.como)}</p></div><button class="interruptor" type="button" role="switch" aria-checked="${on(a)}" aria-label="${esc(a.titulo)}" data-acc="auto" data-id="${a.id}"></button></div>`).join('')}</div>
      <div class="dos-col">
        <section class="tarjeta pad"><h2 class="h2">Su equipo</h2><p class="sub" style="margin-top:6px">Cada uno ve lo suyo. Lo que sale a SUNAT pasa por su firma.</p><ul class="items" style="margin-top:8px">${D.estudio.equipo.map((p, k) => `<li><span class="av" style="background:${['#1B2A80', '#7A4BC0', '#1D7349'][k]}${p.yo ? ';color:#fff' : ''}">${p.yo ? ico('persona', 'ico-s') : esc(p.ini)}</span><span class="items__t"><b>${esc(p.nombre)}</b>${esc(p.rol)}</span></li>`).join('')}</ul></section>
        <section class="tarjeta pad"><h2 class="h2">Así se conecta</h2><ul class="items" style="margin-top:8px">
          <li><span class="items__ico">${ico('persona', 'ico-s')}</span><span class="items__t"><b>Usuario secundario SOL por empresa</b>Para leer el buzón SOL. La clave principal sigue siendo del dueño.</span></li>
          <li><span class="items__ico">${ico('doc', 'ico-s')}</span><span class="items__t"><b>Credenciales API del SIRE</b>Se generan en el menú SOL de cada empresa; con eso se bajan las propuestas sin entrar a mano.</span></li>
          <li><span class="items__ico">${ico('wa', 'ico-s')}</span><span class="items__t"><b>WhatsApp del estudio</b>Los avisos y pedidos salen del número del estudio, con su nombre.</span></li>
          <li><span class="items__ico">${ico('firma', 'ico-s')}</span><span class="items__t"><b>La presentación sigue siendo suya</b>El 621 se presenta en SUNAT Operaciones en Línea con los montos que usted firmó; el sistema guarda la constancia y se la manda al cliente.</span></li></ul></section>
      </div>
      <section class="tarjeta pad" style="margin-top:16px"><h2 class="h3">Esta demo</h2><p class="sub" style="margin-top:6px">Empresas, montos y notificaciones son de ejemplo; los vencimientos siguen el cronograma de SUNAT por último dígito del RUC (los de 2027, con su regla de días hábiles mientras SUNAT publica la tabla del año). Lo que usted toque se guarda solo en este equipo.</p>
        <div class="btns" style="margin-top:14px"><a class="btn btn-wa" href="${WA_KALLARI}" target="_blank" rel="noopener">${ico('wa', 'ico-s')} Lo quiero para mi estudio</a><button class="btn btn-3" type="button" data-acc="instalar">${ico('instalar', 'ico-s')} Instalar en su tablet</button><button class="btn btn-3" type="button" data-acc="tema">${ico(temaActual() === 'oscuro' ? 'sol' : 'luna', 'ico-s')} ${temaActual() === 'oscuro' ? 'Modo claro' : 'Modo oscuro'}</button><button class="btn btn-3" type="button" data-acc="reiniciar">Empezar la demo de cero</button></div>
        <p class="nota" style="margin-top:14px">Sistema hecho a medida por Kallari · somoskallari.com</p></section></section>`;
  }

  /* ───────── HOJAS (diálogos) ───────── */
  const hoja = $('#hoja');
  let alCerrar = null;
  function abrirHoja({ etq, titulo, cuerpo, pie = '', ancha = false, despues }) {
    const av = document.getElementById('aviso'); if (av && av.parentNode === hoja) document.body.appendChild(av);
    hoja.className = 'hoja' + (ancha ? ' ancha' : '');
    hoja.innerHTML = `<div class="hoja__cab"><h2 id="hoja-titulo">${etq ? `<span class="etq">${etq}</span>` : ''}${titulo}</h2><button class="hoja__cerrar" type="button" data-acc="cerrar" aria-label="Cerrar">${ico('cerrar')}</button></div><div class="hoja__cuerpo">${cuerpo}</div>${pie ? `<div class="hoja__pie">${pie}</div>` : ''}`;
    if (!hoja.open) hoja.showModal();
    hoja.scrollTop = 0; const c = $('.hoja__cuerpo', hoja); if (c) c.scrollTop = 0;
    if (despues) despues();
  }
  function cerrarHoja() { if (hoja.open) hoja.close(); }
  hoja.addEventListener('close', () => { const av = document.getElementById('aviso'); if (av && av.parentNode === hoja) document.body.appendChild(av); const f = alCerrar; alCerrar = null; if (f) f(); });
  hoja.addEventListener('click', (ev) => { if (ev.target === hoja) cerrarHoja(); });

  function aviso(t) {
    const a = $('#aviso'); const dentro = hoja.open ? hoja : document.body; if (a.parentNode !== dentro) dentro.appendChild(a); a.innerHTML = `${ico('check', 'ico-s')}<span>${t}</span>`; a.classList.add('ver');
    clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('ver'), 3200);
  }

  /* Firma: revisar el borrador y firmar con el dedo (o con la firma guardada). */
  let colaFirma = [];
  function hojaFirma(id, cola) {
    if (cola) colaFirma = cola;
    const e = porId[id]; const cu = cuentas(e);
    const pos = colaFirma.indexOf(id);
    const guardada = S.firmaGuardada;
    abrirHoja({
      ancha: true,
      etq: `${pos >= 0 && colaFirma.length > 1 ? `Firma ${pos + 1} de ${colaFirma.length} · ` : ''}Vence el ${larga(vence(e))}`,
      titulo: esc(e.razon),
      cuerpo: `<div class="bloques" style="margin-top:0"><div><p class="etq" style="margin-bottom:6px">${e.nrus ? 'Nuevo RUS' : 'Formulario Virtual 621'} · borrador · ${mesDe(PER)} ${PER.slice(0, 4)}</p>${tablaCuentas(e, cu)}</div>
        <div><p class="etq" style="margin-bottom:6px">Su visto bueno</p><p class="sub">¿Revisó los montos? Firme para aprobarlos. Su firma queda en el expediente de ${esc(e.corto)} con la fecha y la hora.</p>
        <div id="zona-firma">${guardada ? `<div class="firmada" style="margin-top:12px"><img src="${guardada}" alt="Su firma guardada"><span class="firmada__t"><b>Su firma guardada</b>Toque «Firmar» para usarla, o firme de nuevo.</span></div><button class="btn btn-3 btn-chico" type="button" data-acc="firmar-nueva" style="margin-top:10px">Firmar de nuevo con el dedo</button>` : padHTML()}</div></div></div>`,
      pie: `<button class="btn btn-3" type="button" data-acc="cerrar">Ahora no</button><button class="btn btn-1" type="button" id="btn-firmar" data-acc="confirmar-firma" data-id="${id}"${guardada ? '' : ' disabled'}>${ico('firma', 'ico-s')} Firmar y aprobar</button>`,
      despues: () => { if (!guardada) montarPad(); }
    });
  }
  function padHTML() { return `<div class="firma-caja"><canvas id="pad" aria-label="Espacio para firmar con el dedo o el lápiz"></canvas><span class="firma-caja__vacio" id="pad-vacio">Firme aquí</span><span class="firma-caja__x">×</span><span class="firma-caja__guia"></span><span class="firma-caja__pie">Contador público colegiado · ${esc(ESTUDIO)}</span></div><button class="btn btn-3 btn-chico" type="button" data-acc="limpiar-firma" style="margin-top:10px">Borrar y firmar otra vez</button>`; }
  let pad = null;
  function montarPad() {
    const c = $('#pad'); if (!c) return; const vacio = $('#pad-vacio'); if (vacio) vacio.style.opacity = 1; const bf = $('#btn-firmar'); if (bf) bf.disabled = true;
    const r = c.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 3);
    c.width = r.width * dpr; c.height = r.height * dpr;
    const ctx = c.getContext('2d'); ctx.scale(dpr, dpr); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1F3AA8'; ctx.fillStyle = '#1F3AA8';
    let ult = null; let ancho = 2.6; let trazos = 0; const caja = { x0: 1e9, y0: 1e9, x1: -1, y1: -1 };
    const punto = (ev) => { const b = c.getBoundingClientRect(); return { x: ev.clientX - b.left, y: ev.clientY - b.top, t: performance.now() }; };
    const marcar = (p) => { caja.x0 = Math.min(caja.x0, p.x); caja.y0 = Math.min(caja.y0, p.y); caja.x1 = Math.max(caja.x1, p.x); caja.y1 = Math.max(caja.y1, p.y); };
    c.onpointerdown = (ev) => { ev.preventDefault(); c.setPointerCapture(ev.pointerId); ult = punto(ev); marcar(ult); ctx.beginPath(); ctx.arc(ult.x, ult.y, 1.3, 0, Math.PI * 2); ctx.fill(); $('#pad-vacio').style.opacity = 0; };
    c.onpointermove = (ev) => {
      if (!ult) return; const p = punto(ev); marcar(p);
      const d = Math.hypot(p.x - ult.x, p.y - ult.y); const v = d / Math.max(1, p.t - ult.t);
      ancho = ancho * 0.6 + Math.max(1.1, Math.min(3.6, 3.8 - v * 1.6)) * 0.4;
      ctx.lineWidth = ancho; ctx.beginPath(); ctx.moveTo(ult.x, ult.y);
      ctx.quadraticCurveTo(ult.x, ult.y, (ult.x + p.x) / 2, (ult.y + p.y) / 2); ctx.lineTo(p.x, p.y); ctx.stroke(); ult = p;
    };
    const fin = () => { if (ult) { trazos++; ult = null; const b = $('#btn-firmar'); if (b && trazos) b.disabled = false; } };
    c.onpointerup = fin; c.onpointercancel = fin; c.onpointerleave = fin;
    pad = {
      ancho: r.width,
      vacio: () => trazos === 0,
      limpiar: () => { ctx.clearRect(0, 0, c.width, c.height); trazos = 0; Object.assign(caja, { x0: 1e9, y0: 1e9, x1: -1, y1: -1 }); $('#pad-vacio').style.opacity = 1; const b = $('#btn-firmar'); if (b) b.disabled = true; },
      imagen: () => {
        const m = 8; const x = Math.max(0, caja.x0 - m); const y = Math.max(0, caja.y0 - m); const w = Math.min(r.width, caja.x1 + m) - x; const h = Math.min(r.height, caja.y1 + m) - y;
        const o = document.createElement('canvas'); o.width = w * dpr; o.height = h * dpr; o.getContext('2d').drawImage(c, x * dpr, y * dpr, w * dpr, h * dpr, 0, 0, w * dpr, h * dpr);
        return o.toDataURL('image/png');
      }
    };
  }
  function confirmarFirma(id) {
    let img = S.firmaGuardada;
    if (pad && $('#pad')) { if (pad.vacio()) return; img = pad.imagen(); S.firmaGuardada = img; }
    if (!img) return;
    const ahora = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', hour: 'numeric', minute: '2-digit' }).format(new Date());
    S.firmas[id] = { img, hora: ahora }; S.pasos[id] = 5; guardar();
    const e = porId[id]; const sig = colaFirma[colaFirma.indexOf(id) + 1];
    $('#zona-firma').innerHTML = `<div class="firmada" style="margin-top:12px"><img src="${img}" alt="Su firma"><span class="firmada__t"><b>Aprobado por el CPC</b>${esc(ESTUDIO)}<br>${corta(HOY)}, ${ahora}</span>${sello('s' + id)}</div>`;
    $('.sello-svg', hoja).classList.add('cae');
    $('.hoja__pie', hoja).innerHTML = sig && paso(porId[sig]) === 4
      ? `<button class="btn btn-3" type="button" data-acc="cerrar">Terminar</button><button class="btn btn-1" type="button" data-acc="firmar" data-sig="1" data-id="${sig}">Siguiente: ${esc(porId[sig].corto)} ${ico('flecha', 'ico-s')}</button>`
      : `<button class="btn btn-1" type="button" data-acc="cerrar">Listo</button>`;
    alCerrar = () => pintar(true);
    aviso(`${esc(e.corto)}: aprobada con su firma.`);
  }

  function hojaPresentar(id) {
    const e = porId[id]; const cu = cuentas(e);
    abrirHoja({
      etq: esc(e.corto), titulo: 'Registrar la presentación',
      cuerpo: `<p class="sub">Se presenta en SUNAT Operaciones en Línea con los montos que usted firmó. Al registrar el número de orden, el sistema guarda la constancia y se la manda a ${esc(primerNombre(e))}.</p>
        <label style="display:block;margin-top:16px;font-weight:700;font-size:14px" for="orden">N.° de orden de la constancia</label>
        <input id="orden" inputmode="numeric" autocomplete="off" value="${String(1000000000 + Math.floor(Math.random() * 899999999)).slice(0, 10)}" style="width:100%;min-height:48px;margin-top:6px;padding:0 14px;border-radius:12px;border:1.5px solid var(--linea2);background:var(--hoja);font-size:18px;letter-spacing:.06em">
        <p class="nota" style="margin-top:8px">En la demo el número es de ejemplo.</p>
        <div class="wa-pant" style="margin-top:16px"><p class="burbuja mia"><span class="burbuja__de">Lo que le llegará a ${esc(primerNombre(e))}</span>Listo: su declaración de ${mesDe(PER)} ya se presentó.${cu.nrus ? `\nCuota: ${soles(cu.total)}` : `\nIGV: ${soles(cu.igv)} · Renta: ${soles(cu.renta)}\nTotal: ${soles(cu.total)}`}\nLa constancia está en su portal.<time>ahora</time></p></div>`,
      pie: `<button class="btn btn-3" type="button" data-acc="cerrar">Cancelar</button><button class="btn btn-1" type="button" data-acc="confirmar-presentar" data-id="${id}">${ico('check', 'ico-s')} Presentada: avisar al cliente</button>`
    });
  }

  function hojaCruce(id) {
    const e = porId[id];
    abrirHoja({
      etq: esc(e.corto), titulo: 'Diferencias con SUNAT',
      cuerpo: `<p class="sub">El sistema comparó la propuesta del SIRE con lo que mandó el cliente y validó cada comprobante.</p><ul class="items" style="margin-top:8px">${diferenciasDe(e).map((d) => `<li style="--c:var(--rojo);--c-f:var(--rojo-f)"><span class="items__ico">${ico('alerta', 'ico-s')}</span><span class="items__t">${esc(d.texto)}</span><span class="items__m">${d.monto ? soles(d.monto) : ''}</span></li>`).join('')}</ul>`,
      pie: `<button class="btn btn-3" type="button" data-acc="cerrar">Después</button><button class="btn btn-1" type="button" data-acc="cruce-ok" data-id="${id}">${ico('check', 'ico-s')} Revisado: seguir con el cierre</button>`
    });
  }

  function hojaPedir(id) {
    const e = porId[id]; const falt = faltantesDe(e);
    const texto = `Buenos días, ${trato(e) ? trato(e) + ' ' + e.contacto.split(' ').slice(-1)[0] : primerNombre(e)}. Para cerrar ${mesDe(PER)} nos faltan:\n${falt.map((f) => `• ${nombreDoc(f)}${f.monto ? ` (${soles2(f.monto)})` : ''}`).join('\n')}\nPuede mandarlas por aquí como foto. Su declaración vence el ${larga(vence(e))}.`;
    abrirHoja({
      etq: esc(e.corto), titulo: 'Pedir los documentos',
      cuerpo: `<p class="sub">Sale del WhatsApp del estudio a ${esc(e.contacto)} (${e.cel}).</p><div class="wa-pant" style="margin-top:12px"><p class="burbuja mia">${esc(texto)}<time>ahora</time></p></div><p class="nota" style="margin-top:10px">En la demo no se envía nada.</p>`,
      pie: `<button class="btn btn-3" type="button" data-acc="cerrar">Cancelar</button><button class="btn btn-wa" type="button" data-acc="confirmar-pedir" data-id="${id}">${ico('wa', 'ico-s')} Enviar por WhatsApp</button>`
    });
  }

  function hojaCliente(id) {
    const e = porId[id]; const cu = cuentas(e); const p = paso(e); const falt = faltantesDe(e); const co = cobroDe(e);
    const nombre = trato(e) ? trato(e) + ' ' + e.contacto.split(' ').slice(-1)[0] : primerNombre(e);
    abrirHoja({
      etq: 'Portal del cliente', titulo: `Lo que ve ${esc(nombre)} en su celular`,
      cuerpo: `<p class="sub" style="text-align:center;margin-bottom:16px">Le llega un enlace por WhatsApp. Sin contraseñas ni aplicaciones.</p>
        <div class="telefono"><div class="telefono__isla"></div><div class="telefono__pant"><div class="portal-cab"><small>Portal del cliente</small><b>${esc(ESTUDIO)}</b><span style="display:block;margin-top:10px;font-size:13.5px;color:#C9CCE6">Hola, ${esc(nombre)} · ${esc(e.corto)}</span></div>
        <div class="portal-cuerpo">
          <div class="portal-t"><h4>${cap(mesDe(PER))} ${PER.slice(0, 4)}</h4>${p >= 6 ? `<p class="ok">Presentada a tiempo</p>` : `<p><b>${p >= 4 ? 'En revisión del contador' : falt.length ? 'Esperamos sus documentos' : 'En preparación'}</b></p><p style="color:#6E7390">Vence el ${larga(vence(e))}</p>`}
            <p style="margin-top:10px;color:#6E7390;font-size:12.5px">${p >= 6 ? 'Pagó' : 'Pagará aproximadamente'}</p><p class="grande">${soles(cu.total)}</p>${cu.nrus ? '' : `<p style="color:#6E7390;font-size:12.5px">IGV ${soles(cu.igv)} · Renta ${soles(cu.renta)}</p>`}</div>
          ${falt.length && p < 4 ? `<div class="portal-t"><h4>Nos falta</h4><ul>${falt.map((f) => `<li><span>${esc(f.tipo)} ${esc(f.doc)}</span></li>`).join('')}</ul><span class="portal-btn">${ico('foto', 'ico-s')} Mandar foto</span></div>` : ''}
          <div class="portal-t"><h4>Sus constancias</h4><ul>${(p >= 6 ? [0, 1, 2] : [1, 2, 3]).map((k) => `<li><span>${cap(MESES[(mesI(PER + '-01') - k + 12) % 12])}</span><span class="ok">Presentada ✓</span></li>`).join('')}</ul></div>
          <div class="portal-t"><h4>Honorario de ${MESES[mesI(HOY)]}</h4><p>${co.estado === 'pagado' ? `<span class="ok">Pagado ✓</span> ${soles(e.honorario)}` : `${soles(e.honorario)} · <b>pendiente</b>`}</p>${co.estado !== 'pagado' ? '<span class="portal-btn">Pagar con Yape o transferencia</span>' : ''}</div>
        </div></div></div>`
    });
  }

  function hojaNoti(id) {
    const b = D.buzon.find((x) => x.id === id); const e = porId[b.emp];
    S.buzonVisto[id] = true; guardar();
    const hechos = S.buzonPasos[id] || {};
    const quien = S.buzonQuien[id] || b.quien;
    const n = b.plazo ? habilesEntre(HOY, fechaLimite(b)) : null;
    abrirHoja({
      etq: `${esc(b.tipo)} · ${esc(e.corto)}`, titulo: esc(b.titulo),
      cuerpo: `${b.plazo ? `<div class="ahora" style="margin-top:0;--c:var(--rojo)"><p class="ahora__t"><b style="color:var(--rojo)">Responder hasta el ${larga(fechaLimite(b))}</b>${b.plazo} días hábiles desde que llegó${b.multa ? ' para reclamar (art. 137 del Código Tributario)' : ''} (${n <= 0 ? 'vence hoy' : `quedan ${n}`}). Ya descuenta fines de semana y feriados.</p></div>` : (b.exigible ? '<p class="estado e-ambar">Exigible: se paga o se rectifica si hay error</p>' : '<p class="estado e-gris">Solo informa: no pide respuesta</p>')}
        <h3 class="h3" style="margin-top:18px">Qué dice</h3><p style="margin-top:6px">${esc(b.detalle)}</p>
        ${b.multa ? `<div class="tarjeta pad" style="margin-top:14px;box-shadow:none"><p class="etq">Multa antes de la rebaja</p><p class="grande" style="margin-top:6px">${soles(T.uit)}</p><p class="sub" style="margin-top:6px">1 UIT (Régimen General, art. 176 num. 1). Con el régimen de gradualidad baja según cuándo se pague; el sistema muestra cada día el monto rebajado y hasta qué fecha vale.</p></div>` : ''}
        <h3 class="h3" style="margin-top:18px">Qué hay que hacer</h3><ul style="margin-top:6px">${b.pasos.map((t, k) => `<li><label style="display:flex;gap:12px;align-items:center;min-height:44px;font-size:15px;cursor:pointer"><input type="checkbox" data-acc="noti-paso" data-id="${id}" data-k="${k}" ${hechos[k] ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--azul)"> ${esc(t)}</label></li>`).join('')}</ul>
        <h3 class="h3" style="margin-top:18px">Responsable</h3><div class="filtros" style="margin-top:8px">${D.estudio.equipo.map((p) => `<button class="filtro" type="button" data-acc="noti-quien" data-id="${id}" data-p="${p.id}" aria-pressed="${quien === p.id}">${esc(p.nombre.split(' ')[0])}</button>`).join('')}</div>`,
      pie: `<button class="btn btn-3" type="button" data-acc="cerrar">Cerrar</button>${S.buzonHecho[id] ? '<span class="estado e-verde" style="align-self:center">Resuelta</span>' : `<button class="btn btn-1" type="button" data-acc="noti-ok" data-id="${id}">${ico('check', 'ico-s')} Marcar resuelta</button>`}`
    });
    alCerrar = () => pintar(true);
  }

  let idxRec = 0;
  function hojaRecibidos() {
    const quedan = D.recibidos.filter((r) => !S.recibidos[r.id]);
    if (!quedan.length) {
      const ok = D.recibidos.filter((r) => S.recibidos[r.id] === 'ok').length; const gasto = D.recibidos.filter((r) => S.recibidos[r.id] === 'gasto').length;
      abrirHoja({ etq: 'Llegaron por WhatsApp', titulo: 'Todo registrado', cuerpo: `<p class="vacio">${ico('check')}<br>${ok} ${ok === 1 ? 'factura registrada' : 'facturas registradas'} con su crédito fiscal${gasto ? ` y ${gasto} como gasto sin IGV` : ''}. Ya están en el registro de compras de cada empresa y salieron de su lista de pendientes.</p>`, pie: '<button class="btn btn-1" type="button" data-acc="cerrar">Listo</button>' });
      alCerrar = () => pintar(true); return;
    }
    const r = quedan[0]; const e = porId[r.emp];
    abrirHoja({
      ancha: true, etq: `Llegaron por WhatsApp · ${D.recibidos.length - quedan.length + 1} de ${D.recibidos.length}`, titulo: `${esc(e.corto)} mandó una foto`,
      cuerpo: `<div class="recibido"><div>${comprobante(r)}</div><div class="leido"><p class="etq" style="margin-bottom:10px">Lo que leyó el sistema</p><dl><dt>Emisor</dt><dd>${esc(r.emisor)}</dd><dt>RUC</dt><dd class="ruc">${r.ruc}</dd><dt>Comprobante</dt><dd>${esc(r.doc)}</dd><dt>Fecha</dt><dd>${corta(r.fecha)}</dd><dt>Base</dt><dd>${soles2(r.base)}</dd><dt>IGV</dt><dd>${soles2(r.igv)}</dd><dt>Total</dt><dd>${soles2(r.base + r.igv)}</dd></dl>
        <div class="validez ${r.valido ? 'si' : 'no'}">${ico(r.valido ? 'check' : 'alerta', 'ico-s')}<span>${r.valido ? '<b>Válido en SUNAT.</b> Emisor activo y habido; el comprobante coincide con la propuesta del SIRE.' : esc(r.motivo)}</span></div></div></div>`,
      pie: `<button class="btn btn-3" type="button" data-acc="rec" data-id="${r.id}" data-v="no">No registrar</button><button class="btn btn-1" type="button" data-acc="rec" data-id="${r.id}" data-v="${r.valido ? 'ok' : 'gasto'}">${ico('check', 'ico-s')} ${r.valido ? 'Registrar en compras' : 'Registrar como gasto'}</button>`
    });
    alCerrar = () => pintar(true);
  }

  function hojaPago(id) {
    const e = porId[id];
    abrirHoja({
      etq: esc(e.corto), titulo: cobroDe(e).estado === 'vencido' ? `Pagó ${soles(e.honorario * 2)} (${MES_HON_ANT} y ${MES_HON})` : `Pagó ${soles(e.honorario)}`,
      cuerpo: `<p class="sub">¿Cómo pagó? El sistema le manda a ${esc(primerNombre(e))} su comprobante y deja de recordarle.</p><div class="filtros" style="margin-top:14px;flex-wrap:wrap">${['Yape', 'Plin', 'Transferencia', 'Efectivo'].map((m, k) => `<button class="filtro" type="button" data-acc="medio" data-m="${m}" aria-pressed="${k === 0}">${m}</button>`).join('')}</div>`,
      pie: `<button class="btn btn-3" type="button" data-acc="cerrar">Cancelar</button><button class="btn btn-1" type="button" data-acc="confirmar-pago" data-id="${id}">${ico('check', 'ico-s')} Registrar pago</button>`
    });
  }

  function hojaNueva() {
    abrirHoja({
      etq: 'Nueva empresa', titulo: 'Con el RUC basta',
      cuerpo: `<p class="sub">Con el RUC trae de SUNAT la razón social y si está activo y habido; el régimen sale de la Ficha RUC, con el usuario secundario. Y le calcula su fecha de vencimiento cada mes.</p>
        <label for="nruc" style="display:block;margin-top:16px;font-weight:700;font-size:14px">RUC</label>
        <input id="nruc" inputmode="numeric" maxlength="11" autocomplete="off" placeholder="11 dígitos" style="width:100%;min-height:52px;margin-top:6px;padding:0 14px;border-radius:12px;border:1.5px solid var(--linea2);background:var(--hoja);font-size:20px;letter-spacing:.08em">
        <div id="nruc-res" aria-live="polite" style="margin-top:14px"></div>`,
      pie: '<button class="btn btn-3" type="button" data-acc="cerrar">Cerrar</button><button class="btn btn-2" type="button" data-acc="ruc-ejemplo">Probar con un RUC de ejemplo</button>',
      despues: () => { const i = $('#nruc'); i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, '').slice(0, 11); verRuc(i.value); }); setTimeout(() => i.focus(), 60); }
    });
  }
  function rucValido(r) { if (!/^(10|15|17|20)\d{9}$/.test(r)) return false; const w = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]; let s = 0; for (let k = 0; k < 10; k++) s += +r[k] * w[k]; let d = 11 - (s % 11); if (d === 10) d = 0; if (d === 11) d = 1; return d === +r[10]; }
  function verRuc(r, ejemplo) {
    const out = $('#nruc-res'); if (!out) return;
    if (r.length < 11) { out.innerHTML = ''; return; }
    if (!rucValido(r)) { out.innerHTML = `<div class="validez no">${ico('alerta', 'ico-s')}<span>Ese RUC no es válido: el último dígito no cuadra. Revise el número.</span></div>`; return; }
    const g = GRUPO_DIG[+r[10]];
    out.innerHTML = `<div class="tarjeta pad" style="box-shadow:none">${ejemplo ? `<p class="etq">Ficha RUC · ejemplo</p><p class="h3" style="margin-top:6px">Distribuidora Los Cedros del Norte S.A.C.</p><p class="ficha__chips"><span class="estado e-verde">Activo</span><span class="estado e-verde">Habido</span><span class="estado e-gris">MYPE Tributario · de la Ficha RUC</span></p><p class="sub" style="margin-top:8px">Domicilio fiscal en Lima · inicio de actividades: 2018</p>` : `<div class="validez si" style="margin-top:0">${ico('check', 'ico-s')}<span>RUC válido. En su sistema, aquí aparecen la razón social y el estado que trae SUNAT, y el régimen de la Ficha RUC; en la demo no se consulta.</span></div>`}
      <hr class="sep"><p style="font-size:15px">Termina en <b>${r[10]}</b>: su declaración de ${mesDe(PER)} vence el <b>${larga(D.cronograma[PER][g])}</b>.</p><button class="btn btn-1" type="button" data-acc="agregar" style="margin-top:14px">${ico('mas', 'ico-s')} Agregar a mis empresas</button></div>`;
  }

  function hojaInstalar() {
    abrirHoja({
      etq: 'Como una aplicación', titulo: 'Instalar en su tablet o celular',
      cuerpo: `<p class="sub">Queda con su ícono en la pantalla de inicio y abre a pantalla completa, sin la barra del navegador.</p>
        <ul class="items" style="margin-top:8px"><li><span class="items__ico">1</span><span class="items__t"><b>iPad o iPhone (Safari)</b>Toque el botón Compartir (el cuadrado con la flecha) y luego «Agregar a pantalla de inicio».</span></li>
        <li><span class="items__ico">2</span><span class="items__t"><b>Tablet o celular Android (Chrome)</b>Toque los tres puntos de arriba a la derecha y luego «Instalar aplicación» o «Agregar a la pantalla principal».</span></li>
        <li><span class="items__ico">3</span><span class="items__t"><b>Laptop (Chrome o Edge)</b>En la barra de direcciones, toque el ícono de instalar.</span></li></ul>`,
      pie: `${instalador ? '<button class="btn btn-1" type="button" data-acc="instalar-ya">Instalar ahora</button>' : ''}<button class="btn btn-3" type="button" data-acc="cerrar">Entendido</button>`
    });
  }
  let instalador = null;
  window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); instalador = ev; });

  function hojaBuscar() {
    abrirHoja({
      etq: 'Buscar', titulo: 'Empresa o RUC',
      cuerpo: `<label class="buscador"><span class="sr">Buscar empresa o RUC</span>${ico('buscar', 'ico-s')}<input id="busca-hoja" type="search" autocomplete="off" placeholder="Nombre, RUC o rubro"></label><div id="busca-res" class="lista" style="margin-top:10px;padding:0"></div>`,
      despues: () => {
        const i = $('#busca-hoja'); const res = $('#busca-res');
        const ver = () => { busqueda = i.value; const l = filtrar(true); res.innerHTML = l.slice(0, 8).map((e) => filaEmpresa(e)).join('') || '<p class="vacio">Ninguna coincide.</p>'; };
        i.addEventListener('input', ver); ver(); setTimeout(() => i.focus(), 60);
      }
    });
    alCerrar = () => { busqueda = ''; };
  }

  /* ───────── Tema ───────── */
  function temaActual() { const t = document.documentElement.dataset.tema; if (t) return t; return matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'; }
  function cambiarTema() { const n = temaActual() === 'oscuro' ? 'claro' : 'oscuro'; document.documentElement.dataset.tema = n; try { localStorage.setItem('sec-tema', n); } catch (e) { /* nada */ } pintar(true); }

  /* ───────── Acciones ───────── */
  let medioPago = 'Yape';
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-acc]'); if (!el) return;
    const a = el.dataset.acc; const id = el.dataset.id;
    switch (a) {
      case 'cerrar': cerrarHoja(); break;
      case 'tema': cambiarTema(); break;
      case 'instalar': hojaInstalar(); break;
      case 'instalar-ya': if (instalador) { instalador.prompt(); instalador = null; cerrarHoja(); } break;
      case 'buscar': hojaBuscar(); break;
      case 'reiniciar': try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ } location.hash = '#/hoy'; location.reload(); break;
      case 'col': { const c = $('#col-' + el.dataset.g); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }); c.animate([{ boxShadow: '0 0 0 3px var(--azul) inset' }, { boxShadow: '0 0 0 0 transparent inset' }], { duration: 1200 }); } break; }
      case 'filtro': filtro = el.dataset.f; pintar(true); break;
      case 'filtroBuzon': filtroBuzon = el.dataset.f; pintar(true); break;
      case 'filtroCobro': filtroCobro = el.dataset.f; pintar(true); break;
      case 'vistaEmp': S.vistaEmp = el.dataset.v; guardar(); if (S.vistaEmp === 'matriz' && ruta().a) location.hash = '#/empresas'; else pintar(true); break;
      case 'firmar': hojaFirma(id, el.dataset.sig ? null : EMP.filter((e) => paso(e) === 4).sort((x, y) => vence(x).localeCompare(vence(y))).map((e) => e.id)); break;
      case 'firmar-nueva': $('#zona-firma').innerHTML = padHTML(); $('#btn-firmar').disabled = true; montarPad(); break;
      case 'limpiar-firma': if (pad) pad.limpiar(); break;
      case 'confirmar-firma': confirmarFirma(id); break;
      case 'presentar': hojaPresentar(id); break;
      case 'confirmar-presentar': { const o = ($('#orden') || {}).value || ''; S.presentadas[id] = { orden: o, fecha: HOY }; S.pasos[id] = 6; guardar(); alCerrar = () => pintar(true); cerrarHoja(); aviso(`Constancia enviada a ${esc(primerNombre(porId[id]))} por WhatsApp.`); break; }
      case 'borrador-listo': S.pasos[id] = 4; guardar(); pintar(true); aviso('Borrador listo: ya espera su firma.'); break;
      case 'cruce': hojaCruce(id); break;
      case 'cruce-ok': S.pasos[id] = faltantesDe(porId[id]).length ? 2 : 3; guardar(); alCerrar = () => pintar(true); cerrarHoja(); aviso('Cruce revisado.'); break;
      case 'pedir': hojaPedir(id); break;
      case 'confirmar-pedir': S.pedidos[id] = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', hour: 'numeric', minute: '2-digit' }).format(new Date()); guardar(); alCerrar = () => pintar(true); cerrarHoja(); aviso(`Mensaje enviado a ${esc(porId[id].contacto)}.`); break;
      case 'wa': hojaPedirOConversar(id); break;
      case 'cliente': hojaCliente(id); break;
      case 'noti': hojaNoti(id); break;
      case 'noti-quien': S.buzonQuien[id] = el.dataset.p; guardar(); $$('[data-acc="noti-quien"]', hoja).forEach((b) => b.setAttribute('aria-pressed', b === el)); { const p = D.estudio.equipo.find((x) => x.id === el.dataset.p); aviso(`Asignada a ${p.yo ? 'usted' : esc(p.nombre.split(' ')[0])}.`); } break;
      case 'noti-ok': S.buzonHecho[id] = true; guardar(); alCerrar = () => pintar(true); cerrarHoja(); aviso('Notificación resuelta.'); break;
      case 'recibidos': hojaRecibidos(); break;
      case 'rec': {
        S.recibidos[id] = el.dataset.v; guardar();
        const r = D.recibidos.find((x) => x.id === id); const e = porId[r.emp];
        if (paso(e) === 2 && !faltantesDe(e).length && S.pasos[e.id] == null) { S.pasos[e.id] = 3; guardar(); }
        hojaRecibidos(); break;
      }
      case 'pago': medioPago = 'Yape'; hojaPago(id); break;
      case 'medio': medioPago = el.dataset.m; $$('[data-acc="medio"]', hoja).forEach((b) => b.setAttribute('aria-pressed', b === el)); break;
      case 'confirmar-pago': S.pagos[id] = { dia: dia(HOY), medio: medioPago }; guardar(); alCerrar = () => pintar(true); cerrarHoja(); aviso(`Pago de ${esc(porId[id].corto)} registrado.`); break;
      case 'recordar': S.recordados[id] = true; guardar(); pintar(true); aviso(`Recordatorio enviado a ${esc(porId[id].contacto)}.`); break;
      case 'nueva': hojaNueva(); break;
      case 'ruc-ejemplo': { const i = $('#nruc'); i.value = '20698225280'; verRuc(i.value, true); break; }
      case 'agregar': cerrarHoja(); aviso('En su sistema quedaría agregada, con su cronograma y su buzón SOL.'); break;
      case 'auto': { const au = D.automaticos.find((x) => x.id === id); const v = !(S.autos[id] != null ? S.autos[id] : au.activo); S.autos[id] = v; guardar(); el.setAttribute('aria-checked', v); aviso(v ? 'Activado.' : 'Pausado.'); break; }
      case 'mes': mesCal = MESES_CAL[+el.dataset.m] || mesCal; diaCal = null; pintar(true); break;
      case 'dia': diaCal = el.dataset.d; pintar(true); if (!matchMedia('(min-width: 1100px)').matches) { const p = $('.cal-dia'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); } break;
      default: break;
    }
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.dataset && el.dataset.acc === 'noti-paso') { const m = S.buzonPasos[el.dataset.id] || (S.buzonPasos[el.dataset.id] = {}); m[el.dataset.k] = el.checked; guardar(); }
  });
  document.addEventListener('keydown', (ev) => {
    const el = ev.target.closest && ev.target.closest('g[data-acc="col"]');
    if (el && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  document.addEventListener('input', (ev) => {
    if (ev.target.id !== 'busca') return;
    busqueda = ev.target.value;
    const l = $('#lista'); if (l) l.innerHTML = filtrar().map((e) => filaEmpresa(e, e.id === ruta().a)).join('') || '<p class="vacio">Ninguna empresa coincide. Pruebe con otro nombre o el RUC.</p>';
  });
  function hojaPedirOConversar(id) {
    const e = porId[id];
    if (faltantesDe(e).length && paso(e) <= 3) return hojaPedir(id);
    abrirHoja({ etq: esc(e.corto), titulo: `WhatsApp con ${esc(primerNombre(e))}`, cuerpo: `<div class="wa-pant">${conversacion(e)}</div><p class="nota" style="margin-top:10px">Sale del número del estudio. En la demo no se envía nada.</p>`, pie: '<button class="btn btn-1" type="button" data-acc="cerrar">Cerrar</button>' });
  }

  /* ───────── Ruta y pintado ───────── */
  function ruta() { const h = location.hash.replace(/^#\/?/, '').split('?')[0] || 'hoy'; const [v, a] = h.split('/'); return { v, a }; }
  let rutaPrevia = '';
  function pintar(mantener) {
    const r = ruta();
    const v = ['hoy', 'empresas', 'calendario', 'buzon', 'cobros', 'automatico'].includes(r.v) ? r.v : 'hoy';
    pintarMarco(v);
    const html = v === 'empresas' ? vistaEmpresas(r.a) : v === 'calendario' ? vistaCalendario() : v === 'buzon' ? vistaBuzon() : v === 'cobros' ? vistaCobros() : v === 'automatico' ? vistaAutomatico() : vistaHoy();
    const main = $('#contenido');
    const clave = v + '/' + (r.a || '');
    const y = window.scrollY;
    const colsX = ($('#cols') || {}).scrollLeft || 0;
    const listaY = ($('#lista') || {}).scrollTop || 0;
    main.innerHTML = html;
    const vista = $('.vista', main);
    if (mantener === true || clave === rutaPrevia) { if (vista) vista.style.animation = 'none'; window.scrollTo(0, y); const c = $('#cols'); if (c) c.scrollLeft = colsX; const l = $('#lista'); if (l) l.scrollTop = listaY; }
    else {
      const soloDetalle = v === 'empresas' && rutaPrevia.startsWith('empresas/') && r.a && ancho();
      if (!soloDetalle) window.scrollTo(0, 0);
      if (soloDetalle && vista) { vista.style.animation = 'none'; window.scrollTo(0, y); const l = $('#lista'); if (l) l.scrollTop = listaY; }
      if (v === 'hoy') { const c = $('#cols'); const g = VENC.findIndex((f) => f >= HOY); if (c && g > 0) { const col = $('#col-' + g); if (col) c.scrollLeft = col.offsetLeft - 18; } }
    }
    rutaPrevia = clave;
    document.title = `${{ hoy: 'Hoy', empresas: r.a && porId[r.a] ? porId[r.a].corto : 'Empresas', calendario: 'Calendario', buzon: 'Buzón SOL', cobros: 'Honorarios', automatico: 'Automático' }[v]} · ${D.estudio.nombre}`;
  }
  window.addEventListener('hashchange', () => { if (hoja.open) { alCerrar = null; hoja.close(); } pintar(false); });
  window.addEventListener('resize', () => { clearTimeout(montarPad.t); montarPad.t = setTimeout(() => { const c = $('#pad'); if (c && pad && pad.ancho !== c.getBoundingClientRect().width) montarPad(); }, 150); });
  const tamano = () => ancho() + '|' + (innerWidth < 560);
  let anchoPrevio = tamano();
  window.addEventListener('resize', () => { const a = tamano(); if (a !== anchoPrevio) { anchoPrevio = a; pintar(true); } });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => pintar(true));
  pintar(false);
})();
