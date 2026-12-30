// FILE: js/ui-filtros.js | VERSION: v11.0 Spacegec-Nav
document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'MALLAS_SPACEGEC_STATE_V1';

  const estado = {
    modalidad: '4',
    area: '',
    grado: '',
    periodo: '1',
    componente: 'todos',
    vista: 'malla',
    ecoSubTab: 'diccionario',
    guiasAbiertas: true
  };

  const els = {
    areaPills: document.getElementById('area-pills'),
    gradoPills: document.getElementById('grado-pills'),
    periodoPills: document.getElementById('periodo-pills'),
    welcomePanel: document.getElementById('estado-inicial'),
    welcomeGrid: document.getElementById('welcome-areas-grid'),
    resultados: document.getElementById('resultados-principal'),
    contextoActivo: document.getElementById('contexto-activo'),
    compPills: document.getElementById('componente-pills'),
    btnToggleGuias: document.getElementById('btn-toggle-guias'),
    btnImprimir: document.getElementById('btn-imprimir'),
    btnTop: document.getElementById('btn-top'),
    modal: document.getElementById('modal-notificacion'),
    modalMsg: document.getElementById('modal-mensaje'),
    btnCerrarModal: document.getElementById('btn-cerrar-modal'),
    viewTabs: document.querySelectorAll('.view-tab'),
    views: {
      malla: document.getElementById('vista-malla'),
      eco: document.getElementById('vista-eco'),
      progresion: document.getElementById('vista-progresion')
    },
    ecoSubtabs: document.querySelectorAll('.eco-subtab'),
    segPeriodos: document.querySelectorAll('.seg-btn'),
    btnVolverMallaEco: document.getElementById('btn-volver-malla-eco'),
    btnVolverMallaProg: document.getElementById('btn-volver-malla-prog'),
    btnVersionInfo: document.getElementById('btn-version-info'),
    versionBadgeText: document.getElementById('version-badge-text'),
    modalActualizacion: document.getElementById('modal-actualizacion'),
    modalActTitulo: document.getElementById('modal-act-titulo'),
    modalActFecha: document.getElementById('modal-act-fecha'),
    modalActContenido: document.getElementById('modal-act-contenido'),
    btnCerrarActualizacion: document.getElementById('btn-cerrar-actualizacion')
  };

  function guardarEstado() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    } catch (_) {}
  }

  function cargarEstadoGuardado() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (['3', '4'].includes(String(parsed.modalidad))) estado.modalidad = String(parsed.modalidad);
        if (parsed.area && window.APP_CONFIG.AREAS[parsed.area]) estado.area = parsed.area;
        if (parsed.grado !== undefined) estado.grado = String(parsed.grado);
        if (parsed.periodo) estado.periodo = String(parsed.periodo);
        if (parsed.componente) estado.componente = String(parsed.componente);
        if (['malla', 'eco', 'progresion'].includes(parsed.vista)) estado.vista = parsed.vista;
        if (parsed.ecoSubTab) estado.ecoSubTab = parsed.ecoSubTab;
      }
    } catch (_) {}
  }

  function mostrarError(mensaje) {
    if (window.SecurityGuard) {
      window.SecurityGuard.notificarProteccion(mensaje);
    } else if (els.modal && els.modalMsg) {
      els.modalMsg.textContent = mensaje;
      els.modal.classList.add('mostrar-flex');
    }
    window.RenderEngine.setCargando(false);
  }

  if (els.btnCerrarModal && els.modal) {
    els.btnCerrarModal.onclick = () => els.modal.classList.remove('mostrar-flex');
  }

  function inicializarVersionYActualizacion() {
    const ver = (typeof window.MALLA_VERSION === 'string' && window.MALLA_VERSION.trim()) ? window.MALLA_VERSION.trim() : '2027.01';
    const fecha = (typeof window.MALLA_FECHA_ACTUALIZACION === 'string' && window.MALLA_FECHA_ACTUALIZACION.trim()) ? window.MALLA_FECHA_ACTUALIZACION.trim() : 'Dic-30-2026';
    const detalle = (typeof window.MALLA_ACTUALIZACION === 'string' && window.MALLA_ACTUALIZACION.trim()) ? window.MALLA_ACTUALIZACION.trim() : 'Sin descripción registrada.';

    if (els.versionBadgeText) els.versionBadgeText.textContent = `Versión ${ver} · ${fecha}`;
    if (els.modalActTitulo) els.modalActTitulo.textContent = `Actualización: ${ver}`;
    if (els.modalActFecha) els.modalActFecha.textContent = fecha;
    if (els.modalActContenido) els.modalActContenido.textContent = detalle;

    if (els.btnVersionInfo && els.modalActualizacion) {
      els.btnVersionInfo.addEventListener('click', () => {
        els.modalActualizacion.classList.add('mostrar-flex');
      });
    }

    if (els.btnCerrarActualizacion && els.modalActualizacion) {
      els.btnCerrarActualizacion.addEventListener('click', () => {
        els.modalActualizacion.classList.remove('mostrar-flex');
      });
    }

    if (els.modalActualizacion) {
      els.modalActualizacion.addEventListener('click', (e) => {
        if (e.target === els.modalActualizacion) {
          els.modalActualizacion.classList.remove('mostrar-flex');
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.modalActualizacion?.classList.contains('mostrar-flex')) {
        els.modalActualizacion.classList.remove('mostrar-flex');
      }
    });
  }

  function sincronizarModalidadConfig() {
    window.APP_CONFIG.TIPO_MALLA = window.APP_CONFIG.MODALIDADES_TIEMPO[estado.modalidad];
    const maxP = estado.modalidad === '3' ? 3 : 4;
    if (Number(estado.periodo) > maxP) estado.periodo = String(maxP);
    els.segPeriodos.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.periodos === estado.modalidad);
    });
  }

  function dibujarControlesNavegacion() {
    const config = window.APP_CONFIG;

    // 1. Áreas en 2 filas con option buttons (radio) del color del área
    if (els.areaPills) {
      const areaEntries = Object.entries(config.AREAS);
      const cols = Math.max(2, Math.ceil(areaEntries.length / 2));
      els.areaPills.style.setProperty('--area-cols', String(cols));
      els.areaPills.innerHTML = areaEntries.map(([key, area]) => {
        const checked = estado.area === key;
        return `
          <label class="area-option ${checked ? 'active' : ''}" style="--area-color:${area.color}; --area-soft:${area.colorSuave};" title="${area.nombre}">
            <input type="radio" class="area-radio-input" name="area-selector" value="${key}" ${checked ? 'checked' : ''}>
            <span class="area-radio-control" aria-hidden="true"></span>
            <span class="area-option-label">${area.nombreCorto}</span>
          </label>
        `;
      }).join('');
    }

    // 2. Welcome cards
    if (els.welcomeGrid) {
      els.welcomeGrid.innerHTML = Object.entries(config.AREAS).map(([key, area]) => `
        <button type="button" class="welcome-area-card" data-welcome-area="${key}" style="--area-color:${area.color};">
          <div class="welcome-card-top">
            <span class="welcome-card-title">${area.nombreCorto}</span>
            <span class="welcome-card-range">${area.rangoTexto}</span>
          </div>
          <p class="welcome-card-desc">${area.descripcion}</p>
        </button>
      `).join('');
    }

    // 3. Grado chips
    if (els.gradoPills) {
      els.gradoPills.innerHTML = config.GRADOS.map(g => {
        const disponible = !estado.area || config.esGradoDisponible(estado.area, g, config.TIPO_MALLA);
        const active = estado.grado === g && disponible ? 'active' : '';
        const titulo = disponible
          ? `Consultar ${config.getNombreGrado(g)}`
          : `No disponible en ${config.AREAS[estado.area]?.nombreCorto || 'esta área'} (${estado.modalidad}P)`;
        return `
          <button type="button" class="grado-chip ${active}" data-grado="${g}" ${disponible ? '' : 'disabled'} title="${titulo}" role="tab" aria-selected="${Boolean(active)}">
            ${config.getNombreGrado(g, true)}
          </button>
        `;
      }).join('');
    }

    // 4. Periodo buttons
    if (els.periodoPills) {
      const maxP = estado.modalidad === '3' ? 3 : 4;
      let html = '';
      for (let i = 1; i <= maxP; i++) {
        const pStr = String(i);
        const active = estado.periodo === pStr ? 'active' : '';
        html += `<button type="button" class="periodo-btn ${active}" data-periodo="${pStr}" role="tab" aria-selected="${estado.periodo === pStr}">P${i}</button>`;
      }
      els.periodoPills.innerHTML = html;
    }
  }

  function actualizarContextoBar() {
    if (!els.contextoActivo || !estado.area || estado.grado === '') return;
    const area = window.APP_CONFIG.AREAS[estado.area];
    const gradoTxt = window.APP_CONFIG.getNombreGrado(estado.grado);
    els.contextoActivo.innerHTML = `
      <span class="ctx-badge-area" style="background:${area.color};">${area.nombreCorto}</span>
      <span class="ctx-chip">Grado ${gradoTxt}</span>
      <span class="ctx-chip">${estado.periodo}° Periodo · ${estado.modalidad}P</span>
    `;
  }

  function actualizarPillsComponentes(items) {
    if (!els.compPills) return;
    if (estado.area === 'proyecto-socioemocional') {
      els.compPills.innerHTML = `<span class="comp-pill active">Competencias del Periodo (${items.length})</span>`;
      return;
    }

    const unicos = [...new Set(items.map(it => it.componente || it.competencia).filter(Boolean))];
    if (!unicos.includes(estado.componente)) {
      estado.componente = 'todos';
    }

    let html = `<button type="button" class="comp-pill ${estado.componente === 'todos' ? 'active' : ''}" data-comp="todos">Todos (${items.length})</button>`;
    unicos.forEach(comp => {
      const active = estado.componente === comp ? 'active' : '';
      html += `<button type="button" class="comp-pill ${active}" data-comp="${comp.replace(/"/g, '&quot;')}">${comp}</button>`;
    });
    els.compPills.innerHTML = html;
  }

  function cambiarVista(nuevaVista) {
    estado.vista = nuevaVista;
    els.viewTabs.forEach(tab => {
      const isActive = tab.dataset.view === nuevaVista;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });
    Object.entries(els.views).forEach(([k, el]) => {
      if (el) el.classList.toggle('active', k === nuevaVista);
    });
    guardarEstado();
  }

  function actualizarSubtabsEco(subTab) {
    estado.ecoSubTab = subTab;
    els.ecoSubtabs.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.ecoTab === subTab);
    });
    guardarEstado();
  }

  async function renderizarConsultaActual() {
    const config = window.APP_CONFIG;

    if (!estado.area || estado.grado === '') {
      if (els.welcomePanel) els.welcomePanel.style.display = 'block';
      if (els.resultados) els.resultados.classList.remove('mostrar-block');
      if (els.btnImprimir) els.btnImprimir.disabled = true;
      return;
    }

    if (!config.esGradoDisponible(estado.area, estado.grado, config.TIPO_MALLA)) {
      estado.grado = config.primerGradoDisponible(estado.area, config.TIPO_MALLA);
      dibujarControlesNavegacion();
    }

    if (els.welcomePanel) els.welcomePanel.style.display = 'none';
    if (els.resultados) els.resultados.classList.add('mostrar-block');
    if (els.btnImprimir) els.btnImprimir.disabled = false;

    window.RenderEngine.setCargando(true);
    const ok = await asegurarDatosGrado(estado.area, estado.grado);
    if (!ok) {
      mostrarError("No fue posible cargar la información curricular para esta selección.");
      return;
    }

    actualizarContextoBar();

    const areaCfg = config.AREAS[estado.area];
    const malla = window.MallasData[normalizarTexto(areaCfg.nombre)]?.[estado.grado]?.[config.TIPO_MALLA];
    const items = malla?.periodos?.[estado.periodo] || [];

    actualizarPillsComponentes(items);

    const filtrados = (estado.componente === 'todos' || estado.area === 'proyecto-socioemocional')
      ? items
      : items.filter(it => (it.componente || it.competencia) === estado.componente);

    window.RenderEngine.renderizar(filtrados, estado.area, estado.grado, estado.periodo, estado.guiasAbiertas);

    if (estado.vista === 'eco') {
      const { diccionario, talleres } = await asegurarDiccionarioYTalleres(estado.grado);
      window.RenderEngine.renderizarVistaEco(estado.grado, estado.periodo, estado.ecoSubTab, diccionario, talleres);
    } else if (estado.vista === 'progresion') {
      await window.ProgresionMotor.abrir(areaCfg.nombre, estado.grado, estado.componente);
    }

    cambiarVista(estado.vista);
    actualizarSubtabsEco(estado.ecoSubTab);
    guardarEstado();
    window.RenderEngine.setCargando(false);
  }

  async function seleccionarArea(areaKey) {
    if (!window.APP_CONFIG.AREAS[areaKey]) return;
    estado.area = areaKey;
    estado.componente = 'todos';

    if (estado.grado === '' || !window.APP_CONFIG.esGradoDisponible(areaKey, estado.grado, window.APP_CONFIG.TIPO_MALLA)) {
      estado.grado = window.APP_CONFIG.primerGradoDisponible(areaKey, window.APP_CONFIG.TIPO_MALLA);
    }

    dibujarControlesNavegacion();
    await renderizarConsultaActual();
  }

  async function seleccionarGrado(gradoStr) {
    if (!estado.area) {
      estado.area = 'matematicas';
    }
    if (!window.APP_CONFIG.esGradoDisponible(estado.area, gradoStr, window.APP_CONFIG.TIPO_MALLA)) return;
    estado.grado = String(gradoStr);
    estado.componente = 'todos';
    dibujarControlesNavegacion();
    await renderizarConsultaActual();
  }

  async function seleccionarPeriodo(pStr) {
    estado.periodo = String(pStr);
    dibujarControlesNavegacion();
    if (estado.area && estado.grado !== '') {
      await renderizarConsultaActual();
    } else {
      guardarEstado();
    }
  }

  // --- EVENTOS DE NAVEGACIÓN ---
  els.segPeriodos.forEach(btn => {
    btn.addEventListener('click', async () => {
      const mod = btn.dataset.periodos;
      if (mod === estado.modalidad) return;
      estado.modalidad = mod;
      sincronizarModalidadConfig();
      dibujarControlesNavegacion();
      if (estado.area && estado.grado !== '') {
        await renderizarConsultaActual();
      } else {
        guardarEstado();
      }
    });
  });

  if (els.areaPills) {
    els.areaPills.addEventListener('change', (e) => {
      const radio = e.target.closest('input[name="area-selector"]');
      if (radio) seleccionarArea(radio.value);
    });
  }

  if (els.welcomeGrid) {
    els.welcomeGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.welcome-area-card');
      if (card) seleccionarArea(card.dataset.welcomeArea);
    });
  }

  if (els.gradoPills) {
    els.gradoPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.grado-chip');
      if (btn && !btn.disabled) seleccionarGrado(btn.dataset.grado);
    });
  }

  if (els.periodoPills) {
    els.periodoPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.periodo-btn');
      if (btn && !btn.disabled) seleccionarPeriodo(btn.dataset.periodo);
    });
  }

  if (els.compPills) {
    els.compPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.comp-pill');
      if (!btn || !btn.dataset.comp) return;
      estado.componente = btn.dataset.comp;
      renderizarConsultaActual();
    });
  }

  if (els.btnToggleGuias) {
    els.btnToggleGuias.addEventListener('click', () => {
      estado.guiasAbiertas = !estado.guiasAbiertas;
      els.btnToggleGuias.textContent = estado.guiasAbiertas ? 'Contraer guías' : 'Expandir guías';
      document.querySelectorAll('.ficha-dce-details').forEach(d => {
        d.open = estado.guiasAbiertas;
      });
    });
  }

  els.viewTabs.forEach(tab => {
    tab.addEventListener('click', async () => {
      const targetView = tab.dataset.view;
      if (!targetView || targetView === estado.vista) return;
      estado.vista = targetView;
      await renderizarConsultaActual();
    });
  });

  els.ecoSubtabs.forEach(btn => {
    btn.addEventListener('click', async () => {
      const sub = btn.dataset.ecoTab;
      if (!sub || sub === estado.ecoSubTab) return;
      actualizarSubtabsEco(sub);
      window.RenderEngine.setCargando(true);
      const { diccionario, talleres } = await asegurarDiccionarioYTalleres(estado.grado);
      window.RenderEngine.renderizarVistaEco(estado.grado, estado.periodo, sub, diccionario, talleres);
      window.RenderEngine.setCargando(false);
    });
  });

  if (els.btnVolverMallaEco) {
    els.btnVolverMallaEco.addEventListener('click', () => {
      cambiarVista('malla');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (els.btnVolverMallaProg) {
    els.btnVolverMallaProg.addEventListener('click', () => {
      cambiarVista('malla');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  window.addEventListener('scroll', () => {
    if (els.btnTop) els.btnTop.style.display = window.scrollY > 360 ? 'block' : 'none';
  });
  if (els.btnTop) {
    els.btnTop.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  window.AppNavigator = {
    irAEco: async (subTab = 'diccionario') => {
      estado.vista = 'eco';
      estado.ecoSubTab = subTab;
      await renderizarConsultaActual();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    irAMalla: () => {
      cambiarVista('malla');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    obtenerEstado: () => ({ ...estado })
  };

  // Inicialización
  inicializarVersionYActualizacion();
  cargarEstadoGuardado();
  sincronizarModalidadConfig();
  dibujarControlesNavegacion();
  if (estado.area && estado.grado !== '') {
    renderizarConsultaActual();
  } else {
    cambiarVista('malla');
  }
});
