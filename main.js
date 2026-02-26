/* ============================================
   MARTAN SALONKI – MAIN.JS
   ============================================ */

'use strict';

/* --- HEADER: SCROLL-VARJO --- */
const header = document.querySelector('.site-header');

if (header) {
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* --- HAMPURILAISVALIKKO --- */
const hamburger = document.querySelector('.hamburger');
const navLinks  = document.querySelector('.nav-links');
const navItems  = document.querySelectorAll('.nav-link, .nav-cta');

if (hamburger && navLinks) {

  const openMenu = () => {
    hamburger.setAttribute('aria-expanded', 'true');
    navLinks.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    hamburger.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  };

  const toggleMenu = () => {
    const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
    isOpen ? closeMenu() : openMenu();
  };

  hamburger.addEventListener('click', toggleMenu);

  // Sulje linkkiä klikatessa
  navItems.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Sulje Escape-näppäimellä
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMenu();
      hamburger.focus();
    }
  });

  // Sulje klikkaamalla valikon ulkopuolelle
  document.addEventListener('click', e => {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMenu();
    }
  });
}

/* --- SCROLL REVEAL --- */
const revealElements = document.querySelectorAll(
  '.palvelu-card, .hinnasto-kategoria, .quickfact, .meista-teksti, .meista-kuva-wrapper, .section-header, .lomake-wrapper, .yhteydenotto-info'
);

if (revealElements.length > 0 && 'IntersectionObserver' in window) {

  // Lisää reveal-luokka ja viiveet
  revealElements.forEach((el, i) => {
    el.classList.add('reveal');

    // Lisää porrastettu viive samassa ryhmässä oleville elementeille
    const parent = el.parentElement;
    const siblings = parent
      ? [...parent.children].filter(c => c.classList.contains('reveal') || revealElements.namedItem)
      : [];

    const delay = Math.min(i % 6, 5) + 1;
    el.classList.add(`reveal-delay-${delay}`);
  });

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach(el => observer.observe(el));
}

/* --- YHTEYDENOTTOLOMAKE --- */
const form       = document.getElementById('contact-form');
const submitBtn  = document.getElementById('submit-btn');
const statusDiv  = document.getElementById('form-status');

if (form && submitBtn && statusDiv) {

  const showStatus = (message, type) => {
    statusDiv.textContent = message;
    statusDiv.className   = `form-status ${type}`;
    statusDiv.hidden      = false;
    statusDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const hideStatus = () => {
    statusDiv.hidden    = true;
    statusDiv.textContent = '';
    statusDiv.className = 'form-status';
  };

  const setLoading = (loading) => {
    submitBtn.disabled = loading;
    submitBtn.setAttribute('data-loading', loading ? 'true' : 'false');

    const btnText    = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');

    if (btnText)    btnText.hidden    = loading;
    if (btnLoading) btnLoading.hidden = !loading;
  };

  // Piilota statusviesti kun käyttäjä alkaa kirjoittaa
  form.addEventListener('input', () => {
    if (!statusDiv.hidden) hideStatus();
  }, { once: false });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    hideStatus();

    // Yksinkertainen validointi
    const nimi    = form.querySelector('#nimi');
    const viesti  = form.querySelector('#viesti');
    const puhelin = form.querySelector('#puhelin');
    const email   = form.querySelector('#sahkoposti');

    if (!nimi || nimi.value.trim().length < 2) {
      showStatus('Kirjoita nimesi.', 'error');
      nimi && nimi.focus();
      return;
    }

    if (!viesti || viesti.value.trim().length < 5) {
      showStatus('Kirjoita viesti ennen lähettämistä.', 'error');
      viesti && viesti.focus();
      return;
    }

    const puhelinVal = puhelin ? puhelin.value.trim() : '';
    const emailVal   = email   ? email.value.trim()   : '';

    if (!puhelinVal && !emailVal) {
      showStatus('Anna puhelinnumero tai sähköpostiosoite, jotta voimme vastata sinulle.', 'error');
      puhelin && puhelin.focus();
      return;
    }

    if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      showStatus('Tarkista sähköpostiosoite.', 'error');
      email && email.focus();
      return;
    }

    setLoading(true);

    try {
      const data = new FormData(form);
      const response = await fetch(form.action, {
        method:  'POST',
        body:    data,
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        showStatus('Viesti lähetetty! Palaamme sinulle saman päivän aikana.', 'success');
        form.reset();
      } else {
        const json = await response.json().catch(() => ({}));
        const msg  = json?.errors?.[0]?.message || 'Lähetys epäonnistui. Kokeile hetken päästä uudelleen tai soita meille.';
        showStatus(msg, 'error');
      }
    } catch {
      showStatus('Verkkovirhe. Tarkista yhteytesi ja yritä uudelleen.', 'error');
    } finally {
      setLoading(false);
    }
  });
}

/* --- FOOTER: VUOSILUKU --- */
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

/* --- SMOOTH SCROLL ANKKURILINKEILLE --- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const targetId = anchor.getAttribute('href');
    if (!targetId || targetId === '#') return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();

    const headerHeight = header ? header.offsetHeight : 0;
    const targetTop    = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;

    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  });
});

/* --- AKTIIVINEN NAVIGAATIOLINKKI SCROLLATESSA --- */
const sections  = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-link[href^="#"]');

if (sections.length > 0 && navAnchors.length > 0 && 'IntersectionObserver' in window) {

  const sectionObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navAnchors.forEach(link => {
            const isActive = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', isActive);
            link.setAttribute('aria-current', isActive ? 'true' : 'false');
          });
        }
      });
    },
    {
      threshold:  0.35,
      rootMargin: '-72px 0px 0px 0px'
    }
  );

  sections.forEach(section => sectionObserver.observe(section));
}