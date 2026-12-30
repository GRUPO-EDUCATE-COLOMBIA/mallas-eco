// FILE: js/render-engine.js | VERSION: v11.0 Spacegec-Nav
window.RenderEngine = (function() {
  const containerMalla = document.getElementById('contenedor-malla');
  const resumenEcoContainer = document.getElementById('resumen-eco-periodo');
  const ecoContentDisplay = document.getElementById('eco-content-display');

  const ICONS = {
    anual: `<svg viewBox="0 0 24 24" fill="none" stroke="#F39325" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>`,
    periodo: `<svg viewBox="0 0 24 24" fill="none" stroke="#11678B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,
    estandar: `<svg viewBox="0 0 24 24" fill="none" stroke="#17334B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="13 17 18 12 13 7"></polyline><polyline points="6 17 11 12 6 7"></polyline></svg>`,
    eje: `<svg viewBox="0 0 24 24" fill="none" stroke="#54BBAB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`
  };

  window.abrirDiccionarioECO = function(grado, periodo, areaId, subTab = 'diccionario') {
    if (window.AppNavigator && typeof window.AppNavigator.irAEco === 'function') {
      window.AppNavigator.irAEco(subTab);
      return;
    }
    const config = window.APP_CONFIG;
    const url = `diccionario_eco.html?grado=${encodeURIComponent(grado)}&periodo=${encodeURIComponent(periodo)}&area=${encodeURIComponent(config.AREAS["proyecto-socioemocional"].nombre)}`;
    window.location.href = url;
  };

  function escaparHTML(valor) {
    return String(valor)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function validarDato(dato) {
    const msg = '<em style="color:#94A3B8;font-weight:400;">Información en proceso de revisión...</em>';
    if (!dato || dato === '') return msg;
    if (Array.isArray(dato)) {
      if (dato.length === 0) return msg;
      return `<ul>${dato.map(linea => `<li>${escaparHTML(linea)}</li>`).join('')}</ul>`;
    }
    return escaparHTML(dato);
  }

  function formatearConBadges(dato) {
    if (!dato || (Array.isArray(dato) && dato.length === 0)) return validarDato(dato);
    const lineas = Array.isArray(dato) ? dato : [dato];
    return lineas.map(linea => {
      const texto = String(linea || '');
      const idx = texto.indexOf(':');
      if (idx > 0 && idx < 28) {
        const codigo = texto.slice(0, idx).trim();
        const detalle = texto.slice(idx + 1).trim();
        return `<div class="badge-container"><span class="badge-id">${escaparHTML(codigo)}</span><div class="badge-text">${escaparHTML(detalle)}</div></div>`;
      }
      return `<div class="badge-container"><div class="badge-text">${escaparHTML(texto)}</div></div>`;
    }).join('');
  }

  function renderizarRutaExploracion(ruta) {
    if (!ruta || typeof ruta !== 'object') return validarDato(ruta);
    const bloques = [
      { key: 'explorar', label: '1. Explorar' },
      { key: 'visual', label: '2. Visual' },
      { key: 'produccion', label: '3. Producción' }
    ];

    const pasos = bloques.map(({ key, label }) => `
      <div class="ruta-step-card">
        <span class="ruta-step-num">${label}</span>
        <div class="bloque-contenido">${validarDato(ruta[key])}</div>
      </div>
    `).join('');

    return `<div class="ruta-grid-3">${pasos}</div>`;
  }

  function obtenerInfoSocio(grado, periodo) {
    const tipoMalla = window.APP_CONFIG.TIPO_MALLA;
    const llaveEco = normalizarTexto(window.APP_CONFIG.AREAS["proyecto-socioemocional"].nombre);
    const ecoData = window.MallasData[llaveEco]?.[String(grado)]?.[tipoMalla]?.periodos?.[String(periodo)];
    return (Array.isArray(ecoData) && ecoData.length > 0) ? ecoData[0] : null;
  }

  function renderizar(items, areaId, grado, periodo, guiasAbiertas = true) {
    if (!containerMalla) return;

    if (!items || items.length === 0) {
      containerMalla.innerHTML = `
        <div class="item-malla">
          <div class="item-malla-contenido">
            <p style="color:#64748B;text-align:center;padding:1.5rem 0;">No se encontraron registros para el componente seleccionado en este periodo.</p>
          </div>
        </div>`;
      if (resumenEcoContainer) resumenEcoContainer.innerHTML = '';
      return;
    }

    containerMalla.innerHTML = items.map(item => {
      if (areaId === "proyecto-socioemocional") {
        return plantillaSocioemocional(item, grado, periodo);
      }
      return plantillaAcademica(item, areaId, grado, periodo, guiasAbiertas);
    }).join('');

    renderizarResumenEcoPeriodo(areaId, grado, periodo);
  }

  function plantillaAcademica(item, areaId, grado, periodo, guiasAbiertas) {
    const config = window.APP_CONFIG.AREAS[areaId];
    const tipoMalla = window.APP_CONFIG.TIPO_MALLA;
    const llaveNormal = normalizarTexto(config.nombre);
    const llaveDCE = `tareas_dce_${llaveNormal}`;
    const dceData = window.MallasData[llaveDCE]?.[String(grado)]?.[tipoMalla];
    const dcePer = dceData?.periodos?.find(p => String(p.periodo_id) === String(periodo));
    const rawDCE = dcePer?.guias_por_componente?.find(c => normalizarTexto(c.componente) === normalizarTexto(item.componente || item.competencia));
    const infoDCE = rawDCE?.guia_didactica;
    const nombreComp = item.componente || item.competencia || 'General';
    const openAttr = guiasAbiertas ? 'open' : '';

    return `
      <article class="item-malla">
        <div class="franja-titulo-principal" style="background-color: ${config.color};">
          <h3>${escaparHTML(nombreComp)}</h3>
          <span class="franja-tag">Componente</span>
        </div>

        <div class="item-malla-contenido">
          <div class="grid-referentes-top">
            <div class="bloque-info bloque-estandar">
              <div class="bloque-titulo">Estándar Curricular</div>
              <div class="bloque-contenido">${validarDato(item.estandar)}</div>
            </div>
            <div class="bloque-info">
              <div class="bloque-titulo">Saberes y Contenidos</div>
              <div class="bloque-contenido">${validarDato(item.saberes)}</div>
            </div>
          </div>

          <div class="grid-dba-evidencias">
            <div class="bloque-info">
              <div class="bloque-titulo">Derechos Básicos de Aprendizaje (DBA)</div>
              <div class="bloque-contenido">${formatearConBadges(item.dba)}</div>
            </div>
            <div class="bloque-info">
              <div class="bloque-titulo">Evidencias de Aprendizaje</div>
              <div class="bloque-contenido">${formatearConBadges(item.evidencias)}</div>
            </div>
          </div>

          <details class="ficha-dce-details" ${openAttr}>
            <summary class="ficha-dce-summary">
              <span>💡 Guía Didáctica (DCE): ${escaparHTML(infoDCE?.la_estrategia || 'En proceso de revisión')}</span>
              <span class="chevron-dce">▼</span>
            </summary>
            <div class="ficha-dce-body">
              <div class="dce-reto-box">
                <span class="dce-subtitulo">Reto Sugerido</span>
                <div class="bloque-contenido">${validarDato(infoDCE?.un_reto_sugerido)}</div>
              </div>

              <div>
                <span class="dce-subtitulo">Ruta de Exploración</span>
                ${renderizarRutaExploracion(infoDCE?.ruta_de_exploracion)}
              </div>

              <div class="dce-cierre-grid">
                <div class="dce-mini-card">
                  <span class="dce-subtitulo">Para Pensar</span>
                  <div class="bloque-contenido">${validarDato(infoDCE?.para_pensar)}</div>
                </div>
                <div class="dce-mini-card">
                  <span class="dce-subtitulo">Pistas del Éxito</span>
                  <div class="bloque-contenido">${validarDato(infoDCE?.pistas_del_exito)}</div>
                </div>
                <div class="dce-mini-card">
                  <span class="dce-subtitulo">Un Refuerzo</span>
                  <div class="bloque-contenido">${validarDato(infoDCE?.un_refuerzo)}</div>
                </div>
              </div>
            </div>
          </details>
        </div>
      </article>
    `;
  }

  function construirBloquesSocioemocionalHTML(item) {
    if (!item) {
      return `<div class="bloque-info"><div class="bloque-contenido">${validarDato(null)}</div></div>`;
    }

    return `
      <div class="grid-referentes-top">
        <div class="bloque-info bloque-estandar">
          <div class="bloque-titulo">Estándar de Formación</div>
          <div class="bloque-contenido">${validarDato(item.estandar)}</div>
        </div>
        <div class="bloque-info">
          <div class="bloque-titulo">Competencia y Eje Central</div>
          <div class="bloque-contenido">
            <p style="margin-bottom:0.45rem;"><strong>Competencia del periodo:</strong> ${validarDato(item.competencia)}</p>
            <p style="margin-bottom:0.45rem;"><strong>Competencia anual:</strong> ${validarDato(item.competencia_anual)}</p>
            <p style="margin-bottom:0.45rem;"><strong>Eje central:</strong> ${validarDato(item.eje_central)}</p>
            ${item.orientacion_bateria ? `<p><strong>Orientación batería:</strong> ${escaparHTML(item.orientacion_bateria)}</p>` : ''}
          </div>
        </div>
      </div>

      <div class="grid-dba-evidencias">
        <div class="bloque-info">
          <div class="bloque-titulo">Habilidades a Fortalecer</div>
          <div class="bloque-contenido">${validarDato(item.Habilidades)}</div>
        </div>
        <div class="bloque-info">
          <div class="bloque-titulo">Evidencias de Desempeño ECO</div>
          <div class="bloque-contenido">${validarDato(item.evidencias_de_desempeno)}</div>
        </div>
      </div>
    `;
  }

  function plantillaSocioemocional(item, grado, periodo) {
    return `
      <article class="item-malla">
        <div class="franja-titulo-principal" style="background-color: var(--eco-purple);">
          <h3>${escaparHTML(item.competencia || 'Competencia Socioemocional')}</h3>
          <span class="franja-tag">Cátedra ECO</span>
        </div>

        <div class="item-malla-contenido">
          ${construirBloquesSocioemocionalHTML(item)}

          <div class="eco-period-shortcuts">
            <button type="button" class="btn-eco-shortcut primary" onclick="abrirDiccionarioECO('${grado}', ${periodo}, 'proyecto-socioemocional', 'diccionario')">📖 Abrir Diccionario ECO</button>
            <button type="button" class="btn-eco-shortcut" onclick="abrirDiccionarioECO('${grado}', ${periodo}, 'proyecto-socioemocional', 'taller-1')">🛠️ Taller 1</button>
            <button type="button" class="btn-eco-shortcut" onclick="abrirDiccionarioECO('${grado}', ${periodo}, 'proyecto-socioemocional', 'taller-2')">🛠️ Taller 2</button>
            <button type="button" class="btn-eco-shortcut" onclick="abrirDiccionarioECO('${grado}', ${periodo}, 'proyecto-socioemocional', 'taller-3')">🛠️ Taller 3</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderizarResumenEcoPeriodo(areaId, grado, periodo) {
    if (!resumenEcoContainer) return;
    if (areaId === "proyecto-socioemocional") {
      resumenEcoContainer.innerHTML = '';
      return;
    }

    const infoECO = obtenerInfoSocio(grado, periodo);
    resumenEcoContainer.innerHTML = `
      <section class="eco-period-card" aria-label="Responsabilidad Socioemocional ECO del periodo">
        <div class="eco-period-head">
          <h3>🧠 Cátedra Socioemocional ECO · Periodo ${periodo}°</h3>
          <div class="eco-period-shortcuts">
            <button type="button" class="btn-eco-shortcut primary" onclick="abrirDiccionarioECO('${grado}', ${periodo}, '${areaId}', 'diccionario')">📖 Diccionario ECO</button>
            <button type="button" class="btn-eco-shortcut" onclick="abrirDiccionarioECO('${grado}', ${periodo}, '${areaId}', 'taller-1')">Taller 1</button>
            <button type="button" class="btn-eco-shortcut" onclick="abrirDiccionarioECO('${grado}', ${periodo}, '${areaId}', 'taller-2')">Taller 2</button>
            <button type="button" class="btn-eco-shortcut" onclick="abrirDiccionarioECO('${grado}', ${periodo}, '${areaId}', 'taller-3')">Taller 3</button>
          </div>
        </div>
        <div class="eco-period-body">
          ${construirBloquesSocioemocionalHTML(infoECO)}
        </div>
      </section>
    `;
  }

  function renderizarVistaEco(grado, periodo, subTab = 'diccionario', dicData = null, talData = null) {
    if (!ecoContentDisplay) return;
    const infoSocio = obtenerInfoSocio(grado, periodo);
    const periodoNum = parseInt(periodo, 10);

    if (subTab === 'diccionario') {
      const conceptos = dicData?.[`periodo_${periodoNum}`] || [];
      let html = `
        <div class="dic-summary-header">
          <div class="summary-row">${ICONS.anual}<div><div class="summary-label">Competencia Anual</div><div class="summary-value">${validarDato(infoSocio?.competencia_anual)}</div></div></div>
          <div class="summary-row">${ICONS.periodo}<div><div class="summary-label">Competencia del Periodo</div><div class="summary-value">${validarDato(infoSocio?.competencia)}</div></div></div>
          <div class="summary-row">${ICONS.estandar}<div><div class="summary-label">Estándar del Periodo</div><div class="summary-value destacado">${validarDato(infoSocio?.estandar)}</div></div></div>
          <div class="summary-row">${ICONS.eje}<div><div class="summary-label">Eje Central</div><div class="summary-value">${validarDato(infoSocio?.eje_central)}</div></div></div>
        </div>
      `;

      if (conceptos.length === 0) {
        html += `<div class="taller-section-block"><p>No hay conceptos registrados en el diccionario para este periodo.</p></div>`;
      } else {
        const paleta = ['#F39325', '#11678B', '#54BBAB', '#9B7BB6', '#D94D15'];
        html += `<div class="dic-grid-container">`;
        conceptos.forEach((c, i) => {
          const color = paleta[i % paleta.length];
          html += `
            <article class="dic-concepto-card" style="--concepto-color: ${color}">
              <h3>${escaparHTML(c.concepto)}</h3>
              <div class="dic-field"><strong>Definición Pedagógica</strong><p>${validarDato(c.definicion_pedagogica)}</p></div>
              <div class="dic-field"><strong>Definición para el Estudiante</strong><p>${validarDato(c.definicion_estudiante)}</p></div>
              <div class="dic-field"><strong>Habilidad Técnica (en Malla)</strong><p>${validarDato(c.habilidad_malla)}</p></div>
              <div class="dic-field"><strong>Ejemplo de Aplicación en Aula</strong><p>${validarDato(c.ejemplo_aula)}</p></div>
              <div class="dic-field"><strong>¿Qué Observar? (Evidencia de Logro)</strong><p>${validarDato(c.evidencia_logro)}</p></div>
              ${c.tip_psicologico ? `<div class="dic-field dic-tip-box"><strong>Tip Psicológico / Orientación</strong><p>${validarDato(c.tip_psicologico)}</p></div>` : ''}
            </article>
          `;
        });
        html += `</div>`;
      }
      ecoContentDisplay.innerHTML = html;
      return;
    }

    const idx = parseInt(subTab.split('-')[1], 10);
    const pObj = talData?.periodos?.find(per => Number(per.numero_periodo) === periodoNum);
    const t = pObj?.talleres?.[idx - 1];

    if (!t) {
      ecoContentDisplay.innerHTML = `<div class="taller-section-block"><strong>Taller ${idx}</strong><p>Este taller no está disponible para el periodo seleccionado.</p></div>`;
      return;
    }

    const conceptosRel = Array.isArray(t.conceptos_relacionados) ? t.conceptos_relacionados : [];
    ecoContentDisplay.innerHTML = `
      <div class="taller-card">
        <h2>Taller ${idx}: ${escaparHTML(t.nombre_taller)}</h2>

        <div class="taller-section-block">
          <strong>Conceptos Vinculados</strong>
          <div class="concept-pills-wrap">
            ${conceptosRel.map(c => `<span class="concept-pill">${escaparHTML(c)}</span>`).join('')}
          </div>
        </div>

        <div class="taller-section-block">
          <strong>🎯 Propósito de la Experiencia</strong>
          <p>${validarDato(t.proposito_experiencia)}</p>
        </div>

        <div class="taller-grid-split">
          <div class="taller-section-block">
            <strong>⚡ Momento de Inicio / Conexión</strong>
            <p>${validarDato(t.momento_inicio_conexion)}</p>
          </div>
          <div class="taller-section-block">
            <strong>✨ Momento de Desarrollo / Vivencia</strong>
            <p>${validarDato(t.momento_desarrollo_vivencia)}</p>
          </div>
        </div>

        <div class="taller-grid-split">
          <div class="taller-section-block">
            <strong>✅ Momento de Cierre / Integración</strong>
            <p>${validarDato(t.momento_cierre_integracion)}</p>
          </div>
          ${t.revision_proposito ? `
            <div class="taller-section-block">
              <strong>🔍 Revisión del Propósito</strong>
              <p>${validarDato(t.revision_proposito)}</p>
            </div>
          ` : ''}
        </div>

        <div class="taller-section-block logistica-box">
          <strong>⏱️ Logística y Recursos</strong>
          <p><strong>Tiempo estimado:</strong> ${escaparHTML(t.tiempo_application || t.tiempo_aplicacion || 'No definido')}</p>
          <p style="margin-top:6px;"><strong>Recursos ECO:</strong> ${validarDato(t.recursos_eco)}</p>
        </div>
      </div>
    `;
  }

  return {
    renderizar,
    renderizarVistaEco,
    setCargando: (estado) => {
      const loader = document.getElementById('loading-overlay');
      if (loader) loader.classList.toggle('mostrar-flex', Boolean(estado));
    }
  };
})();
