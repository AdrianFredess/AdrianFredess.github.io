// Casos de estudio: accesibilidad y comportamiento en celular (complementa script.js)
(function initCaseModals() {
  const modals = Array.from(document.querySelectorAll('.modal'));
  if (!modals.length) return;
  let lastTrigger = null;

  modals.forEach((modal) => {
    const content = modal.querySelector('.modal-content');
    const title = modal.querySelector('h2');
    if (content) {
      content.setAttribute('role', 'dialog');
      content.setAttribute('aria-modal', 'true');
      content.setAttribute('tabindex', '-1');
      if (title) {
        if (!title.id) title.id = modal.id + '-titulo';
        content.setAttribute('aria-labelledby', title.id);
      }
    }
    // Aviso para ampliar, una sola vez por caso
    const media = modal.querySelector('.case-media');
    if (media && media.querySelector('.gallery-grid img') && !media.querySelector('.case-media-hint')) {
      const hint = document.createElement('p');
      hint.className = 'case-media-hint';
      hint.textContent = 'Deslizá para ver más capturas. Tocá una para verla en grande.';
      media.appendChild(hint);
    }
    // Cambios de estado: abrir / cerrar
    new MutationObserver(() => {
      const open = modal.classList.contains('open');
      modal.setAttribute('aria-hidden', open ? 'false' : 'true');
      const anyOpen = modals.some((m) => m.classList.contains('open'));
      document.documentElement.classList.toggle('modal-locked', anyOpen);
      if (open) {
        if (content) { content.scrollTop = 0; content.querySelectorAll('.gallery-grid').forEach((g) => { g.scrollLeft = 0; }); }
        content?.focus({ preventScroll: true });
      } else {
        modal.querySelectorAll('video').forEach((v) => v.pause());
        if (lastTrigger && !anyOpen) { lastTrigger.focus({ preventScroll: true }); lastTrigger = null; }
      }
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });
  });

  document.addEventListener('click', (e) => {
    const t = e.target.closest('.open-modal');
    if (t) lastTrigger = t;
  }, true);

  document.addEventListener('keydown', (e) => {
    const open = modals.find((m) => m.classList.contains('open'));
    if (!open) return;
    const lightbox = document.getElementById('lightbox');
    if (lightbox && lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') {
      open.classList.remove('open');
      document.body.style.overflow = '';
      return;
    }
    if (e.key === 'Tab') {
      const items = Array.from(open.querySelectorAll('button, a[href], video[controls], [tabindex]:not([tabindex="-1"]), img'))
        .filter((el) => el.offsetParent !== null && el.tagName !== 'IMG');
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
