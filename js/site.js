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

/* ---------- Services: one menu panel open at a time ---------- */
(() => {
  const buttons = [...document.querySelectorAll('.svc__btn')];
  if (!buttons.length) return;
  const panelOf = (b) => document.getElementById(b.getAttribute('aria-controls'));
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      buttons.forEach((b) => {
        const isThis = b === btn && open;
        b.setAttribute('aria-expanded', String(isThis));
        panelOf(b)?.classList.toggle('is-open', isThis);
      });
    });
  });
})();

/* ---------- About: "Read my story" reveals the rest of the bio ---------- */
(() => {
  const toggle = document.querySelector('.ab__toggle');
  const more = document.getElementById('abMore');
  if (!toggle || !more) return;
  toggle.hidden = false;
  const label = toggle.querySelector('span');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    more.classList.toggle('is-open', open);
    label.textContent = open ? toggle.dataset.less : toggle.dataset.more;
  });
})();

/* ---------- Reviews: simple carousel once there are 2+ approved reviews ---------- */
(() => {
  const root = document.querySelector('[data-carousel]');
  if (!root) return;
  const slides = [...root.querySelectorAll('[data-slide]')];
  const dots = root.querySelector('[data-dots]');
  let i = 0;
  const show = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
    dots?.querySelectorAll('button').forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
  };
  if (dots && slides.length > 1) {
    slides.forEach((_, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `${k + 1} / ${slides.length}`);
      b.addEventListener('click', () => show(k));
      dots.append(b);
    });
  }
  show(0);
})();

/* ---------- Contact dialog: the site's existing Formspree inquiry form ---------- */
(() => {
  const dialog = document.getElementById('contact');
  const form = document.getElementById('contactForm');
  if (!dialog || !form || typeof dialog.showModal !== 'function') return;
  const es = document.documentElement.lang === 'es';
  const msg = es
    ? { sending: 'Enviando…', ok: '¡Gracias! Tu mensaje fue enviado. Melanie te responderá pronto.', err: 'No se pudo enviar. Inténtalo de nuevo o escribe por Instagram.' }
    : { sending: 'Sending…', ok: 'Thank you! Your message went through. Melanie will be in touch soon.', err: 'Something went wrong. Please try again or message on Instagram.' };
  const status = form.querySelector('.contact__status');
  let opener = null;

  document.querySelectorAll('[data-open-dialog="contact"]').forEach((a) =>
    a.addEventListener('click', (e) => { e.preventDefault(); opener = a; dialog.showModal(); }));
  dialog.querySelector('[data-close-dialog]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });   // backdrop
  dialog.addEventListener('close', () => opener?.focus());

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const send = form.querySelector('[type="submit"]');
    send.disabled = true;
    status.textContent = msg.sending;
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      status.textContent = msg.ok;
    } catch {
      status.textContent = msg.err;
    } finally {
      send.disabled = false;
    }
  });
})();
