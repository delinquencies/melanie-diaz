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

/* ---------- Motion: release section reveals as they come into view ----------
   CSS holds each section's reveal at its first frame only while <html> has
   `.motion`, which is added here, so the page is fully visible if this script
   never runs. Nothing animates for people who prefer reduced motion. */
(() => {
  const sections = [...document.querySelectorAll('.svc, .pf, .ab, .rv, .cta, .site-footer')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!sections.length || !('IntersectionObserver' in window) || calm.matches) return;

  document.documentElement.classList.add('motion');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  sections.forEach((s) => io.observe(s));
})();

/* ---------- Nav: mark the section currently in view (desktop stroke) ---------- */
(() => {
  const links = [...document.querySelectorAll('.site-nav__links a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const targets = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const link = byId.get(e.target.id);
      if (link) link.classList.toggle('is-current', e.isIntersecting);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach((t) => io.observe(t));
})();
