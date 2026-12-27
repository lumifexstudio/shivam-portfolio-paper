/* ==========================================================================
   LUMIFEX — MASTER ASTRONOMICAL UNIVERSE (ENDLESS FORWARD WARP)
   Developer: Shivam Mishra
   Zero Glare, Clean Deep Space, Responsive Mobile Celestial Framing, 60-120 FPS
   ========================================================================== */

import * as THREE from 'three';

import { 
  StarShader, 
  GalaxyShader, 
  PlanetShader, 
  RingShader, 
  CometShader,
  NebulaShader
} from './shaders.js';

export const UNIVERSE_SETTINGS = {
  farStarsCount: 9700,
  midStarsCount: 3400,
  nearStarsCount: 400,

  starBrightness: 1.7,
  galaxyBrightness: 1.55,
  galaxySpeed: 0.47,

  clusterBrightness: 1.09,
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
    this.saturnGroup = null;
    this.earthGroup = null;
    this.cometMesh = null;
    this.nebulaMesh = null;
    this.dustMesh = null;
    this.meteors = [];

    this.cameraPath = null;
    this.scrollProgress = 0;
    this.targetScrollProgress = 0;
    this.scrollVelocity = 0;
    this.dampedVelocity = 0;

    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.clock = new THREE.Clock();
    this.isPaused = false;
  }

  init(canvas) {
    this.canvas = canvas;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 9500);
    this.camera.position.set(0, 0, 900);
    this.camera.lookAt(0, 0, 0);

    // Pure Deep Space Dark Canvas
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      powerPreference: 'high-performance',
      alpha: true,
      depth: true,
      stencil: false
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.setClearColor(0x02030a, 1.0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.starTexture = this.createRoundStarSprite();

    // 1. Natural Volumetric Star Tunnel
    this.buildVolumetricStars();

    // 2. Cosmic Landmarks
    this.buildHubbleGalaxies();
    this.buildDeepFieldEllipticals();
    this.buildPlummerClusters();
    this.buildSaturnAndRings();
    this.buildEarthAndMoon();
    this.buildIcyComet();
    this.buildAmbientNebula();
    this.buildDustMotes();
    this.buildMeteors();

    // 3. Complete Deep-Space Flight Path from Hero to Contact
    this.initCameraFlyThrough();
    this.bindEvents();

    // 4. Initial Responsive Calibration for Mobile vs Desktop Viewports
    this.updateResponsiveLayout();

    window.UNIVERSE = this;
    this.animate();
  }

  createRoundStarSprite() {
    const size = 168;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');

    const grad = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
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
    const layers = [
      { 
        count: UNIVERSE_SETTINGS.farStarsCount, 
        sizeMin: 1.9, 
        sizeMax: 2.1, 
        isNear: 0.0, 
        radiusMax: 3200,
        zMin: -3400,
        zMax: 1100,
        brightnessMult: 1.1 
      },
      { 
        count: UNIVERSE_SETTINGS.midStarsCount, 
        sizeMin: 3.5, 
        sizeMax: 4.0, 
        isNear: 0.0, 
        radiusMax: 2100,
        zMin: -3100,
        zMax: 1000,
        brightnessMult: 1.45 
      },
      { 
        count: UNIVERSE_SETTINGS.nearStarsCount, 
        sizeMin: 5.9, 
        sizeMax: 8.5, 
        isNear: 1.0, 
        radiusMax: 1300,
        zMin: -2800,
        zMax: 950,
        brightnessMult: 1.8 
      }
    ];

    layers.forEach(cfg => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(cfg.count * 3);
      const sizes = new Float32Array(cfg.count);
      const colors = new Float32Array(cfg.count * 3);
      const twinkles = new Float32Array(cfg.count * 2);
      const isNear = new Float32Array(cfg.count);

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
        isNear[i] = cfg.isNear;
      }

      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      geo.setAttribute('aTwinkle', new THREE.BufferAttribute(twinkles, 2));
      geo.setAttribute('aIsNear', new THREE.BufferAttribute(isNear, 1));

      const mat = new THREE.ShaderMaterial({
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

  makeGalaxy({ arms = 4, radius = 520, tilt = new THREE.Euler(), pos = new THREE.Vector3(), colorCore = '#FFE1A0', colorArm = '#6AA6FF', count = 14000, seed = 1, speed = 0.17 }) {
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

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const rnd1 = pseudoRandom(s++);
      const rnd2 = pseudoRandom(s++);
      const rnd3 = pseudoRandom(s++);

      const r = Math.pow(rnd1, 2.2) * radius;
      const armIndex = i % arms;
      const branchAngle = (armIndex / arms) * Math.PI * 2;
      const spin = r * 0.0085;
      const spread = Math.pow(rnd2, 2.8) * (r * 0.32 + 20);
      const angle = branchAngle + spin + (rnd3 - 0.5) * 0.45;
      const yOffset = (pseudoRandom(s++) - 0.5) * spread * 0.42;

      positions[i3] = 0;
      positions[i3 + 1] = yOffset;
      positions[i3 + 2] = 0;

      radii[i] = r;
      angles[i] = angle;
      sizes[i] = 6.5 + pseudoRandom(s++) * 8.0;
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
        uSpeed: { value: speed }
      },
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true
    });

    const mesh = new THREE.Points(geo, mat);
    mesh.position.copy(pos);
    mesh.rotation.copy(tilt);
    this.scene.add(mesh);
    this.galaxies.push({ mesh, speed, originalPos: pos.clone() });
    return mesh;
  }

  buildHubbleGalaxies() {
    this.makeGalaxy({
      arms: 3,
      radius: 340,
      tilt: new THREE.Euler(THREE.MathUtils.degToRad(75), THREE.MathUtils.degToRad(20), THREE.MathUtils.degToRad(-35)),
      pos: new THREE.Vector3(-1950, 680, -1950),
      colorCore: '#FFF1D0',
      colorArm: '#0284C7',
      count: 13000,
      seed: 108,
      speed: UNIVERSE_SETTINGS.galaxySpeed
    });

    this.makeGalaxy({
      arms: 4,
      radius: 540,
      tilt: new THREE.Euler(THREE.MathUtils.degToRad(50), THREE.MathUtils.degToRad(-15), 0),
      pos: new THREE.Vector3(1500, 650, -1850),
      colorCore: '#FFE5B4',
      colorArm: '#6AA6FF',
      count: 15000,
      seed: 42,
      speed: -UNIVERSE_SETTINGS.galaxySpeed
    });
  }

  buildDeepFieldEllipticals() {
    const count = 55;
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
      size: 5.0,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      map: this.starTexture
    });

    const pts = new THREE.Points(geo, mat);
    this.scene.add(pts);
  }

  buildPlummerClusters() {
    const createPlummerCluster = (count, scaleRadius, centerPos, coreHex, haloHex) => {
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
        size: 3.6,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        map: this.starTexture
      });

      const pts = new THREE.Points(geo, mat);
      this.scene.add(pts);
      this.clusters.push(pts);
    };

    createPlummerCluster(1800, 36, new THREE.Vector3(-1050, -520, -1500), '#FEF08A', '#38BDF8');
    createPlummerCluster(1600, 32, new THREE.Vector3(1100, -550, -1650), '#FFFBEB', '#93C5FD');
  }

  buildSaturnAndRings() {
    this.saturnGroup = new THREE.Group();
    this.saturnGroup.position.set(1480, -480, -1450);

    const planetGeo = new THREE.IcosahedronGeometry(88, 4);
    const planetMat = new THREE.ShaderMaterial({
      vertexShader: PlanetShader.vertexShader,
      fragmentShader: PlanetShader.fragmentShader,
      uniforms: {
        uSunPosition: { value: new THREE.Vector3(2000, 1500, 1000) },
        uTime: { value: 0 },
        uIsEarth: { value: 0.0 }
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
    this.earthGroup.position.set(-780, -680, -1100);

    const earthGeo = new THREE.IcosahedronGeometry(74, 4);
    const earthMat = new THREE.ShaderMaterial({
      vertexShader: PlanetShader.vertexShader,
      fragmentShader: PlanetShader.fragmentShader,
      uniforms: {
        uSunPosition: { value: new THREE.Vector3(2000, 1500, 1000) },
        uTime: { value: 0 },
        uIsEarth: { value: 1.0 }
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
    const cometCount = 650;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(cometCount * 3);
    const alphas = new Float32Array(cometCount);

    const headPos = new THREE.Vector3(-750, -180, -1150);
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
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.cometMesh = new THREE.Points(geo, mat);
    this.scene.add(this.cometMesh);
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
    const count = 1100;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i += 3) {
      pos[i] = (Math.random() - 0.5) * 2000;
      pos[i + 1] = (Math.random() - 0.5) * 2000;
      pos[i + 2] = -2400 + Math.random() * 3400;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const mat = new THREE.PointsMaterial({
      size: 2.0,
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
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
    this.meteors.forEach(m => {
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
        const tail = m.pos.clone().sub(m.vel.clone().normalize().multiplyScalar(m.length));

        const arr = m.geo.attributes.position.array;
        arr[0] = tail.x; arr[1] = tail.y; arr[2] = tail.z;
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

  // =========================================================================
  // CONTINUOUS 3D EXPEDITION (Z: 900 TO -2300 ALL THE WAY THROUGH CONTACT)
  // =========================================================================
  initCameraFlyThrough() {
    const points = [
      new THREE.Vector3(0, 0, 900),          // 0.00: Hero (Z: 900)
      new THREE.Vector3(-30, -100, 450),     // 0.18: About (Z: 450)
      new THREE.Vector3(40, -250, -50),      // 0.40: Works Start (Z: -50)
      new THREE.Vector3(-20, -480, -700),    // 0.65: Works End (Z: -700)
      new THREE.Vector3(20, -700, -1450),    // 0.85: Skills (Z: -1450)
      new THREE.Vector3(0, -920, -2300)      // 1.00: Contact (Z: -2300)
    ];

    this.cameraPath = new THREE.CatmullRomCurve3(points);
    this.camera.position.copy(points[0]);
    this.camera.lookAt(0, 0, -800);
  }

  setScrollProgress(progress, velocity = 0) {
    this.targetScrollProgress = THREE.MathUtils.clamp(progress, 0.0, 1.0);
    this.scrollVelocity = velocity;
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });

    window.addEventListener('mousemove', (e) => {
      this.targetMouseX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      this.targetMouseY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      this.isPaused = document.hidden;
    });
  }

  // =========================================================================
  // DYNAMIC VIEWPORT & MOBILE SCALE CALIBRATION (PHONE 9:16 CELESTIAL FRAMING)
  // =========================================================================
  updateResponsiveLayout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isMobile = w <= 768 || (w / h) < 1.0;

    // 1. Camera FOV: 55 on desktop (wide), 68 on mobile (fits celestial bodies into 9:16 portrait view)
    this.camera.aspect = w / h;
    this.camera.fov = isMobile ? 68 : 55;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(w, h);
    // Mobile GPU Protection: capped at 1.3 for 60-120 FPS battery-safe fluidity
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.3 : 1.5));

    // 2. Inward coordinate scaling factor for mobile portrait screen
    const xFactor = isMobile ? 0.32 : 1.0;
    const sizeFactor = isMobile ? 0.65 : 1.0;

    // Saturn Framing
    if (this.saturnGroup) {
      this.saturnGroup.position.set(
        1480 * xFactor, 
        isMobile ? -360 : -480, 
        isMobile ? -1200 : -1450
      );
      this.saturnGroup.scale.setScalar(sizeFactor);
    }

    // Earth & Moon Framing
    if (this.earthGroup) {
      this.earthGroup.position.set(
        -780 * (isMobile ? 0.42 : 1.0), 
        isMobile ? -540 : -680, 
        isMobile ? -950 : -1100
      );
      this.earthGroup.scale.setScalar(sizeFactor);
    }

    // Galaxies Framing: pulls the spiral arms cleanly into phone screen
    if (this.galaxies && this.galaxies.length >= 2) {
      // Galaxy 1: Top-Left Cyan Spiral
      this.galaxies[0].mesh.position.set(
        -1950 * xFactor, 
        isMobile ? 540 : 680, 
        isMobile ? -1600 : -1950
      );
      this.galaxies[0].mesh.scale.setScalar(isMobile ? 0.72 : 1.0);

      // Galaxy 2: Top-Right Golden Spiral
      this.galaxies[1].mesh.position.set(
        1500 * xFactor, 
        isMobile ? 520 : 650, 
        isMobile ? -1500 : -1850
      );
      this.galaxies[1].mesh.scale.setScalar(isMobile ? 0.72 : 1.0);
    }

    // Icy Comet Framing
    if (this.cometMesh) {
      this.cometMesh.position.set(
        -750 * (isMobile ? 0.45 : 1.0), 
        isMobile ? -130 : -180, 
        isMobile ? -950 : -1150
      );
      this.cometMesh.scale.setScalar(isMobile ? 0.78 : 1.0);
    }
  }

  resize() {
    this.updateResponsiveLayout();
  }

  animate() {
    if (this.isPaused) {
      requestAnimationFrame(() => this.animate());
      return;
    }

    requestAnimationFrame(() => this.animate());

    const dt = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();
    const isMobile = window.innerWidth <= 768;

    // 1. Smooth Camera Fly-Through Interpolation
    const damp = 1.0 - Math.exp(-dt * UNIVERSE_SETTINGS.cameraDamping);
    this.scrollProgress += (this.targetScrollProgress - this.scrollProgress) * damp;
    this.dampedVelocity += (this.scrollVelocity - this.dampedVelocity) * damp;

    // 2. Spherical Dome Orbit Parallax (Calibrated for mobile touch & desktop mouse)
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.045;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.045;

    if (this.cameraPath) {
      const p = this.cameraPath.getPointAt(this.scrollProgress);

      const domeRadiusX = isMobile ? 30.0 : 80.0;
      const domeRadiusY = isMobile ? 20.0 : 50.0;
      
      const camX = p.x + this.mouseX * domeRadiusX;
      const camY = p.y - this.mouseY * domeRadiusY;
      const camZ = p.z + (Math.cos(this.mouseX * 0.7) - 1.0) * (isMobile ? 12.0 : 25.0);

      this.camera.position.set(camX, camY, camZ);

      // Camera continuously tracks forward into depth
      const lookX = p.x * 0.2 + this.mouseX * (isMobile ? 8.0 : 20.0);
      const lookY = p.y * 0.2 - this.mouseY * (isMobile ? 8.0 : 18.0);
      const lookZ = p.z - 750.0;
      this.camera.lookAt(lookX, lookY, lookZ);

      this.camera.rotation.z = -this.mouseX * THREE.MathUtils.degToRad(isMobile ? 0.8 : 2.0);
    }

    // 3. Shaders Update
    this.starLayers.forEach(layer => {
      layer.material.uniforms.uTime.value = elapsedTime;
      layer.material.uniforms.uVelocity.value = this.dampedVelocity * UNIVERSE_SETTINGS.warpStrength;
    });

    this.galaxies.forEach(g => {
      g.mesh.material.uniforms.uTime.value = elapsedTime;
    });

    if (this.nebulaMesh) {
      this.nebulaMesh.material.uniforms.uTime.value = elapsedTime;
    }

    if (this.saturnGroup) {
      this.saturnGroup.children[0].material.uniforms.uTime.value = elapsedTime;
      this.saturnGroup.rotation.y = elapsedTime * 0.02;
    }

    if (this.earthGroup) {
      this.earthGroup.children[0].material.uniforms.uTime.value = elapsedTime;
      this.earthGroup.rotation.y = elapsedTime * 0.025;
      if (this.moonMesh) {
        this.moonMesh.position.x = Math.cos(elapsedTime * 0.35) * 160;
        this.moonMesh.position.z = Math.sin(elapsedTime * 0.35) * 160;
      }
    }

    if (this.cometMesh) {
      this.cometMesh.position.y = Math.sin(elapsedTime * 0.15) * 12;
    }

    if (this.dustMesh) {
      this.dustMesh.rotation.y = elapsedTime * 0.003;
    }

    this.updateMeteors();

    // 60-120 FPS Direct Hardware Render
    this.renderer.render(this.scene, this.camera);
  }
}
