/* ==========================================================================
   LUMIFEX — MASTER APPLICATION ENGINE (60-120 FPS FLUID MOTION)
   Smooth Hero Morphing Dock + Refined 3D Helical Spiral Showcase
   ========================================================================== */

import { Universe } from './universe/universe.js';

// Global Contact Details
window.CONTACT = {
  name: "Shivam Mishra",
  email: "8hivammishra8@gmail.com",
  whatsapp: "919899452192",
  instagram: "shivam.0nyx"
};

// ==========================================================================
// 1. START 3D UNIVERSE ENGINE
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
// 2. 3D CAMERA SPACE FLIGHT ON SCROLL
// ==========================================================================
(function initSpaceFlight() {
  function setupFlight() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      setTimeout(setupFlight, 50);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.create({
      trigger: "body",
      start: "top top",
      end: "bottom bottom",
      scrub: 1.2,
      onUpdate: (self) => {
        if (window.UNIVERSE && window.UNIVERSE.setScrollProgress) {
          window.UNIVERSE.setScrollProgress(self.progress, self.getVelocity());
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupFlight);
  } else {
    setupFlight();
  }
})();

// ==========================================================================
// 3. TRUE VISUVATE MORPHING DOCK (SMOOTH SCROLL TRANSITION)
// ==========================================================================
(function initSmartNav() {
  function setupNav() {
    const header = document.getElementById('site-header');
    const navLinks = document.getElementById('nav-links');
    const activeLine = document.getElementById('nav-active-line');
    if (!header || typeof ScrollTrigger === 'undefined') return;

    // Smooth Morph: Hero से निकलते वक्त ही नज़ाकत से पिल बनेगा (No sudden snap at 40px!)
    ScrollTrigger.create({
      trigger: "#hero",
      start: "top+=120 top",
      onEnter: () => header.classList.add('is-scrolled'),
      onLeaveBack: () => header.classList.remove('is-scrolled')
    });

    // Active indicator line tracking
    if (activeLine && navLinks) {
      const navItems = navLinks.querySelectorAll('.nav-item');
      const sections = ['about', 'works'];

      sections.forEach(id => {
        const sec = document.getElementById(id);
        const link = navLinks.querySelector(`[data-nav="${id}"]`);
        if (!sec || !link) return;

        ScrollTrigger.create({
          trigger: sec,
          start: "top 45%",
          end: "bottom 45%",
          onEnter: () => updateLine(link),
          onEnterBack: () => updateLine(link)
        });
      });

      function updateLine(link) {
        navItems.forEach(i => i.classList.remove('is-active'));
        link.classList.add('is-active');
        const rect = link.getBoundingClientRect();
        const parentRect = navLinks.getBoundingClientRect();
        gsap.to(activeLine, {
          x: rect.left - parentRect.left,
          width: rect.width,
          scaleX: 1,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto"
        });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupNav);
  } else {
    setupNav();
  }
})();

// ==========================================================================
// 4. KINETIC WORD REVEAL (HERO & ABOUT TEXT)
// ==========================================================================
(function initWordReveal() {
  if (typeof gsap === 'undefined') return;

  function splitWords(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent;
      if (!text || text.trim() === '') return;
      const fragment = document.createDocumentFragment();
      const tokens = text.split(/(\s+)/);

      tokens.forEach(token => {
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
      if (node.tagName === 'SCRIPT' || node.tagName === 'SVG') return;
      Array.from(node.childNodes).forEach(child => splitWords(child));
    }
  }

  const heroTitle = document.querySelector('.hero-title');
  const heroSub = document.querySelector('.hero-subtitle');
  const aboutHeadline = document.querySelector('.about-headline');
  const aboutPs = document.querySelectorAll('.about-p');

  if (heroTitle) splitWords(heroTitle);
  if (heroSub) splitWords(heroSub);
  if (aboutHeadline) splitWords(aboutHeadline);
  aboutPs.forEach(p => splitWords(p));

  const heroWords = document.querySelectorAll('.hero-title .word, .hero-subtitle .word');
  if (heroWords.length > 0) {
    gsap.fromTo(heroWords, 
      { opacity: 0, y: "115%" },
      {
        opacity: 1,
        y: "0%",
        duration: 0.85,
        ease: "power3.out",
        stagger: 0.035,
        delay: 0.2,
        onComplete: () => {
          gsap.set(heroWords, { clearProps: "transform,opacity" });
        }
      }
    );
  }

  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    const aboutWords = document.querySelectorAll('.about-headline .word, .about-p .word');
    if (aboutWords.length > 0) {
      gsap.fromTo(aboutWords,
        { opacity: 0, y: "115%" },
        {
          opacity: 1,
          y: "0%",
          duration: 0.85,
          ease: "power3.out",
          stagger: 0.02,
          scrollTrigger: {
            trigger: "#about",
            start: "top 75%",
            once: true
          },
          onComplete: () => {
            gsap.set(aboutWords, { clearProps: "transform,opacity" });
          }
        }
      );
    }
  }
})();

// ==========================================================================
// 5. FOUR GLASS CARDS ENTRANCE (ABOUT SECTION REVEAL)
// ==========================================================================
(function initCards() {
  function setupCards() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const cards = document.querySelectorAll('.about-card');
    const grid = document.getElementById('about-cards-grid');
    if (!grid || cards.length === 0) return;

    // Staggered Slide-Up + Fade-In Reveal on Scroll
    gsap.fromTo(cards, 
      { 
        y: 60, 
        opacity: 0,
        scale: 0.96 
      },
      {
        scrollTrigger: {
          trigger: grid,
          start: "top 85%",
          once: true
        },
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.85,
        stagger: 0.15,
        ease: "power3.out"
      }
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupCards);
  } else {
    setupCards();
  }
})();

// ==========================================================================
// 6. VISUVATE 3D HELICAL STAIRCASE (PERFECT CURVE, ZERO OVERLAP, 60 FPS)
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

    // Mobile fallback handled gracefully
    if (window.innerWidth <= 900) return;

    const totalCards = cards.length;
    // Spaced out along a graceful spiral staircase
    const angleStep = (Math.PI * 1.6) / totalCards; 

    // Balanced 3D Helix Dimensions (Spacious & Clean)
    const radiusX = 480;       // Smooth horizontal orbit curve
    const radiusZ = 340;       // Controlled depth so cards don't blow up in face
    const verticalPitch = 240; // Proper height gap so cards NEVER overlap!

    function updateHelix(progress) {
      // Rotation angle tied gracefully to scroll progress
      const scrollAngle = progress * (angleStep * (totalCards - 1));
      const scrollYOffset = progress * (verticalPitch * (totalCards - 1));

      cards.forEach((card, i) => {
        const theta = (i * angleStep) - scrollAngle;
        const x = Math.sin(theta) * radiusX;
        const z = Math.cos(theta) * radiusZ;
        
        // Helical staircase vertical steps
        const baseY = (i - 1) * verticalPitch;
        const y = baseY - scrollYOffset;

        // Camera-facing dynamic banking: Cards stay readable, elegant tilt
        const rotY = -Math.sin(theta) * 28;
        const rotX = -Math.cos(theta) * 8;
        const rotZ = -Math.sin(theta) * 4;

        // Depth calculations: Front card is glowing and focused, background cards soften
        const depthFactor = (z + radiusZ) / (2 * radiusZ); // 0 (far) to 1 (near)
        const opacity = gsap.utils.clamp(0.25, 1.0, 0.25 + depthFactor * 0.75);
        const scale = gsap.utils.clamp(0.78, 1.0, 0.78 + depthFactor * 0.22);

        // Hardware-accelerated 3D Transform
        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(2);
        
        // Front-most card is easily clickable, back cards don't block mouse
        card.style.pointerEvents = depthFactor > 0.65 ? 'auto' : 'none';
        card.style.zIndex = Math.round(depthFactor * 100);
      });
    }

    // Initialize layout at progress 0
    updateHelix(0);

    // Pin works section for a smooth, cinematic scroll journey
    ScrollTrigger.create({
      trigger: worksSection,
      start: "top top",
      end: `+=${Math.max(2600, totalCards * 550)}`,
      pin: true,
      scrub: 1.0,
      onUpdate: (self) => {
        updateHelix(self.progress);
      }
    });

    // 3D Spatial Mouse Parallax
    stage.addEventListener('mousemove', (e) => {
      const rect = stage.getBoundingClientRect();
      const mx = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const my = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);

      gsap.to(helixContainer, {
        rotateY: mx * 7,
        rotateX: -my * 5,
        duration: 0.6,
        ease: "power2.out",
        overwrite: "auto"
      });
    });

    stage.addEventListener('mouseleave', () => {
      gsap.to(helixContainer, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.8,
        ease: "power2.out",
        overwrite: "auto"
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupHelix);
  } else {
    setupHelix();
  }
})();

// ==========================================================================
// 7. 3D MAGNETIC BUTTON TILT
// ==========================================================================
(function initTilt() {
  const btns = document.querySelectorAll('.btn-connect, .btn-hero-primary, .btn-hero-secondary');
  btns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `perspective(500px) rotateX(${-(y / (rect.height / 2)) * 10}deg) rotateY(${(x / (rect.width / 2)) * 10}deg) translate3d(${x * 0.08}px, ${y * 0.08}px, 0)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'perspective(500px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
      btn.style.transition = 'transform 0.35s ease';
      setTimeout(() => { btn.style.transition = ''; }, 350);
    });
  });
})();
