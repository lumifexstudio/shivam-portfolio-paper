/* ==========================================================================
   LUMIFEX — MASTER ASTRONOMICAL UNIVERSE (ENDLESS FORWARD WARP)
   Developer: Shivam Mishra
   Mobile: Direct-Scanout Fast WebGL + Sprite Stars + FOV Warp | Desktop: 60FPS Turbo
   ========================================================================== */

import * as THREE from 'three';

import {
  StarShader,
  MobileStarShader,
  GalaxyShader,
  PlanetShader,
  RingShader,
  CometShader,
  NebulaShader
} from './shaders.js';

export const UNIVERSE_SETTINGS = {
  farStarsCount: 6200,
  midStarsCount: 2200,
  nearStarsCount: 300,

  starBrightness: 1.72,
  galaxyBrightness: 1.65,
  galaxySpeed: 0.47,

  clusterBrightness: 1.15,
  nebulaIntensity: 0.32,

  colorTeal: '#2EE6D6',
  colorBlue: '#1B3BFF',
  colorMagenta: '#FF4D7A',
  colorGold: '#FFB44A',

  warpStrength: 0.95,
  cameraDamping: 3.2
};

function kelvinToRGB(kelvin) {
  const temp = kelvin / 100;
  let r, g, b;

  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    b = temp <= 19 ? 0 : 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }

  return new THREE.Color(
    Math.min(255, Math.max(0, r)) / 255,
    Math.min(255, Math.max(0, g)) / 255,
    Math.min(255, Math.max(0, b)) / 255
  );
}

function pseudoRandom(seed) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

function smoothstepRange(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export class Universe {
  constructor() {
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;

    this.starTexture = null;
    this.starLayers = [];
    this.galaxies = [];
    this.clusters = [];
    this.deepClusters = [];
    this.saturnGroup = null;
    this.earthGroup = null;
    this.moonMesh = null;
    this.iceMoonGroup = null;
    this.cometMesh = null;
    this.deepCometMesh = null;
    this.nebulaMesh = null;
    this.dustMesh = null;
    this.meteors = [];

    this.cameraPath = null;
    this.scrollProgress = 0;
    this.targetScrollProgress = 0;
    this.scrollVelocity = 0;
    this.dampedVelocity = 0;
    this.currentFov = 55;

    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.clock = new THREE.Clock();
    this.isPaused = false;
    this.wasPaused = false;
    this.isMobileInit = false;

    // Reusable scratch objects (zero GC churn per frame)
    this._camTarget = new THREE.Vector3();
    this._tmpVec = new THREE.Vector3();
    this._tmpTail = new THREE.Vector3();
    this._nebulaBlueStart = new THREE.Color(UNIVERSE_SETTINGS.colorBlue);
    this._nebulaBlueDeep = new THREE.Color('#0E2468');
    this._nebulaTealStart = new THREE.Color(UNIVERSE_SETTINGS.colorTeal);
    this._nebulaTealDeep = new THREE.Color('#38BDF8');
    this._lastWidth = 0;
    this._lastHeight = 0;
    this._lastDpr = 0;
  }

  isMobileViewport() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    return w <= 768 || (w / h) < 1.0;
  }

  getTargetDpr(isMobile, width) {
    if (isMobile) return 1.0;
    return width > 1920 ? Math.min(window.devicePixelRatio || 1, 1.25) : 1.0;
  }

  init(canvas) {
    this.canvas = canvas;
    this.isMobileInit = this.isMobileViewport();

    const initW = window.innerWidth;
    const initH = window.innerHeight;
    const initDpr = this.getTargetDpr(this.isMobileInit, initW);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, initW / initH, 0.1, 9500);
    this.camera.position.set(0, 0, 900);
    this.camera.lookAt(0, 0, 0);

    // Mobile: alpha:false & depth:false unlock opaque hardware direct-scanout fast path!
    // Desktop: keeps alpha:true & depth:true 100% untouched!
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      powerPreference: 'high-performance',
      alpha: !this.isMobileInit,
      depth: !this.isMobileInit,
      stencil: false
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.setClearColor(0x02030a, 1.0);
    this.renderer.setPixelRatio(initDpr);
    this.renderer.setSize(initW, initH);
    this._lastWidth = initW;
    this._lastHeight = initH;
    this._lastDpr = initDpr;

    this.starTexture = this.createRoundStarSprite();

    // 1. Volumetric Star Tunnel (Mobile uses fast MobileStarShader sprite; Desktop keeps StarShader)
    this.buildVolumetricStars();

    // 2. Cosmic Landmarks & Live Nebula Shader (Desktop only; mobile uses zero-cost CSS nebula glow)
    if (!this.isMobileInit) {
      this.buildHubbleGalaxies();
      this.buildDeepFieldEllipticals();
      this.buildPlummerClusters();
      this.buildSaturnAndRings();
      this.buildEarthAndMoon();
      this.buildIcyComet();
      this.buildDeepSpaceLandmarks();
      this.buildAmbientNebula();
    }

    // 3. Shared Atmosphere: Dust Tunnel & Shooting Stars
    this.buildDustMotes();
    this.buildMeteors();

    // 4. Endless Deep-Space Flight Path (Z: 900 to -2300)
    this.initCameraFlyThrough();
    this.bindEvents();
    this.updateResponsiveLayout(true);

    window.UNIVERSE = this;
    this.animate();
  }

  createRoundStarSprite() {
    const size = this.isMobileInit ? 64 : 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.18, 'rgba(240, 248, 255, 0.95)');
    grad.addColorStop(0.42, 'rgba(186, 230, 253, 0.65)');
    grad.addColorStop(0.75, 'rgba(56, 189, 248, 0.2)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  buildVolumetricStars() {
    const m = this.isMobileInit;
    const layers = [
      {
        count: m ? 3600 : UNIVERSE_SETTINGS.farStarsCount,
        sizeMin: m ? 2.4 : 2.1,
        sizeMax: m ? 2.8 : 2.4,
        isNear: 0.0,
        radiusMax: m ? 2500 : 3200,
        zMin: -3400,
        zMax: 1100,
        brightnessMult: m ? 1.28 : 1.18
      },
      {
        count: m ? 1250 : UNIVERSE_SETTINGS.midStarsCount,
        sizeMin: m ? 4.2 : 3.8,
        sizeMax: m ? 4.9 : 4.3,
        isNear: 0.0,
        radiusMax: m ? 1650 : 2100,
        zMin: -3100,
        zMax: 1000,
        brightnessMult: m ? 1.62 : 1.52
      },
      {
        count: m ? 200 : UNIVERSE_SETTINGS.nearStarsCount,
        sizeMin: m ? 6.5 : 6.1,
        sizeMax: m ? 9.0 : 8.6,
        isNear: 1.0,
        radiusMax: m ? 1050 : 1300,
        zMin: -2800,
        zMax: 950,
        brightnessMult: m ? 1.95 : 1.86
      }
    ];

    layers.forEach((cfg) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(cfg.count * 3);
      const sizes = new Float32Array(cfg.count);
      const colors = new Float32Array(cfg.count * 3);
      const twinkles = new Float32Array(cfg.count * 2);
      const isNear = m ? null : new Float32Array(cfg.count);

      for (let i = 0; i < cfg.count; i++) {
        const i3 = i * 3;
        const i2 = i * 2;

        const theta = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * cfg.radiusMax;

        pos[i3] = Math.cos(theta) * r;
        pos[i3 + 1] = Math.sin(theta) * r;
        pos[i3 + 2] = cfg.zMin + Math.random() * (cfg.zMax - cfg.zMin);

        sizes[i] = cfg.sizeMin + Math.random() * (cfg.sizeMax - cfg.sizeMin);

        const temp = 3800 + Math.random() * 7500;
        const c = kelvinToRGB(temp);

        colors[i3] = c.r * cfg.brightnessMult * UNIVERSE_SETTINGS.starBrightness;
        colors[i3 + 1] = c.g * cfg.brightnessMult * UNIVERSE_SETTINGS.starBrightness;
        colors[i3 + 2] = c.b * cfg.brightnessMult * UNIVERSE_SETTINGS.starBrightness;

        twinkles[i2] = Math.random() * Math.PI * 2;
        twinkles[i2 + 1] = 0.6 + Math.random() * 2.2;
        if (isNear) isNear[i] = cfg.isNear;
      }

      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      geo.setAttribute('aTwinkle', new THREE.BufferAttribute(twinkles, 2));
      if (isNear) {
        geo.setAttribute('aIsNear', new THREE.BufferAttribute(isNear, 1));
      }

      const mat = m
        ? new THREE.ShaderMaterial({
            vertexShader: MobileStarShader.vertexShader,
            fragmentShader: MobileStarShader.fragmentShader,
            uniforms: {
              uTime: { value: 0 },
              uPixelRatio: { value: this.renderer.getPixelRatio() },
              uVelocity: { value: 0 },
              uMap: { value: this.starTexture }
            },
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            depthTest: false,
            transparent: true
          })
        : new THREE.ShaderMaterial({
            vertexShader: StarShader.vertexShader,
            fragmentShader: StarShader.fragmentShader,
            uniforms: {
              uTime: { value: 0 },
              uPixelRatio: { value: this.renderer.getPixelRatio() },
              uVelocity: { value: 0 }
            },
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true
          });

      const pts = new THREE.Points(geo, mat);
      this.scene.add(pts);
      this.starLayers.push(pts);
    });
  }

  makeGalaxy({
    arms = 4,
    radius = 520,
    tilt = new THREE.Euler(),
    pos = new THREE.Vector3(),
    colorCore = '#FFE1A0',
    colorArm = '#6AA6FF',
    count = 8500,
    seed = 1,
    speed = 0.17,
    timeOffset = 0,
    role = 'hero',
    baseOpacity = 1.0,
    pointSizeBase = 7.4
  }) {
    let s = seed;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const radii = new Float32Array(count);
    const angles = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const dust = new Float32Array(count);
    const hii = new Float32Array(count);

    const cCore = new THREE.Color(colorCore);
    const cArm = new THREE.Color(colorArm);
    // Align initial arm curve with rotation direction so arms never form a backward S-kink
    const spinSign = speed >= 0 ? -1 : 1;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const rnd1 = pseudoRandom(s++);
      const rnd2 = pseudoRandom(s++);
      const rnd3 = pseudoRandom(s++);

      const r = Math.pow(rnd1, 2.2) * radius;
      const armIndex = i % arms;
      const branchAngle = (armIndex / arms) * Math.PI * 2;
      const spin = spinSign * r * 0.0085;
      const spread = Math.pow(rnd2, 2.8) * (r * 0.32 + 20);
      const angle = branchAngle + spin + (rnd3 - 0.5) * 0.45;
      const yOffset = (pseudoRandom(s++) - 0.5) * spread * 0.42;

      positions[i3] = 0;
      positions[i3 + 1] = yOffset;
      positions[i3 + 2] = 0;

      radii[i] = r;
      angles[i] = angle;
      sizes[i] = pointSizeBase + pseudoRandom(s++) * 8.0;
      dust[i] = (rnd2 < 0.24 && r > radius * 0.18) ? 1.0 : 0.0;
      hii[i] = (rnd3 > 0.86 && r > radius * 0.22) ? 1.0 : 0.0;

      const mixRatio = Math.min(1.0, r / (radius * 0.55));
      const c = cCore.clone().lerp(cArm, mixRatio);
      colors[i3] = c.r * UNIVERSE_SETTINGS.galaxyBrightness;
      colors[i3 + 1] = c.g * UNIVERSE_SETTINGS.galaxyBrightness;
      colors[i3 + 2] = c.b * UNIVERSE_SETTINGS.galaxyBrightness;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
    geo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aDust', new THREE.BufferAttribute(dust, 1));
    geo.setAttribute('aHII', new THREE.BufferAttribute(hii, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: GalaxyShader.vertexShader,
      fragmentShader: GalaxyShader.fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
        uSpeed: { value: speed },
        uTimeOffset: { value: timeOffset },
        uOpacity: { value: role === 'deep' ? 0.0 : baseOpacity }
      },
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true
    });

    const mesh = new THREE.Points(geo, mat);
    mesh.position.copy(pos);
    mesh.rotation.copy(tilt);
    if (role === 'deep') {
      mesh.visible = false;
    }
    this.scene.add(mesh);
    this.galaxies.push({ mesh, speed, role, baseOpacity });
    return mesh;
  }

  buildHubbleGalaxies() {
    // Optimized lush spiral density (slightly larger glowing particles, ~40% fewer GPU points)
    this.makeGalaxy({
      arms: 3,
      radius: 340,
      tilt: new THREE.Euler(THREE.MathUtils.degToRad(75), THREE.MathUtils.degToRad(20), THREE.MathUtils.degToRad(-35)),
      pos: new THREE.Vector3(-2180, 760, -1980),
      colorCore: '#FFF1D0',
      colorArm: '#0284C7',
      count: 7800,
      seed: 108,
      speed: UNIVERSE_SETTINGS.galaxySpeed,
      timeOffset: 18.0,
      role: 'hero-left',
      baseOpacity: 1.0,
      pointSizeBase: 7.4
    });

    this.makeGalaxy({
      arms: 4,
      radius: 540,
      tilt: new THREE.Euler(THREE.MathUtils.degToRad(50), THREE.MathUtils.degToRad(-15), 0),
      pos: new THREE.Vector3(1880, 760, -1960),
      colorCore: '#FFE5B4',
      colorArm: '#6AA6FF',
      count: 9000,
      seed: 42,
      speed: -UNIVERSE_SETTINGS.galaxySpeed,
      timeOffset: 12.0,
      role: 'hero-right',
      baseOpacity: 1.0,
      pointSizeBase: 7.4
    });
  }

  buildDeepFieldEllipticals() {
    const count = 48;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = ['#FCD34D', '#F472B6', '#93C5FD', '#FDE68A', '#FB7185'];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * 5000;
      pos[i3 + 1] = (Math.random() - 0.5) * 4000;
      pos[i3 + 2] = -1200 - Math.random() * 2600;

      const c = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
      col[i3] = c.r * 1.3;
      col[i3 + 1] = c.g * 1.3;
      col[i3 + 2] = c.b * 1.3;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size: 5.2,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      map: this.starTexture
    });

    const pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
  }

  createPlummerCluster(count, scaleRadius, centerPos, coreHex, haloHex, size = 4.2, initialOpacity = 1.0) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c1 = new THREE.Color(coreHex);
    const c2 = new THREE.Color(haloHex);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const U = Math.max(0.001, Math.random());
      const r = scaleRadius / Math.sqrt(Math.pow(U, -2.0 / 3.0) - 1.0);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2.0 * Math.random() - 1.0);

      pos[i3] = centerPos.x + r * Math.sin(phi) * Math.cos(theta);
      pos[i3 + 1] = centerPos.y + r * Math.sin(phi) * Math.sin(theta);
      pos[i3 + 2] = centerPos.z + r * Math.cos(phi);

      const mixRatio = Math.min(1.0, r / (scaleRadius * 4.2));
      const c = c1.clone().lerp(c2, mixRatio);
      col[i3] = c.r * UNIVERSE_SETTINGS.clusterBrightness;
      col[i3 + 1] = c.g * UNIVERSE_SETTINGS.clusterBrightness;
      col[i3 + 2] = c.b * UNIVERSE_SETTINGS.clusterBrightness;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: initialOpacity,
      depthWrite: false,
      map: this.starTexture
    });

    const pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
    return pts;
  }

  buildPlummerClusters() {
    this.clusters.push(
      this.createPlummerCluster(1000, 36, new THREE.Vector3(-1480, -280, -1620), '#FEF08A', '#38BDF8', 4.2)
    );
    this.clusters.push(
      this.createPlummerCluster(900, 32, new THREE.Vector3(1350, 40, -1720), '#FFFBEB', '#93C5FD', 4.2)
    );
  }

  buildSaturnAndRings() {
    this.saturnGroup = new THREE.Group();
    this.saturnGroup.position.set(1680, -610, -1480);

    // Detail 3 = 1,280 tris (4x lighter than detail 4 with smooth shading)
    const planetGeo = new THREE.IcosahedronGeometry(88, 3);
    const planetMat = new THREE.ShaderMaterial({
      vertexShader: PlanetShader.vertexShader,
      fragmentShader: PlanetShader.fragmentShader,
      uniforms: {
        uSunPosition: { value: new THREE.Vector3(2000, 1500, 1000) },
        uTime: { value: 0 },
        uIsEarth: { value: 0.0 },
        uOpacity: { value: 1.0 }
      }
    });
    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    this.saturnGroup.add(planetMesh);

    const ringGeo = new THREE.PlaneGeometry(440, 440);
    const ringMat = new THREE.ShaderMaterial({
      vertexShader: RingShader.vertexShader,
      fragmentShader: RingShader.fragmentShader,
      uniforms: {
        uSunPosition: { value: new THREE.Vector3(2000, 1500, 1000) }
      },
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = THREE.MathUtils.degToRad(68);
    ringMesh.rotation.y = THREE.MathUtils.degToRad(18);
    this.saturnGroup.add(ringMesh);

    this.scene.add(this.saturnGroup);
  }

  buildEarthAndMoon() {
    this.earthGroup = new THREE.Group();
    this.earthGroup.position.set(-1080, -760, -1120);

    const earthGeo = new THREE.IcosahedronGeometry(74, 3);
    const earthMat = new THREE.ShaderMaterial({
      vertexShader: PlanetShader.vertexShader,
      fragmentShader: PlanetShader.fragmentShader,
      uniforms: {
        uSunPosition: { value: new THREE.Vector3(2000, 1500, 1000) },
        uTime: { value: 0 },
        uIsEarth: { value: 1.0 },
        uOpacity: { value: 1.0 }
      }
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    this.earthGroup.add(earthMesh);

    const moonGeo = new THREE.IcosahedronGeometry(14, 2);
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xcccccc });
    this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.moonMesh.position.set(160, 30, 50);
    this.earthGroup.add(this.moonMesh);

    this.scene.add(this.earthGroup);
  }

  buildIcyComet() {
    const cometCount = 450;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(cometCount * 3);
    const alphas = new Float32Array(cometCount);

    const headPos = new THREE.Vector3(-1080, -100, -1180);
    const tailDir = new THREE.Vector3(-1.4, 0.8, -0.6).normalize();

    for (let i = 0; i < cometCount; i++) {
      const i3 = i * 3;
      const t = i / cometCount;
      const dist = t * 340.0;
      const spread = t * 24.0;

      pos[i3] = headPos.x + tailDir.x * dist + (Math.random() - 0.5) * spread;
      pos[i3 + 1] = headPos.y + tailDir.y * dist + (Math.random() - 0.5) * spread;
      pos[i3 + 2] = headPos.z + tailDir.z * dist + (Math.random() - 0.5) * spread;

      alphas[i] = 1.0 - t;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: CometShader.vertexShader,
      fragmentShader: CometShader.fragmentShader,
      uniforms: {
        uOpacity: { value: 1.0 }
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.cometMesh = new THREE.Points(geo, mat);
    this.scene.add(this.cometMesh);
  }

  // Desktop-only deep-space landmarks aligned to the upward-tilted camera path (Services → Contact/Footer)
  buildDeepSpaceLandmarks() {
    // 1. Services (Right): subtle cyan-ice star cluster
    const servicesCluster = this.createPlummerCluster(
      750,
      34,
      new THREE.Vector3(1280, 630, -2304),
      '#E0F2FE',
      '#38BDF8',
      4.1,
      0.0
    );
    servicesCluster.visible = false;
    this.deepClusters.push({
      mesh: servicesCluster,
      fadeStart: 0.36,
      fadeInEnd: 0.50,
      fadeOutStart: 0.66,
      fadeOutEnd: 0.80,
      maxOpacity: 0.9
    });

    // 2. Services → Process (Left): distant icy crescent moon (320 tris, reuses PlanetShader)
    this.iceMoonGroup = new THREE.Group();
    this.iceMoonGroup.position.set(-1320, 611, -2563);
    const iceMoonGeo = new THREE.IcosahedronGeometry(68, 2);
    const iceMoonMat = new THREE.ShaderMaterial({
      vertexShader: PlanetShader.vertexShader,
      fragmentShader: PlanetShader.fragmentShader,
      uniforms: {
        uSunPosition: { value: new THREE.Vector3(2400, 1400, -1800) },
        uTime: { value: 0 },
        uIsEarth: { value: 2.0 },
        uOpacity: { value: 0.0 }
      },
      transparent: true,
      depthWrite: false
    });
    this.iceMoonGroup.add(new THREE.Mesh(iceMoonGeo, iceMoonMat));
    this.iceMoonGroup.visible = false;
    this.scene.add(this.iceMoonGroup);

    // 3. Process → FAQ (Left): distant secondary icy comet (reuses CometShader)
    const dCount = 280;
    const dGeo = new THREE.BufferGeometry();
    const dPos = new Float32Array(dCount * 3);
    const dAlpha = new Float32Array(dCount);
    const dHead = new THREE.Vector3(-1200, 370, -3243);
    const dTail = new THREE.Vector3(-1.35, 0.72, -0.55).normalize();

    for (let i = 0; i < dCount; i++) {
      const i3 = i * 3;
      const t = i / dCount;
      const dist = t * 300.0;
      const spread = t * 20.0;
      dPos[i3] = dHead.x + dTail.x * dist + (Math.random() - 0.5) * spread;
      dPos[i3 + 1] = dHead.y + dTail.y * dist + (Math.random() - 0.5) * spread;
      dPos[i3 + 2] = dHead.z + dTail.z * dist + (Math.random() - 0.5) * spread;
      dAlpha[i] = 1.0 - t;
    }

    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    dGeo.setAttribute('aAlpha', new THREE.BufferAttribute(dAlpha, 1));

    const dMat = new THREE.ShaderMaterial({
      vertexShader: CometShader.vertexShader,
      fragmentShader: CometShader.fragmentShader,
      uniforms: {
        uOpacity: { value: 0.0 }
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.deepCometMesh = new THREE.Points(dGeo, dMat);
    this.deepCometMesh.visible = false;
    this.scene.add(this.deepCometMesh);

    // 4. FAQ → Contact / Footer (Upper-Right): calm deep-space spiral galaxy (reuses GalaxyShader)
    this.makeGalaxy({
      arms: 3,
      radius: 490,
      tilt: new THREE.Euler(THREE.MathUtils.degToRad(62), THREE.MathUtils.degToRad(-28), THREE.MathUtils.degToRad(18)),
      pos: new THREE.Vector3(1350, 1250, -3950),
      colorCore: '#E0F2FE',
      colorArm: '#38BDF8',
      count: 4000,
      seed: 256,
      speed: 0.30,
      timeOffset: 16.0,
      role: 'deep',
      baseOpacity: 0.78,
      pointSizeBase: 8.6
    });

    // 5. Contact / Footer (Bottom-Left): warm-gold & azure globular star cluster
    const contactCluster = this.createPlummerCluster(
      700,
      38,
      new THREE.Vector3(-1465, 495, -4274),
      '#FDE68A',
      '#60A5FA',
      4.2,
      0.0
    );
    contactCluster.visible = false;
    this.deepClusters.push({
      mesh: contactCluster,
      fadeStart: 0.74,
      fadeInEnd: 0.90,
      fadeOutStart: 1.05,
      fadeOutEnd: 1.15,
      maxOpacity: 0.82
    });
  }

  buildAmbientNebula() {
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const nebulaMat = new THREE.ShaderMaterial({
      vertexShader: NebulaShader.vertexShader,
      fragmentShader: NebulaShader.fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: UNIVERSE_SETTINGS.nebulaIntensity },
        uColorTeal: { value: new THREE.Color(UNIVERSE_SETTINGS.colorTeal) },
        uColorBlue: { value: new THREE.Color(UNIVERSE_SETTINGS.colorBlue) },
        uColorMagenta: { value: new THREE.Color(UNIVERSE_SETTINGS.colorMagenta) }
      },
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      transparent: true
    });

    this.nebulaMesh = new THREE.Mesh(quadGeo, nebulaMat);
    this.nebulaMesh.frustumCulled = false;
    this.scene.add(this.nebulaMesh);
  }

  buildDustMotes() {
    const count = this.isMobileInit ? 550 : 750;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 2000;
      pos[i + 1] = (Math.random() - 0.5) * 2000;
      pos[i + 2] = -2400 + Math.random() * 3400;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const mat = new THREE.PointsMaterial({
      size: 2.1,
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.30,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: !this.isMobileInit,
      map: this.starTexture
    });

    this.dustMesh = new THREE.Points(geo, mat);
    this.scene.add(this.dustMesh);
  }

  buildMeteors() {
    for (let i = 0; i < 2; i++) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      const mat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        linewidth: 2.2
      });
      const line = new THREE.Line(geo, mat);
      this.scene.add(line);

      this.meteors.push({
        line, geo, mat,
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        length: 220,
        life: 0,
        maxLife: 50,
        timer: Math.random() * 450 + 150
      });
    }
  }

  updateMeteors() {
    this.meteors.forEach((m) => {
      if (!m.active) {
        m.timer--;
        if (m.timer <= 0) {
          m.active = true;
          m.life = 0;
          m.maxLife = Math.floor(Math.random() * 22 + 35);
          m.pos.set((Math.random() - 0.5) * 1800 + 300, Math.random() * 900 + 300, (Math.random() - 0.5) * 500);
          const spd = Math.random() * 24 + 28;
          m.vel.set(-spd, -spd * 0.72, (Math.random() - 0.5) * 6);
          m.mat.opacity = 1;
        }
      } else {
        m.life++;
        m.pos.add(m.vel);
        const head = m.pos;
        this._tmpVec.copy(m.vel).normalize().multiplyScalar(m.length);
        this._tmpTail.copy(head).sub(this._tmpVec);

        const arr = m.geo.attributes.position.array;
        arr[0] = this._tmpTail.x; arr[1] = this._tmpTail.y; arr[2] = this._tmpTail.z;
        arr[3] = head.x; arr[4] = head.y; arr[5] = head.z;
        m.geo.attributes.position.needsUpdate = true;

        m.mat.opacity = Math.max(0, 1.0 - (m.life / m.maxLife));
        if (m.life >= m.maxLife) {
          m.active = false;
          m.mat.opacity = 0;
          m.timer = Math.random() * 600 + 350;
        }
      }
    });
  }

  initCameraFlyThrough() {
    const points = [
      new THREE.Vector3(0, 0, 900),
      new THREE.Vector3(-30, -100, 450),
      new THREE.Vector3(40, -250, -50),
      new THREE.Vector3(-20, -480, -700),
      new THREE.Vector3(20, -700, -1450),
      new THREE.Vector3(0, -920, -2300)
    ];

    this.cameraPath = new THREE.CatmullRomCurve3(points);
    this.camera.position.copy(points[0]);
    this.camera.lookAt(0, 0, -800);
  }

  setScrollProgress(progress, velocity = 0) {
    this.targetScrollProgress = THREE.MathUtils.clamp(progress, 0.0, 1.0);
    this.scrollVelocity = THREE.MathUtils.clamp(velocity, -14.0, 14.0);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });

    if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      window.addEventListener('mousemove', (e) => {
        this.targetMouseX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
        this.targetMouseY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
      }, { passive: true });
    }

    document.addEventListener('visibilitychange', () => {
      this.isPaused = document.hidden;
    });
  }

  updateResponsiveLayout(force = false) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isMobile = this.isMobileViewport();
    const dpr = this.getTargetDpr(isMobile, w);

    if (!force && w === this._lastWidth && h === this._lastHeight && dpr === this._lastDpr) {
      return;
    }

    const sizeChanged = w !== this._lastWidth || h !== this._lastHeight || dpr !== this._lastDpr;
    this._lastWidth = w;
    this._lastHeight = h;
    this._lastDpr = dpr;

    if (sizeChanged || force) {
      this.camera.aspect = w / h;
      if (!isMobile) {
        this.camera.fov = 55;
        this.currentFov = 55;
      }
      this.camera.updateProjectionMatrix();
    }

    if (sizeChanged) {
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w, h);
    }

    this.starLayers.forEach((layer) => {
      if (layer.material && layer.material.uniforms && layer.material.uniforms.uPixelRatio) {
        layer.material.uniforms.uPixelRatio.value = dpr;
      }
    });
    this.galaxies.forEach((g) => {
      if (g.mesh && g.mesh.material && g.mesh.material.uniforms && g.mesh.material.uniforms.uPixelRatio) {
        g.mesh.material.uniforms.uPixelRatio.value = dpr;
      }
    });

    if (this.saturnGroup) this.saturnGroup.visible = !isMobile;
    if (this.earthGroup) this.earthGroup.visible = !isMobile;
    if (this.cometMesh) this.cometMesh.visible = !isMobile;
    if (this.nebulaMesh) this.nebulaMesh.visible = !isMobile;
    if (isMobile) {
      if (this.iceMoonGroup) this.iceMoonGroup.visible = false;
      if (this.deepCometMesh) this.deepCometMesh.visible = false;
      this.galaxies.forEach((g) => {
        if (g.mesh) g.mesh.visible = false;
      });
      this.clusters.forEach((c) => {
        c.visible = false;
      });
      this.deepClusters.forEach((c) => {
        c.mesh.visible = false;
      });
    } else {
      this.clusters.forEach((c) => {
        c.visible = this.scrollProgress < 0.74;
      });
    }
  }

  resize() {
    this.updateResponsiveLayout();
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    if (this.isPaused) {
      this.wasPaused = true;
      return;
    }

    if (this.wasPaused) {
      this.clock.getDelta();
      this.wasPaused = false;
    }

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsedTime = this.clock.getElapsedTime();
    const isMobile = this.isMobileViewport();

    const damp = 1.0 - Math.exp(-dt * (isMobile ? 4.5 : UNIVERSE_SETTINGS.cameraDamping));
    this.scrollProgress += (this.targetScrollProgress - this.scrollProgress) * damp;
    this.dampedVelocity += (this.scrollVelocity - this.dampedVelocity) * damp;
    this.scrollVelocity *= Math.pow(0.84, dt * 60);

    // Frame-rate independent mouse smoothing (identical feel at 60Hz, 120Hz, 144Hz)
    const mouseDamp = 1.0 - Math.exp(-dt * 2.8);
    this.mouseX += (this.targetMouseX - this.mouseX) * mouseDamp;
    this.mouseY += (this.targetMouseY - this.mouseY) * mouseDamp;

    // Mobile-only Dynamic Camera FOV Hyperspace Warp (0.001ms cost, pure star-dive feel!)
    if (isMobile) {
      const targetFov = 55 + Math.min(7.5, Math.abs(this.dampedVelocity) * 1.15);
      if (Math.abs(targetFov - this.currentFov) > 0.05) {
        this.currentFov += (targetFov - this.currentFov) * Math.min(1, dt * 7.5);
        this.camera.fov = this.currentFov;
        this.camera.updateProjectionMatrix();
      }
    }

    if (this.cameraPath) {
      const p = this.cameraPath.getPointAt(this.scrollProgress, this._camTarget);

      const domeRadiusX = isMobile ? 16.0 : 80.0;
      const domeRadiusY = isMobile ? 10.0 : 50.0;

      const camX = p.x + this.mouseX * domeRadiusX;
      const camY = p.y - this.mouseY * domeRadiusY;
      const camZ = p.z + (Math.cos(this.mouseX * 0.7) - 1.0) * (isMobile ? 6.0 : 25.0);

      this.camera.position.set(camX, camY, camZ);

      const lookX = p.x * 0.2 + this.mouseX * (isMobile ? 5.0 : 20.0);
      const lookY = p.y * 0.2 - this.mouseY * (isMobile ? 5.0 : 18.0);
      const lookZ = p.z - 750.0;
      this.camera.lookAt(lookX, lookY, lookZ);

      this.camera.rotation.z = -this.mouseX * THREE.MathUtils.degToRad(isMobile ? 0.5 : 2.0);
    }

    const warpVel = this.dampedVelocity * UNIVERSE_SETTINGS.warpStrength;
    this.starLayers.forEach((layer) => {
      layer.material.uniforms.uTime.value = elapsedTime;
      layer.material.uniforms.uVelocity.value = warpVel;
    });

    if (!isMobile) {
      const s = this.scrollProgress;
      // Soft readability dip while passing directly behind the About section copy
      const aboutBand = smoothstepRange(0.06, 0.14, s) * (1.0 - smoothstepRange(0.24, 0.34, s));
      const heroFadeOut = 1.0 - smoothstepRange(0.58, 0.72, s);
      const heroVisible = s < 0.74;

      this.galaxies.forEach((g) => {
        let op = g.baseOpacity;
        if (g.role === 'hero-left') {
          op = (1.0 - 0.30 * aboutBand) * heroFadeOut * g.baseOpacity;
        } else if (g.role === 'hero-right') {
          op = (1.0 - 0.44 * aboutBand) * heroFadeOut * g.baseOpacity;
        } else if (g.role === 'deep') {
          op = smoothstepRange(0.68, 0.86, s) * g.baseOpacity;
        }

        g.mesh.visible = op > 0.01;
        if (g.mesh.visible) {
          g.mesh.material.uniforms.uTime.value = elapsedTime;
          g.mesh.material.uniforms.uOpacity.value = op;
        }
      });

      this.clusters.forEach((c) => {
        c.visible = heroVisible;
      });

      if (this.saturnGroup) {
        this.saturnGroup.visible = heroVisible;
        if (heroVisible) {
          this.saturnGroup.children[0].material.uniforms.uTime.value = elapsedTime;
          this.saturnGroup.rotation.y = elapsedTime * 0.02;
        }
      }

      if (this.earthGroup) {
        this.earthGroup.visible = heroVisible;
        if (heroVisible) {
          this.earthGroup.children[0].material.uniforms.uTime.value = elapsedTime;
          this.earthGroup.rotation.y = elapsedTime * 0.025;
          if (this.moonMesh) {
            this.moonMesh.position.x = Math.cos(elapsedTime * 0.35) * 160;
            this.moonMesh.position.z = Math.sin(elapsedTime * 0.35) * 160;
          }
        }
      }

      if (this.cometMesh) {
        this.cometMesh.visible = heroVisible;
        if (heroVisible) {
          this.cometMesh.position.y = Math.sin(elapsedTime * 0.15) * 12;
        }
      }

      // Deep-space scroll landmarks (Services → Process → FAQ → Contact/Footer)
      if (this.iceMoonGroup) {
        const moonOp = smoothstepRange(0.40, 0.56, s) * (1.0 - smoothstepRange(0.76, 0.90, s)) * 0.92;
        this.iceMoonGroup.visible = moonOp > 0.01;
        if (this.iceMoonGroup.visible) {
          const mat = this.iceMoonGroup.children[0].material;
          mat.uniforms.uTime.value = elapsedTime;
          mat.uniforms.uOpacity.value = moonOp;
          this.iceMoonGroup.rotation.y = elapsedTime * 0.03;
        }
      }

      if (this.deepCometMesh) {
        const dCometOp = smoothstepRange(0.56, 0.72, s) * (1.0 - smoothstepRange(0.88, 0.98, s)) * 0.88;
        this.deepCometMesh.visible = dCometOp > 0.01;
        if (this.deepCometMesh.visible) {
          this.deepCometMesh.material.uniforms.uOpacity.value = dCometOp;
          this.deepCometMesh.position.y = Math.sin(elapsedTime * 0.14 + 1.8) * 10;
        }
      }

      this.deepClusters.forEach((entry) => {
        const op =
          smoothstepRange(entry.fadeStart, entry.fadeInEnd, s) *
          (1.0 - smoothstepRange(entry.fadeOutStart, entry.fadeOutEnd, s)) *
          entry.maxOpacity;
        entry.mesh.visible = op > 0.01;
        if (entry.mesh.visible) {
          entry.mesh.material.opacity = op;
        }
      });

      if (this.nebulaMesh) {
        const depthT = smoothstepRange(0.15, 0.95, s);
        const uniforms = this.nebulaMesh.material.uniforms;
        uniforms.uTime.value = elapsedTime;
        uniforms.uIntensity.value = UNIVERSE_SETTINGS.nebulaIntensity + depthT * 0.07;
        uniforms.uColorBlue.value.copy(this._nebulaBlueStart).lerp(this._nebulaBlueDeep, depthT * 0.75);
        uniforms.uColorTeal.value.copy(this._nebulaTealStart).lerp(this._nebulaTealDeep, depthT * 0.5);
      }
    }

    if (this.dustMesh) {
      this.dustMesh.rotation.y = elapsedTime * 0.003;
    }

    this.updateMeteors();

    this.renderer.render(this.scene, this.camera);
  }
}
