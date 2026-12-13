/* Sistema del estudio contable — DATOS DE EJEMPLO (demo genérica, 13-dic-2026, Kallari).
   Todo lo de aquí es inventado: empresas, RUC (con dígito verificador válido pero ficticios), personas, montos y
   notificaciones. El nombre del estudio sale de la URL (?estudio=…); sin él, uno de ejemplo.
   El cronograma SÍ es el de SUNAT (obligaciones mensuales): ver el comentario de abajo.
   Los textos con {m0} {m1} {m2} {m3} {a3} se completan con el mes que se cierra y los anteriores (app.js, textoMes). */
window.DATOS = {
  estudio: {
    nombre: 'Estudio Contable Lozano Cáceres',
    etiqueta: 'Sistema del estudio',
    sello: { abajo: 'Estudio contable', centro: 'CPC', pie: 'Lima · Perú' },
    equipo: [
      { id: 'cpc', nombre: 'Usted', yo: true, rol: 'CPC · revisa y firma' },
      { id: 'gs', nombre: 'Gabriela Soto', ini: 'GS', rol: 'Asistente contable' },
      { id: 'rv', nombre: 'Renato Vega', ini: 'RV', rol: 'Asistente · planillas' }
    ]
  },

  /* Cronograma de obligaciones mensuales de SUNAT. Grupos por último dígito del RUC:
     0 · 1 · 2 y 3 · 4 y 5 · 6 y 7 · 8 y 9 · Buenos contribuyentes.
     · Periodos oct-2026 a dic-2026: la tabla OFICIAL 2026 (sunat.gob.pe, cObligacionMensual2026).
     · Desde ene-2027: calculados con la regla permanente de la RS 000281-2022/SUNAT («para el año 2023 y siguientes»,
       en días hábiles): el grupo 0 vence el 11.º día hábil del mes siguiente y cada grupo, el día hábil que sigue.
       Esa regla reproduce exacto los 12 periodos oficiales de 2026 (probado el 13-dic-2026). Al 13-dic la tabla 2027
       de SUNAT aún no estaba publicada: cuando salga, se reemplazan estas fechas por las oficiales. */
  grupos: ['0', '1', '2 y 3', '4 y 5', '6 y 7', '8 y 9', 'Buenos Contribuyentes'],
  cronograma: {
    '2026-10': ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-23', '2026-11-24'],
    '2026-11': ['2026-12-17', '2026-12-18', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-28'],
    '2026-12': ['2027-01-18', '2027-01-19', '2027-01-20', '2027-01-21', '2027-01-22', '2027-01-25', '2027-01-26'],
    '2027-01': ['2027-02-15', '2027-02-16', '2027-02-17', '2027-02-18', '2027-02-19', '2027-02-22', '2027-02-23'],
    '2027-02': ['2027-03-15', '2027-03-16', '2027-03-17', '2027-03-18', '2027-03-19', '2027-03-22', '2027-03-23'],
    '2027-03': ['2027-04-15', '2027-04-16', '2027-04-19', '2027-04-20', '2027-04-21', '2027-04-22', '2027-04-23'],
    '2027-04': ['2027-05-17', '2027-05-18', '2027-05-19', '2027-05-20', '2027-05-21', '2027-05-24', '2027-05-25'],
    '2027-05': ['2027-06-16', '2027-06-17', '2027-06-18', '2027-06-21', '2027-06-22', '2027-06-23', '2027-06-24']
  },
  /* Feriados nacionales (los 16 de ley; 2027: Semana Santa el 25 y 26 de marzo). */
  feriados: {
    '2026-11-01': 'Todos los Santos',
    '2026-12-08': 'Inmaculada Concepción',
    '2026-12-09': 'Batalla de Ayacucho',
    '2026-12-25': 'Navidad',
    '2027-01-01': 'Año Nuevo',
    '2027-03-25': 'Jueves Santo',
    '2027-03-26': 'Viernes Santo',
    '2027-05-01': 'Día del Trabajo',
    '2027-06-07': 'Batalla de Arica y Día de la Bandera',
    '2027-06-29': 'San Pedro y San Pablo',
    '2027-07-23': 'Día de la Fuerza Aérea',
    '2027-07-28': 'Fiestas Patrias',
    '2027-07-29': 'Fiestas Patrias'
  },

  /* Pasos del cierre de cada mes. */
  pasos: [
    { id: 'sire', corto: 'SIRE', nombre: 'Propuesta SIRE', detalle: 'El sistema baja de SUNAT la propuesta de ventas y compras.' },
    { id: 'cruce', corto: 'Cruce', nombre: 'Cruce con SUNAT', detalle: 'Compara la propuesta con lo que mandó el cliente y valida cada comprobante.' },
    { id: 'docs', corto: 'Documentos', nombre: 'Documentos completos', detalle: 'Lo que falta se le pide al cliente por WhatsApp, solo.' },
    { id: 'borrador', corto: 'Borrador', nombre: 'Borrador listo', detalle: 'Registros, 621 y PLAME calculados para su revisión.' },
    { id: 'firma', corto: 'Firma', nombre: 'Su visto bueno', detalle: 'Usted revisa los montos y firma desde la tablet.' },
    { id: 'presentada', corto: 'Presentada', nombre: 'Presentada', detalle: 'Se presenta en SUNAT y la constancia le llega al cliente.' }
  ],

  /* perfil = en qué paso está cada empresa al empezar el mes (0 = SIRE … 5 = presentada). */
  empresas: [
    { id: 'rimac', razon: 'Inversiones Rímac Dorado S.A.C.', corto: 'Rímac Dorado', ruc: '20623774300', regimen: 'MYPE Tributario', rubro: 'Distribuidora de abarrotes', contacto: 'Jorge Salinas', cel: '987 ••• 530', honorario: 450, trabajadores: 6, perfil: 4, ventas: 128400, compras: 104300, saldo: 0, ventasHist: [112, 109, 118, 115, 123, 128], obs: ['Cliente desde 2019', 'Factura a bodegas y minimarkets del distrito'] },
    { id: 'mantaro', razon: 'Transportes Ruta Mantaro E.I.R.L.', corto: 'Transportes Ruta Mantaro', ruc: '20694546561', regimen: 'Régimen General', rubro: 'Transporte de carga', contacto: 'Edwin Mantari', cel: '956 ••• 118', honorario: 650, trabajadores: 9, perfil: 1, ventas: 128900, compras: 74300, saldo: 0, detraccion: { tasa: 4, que: 'transporte de bienes' }, ventasHist: [118, 124, 109, 131, 126, 129], obs: ['Detracciones en el Banco de la Nación', '4 unidades propias'] },
    { id: 'rosa', razon: 'Rosa Huamán Quispe', corto: 'La Sazón de Doña Rosa', ruc: '10254074182', persona: true, regimen: 'Régimen Especial (RER)', rubro: 'Restaurante · menú', contacto: 'Rosa Huamán', cel: '945 ••• 902', honorario: 250, trabajadores: 4, perfil: 2, restaurante: true, ventas: 38600, compras: 17800, saldo: 0, ventasHist: [33, 35, 34, 37, 36, 39], obs: ['Persona natural con negocio', 'Manda sus boletas por foto'] },
    { id: 'clavo', razon: 'Ferretería El Clavo de Oro E.I.R.L.', corto: 'Ferretería El Clavo de Oro', ruc: '20697747843', regimen: 'MYPE Tributario', rubro: 'Ferretería', contacto: 'Martín Rojas', cel: '981 ••• 447', honorario: 350, trabajadores: 3, perfil: 4, ventas: 72300, compras: 58800, saldo: 1240, ventasHist: [64, 66, 69, 71, 70, 72], obs: ['Cliente desde 2021'] },
    { id: 'andina', razon: 'Corporación Andina de Servicios Generales S.A.C.', corto: 'Corporación Andina', ruc: '20624678924', regimen: 'Régimen General', rubro: 'Limpieza y mantenimiento', contacto: 'Patricia Valdivia', cel: '998 ••• 263', honorario: 1200, trabajadores: 38, perfil: 3, ventas: 214500, compras: 61800, saldo: 0, detraccion: { tasa: 12, que: 'limpieza (servicios)' }, ventasHist: [198, 201, 205, 210, 212, 214], obs: ['38 trabajadores en planilla', 'Clientes: 6 edificios corporativos'] },
    { id: 'quispe', razon: 'Taller Hermanos Quispe S.R.L.', corto: 'Taller Hermanos Quispe', ruc: '20619672675', regimen: 'MYPE Tributario', rubro: 'Taller mecánico', contacto: 'Wilber Quispe', cel: '963 ••• 801', honorario: 350, trabajadores: 5, perfil: 2, ventas: 54200, compras: 31700, saldo: 0, ventasHist: [47, 51, 49, 53, 52, 54], obs: ['Compra repuestos a 4 proveedores fijos'] },
    { id: 'vallejo', razon: 'Odontología Vallejo S.A.C.', corto: 'Odontología Vallejo', ruc: '20681414216', regimen: 'MYPE Tributario', rubro: 'Clínica dental', contacto: 'Dra. Lucía Vallejo', cel: '914 ••• 655', honorario: 400, trabajadores: 4, perfil: 5, ventas: 61800, compras: 22400, saldo: 0, ventasHist: [55, 58, 57, 60, 59, 62], obs: ['Siempre manda todo el día 3'] },
    { id: 'pachacutec', razon: 'Constructora Pachacútec Ingenieros S.A.C.', corto: 'Constructora Pachacútec', ruc: '20689380337', regimen: 'Régimen General', rubro: 'Construcción', contacto: 'Ing. Raúl Pachas', cel: '972 ••• 140', honorario: 900, trabajadores: 14, perfil: 1, detraccion: { tasa: 4, que: 'contratos de construcción' }, ventas: 342000, compras: 251600, saldo: 0, ventasHist: [210, 265, 301, 288, 330, 342], obs: ['Cliente nuevo (desde {m1})', 'Trajo una multa de antes'] },
    { id: 'esperanza', razon: 'Julio Ccahuana Mamani', corto: 'Bodega Mi Esperanza', ruc: '10882570288', persona: true, regimen: 'Nuevo RUS', rubro: 'Bodega', contacto: 'Julio Ccahuana', cel: '930 ••• 712', honorario: 80, trabajadores: 0, perfil: 5, ventas: 7400, compras: 6100, saldo: 0, nrus: { categoria: 2, cuota: 50 }, ventasHist: [6.8, 7.1, 6.9, 7.3, 7.2, 7.4], obs: ['Cuota fija del Nuevo RUS'] },
    { id: 'kuntur', razon: 'Confecciones Kuntur Textil S.A.C.', corto: 'Kuntur Textil', ruc: '20639192319', regimen: 'MYPE Tributario', rubro: 'Confecciones · Gamarra', contacto: 'Sonia Apaza', cel: '989 ••• 376', honorario: 450, trabajadores: 7, perfil: 2, ventas: 98700, compras: 70200, saldo: 0, ventasHist: [81, 86, 92, 95, 104, 99], obs: ['Temporada alta: noviembre y diciembre'] },
    { id: 'lenador', razon: 'Pollería El Leñador E.I.R.L.', corto: 'Pollería El Leñador', ruc: '20648718480', regimen: 'MYPE Tributario', rubro: 'Pollería', contacto: 'César Lévano', cel: '941 ••• 228', honorario: 450, trabajadores: 8, perfil: 4, restaurante: true, ventas: 93100, compras: 41000, saldo: 0, ventasHist: [85, 88, 87, 90, 91, 93], obs: ['Ventas por delivery con 2 apps'] },
    { id: 'tecno', razon: 'Importaciones Tecno Lima S.A.C.', corto: 'Tecno Lima', ruc: '20646988951', regimen: 'Régimen General', rubro: 'Importación de accesorios', contacto: 'Kevin Chang', cel: '955 ••• 690', honorario: 800, trabajadores: 6, perfil: 3, ventas: 265800, compras: 203400, saldo: 3820, percepcion: true, ventasHist: [231, 244, 250, 239, 258, 266], obs: ['Percepciones en la importación'] },
    { id: 'salud', razon: 'Botica Vida Plena del Norte E.I.R.L.', corto: 'Botica Vida Plena', ruc: '20627672072', regimen: 'MYPE Tributario', rubro: 'Botica', contacto: 'Milagros Torres', cel: '976 ••• 054', honorario: 350, trabajadores: 3, perfil: 1, ventas: 47900, compras: 36200, saldo: 0, ventasHist: [44, 45, 46, 46, 47, 48], obs: [] },
    { id: 'andes', razon: 'Minimarket Los Andes S.A.C.', corto: 'Minimarket Los Andes', ruc: '20666920334', regimen: 'MYPE Tributario', rubro: 'Minimarket', contacto: 'Hugo Mamani', cel: '920 ••• 318', honorario: 400, trabajadores: 5, perfil: 4, ventas: 104300, compras: 88900, saldo: 0, ventasHist: [96, 97, 99, 101, 102, 104], obs: [] },
    { id: 'espiga', razon: 'Panificadora La Espiga de Oro S.A.C.', corto: 'La Espiga de Oro', ruc: '20695571845', regimen: 'MYPE Tributario', rubro: 'Panadería y pastelería', contacto: 'Teresa Llanos', cel: '992 ••• 461', honorario: 400, trabajadores: 6, perfil: 3, ventas: 67500, compras: 41300, saldo: 0, ventasHist: [58, 59, 60, 62, 64, 68], obs: ['Diciembre: panetones por encargo'] },
    { id: 'torre', razon: 'Inmobiliaria Torre Arequipa S.A.C.', corto: 'Torre Arequipa', ruc: '20685360676', regimen: 'Régimen General', rubro: 'Alquiler de oficinas', contacto: 'Alfredo Gamarra', cel: '999 ••• 507', honorario: 700, trabajadores: 2, perfil: 4, detraccion: { tasa: 10, que: 'arrendamiento de bienes' }, ventas: 88000, compras: 12600, saldo: 0, ventasHist: [88, 88, 88, 88, 88, 88], obs: ['12 oficinas alquiladas'] },
    { id: 'burbujas', razon: 'Lavandería Burbujas E.I.R.L.', corto: 'Lavandería Burbujas', ruc: '20630947317', regimen: 'Régimen Especial (RER)', rubro: 'Lavandería', contacto: 'Carla Ñique', cel: '968 ••• 935', honorario: 250, trabajadores: 2, perfil: 2, ventas: 21800, compras: 9700, saldo: 0, ventasHist: [19, 20, 21, 20, 22, 22], obs: [] },
    { id: 'fuerza', razon: 'Gimnasio Fuerza Total E.I.R.L.', corto: 'Gimnasio Fuerza Total', ruc: '20685891248', regimen: 'MYPE Tributario', rubro: 'Gimnasio', contacto: 'Diego Paredes', cel: '917 ••• 862', honorario: 350, trabajadores: 4, perfil: 3, ventas: 41200, compras: 15800, saldo: 2160, ventasHist: [36, 37, 39, 40, 41, 41], obs: [] },
    { id: 'courier', razon: 'Courier Express Andino S.A.C.', corto: 'Courier Express Andino', ruc: '20602367089', regimen: 'MYPE Tributario', rubro: 'Mensajería', contacto: 'Renzo Cárdenas', cel: '983 ••• 249', honorario: 550, trabajadores: 11, perfil: 1, ventas: 112600, compras: 64900, saldo: 0, ventasHist: [92, 97, 101, 104, 109, 113], obs: [] },
    { id: 'rios', razon: 'Ríos & Mendoza Arquitectos S.A.C.', corto: 'Ríos & Mendoza', ruc: '20628814873', regimen: 'MYPE Tributario', rubro: 'Arquitectura', contacto: 'Arq. Fiorella Ríos', cel: '947 ••• 381', honorario: 450, trabajadores: 3, perfil: 5, ventas: 58000, compras: 9800, saldo: 0, ventasHist: [42, 61, 38, 55, 49, 58], obs: [] },
    { id: 'grifo', razon: 'Servicentro Javier Prado S.A.C.', corto: 'Servicentro Javier Prado', ruc: '20666991622', regimen: 'Régimen General', rubro: 'Grifo', contacto: 'Óscar Benavides', cel: '985 ••• 176', honorario: 900, trabajadores: 9, perfil: 3, ventas: 486000, compras: 441200, saldo: 0, percepcion: true, ventasHist: [452, 461, 470, 466, 479, 486], obs: ['Percepciones del combustible'] },
    { id: 'valle', razon: 'Agroexportadora Valle de Ica S.A.C.', corto: 'Agro Valle de Ica', ruc: '20624535945', regimen: 'Régimen General', rubro: 'Agroexportación', contacto: 'Ana Lucía Ferreyra', cel: '966 ••• 420', honorario: 1800, trabajadores: 62, perfil: 3, ventas: 1240000, compras: 486000, saldo: 18400, buenContribuyente: true, exporta: true, ventasHist: [610, 780, 1020, 1310, 1180, 1240], obs: ['Buen contribuyente', 'Exporta uva y palta (ventas de exportación sin IGV)'] }
  ],

  /* Lo que falta para cerrar el mes, por empresa (sale del cruce con la propuesta SIRE). */
  faltantes: {
    mantaro: [
      { tipo: 'Factura de compra', emisor: 'Grifos Ruta Norte Chancay S.A.C.', doc: 'F003-018842', monto: 1840.5 },
      { tipo: 'Factura de compra', emisor: 'Llantas Perú Andino S.A.C.', doc: 'F001-004517', monto: 3260 }
    ],
    rosa: [
      { tipo: 'Factura de compra', emisor: 'Distribuidora Mercado Tres Cruces E.I.R.L.', doc: 'F001-020331', monto: 2180.4 },
      { tipo: 'Factura de compra', emisor: 'Avícola San Fernando del Sur S.A.C.', doc: 'F002-117260', monto: 1475 },
      { tipo: 'Recibo de luz', emisor: '', doc: 'de {m0}', monto: 612.3 }
    ],
    quispe: [
      { tipo: 'Factura de compra', emisor: 'Repuestos Wilson E.I.R.L.', doc: 'F001-009934', monto: 2890 },
      { tipo: 'Factura de compra', emisor: 'Importadora Autopartes Lima S.A.C.', doc: 'F004-031207', monto: 1640.2 },
      { tipo: 'Factura de compra', emisor: 'Lubricantes del Centro S.A.C.', doc: 'F001-002218', monto: 980 }
    ],
    pachacutec: [
      { tipo: 'Factura de compra', emisor: 'Aceros Perfilados Huachipa S.A.C.', doc: 'F002-087143', monto: 48600 },
      { tipo: 'Valorización', emisor: 'Obra Condominio Los Sauces', doc: 'N.° 3', monto: 0 }
    ],
    kuntur: [
      { tipo: 'Factura de compra', emisor: 'Textiles Hilandería del Sur S.A.C.', doc: 'F001-055602', monto: 12480 },
      { tipo: 'Guía de remisión', emisor: 'Despacho a Arequipa', doc: 'T001-000874', monto: 0 }
    ],
    salud: [
      { tipo: 'Factura de compra', emisor: 'Droguería Farmandina S.A.C.', doc: 'F001-140928', monto: 4120.6 }
    ],
    burbujas: [
      { tipo: 'Factura de compra', emisor: 'Químicos Limpios Perú S.A.C.', doc: 'F001-006611', monto: 820 },
      { tipo: 'Recibo de agua', emisor: '', doc: 'de {m0}', monto: 286.9 }
    ],
    courier: [
      { tipo: 'Factura de compra', emisor: 'Combustibles Pampa Grande Sur S.A.C.', doc: 'F005-220187', monto: 2214 }
    ]
  },

  /* Diferencias que encontró el cruce (propuesta SUNAT vs. lo registrado). */
  diferencias: {
    mantaro: [
      { tipo: 'anulado', texto: 'Factura F001-000231 de Servicios Mecánicos Rímac: el emisor la dio de baja en SUNAT. No se puede usar como crédito fiscal.', monto: 1180 },
      { tipo: 'falta', texto: '2 facturas de compra están en la propuesta de SUNAT pero el cliente no las mandó.', monto: 5100.5 }
    ],
    pachacutec: [
      { tipo: 'nohabido', texto: 'Proveedor Inversiones Ferrocorp Andina S.A.C. figura como NO HABIDO: revisar antes de usar el crédito fiscal de su factura.', monto: 15340 },
      { tipo: 'falta', texto: 'La factura de acero de {m0} está en SUNAT y no llegó al estudio.', monto: 48600 }
    ],
    salud: [
      { tipo: 'fecha', texto: 'Una factura de la droguería es de {m1}: se puede anotar en {m0} (dentro de los 12 meses), revisando que no se haya usado antes.', monto: 2380 }
    ],
    courier: [
      { tipo: 'falta', texto: 'Una factura de combustible está en la propuesta de SUNAT y el cliente no la mandó.', monto: 2214 }
    ]
  },

  /* Buzón SOL de todas las empresas. recibido = días antes de hoy; plazo = días hábiles para responder (0 = solo informativa). */
  buzon: [
    { id: 'b1', emp: 'rimac', tipo: 'Esquela', titulo: 'Inconsistencias entre el IGV declarado y el registro de compras', detalle: 'SUNAT compara el crédito fiscal del 621 de {m2} con el registro de compras del SIRE y encuentra S/ 2,864 de diferencia. Pide sustentar o rectificar.', recibido: 0, plazo: 5, nueva: true, quien: 'cpc', pasos: ['Revisar el registro de compras de {m2} contra el 621', 'Si la diferencia es real, rectificar antes de responder', 'Responder la esquela con el sustento'] },
    { id: 'b2', emp: 'mantaro', tipo: 'Comunicación', titulo: 'Inconsistencias en la cuenta de detracciones', detalle: 'SUNAT avisa que hay declaraciones de periodos anteriores con diferencias; si no se corrigen, los fondos de detracción podrían ingresar como recaudación.', recibido: 1, plazo: 10, nueva: true, quien: 'gs', pasos: ['Ubicar los periodos observados', 'Corregir o sustentar', 'Confirmar que el saldo de detracciones quede libre'] },
    { id: 'b3', emp: 'pachacutec', tipo: 'Resolución de multa', titulo: 'Multa por presentar fuera de plazo (marzo 2026)', detalle: 'Es de antes de que la empresa llegara al estudio. Con la gradualidad, si se paga con la rebaja antes de que se vuelva exigible, el monto baja mucho.', recibido: 3, plazo: 20, nueva: false, quien: 'cpc', multa: true, pasos: ['Calcular la rebaja por gradualidad a la fecha de pago', 'Decidir: pagar con la rebaja o reclamar (20 días hábiles, art. 137)', 'Guardar la constancia en la ficha'] },
    { id: 'b4', emp: 'lenador', tipo: 'Carta inductiva', titulo: 'Ingresos por pagos con tarjetas y billeteras digitales', detalle: 'SUNAT cruzó lo que la pollería cobró con tarjeta, Yape y Plin contra sus ventas declaradas y pide revisar si todo está declarado.', recibido: 2, plazo: 7, nueva: true, quien: 'gs', pasos: ['Bajar el reporte de cobros del POS y billeteras', 'Comparar con las ventas declaradas', 'Responder con el sustento'] },
    { id: 'b5', emp: 'tecno', tipo: 'Requerimiento', titulo: 'Sustentar las percepciones aplicadas en {m3}', detalle: 'SUNAT pide los comprobantes de percepción del IGV en importación que la empresa aplicó en el 621 de {m3} de {a3}.', recibido: 1, plazo: 3, nueva: true, quien: 'gs', pasos: ['Juntar las DAM y los comprobantes de percepción de {m3}', 'Cruzarlos con lo aplicado en la casilla 171', 'Presentar el sustento en el plazo'] },
    { id: 'b6', emp: 'valle', tipo: 'Resolución de Intendencia', titulo: 'Devolución del saldo a favor del exportador', detalle: 'SUNAT aprueba la devolución del saldo a favor materia del beneficio de {m2}.', recibido: 6, plazo: 0, nueva: false, quien: 'cpc', pasos: ['Avisar al cliente', 'Registrar la devolución'] },
    { id: 'b7', emp: 'andina', tipo: 'Orden de pago', titulo: 'Saldo del pago a cuenta de renta de {m2}', detalle: 'Por un error de cálculo en el 621 de {m2}, SUNAT emite una orden de pago por S/ 1,240 más intereses. Ya es exigible.', recibido: 5, plazo: 0, exigible: true, nueva: false, quien: 'rv', pasos: ['Revisar el cálculo del pago a cuenta de {m2}', 'Pagar la orden de pago (o rectificar si hay error)', 'Guardar la constancia en la ficha'] }
  ],

  /* Comprobantes que los clientes mandaron por WhatsApp y el sistema ya leyó. */
  recibidos: [
    { id: 'r1', emp: 'rosa', emisor: 'Distribuidora Mercado Tres Cruces E.I.R.L.', ruc: '20512077634', doc: 'F001-020331', dia: 28, base: 1847.8, igv: 332.6, valido: true, foto: 'factura' },
    { id: 'r2', emp: 'quispe', emisor: 'Repuestos Wilson E.I.R.L.', ruc: '20694233601', doc: 'F001-009934', dia: 26, base: 2449.15, igv: 440.85, valido: true, foto: 'factura' },
    { id: 'r3', emp: 'kuntur', emisor: 'Textiles Hilandería del Sur S.A.C.', ruc: '20455128910', doc: 'F001-055602', dia: 30, base: 10576.27, igv: 1903.73, valido: true, foto: 'factura' },
    { id: 'r4', emp: 'burbujas', emisor: 'Químicos Limpios Perú S.A.C.', ruc: '20695221127', doc: 'F001-006611', dia: 20, base: 694.92, igv: 125.08, valido: true, foto: 'ticket' },
    { id: 'r5', emp: 'rosa', emisor: 'Comercial Don Lucho E.I.R.L.', ruc: '20548811903', doc: 'B001-004471', dia: 29, base: 245.76, igv: 44.24, valido: false, motivo: 'Es una BOLETA: no da crédito fiscal. Se registra como gasto sin IGV.', foto: 'ticket' }
  ],

  /* Honorarios del estudio: lo cobrado en los últimos 12 meses (miles de soles). */
  honorariosHist: [9.1, 9.4, 9.4, 10.2, 10.6, 10.6, 11.1, 11.1, 11.4, 11.8, 12.3, 12.48],
  /* Cómo va el cobro del mes: pagado (con día y medio), pendiente o vencido (también debe el mes anterior). */
  cobros: {
    rimac: { estado: 'pagado', dia: 1, medio: 'Transferencia' }, mantaro: { estado: 'pendiente' }, rosa: { estado: 'pagado', dia: 1, medio: 'Yape' },
    clavo: { estado: 'pagado', dia: 2, medio: 'Yape' }, andina: { estado: 'pagado', dia: 1, medio: 'Transferencia' }, quispe: { estado: 'vencido', debe: 2 },
    vallejo: { estado: 'pagado', dia: 1, medio: 'Transferencia' }, pachacutec: { estado: 'pendiente' }, esperanza: { estado: 'pagado', dia: 2, medio: 'Yape' },
    kuntur: { estado: 'pendiente' }, lenador: { estado: 'pagado', dia: 1, medio: 'Plin' }, tecno: { estado: 'pagado', dia: 1, medio: 'Transferencia' },
    salud: { estado: 'pendiente' }, andes: { estado: 'pagado', dia: 2, medio: 'Yape' }, espiga: { estado: 'pendiente' },
    torre: { estado: 'pagado', dia: 1, medio: 'Transferencia' }, burbujas: { estado: 'vencido', debe: 2 }, fuerza: { estado: 'pagado', dia: 2, medio: 'Yape' },
    courier: { estado: 'pendiente' }, rios: { estado: 'pagado', dia: 1, medio: 'Transferencia' }, grifo: { estado: 'pagado', dia: 1, medio: 'Transferencia' },
    valle: { estado: 'pagado', dia: 1, medio: 'Transferencia' }
  },

  /* Lo que el sistema hace solo. */
  automaticos: [
    { id: 'buzon', titulo: 'Revisa el buzón SOL de todas las empresas', cuando: 'Todos los días, 6:00 a. m.', como: 'Entra con el usuario secundario SOL de cada empresa, lee lo nuevo y le avisa con el plazo para responder.', activo: true },
    { id: 'sire', titulo: 'Baja las propuestas del SIRE', cuando: 'Desde que SUNAT las publica, cada noche', como: 'Usa la API oficial del SIRE (credenciales API SOL de cada empresa) para bajar las propuestas de ventas y compras.', activo: true },
    { id: 'cruce', titulo: 'Cruza las compras con SUNAT', cuando: 'Cada noche', como: 'Valida cada comprobante (anulados, de baja, proveedores no habidos) y compara la propuesta con lo que mandó el cliente.', activo: true },
    { id: 'docs', titulo: 'Pide los documentos que faltan', cuando: 'Cada 3 días, hasta tenerlo todo', como: 'Le escribe al cliente por WhatsApp con la lista exacta. El cliente responde con fotos y el sistema las lee.', activo: true },
    { id: 'aviso', titulo: 'Avisa a cada empresa su vencimiento', cuando: '5 días antes y el día anterior', como: 'Cada dueño recibe por WhatsApp su fecha, según el último dígito de su RUC, y cuánto va a pagar.', activo: true },
    { id: 'constancia', titulo: 'Manda la constancia al cliente', cuando: 'Apenas se presenta', como: 'La constancia y el monto pagado le llegan al dueño por WhatsApp y quedan en su portal.', activo: true },
    { id: 'cobro', titulo: 'Cobra los honorarios del estudio', cuando: 'Día 1 y recordatorio el día 5', como: 'Manda a cada empresa su monto con el Yape y la cuenta del estudio. Usted solo ve quién pagó.', activo: true },
    { id: 'reporte', titulo: 'Reporte del mes para cada dueño', cuando: 'Al presentar', como: 'Un resumen en PDF: cuánto vendió, cuánto pagó de impuestos y cómo va contra el mes anterior.', activo: false },
    { id: 'resumen', titulo: 'Su resumen del día por WhatsApp', cuando: 'Todos los días, 7:00 a. m.', como: 'Lo que vence, lo que necesita su firma y lo nuevo del buzón SOL, en un mensaje.', activo: true }
  ]
};
