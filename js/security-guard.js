// FILE: js/security-guard.js | VERSION: v11.0
/**
 * PROTECCIÓN DE CONTENIDO EN PANTALLA
 * Bloquea copia, corte, pegado, selección, arrastre, menú contextual y atajos de teclado.
 */
(function initSecurityGuard() {
  let toastTimer = null;

  function notificarProteccion(mensaje) {
    const modal = document.getElementById('modal-notificacion');
    const modalMsg = document.getElementById('modal-mensaje');
    if (modal && modalMsg) {
      modalMsg.textContent = mensaje;
      modal.classList.add('mostrar-flex');
      return;
    }

    let toast = document.getElementById('eco-security-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'eco-security-toast';
      toast.setAttribute('role', 'status');
      toast.style.cssText = [
        'position:fixed',
        'bottom:20px',
        'left:50%',
        'transform:translateX(-50%)',
        'background:#17334B',
        'color:#ffffff',
        'padding:10px 18px',
        'border-radius:999px',
        'font-family:Inter,system-ui,sans-serif',
        'font-size:0.86rem',
        'font-weight:600',
        'box-shadow:0 10px 25px rgba(0,0,0,0.22)',
        'z-index:30000',
        'pointer-events:none',
        'opacity:0',
        'transition:opacity 0.2s ease'
      ].join(';');
      document.body.appendChild(toast);
    }

    toast.textContent = mensaje;
    toast.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.style.opacity = '0';
    }, 2400);
  }

  function limpiarSeleccion() {
    try {
      const sel = window.getSelection ? window.getSelection() : null;
      if (sel && sel.rangeCount > 0) sel.removeAllRanges();
    } catch (_) {}
  }

  const MSG_BLOQUEO = 'Contenido protegido: no está permitido copiar ni pegar información de esta pantalla.';

  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  }, true);

  document.addEventListener('selectstart', (e) => {
    e.preventDefault();
    limpiarSeleccion();
  }, true);

  document.addEventListener('dragstart', (e) => {
    e.preventDefault();
  }, true);

  ['copy', 'cut', 'paste'].forEach((evt) => {
    document.addEventListener(evt, (e) => {
      e.preventDefault();
      if (e.clipboardData) {
        try { e.clipboardData.setData('text/plain', ''); } catch (_) {}
      }
      limpiarSeleccion();
      notificarProteccion(MSG_BLOQUEO);
    }, true);
  });

  document.addEventListener('keydown', (e) => {
    const key = (e.key || '').toLowerCase();
    const ctrlOrMeta = e.ctrlKey || e.metaKey;

    if (ctrlOrMeta && ['c', 'x', 'v', 'a', 'u', 's', 'p'].includes(key)) {
      e.preventDefault();
      limpiarSeleccion();
      notificarProteccion(MSG_BLOQUEO);
      return;
    }

    if (key === 'f12' || (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c'].includes(key))) {
      e.preventDefault();
      notificarProteccion('Acceso restringido por protección de contenido.');
    }
  }, true);

  window.SecurityGuard = { notificarProteccion };
})();
