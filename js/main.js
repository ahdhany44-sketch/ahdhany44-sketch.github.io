/* ==========================================================
   Ahd Hany Refaat — Portfolio Interactions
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
      }, 90 + index * 120);
    });
  }

  // ---------- Live timecode ----------
  const timecodeEl = document.getElementById('timecode');
  function updateTimecode() {
    if (!timecodeEl) return;
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    const f = Math.floor((now.getMilliseconds() / 1000) * 24); // 24fps frame
    timecodeEl.textContent = `${h}:${m}:${s}:${String(f).padStart(2, '0')}`;
  }
  setInterval(updateTimecode, 40);
  updateTimecode();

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
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );
  revealEls.forEach((el) => observer.observe(el));

  // ---------- Smooth nav highlight ----------
  const navLinks = document.querySelectorAll('.nav-list a');
  function highlightNav() {
    const scrollY = window.pageYOffset;
    navLinks.forEach((link) => {
      const section = document.querySelector(link.getAttribute('href'));
      if (
        section &&
        scrollY >= section.offsetTop - 120 &&
        scrollY < section.offsetTop + section.offsetHeight - 120
      ) {
        navLinks.forEach((l) => l.style.color = 'var(--text-dim)');
        link.style.color = 'var(--accent-2)';
      }
    });
  }
  window.addEventListener('scroll', highlightNav, { passive: true });

  // ---------- Init ----------
  document.addEventListener('DOMContentLoaded', () => {
    typeWords();
    highlightNav();

    // current year in footer
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  });
})();
