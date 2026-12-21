/* ==========================================================================
   LUMIFEX — ORGANIC FLUID SMOKE / NEBULA GAS CURSOR ENGINE (60-120 FPS)
   Developer: Shivam Mishra
   Zero-Idle Smoke, Pre-rendered GPU Sprites, Natural Incense Vortices
   ========================================================================== */

(function initFluidSmokeCursor() {
  // Mobile / Touch devices par disable rakhein (Phones have no cursors)
  if (typeof window === 'undefined') return;
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;

  // 1. Create or bind Fullscreen Cursor Canvas
  let canvas = document.getElementById('cursor-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'cursor-canvas';
    document.body.appendChild(canvas);
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }, { passive: true });

  // 2. Pre-render 128x128 High-Performance Smoke Texture (Zero GPU Lag!)
  const spriteSize = 128;
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = spriteSize;
  spriteCanvas.height = spriteSize;
  const sCtx = spriteCanvas.getContext('2d');

  const grad = sCtx.createRadialGradient(
    spriteSize / 2, spriteSize / 2, 0,
    spriteSize / 2, spriteSize / 2, spriteSize / 2
  );
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.75)');       // Bright Inner Smoke Core
  grad.addColorStop(0.25, 'rgba(215, 240, 255, 0.45)');      // Velvety Soft White Smoke
  grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.18)');       // Cosmic Ice-Cyan Edge Tint
  grad.addColorStop(0.85, 'rgba(2, 132, 199, 0.05)');       // Dissolving Mist
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');                // Transparent Boundary
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, spriteSize, spriteSize);

  // 3. Mouse Coordinates & Motion Tracking
  let mouseX = -100;
  let mouseY = -100;
  let prevMouseX = -100;
  let prevMouseY = -100;
  let currentDotX = -100;
  let currentDotY = -100;
  let isHovering = false;
  let isMoving = false;
  let idleTimer = null;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (prevMouseX === -100) {
      prevMouseX = mouseX;
      prevMouseY = mouseY;
      currentDotX = mouseX;
      currentDotY = mouseY;
    }

    isMoving = true;
    clearTimeout(idleTimer);
    // Stop smoke emission after 60ms of resting (Maush shaant = zero smoke!)
    idleTimer = setTimeout(() => {
      isMoving = false;
    }, 60);
  }, { passive: true });

  // Magnetic Hover state on Interactive Elements
  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('a, button, [role="button"], .helix-card, .skill-card, #pocket-galaxy-orb');
    isHovering = !!target;
  }, { passive: true });

  // 4. Particle Pool for Smoke Puffs
  const particles = [];
  const maxParticles = 140;

  class SmokePuff {
    constructor(x, y, vx, vy, speed) {
      this.reset(x, y, vx, vy, speed);
    }

    reset(x, y, vx, vy, speed) {
      this.x = x;
      this.y = y;
      
      // Inherits smooth inertia from mouse drag
      const damping = 0.35;
      this.vx = vx * damping + (Math.random() - 0.5) * 0.8;
      this.vy = vy * damping + (Math.random() - 0.5) * 0.8;

      // Candle smoke curl vortices
      this.curlPhase = Math.random() * Math.PI * 2;
      this.curlSpeed = (Math.random() - 0.5) * 0.08;
      this.curlRadius = Math.random() * 0.6 + 0.3;

      this.size = Math.min(24, Math.max(8, speed * 0.75));
      this.maxSize = this.size * (Math.random() * 2.8 + 2.2);
      this.alpha = Math.min(0.48, 0.18 + speed * 0.015);
      this.decay = Math.random() * 0.014 + 0.012; // Gentle velvety fade
      this.rotation = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.02;
      this.alive = true;
    }

    update() {
      if (!this.alive) return;

      // Natural atmospheric curling physics
      this.curlPhase += this.curlSpeed;
      this.x += this.vx + Math.cos(this.curlPhase) * this.curlRadius;
      this.y += this.vy + Math.sin(this.curlPhase) * this.curlRadius;

      // Friction slows down the smoke as it plumes
      this.vx *= 0.94;
      this.vy *= 0.94;

      // Expanding smoke ring effect
      this.size += (this.maxSize - this.size) * 0.06;
      this.rotation += this.spin;
      this.alpha -= this.decay;

      if (this.alpha <= 0.005) {
        this.alive = false;
      }
    }

    draw(targetCtx) {
      if (!this.alive || this.alpha <= 0) return;

      targetCtx.save();
      targetCtx.globalAlpha = Math.max(0, this.alpha);
      targetCtx.translate(this.x, this.y);
      targetCtx.rotate(this.rotation);
      targetCtx.drawImage(
        spriteCanvas,
        -this.size / 2,
        -this.size / 2,
        this.size,
        this.size
      );
      targetCtx.restore();
    }
  }

  // 5. Main 60-120 FPS Render Loop
  let dotRadius = 4.5;
  let targetDotRadius = 4.5;

  function animate() {
    requestAnimationFrame(animate);

    ctx.clearRect(0, 0, width, height);

    // Calculate mouse velocity & distance
    const dx = mouseX - prevMouseX;
    const dy = mouseY - prevMouseY;
    const dist = Math.hypot(dx, dy);

    // ONLY EMIT SMOKE WHEN MOUSE IS MOVING (Shaant = Zero Smoke!)
    if (isMoving && dist > 1.2 && mouseX > 0 && mouseY > 0) {
      const spawnCount = Math.min(3, Math.max(1, Math.floor(dist * 0.15)));
      for (let i = 0; i < spawnCount; i++) {
        const interp = i / spawnCount;
        const spawnX = prevMouseX + dx * interp;
        const spawnY = prevMouseY + dy * interp;

        if (particles.length < maxParticles) {
          particles.push(new SmokePuff(spawnX, spawnY, dx, dy, dist));
        } else {
          // Recycle dead particle
          const dead = particles.find((p) => !p.alive);
          if (dead) dead.reset(spawnX, spawnY, dx, dy, dist);
        }
      }
    }

    prevMouseX = mouseX;
    prevMouseY = mouseY;

    // A. Draw all billowing smoke puffs with screen blend
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < particles.length; i++) {
      if (particles[i].alive) {
        particles[i].update();
        particles[i].draw(ctx);
      }
    }

    // B. Draw the Sleek Rest / Active Celestial Dot
    if (mouseX > 0 && mouseY > 0) {
      ctx.globalCompositeOperation = 'source-over';

      // Smooth lerp follow for the dot
      currentDotX += (mouseX - currentDotX) * 0.45;
      currentDotY += (mouseY - currentDotY) * 0.45;

      targetDotRadius = isHovering ? 14 : 4.5;
      dotRadius += (targetDotRadius - dotRadius) * 0.2;

      ctx.save();
      ctx.translate(currentDotX, currentDotY);

      if (isHovering) {
        // Expanded Magnetic Frosted Ring on clickable elements
        ctx.beginPath();
        ctx.arc(0, 0, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();

        // Tiny center pupil
        ctx.beginPath();
        ctx.arc(0, 0, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      } else {
        // Normal Sleek Glowing Dot (When idle or gliding)
        // Outer glow
        const dotGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, dotRadius * 3.5);
        dotGlow.addColorStop(0.0, 'rgba(255, 255, 255, 0.95)');
        dotGlow.addColorStop(0.35, 'rgba(56, 189, 248, 0.7)');
        dotGlow.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = dotGlow;
        ctx.beginPath();
        ctx.arc(0, 0, dotRadius * 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Diamond white core
        ctx.beginPath();
        ctx.arc(0, 0, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }

      ctx.restore();
    }
  }

  requestAnimationFrame(animate);
})();
