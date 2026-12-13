/* Asistente del asesor — datos de EJEMPLO (13-dic-2026).
   Personas: inventadas (nombre e inicial). Inmuebles: inventados, con precios, metrajes y mantenimientos dentro del
   rango de los avisos reales de Urbania del 12 y 13-dic-2026 (mediana por distrito y dormitorios de 2,046 avisos).
   Fotos: hechas con IA para la demo; no son de ningún inmueble real.

   Fechas: todo se arma en hora de Lima al abrir la demo, para que siempre se vea «de hoy».
   - d: días contados desde hoy (0 = hoy, -1 = ayer). Si un mensaje de hoy quedaría en el futuro, se usa su «alt»
     (o el mismo horario de ayer).
   - hab: n-ésimo día de visitas (lunes a sábado, sin feriados) desde hoy: 1 = el siguiente, -1 = el anterior.
   - dv: días desde la visita que ya se hizo (visito). seg: 24 h después de esa visita.
   - En los textos: {hab:N} = «lunes 14», {hab:N:c} = «lun 14», {hab:N:dia} = «lunes», {visito} = día de su visita. */
window.DATOS = {
  asesor: { nombre: 'Lucía', rol: 'Asesora inmobiliaria', ini: 'L' },
  /* Cuándo contesta Lucía sus chats (lo demás cuenta como «fuera de horario»). Las visitas: lunes a sábado. */
  horario: { semana: ['08:30', '21:00'], sabado: ['09:00', '14:00'] },
  horarioTexto: 'Lunes a viernes de 8:30 a. m. a 9:00 p. m. y sábados de 9:00 a. m. a 2:00 p. m.',
  visitasTexto: 'Lunes a sábado, de 9:00 a. m. a 7:00 p. m.',
  tc: 3.47, // referencial: SUNAT 13-dic-2026 (compra 3.466 · venta 3.471)
  mivivienda: 496200, // valor máximo de vivienda, Fondo Mivivienda (DS 011-2026-VIVIENDA)
  urbaniaDestacado: 411, // Urbania, «Pack 1 Destacado Mensual», S/ 411 al mes + IGV (urbania.pe/publica-tu-aviso/profesional.html, 13-dic-2026)
  feriados: {
    '2026-12-08': 'Inmaculada Concepción', '2026-12-09': 'Batalla de Ayacucho', '2026-12-25': 'Navidad',
    '2027-01-01': 'Año Nuevo', '2027-03-25': 'Jueves Santo', '2027-03-26': 'Viernes Santo', '2027-05-01': 'Día del Trabajo',
    '2027-06-07': 'Día de la Bandera', '2027-06-29': 'San Pedro y San Pablo', '2027-07-23': 'Día de la Fuerza Aérea',
    '2027-07-28': 'Fiestas Patrias', '2027-07-29': 'Fiestas Patrias', '2027-08-06': 'Batalla de Junín',
    '2027-08-30': 'Santa Rosa de Lima', '2027-10-08': 'Combate de Angamos', '2027-11-01': 'Todos los Santos',
    '2027-12-08': 'Inmaculada Concepción', '2027-12-09': 'Batalla de Ayacucho', '2027-12-25': 'Navidad'
  },

  inmuebles: [
    {
      id: 'jm', op: 'venta', tipo: 'Departamento', distrito: 'Jesús María', ref: 'A dos cuadras del Campo de Marte',
      titulo: 'Departamento de 3 dormitorios', corto: 'el depa de Jesús María', precio: 172000, moneda: 'USD',
      area: 92, techada: 88, dorm: 3, banos: 2, est: 1, piso: '5 de 8', antig: '7 años', mant: 290,
      mantIncluye: 'vigilancia 24 h, ascensor y limpieza de áreas comunes',
      extras: ['Sala-comedor con ventanal', 'Cocina cerrada con lavandería', 'Dormitorio principal con baño', 'Depósito', 'Ascensor', 'Mascotas pequeñas'],
      fotos: ['jm-sala', 'jm-cocina', 'jm-dormitorio', 'jm-edificio'], portales: ['Urbania', 'Adondevivir', 'Marketplace'],
      preguntas: [
        ['¿Cuánto es el mantenimiento?', 'S/ 290 al mes; incluye vigilancia 24 h, ascensor y limpieza.'],
        ['¿Acepta mascotas?', 'Sí, pequeñas.'],
        ['¿Entra en Mivivienda?', 'No: pasa el valor máximo de S/ 496,200. Con crédito hipotecario, sí.'],
        ['¿Tiene estacionamiento?', 'Sí, uno en el sótano, incluido en el precio.']
      ]
    },
    {
      id: 'mir', op: 'alquiler', tipo: 'Departamento amoblado', distrito: 'Miraflores', ref: 'A cinco cuadras del Parque Kennedy',
      titulo: 'Departamento amoblado de 2 dormitorios', corto: 'el depa amoblado de Miraflores', precio: 3900, moneda: 'PEN',
      area: 80, techada: 76, dorm: 2, banos: 2, est: 1, piso: '6 de 12', antig: '6 años', mant: 380,
      mantIncluye: 'agua, vigilancia 24 h y gimnasio del edificio', condiciones: '1 mes adelantado y 2 de garantía · contrato de 1 año',
      extras: ['Amoblado y equipado', 'Balcón', 'Gimnasio en el edificio', 'Lavandería', 'Cerca de bancos y supermercados'],
      fotos: ['mir-sala'], portales: ['Urbania', 'Marketplace'],
      preguntas: [
        ['¿Qué piden para entrar?', '1 mes adelantado y 2 de garantía; contrato de 1 año.'],
        ['¿El mantenimiento está incluido?', 'No: son S/ 380 aparte; incluyen agua, vigilancia y gimnasio.']
      ]
    },
    {
      id: 'sb', op: 'venta', tipo: 'Departamento', distrito: 'San Borja', ref: 'Frente a un parque, cerca de la Av. Aviación',
      titulo: 'Departamento de 3 dormitorios frente a parque', corto: 'el depa de San Borja', precio: 295000, moneda: 'USD',
      area: 130, techada: 124, dorm: 3, banos: 3, est: 2, piso: '3 de 6', antig: '15 años', mant: 420,
      mantIncluye: 'vigilancia 24 h, ascensor y jardines',
      extras: ['Vista a parque', 'Estudio', 'Cuarto y baño de servicio', '2 estacionamientos', 'Ascensor'],
      fotos: ['sb-sala'], portales: ['Urbania', 'Adondevivir'],
      preguntas: [['¿Tiene cuarto de servicio?', 'Sí, con baño.'], ['¿Se puede comprar con crédito?', 'Sí; el depa no tiene cargas.']]
    },
    {
      id: 'mag', op: 'venta', tipo: 'Departamento', distrito: 'Magdalena del Mar', ref: 'A una cuadra del malecón, con vista al mar',
      titulo: 'Departamento de 2 dormitorios con vista al mar', corto: 'el depa con vista al mar', precio: 168000, moneda: 'USD',
      area: 78, techada: 72, dorm: 2, banos: 2, est: 1, piso: '11 de 14', antig: '5 años', mant: 330,
      mantIncluye: 'vigilancia 24 h, ascensor y piscina en la azotea',
      extras: ['Vista al mar', 'Balcón', 'Piscina en la azotea', 'Zona de parrillas', 'Ascensor'],
      fotos: ['mag-vista'], portales: ['Urbania', 'Instagram'],
      preguntas: [['¿Se ve el mar desde la sala?', 'Sí, desde la sala y el balcón.']]
    },
    {
      id: 'pl', op: 'venta', tipo: 'Departamento', distrito: 'Pueblo Libre', ref: 'Cerca de la Av. Bolívar',
      titulo: 'Departamento de estreno de 2 dormitorios', corto: 'el depa de Pueblo Libre', precio: 455000, moneda: 'PEN',
      area: 66, techada: 64, dorm: 2, banos: 2, est: 0, piso: '4 de 8', antig: 'Estreno', mant: 230,
      mantIncluye: 'vigilancia y limpieza de áreas comunes',
      extras: ['Estreno', 'Cocina abierta con barra', 'Entra en crédito Mivivienda', 'Ascensor'],
      fotos: ['pl-sala'], portales: ['Urbania', 'Marketplace'],
      preguntas: [
        ['¿Entra en Mivivienda?', 'Sí: el valor máximo es S/ 496,200. Por el precio no aplica el Bono del Buen Pagador.'],
        ['¿Tiene estacionamiento?', 'No viene incluido; el edificio alquila cocheras.']
      ]
    },
    {
      id: 'sur', op: 'venta', tipo: 'Casa', distrito: 'Santiago de Surco', ref: 'Calle residencial y tranquila',
      titulo: 'Casa de 4 dormitorios con jardín', corto: 'la casa de Surco', precio: 420000, moneda: 'USD',
      area: 200, techada: 260, dorm: 4, banos: 4, est: 2, piso: '2 pisos', antig: '18 años', mant: 0, terreno: true,
      extras: ['Jardín delantero', 'Cochera para 2 autos', 'Terraza', 'Cuarto de servicio', 'Estudio'],
      fotos: ['sur-casa'], portales: ['Urbania', 'Adondevivir'],
      preguntas: [['¿Cuánto mide el terreno?', '200 m², con 260 m² construidos.']]
    },
    {
      id: 'lin', op: 'alquiler', tipo: 'Departamento', distrito: 'Lince', ref: 'Cerca de la Av. Arequipa',
      titulo: 'Departamento de 2 dormitorios', corto: 'el depa de Lince', precio: 2400, moneda: 'PEN',
      area: 68, techada: 68, dorm: 2, banos: 1, est: 0, piso: '3 de 7', antig: '10 años', mant: 240,
      mantIncluye: 'agua y vigilancia', condiciones: '1 mes adelantado y 1 de garantía · contrato de 1 año',
      extras: ['Sin amoblar', 'Ascensor', 'Mascotas pequeñas', 'Cerca del Metropolitano'],
      fotos: ['lin-sala'], portales: ['Adondevivir', 'Marketplace'],
      preguntas: [['¿Aceptan mascotas?', 'Solo pequeñas, por reglamento del edificio.']]
    },
    {
      id: 'bar', op: 'venta', tipo: 'Departamento', distrito: 'Barranco', ref: 'A cuatro cuadras del Puente de los Suspiros',
      titulo: 'Departamento de 1 dormitorio', corto: 'el depa de Barranco', precio: 129000, moneda: 'USD',
      area: 50, techada: 48, dorm: 1, banos: 1, est: 1, piso: '7 de 9', antig: '2 años', mant: 240,
      mantIncluye: 'vigilancia 24 h, ascensor y coworking',
      extras: ['Bueno para alquilar', 'Coworking en el edificio', 'Estacionamiento', 'Ascensor'],
      fotos: ['bar-sala'], portales: ['Urbania', 'Instagram', 'Marketplace'],
      preguntas: [['¿Se puede alquilar?', 'Sí: el reglamento permite alquileres desde 30 días (no por noches).']]
    }
  ],

  /* Interesados. puntaje: 0 a 100 (de ahí sale caliente, tibio o frío). resp: segundos que tardó el asistente.
     paso: lo que sigue. chat: de 'el' (interesado), 'asis' (asistente) o 'nota' (lo que anotó). */
  interesados: [
    {
      id: 'carla', nombre: 'Carla M.', fuente: 'Urbania', inm: 'jm', puntaje: 92, resp: 6, estrella: true,
      llego: { d: -1, h: '23:40' },
      pago: 'Crédito hipotecario · ya precalificada', presupuesto: 'Hasta US$ 180,000', mudanza: 'Antes de marzo', quienes: 'Ella, su pareja y su hijo',
      paso: { tipo: 'visita', hab: 1, h: '10:00', estado: 'Confirmada' },
      motivo: 'Presupuesto, crédito y fecha calzan con el depa.',
      chat: [
        { de: 'el', h: '23:40', t: 'Hola, buenas noches. Vi su aviso del depa de 3 dormitorios en Jesús María. ¿Sigue disponible? ¿Cuánto es el mantenimiento?' },
        { de: 'asis', h: '23:40', t: '¡Buenas noches, Carla! Soy el asistente virtual de Lucía, asesora inmobiliaria. Sí, sigue disponible. Le dejo la ficha con fotos:', ficha: 'jm', anota: 'inm' },
        { de: 'asis', h: '23:40', t: 'El mantenimiento es S/ 290 al mes e incluye vigilancia 24 h, ascensor y limpieza de áreas comunes.' },
        { de: 'asis', h: '23:41', t: 'Para mostrarle lo que más le conviene, tres preguntas rápidas. ¿Lo compraría con crédito hipotecario o al contado?', opciones: ['Crédito hipotecario', 'Al contado', 'Aún no lo sé'] },
        { de: 'el', h: '23:41', t: 'Con crédito. Ya tengo la precalificación del banco', anota: 'pago' },
        { de: 'asis', h: '23:41', t: 'Perfecto. ¿Hasta cuánto tiene pensado invertir?' },
        { de: 'el', h: '23:42', t: 'Hasta 180 mil dólares más o menos', anota: 'presupuesto' },
        { de: 'asis', h: '23:42', t: 'Calza bien con este depa. ¿Para cuándo se quiere mudar?' },
        { de: 'el', h: '23:42', t: 'Antes de marzo, si se puede', anota: 'mudanza' },
        { de: 'asis', h: '23:42', t: 'Lucía se lo puede mostrar el {hab:1} a las 10:00 a. m. o a las 4:30 p. m. ¿Cuál le acomoda?', opciones: ['{hab:1:c} · 10:00 a. m.', '{hab:1:c} · 4:30 p. m.'], anota: 'temp' },
        { de: 'el', h: '23:43', t: 'El {hab:1:dia} a las 10 está perfecto' },
        { de: 'asis', h: '23:43', t: 'Listo, Carla: visita confirmada el {hab:1} a las 10:00 a. m. Ese día temprano le confirmo y le mando la ubicación. Lucía la espera en la puerta del edificio. ¡Que descanse!', anota: 'visita', agenda: true },
        { de: 'nota', h: '23:43', t: 'Visita anotada en la agenda de Lucía · Carla quedó como caliente' }
      ]
    },
    {
      id: 'patricia', nombre: 'Patricia V.', fuente: 'Adondevivir', inm: 'jm', puntaje: 95, resp: 5,
      visito: { hab: -2, h: '09:00' }, llego: { dv: -2, h: '20:15' },
      pago: 'Crédito hipotecario · en evaluación', presupuesto: 'Hasta US$ 170,000', mudanza: 'En 2 meses', quienes: 'Ella y su esposo',
      paso: { tipo: 'visita', hab: 2, h: '11:00', estado: 'Por confirmar', con: 'Vuelve con su esposo' },
      oferta: { monto: 165000, moneda: 'USD' },
      motivo: 'Le gustó en la visita y ofrece US$ 165,000. La negociación es suya.',
      chat: [
        { de: 'el', h: '20:15', t: 'Buenas noches, me interesa el depa de Jesús María. ¿Se puede visitar?' },
        { de: 'asis', h: '20:15', t: '¡Buenas noches, Patricia! Soy el asistente virtual de Lucía. Sí, claro. Le dejo la ficha:', ficha: 'jm' },
        { de: 'asis', h: '20:15', t: '¿Lo compraría con crédito hipotecario o al contado, y hasta cuánto tiene pensado invertir?' },
        { de: 'el', h: '20:17', t: 'Con crédito, hasta 170 mil. Estoy en evaluación en el banco y queremos mudarnos en unos 2 meses' },
        { de: 'asis', h: '20:17', t: 'Gracias. Lucía se lo muestra el {visito} a las 9:00 a. m. o a las 5:00 p. m. ¿Cuál prefiere?' },
        { de: 'el', h: '20:18', t: 'A las 9 de la mañana' },
        { de: 'asis', h: '20:18', t: 'Listo: el {visito} a las 9:00 a. m. Ese día temprano le confirmo y le mando la ubicación.', agenda: true },
        { de: 'nota', dv: 0, h: '09:00', t: 'Visita realizada con Lucía' },
        { de: 'asis', seg: true, h: '09:00', t: 'Buenos días, Patricia. ¿Qué le pareció el depa de Jesús María? Si le quedó alguna duda, se la resuelvo por aquí.', segui: true },
        { de: 'el', d: 0, h: '08:05', alt: { d: -1, h: '21:35' }, t: 'Nos gustó mucho, sobre todo la luz de la sala. Mi esposo quiere verlo también. ¿Aceptarían 165 mil?' },
        { de: 'asis', h: '=', t: 'Qué bueno que les gustó. Su propuesta de precio se la paso a Lucía ahora mismo para que le responda ella. ¿Les acomoda volver el {hab:2} a las 11:00 a. m. con su esposo?' },
        { de: 'nota', h: '=', t: 'Oferta de US$ 165,000 · se le avisó a Lucía al instante' }
      ]
    },
    {
      id: 'hector', nombre: 'Héctor A.', fuente: 'Marketplace', inm: null, puntaje: 90, resp: 5, propietario: true,
      llego: { d: -1, h: '21:58' },
      capta: { inmueble: 'Depa en Pueblo Libre · 85 m² · 3 dorm. · piso 3', estado: 'Desocupado', quiere: 'Vender' },
      paso: { tipo: 'llamada', hab: 1, h: '16:00', estado: 'Confirmada' },
      motivo: 'Propietario que quiere vender: es cartera nueva para usted.',
      chat: [
        { de: 'el', h: '21:58', t: 'Buenas noches. Vi sus avisos en Marketplace. Quiero vender mi depa en Pueblo Libre, ¿trabaja con propietarios?' },
        { de: 'asis', h: '21:58', t: '¡Buenas noches, Héctor! Soy el asistente virtual de Lucía. Sí, Lucía trabaja con propietarios en Pueblo Libre y alrededores. ¿Cuántos metros tiene y cuántos dormitorios?' },
        { de: 'el', h: '22:01', t: '85 metros, 3 dormitorios, piso 3. Está desocupado' },
        { de: 'asis', h: '22:01', t: 'Gracias, Héctor. Lucía lo llama el {hab:1} a las 4:00 p. m. para conversarlo. ¿Le acomoda o prefiere otra hora?' },
        { de: 'el', h: '22:02', t: 'A las 4 está bien' },
        { de: 'nota', h: '22:02', t: 'Propietario · llamada de Lucía anotada en su agenda', agenda: true }
      ]
    },
    {
      id: 'diego', nombre: 'Diego F.', fuente: 'Instagram', inm: 'bar', puntaje: 88, resp: 4,
      llego: { d: -2, h: '15:20' },
      pago: 'Al contado', presupuesto: 'Hasta US$ 135,000', mudanza: 'Para invertir: lo alquilaría', quienes: 'Inversionista',
      paso: { tipo: 'visita', hab: 2, h: '12:30', estado: 'Confirmada' },
      motivo: 'Paga al contado y busca justo ese perfil.',
      chat: [
        { de: 'el', h: '15:20', t: 'Hola, ¿el de Barranco se puede alquilar? Lo quiero para invertir' },
        { de: 'asis', h: '15:20', t: '¡Hola, Diego! Soy el asistente virtual de Lucía. Sí: el reglamento permite alquilar desde 30 días (no por noches). Aquí la ficha:', ficha: 'bar' },
        { de: 'el', h: '15:24', t: 'Pago al contado, tengo hasta 135 mil. ¿Cuándo lo puedo ver?' },
        { de: 'asis', h: '15:24', t: 'Lucía se lo muestra el {hab:2} a las 12:30 p. m. o a las 5:00 p. m. ¿Cuál prefiere?' },
        { de: 'el', h: '15:25', t: '12:30' },
        { de: 'asis', h: '15:25', t: 'Listo: el {hab:2} a las 12:30 p. m. Ese día temprano le mando la ubicación.', agenda: true }
      ]
    },
    {
      id: 'gabriela', nombre: 'Gabriela N.', fuente: 'Urbania', inm: 'mir', puntaje: 85, resp: 5,
      llego: { d: 0, h: '10:20' },
      pago: 'Alquiler · la garantía la paga su empresa', presupuesto: 'Hasta S/ 4,500 con mantenimiento', mudanza: 'En 3 semanas', quienes: 'Ella sola · contrato de 1 año',
      paso: { tipo: 'visita', hab: 1, h: '13:00', estado: 'Confirmada' },
      motivo: 'La trasladan por trabajo: fecha fija y presupuesto que calza.',
      chat: [
        { de: 'el', h: '10:20', t: 'Hola, ¿el depa amoblado de Miraflores sigue libre? Me trasladan a Lima por trabajo.' },
        { de: 'asis', h: '10:20', t: '¡Hola, Gabriela! Soy el asistente virtual de Lucía. Sí, sigue libre. Aquí tiene la ficha:', ficha: 'mir' },
        { de: 'asis', h: '10:20', t: 'Piden 1 mes adelantado y 2 de garantía, con contrato de 1 año. El mantenimiento es S/ 380 aparte. ¿Para cuándo lo necesita y hasta cuánto tiene pensado pagar al mes, con mantenimiento?' },
        { de: 'el', h: '10:22', t: 'En 3 semanas, hasta 4,500. La garantía la paga mi empresa' },
        { de: 'asis', h: '10:22', t: 'Calza bien: con mantenimiento serían S/ 4,280. Lucía se lo muestra el {hab:1} a la 1:00 p. m. o a las 6:00 p. m. ¿Cuál le acomoda?' },
        { de: 'el', h: '10:23', t: 'A la 1 pm' },
        { de: 'asis', h: '10:23', t: 'Listo: el {hab:1} a la 1:00 p. m. Ese día temprano le mando la ubicación.', agenda: true },
        { de: 'nota', h: '10:23', t: 'Visita anotada en la agenda de Lucía', tDentro: 'Lucía estaba en una visita: el asistente contestó igual y anotó la cita' }
      ]
    },
    {
      id: 'martin', nombre: 'Martín R.', fuente: 'Marketplace', inm: 'mir', puntaje: 80, resp: 5,
      llego: { d: -1, h: '22:52' },
      pago: 'Alquiler', presupuesto: 'Hasta S/ 4,300 con mantenimiento', mudanza: 'El próximo mes', quienes: 'Él y su pareja · trabajan en San Isidro',
      paso: { tipo: 'visita', hab: 1, h: '18:30', estado: 'Confirmada' },
      motivo: 'Presupuesto y fecha calzan; trabaja cerca.',
      chat: [
        { de: 'el', h: '22:52', t: 'Buenas, info del depa de Miraflores por favor' },
        { de: 'asis', h: '22:52', t: '¡Buenas noches, Martín! Soy el asistente virtual de Lucía. Aquí tiene la ficha del depa amoblado:', ficha: 'mir' },
        { de: 'asis', h: '22:52', t: 'Son S/ 3,900 al mes más S/ 380 de mantenimiento. ¿Para cuántas personas sería y para cuándo se quiere mudar?' },
        { de: 'el', h: '22:55', t: 'Para mi pareja y yo, el próximo mes. Trabajamos en San Isidro. Hasta 4,300 con todo' },
        { de: 'asis', h: '22:55', t: 'Calza. ¿Lo quiere ver el {hab:1} a las 6:00 p. m. o a las 6:30 p. m.?' },
        { de: 'el', h: '22:56', t: '6:30 está bien' },
        { de: 'asis', h: '22:56', t: 'Listo: el {hab:1} a las 6:30 p. m. Ese día temprano le mando la ubicación. ¡Buenas noches!', agenda: true },
        { de: 'nota', h: '22:56', t: 'Visita anotada en la agenda de Lucía' }
      ]
    },
    {
      id: 'oscar', nombre: 'Óscar H.', fuente: 'Adondevivir', inm: 'sb', puntaje: 64, resp: 6,
      visito: { hab: -1, h: '17:00' }, llego: { dv: -3, h: '08:05' },
      pago: 'Al contado · cuando venda su depa', presupuesto: 'Hasta US$ 300,000', mudanza: 'Cuando venda el suyo', quienes: 'Pareja · 2 hijos',
      paso: { tipo: 'seguimiento' },
      motivo: 'Calza, pero depende de vender su departamento.',
      chat: [
        { de: 'el', h: '08:05', t: 'Buen día, ¿el de San Borja tiene cuarto de servicio? Somos pareja con 2 hijos' },
        { de: 'asis', h: '08:05', t: '¡Buenos días, Óscar! Soy el asistente virtual de Lucía. Sí, con baño. Le dejo la ficha:', ficha: 'sb' },
        { de: 'el', h: '08:20', t: 'Lo compraría al contado cuando venda el mío, hasta 300 mil. ¿Se puede ver?' },
        { de: 'asis', h: '08:20', t: 'Claro. Lucía se lo muestra el {visito} a las 11:00 a. m. o a las 5:00 p. m. ¿Cuál le acomoda?' },
        { de: 'el', h: '08:24', t: 'A las 5' },
        { de: 'asis', h: '08:24', t: 'Listo: el {visito} a las 5:00 p. m. Ese día temprano le mando la ubicación.', agenda: true },
        { de: 'nota', dv: 0, h: '17:00', t: 'Visita realizada con Lucía' },
        { de: 'asis', seg: true, h: '17:00', t: 'Buenas tardes, Óscar. ¿Qué le pareció el depa de San Borja? Si quiere, Lucía también le ayuda a vender el suyo.', segui: true },
        { de: 'nota', h: '=', soloEnviado: true, t: 'Sin respuesta todavía · el asistente no insiste: queda para que Lucía lo llame' }
      ]
    },
    {
      id: 'jorge', nombre: 'Jorge L.', fuente: 'Urbania', inm: 'sb', puntaje: 60, resp: 6,
      llego: { d: -2, h: '21:12' },
      pago: 'Crédito hipotecario', presupuesto: 'Hasta US$ 280,000', mudanza: 'En unos 4 meses', quienes: 'Sin dato',
      paso: { tipo: 'visita', hab: 2, h: '16:00', estado: 'Confirmada' },
      pregunta: 'Pregunta si el precio es negociable',
      motivo: 'Le interesa, pero está US$ 15,000 por debajo del precio.',
      chat: [
        { de: 'el', h: '21:12', t: 'Hola, me interesa el depa de San Borja. ¿Cuándo lo puedo ver?' },
        { de: 'asis', h: '21:12', t: '¡Buenas noches, Jorge! Soy el asistente virtual de Lucía. Le dejo la ficha:', ficha: 'sb' },
        { de: 'asis', h: '21:13', t: '¿Lo compraría con crédito hipotecario o al contado, y hasta cuánto tiene pensado invertir?' },
        { de: 'el', h: '21:16', t: 'Crédito, hasta 280 mil. Nos mudaríamos en unos 4 meses' },
        { de: 'asis', h: '21:16', t: 'Gracias, Jorge. Lucía se lo muestra el {hab:2} a las 4:00 p. m. o a las 6:00 p. m. ¿Cuál le acomoda?' },
        { de: 'el', h: '21:20', t: 'A las 4' },
        { de: 'asis', h: '21:20', t: 'Listo: el {hab:2} a las 4:00 p. m. Ese día temprano le mando la ubicación.', agenda: true },
        { de: 'el', d: 0, h: '08:30', t: 'Buen día. Antes de la visita: ¿el precio tiene algo de negociable?' },
        { de: 'asis', h: '=', t: 'Buenos días, Jorge. Eso lo ve Lucía directamente: ya le pasé su consulta y ella le escribe.' },
        { de: 'nota', h: '=', t: 'Pregunta de precio · se la pasó a Lucía' }
      ]
    },
    {
      id: 'rosa', nombre: 'Rosa Q.', fuente: 'Urbania', inm: 'pl', puntaje: 55, resp: 7,
      llego: { d: 0, h: '06:58' },
      pago: 'Crédito Mivivienda · le falta precalificar', presupuesto: 'Lo verá con el banco', mudanza: 'Sin fecha todavía', quienes: 'Sin dato',
      paso: { tipo: 'esperar', t: 'Esperando su precalificación del banco' },
      motivo: 'El depa entra en Mivivienda, pero aún no la precalifica un banco.',
      chat: [
        { de: 'el', h: '06:58', t: 'Buenos días, ¿el depa de Pueblo Libre entra en Mivivienda?' },
        { de: 'asis', h: '06:58', t: '¡Buenos días, Rosa! Soy el asistente virtual de Lucía. Sí: cuesta S/ 455,000 y el valor máximo de Mivivienda es S/ 496,200. Por el precio no aplica el Bono del Buen Pagador. Aquí la ficha:', ficha: 'pl' },
        { de: 'asis', h: '06:59', t: '¿Ya tiene la precalificación de algún banco?' },
        { de: 'el', h: '07:03', t: 'Todavía no, recién estoy averiguando' },
        { de: 'asis', h: '07:03', t: 'Le mando lo que suelen pedir los bancos para precalificar. Cuando la tenga, le separo una visita con Lucía. ¿Le parece?' },
        { de: 'el', h: '07:04', t: 'Ya, gracias' }
      ]
    },
    {
      id: 'alejandra', nombre: 'Alejandra T.', fuente: 'Urbania', inm: 'mag', puntaje: 50, resp: 6,
      llego: { d: -1, h: '13:15' },
      pago: 'Crédito · por evaluar', presupuesto: 'Lo verá con el banco', mudanza: 'Sin fecha todavía', quienes: 'Sin dato',
      paso: { tipo: 'esperar', t: 'Esperando la evaluación del banco' },
      motivo: 'Le encanta la vista, pero aún no la evalúa el banco.',
      chat: [
        { de: 'el', h: '13:15', t: '¿El de Magdalena tiene vista al mar desde la sala?' },
        { de: 'asis', h: '13:15', t: '¡Hola, Alejandra! Soy el asistente virtual de Lucía. Sí, desde la sala y el balcón. Le dejo la ficha:', ficha: 'mag' },
        { de: 'el', h: '13:30', t: 'Precioso. Recién voy a ir al banco a que me evalúen' },
        { de: 'asis', h: '13:30', t: 'Perfecto. Cuando tenga la respuesta del banco, le separo una visita con Lucía. Le escribo la próxima semana para ver cómo le fue.' },
        { de: 'asis', d: 6, h: '10:00', t: 'Hola, Alejandra. ¿Cómo le fue con la evaluación del banco? Si ya la tiene, le separo una visita para ver el depa de Magdalena.', segui: true }
      ]
    },
    {
      id: 'luis', nombre: 'Luis C.', fuente: 'Adondevivir', inm: 'lin', puntaje: 25, resp: 5,
      llego: { d: -1, h: '23:05' },
      pago: 'Alquiler', presupuesto: 'Hasta S/ 2,500', mudanza: 'Sin dato', quienes: 'Él y un labrador',
      paso: { tipo: 'avisar', t: 'Avisarle si entra uno que acepte perros grandes' },
      motivo: 'El edificio solo acepta mascotas pequeñas.',
      chat: [
        { de: 'el', h: '23:05', t: 'Hola, ¿el de Lince acepta mascotas? Tengo un labrador' },
        { de: 'asis', h: '23:05', t: '¡Buenas noches, Luis! Soy el asistente virtual de Lucía. Por reglamento, ese edificio solo acepta mascotas pequeñas. Si entra uno que acepte perros grandes en Lince o Jesús María, ¿le aviso?' },
        { de: 'el', h: '23:07', t: 'Sí porfa, hasta 2,500' },
        { de: 'nota', h: '23:07', t: 'Anotado: avisarle si entra uno que acepte perros grandes, hasta S/ 2,500' }
      ]
    },
    {
      id: 'karina', nombre: 'Karina S.', fuente: 'Urbania', inm: 'sur', puntaje: 20, resp: 6,
      llego: { d: -3, h: '22:47' },
      pago: 'Crédito hipotecario', presupuesto: 'Hasta US$ 300,000', mudanza: 'Sin dato', quienes: 'Sin dato',
      paso: { tipo: 'avisar', t: 'Avisarle si entra una casa en Surco hasta US$ 300,000' },
      motivo: 'Su presupuesto está US$ 120,000 por debajo.',
      chat: [
        { de: 'el', h: '22:47', t: 'Buenas noches, ¿la casa de Surco en cuánto está?' },
        { de: 'asis', h: '22:47', t: '¡Buenas noches, Karina! Soy el asistente virtual de Lucía. Está en US$ 420,000. Aquí la ficha:', ficha: 'sur' },
        { de: 'el', h: '22:52', t: 'Uy, mi presupuesto es hasta 300, con crédito' },
        { de: 'asis', h: '22:52', t: 'Entiendo. Si entra una casa en Surco hasta US$ 300,000, se la mando primero. ¿Le parece?' },
        { de: 'el', h: '22:53', t: 'Sí, gracias' },
        { de: 'nota', h: '22:53', t: 'Anotado: avisarle si entra una casa en Surco hasta US$ 300,000' }
      ]
    },
    {
      id: 'renato', nombre: 'Renato P.', fuente: 'Marketplace', inm: 'jm', puntaje: 10, resp: 6,
      llego: { d: 0, h: '07:41' },
      pago: 'Sin definir', presupuesto: 'Sin definir', mudanza: 'Sin apuro', quienes: 'Sin dato',
      paso: { tipo: 'nada', t: 'Solo estaba mirando precios' },
      motivo: 'No tiene fecha ni forma de pago.',
      chat: [
        { de: 'el', h: '07:41', t: 'Precio?' },
        { de: 'asis', h: '07:41', t: '¡Buenos días, Renato! Soy el asistente virtual de Lucía. El depa de Jesús María está en US$ 172,000. Aquí la ficha:', ficha: 'jm' },
        { de: 'asis', h: '07:41', t: '¿Lo busca para vivir o para invertir?' },
        { de: 'el', h: '07:50', t: 'Solo estoy viendo precios por ahora, gracias' },
        { de: 'asis', h: '07:50', t: 'Con gusto. Si más adelante busca algo en la zona, aquí estoy.' }
      ]
    }
  ],

  /* Escena de ejemplo: los otros 4 avisos a los que Carla escribió esa misma noche. h = hora de hoy en que respondieron. */
  otrosAvisos: [
    { donde: 'Depa de 3 dorm. en Pueblo Libre', quien: 'Una inmobiliaria', h: '08:12' },
    { donde: 'Depa de 3 dorm. en Jesús María', quien: 'Otro asesor', h: '09:40' },
    { donde: 'Depa de 3 dorm. en San Miguel', quien: 'Un asesor', visto: true },
    { donde: 'Depa de 3 dorm. en Magdalena', quien: 'Un dueño directo' }
  ],

  /* Más interesados de los últimos 7 días (sin conversación en la demo). d = días atrás (calendario);
     hab = días de atención atrás (lunes a sábado, sin feriados), para los que escribieron en horario. */
  extrasSemana: [
    { hab: -1, h: '11:30', inm: 'jm', res: 'Pidió la ficha · tibio' },
    { hab: -1, h: '12:40', inm: 'lin', res: 'Preguntó por mascotas · frío' },
    { hab: -2, h: '09:40', inm: 'sb', res: 'Pidió el plano · tibio' },
    { hab: -2, h: '12:10', inm: 'pl', res: 'Precalificando con su banco · tibio' },
    { d: -2, h: '23:55', inm: 'mir', res: 'Quiere verlo la próxima semana · tibio' },
    { hab: -3, h: '10:20', inm: 'mag', res: 'Pidió más fotos de la vista · tibio' },
    { hab: -3, h: '12:55', inm: 'jm', res: 'Pidió fotos de la cocina · tibio' },
    { d: -3, h: '07:15', inm: 'jm', res: 'Fuera de presupuesto · frío' },
    { d: -4, h: '21:38', inm: 'bar', res: 'Visitó el depa · lo está pensando' },
    { hab: -4, h: '11:05', inm: 'sur', res: 'Solo miraba precios · frío' },
    { hab: -4, h: '10:50', inm: 'lin', res: 'Pidió la ficha · tibio' },
    { d: -5, h: '22:10', inm: 'jm', res: 'Visitó el depa · lo está pensando' },
    { hab: -5, h: '13:35', inm: 'sb', res: 'Fuera de presupuesto · frío' },
    { hab: -5, h: '09:25', inm: 'pl', res: 'Pidió la ficha · tibio' },
    { d: -6, h: '00:40', inm: 'mir', res: 'Visitó el depa · eligió otro' }
  ]
};
