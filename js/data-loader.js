// FILE: js/data-loader.js | VERSION: v11.0 Spacegec-Nav
window.MallasData = {
  diccionario: {},
  talleres: {}
};

/**
 * REGLA DE ORO: NORMALIZACIÓN UNIFICADA
 * Elimina acentos, espacios y convierte a minúsculas para vinculación exacta.
 */
window.normalizarTexto = function(texto) {
  if (!texto) return "";
  return texto.normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .toLowerCase()
              .trim();
};

/**
 * MOTOR DE CARGA ASÍNCRONA (TRÍADA PEDAGÓGICA)
 * Gestiona la descarga de Malla Académica, Tareas DCE y Cátedra ECO.
 */
async function asegurarDatosGrado(areaKey, grado) {
  const config = window.APP_CONFIG;
  const area = config.AREAS[areaKey];
  const gradoStr = String(grado).trim();
  const tipo = config.TIPO_MALLA; // "3_periodos" o "4_periodos"

  if (!area) return false;
  if (!config.esGradoDisponible(areaKey, gradoStr, tipo)) return false;

  const llaveArea = normalizarTexto(area.nombre);
  const llaveEco = normalizarTexto(config.AREAS["proyecto-socioemocional"].nombre);

  const tieneMalla = Boolean(window.MallasData[llaveArea]?.[gradoStr]?.[tipo]);
  const tieneEco = Boolean(window.MallasData[llaveEco]?.[gradoStr]?.[tipo]);
  if (tieneMalla && tieneEco) return true;

  const buster = Date.now();
  const esSocio = areaKey === "proyecto-socioemocional";

  const rutaBase = `data/${area.carpeta}/${area.prefijo}_${gradoStr}_${tipo}.json?v=${buster}`;
  const rutaTareas = esSocio ? null : `data/${area.carpeta}/tareas_dce/t_${area.prefijo}_${gradoStr}_${tipo}.json?v=${buster}`;
  const rutaEco = esSocio ? null : `data/${config.AREAS["proyecto-socioemocional"].carpeta}/${config.AREAS["proyecto-socioemocional"].prefijo}_${gradoStr}_${tipo}.json?v=${buster}`;

  try {
    const [resBase, resTareas, resEco] = await Promise.all([
      tieneMalla ? Promise.resolve(window.MallasData[llaveArea][gradoStr][tipo]) : fetch(rutaBase).then(r => r.ok ? r.json() : null).catch(() => null),
      rutaTareas ? fetch(rutaTareas).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null),
      rutaEco && !tieneEco ? fetch(rutaEco).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null)
    ]);

    if (!resBase) {
      console.error(`Error Crítico: No se encontró la malla académica en ${rutaBase}`);
      return false;
    }

    if (!window.MallasData[llaveArea]) window.MallasData[llaveArea] = {};
    if (!window.MallasData[llaveArea][gradoStr]) window.MallasData[llaveArea][gradoStr] = {};
    window.MallasData[llaveArea][gradoStr][tipo] = resBase;

    if (resTareas) {
      const llaveDCE = `tareas_dce_${llaveArea}`;
      if (!window.MallasData[llaveDCE]) window.MallasData[llaveDCE] = {};
      if (!window.MallasData[llaveDCE][gradoStr]) window.MallasData[llaveDCE][gradoStr] = {};
      window.MallasData[llaveDCE][gradoStr][tipo] = resTareas;
    }

    if (resEco) {
      if (!window.MallasData[llaveEco]) window.MallasData[llaveEco] = {};
      if (!window.MallasData[llaveEco][gradoStr]) window.MallasData[llaveEco][gradoStr] = {};
      window.MallasData[llaveEco][gradoStr][tipo] = resEco;
    }

    return true;
  } catch (e) {
    console.error("Fallo en el motor de carga de datos:", e);
    return false;
  }
}

/**
 * Carga cacheada de Diccionario ECO y Talleres por grado.
 */
async function asegurarDiccionarioYTalleres(grado) {
  const gradoStr = String(grado).trim();
  if (!window.MallasData.diccionario) window.MallasData.diccionario = {};
  if (!window.MallasData.talleres) window.MallasData.talleres = {};

  const tieneDic = Boolean(window.MallasData.diccionario[gradoStr]);
  const tieneTal = Boolean(window.MallasData.talleres[gradoStr]);
  if (tieneDic && tieneTal) {
    return {
      diccionario: window.MallasData.diccionario[gradoStr],
      talleres: window.MallasData.talleres[gradoStr]
    };
  }

  const buster = Date.now();
  try {
    const [resDic, resTal] = await Promise.all([
      tieneDic
        ? Promise.resolve(window.MallasData.diccionario[gradoStr])
        : fetch(`data/diccionario/${gradoStr}_diccionario.json?v=${buster}`).then(r => r.ok ? r.json() : null).catch(() => null),
      tieneTal
        ? Promise.resolve(window.MallasData.talleres[gradoStr])
        : fetch(`data/diccionario/${gradoStr}_talleres.json?v=${buster}`).then(r => r.ok ? r.json() : null).catch(() => null)
    ]);

    if (resDic) window.MallasData.diccionario[gradoStr] = resDic;
    if (resTal) window.MallasData.talleres[gradoStr] = resTal;

    return { diccionario: resDic, talleres: resTal };
  } catch (e) {
    console.error("Error cargando diccionario/talleres ECO:", e);
    return { diccionario: null, talleres: null };
  }
}
