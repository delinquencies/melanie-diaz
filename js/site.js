/* Melanie Díaz — progressive enhancement only. The page is fully usable
   without this file on desktop; on small screens it powers the menu. */
(() => {
  const header = document.getElementById('siteHeader');
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('siteNav');
  if (!header || !toggle || !nav) return;

  const labels = {
    open: toggle.getAttribute('aria-label'),
    close: document.documentElement.lang === 'es' ? 'Cerrar menú' : 'Close menu',
  };

  const setOpen = (open, { focusToggle = false } = {}) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? labels.close : labels.open);
    if (!open && focusToggle) toggle.focus();
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) setOpen(false, { focusToggle: true });
  });
  document.addEventListener('click', (e) => {
    if (header.classList.contains('is-open') && !header.contains(e.target)) setOpen(false);
  });
  // Leaving the mobile layout with the menu open should not strand state.
  matchMedia('(min-width: 960px)').addEventListener('change', () => setOpen(false));
})();
