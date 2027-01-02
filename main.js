/* ==========================================================================
   LUMIFEX — MASTER APPLICATION ENGINE (VISUVATE 60-120 FPS FLUID MOTION)
   Brand: Lumifex Studio
   Developer: Shivam Mishra
   Locked Mobile Sticky Deck + Zero-Hitch Compositor Hero Blur-In + Web3Forms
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

const isFinePointerDesktop = () =>
  window.matchMedia &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  window.innerWidth > 768;

// Cached scroll height eliminates forced layout reflow on every scroll tick
let cachedMaxScroll = 1;
function refreshMaxScroll() {
  cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
}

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
// 2. UNIVERSAL SCROLL-TO-WARP (DESKTOP LENIS + MOBILE NATIVE 120HZ TOUCH)
// ==========================================================================
let lenisInstance = null;
let isLenisActive = false;
let lastScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
let lastScrollTime = performance.now();

function updateFlight(lenisEvent = null) {
  const now = performance.now();
  const scrollY = (lenisEvent && typeof lenisEvent.scroll === 'number')
    ? lenisEvent.scroll
    : (window.pageYOffset || document.documentElement.scrollTop || 0);

  let warpVelocity;
  if (lenisEvent && typeof lenisEvent.velocity === 'number') {
    warpVelocity = Math.max(-14, Math.min(14, lenisEvent.velocity * 0.45));
  } else {
    const dt = Math.max(8, now - lastScrollTime);
    const rawVel = (scrollY - lastScrollY) / dt;
    warpVelocity = Math.max(-14, Math.min(14, rawVel * 4.5));
  }

  lastScrollY = scrollY;
  lastScrollTime = now;

  const progress = Math.min(1, Math.max(0, scrollY / cachedMaxScroll));

  if (window.UNIVERSE && window.UNIVERSE.setScrollProgress) {
    window.UNIVERSE.setScrollProgress(progress, warpVelocity);
  }
}

window.addEventListener('scroll', () => {
  if (!isLenisActive) updateFlight();
}, { passive: true });

window.addEventListener('resize', () => {
  refreshMaxScroll();
  updateFlight();
}, { passive: true });

(function initUniversalFlight() {
  refreshMaxScroll();

  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  if (typeof Lenis !== 'undefined' && isFinePointerDesktop()) {
    lenisInstance = new Lenis({
      duration: 1.22,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.98,
      infinite: false
    });
    isLenisActive = true;

    lenisInstance.on('scroll', (e) => {
      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.update();
      }
      updateFlight(e);
    });

    if (typeof gsap !== 'undefined') {
      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  function bindSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;

        const targetEl = document.querySelector(href);
        if (!targetEl) return;

        e.preventDefault();

        if (href === '#hero') {
          if (lenisInstance) {
            lenisInstance.scrollTo(0, { duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }

        const marginTop = parseFloat(window.getComputedStyle(targetEl).scrollMarginTop) || 0;
        if (lenisInstance) {
          lenisInstance.scrollTo(targetEl, {
            offset: -marginTop,
            duration: 1.15,
            easing: (t) => 1 - Math.pow(1 - t, 4)
          });
        } else {
          const top = targetEl.getBoundingClientRect().top + window.pageYOffset - marginTop;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      refreshMaxScroll();
      bindSmoothAnchors();
    });
  } else {
    bindSmoothAnchors();
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      refreshMaxScroll();
      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.refresh();
      }
    });
  }

  window.addEventListener('load', () => {
    refreshMaxScroll();
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  }, { passive: true });
})();

// ==========================================================================
// 3. ULTRA-RESPONSIVE NAV SCROLLSPY (ALL 6 SECTIONS, RAF-THROTTLED)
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
    let navTicking = false;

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

      if (window.innerWidth <= 768) return;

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

      if (scrollY >= cachedMaxScroll - 60) {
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

    function scheduleNavCheck() {
      if (!navTicking) {
        navTicking = true;
        requestAnimationFrame(() => {
          navTicking = false;
          checkNavScroll();
        });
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

    window.addEventListener('scroll', scheduleNavCheck, { passive: true });
    window.addEventListener('resize', () => {
      scheduleNavCheck();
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
// 4. VISUVATE 3D HELICAL STAIRCASE & PINNING (IDEAL MOBILE TOP GAP)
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
    const cardStates = Array.from(cards, () => ({
      opacity: '',
      pointerEvents: '',
      zIndex: ''
    }));

    let isMobileMode = window.innerWidth <= 900;
    let helixTrigger = null;
    let lastWidth = window.innerWidth;

    function getHelixMetrics() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw <= 900) {
        return {
          mobile: true,
          stepAngle: (Math.PI * 2) / 4.8,
          radiusX: Math.min(108, vw * 0.25),
          radiusZ: Math.min(190, Math.round(vw * 0.46)),
          stepHeight: Math.min(182, Math.max(162, Math.round(vh * 0.22))),
          // Pulls first card closer to "SELECTED WORKS & PROTOTYPES" for ideal editorial spacing
          topOffset: -52,
          rotYFactor: 0.36,
          rotX: 4,
          rotZFactor: -2.5,
          minOpacity: 0.20,
          minScale: 0.72,
          scaleSpan: 0.28,
          scrub: 0.35,
          pinDistance: Math.max(1800, totalCards * 320)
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
        ).toFixed(2);
        const scale = gsap.utils.clamp(
          metrics.minScale,
          metrics.minScale + metrics.scaleSpan,
          metrics.minScale + depthFactor * metrics.scaleSpan
        );
        const pointerEvents = depthFactor > 0.68 ? 'auto' : 'none';
        const zIndex = String(Math.round(depthFactor * 100));

        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;

        // Skip redundant DOM style mutations when unchanged
        const prev = cardStates[i];
        if (prev.opacity !== opacity) {
          card.style.opacity = opacity;
          prev.opacity = opacity;
        }
        if (prev.pointerEvents !== pointerEvents) {
          card.style.pointerEvents = pointerEvents;
          prev.pointerEvents = pointerEvents;
        }
        if (prev.zIndex !== zIndex) {
          card.style.zIndex = zIndex;
          prev.zIndex = zIndex;
        }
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
      refreshMaxScroll();
    }

    buildHelixTrigger();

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

        let rafId = 0;
        let lastX = 0;
        let lastY = 0;

        card.addEventListener('mousemove', (e) => {
          if (isMobileMode) return;
          lastX = e.clientX;
          lastY = e.clientY;
          if (rafId) return;

          rafId = requestAnimationFrame(() => {
            rafId = 0;
            const rect = card.getBoundingClientRect();
            const tiltX = (((lastY - rect.top) / rect.height) - 0.5) * -12;
            const tiltY = (((lastX - rect.left) / rect.width) - 0.5) * 12;
            glass.style.transform = `perspective(800px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-5px) scale(1.02)`;
          });
        });

        card.addEventListener('mouseleave', () => {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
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
// 5. MASTER TYPOGRAPHY (PURE COMPOSITOR HERO BLUR-IN + PRE-PROMOTED SECTIONS)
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
    const RESTING_GLOW = 'drop-shadow(0px 4px 20px rgba(56, 189, 248, 0.35))';

    // Wait for font swap + 2 compositor frames so first reveal never collides with WebGL startup
    function waitForHeroReady(cb) {
      let done = false;
      const launch = () => {
        if (done) return;
        done = true;
        requestAnimationFrame(() => requestAnimationFrame(cb));
      };
      const timeoutId = setTimeout(launch, 450);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          clearTimeout(timeoutId);
          launch();
        }).catch(() => {
          clearTimeout(timeoutId);
          launch();
        });
      } else {
        clearTimeout(timeoutId);
        launch();
      }
    }

    // Pre-promoted section blur-in: GPU layer created upfront, NEVER torn down on completion (zero snap!)
    function setupDesktopSectionHeading(container, { duration = 0.88, stagger = 0.11, yOffset = 26 } = {}) {
      const lines = container.querySelectorAll('.title-line');
      const targets = lines.length > 0 ? Array.from(lines) : [container];

      targets.forEach((el) => {
        const isHighlightSelf = el.classList.contains('highlight-text');
        gsap.set(el, {
          opacity: 0,
          y: yOffset,
          scale: 0.985,
          filter: isHighlightSelf ? `blur(13px) ${RESTING_GLOW}` : 'blur(13px)',
          willChange: 'transform, opacity, filter'
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 88%',
          once: true
        }
      });

      targets.forEach((el, idx) => {
        const isHighlightSelf = el.classList.contains('highlight-text');
        tl.to(
          el,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: isHighlightSelf ? `blur(0px) ${RESTING_GLOW}` : 'blur(0px)',
            duration,
            ease: 'power2.out'
          },
          idx * stagger
        );
      });
    }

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

    const heroBadge = document.querySelector('.hero-badge-wrap');
    const heroTitle = document.querySelector('.hero-title');
    const heroLines = heroTitle ? heroTitle.querySelectorAll('.title-line') : [];
    const heroTargets = heroTitle ? (heroLines.length > 0 ? Array.from(heroLines) : [heroTitle]) : [];
    const heroSubWords = document.querySelectorAll('.hero-subtitle .word');
    const heroButtons = document.querySelectorAll('.hero-actions > a');
    const heroScroll = document.querySelector('.hero-scroll');

    // On desktop, .hero-title .title-line is controlled purely by CSS @keyframes (zero JS conflict!)
    if (heroBadge) gsap.set(heroBadge, { opacity: 0 });
    if (isMobile && heroTargets.length > 0) gsap.set(heroTargets, { opacity: 0 });
    if (heroSubWords.length > 0) gsap.set(heroSubWords, { opacity: 0 });
    if (heroButtons.length > 0) gsap.set(heroButtons, { opacity: 0 });
    if (heroScroll) gsap.set(heroScroll, { opacity: 0 });

    function playHeroChoreography() {
      if (heroBadge) {
        gsap.fromTo(heroBadge,
          isMobile ? { opacity: 0, y: -10 } : { opacity: 0, y: -12, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            ...(isMobile ? {} : { scale: 1 }),
            duration: isMobile ? 0.55 : 0.65,
            delay: 0.04,
            ease: 'power2.out',
            onComplete: () => gsap.set(heroBadge, { clearProps: 'transform' })
          }
        );
      }

      if (heroTitle) {
        if (isMobile) {
          gsap.fromTo(heroTargets,
            { opacity: 0, y: 24, scale: 0.985 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.78,
              stagger: 0.13,
              delay: 0.10,
              ease: 'power3.out',
              onComplete: () => gsap.set(heroTargets, { clearProps: 'transform,filter' })
            }
          );
        } else {
          // Hand off directly to CSS GPU compositor @keyframes (no main-thread contention!)
          heroTitle.classList.add('is-hero-revealed');
        }
      }

      if (heroSubWords.length > 0) {
        gsap.fromTo(heroSubWords,
          { opacity: 0, y: '115%' },
          {
            opacity: 1,
            y: '0%',
            duration: isMobile ? 0.58 : 0.78,
            stagger: isMobile ? 0.01 : 0.015,
            delay: isMobile ? 0.30 : 0.28,
            ease: isMobile ? 'power3.out' : 'power2.out',
            onComplete: () => gsap.set(heroSubWords, { clearProps: 'transform,opacity' })
          }
        );
      }

      if (heroButtons.length > 0) {
        gsap.fromTo(heroButtons,
          { opacity: 0, y: 16, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: isMobile ? 0.65 : 0.60,
            stagger: 0.09,
            delay: isMobile ? 0.48 : 0.44,
            ease: isMobile ? 'power3.out' : 'power2.out',
            onComplete: () => gsap.set(heroButtons, { clearProps: 'transform,opacity' })
          }
        );
      }

      if (heroScroll) {
        gsap.fromTo(heroScroll,
          { opacity: 0, y: 10 },
          {
            opacity: 0.7,
            y: 0,
            duration: 0.62,
            delay: isMobile ? 0.75 : 0.68,
            ease: 'power2.out',
            onComplete: () => gsap.set(heroScroll, { clearProps: 'transform,opacity' })
          }
        );
      }
    }

    if (isMobile) {
      playHeroChoreography();
    } else {
      waitForHeroReady(playHeroChoreography);
    }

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
        if (isMobile) {
          const lines = headlineEl.querySelectorAll('.title-line');
          const targetElements = lines.length > 0 ? lines : [headlineEl];

          gsap.fromTo(targetElements,
            { opacity: 0, y: 22 },
            {
              scrollTrigger: {
                trigger: headlineEl,
                start: 'top 88%',
                once: true
              },
              opacity: 1,
              y: 0,
              duration: 0.62,
              stagger: lines.length > 0 ? 0.12 : 0,
              ease: 'power3.out',
              onComplete: () => gsap.set(targetElements, { clearProps: 'transform,filter' })
            }
          );
        } else {
          setupDesktopSectionHeading(headlineEl, {
            duration: 0.88,
            stagger: 0.11,
            yOffset: 26
          });
        }
      }
    });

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
              start: 'top 90%',
              once: true
            },
            opacity: 1,
            y: '0%',
            duration: isMobile ? 0.55 : 0.72,
            stagger: isMobile ? 0.008 : 0.013,
            ease: isMobile ? 'power3.out' : 'power2.out',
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
      // Pure GPU 3D corner docking (no filter blur fighting backdrop-filter glass!)
      const wave1TL = gsap.timeline({
        scrollTrigger: {
          trigger: grid,
          start: 'top 82%',
          once: true
        }
      });

      wave1TL
        .fromTo(cards[0],
          { x: -70, y: -28, rotateZ: -2.2, scale: 0.96, opacity: 0 },
          { x: 0, y: 0, rotateZ: 0, scale: 1, opacity: 1, duration: 0.72, ease: 'power2.out', onComplete: () => gsap.set(cards[0], { clearProps: 'transform' }) }
        )
        .fromTo(cards[1],
          { x: 70, y: -28, rotateZ: 2.2, scale: 0.96, opacity: 0 },
          { x: 0, y: 0, rotateZ: 0, scale: 1, opacity: 1, duration: 0.72, ease: 'power2.out', onComplete: () => gsap.set(cards[1], { clearProps: 'transform' }) },
          '-=0.58'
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
          { x: -70, y: 28, rotateZ: -2.2, scale: 0.96, opacity: 0 },
          { x: 0, y: 0, rotateZ: 0, scale: 1, opacity: 1, duration: 0.72, ease: 'power2.out', onComplete: () => gsap.set(cards[2], { clearProps: 'transform' }) }
        )
        .fromTo(cards[3],
          { x: 70, y: 28, rotateZ: 2.2, scale: 0.96, opacity: 0 },
          { x: 0, y: 0, rotateZ: 0, scale: 1, opacity: 1, duration: 0.72, ease: 'power2.out', onComplete: () => gsap.set(cards[3], { clearProps: 'transform' }) },
          '-=0.58'
        );
    } else {
      cards.forEach((card) => {
        gsap.fromTo(card,
          { y: 24, opacity: 0 },
          {
            scrollTrigger: {
              trigger: card,
              start: 'top 90%',
              once: true
            },
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power2.out',
            onComplete: () => gsap.set(card, { clearProps: 'transform' })
          }
        );
      });
    }

    if (isDesktop) {
      cards.forEach((card) => {
        let rafId = 0;
        let lastX = 0;
        let lastY = 0;

        card.addEventListener('mousemove', (e) => {
          lastX = e.clientX;
          lastY = e.clientY;
          if (rafId) return;

          rafId = requestAnimationFrame(() => {
            rafId = 0;
            const rect = card.getBoundingClientRect();
            const tiltX = (((lastY - rect.top) / rect.height) - 0.5) * -12;
            const tiltY = (((lastX - rect.left) / rect.width) - 0.5) * 12;
            card.style.transform = `perspective(800px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-6px) scale(1.02)`;
          });
        });

        card.addEventListener('mouseleave', () => {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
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
// 7. PROCESS WORKFLOW (MOBILE: LOCKED STICKY DECK | DESKTOP: S-CURVE)
// ==========================================================================
(function initProcessWorkflow() {
  function setupProcess() {
    const wrap = document.getElementById('process-s-flow-wrap');
    const svg = document.getElementById('process-s-svg');
    const pathGuide = document.getElementById('s-path-guide');
    const pathActive = document.getElementById('s-path-active');
    const arrow = document.getElementById('s-flow-arrow');
    const nodes = document.querySelectorAll('.process-node');

    if (!wrap || !svg || !pathGuide || !pathActive || !arrow || nodes.length < 4) return;

    // ------------------------------------------------------------------
    // MOBILE: Locked Native Sticky Stacked Deck (100% untouched)
    // ------------------------------------------------------------------
    if (window.innerWidth <= 768) {
      pathGuide.setAttribute('d', '');
      pathActive.setAttribute('d', '');
      arrow.style.opacity = '0';
      arrow.style.visibility = 'hidden';

      const nodeList = Array.from(nodes);
      let activeIdx = 0;

      const setActiveCard = (idx) => {
        nodeList.forEach((n, i) => n.classList.toggle('is-stack-active', i === idx));
      };
      setActiveCard(0);

      let ticking = false;
      const updateActiveStackCard = () => {
        ticking = false;
        const rootRem = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
        const baseTop = 4.9 * rootRem;
        const stepOffset = 3.3 * rootRem;

        let nextIdx = 0;
        for (let i = 0; i < nodeList.length; i++) {
          // getBoundingClientRect().top includes the CSS translateY(i * 3.3rem) offset
          const dockedTop = baseTop + i * stepOffset;
          if (nodeList[i].getBoundingClientRect().top <= dockedTop + 26) {
            nextIdx = i;
          }
        }
        if (nextIdx !== activeIdx) {
          activeIdx = nextIdx;
          setActiveCard(activeIdx);
        }
      };

      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateActiveStackCard);
        }
      }, { passive: true });
      window.addEventListener('resize', updateActiveStackCard, { passive: true });
      window.addEventListener('load', updateActiveStackCard, { passive: true });

      updateActiveStackCard();
      return;
    }

    // ------------------------------------------------------------------
    // DESKTOP: Butterfly Zig-Zag S-Curve + Comet Arrow
    // ------------------------------------------------------------------
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      setTimeout(setupProcess, 50);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    arrow.style.opacity = '0';
    arrow.style.visibility = 'hidden';
    arrow.innerHTML = `
      <circle cx="0" cy="0" r="18" fill="#38bdf8" opacity="0.14" />
      <circle cx="0" cy="0" r="11" fill="#38bdf8" opacity="0.32" />
      <circle cx="0" cy="0" r="6" fill="#38bdf8" opacity="0.85" />
      <circle cx="0" cy="0" r="3" fill="#ffffff" />
      <polygon points="-3,-6 8,0 -3,6 0,0" fill="#ffffff" opacity="0.95" />
    `;

    function generateDesktopButterflyPath() {
      if (window.innerWidth <= 768) {
        pathGuide.setAttribute('d', '');
        pathActive.setAttribute('d', '');
        return 0;
      }

      const wrapRect = wrap.getBoundingClientRect();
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

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const midX = (p0.x + p1.x) / 2;
        d += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }

      pathGuide.setAttribute('d', d);
      pathActive.setAttribute('d', d);

      const totalLength = pathActive.getTotalLength();
      pathActive.style.strokeDasharray = totalLength;
      pathActive.style.strokeDashoffset = totalLength;

      return totalLength;
    }

    let totalLen = generateDesktopButterflyPath();
    let lastWidth = window.innerWidth;
    let resizeTimer = null;

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        totalLen = generateDesktopButterflyPath();
      });
    }

    window.addEventListener('resize', () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        totalLen = generateDesktopButterflyPath();
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      }, 150);
    }, { passive: true });

    nodes.forEach((node) => {
      // Pure GPU glide — zero blur conflict with inner glass card
      gsap.fromTo(node,
        { opacity: 0, y: 28, scale: 0.97 },
        {
          scrollTrigger: {
            trigger: node,
            start: 'top 90%',
            once: true
          },
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          ease: 'power2.out',
          onComplete: () => gsap.set(node, { clearProps: 'transform' })
        }
      );
    });

    ScrollTrigger.create({
      trigger: nodes[0],
      endTrigger: nodes[3],
      start: 'center 55%',
      end: 'center 48%',
      scrub: 0.5,
      onUpdate: (self) => {
        if (!totalLen || window.innerWidth <= 768) {
          arrow.style.opacity = '0';
          arrow.style.visibility = 'hidden';
          return;
        }

        if (self.progress <= 0.015) {
          arrow.style.opacity = '0';
          arrow.style.visibility = 'hidden';
          pathActive.style.strokeDashoffset = totalLen;
          return;
        }

        const progress = gsap.utils.clamp(0, 1, self.progress);
        const curDist = totalLen * progress;
        pathActive.style.strokeDashoffset = totalLen - curDist;

        if (curDist > 8) {
          const pt = pathActive.getPointAtLength(curDist);
          const ptPrev = pathActive.getPointAtLength(Math.max(0, curDist - 4));
          const angle = Math.atan2(pt.y - ptPrev.y, pt.x - ptPrev.x) * (180 / Math.PI);

          arrow.setAttribute(
            'transform',
            `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angle.toFixed(1)})`
          );
          arrow.style.visibility = 'visible';
          arrow.style.opacity = '1';
        } else {
          arrow.style.opacity = '0';
          arrow.style.visibility = 'hidden';
        }
      }
    });

    const processCards = document.querySelectorAll('.process-node .process-card');
    processCards.forEach((card) => {
      let rafId = 0;
      let lastX = 0;
      let lastY = 0;

      card.addEventListener('mousemove', (e) => {
        lastX = e.clientX;
        lastY = e.clientY;
        if (rafId) return;

        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const rect = card.getBoundingClientRect();
          const tiltX = (((lastY - rect.top) / rect.height) - 0.5) * -12;
          const tiltY = (((lastX - rect.left) / rect.width) - 0.5) * 12;
          card.style.transform = `perspective(800px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-6px) scale(1.02)`;
        });
      });

      card.addEventListener('mouseleave', () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        card.style.transform = '';
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupProcess);
  } else {
    setupProcess();
  }
})();

// ==========================================================================
// 8. ABOUT CARDS & FAQ ENTRANCE
// ==========================================================================
(function initSectionReveals() {
  function setup() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const aboutCards = document.querySelectorAll('.about-card');
    const aboutGrid = document.getElementById('about-cards-grid');
    if (aboutGrid && aboutCards.length > 0) {
      gsap.fromTo(aboutCards,
        { y: 26, opacity: 0, scale: 0.97 },
        {
          scrollTrigger: { trigger: aboutGrid, start: 'top 88%', once: true },
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          onComplete: () => gsap.set(aboutCards, { clearProps: 'transform' })
        }
      );
    }

    const faqItems = document.querySelectorAll('.faq-item');
    if (faqItems.length > 0) {
      gsap.from(faqItems, {
        scrollTrigger: { trigger: '.faq-list', start: 'top 88%', once: true },
        y: 22,
        opacity: 0,
        duration: 0.62,
        stagger: 0.07,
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

        setTimeout(() => {
          refreshMaxScroll();
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        }, 360);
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
// 10. WEB3FORMS DIRECT INQUIRY, CONFIRMATION CARD & AUTO-GROW TEXTAREA
// ==========================================================================
(function initDirectContact() {
  function setupContact() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('btn-send-transmission');
    const successCard = document.getElementById('form-success-card');
    const successText = document.getElementById('form-success-text');
    const sendAnotherBtn = document.getElementById('btn-send-another');
    const messageInput = document.getElementById('client-message');

    // Smooth auto-grow project description textarea
    const autoGrow = () => {
      if (!messageInput) return;
      const prevH = messageInput.offsetHeight;
      messageInput.style.height = 'auto';
      const maxH = 260;
      const nextH = Math.min(maxH, Math.max(112, messageInput.scrollHeight));
      messageInput.style.height = `${nextH}px`;
      messageInput.style.overflowY = messageInput.scrollHeight > maxH ? 'auto' : 'hidden';
      if (Math.abs(nextH - prevH) > 2) {
        refreshMaxScroll();
      }
    };

    if (messageInput) {
      messageInput.addEventListener('input', autoGrow);
      autoGrow();
    }

    const syncScrollHeight = () => {
      refreshMaxScroll();
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    };

    const showFallbackError = (message) => {
      if (feedback) {
        feedback.style.color = '#fb7185';
        feedback.innerHTML = `${message} <a href="mailto:lumifexstudio@gmail.com" class="form-fallback-link">Email directly</a> or <a href="https://wa.me/919899452192" target="_blank" rel="noopener noreferrer" class="form-fallback-link">WhatsApp ↗</a>`;
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Send Project Message ✦</span>';
      }
    };

    if (sendAnotherBtn && form && successCard) {
      sendAnotherBtn.addEventListener('click', () => {
        successCard.hidden = true;
        form.hidden = false;
        if (feedback) feedback.textContent = '';
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Send Project Message ✦</span>';
        }
        autoGrow();
        syncScrollHeight();
      });
    }

    window.submitTransmission = async function () {
      if (!form || !feedback || !submitBtn) return;

      const accessKeyEl = document.getElementById('web3forms-key');
      const accessKey = accessKeyEl ? accessKeyEl.value.trim() : '';
      const name = document.getElementById('client-name').value.trim();
      const email = document.getElementById('client-email').value.trim();
      const budgetEl = document.getElementById('client-budget');
      const budget = budgetEl ? budgetEl.value.trim() : '';
      const msg = messageInput ? messageInput.value.trim() : '';

      if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
        showFallbackError('Form setup pending — please');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Sending Message...</span>';
      feedback.textContent = '';

      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            access_key: accessKey,
            from_name: 'Lumifex Studio Portfolio',
            subject: `New Project Inquiry from ${name}`,
            name,
            email,
            replyto: email,
            budget: budget || 'Not specified',
            message: msg
          })
        });

        const data = await res.json();

        if (res.ok && data && data.success) {
          const firstName = name.split(/\s+/)[0] || '';
          if (successText) {
            successText.textContent = `Thanks${firstName ? `, ${firstName}` : ''}! I've received your project details and usually reply within 1–2 hours.`;
          }
          form.reset();
          autoGrow();

          if (successCard) {
            form.hidden = true;
            successCard.hidden = false;
            if (typeof gsap !== 'undefined') {
              gsap.fromTo(
                successCard,
                { opacity: 0, y: 14, scale: 0.98 },
                { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out', clearProps: 'transform' }
              );
            }
          } else {
            feedback.style.color = '#34d399';
            feedback.textContent = "Message received! I'll reply within 1–2 hours.";
            submitBtn.innerHTML = '<span>Message Received ✓</span>';
          }
          syncScrollHeight();
        } else {
          showFallbackError('Could not send right now. Please');
        }
      } catch (_) {
        showFallbackError('Network issue. Please');
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupContact);
  } else {
    setupContact();
  }
})();

// ==========================================================================
// 11. 3D MAGNETIC BUTTON TILT (DESKTOP FINE POINTER ONLY, RAF-BATCHED)
// ==========================================================================
(function initTilt() {
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    return;
  }

  const btns = document.querySelectorAll('.btn-connect, .btn-hero-primary, .btn-hero-secondary, .btn-send-transmission');
  btns.forEach((btn) => {
    let resetTimer = null;
    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

    btn.addEventListener('mousemove', (e) => {
      clearTimeout(resetTimer);
      btn.style.transition = '';
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafId) return;

      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const rect = btn.getBoundingClientRect();
        const x = lastX - rect.left - rect.width / 2;
        const y = lastY - rect.top - rect.height / 2;
        btn.style.transform = `perspective(500px) rotateX(${-(y / (rect.height / 2)) * 10}deg) rotateY(${(x / (rect.width / 2)) * 10}deg) translate3d(${x * 0.08}px, ${y * 0.08}px, 0)`;
      });
    });

    btn.addEventListener('mouseleave', () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      btn.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)';
      btn.style.transform = '';
      resetTimer = setTimeout(() => {
        btn.style.transition = '';
      }, 360);
    });
  });
})();
