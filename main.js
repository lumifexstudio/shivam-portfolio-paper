/* ==========================================================================
   LUMIFEX — MASTER APPLICATION ENGINE (VISUVATE 60-120 FPS FLUID MOTION)
   Developer: Shivam Mishra
   Zero-G Floating 3D Console + Holographic Glare + Dual Typography
   ========================================================================== */

import { Universe } from './universe/universe.js';

window.CONTACT = {
  name: "Shivam Mishra",
  email: "lumifexstudio@gmail.com",
  whatsapp: "919899452192",
  instagram: "lumifexstudio"
};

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
// 2. BULLETPROOF UNIVERSAL SCROLL-TO-ZOOM ENGINE (HERO TO CONTACT)
// ==========================================================================
(function initUniversalFlight() {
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

  if (typeof Lenis !== 'undefined') {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95
    });

    function raf(time) {
      lenis.raf(time);
      updateFlight();
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    if (typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
    }
  } else {
    function loop() {
      updateFlight();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }
})();

// ==========================================================================
// 3. ULTRA-RESPONSIVE NAV SCROLLSPY (ABOUT ➔ WORKS ➔ SKILLS ➔ CONTACT)
// ==========================================================================
(function initSmartNav() {
  function setupNav() {
    const header = document.getElementById('site-header');
    const navLinks = document.getElementById('nav-links');
    const activeLine = document.getElementById('nav-active-line');
    if (!header || !navLinks) return;

    const navItems = navLinks.querySelectorAll('.nav-item');
    const sections = ['about', 'works', 'skills', 'contact'];
    let currentActiveId = null;

    function setIndicator(link) {
      if (!activeLine || !link) return;
      navItems.forEach(i => i.classList.remove('is-active'));
      link.classList.add('is-active');

      const linkRect = link.getBoundingClientRect();
      const parentRect = navLinks.getBoundingClientRect();

      gsap.to(activeLine, {
        x: linkRect.left - parentRect.left,
        width: linkRect.width,
        scaleX: 1,
        duration: 0.35,
        ease: "power2.out",
        overwrite: "auto"
      });
    }

    function clearIndicator() {
      if (!activeLine) return;
      navItems.forEach(i => i.classList.remove('is-active'));
      gsap.to(activeLine, {
        scaleX: 0,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto"
      });
      currentActiveId = null;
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

      const viewTrigger = window.innerHeight * 0.45;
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

    window.addEventListener('scroll', checkNavScroll, { passive: true });
    window.addEventListener('resize', checkNavScroll, { passive: true });
    checkNavScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupNav);
  } else {
    setupNav();
  }
})();

// ==========================================================================
// 4. DUAL TYPOGRAPHY ENGINE (HERO, ABOUT & SKILLS FULLY SYNCED)
//    BIG HEADINGS = CINEMATIC BLUR-IN
//    SMALL SUB-LINES = KINETIC ROLLING WORDS
// ==========================================================================
(function initDualTypography() {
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

  const heroSub = document.querySelector('.hero-subtitle');
  const aboutPs = document.querySelectorAll('.about-p');
  const skillsSub = document.querySelector('.skills-subline');

  if (heroSub) splitWords(heroSub);
  aboutPs.forEach(p => splitWords(p));
  if (skillsSub) splitWords(skillsSub);

  // --- A. HERO SECTION ENTRANCE ---
  const heroLines = document.querySelectorAll('.hero-title .title-line');
  if (heroLines.length > 0) {
    gsap.fromTo(heroLines,
      {
        opacity: 0,
        filter: "blur(18px)",
        y: 40,
        scale: 0.98
      },
      {
        opacity: 1,
        filter: "blur(0px)",
        y: 0,
        scale: 1,
        duration: 1.15,
        stagger: 0.18,
        delay: 0.2,
        ease: "power3.out",
        onComplete: () => {
          gsap.set(heroLines, { clearProps: "filter" });
        }
      }
    );
  }

  const heroSubWords = document.querySelectorAll('.hero-subtitle .word');
  if (heroSubWords.length > 0) {
    gsap.fromTo(heroSubWords, 
      { opacity: 0, y: "115%" },
      {
        opacity: 1,
        y: "0%",
        duration: 0.85,
        ease: "power3.out",
        stagger: 0.025,
        delay: 0.55,
        onComplete: () => {
          gsap.set(heroSubWords, { clearProps: "transform,opacity" });
        }
      }
    );
  }

  // --- B. ABOUT SECTION ON SCROLL ---
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    const aboutHeadline = document.querySelector('.about-headline');
    if (aboutHeadline) {
      gsap.fromTo(aboutHeadline,
        {
          opacity: 0,
          filter: "blur(18px)",
          y: 40,
          scale: 0.98
        },
        {
          scrollTrigger: {
            trigger: "#about",
            start: "top 75%",
            once: true
          },
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          scale: 1,
          duration: 1.1,
          ease: "power3.out",
          onComplete: () => {
            gsap.set(aboutHeadline, { clearProps: "filter" });
          }
        }
      );
    }

    const aboutWords = document.querySelectorAll('.about-p .word');
    if (aboutWords.length > 0) {
      gsap.fromTo(aboutWords,
        { opacity: 0, y: "115%" },
        {
          opacity: 1,
          y: "0%",
          duration: 0.85,
          ease: "power3.out",
          stagger: 0.018,
          scrollTrigger: {
            trigger: ".about-right",
            start: "top 78%",
            once: true
          },
          onComplete: () => {
            gsap.set(aboutWords, { clearProps: "transform,opacity" });
          }
        }
      );
    }

    // --- C. SKILLS SECTION ON SCROLL ---
    const skillsHeader = document.querySelector('.skills-header');
    const skillsHeadline = document.querySelector('.skills-headline');
    const skillsWords = document.querySelectorAll('.skills-subline .word');

    if (skillsHeader) {
      if (skillsHeadline) {
        gsap.fromTo(skillsHeadline,
          {
            opacity: 0,
            filter: "blur(18px)",
            y: 40,
            scale: 0.98
          },
          {
            scrollTrigger: {
              trigger: skillsHeader,
              start: "top 82%",
              once: true
            },
            opacity: 1,
            filter: "blur(0px)",
            y: 0,
            scale: 1,
            duration: 1.1,
            ease: "power3.out",
            onComplete: () => {
              gsap.set(skillsHeadline, { clearProps: "filter" });
            }
          }
        );
      }

      if (skillsWords.length > 0) {
        gsap.fromTo(skillsWords,
          { opacity: 0, y: "115%" },
          {
            scrollTrigger: {
              trigger: skillsHeader,
              start: "top 82%",
              once: true
            },
            opacity: 1,
            y: "0%",
            duration: 0.85,
            stagger: 0.018,
            delay: 0.25,
            ease: "power3.out",
            onComplete: () => {
              gsap.set(skillsWords, { clearProps: "transform,opacity" });
            }
          }
        );
      }
    }
  }
})();

// ==========================================================================
// 5. FOUR OBSIDIAN GLASS CARDS ENTRANCE (ABOUT)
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
// 6. VISUVATE 3D HELICAL STAIRCASE & HOLOGRAPHIC CARD GLARE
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

    // Interactive 3D Card Hover Tilt & Holographic Light Reflection
    cards.forEach(card => {
      const glass = card.querySelector('.helix-card-glass');
      if (!glass) return;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const xPct = (x / rect.width) * 100;
        const yPct = (y / rect.height) * 100;

        const tiltX = ((y / rect.height) - 0.5) * -12;
        const tiltY = ((x / rect.width) - 0.5) * 12;

        glass.style.setProperty('--glare-x', `${xPct.toFixed(1)}%`);
        glass.style.setProperty('--glare-y', `${yPct.toFixed(1)}%`);
        glass.style.setProperty('--glare-opacity', '1');

        glass.style.transform = `perspective(800px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-5px) scale(1.02)`;
      });

      card.addEventListener('mouseleave', () => {
        glass.style.transform = '';
        glass.style.setProperty('--glare-opacity', '0');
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
// 7. SKILLS SECTION: COSMIC WAVE BLUR-IN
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
        const waveProgress = i / Math.max(1, totalInCat - 1);
        const yStart = 40 + waveProgress * 48;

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
            delay: (totalInCat - 1 - i) * 0.07 + catIdx * 0.12,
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
// 8. COSMIC CONTACT GATEWAY (ZERO-G 3D CONSOLE TILT + SHOCKWAVE REVEAL)
// ==========================================================================
(function initContactGateway() {
  function setupGateway() {
    const launchBtn = document.getElementById('btn-portal-launch');
    const orb = document.getElementById('pocket-galaxy-orb');
    const shockwave = document.getElementById('orb-shockwave');
    const closeBtn = document.getElementById('btn-terminal-close');
    const portalWrap = document.getElementById('contact-portal-wrap');
    const terminalWrap = document.getElementById('contact-terminal-wrap');
    const copyMailBtn = document.getElementById('btn-copy-mail');
    const copyText = document.getElementById('copy-btn-text');
    const contactSection = document.getElementById('contact');

    if (!launchBtn || !terminalWrap || !portalWrap || !contactSection) return;

    // 1. Blur-In Scroll Reveal on Contact Section
    const revealItems = document.querySelectorAll('.contact-reveal-item');
    if (revealItems.length > 0 && typeof ScrollTrigger !== 'undefined') {
      gsap.fromTo(revealItems, 
        {
          opacity: 0,
          filter: "blur(14px)",
          y: 40,
          scale: 0.94
        },
        {
          scrollTrigger: {
            trigger: contactSection,
            start: "top 75%",
            once: true
          },
          opacity: 1,
          filter: "blur(0px)",
          y: 0,
          scale: 1,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
          onComplete: () => {
            gsap.set(revealItems, { clearProps: "filter" });
          }
        }
      );
    }

    // 2. 3D Magnetic Tilt on Pocket Galaxy Orb
    if (orb) {
      orb.addEventListener('mousemove', (e) => {
        const rect = orb.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
        const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
        gsap.to(orb, {
          rotateY: x * 22,
          rotateX: -y * 22,
          scale: 1.08,
          duration: 0.35,
          ease: "power2.out"
        });
      });

      orb.addEventListener('mouseleave', () => {
        gsap.to(orb, {
          rotateY: 0,
          rotateX: 0,
          scale: 1,
          duration: 0.6,
          ease: "power2.out"
        });
      });

      orb.addEventListener('click', triggerShockwaveOpen);
    }

    // 3. Shockwave Warp Launch
    launchBtn.addEventListener('click', triggerShockwaveOpen);

    function triggerShockwaveOpen() {
      if (shockwave) {
        gsap.fromTo(shockwave, 
          { scale: 0.8, opacity: 1 },
          { scale: 2.8, opacity: 0, duration: 0.6, ease: "power2.out" }
        );
      }

      gsap.to(portalWrap, {
        scale: 0.75,
        opacity: 0,
        filter: "blur(10px)",
        duration: 0.45,
        ease: "power2.in",
        onComplete: () => {
          portalWrap.style.display = 'none';
          terminalWrap.style.display = 'block';

          gsap.fromTo(terminalWrap,
            { scale: 0.9, opacity: 0, filter: "blur(14px)", y: 40 },
            { 
              scale: 1, 
              opacity: 1, 
              filter: "blur(0px)", 
              y: 0, 
              duration: 0.7, 
              ease: "power3.out",
              onComplete: () => {
                gsap.set(terminalWrap, { clearProps: "filter" });
              }
            }
          );
        }
      });
    }

    // 4. ZERO-G FLOATING 3D CONSOLE TILT (ELITE AGENCY PHYSICS)
    contactSection.addEventListener('mousemove', (e) => {
      // Only tilt when cockpit terminal is open and on desktop
      if (terminalWrap.style.display === 'none' || window.innerWidth <= 992) return;

      const rect = contactSection.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);

      gsap.to(terminalWrap, {
        rotateY: x * 7,
        rotateX: -y * 7,
        duration: 0.45,
        ease: "power2.out",
        overwrite: "auto"
      });
    });

    contactSection.addEventListener('mouseleave', () => {
      gsap.to(terminalWrap, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.8,
        ease: "power2.out",
        overwrite: "auto"
      });
    });

    // 5. Close Terminal Back to Orb
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        gsap.to(terminalWrap, {
          scale: 0.92,
          opacity: 0,
          filter: "blur(10px)",
          y: 20,
          rotateY: 0,
          rotateX: 0,
          duration: 0.4,
          ease: "power2.in",
          onComplete: () => {
            terminalWrap.style.display = 'none';
            portalWrap.style.display = 'flex';

            gsap.fromTo(portalWrap,
              { scale: 0.85, opacity: 0, filter: "blur(10px)" },
              { 
                scale: 1, 
                opacity: 1, 
                filter: "blur(0px)", 
                duration: 0.6, 
                ease: "power3.out",
                onComplete: () => {
                  gsap.set(portalWrap, { clearProps: "filter" });
                }
              }
            );
          }
        });
      });
    }

    // 6. 1-Click Copy Email with Visual Green Toast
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

    // 7. Direct Mailto Inquiry
    window.submitTransmission = function() {
      const feedback = document.getElementById('form-feedback');
      const submitBtn = document.getElementById('btn-send-transmission');
      const name = document.getElementById('client-name').value;
      const email = document.getElementById('client-email').value;
      const msg = document.getElementById('client-message').value;

      if (!feedback || !submitBtn) return;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Transmitting...</span>';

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

// ==========================================================================
// 9. 3D MAGNETIC BUTTON TILT
// ==========================================================================
(function initTilt() {
  const btns = document.querySelectorAll('.btn-connect, .btn-hero-primary, .btn-hero-secondary, .btn-portal-launch');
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
