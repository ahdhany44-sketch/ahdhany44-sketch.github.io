/* ==========================================================
   Ahd Hany Refaat — Portfolio Interactions
   Editor Suite: typing, timecode, scrubber, reveals, form
   ========================================================== */

(function () {
  'use strict';

  // ---------- Typing effect on hero title ----------
  const titleEl = document.getElementById('heroTitle');
  const words = titleEl ? titleEl.querySelectorAll('.word') : [];

  function typeWords() {
    words.forEach((word, index) => {
      const text = word.getAttribute('data-word');
      word.textContent = '';
      word.style.opacity = '1';
      word.style.transform = 'none';

      let i = 0;
      const timer = setInterval(() => {
        word.textContent = text.slice(0, i + 1);
        i += 1;
        if (i === text.length) clearInterval(timer);
      }, 100 + index * 140);
    });
  }

  // ---------- Live timecode (24fps) ----------
  const timecodeEl = document.getElementById('heroTime');
  function updateTimecode() {
    if (!timecodeEl) return;
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    const f = Math.floor((now.getMilliseconds() / 1000) * 24); // frame 0-23
    timecodeEl.textContent = `${h}:${m}:${s}:${String(f).padStart(2, '0')}`;
  }
  setInterval(updateTimecode, 40);
  updateTimecode();

  // ---------- Scrubber interaction ----------
  const scrubberFill = document.getElementById('scrubberFill');
  const scrubberHandle = document.getElementById('scrubberHandle');
  const scrubberTrack = document.querySelector('.scrubber-track');

  let scrubbing = false;
  function setScrubber(x) {
    if (!scrubberTrack) return;
    const rect = scrubberTrack.getBoundingClientRect();
    let pct = ((x - rect.left) / rect.width) * 100;
    pct = Math.max(0, Math.min(100, pct));
    if (scrubberFill) scrubberFill.style.width = pct + '%';
    if (scrubberHandle) scrubberHandle.style.left = pct + '%';
  }
  if (scrubberTrack) {
    scrubberTrack.addEventListener('mousedown', (e) => { scrubbing = true; setScrubber(e.clientX); });
    window.addEventListener('mousemove', (e) => { if (scrubbing) setScrubber(e.clientX); });
    window.addEventListener('mouseup', () => { scrubbing = false; });
    // touch support
    scrubberTrack.addEventListener('touchstart', (e) => { scrubbing = true; setScrubber(e.touches[0].clientX); }, { passive: true });
    window.addEventListener('touchmove', (e) => { if (scrubbing) setScrubber(e.touches[0].clientX); }, { passive: true });
    window.addEventListener('touchend', () => { scrubbing = false; });
  }

  // ---------- Reveal on scroll ----------
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => {
            entry.target.classList.add('active');
          }, parseInt(delay, 10));
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -80px 0px' }
  );
  revealEls.forEach((el) => observer.observe(el));

  // ---------- Nav highlight on scroll ----------
  const navLinks = document.querySelectorAll('.nav-list a');
  function highlightNav() {
    const scrollY = window.pageYOffset;
    navLinks.forEach((link) => {
      const section = document.querySelector(link.getAttribute('href'));
      if (
        section &&
        scrollY >= section.offsetTop - 140 &&
        scrollY < section.offsetTop + section.offsetHeight - 140
      ) {
        navLinks.forEach((l) => l.style.color = 'var(--text-dim)');
        link.style.color = 'var(--neon-cyan)';
      }
    });
  }
  window.addEventListener('scroll', highlightNav, { passive: true });

  // ---------- Mobile menu toggle ----------
  const toggle = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.nav-list');
  if (toggle && navList) {
    toggle.addEventListener('click', () => {
      const open = navList.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    navList.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navList.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- Contact form ----------
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      status.textContent = 'Sending...';
      status.style.color = 'var(--text-dim)';

      // Simulate sending (replace with Formspree/EmailJS endpoint if desired)
      setTimeout(() => {
        status.textContent = 'Message sent! I will get back to you soon.';
        status.style.color = 'var(--neon-cyan)';
        form.reset();
      }, 1200);
    });
  }

  // ---------- Init ----------
  document.addEventListener('DOMContentLoaded', () => {
    typeWords();
    highlightNav();

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  });
})();
