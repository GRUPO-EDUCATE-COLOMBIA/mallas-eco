// FILE: js/render-progresion.js | VERSION: v11.0 Spacegec-Nav
window.ProgresionMotor = (function() {
  let est = { areaId: '', areaNombre: '', gradoCentral: 0, componente: 'todos', tipo: '4_periodos' };

  const txt = document.getElementById('prog-area-txt');
  const badgeComp = document.getElementById('prog-comp-badge');
  const lblActual = document.getElementById('prog-grado-actual-lbl');
  const cPr = document.getElementById('cont-grado-prev');
  const cAc = document.getElementById('cont-grado-actual');
  const cNx = document.getElementById('cont-grado-next');

  function gradosDisponiblesParaArea() {
    return window.APP_CONFIG.GRADOS.filter(g => window.APP_CONFIG.esGradoDisponible(est.areaId, g, est.tipo));
  }

  function escaparHTML(valor) {
    return String(valor)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  async function abrir(nom, gr, comp) {
    const config = window.APP_CONFIG.AREAS;
    est.areaId = Object.keys(config).find(k => config[k].nombre === nom) || '';
    est.areaNombre = nom;
    est.gradoCentral = String(gr);
    est.componente = comp || 'todos';
    est.tipo = window.APP_CONFIG.TIPO_MALLA;

    const lista = gradosDisponiblesParaArea();
    const idx = lista.indexOf(est.gradoCentral);
    const gradosACargar = [
      est.gradoCentral,
      idx > 0 ? lista[idx - 1] : null,
      idx >= 0 && idx < lista.length - 1 ? lista[idx + 1] : null,
      lista.includes("1") && Number(est.gradoCentral) <= 0 ? "1" : null
    ].filter(Boolean);

    await Promise.all(gradosACargar.map(g => asegurarDatosGrado(est.areaId, g)));
    renderizar();
  }

  function renderizar() {
    const lista = gradosDisponiblesParaArea();
    const idx = lista.indexOf(String(est.gradoCentral));
    const grPrev = idx > 0 ? lista[idx - 1] : null;
    const grAct = idx >= 0 ? lista[idx] : String(est.gradoCentral);
    const grNext = (idx >= 0 && idx < lista.length - 1) ? lista[idx + 1] : null;

    const tituloComp = est.componente === "todos" ? "Todos los Componentes" : est.componente;
    if (txt) txt.textContent = `${est.areaNombre.toUpperCase()}`;
    if (badgeComp) badgeComp.textContent = tituloComp;
    if (lblActual) lblActual.textContent = window.APP_CONFIG.getNombreGrado(grAct);

    dibujar(cPr, grPrev);
    dibujar(cAc, grAct);
    dibujar(cNx, grNext);

    const btnP = document.getElementById('prog-prev');
    const btnN = document.getElementById('prog-next');
    if (btnP) btnP.disabled = !grPrev;
    if (btnN) btnN.disabled = !grNext;
  }

  function dibujar(cont, grStr) {
    if (!cont) return;
    const h = cont.previousElementSibling;
    cont.innerHTML = '';

    if (grStr === null || grStr === undefined) {
      if (h) h.textContent = "Sin grado adicional";
      cont.innerHTML = '<p style="text-align:center;color:#94A3B8;padding:1.5rem 0;">Fin de la secuencia curricular.</p>';
      return;
    }

    if (h) h.textContent = window.APP_CONFIG.getNombreGrado(grStr);

    const esPreescolar = (grStr === "0" || grStr === "-1");
    const datos = obtenerDatosCruce(grStr, esPreescolar);

    if (datos.length === 0) {
      cont.innerHTML = '<p style="text-align:center;padding:1.5rem 0;color:#64748B;">Sin registros para esta selección.</p>';
      return;
    }

    datos.forEach(texto => {
      const d = document.createElement('div');
      d.className = 'prog-estandar-item';
      const idxSep = texto.indexOf(':');
      if (idxSep > 0 && idxSep < 30) {
        d.innerHTML = `<span class="badge-id">${escaparHTML(texto.slice(0, idxSep).trim())}</span><div style="margin-top:6px;">${escaparHTML(texto.slice(idxSep + 1).trim())}</div>`;
      } else {
        d.textContent = texto;
      }
      cont.appendChild(d);
    });
  }

  function obtenerDatosCruce(grStr, esPre) {
    const llaveArea = normalizarTexto(est.areaNombre);
    const malla = window.MallasData[llaveArea]?.[grStr]?.[est.tipo];
    if (!malla || !malla.periodos) return [];

    const resultados = [];
    const nomCompBuscado = normalizarTexto(est.componente);
    const gradoNum = Number(est.gradoCentral);

    Object.values(malla.periodos).forEach(listaItems => {
      if (!Array.isArray(listaItems)) return;
      listaItems.forEach(item => {
        const nomItem = normalizarTexto(item.componente || item.competencia);
        const esMismoComp = (nomCompBuscado === "todos" || nomItem === nomCompBuscado);

        if (esMismoComp || (gradoNum <= 0 && grStr === "1")) {
          const contenido = esPre ? (item.dba || item.estandar) : item.estandar;
          if (contenido) {
            if (Array.isArray(contenido)) resultados.push(...contenido);
            else resultados.push(contenido);
          }
        }
      });
    });

    return [...new Set(resultados)].filter(t => t && String(t).trim() !== "");
  }

  async function moverPaso(delta) {
    const lista = gradosDisponiblesParaArea();
    const idx = lista.indexOf(String(est.gradoCentral));
    const nuevoIdx = idx + delta;
    if (nuevoIdx < 0 || nuevoIdx >= lista.length) return;

    const nuevoGrado = lista[nuevoIdx];
    window.RenderEngine.setCargando(true);
    await abrir(est.areaNombre, nuevoGrado, est.componente);
    window.RenderEngine.setCargando(false);
  }

  const bPrev = document.getElementById('prog-prev');
  if (bPrev) bPrev.onclick = () => moverPaso(-1);

  const bNext = document.getElementById('prog-next');
  if (bNext) bNext.onclick = () => moverPaso(1);

  return {
    abrir,
    getEstado: () => ({ ...est })
  };
})();
