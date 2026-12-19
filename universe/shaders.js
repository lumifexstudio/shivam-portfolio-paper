/* ==========================================================================
   LUMIFEX — ASTRONOMICAL MASTER SHADERS (HUBBLE & DEEP-SPACE EDITION)
   Developer: Shivam Mishra
   Precision-Locked, Golden Core Galaxies, Accretion Disk & Diamond Stars
   ========================================================================== */

// 1. STAR SHADER (BALANCED SOFT CORE & REALISTIC TWINKLE)
export const StarShader = {
  vertexShader: /* glsl */ `
    precision highp float;

    attribute float aSize;
    attribute vec3 aColor;
    attribute vec2 aTwinkle;
    attribute float aIsNear;

    uniform float uTime;
    uniform float uPixelRatio;
    uniform float uVelocity;

    varying vec3 vColor;
    varying float vIsNear;
    varying float vPointSize;

    void main() {
      vColor = aColor;
      vIsNear = aIsNear;

      float tw = 0.75 + 0.25 * sin(uTime * aTwinkle.y + aTwinkle.x);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      float dist = length(mvPosition.xyz);

      float calculatedSize = aSize * uPixelRatio * (780.0 / max(dist, 1.0)) * tw;
      float pSize = max(1.8 * uPixelRatio, calculatedSize);
      pSize *= (1.0 + min(abs(uVelocity) * 0.025, 0.75));
      
      gl_PointSize = clamp(pSize, 1.8 * uPixelRatio, 56.0);
      vPointSize = gl_PointSize;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;

    varying vec3 vColor;
    varying float vIsNear;
    varying float vPointSize;
    uniform float uPixelRatio;

    void main() {
      vec2 uv = gl_PointCoord;
      float r = length(uv - vec2(0.5));
      if (r > 0.5) discard;

      float core = exp(-r * r * 26.0);
      float halo = exp(-r * 5.0) * 0.38;
      float alpha = clamp(core + halo, 0.0, 1.0);

      vec3 col = vColor;

      if (vIsNear > 0.5 && vPointSize > (4.5 * uPixelRatio)) {
        vec2 coord = uv - vec2(0.5);
        float spikeX = max(0.0, 1.0 - abs(coord.y) * 20.0) * max(0.0, 1.0 - abs(coord.x) * 2.2);
        float spikeY = max(0.0, 1.0 - abs(coord.x) * 20.0) * max(0.0, 1.0 - abs(coord.y) * 2.2);
        col += vColor * ((spikeX + spikeY) * 1.5);
      }

      gl_FragColor = vec4(col * alpha, alpha);
    }
  `
};

// 2. HUBBLE-GRADE GALAXY SHADER (INTENSE GOLDEN CORE + PINK STARBURST KNOTS)
export const GalaxyShader = {
  vertexShader: /* glsl */ `
    precision highp float;

    attribute float aRadius;
    attribute float aAngle;
    attribute vec3 aColor;
    attribute float aSize;
    attribute float aDust;
    attribute float aHII;

    uniform float uTime;
    uniform float uPixelRatio;
    uniform float uSpeed;

    varying vec3 vColor;
    varying float vDust;
    varying float vHII;
    varying float vRadius;

    void main() {
      vColor = aColor;
      vDust = aDust;
      vHII = aHII;
      vRadius = aRadius;

      // Differential Galactic Spin
      float angVel = (1.0 / (aRadius * 0.0055 + 1.0)) * uSpeed;
      float currentAngle = aAngle + uTime * angVel;

      vec3 pos = position;
      pos.x = cos(currentAngle) * aRadius;
      pos.z = sin(currentAngle) * aRadius;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      float dist = length(mvPosition.xyz);

      float pSize = aSize * uPixelRatio * (680.0 / max(dist, 1.0));
      gl_PointSize = clamp(pSize, 2.0 * uPixelRatio, 26.0);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;

    varying vec3 vColor;
    varying float vDust;
    varying float vHII;
    varying float vRadius;

    void main() {
      vec2 uv = gl_PointCoord;
      float r = length(uv - vec2(0.5));
      if (r > 0.5) discard;

      // Soft natural round falloff
      float core = exp(-r * r * 24.0);
      float halo = exp(-r * 4.8) * 0.42;
      float alpha = clamp(core + halo, 0.0, 1.0);

      vec3 col = vColor;

      // Radiant Golden Core Bloom in Center
      if (vRadius < 110.0) {
        col = mix(col, vec3(1.0, 0.92, 0.65), (1.0 - vRadius / 110.0) * 0.85);
      }

      // Pink HII Star-Forming Regions
      if (vHII > 0.5) {
        col = mix(col, vec3(1.0, 0.32, 0.65), 0.78);
      }

      // Dark Cosmic Dust Lane Absorption
      col *= (1.0 - vDust * 0.72);

      gl_FragColor = vec4(col * alpha * 1.45, alpha);
    }
  `
};

// 3. BLACK HOLE ACCRETION DISK SHADER (LUMINOUS GRAVITATIONAL ANOMALY)
export const BlackHoleShader = {
  vertexShader: /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    varying vec3 vWorldPosition;
    void main() {
      vUv = uv;
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPos.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    varying vec3 vWorldPosition;
    uniform float uTime;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    void main() {
      vec2 coord = vUv - vec2(0.5);
      float r = length(coord) * 2.0;
      float angle = atan(coord.y, coord.x);

      // Event Horizon Void (Pitch Black Inner Core)
      if (r < 0.36) discard;

      // Swirling Relativistic Plasma Noise
      float swirl = angle * 2.0 - r * 8.0 + uTime * 0.8;
      float plasma = sin(swirl) * 0.5 + 0.5;
      plasma += hash(coord + vec2(uTime * 0.05)) * 0.15;

      // Accretion Ring Boundaries
      float ring = smoothstep(0.36, 0.44, r) * smoothstep(0.98, 0.55, r);

      // Relativistic Doppler Beaming (Warmer gold on one side, cyan-white on approaching side)
      vec3 colInner = vec3(1.0, 0.95, 0.8);
      vec3 colMid = vec3(0.98, 0.65, 0.25);
      vec3 colOuter = vec3(0.2, 0.75, 1.0);

      vec3 color = mix(colInner, colMid, smoothstep(0.38, 0.62, r));
      color = mix(color, colOuter, smoothstep(0.62, 0.95, r) * (cos(angle) * 0.35 + 0.65));

      float intensity = ring * (plasma * 0.6 + 0.7);
      gl_FragColor = vec4(color * intensity * 1.6, ring * 0.85);
    }
  `
};

// 4. PLANET SHADER (FRESNEL ATMOSPHERE)
export const PlanetShader = {
  vertexShader: /* glsl */ `
    precision highp float;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    varying vec3 vWorldPosition;

    void main() {
      vNormal = normalize(normalMatrix * normal);
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPos.xyz;
      vec4 mvPosition = viewMatrix * worldPos;
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    varying vec3 vWorldPosition;

    uniform vec3 uSunPosition;
    uniform float uTime;
    uniform float uIsEarth;

    float hash(vec3 p) {
      p = fract(p * 0.3183099 + 0.1);
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }

    float noise(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z
      );
    }

    void main() {
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      vec3 lightDir = normalize(uSunPosition - vWorldPosition);

      vec3 p = vWorldPosition * 0.015;
      float bands = noise(vec3(p.y * 3.5, p.x * 0.2 + uTime * 0.02, p.z * 0.2));

      vec3 planetColor;
      if (uIsEarth > 0.5) {
        vec3 ocean = vec3(0.05, 0.22, 0.55);
        vec3 land = vec3(0.12, 0.45, 0.28);
        vec3 clouds = vec3(0.92, 0.95, 1.0);
        float continents = smoothstep(0.42, 0.65, bands);
        planetColor = mix(ocean, land, continents);
        float cloudCover = smoothstep(0.6, 0.85, noise(p * 2.2 + vec3(uTime * 0.01)));
        planetColor = mix(planetColor, clouds, cloudCover * 0.8);
      } else {
        vec3 colA = vec3(0.88, 0.72, 0.52);
        vec3 colB = vec3(0.65, 0.42, 0.25);
        vec3 colC = vec3(0.38, 0.25, 0.16);
        planetColor = mix(colA, colB, smoothstep(0.35, 0.7, bands));
        planetColor = mix(planetColor, colC, smoothstep(0.7, 1.05, bands));
      }

      float terminator = smoothstep(-0.05, 0.22, dot(normal, lightDir));
      float fresnel = pow(1.0 - max(0.0, dot(viewDir, normal)), 3.0);
      vec3 atmoColor = uIsEarth > 0.5 ? vec3(0.2, 0.65, 1.0) : vec3(0.4, 0.6, 0.9);
      vec3 atmosphere = atmoColor * fresnel * 1.5 * (terminator * 0.8 + 0.2);

      vec3 finalColor = planetColor * (terminator * 0.95 + 0.05) + atmosphere;
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

// 5. PLANET RING SHADER
export const RingShader = {
  vertexShader: /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    varying vec2 vUv;

    void main() {
      vec2 coord = vUv - vec2(0.5);
      float r = length(coord) * 2.0;
      if (r < 0.44 || r > 0.96) discard;

      float density = sin(r * 80.0) * 0.5 + 0.5;
      density *= smoothstep(0.44, 0.5, r) * smoothstep(0.96, 0.88, r);
      if (r > 0.68 && r < 0.74) density *= 0.1;

      vec3 ringColor = mix(vec3(0.8, 0.7, 0.55), vec3(0.5, 0.42, 0.32), density);
      gl_FragColor = vec4(ringColor * 1.25, density * 0.75);
    }
  `
};

// 6. ICY COMET SHADER (LUMINOUS HEAD & STREAMING TAIL)
export const CometShader = {
  vertexShader: /* glsl */ `
    precision highp float;
    attribute float aAlpha;
    varying float vAlpha;
    void main() {
      vAlpha = aAlpha;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = clamp(26.0 * (420.0 / -mvPosition.z), 2.0, 36.0);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    varying float vAlpha;
    void main() {
      vec2 uv = gl_PointCoord - vec2(0.5);
      float r = length(uv);
      if (r > 0.5) discard;
      float glow = exp(-r * r * 28.0);
      vec3 cometCol = mix(vec3(0.2, 0.85, 1.0), vec3(1.0, 1.0, 1.0), glow);
      gl_FragColor = vec4(cometCol * glow, glow * vAlpha * 0.95);
    }
  `
};

// 7. AMBIENT NEBULA SHADER (DEEP SPACE INDIGO & CELESTIAL TEAL)
export const NebulaShader = {
  vertexShader: /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    varying vec2 vUv;

    uniform float uTime;
    uniform float uIntensity;
    uniform vec3 uColorTeal;
    uniform vec3 uColorBlue;
    uniform vec3 uColorMagenta;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }

    void main() {
      vec2 p = (vUv - 0.5) * 2.0;
      float d = length(p);
      
      float clouds = noise(p * 1.2 + vec2(uTime * 0.012)) * 0.65 + noise(p * 2.8 - vec2(uTime * 0.01)) * 0.35;
      clouds *= smoothstep(1.4, 0.25, d);

      vec3 col = mix(uColorBlue, uColorTeal, smoothstep(0.2, 0.65, clouds));
      col = mix(col, uColorMagenta, smoothstep(0.65, 0.95, clouds));

      gl_FragColor = vec4(col * clouds * uIntensity, clouds * 0.5);
    }
  `
};
