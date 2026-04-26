/* ═══════════════════════════════════════
   SIBILY PORTFOLIO — SCRIPT.JS
═══════════════════════════════════════ */

'use strict';

/* ── Basic Setup & Smooth Scroll ─────────── */
gsap.registerPlugin(ScrollTrigger, Flip);

// Initialize Lenis with a silky smooth 'lerp' configuration
const lenis = new Lenis({
  lerp: 0.08, // The lower the lerp, the silkier the scroll (0.1 is default, 0.08 is ultra smooth)
  wheelMultiplier: 1, // Standard wheel speed
  smoothWheel: true,
  touchMultiplier: 2,
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// Native smooth scroll for anchor links fallback
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      e.preventDefault();
      lenis.scrollTo(targetElement, { offset: 0, duration: 0.8 });
    }
  });
});

/* ── Navbar scroll effect ─────────────── */
// navbar removed — handled by bottom dock

/* ── Dock show/hide on scroll ─────────── */
(function initDockVisibility() {
  const dock = document.getElementById('dock-wrapper');
  if (!dock) return;
  let scrollTimer = null;
  let isHovered = false;

  function showDock() {
    dock.classList.add('visible');
    clearTimeout(scrollTimer);
    if (!isHovered) {
      scrollTimer = setTimeout(() => dock.classList.remove('visible'), 1800);
    }
  }

  dock.addEventListener('mouseenter', () => {
    isHovered = true;
    clearTimeout(scrollTimer);
    dock.classList.add('visible');
  });

  dock.addEventListener('mouseleave', () => {
    isHovered = false;
    scrollTimer = setTimeout(() => dock.classList.remove('visible'), 1800);
  });

  window.addEventListener('scroll', showDock, { passive: true });
})();

/* ── Mobile hamburger ─────────────────── */
// navbar removed — handled by bottom dock

/* ── Intersection Observer — animate in ── */
function createObserver(selector, callback, threshold = 0.15) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        callback(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold });

  document.querySelectorAll(selector).forEach(el => observer.observe(el));
  return observer;
}

// Hero animations — Falling Words Effect
document.fonts.ready.then(() => {
  // Reveal all hero elements so they aren't hidden by the default CSS
  gsap.set(".hero .animate-in", { opacity: 1, visibility: 'visible', y: 0 });

  const heroElements = "#hero-heading, .hero-tagline, .hero-sub, #hero-eyebrow";

  // Use the free SplitType library
  const headlineSplit = new SplitType(heroElements, { types: 'words' });

  // Fix: Gradient text on `#hero-heading` becomes invisible when SplitType wraps it in divs
  // We need to re-apply the gradient and clipping specifically to the generated word divs
  document.querySelectorAll('#hero-heading .word').forEach(word => {
    word.style.background = 'linear-gradient(160deg, #1d1d1f 0%, #6e6e73 100%)';
    word.style.webkitBackgroundClip = 'text';
    word.style.webkitTextFillColor = 'transparent';
    word.style.backgroundClip = 'text';
  });

  // Animate the words falling
  gsap.from(headlineSplit.words, {
    y: -100,
    opacity: 0,
    rotation: "random(-80, 80)",
    stagger: 0.05,
    duration: 1,
    ease: "back.out(1.7)"
  });
  
  // Fade in the hero action buttons after text falls
  gsap.from(".hero-actions", {
    y: 20,
    opacity: 0,
    duration: 0.8,
    delay: 1.2,
    ease: "power2.out"
  });

  // Fade in the missing canvas frame animation
  gsap.from(".hero-visual", {
    y: 30,
    opacity: 0,
    duration: 1,
    delay: 0.8,
    ease: "power2.out"
  });
});

// Section reveal animations
createObserver('.about-grid, .section-header, .service-card, .project-card, .stat-item, .testimonial-card, .contact-grid', el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  requestAnimationFrame(() => {
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  });
});

/* ── Skill bars animation ─────────────── */
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.skill-fill').forEach((bar, i) => {
        setTimeout(() => bar.classList.add('animated'), i * 120);
      });
      skillObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const skillsSection = document.getElementById('skills');
if (skillsSection) skillObserver.observe(skillsSection);

/* ── Portfolio filter ─────────────────── */
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = gsap.utils.toArray('.project-card');
const workGrid = document.getElementById('work-grid');

function updateGridAlignment() {
  const visible = projectCards.filter(c => c.style.display !== 'none' && !c.classList.contains('hidden'));
  // centre if cards fit without scrolling
  workGrid.classList.toggle('centered', visible.length <= 3);
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;

    filterBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    // Disable any interfering CSS transitions or animations
    projectCards.forEach(card => {
      card.style.transition = 'none';
      card.style.animation = 'none';
    });

    // Get current state
    const state = Flip.getState(projectCards);

    // Filter items
    projectCards.forEach(card => {
      const category = card.dataset.category;
      if (filter === 'all' || category === filter) {
        card.style.display = "";
        card.classList.remove('hidden');
      } else {
        card.style.display = "none";
        card.classList.add('hidden');
      }
    });

    updateGridAlignment();

    // Animate from previous state
    Flip.from(state, {
      duration: 0.7,
      scale: true,
      ease: "power1.inOut",
      stagger: 0.08,
      absoluteOnLeave: true,
      onEnter: elements => gsap.fromTo(elements, {opacity: 0, scale: 0}, {opacity: 1, scale: 1, duration: 1}),
      onLeave: elements => gsap.to(elements, {opacity: 0, scale: 0, duration: 1}),
      onComplete: () => {
        // Restore CSS transitions for hover effects
        projectCards.forEach(card => {
          card.style.transition = '';
          card.style.animation = '';
        });
      }
    });
  });
});

updateGridAlignment();

/* ── Smooth active nav link highlighting ── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === `#${id}`) {
          link.style.color = 'var(--c-text)';
        }
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

/* ── Contact form ─────────────────────── */
const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');
const submitBtn = document.getElementById('contact-submit');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Simple validation
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email-input').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    if (!name || !email || !message) {
      // Shake invalid fields
      [document.getElementById('contact-name'), document.getElementById('contact-email-input'), document.getElementById('contact-message')].forEach(field => {
        if (!field.value.trim()) {
          field.style.borderColor = 'rgba(255,80,80,0.6)';
          field.animate([
            { transform: 'translateX(-4px)' },
            { transform: 'translateX(4px)' },
            { transform: 'translateX(-3px)' },
            { transform: 'translateX(3px)' },
            { transform: 'translateX(0)' }
          ], { duration: 350, easing: 'ease' });
          setTimeout(() => { field.style.borderColor = ''; }, 1200);
        }
      });
      return;
    }

    // Simulate send
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    setTimeout(() => {
      contactForm.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
      formSuccess.removeAttribute('hidden');
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      setTimeout(() => {
        formSuccess.setAttribute('hidden', '');
      }, 5000);
    }, 1400);
  });
}

/* ── Parallax subtle on hero visual ────── */
// removed — replaced by GIF animation

/* ── Stat counter animation ─────────────── */
function animateCounter(el, target, suffix = '') {
  const duration = 1400;
  const start = performance.now();
  const num = parseInt(target);

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * num);
    el.textContent = current + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const numEls = entry.target.querySelectorAll('.stat-number');
      numEls.forEach(el => {
        const text = el.textContent;
        const match = text.match(/(\d+)(\+?)/);
        if (match) {
          const num = match[1];
          const suffix = match[2];
          animateCounter(el, num, suffix);
        }
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const statsEl = document.querySelector('.about-stats');
if (statsEl) statsObserver.observe(statsEl);

/* ── Scroll to anchor on load ── */
window.addEventListener('load', () => {
  if (window.location.hash) {
    const el = document.querySelector(window.location.hash);
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
  }
});

/* ── GSAP Dock Animation ──────────────── */
// Disabled — layout issues with GSAP size manipulation


/* ── Cursor Trail Animation ───────────── */
(function initCursorTrail() {
  // Only run on pointer (non-touch) devices with GSAP available
  if (typeof gsap === 'undefined') return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // Shape variants — minimalist, portfolio-appropriate
  const SHAPES = ['s-circle', 's-square', 's-diamond', 's-ring', 's-cross', 's-triangle', 's-dot'];

  // How many shapes to keep in the object pool (reused, not created anew each time)
  const POOL_SIZE = 22;
  const pool = [];

  // Pre-build pool
  for (let i = 0; i < POOL_SIZE; i++) {
    const el = document.createElement('div');
    el.className = 'cursor-shape';
    // Start hidden
    gsap.set(el, { opacity: 0, scale: 0 });
    document.body.appendChild(el);
    pool.push({ el, busy: false });
  }

  /**
   * playAnimation — the user-supplied GSAP timeline, adapted for pool reuse.
   * @param {HTMLElement} shape  - the DOM element to animate
   * @param {Object}      slot   - pool slot, marked busy=false when done
   */
  function playAnimation(shape, slot) {
    // Reset position & class are set before calling this
    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(shape, { opacity: 0, scale: 0, y: 0 });
        slot.busy = false;
      }
    });

    tl.from(shape, {
      opacity: 0,
      scale: 0,
      ease: 'elastic.out(1, 0.3)',
      duration: 0.6,
    })
    .to(shape, {
      rotation: 'random([-360, 360])',
      duration: 0.6,
    }, '<')                          // "<" = start at same time as previous
    .to(shape, {
      y: '120vh',
      ease: 'back.in(0.4)',
      duration: 1,
    }, 0);                           // absolute position 0 = start of timeline
  }

  // Grab a free slot from the pool, or null if all busy
  function getFreeSlot() {
    return pool.find(s => !s.busy) || null;
  }

  // Throttle: only spawn a shape every N milliseconds
  let lastSpawn = 0;
  const THROTTLE_MS = 55; // ~18 shapes/sec max

  function onMouseMove(e) {
    const now = Date.now();
    if (now - lastSpawn < THROTTLE_MS) return;
    lastSpawn = now;

    const slot = getFreeSlot();
    if (!slot) return;

    slot.busy = true;
    const { el } = slot;

    // Pick a random shape variant
    const variant = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    // Remove all shape variants, then apply new one
    el.className = 'cursor-shape ' + variant;

    // Position at cursor (subtract half the element size to centre it)
    gsap.set(el, {
      x: e.clientX - 5,
      y: e.clientY - 5,
      opacity: 1,
      scale: 1,
      rotation: 0,
    });

    playAnimation(el, slot);
  }

  window.addEventListener('mousemove', onMouseMove, { passive: true });
})();

/* ── Hero Frame Animation ─────────────── */
(function initHeroAnimation() {
  function start() {
    const canvas  = document.getElementById('hero-canvas');
    if (!canvas) return;

    const ctx     = canvas.getContext('2d');
    const TOTAL   = 207;
    const FPS     = 30;
    const FOLDER  = 'hero_frames';
    const frames  = [];
    let loaded    = 0;
    let current   = 0;
    let lastTime  = 0;
    const interval = 1000 / FPS;

    for (let i = 1; i <= TOTAL; i++) {
      const img = new Image();
      const num = String(i).padStart(3, '0');
      img.src = `${FOLDER}/ezgif-frame-${num}.png`;
      img.onload = () => {
        loaded++;
        if (loaded === TOTAL) requestAnimationFrame(tick);
      };
      img.onerror = () => console.error(`Failed to load: ${img.src}`);
      frames[i - 1] = img;
    }

    function tick(timestamp) {
      requestAnimationFrame(tick);
      if (timestamp - lastTime < interval) return;
      lastTime = timestamp;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(frames[current], 0, 0, canvas.width, canvas.height);
      current = (current + 1) % TOTAL;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* ── Card 3D Parallax Animation ───────── */
(function initCardTilt() {
  const cards = document.querySelectorAll('.service-card, .project-card');

  cards.forEach(card => {
    // QuickTo for buttery smooth tracking
    const cardRX = gsap.quickTo(card, "rotationX", { ease: "power3" });
    const cardRY = gsap.quickTo(card, "rotationY", { ease: "power3" });
    
    // Find the inner element to create depth (the logo/icon equivalent)
    const innerEl = card.querySelector('.service-icon, .project-mockup');
    const innerX = innerEl ? gsap.quickTo(innerEl, "x", { ease: "power3" }) : null;
    const innerY = innerEl ? gsap.quickTo(innerEl, "y", { ease: "power3" }) : null;

    // Set 3D perspective context
    gsap.set(card, { transformPerspective: 650, transformStyle: "preserve-3d" });
    if(innerEl) gsap.set(innerEl, { transformStyle: "preserve-3d", z: 40 }); // Push inner element out

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const xPercent = (e.clientX - rect.left) / rect.width;
      const yPercent = (e.clientY - rect.top) / rect.height;
      
      // Calculate rotation and inner parallax matching the codepen feel
      cardRX(gsap.utils.interpolate(15, -15, yPercent));
      cardRY(gsap.utils.interpolate(-15, 15, xPercent));
      
      if(innerEl) {
        innerX(gsap.utils.interpolate(-25, 25, xPercent));
        innerY(gsap.utils.interpolate(-25, 25, yPercent));
      }
    });

    card.addEventListener('mouseleave', () => {
      cardRX(0);
      cardRY(0);
      if(innerEl) {
        innerX(0);
        innerY(0);
      }
    });
  });
})();

/* ── Horizontal Scroll Zoom-in Animation ── */
(function initScrollZoom() {
  const track = document.getElementById('work-grid');
  if (!track) return;

  function updateCards() {
    const cards = track.querySelectorAll('.project-card');
    const trackRect = track.getBoundingClientRect();
    const trackCx = trackRect.left + trackRect.width / 2;

    cards.forEach(card => {
      const rect = card.getBoundingClientRect();
      const cardCx = rect.left + rect.width / 2;
      const distance = Math.abs(trackCx - cardCx);
      const maxDist = trackRect.width / 2 + rect.width / 2;
      const ratio = Math.max(0, 1 - distance / maxDist);
      const scale = 0.88 + 0.12 * ratio;
      const opacity = 0.5 + 0.5 * ratio;
      card.style.transform = `scale(${scale})`;
      card.style.opacity = opacity;
    });
  }

  track.addEventListener('scroll', updateCards, { passive: true });
  window.addEventListener('resize', updateCards);
  updateCards();
})();

/* ── Project Popup on Click ──────────── */
(function initProjectPopup() {
  const popup      = document.getElementById('project-popup');
  const closeBtn   = document.getElementById('popup-close');
  const popupCard  = document.getElementById('popup-card');
  const popupImg   = document.getElementById('popup-img');
  const popupTag   = document.getElementById('popup-tag');
  const popupYear  = document.getElementById('popup-year');
  const popupTitle = document.getElementById('popup-title');
  const popupDesc  = document.getElementById('popup-desc');
  if (!popup) return;

  function openPopup(card) {
    const img   = card.querySelector('.project-mockup-img');
    const svg   = card.querySelector('.project-mockup svg');
    popupTag.textContent   = card.querySelector('.project-tag')?.textContent || '';
    popupYear.textContent  = card.querySelector('.project-year')?.textContent || '';
    popupTitle.textContent = card.querySelector('h3')?.textContent || '';
    popupDesc.textContent  = card.querySelector('.project-info p')?.textContent || '';

    if (img) {
      popupImg.src = img.src;
      popupImg.alt = img.alt;
    } else if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      popupImg.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    }
    popup.classList.add('active');
  }

  function closePopup() {
    popup.classList.remove('active');
  }

  // Open on card click
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => openPopup(card));
  });

  // Stop clicks inside popup card from bubbling to popup overlay
  popupCard.addEventListener('click', (e) => e.stopPropagation());

  // Close on overlay click, close button, or Escape
  popup.addEventListener('click', closePopup);
  closeBtn.addEventListener('click', closePopup);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePopup();
  });
})();

console.log('%c Sibily Portfolio', 'font-size: 1.4rem; font-weight: bold; color: #1d1d1f;');
console.log('%c Built with ♥ and clean code.', 'color: #6e6e73;');

/* ── Bouncy Footer Animation ─────────── */
// removed

/* ── Project Scroll Arrows ───────────── */
(function initWorkArrows() {
  const grid       = document.getElementById('work-grid');
  const arrowLeft  = document.getElementById('arrow-left');
  const arrowRight = document.getElementById('arrow-right');
  if (!grid || !arrowLeft || !arrowRight) return;

  const scrollAmount = 400;

  function updateArrows() {
    arrowLeft.classList.toggle('disabled', grid.scrollLeft <= 0);
    arrowRight.classList.toggle('disabled', grid.scrollLeft >= grid.scrollWidth - grid.clientWidth - 1);
  }

  arrowLeft.addEventListener('click', () => {
    grid.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  });

  arrowRight.addEventListener('click', () => {
    grid.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  });

  grid.addEventListener('scroll', updateArrows, { passive: true });
  updateArrows();
})();

/* ── Dynamic Year for Footer ──────────── */
const yearEl = document.getElementById('current-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── Section Stacking / Pinning Animation ── */
document.fonts.ready.then(() => {
  var panels = gsap.utils.toArray(".section");

  // Determine scroll distance based on device (mobile needs to be snappier)
  const isMobile = window.innerWidth <= 1024;

  panels.forEach((panel) => {
    // Dynamically wrap section contents in .section-inner
    let innerpanel = panel.querySelector(".section-inner");
    if (!innerpanel) {
      innerpanel = document.createElement("div");
      innerpanel.className = "section-inner";
      
      // Move padding and background to innerpanel to prevent white gaps during scale
      innerpanel.style.padding = window.getComputedStyle(panel).padding;
      panel.style.padding = '0';
      
      let bg = window.getComputedStyle(panel).backgroundColor;
      if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        innerpanel.style.backgroundColor = bg;
        panel.style.backgroundColor = 'transparent';
      } else {
        innerpanel.style.backgroundColor = 'var(--c-bg)';
      }
      
      // Force panels to fill the screen to create true full-screen stacked cards
      innerpanel.style.minHeight = "100vh";
      
      while (panel.firstChild) {
        innerpanel.appendChild(panel.firstChild);
      }
      panel.appendChild(innerpanel);
    }
    
    // Recalculate heights after DOM manipulation
    ScrollTrigger.refresh();
    
    let panelHeight = innerpanel.offsetHeight;
    let windowHeight = window.innerHeight;
    let difference = panelHeight - windowHeight;
    
    // If the panel is taller than the screen, add margin-bottom on desktop
    // to push the next section down so we can fake-scroll.
    // On mobile, we skip this to ensure 100% snappiness and no dead space.
    if (!isMobile && difference > 0) {
      panel.style.marginBottom = difference + "px";
    }
    
    let totalScroll = isMobile ? windowHeight * 0.6 : (difference + windowHeight);
    
    let tl = gsap.timeline({
      scrollTrigger: {
        trigger: panel,
        start: "top top",
        end: () => `+=${totalScroll}`,
        pinSpacing: false,
        pin: true,
        scrub: isMobile ? 0.3 : true
      }
    });
    
    // On desktop, we fake-scroll. On mobile, we skip to keep it instant.
    if (!isMobile && difference > 0) {
      tl.to(innerpanel, {y: -difference, duration: difference, ease: "none"});
    }
    
    tl.fromTo(panel, {scale: 1, opacity: 1}, {
      scale: isMobile ? 0.96 : 0.85, 
      opacity: 0, 
      duration: isMobile ? totalScroll : windowHeight
    });
  });
});
