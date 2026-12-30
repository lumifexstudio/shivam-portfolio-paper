/* ==========================================================================
   LUMIFEX — MASTER APPLICATION ENGINE (VISUVATE 60-120 FPS FLUID MOTION)
   Brand: Lumifex Studio
   Developer: Shivam Mishra
   Zero-Collision Dual 3D Helix + True Zig-Zag S-Curve (Desktop & Mobile)
   ========================================================================== */

import { Universe } from './universe/universe.js';

window.CONTACT = {
  name: "Shivam Mishra",
  brand: "Lumifex Studio",
  email: "lumifexstudio@gmail.com",
  whatsapp: "919899452192",
  instagram: "lumifexstudio"
};

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ==========================================================================
// 1. 3D UNIVERSE ENGINE INITIALIZATION
// ==========================================================================
(function initCosmicWorld() {
  try {
    const canvas = document.getElementById('universe-canvas');
    if (canvas) {
      const universe = new Universe();
      universe.init(canvas);
      window.__motionReady = true;
    }
  } catch (err) {
    console.error('Universe Engine Error:', err);
  }
})();

// ==========================================================================
// 2. BULLETPROOF UNIVERSAL SCROLL-TO-ZOOM & LIQUID LENIS SILK ENGINE
// ==========================================================================
let lenisInstance = null;

function updateFlight() {
  const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, scrollY / maxScroll));

  if (window.UNIVERSE && window.UNIVERSE.setScrollProgress) {
    window.UNIVERSE.setScrollProgress(progress);
  }
}

window.addEventListener('scroll', updateFlight, { passive: true });
window.addEventListener('resize', updateFlight, { passive: true });

(function initUniversalFlight() {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    // Critical for 60FPS phones: ignore mobile browser address-bar height resizes
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  if (typeof Lenis !== 'undefined') {
    const isMobile = window.innerWidth <= 768;

    lenisInstance = new Lenis({
      duration: isMobile ? 1.05 : 1.22,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.98,
      touchMultiplier: 1.2,
      infinite: false
    });

    lenisInstance.on('scroll', () => {
      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.update();
      }
      updateFlight();
    });

    if (typeof gsap !== 'undefined') {
      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenisInstance.raf(time);
        updateFlight();
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  } else {
    function loop() {
      updateFlight();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  // Smooth Lenis anchor scrolling for navbar links & CTA buttons
  function bindSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;

        const targetEl = document.querySelector(href);
        if (!targetEl || !lenisInstance) return;

        e.preventDefault();

        if (href === '#hero') {
          lenisInstance.scrollTo(0, {
            duration: 1.15,
            easing: (t) => 1 - Math.pow(1 - t, 4)
          });
          return;
        }

        const marginTop = parseFloat(window.getComputedStyle(targetEl).scrollMarginTop) || 0;
        lenisInstance.scrollTo(targetEl, {
          offset: -marginTop,
          duration: 1.15,
          easing: (t) => 1 - Math.pow(1 - t, 4)
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindSmoothAnchors);
  } else {
    bindSmoothAnchors();
  }

  // Refresh ScrollTrigger once custom webfonts finish loading for exact pin geometry
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
      }
    });
  }
})();

// ==========================================================================
// 3. ULTRA-RESPONSIVE NAV SCROLLSPY (ALL 6 SECTIONS)
// ==========================================================================
(function initSmartNav() {
  function setupNav() {
    const header = document.getElementById('site-header');
    const navContainer = document.getElementById('nav-container');
    const navLinks = document.getElementById('nav-links');
    const activeLine = document.getElementById('nav-active-line');
    if (!header || !navLinks) return;

    const navItems = navLinks.querySelectorAll('.nav-item');
    const sections = ['about', 'works', 'services', 'process', 'faq', 'contact'];
    let currentActiveId = null;

    function setIndicator(link, duration = 0.35) {
      if (!activeLine || !link) return;
      navItems.forEach((i) => i.classList.remove('is-active'));
      link.classList.add('is-active');

      const linkRect = link.getBoundingClientRect();
      const parentRect = navLinks.getBoundingClientRect();

      if (typeof gsap !== 'undefined') {
        gsap.to(activeLine, {
          x: linkRect.left - parentRect.left,
          width: linkRect.width,
          scaleX: 1,
          duration,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      } else {
        activeLine.style.width = `${linkRect.width}px`;
        activeLine.style.transform = `translateX(${linkRect.left - parentRect.left}px) scaleX(1)`;
      }
    }

    function clearIndicator() {
      if (!activeLine) return;
      navItems.forEach((i) => i.classList.remove('is-active'));
      if (typeof gsap !== 'undefined') {
        gsap.to(activeLine, {
          scaleX: 0,
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      } else {
        activeLine.style.transform = 'translateX(0) scaleX(0)';
      }
      currentActiveId = null;
    }

    function resyncIndicator() {
      if (!currentActiveId) return;
      const targetLink = navLinks.querySelector(`[data-nav="${currentActiveId}"]`);
      if (targetLink) {
        setIndicator(targetLink, 0.22);
      }
    }

    function checkNavScroll() {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

      if (scrollY > 100) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }

      const hero = document.getElementById('hero');
      if (hero) {
        const heroRect = hero.getBoundingClientRect();
        if (heroRect.bottom > window.innerHeight * 0.55) {
          if (currentActiveId !== null) clearIndicator();
          return;
        }
      }

      const viewTrigger = window.innerHeight * 0.42;
      let activeId = null;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (scrollY >= maxScroll - 60) {
        activeId = 'contact';
      } else {
        for (let i = 0; i < sections.length; i++) {
          const sec = document.getElementById(sections[i]);
          if (sec) {
            const rect = sec.getBoundingClientRect();
            if (rect.top <= viewTrigger && rect.bottom > viewTrigger) {
              activeId = sections[i];
              break;
            }
          }
        }
      }

      if (activeId && activeId !== currentActiveId) {
        currentActiveId = activeId;
        const targetLink = navLinks.querySelector(`[data-nav="${activeId}"]`);
        if (targetLink) {
          setIndicator(targetLink);
        }
      }
    }

    if (navContainer) {
      navContainer.addEventListener('transitionend', (e) => {
        if (
          e.propertyName === 'max-width' ||
          e.propertyName === 'padding-left' ||
          e.propertyName === 'gap'
        ) {
          resyncIndicator();
        }
      });
    }

    window.addEventListener('scroll', checkNavScroll, { passive: true });
    window.addEventListener('resize', () => {
      checkNavScroll();
      resyncIndicator();
    }, { passive: true });

    checkNavScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupNav);
  } else {
    setupNav();
  }
})();

// ==========================================================================
// 4. VISUVATE 3D HELICAL STAIRCASE & PINNING (ZERO-COLLISION ON MOBILE)
// ==========================================================================
(function initVisuvateHelix() {
  function setupHelix() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      setTimeout(setupHelix, 50);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    const worksSection = document.getElementById('works');
    const stage = document.getElementById('visuvate-stage');
    const helixContainer = document.getElementById('visuvate-helix');
    const cards = document.querySelectorAll('.helix-card');

    if (!worksSection || !stage || !helixContainer || cards.length === 0) return;

    const totalCards = cards.length;
    let isMobileMode = window.innerWidth <= 900;
    let helixTrigger = null;
    let lastWidth = window.innerWidth;

    function getHelixMetrics() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw <= 900) {
        return {
          mobile: true,
          stepAngle: (Math.PI * 2) / 5.2,
          radiusX: Math.min(96, vw * 0.22),
          radiusZ: Math.min(185, Math.round(vw * 0.45)),
          // Generous vertical spacing so cards never collide during rotation
          stepHeight: Math.min(265, Math.max(228, Math.round(vh * 0.29))),
          topOffset: -10,
          rotYFactor: 0.34,
          rotX: 4,
          rotZFactor: -2.2,
          minOpacity: 0.28,
          minScale: 0.72,
          scaleSpan: 0.28,
          scrub: 0.45,
          pinDistance: Math.max(2000, totalCards * 365)
        };
      }
      return {
        mobile: false,
        stepAngle: (Math.PI * 2) / 6.5,
        radiusX: 430,
        radiusZ: 430,
        stepHeight: 210,
        topOffset: 10,
        rotYFactor: 0.45,
        rotX: 5,
        rotZFactor: -3,
        minOpacity: 0.2,
        minScale: 0.75,
        scaleSpan: 0.27,
        scrub: 1.0,
        pinDistance: Math.max(2800, totalCards * 600)
      };
    }

    let metrics = getHelixMetrics();

    function updateHelix(progress) {
      const currentScrollAngle = progress * (metrics.stepAngle * (totalCards - 1));
      const currentScrollY = progress * (metrics.stepHeight * (totalCards - 1));

      cards.forEach((card, i) => {
        const theta = (i * metrics.stepAngle) - currentScrollAngle;
        const x = Math.sin(theta) * metrics.radiusX;
        const z = Math.cos(theta) * metrics.radiusZ;
        const y = (i * metrics.stepHeight) - currentScrollY + metrics.topOffset;

        const rotY = -(theta * (180 / Math.PI)) * metrics.rotYFactor;
        const rotX = metrics.rotX;
        const rotZ = Math.sin(theta) * metrics.rotZFactor;

        const depthFactor = (z + metrics.radiusZ) / (2 * metrics.radiusZ);
        const opacity = gsap.utils.clamp(
          metrics.minOpacity,
          1.0,
          metrics.minOpacity + depthFactor * (1.0 - metrics.minOpacity)
        );
        const scale = gsap.utils.clamp(
          metrics.minScale,
          metrics.minScale + metrics.scaleSpan,
          metrics.minScale + depthFactor * metrics.scaleSpan
        );

        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(2);
        card.style.pointerEvents = depthFactor > 0.68 ? 'auto' : 'none';
        card.style.zIndex = Math.round(depthFactor * 100);
      });
    }

    function buildHelixTrigger() {
      if (helixTrigger) {
        helixTrigger.kill();
        helixTrigger = null;
      }
      metrics = getHelixMetrics();
      isMobileMode = metrics.mobile;
      updateHelix(0);

      helixTrigger = ScrollTrigger.create({
        trigger: worksSection,
        start: 'top top',
        end: `+=${metrics.pinDistance}`,
        pin: true,
        scrub: metrics.scrub,
        onUpdate: (self) => {
          updateHelix(self.progress);
        }
      });
    }

    buildHelixTrigger();

    // Only rebuild when viewport width actually changes (ignores mobile URL-bar height shifts)
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        buildHelixTrigger();
        ScrollTrigger.refresh();
      }, 180);
    }, { passive: true });

    // Fine-pointer desktop stage parallax & card tilt only
    if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      stage.addEventListener('mousemove', (e) => {
        if (isMobileMode) return;
        const rect = stage.getBoundingClientRect();
        const mx = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
        const my = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);

        gsap.to(helixContainer, {
          rotateY: mx * 6,
          rotateX: -my * 4,
          duration: 0.6,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });

      stage.addEventListener('mouseleave', () => {
        if (isMobileMode) return;
        gsap.to(helixContainer, {
          rotateY: 0,
          rotateX: 0,
          duration: 0.8,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      });

      cards.forEach((card) => {
        const glass = card.querySelector('.helix-card-glass');
        if (!glass) return;

        card.addEventListener('mousemove', (e) => {
          if (isMobileMode) return;
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;

          const tiltX = ((y / rect.height) - 0.5) * -12;
          const tiltY = ((x / rect.width) - 0.5) * 12;

          glass.style.transform = `perspective(800px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-5px) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
          glass.style.transform = '';
        });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupHelix);
  } else {
    setupHelix();
  }
})();

// ==========================================================================
// 5. MASTER TYPOGRAPHY (HERO CHOREOGRAPHY, BLUR-IN & KINETIC WORD-ROLL)
// ==========================================================================
(function initGuaranteedTypography() {
  function startTypography() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      setTimeout(startTypography, 50);
      return;
    }

    if (prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);

    const isMobile = window.innerWidth <= 768;

    function splitWords(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        if (!text || text.trim() === '') return;
        const fragment = document.createDocumentFragment();
        const tokens = text.split(/(\s+)/);

        tokens.forEach((token) => {
          if (/^\s+$/.test(token)) {
            fragment.appendChild(document.createTextNode(token));
          } else if (token.length > 0) {
            const mask = document.createElement('span');
            mask.className = 'word-mask';
            const word = document.createElement('span');
            word.className = 'word';
            word.textContent = token;
            mask.appendChild(word);
            fragment.appendChild(mask);
          }
        });
        node.parentNode.replaceChild(fragment, node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (
          node.tagName === 'SCRIPT' ||
          node.tagName === 'SVG' ||
          node.classList.contains('word-mask') ||
          node.classList.contains('word')
        ) {
          return;
        }
        Array.from(node.childNodes).forEach((child) => splitWords(child));
      }
    }

    const sublineSelectors = [
      '.hero-subtitle',
      '.about-p',
      '.services-subline',
      '.process-subline',
      '.contact-subline'
    ];

    sublineSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => splitWords(el));
    });

    // Hero Sequential Cinema Entrance (GPU-light on mobile, full blur-in on desktop)
    const heroBadge = document.querySelector('.hero-badge-wrap');
    if (heroBadge) {
      gsap.fromTo(heroBadge,
        isMobile ? { opacity: 0, y: -10 } : { opacity: 0, y: -12, filter: 'blur(8px)' },
        {
          opacity: 1,
          y: 0,
          ...(isMobile ? {} : { filter: 'blur(0px)' }),
          duration: isMobile ? 0.6 : 0.75,
          delay: 0.08,
          ease: 'power3.out',
          onComplete: () => gsap.set(heroBadge, { clearProps: 'transform,filter' })
        }
      );
    }

    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
      const heroLines = heroTitle.querySelectorAll('.title-line');
      const targets = heroLines.length > 0 ? heroLines : [heroTitle];

      gsap.fromTo(targets,
        isMobile
          ? { opacity: 0, y: 28, scale: 0.985 }
          : { opacity: 0, filter: 'blur(18px)', y: 40, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          ...(isMobile ? {} : { filter: 'blur(0px)' }),
          duration: isMobile ? 0.85 : 1.15,
          stagger: 0.14,
          delay: 0.18,
          ease: 'power3.out',
          onComplete: () => gsap.set(targets, { clearProps: 'transform,filter' })
        }
      );
    }

    const heroSubWords = document.querySelectorAll('.hero-subtitle .word');
    if (heroSubWords.length > 0) {
      gsap.fromTo(heroSubWords,
        { opacity: 0, y: '115%' },
        {
          opacity: 1,
          y: '0%',
          duration: isMobile ? 0.65 : 0.85,
          stagger: isMobile ? 0.012 : 0.016,
          delay: 0.42,
          ease: 'power3.out',
          onComplete: () => gsap.set(heroSubWords, { clearProps: 'transform,opacity' })
        }
      );
    }

    const heroButtons = document.querySelectorAll('.hero-actions > a');
    if (heroButtons.length > 0) {
      gsap.fromTo(heroButtons,
        { opacity: 0, y: 18, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          stagger: 0.1,
          delay: 0.62,
          ease: 'power3.out',
          onComplete: () => gsap.set(heroButtons, { clearProps: 'transform,opacity' })
        }
      );
    }

    const heroScroll = document.querySelector('.hero-scroll');
    if (heroScroll) {
      gsap.fromTo(heroScroll,
        { opacity: 0, y: 10 },
        {
          opacity: 0.7,
          y: 0,
          duration: 0.7,
          delay: 0.9,
          ease: 'power2.out',
          onComplete: () => gsap.set(heroScroll, { clearProps: 'transform,opacity' })
        }
      );
    }

    // Section Headings (blur-in on desktop, crisp GPU slide on mobile)
    const headingSelectors = [
      '.about-headline',
      '.services-headline',
      '.process-headline',
      '.faq-headline',
      '.contact-headline'
    ];

    headingSelectors.forEach((sel) => {
      const headlineEl = document.querySelector(sel);
      if (headlineEl) {
        const lines = headlineEl.querySelectorAll('.title-line');
        const targetElements = lines.length > 0 ? lines : [headlineEl];

        gsap.fromTo(targetElements,
          isMobile
            ? { opacity: 0, y: 24 }
            : { opacity: 0, filter: 'blur(18px)', y: 35, scale: 0.98 },
          {
            scrollTrigger: {
              trigger: headlineEl,
              start: 'top 86%',
              once: true
            },
            opacity: 1,
            y: 0,
            ...(isMobile ? {} : { filter: 'blur(0px)', scale: 1 }),
            duration: isMobile ? 0.72 : 1.05,
            stagger: lines.length > 0 ? 0.12 : 0,
            ease: 'power3.out',
            onComplete: () => gsap.set(targetElements, { clearProps: 'transform,filter' })
          }
        );
      }
    });

    // Section Sublines Kinetic Word-Roll
    const rollingSublines = document.querySelectorAll(
      '.about-p, .services-subline, .process-subline, .contact-subline'
    );

    rollingSublines.forEach((subline) => {
      const words = subline.querySelectorAll('.word');
      if (words.length > 0) {
        gsap.fromTo(words,
          { opacity: 0, y: '115%' },
          {
            scrollTrigger: {
              trigger: subline,
              start: 'top 88%',
              once: true
            },
            opacity: 1,
            y: '0%',
            duration: isMobile ? 0.62 : 0.8,
            stagger: isMobile ? 0.01 : 0.015,
            ease: 'power3.out',
            onComplete: () => gsap.set(words, { clearProps: 'transform,opacity' })
          }
        );
      }
    });

    ScrollTrigger.refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startTypography);
  } else {
    startTypography();
  }
})();

// ==========================================================================
// 6. 3D CORNER DOCKING & MOBILE ADAPTIVE GLIDE ENGINE (SERVICES)
// ==========================================================================
(function initServicesCornerDocking() {
  function setupServices() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      setTimeout(setupServices, 50);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    const grid = document.querySelector('.services-grid');
    const cards = document.querySelectorAll('.service-card');
    if (!grid || cards.length < 4) return;

    const isDesktop = window.innerWidth > 768;

    if (isDesktop) {
      const wave1TL = gsap.timeline({
        scrollTrigger: {
          trigger: grid,
          start: 'top 82%',
          once: true
        }
      });

      wave1TL
        .fromTo(cards[0],
          { x: -80, y: -35, rotateZ: -2.5, opacity: 0, filter: 'blur(18px)' },
          { x: 0, y: 0, rotateZ: 0, opacity: 1, filter: 'blur(0px)', duration: 0.95, ease: 'power3.out', onComplete: () => gsap.set(cards[0], { clearProps: 'filter,transform' }) }
        )
        .fromTo(cards[1],
          { x: 80, y: -35, rotateZ: 2.5, opacity: 0, filter: 'blur(18px)' },
          { x: 0, y: 0, rotateZ: 0, opacity: 1, filter: 'blur(0px)', duration: 0.95, ease: 'power3.out', onComplete: () => gsap.set(cards[1], { clearProps: 'filter,transform' }) },
          '-=0.75'
        );

      const wave2TL = gsap.timeline({
        scrollTrigger: {
          trigger: cards[2],
          start: 'top 86%',
          once: true
        }
      });

      wave2TL
        .fromTo(cards[2],
          { x: -80, y: 35, rotateZ: -2.5, opacity: 0, filter: 'blur(18px)' },
          { x: 0, y: 0, rotateZ: 0, opacity: 1, filter: 'blur(0px)', duration: 0.95, ease: 'power3.out', onComplete: () => gsap.set(cards[2], { clearProps: 'filter,transform' }) }
        )
        .fromTo(cards[3],
          { x: 80, y: 35, rotateZ: 2.5, opacity: 0, filter: 'blur(18px)' },
          { x: 0, y: 0, rotateZ: 0, opacity: 1, filter: 'blur(0px)', duration: 0.95, ease: 'power3.out', onComplete: () => gsap.set(cards[3], { clearProps: 'filter,transform' }) },
          '-=0.75'
        );
    } else {
      // Pure GPU transform+opacity slide (zero blur pass on phones)
      cards.forEach((card, idx) => {
        const fromX = (idx % 2 === 0) ? -28 : 28;
        gsap.fromTo(card,
          { x: fromX, opacity: 0 },
          {
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true
            },
            x: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power2.out',
            onComplete: () => gsap.set(card, { clearProps: 'transform' })
          }
        );
      });
    }

    if (isDesktop) {
      cards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;

          const tiltX = ((y / rect.height) - 0.5) * -12;
          const tiltY = ((x / rect.width) - 0.5) * 12;

          card.style.transform = `perspective(800px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-6px) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
        });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupServices);
  } else {
    setupServices();
  }
})();

// ==========================================================================
// 7. THE AUTHENTIC BUTTERFLY S-FLOW (DESKTOP + MOBILE ZIG-ZAG S-CURVE)
// ==========================================================================
(function initAuthenticButterflyFlow() {
  function setupButterfly() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      setTimeout(setupButterfly, 50);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    const wrap = document.getElementById('process-s-flow-wrap');
    const svg = document.getElementById('process-s-svg');
    const pathGuide = document.getElementById('s-path-guide');
    const pathActive = document.getElementById('s-path-active');
    const arrow = document.getElementById('s-flow-arrow');
    const nodes = document.querySelectorAll('.process-node');

    if (!wrap || !svg || !pathGuide || !pathActive || !arrow || nodes.length < 4) return;

    // 100% Guaranteed Zero-Rogue Arrow Initialization
    arrow.style.opacity = '0';
    arrow.style.visibility = 'hidden';
    arrow.innerHTML = `
      <circle cx="0" cy="0" r="18" fill="#38bdf8" opacity="0.14" />
      <circle cx="0" cy="0" r="11" fill="#38bdf8" opacity="0.32" />
      <circle cx="0" cy="0" r="6" fill="#38bdf8" opacity="0.85" />
      <circle cx="0" cy="0" r="3" fill="#ffffff" />
      <polygon points="-3,-6 8,0 -3,6 0,0" fill="#ffffff" opacity="0.95" />
    `;

    function generateButterflyPath() {
      const wrapRect = wrap.getBoundingClientRect();
      const isMobile = window.innerWidth <= 768;
      let d = '';

      if (isMobile) {
        // True mini zig-zag S-curve routed cleanly through open outer gutters & gaps
        // so 100% of the glowing line + comet arrow stay visible beside/between cards!
        const gutterL = 11;
        const gutterR = wrapRect.width - 11;
        const nodeRects = Array.from(nodes).map((n) => n.getBoundingClientRect());

        for (let i = 0; i < nodeRects.length - 1; i++) {
          const r0 = nodeRects[i];
          const r1 = nodeRects[i + 1];
          const fromLeft = nodes[i].classList.contains('node-left');

          const x0 = (fromLeft ? r0.right : r0.left) - wrapRect.left;
          const y0 = r0.top + r0.height * 0.5 - wrapRect.top;
          const x1 = (fromLeft ? r1.left : r1.right) - wrapRect.left;
          const y1 = r1.top + r1.height * 0.5 - wrapRect.top;

          const startGutter = fromLeft ? gutterR : gutterL;
          const endGutter = fromLeft ? gutterL : gutterR;
          const gapY = (r0.bottom + r1.top) * 0.5 - wrapRect.top;
          const dir = fromLeft ? -1 : 1;

          const rad = Math.max(
            10,
            Math.min(
              22,
              Math.abs(startGutter - x0) * 0.6,
              Math.abs(x1 - endGutter) * 0.6,
              Math.abs(gapY - y0) * 0.42,
              Math.abs(y1 - gapY) * 0.42
            )
          );

          if (i === 0) {
            d += `M ${x0.toFixed(1)} ${y0.toFixed(1)}`;
          }

          // Plug out horizontally into open gutter -> glide down -> sweep across open gap -> curl into next card
          d += ` L ${(startGutter + dir * rad).toFixed(1)} ${y0.toFixed(1)}`;
          d += ` Q ${startGutter.toFixed(1)} ${y0.toFixed(1)}, ${startGutter.toFixed(1)} ${(y0 + rad).toFixed(1)}`;
          d += ` L ${startGutter.toFixed(1)} ${(gapY - rad).toFixed(1)}`;
          d += ` Q ${startGutter.toFixed(1)} ${gapY.toFixed(1)}, ${(startGutter + dir * rad).toFixed(1)} ${gapY.toFixed(1)}`;
          d += ` L ${(endGutter - dir * rad).toFixed(1)} ${gapY.toFixed(1)}`;
          d += ` Q ${endGutter.toFixed(1)} ${gapY.toFixed(1)}, ${endGutter.toFixed(1)} ${(gapY + rad).toFixed(1)}`;
          d += ` L ${endGutter.toFixed(1)} ${(y1 - rad).toFixed(1)}`;
          d += ` Q ${endGutter.toFixed(1)} ${y1.toFixed(1)}, ${(endGutter - dir * rad).toFixed(1)} ${y1.toFixed(1)}`;
          d += ` L ${x1.toFixed(1)} ${y1.toFixed(1)}`;
        }
      } else {
        const pts = [];
        nodes.forEach((node) => {
          const rect = node.getBoundingClientRect();
          let x, y;
          if (node.classList.contains('node-left')) {
            x = rect.right - wrapRect.left;
            y = rect.top + rect.height * 0.5 - wrapRect.top;
          } else {
            x = rect.left - wrapRect.left;
            y = rect.top + rect.height * 0.5 - wrapRect.top;
          }
          pts.push({ x, y });
        });

        d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          const midX = (p0.x + p1.x) / 2;
          d += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
        }
      }

      pathGuide.setAttribute('d', d);
      pathActive.setAttribute('d', d);

      const totalLength = pathActive.getTotalLength();
      pathActive.style.strokeDasharray = totalLength;
      pathActive.style.strokeDashoffset = totalLength;

      return totalLength;
    }

    let totalLen = generateButterflyPath();
    let lastWidth = window.innerWidth;
    let resizeTimer = null;

    // Re-measure cleanly after fonts load so the side connectors plug into exact card midpoints
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        totalLen = generateButterflyPath();
      });
    }

    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        totalLen = generateButterflyPath();
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      }, 150);
    }, { passive: true });

    // Step Nodes Reveal (GPU-light on mobile, blur-in on desktop)
    const isMobileStart = window.innerWidth <= 768;
    nodes.forEach((node) => {
      gsap.fromTo(node,
        isMobileStart ? { opacity: 0, y: 24 } : { opacity: 0, filter: 'blur(14px)', y: 35 },
        {
          scrollTrigger: {
            trigger: node,
            start: 'top 88%',
            once: true
          },
          opacity: 1,
          y: 0,
          ...(isMobileStart ? {} : { filter: 'blur(0px)' }),
          duration: isMobileStart ? 0.65 : 0.85,
          ease: 'power2.out',
          onComplete: () => gsap.set(node, { clearProps: 'filter,transform' })
        }
      );
    });

    // Precision Arrow Tracking on BOTH Desktop & Mobile
    ScrollTrigger.create({
      trigger: nodes[0],
      endTrigger: nodes[3],
      start: isMobileStart ? 'top 62%' : 'center 55%',
      end: isMobileStart ? 'bottom 48%' : 'center 48%',
      scrub: isMobileStart ? 0.3 : 0.5,
      onUpdate: (self) => {
        if (!totalLen) {
          arrow.style.opacity = '0';
          arrow.style.visibility = 'hidden';
          return;
        }

        if (self.progress <= 0.012) {
          arrow.style.opacity = '0';
          arrow.style.visibility = 'hidden';
          pathActive.style.strokeDashoffset = totalLen;
          return;
        }

        const progress = gsap.utils.clamp(0, 1, self.progress);
        const curDist = totalLen * progress;
        pathActive.style.strokeDashoffset = totalLen - curDist;

        if (curDist > 6) {
          const pt = pathActive.getPointAtLength(curDist);
          const ptPrev = pathActive.getPointAtLength(Math.max(0, curDist - 4));
          const angle = Math.atan2(pt.y - ptPrev.y, pt.x - ptPrev.x) * (180 / Math.PI);
          const arrowScale = window.innerWidth <= 768 ? ' scale(0.72)' : '';

          arrow.setAttribute(
            'transform',
            `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angle.toFixed(1)})${arrowScale}`
          );
          arrow.style.visibility = 'visible';
          arrow.style.opacity = '1';
        } else {
          arrow.style.opacity = '0';
          arrow.style.visibility = 'hidden';
        }
      }
    });

    // 3D Mouse Tilt (Desktop only)
    if (window.innerWidth > 768) {
      const processCards = document.querySelectorAll('.process-node .process-card');
      processCards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;

          const tiltX = ((y / rect.height) - 0.5) * -12;
          const tiltY = ((x / rect.width) - 0.5) * 12;

          card.style.transform = `perspective(800px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-6px) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
        });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupButterfly);
  } else {
    setupButterfly();
  }
})();

// ==========================================================================
// 8. ABOUT CARDS & FAQ ENTRANCE
// ==========================================================================
(function initSectionReveals() {
  function setup() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // About Cards
    const aboutCards = document.querySelectorAll('.about-card');
    const aboutGrid = document.getElementById('about-cards-grid');
    if (aboutGrid && aboutCards.length > 0) {
      gsap.fromTo(aboutCards,
        { y: 32, opacity: 0, scale: 0.97 },
        {
          scrollTrigger: { trigger: aboutGrid, start: 'top 86%', once: true },
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.78,
          stagger: 0.1,
          ease: 'power3.out',
          onComplete: () => gsap.set(aboutCards, { clearProps: 'transform' })
        }
      );
    }

    // FAQ Items Entrance (clearProps unlocks CSS hover & open lift)
    const faqItems = document.querySelectorAll('.faq-item');
    if (faqItems.length > 0) {
      gsap.from(faqItems, {
        scrollTrigger: { trigger: '.faq-list', start: 'top 86%', once: true },
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        onComplete: () => gsap.set(faqItems, { clearProps: 'transform' })
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();

// ==========================================================================
// 9. MASTER AWWWARDS-GRADE ELASTIC FAQ ACCORDION ENGINE
// ==========================================================================
(function initLiquidFAQ() {
  function setupFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    if (faqItems.length === 0) return;

    faqItems.forEach((item) => {
      const btn = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');
      if (!btn || !answer) return;

      btn.addEventListener('click', () => {
        const isCurrentlyOpen = item.classList.contains('is-open');

        faqItems.forEach((otherItem) => {
          if (otherItem !== item && otherItem.classList.contains('is-open')) {
            otherItem.classList.remove('is-open');
            const otherBtn = otherItem.querySelector('.faq-question');
            const otherAnswer = otherItem.querySelector('.faq-answer');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            if (otherAnswer) otherAnswer.style.maxHeight = null;
          }
        });

        if (isCurrentlyOpen) {
          item.classList.remove('is-open');
          btn.setAttribute('aria-expanded', 'false');
          answer.style.maxHeight = null;
        } else {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
          answer.style.maxHeight = (answer.scrollHeight + 35) + 'px';
        }

        if (typeof ScrollTrigger !== 'undefined') {
          setTimeout(() => ScrollTrigger.refresh(), 350);
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupFAQ);
  } else {
    setupFAQ();
  }
})();

// ==========================================================================
// 10. 100% DIRECT WORKING CONTACT & 1-CLICK COPY EMAIL UTILITY
// ==========================================================================
(function initDirectContact() {
  function setupContact() {
    const copyMailBtn = document.getElementById('btn-copy-mail');
    const copyText = document.getElementById('copy-btn-text');

    if (copyMailBtn && copyText) {
      copyMailBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        const email = 'lumifexstudio@gmail.com';
        const showCopied = () => {
          copyText.textContent = 'Copied! ✓';
          copyMailBtn.style.background = '#10b981';
          copyMailBtn.style.borderColor = '#10b981';

          setTimeout(() => {
            copyText.textContent = 'Copy';
            copyMailBtn.style.background = '';
            copyMailBtn.style.borderColor = '';
          }, 2200);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(showCopied).catch(() => {
            const temp = document.createElement('input');
            temp.value = email;
            document.body.appendChild(temp);
            temp.select();
            try { document.execCommand('copy'); } catch (_) {}
            document.body.removeChild(temp);
            showCopied();
          });
        } else {
          const temp = document.createElement('input');
          temp.value = email;
          document.body.appendChild(temp);
          temp.select();
          try { document.execCommand('copy'); } catch (_) {}
          document.body.removeChild(temp);
          showCopied();
        }
      });
    }

    window.submitTransmission = function () {
      const feedback = document.getElementById('form-feedback');
      const submitBtn = document.getElementById('btn-send-transmission');
      const name = document.getElementById('client-name').value;
      const email = document.getElementById('client-email').value;
      const msg = document.getElementById('client-message').value;

      if (!feedback || !submitBtn) return;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Opening Mail Client...</span>';

      const mailtoUrl = `mailto:lumifexstudio@gmail.com?subject=Project Inquiry from ${encodeURIComponent(name)}&body=${encodeURIComponent(msg)}%0A%0AClient Email: ${encodeURIComponent(email)}`;
      window.location.href = mailtoUrl;

      setTimeout(() => {
        feedback.style.color = '#38bdf8';
        feedback.textContent = 'Transmission opened! Looking forward to your email.';
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Message Sent ✦</span>';
      }, 800);
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupContact);
  } else {
    setupContact();
  }
})();

// ==========================================================================
// 11. 3D MAGNETIC BUTTON TILT (DESKTOP FINE POINTER ONLY)
// ==========================================================================
(function initTilt() {
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    return;
  }

  const btns = document.querySelectorAll('.btn-connect, .btn-hero-primary, .btn-hero-secondary, .btn-send-transmission');
  btns.forEach((btn) => {
    let resetTimer = null;

    btn.addEventListener('mousemove', (e) => {
      clearTimeout(resetTimer);
      btn.style.transition = '';
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `perspective(500px) rotateX(${-(y / (rect.height / 2)) * 10}deg) rotateY(${(x / (rect.width / 2)) * 10}deg) translate3d(${x * 0.08}px, ${y * 0.08}px, 0)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)';
      btn.style.transform = '';
      resetTimer = setTimeout(() => {
        btn.style.transition = '';
      }, 360);
    });
  });
})();
