// FILE: js/print-engine.js | VERSION: v11.0 Spacegec-Nav
document.addEventListener('DOMContentLoaded', () => {
  const btnImprimir = document.getElementById('btn-imprimir');

  if (btnImprimir) {
    btnImprimir.addEventListener('click', () => {
      const estado = window.AppNavigator?.obtenerEstado?.();
      if (!estado || !estado.area || estado.grado === '') return;

      const areaCfg = window.APP_CONFIG.AREAS[estado.area];
      const areaNom = areaCfg?.nombre || 'No especificada';
      const gradoNom = window.APP_CONFIG.getNombreGrado(estado.grado);
      const fechaTxt = document.getElementById('print-fecha-txt');
      const ahora = new Date();
      const fechaFormateada = `${ahora.toLocaleDateString()} ${ahora.toLocaleTimeString()}`;

      const tituloVista = estado.vista === 'progresion'
        ? 'REPORTE DE PROGRESIÓN DE ESTÁNDARES'
        : (estado.vista === 'eco' ? 'DICCIONARIO Y TALLERES ECO' : 'FICHA CURRICULAR Y GUÍA DIDÁCTICA');

      if (fechaTxt) {
        fechaTxt.innerHTML = `
          <strong>${tituloVista}</strong><br>
          <strong>ÁREA:</strong> ${areaNom} | <strong>GRADO:</strong> ${gradoNom} | <strong>PERIODO:</strong> ${estado.periodo}° (${estado.modalidad}P)<br>
          <strong>FECHA DE CONSULTA:</strong> ${fechaFormateada}
        `;
      }

      if (estado.vista === 'malla') {
        document.querySelectorAll('.ficha-dce-details').forEach(d => { d.open = true; });
      }

      setTimeout(() => {
        window.print();
      }, 250);
    });
  }
});
