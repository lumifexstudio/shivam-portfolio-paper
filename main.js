/* ==========================================================================
   LUMIFEX — MASTER APPLICATION ENGINE
   Gentle Hero Morph + True Helical Staircase Showcase
   ========================================================================== */

import { Universe } from './universe/universe.js';

window.CONTACT = {
  name: "Shivam Mishra",
  email: "8hivammishra8@gmail.com",
  whatsapp: "919899452192",
  instagram: "shivam.0nyx"
};

// 1. UNIVERSE ENGINE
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

// 2. CAMERA FLIGHT PROGRESS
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
      scrub: 1.0,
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

// 3. GENTLE NAVBAR MORPHING (NO RUSH, NO JERK)
(function initSmartNav() {
  function setupNav() {
    const header = document.getElementById('site-header');
    const navLinks = document.getElementById('nav-links');
    const activeLine = document.getElementById('nav-active-line');
    if (!header || typeof ScrollTrigger === 'undefined') return;

    // Smooth Morph: Triggers gracefully when hero scrolls halfway up
    ScrollTrigger.create({
      trigger: "#hero",
      start: "center top",
      onEnter: () => header.classList.add('is-scrolled'),
      onLeaveBack: () => header.classList.remove('is-scrolled')
    });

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

// 4. KINETIC WORD REVEAL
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

// 5. FOUR GLASS CARDS ENTRANCE
(function initCards() {
  function setupCards() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const cards = document.querySelectorAll('.about-card');
    const grid = document.getElementById('about-cards-grid');
    if (!grid || cards.length === 0) return;

    gsap.fromTo(cards, 
      { y: 50, opacity: 0, scale: 0.96 },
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
        stagger: 0.12,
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
// 6. TRUE 3D SPIRAL STAIRCASE (REVOLVING HELIX CAROUSEL)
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
    if (window.innerWidth <= 900) return;

    const totalCards = cards.length;
    // Each step is 55 degrees apart along the spiral staircase
    const stepAngle = (Math.PI * 2) / 6.5; 
    const radius = 440;       // Spiral cylinder radius
    const stepHeight = 220;   // Height difference between spiral steps
    const topOffset = 70;     // Starts comfortably BELOW the 'WORKS' header!

    function updateHelix(progress) {
      // Rotation of the entire spiral staircase as you scroll
      const currentScrollAngle = progress * (stepAngle * (totalCards - 1));
      const currentScrollY = progress * (stepHeight * (totalCards - 1));

      cards.forEach((card, i) => {
        // Spiral angle for this step
        const theta = (i * stepAngle) - currentScrollAngle;
        
        // Circular cylinder coordinates
        const x = Math.sin(theta) * radius;
        const z = Math.cos(theta) * radius;
        
        // Staircase step vertical position
        const y = (i * stepHeight) - currentScrollY + topOffset;

        // Realistic spiral tilt (steps bank gracefully along the cylinder tangent)
        const rotY = -(theta * (180 / Math.PI)) * 0.45;
        const rotX = 5;
        const rotZ = Math.sin(theta) * -3;

        // Front-focused lighting: Front card shines, distant steps recede
        const depthFactor = (z + radius) / (2 * radius); // 0 (back) to 1 (front)
        const opacity = gsap.utils.clamp(0.2, 1.0, 0.2 + depthFactor * 0.8);
        const scale = gsap.utils.clamp(0.75, 1.02, 0.75 + depthFactor * 0.27);

        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(2);
        
        // Only front-facing active card accepts clicks
        card.style.pointerEvents = depthFactor > 0.7 ? 'auto' : 'none';
        card.style.zIndex = Math.round(depthFactor * 100);
      });
    }

    updateHelix(0);

    ScrollTrigger.create({
      trigger: worksSection,
      start: "top top",
      end: `+=${Math.max(2800, totalCards * 600)}`,
      pin: true,
      scrub: 1.0,
      onUpdate: (self) => {
        updateHelix(self.progress);
      }
    });

    // 3D Mouse Parallax
    stage.addEventListener('mousemove', (e) => {
      const rect = stage.getBoundingClientRect();
      const mx = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const my = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);

      gsap.to(helixContainer, {
        rotateY: mx * 6,
        rotateX: -my * 4,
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

// 7. MAGNETIC BUTTON TILT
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
