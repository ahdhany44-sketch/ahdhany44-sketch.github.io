/* ==========================================================
   Ahd Hany Refaat — Cinematic Editorial Portfolio
   Interactions: timecode, reveals, nav, form
   ========================================================== */

(function () {
  'use strict';

  // ---------- Live timecode (24fps) in the portrait HUD ----------
  const timecodeEl = document.getElementById('heroTime');
  function updateTimecode() {
    if (!timecodeEl) return;
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    const f = Math.floor((now.getMilliseconds() / 1000) * 24);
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
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -60px 0px' }
  );
  revealEls.forEach((el) => observer.observe(el));

  // ---------- Process timeline : interactive stage preview ----------
  const ptClips = Array.from(document.querySelectorAll('.pt-clip'));
  const ptPreview = document.querySelector('.pt-preview');
  const ptNum = document.getElementById('ptNum');
  const ptDur = document.getElementById('ptDur');
  const ptTitle = document.getElementById('ptTitle');
  const ptDesc = document.getElementById('ptDesc');
  const ptStages = [
    { num: '01', dur: '00:12', title: 'Discovery',  desc: 'Understanding your vision, the story, and the emotion you want the audience to feel.' },
    { num: '02', dur: '00:18', title: 'Assembly',   desc: 'Organizing footage, selecting the best takes, and building the narrative structure.' },
    { num: '03', dur: '00:21', title: 'Refinement', desc: 'Precision cutting, pacing, sound design, color grading, and typography.' },
    { num: '04', dur: '00:09', title: 'Delivery',   desc: 'Final review, export in optimal settings, ready for your audience.' }
  ];
  function selectStage(i) {
    if (!ptClips.length || !ptPreview || !ptStages[i]) return;
    ptClips.forEach((clip, idx) => {
      const on = idx === i;
      clip.classList.toggle('active', on);
      clip.setAttribute('aria-selected', String(on));
    });
    if (ptNum) ptNum.textContent = ptStages[i].num;
    if (ptDur) ptDur.textContent = ptStages[i].dur;
    if (ptTitle) ptTitle.textContent = ptStages[i].title;
    if (ptDesc) ptDesc.textContent = ptStages[i].desc;
    ptPreview.classList.remove('switching');
    void ptPreview.offsetWidth;
    ptPreview.classList.add('switching');
  }
  ptClips.forEach((clip, i) => {
    clip.addEventListener('click', () => selectStage(i));
    clip.addEventListener('mouseenter', () => {
      if (isPinnedViewport()) return; // desktop scrubs with scroll
      selectStage(i);
    });
    clip.addEventListener('focus', () => selectStage(i));
  });

  // ---------- About : sticky scroll story reel ----------
  const aboutScroll = document.querySelector('.about-scroll');
  const aboutChapters = Array.from(document.querySelectorAll('.about-chapter'));
  const aboutProgress = document.getElementById('aboutProgress');
  const aboutCurrent = document.getElementById('aboutCurrent');
  const aboutChapterName = document.getElementById('aboutChapterName');
  const aboutNames = ['Origins', 'The Craft', 'The Journey'];
  let aboutActiveIndex = -1;
  let aboutInit = false;

  function animateCount(el) {
    if (el.dataset.done === '1') return;
    el.dataset.done = '1';
    const target = parseInt(el.dataset.count, 10) || 0;
    const duration = 900;
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function setAboutChapter(index) {
    aboutActiveIndex = index;
    aboutChapters.forEach((ch, i) => {
      ch.classList.toggle('active', i === index);
      ch.classList.toggle('past', i < index);
    });
    if (aboutCurrent) aboutCurrent.textContent = String(index + 1).padStart(2, '0');
    if (aboutChapterName) aboutChapterName.textContent = aboutNames[index] || '';
    const active = aboutChapters[index];
    if (active) active.querySelectorAll('[data-count]').forEach(animateCount);
  }

  function updateAbout() {
    if (!aboutScroll || !aboutChapters.length) return;
    const isDesktop = window.matchMedia('(min-width: 901px)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isDesktop || reduceMotion) {
      aboutChapters.forEach((ch) => ch.classList.add('active'));
      aboutChapters.forEach((ch) => {
        ch.querySelectorAll('[data-count]').forEach((el) => {
          el.textContent = el.dataset.count;
          el.dataset.done = '1';
        });
      });
      return;
    }

    const rect = aboutScroll.getBoundingClientRect();
    const total = aboutScroll.offsetHeight - window.innerHeight;
    const scrolled = Math.min(Math.max(-rect.top, 0), total);
    const p = total > 0 ? scrolled / total : 0;
    if (aboutProgress) aboutProgress.style.width = (p * 100).toFixed(1) + '%';

    const idx = Math.min(aboutChapters.length - 1, Math.floor(p * aboutChapters.length));
    if (!aboutInit || idx !== aboutActiveIndex) {
      aboutInit = true;
      setAboutChapter(idx);
    }
  }
  // ---------- Global scroll progress + pinned sections ----------
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  function isPinnedViewport() {
    return window.matchMedia('(min-width: 901px)').matches &&
           !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function sectionProgress(el) {
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const total = el.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp01(-rect.top / total);
  }

  const scrollProgressEl = document.getElementById('scrollProgress');
  const heroEl = document.querySelector('.hero');
  const heroInner = document.querySelector('.hero-inner');

  const worksPin = document.querySelector('.works-pin');
  const worksTrack = document.getElementById('worksTrack');
  const worksProgress = document.getElementById('worksProgress');
  const worksCurrent = document.getElementById('worksCurrent');
  const worksPanels = Array.from(document.querySelectorAll('.work-panel'));

  const processPin = document.querySelector('.process-pin');
  const processTimeline = document.querySelector('.process-timeline');
  const ptPlayhead = document.querySelector('.pt-playhead');
  let processScrubIdx = -1;

  const toolkitPin = document.querySelector('.toolkit-pin');
  const tkWindow = document.getElementById('toolkitWindow');
  const tkPanels = document.getElementById('toolkitPanels');
  const mixerEl = document.querySelector('.mixer');
  const craftEl = document.querySelector('.craft-timeline');
  const tkDots = Array.from(document.querySelectorAll('.tk-dot'));

  function updateGlobalProgress() {
    if (!scrollProgressEl) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? clamp01(window.scrollY / max) : 0;
    scrollProgressEl.style.width = (p * 100).toFixed(2) + '%';
  }

  function updateHeroParallax(desktop) {
    if (!heroEl || !heroInner) return;
    if (!desktop) {
      heroInner.style.transform = '';
      heroInner.style.opacity = '';
      return;
    }
    const y = window.scrollY;
    const vh = window.innerHeight;
    const k = clamp01(y / vh);
    if (k <= 0) {
      heroInner.style.transform = '';
      heroInner.style.opacity = '';
      return;
    }
    heroInner.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0)`;
    heroInner.style.opacity = (1 - k * 0.85).toFixed(3);
  }

  function updateWorks(desktop) {
    if (!worksPin || !worksTrack) return;
    if (!desktop) {
      worksTrack.style.transform = '';
      if (worksProgress) worksProgress.style.width = '0%';
      if (worksCurrent) worksCurrent.textContent = '01';
      return;
    }
    const p = sectionProgress(worksPin);
    const maxX = Math.max(0, worksTrack.scrollWidth - window.innerWidth);
    worksTrack.style.transform = `translate3d(${(-p * maxX).toFixed(1)}px, 0, 0)`;
    if (worksProgress) worksProgress.style.width = (p * 100).toFixed(1) + '%';
    if (worksCurrent && worksPanels.length) {
      const idx = Math.min(worksPanels.length - 1, Math.round(p * (worksPanels.length - 1)));
      worksCurrent.textContent = String(idx + 1).padStart(2, '0');
    }
  }

  function updateProcess(desktop) {
    if (!processPin || !processTimeline) return;
    if (!desktop) {
      processTimeline.classList.remove('scrub');
      if (ptPlayhead) ptPlayhead.style.left = '';
      processScrubIdx = -1;
      return;
    }
    processTimeline.classList.add('scrub');
    const p = sectionProgress(processPin);
    if (ptPlayhead) ptPlayhead.style.left = (2 + p * 95).toFixed(1) + '%';
    const idx = Math.min(ptStages.length - 1, Math.floor(p * ptStages.length));
    if (idx !== processScrubIdx) {
      processScrubIdx = idx;
      selectStage(idx);
    }
  }

  function updateToolkit(desktop) {
    if (!toolkitPin || !tkWindow || !tkPanels) return;
    if (!desktop) {
      toolkitPin.classList.remove('is-pinned');
      tkPanels.style.transform = '';
      if (mixerEl) mixerEl.style.removeProperty('--mp');
      if (craftEl) craftEl.style.removeProperty('--cp');
      return;
    }
    toolkitPin.classList.add('is-pinned');
    const p = sectionProgress(toolkitPin);
    const shift = Math.max(0, tkPanels.scrollHeight - tkWindow.clientHeight);
    tkPanels.style.transform = `translate3d(0, ${(-p * shift).toFixed(1)}px, 0)`;
    if (mixerEl) {
      mixerEl.classList.add('active');
      mixerEl.style.setProperty('--mp', clamp01(p / 0.32).toFixed(3));
    }
    if (craftEl) {
      craftEl.classList.add('active');
      craftEl.style.setProperty('--cp', clamp01((p - 0.2) / 0.7).toFixed(3));
    }
    const activeDot = p > 0.5 ? 1 : 0;
    tkDots.forEach((dot, i) => dot.classList.toggle('active', i === activeDot));
  }

  let scrollTicking = false;
  function runScrollFrame() {
    scrollTicking = false;
    const desktop = isPinnedViewport();
    updateGlobalProgress();
    updateHeroParallax(desktop);
    updateWorks(desktop);
    updateProcess(desktop);
    updateToolkit(desktop);
    updateAbout();
  }
  function requestScrollFrame() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(runScrollFrame);
    }
  }
  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame);
  window.addEventListener('load', requestScrollFrame);
  requestScrollFrame();

  // ---------- Mobile menu ----------
  const toggle = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.nav-list');
  if (toggle && navList) {
    toggle.addEventListener('click', () => {
      const open = navList.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    navList.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navList.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- Theme toggle (dark / light) ----------
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('ahd-theme'); } catch (e) {}
  if (savedTheme === 'light') root.setAttribute('data-theme', 'light');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isLight = root.getAttribute('data-theme') === 'light';
      if (isLight) {
        root.removeAttribute('data-theme');
        try { localStorage.setItem('ahd-theme', 'dark'); } catch (e) {}
      } else {
        root.setAttribute('data-theme', 'light');
        try { localStorage.setItem('ahd-theme', 'light'); } catch (e) {}
      }
    });
  }

  // ---------- Contact form ----------
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (form && status) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      status.textContent = 'Sending…';
      status.style.color = 'var(--contact-ink-dim)';
      setTimeout(() => {
        status.textContent = 'Message sent — I\'ll be in touch soon.';
        status.style.color = 'var(--contact-accent)';
        form.reset();
      }, 1000);
    });
  }

  // ---------- Year ----------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
