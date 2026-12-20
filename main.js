/* ==========================================================================
   LUMIFEX — MASTER APPLICATION ENGINE (VISUVATE 60-120 FPS FLUID MOTION)
   Developer: Shivam Mishra
   Lenis Smooth Scroll + Cosmic Wave Blur-In + 3D Helical Staircase
   ========================================================================== */

import { Universe } from './universe/universe.js';

window.CONTACT = {
  name: "Shivam Mishra",
  email: "8hivammishra8@gmail.com",
  whatsapp: "919899452192",
  instagram: "shivam.0nyx"
};

// ==========================================================================
// 1. LENIS SMOOTH SCROLL ENGINE (60-120 FPS MOMENTUM PHYSICS)
// ==========================================================================
let lenisInstance = null;
(function initSmoothScroll() {
  if (typeof Lenis !== 'undefined') {
    lenisInstance = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5
    });

    function raf(time) {
      lenisInstance.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    if (typeof ScrollTrigger !== 'undefined') {
      lenisInstance.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }
  }
})();

// ==========================================================================
// 2. 3D UNIVERSE ENGINE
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
// 3. CAMERA FLIGHT PROGRESS (TIED TO SCROLL)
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

// ==========================================================================
// 4. VISUVATE DOCK MORPHING & ACTIVE NAV TRACKING
// ==========================================================================
(function initSmartNav() {
  function setupNav() {
    const header = document.getElementById('site-header');
    const navLinks = document.getElementById('nav-links');
    const activeLine = document.getElementById('nav-active-line');
    if (!header || typeof ScrollTrigger === 'undefined') return;

    ScrollTrigger.create({
      trigger: "#hero",
      start: "center top",
      onEnter: () => header.classList.add('is-scrolled'),
      onLeaveBack: () => header.classList.remove('is-scrolled')
    });

    if (activeLine && navLinks) {
      const navItems = navLinks.querySelectorAll('.nav-item');
      // Tracks all 4 sections seamlessly:
      const sections = ['about', 'works', 'skills', 'contact'];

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
// 5. KINETIC WORD REVEAL (HERO & ABOUT TEXT)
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
// 6. FOUR OBSIDIAN GLASS CARDS ENTRANCE (ABOUT)
// ==========================================================================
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
// 7. VISUVATE 3D HELICAL STAIRCASE (WORKS)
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
    const stepAngle = (Math.PI * 2) / 6.5; 
    const radius = 430;
    const stepHeight = 210;
    const topOffset = -20; 

    function updateHelix(progress) {
      const currentScrollAngle = progress * (stepAngle * (totalCards - 1));
      const currentScrollY = progress * (stepHeight * (totalCards - 1));

      cards.forEach((card, i) => {
        const theta = (i * stepAngle) - currentScrollAngle;
        const x = Math.sin(theta) * radius;
        const z = Math.cos(theta) * radius;
        const y = (i * stepHeight) - currentScrollY + topOffset;

        const rotY = -(theta * (180 / Math.PI)) * 0.45;
        const rotX = 5;
        const rotZ = Math.sin(theta) * -3;

        const depthFactor = (z + radius) / (2 * radius);
        const opacity = gsap.utils.clamp(0.2, 1.0, 0.2 + depthFactor * 0.8);
        const scale = gsap.utils.clamp(0.75, 1.02, 0.75 + depthFactor * 0.27);

        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(2);
        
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

// ==========================================================================
// 8. SKILLS SECTION: COSMIC WAVE BLUR-IN (DIAGONAL ZERO-G CASCADE)
// ==========================================================================
(function initSkillsWaveReveal() {
  function setupSkills() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const categories = document.querySelectorAll('.skill-category');
    const section = document.getElementById('skills');
    if (!section || categories.length === 0) return;

    categories.forEach((cat, catIdx) => {
      const cards = cat.querySelectorAll('.skill-card');
      const totalInCat = cards.length;

      cards.forEach((card, i) => {
        // DIAGONAL WAVE MATH:
        // Right-most cards start from DEEPER bottom (y: 85px), left-most from (y: 40px)
        const waveProgress = i / Math.max(1, totalInCat - 1); // 0 (left) to 1 (right)
        const yStart = 40 + waveProgress * 48; // Up to 88px deep for right side!

        gsap.fromTo(card, 
          {
            opacity: 0,
            filter: "blur(16px)",
            y: yStart,
            scale: 0.92
          },
          {
            scrollTrigger: {
              trigger: cat,
              start: "top 82%",
              once: true
            },
            opacity: 1,
            filter: "blur(0px)",
            y: 0,
            scale: 1,
            duration: 0.95,
            delay: (totalInCat - 1 - i) * 0.07 + catIdx * 0.12, // Right cards emerge first, cascaded!
            ease: "power3.out",
            onComplete: () => {
              gsap.set(card, { clearProps: "filter" });
            }
          }
        );
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupSkills);
  } else {
    setupSkills();
  }
})();

// ==========================================================================
// 9. 3D MAGNETIC BUTTON TILT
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
// ==========================================================================
// 10. COSMIC CONTACT GATEWAY (INTERACTIVE WARP EXPANSION CONTROLLER)
// ==========================================================================
(function initContactGateway() {
  function setupGateway() {
    const launchBtn = document.getElementById('btn-portal-launch');
    const closeBtn = document.getElementById('btn-terminal-close');
    const portalWrap = document.getElementById('contact-portal-wrap');
    const terminalWrap = document.getElementById('contact-terminal-wrap');
    const copyMailBtn = document.getElementById('btn-copy-mail');
    const copyText = document.getElementById('copy-btn-text');

    if (!launchBtn || !terminalWrap || !portalWrap) return;

    // 1. OPEN TERMINAL WITH 3D HYPERDRIVE WARP
    launchBtn.addEventListener('click', () => {
      gsap.to(portalWrap, {
        scale: 0.8,
        opacity: 0,
        duration: 0.5,
        ease: "power2.in",
        onComplete: () => {
          portalWrap.style.display = 'none';
          terminalWrap.style.display = 'block';

          gsap.fromTo(terminalWrap,
            { scale: 0.92, opacity: 0, y: 40 },
            { scale: 1, opacity: 1, y: 0, duration: 0.65, ease: "power3.out" }
          );
        }
      });
    });

    // 2. CLOSE TERMINAL BACK TO PORTAL
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        gsap.to(terminalWrap, {
          scale: 0.92,
          opacity: 0,
          y: 20,
          duration: 0.45,
          ease: "power2.in",
          onComplete: () => {
            terminalWrap.style.display = 'none';
            portalWrap.style.display = 'flex';

            gsap.fromTo(portalWrap,
              { scale: 0.8, opacity: 0 },
              { scale: 1, opacity: 1, duration: 0.6, ease: "power3.out" }
            );
          }
        });
      });
    }

    // 3. 1-CLICK COPY EMAIL UTILITY WITH VISUAL CONFIRMATION
    if (copyMailBtn && copyText) {
      copyMailBtn.addEventListener('click', () => {
        navigator.clipboard.writeText("lumifexstudio@gmail.com").then(() => {
          copyText.textContent = "Copied! ✓";
          copyMailBtn.style.background = "#10b981";
          copyMailBtn.style.borderColor = "#10b981";

          setTimeout(() => {
            copyText.textContent = "Copy";
            copyMailBtn.style.background = "";
            copyMailBtn.style.borderColor = "";
          }, 2200);
        });
      });
    }

    // 4. SUBMIT TRANSMISSION FEEDBACK
    window.submitTransmission = function() {
      const feedback = document.getElementById('form-feedback');
      const submitBtn = document.getElementById('btn-send-transmission');
      const name = document.getElementById('client-name').value;
      const email = document.getElementById('client-email').value;
      const msg = document.getElementById('client-message').value;

      if (!feedback || !submitBtn) return;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Transmitting...</span>';

      // Open email client with pre-filled content safely
      const mailtoUrl = `mailto:lumifexstudio@gmail.com?subject=Project Inquiry from ${encodeURIComponent(name)}&body=${encodeURIComponent(msg)}%0A%0AClient Email: ${encodeURIComponent(email)}`;
      window.location.href = mailtoUrl;

      setTimeout(() => {
        feedback.style.color = '#38bdf8';
        feedback.textContent = 'Transmission initialized! Opening your email client...';
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Transmission Sent ✓</span>';
      }, 800);
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupGateway);
  } else {
    setupGateway();
  }
})();
