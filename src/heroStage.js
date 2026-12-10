import * as THREE from 'three';

/* ---------- high-end food, Ghanaian dish & catering editorial photo textures ---------- */
const FOOD_SOURCES = [
  { url: '/cards/dish-1.jpg', zoom: 1.0, ox: 0, oy: 0 },        // 0: Jollof rice & charred chicken
  { url: '/cards/dish-3.jpg', zoom: 1.0, ox: 0, oy: 0 },        // 1: Ghanaian Waakye bowl
  { url: '/cards/dish-4.jpg', zoom: 1.0, ox: 0, oy: 0 },        // 2: Guests clinking cocktails at dinner
  { url: '/cards/dish-5.jpg', zoom: 1.0, ox: 0, oy: 0 },        // 3: Luxury catering buffet spread
  { url: '/cards/dish-6.jpg', zoom: 1.0, ox: 0, oy: 0 },        // 4: Chef plating gourmet dish
  { url: '/cards/dish-7.jpg', zoom: 1.0, ox: 0, oy: 0 },        // 5: Caramelized plantain & chocolate tartlet
  { url: '/cards/dish-8.jpg', zoom: 1.0, ox: 0, oy: 0 },        // 6: Ruby hibiscus sobolo cocktails
  { url: '/cards/dish-1.jpg', zoom: 1.32, ox: -0.08, oy: 0.08 }, // 7: Close-up Jollof & kelewele
  { url: '/cards/dish-3.jpg', zoom: 1.3, ox: 0.07, oy: -0.05 },  // 8: Close-up Waakye & plantains
  { url: '/cards/dish-7.jpg', zoom: 1.28, ox: 0.04, oy: -0.04 }, // 9: Close-up dessert tartlet
  { url: '/cards/dish-8.jpg', zoom: 1.28, ox: -0.05, oy: 0.04 }, // 10: Close-up sobolo glass
  { url: '/cards/dish-5.jpg', zoom: 1.28, ox: -0.06, oy: 0.05 }, // 11: Close-up brass chafing & small chops
  { url: '/cards/dish-6.jpg', zoom: 1.28, ox: 0.05, oy: 0.04 },  // 12: Close-up chef garnish
  { url: '/cards/dish-4.jpg', zoom: 1.26, ox: 0.04, oy: -0.05 }, // 13: Close-up cocktail toast
];

// Course-specific texture indices matching [Starters, Mains, Grills, Platters, Sides, Desserts, Drinks]
const COURSE_TEX_MAP = [
  [4, 12, 11, 7],   // 0: Starters (plated appetizers, small chops, kelewele)
  [0, 1, 7, 8],     // 1: Mains (Jollof, Waakye)
  [0, 7, 4, 11],    // 2: Grills (charred spiced chicken, skewers)
  [3, 11, 2, 13],   // 3: Platters (luxury buffet spread, dinner tables)
  [8, 7, 1, 0],     // 4: Sides (plantains, avocado, gari, shito)
  [5, 9],           // 5: Desserts (caramelized plantain & chocolate tartlet)
  [6, 10, 2, 13],   // 6: Drinks (ruby hibiscus sobolo & cocktail toast)
];

function makeFoodTexture(spec) {
  const W = 512, H = 640;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  g.fillStyle = '#231814';
  g.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const scale = Math.max(W / iw, H / ih) * spec.zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (W - dw) / 2 + spec.ox * W;
    const dy = (H - dh) / 2 + spec.oy * H;
    g.drawImage(img, dx, dy, dw, dh);
    tex.needsUpdate = true;
  };
  img.src = spec.url;

  return tex;
}

/* ---------- shaders: fluid water-like bending + center prismatic glass refraction ---------- */
const CARD_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uMorph;
  uniform float uGridMorph;
  uniform float uCarouselBend;
  uniform float uSeed;
  uniform vec2 uDir;

  varying vec2 vUv;
  varying vec2 vWorldXY;
  varying float vBend;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Fluid water-like ripples travelling across the paper (calms smoothly into subtle flex in the 3D ring)
    float w1 = sin(uv.x * 3.8 - uTime * 2.3 + uSeed * 6.2831);
    float w2 = cos(uv.y * 3.1 - uTime * 1.7 + uSeed * 4.1);
    float w3 = sin((uv.x + uv.y) * 2.6 - uTime * 2.8 + uSeed * 3.0);

    float flowFluid = 0.08 + 0.14 * sin(uProgress * 3.14159);
    float ringFluid = 0.0;
    float fluidity = mix(flowFluid, ringFluid, uMorph);
    float waveZ = (w1 * 0.55 + w2 * 0.35 + w3 * 0.25) * fluidity;

    // Gentle radial dome curl when emerging from the center glass portal
    vec2 centered = uv - 0.5;
    float dome = (0.25 - dot(centered, centered)) * (0.22 * (1.0 - smoothstep(0.0, 0.55, uProgress))) * (1.0 - uMorph);

    // Subtle arc bend during the mid-scroll vortex transition + static sculptural bow on ring cards (flattens in grid)
    float transArc = sin(uMorph * 3.14159) * (0.18 * (uv.x - 0.5) * (uv.x - 0.5) * -4.0);
    float ringBow = uMorph * (1.0 - uGridMorph) * (0.065 * sin(uv.y * 3.14159) * sin(uSeed * 6.2831));
    // Graceful paper peel flex while cards lift from the ring into the tilted grid
    float peelFlex = sin(uGridMorph * 3.14159) * (0.22 * (uv.y - 0.5) * (uv.y - 0.5) * -3.0);
    // Cylindrical horizontal arc bend for the Carousel showcase cards
    float cylBend = -uCarouselBend * 0.55 * (uv.x - 0.5) * (uv.x - 0.5);

    pos.z += waveZ + dome + transArc + ringBow + peelFlex + cylBend;

    // Subtle liquid shear along the card edges
    pos.x += w2 * 0.024 * fluidity;
    pos.y += w1 * 0.024 * fluidity;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldXY = worldPos.xy;
    vBend = w1 * 0.5 + w2 * 0.5;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CARD_FRAG = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uCenter;
  uniform float uInnerR;
  uniform float uOuterR;
  uniform float uFarR;
  uniform float uRot;
  uniform float uOpacity;
  uniform float uMorph;
  uniform float uGridMorph;

  varying vec2 vUv;
  varying vec2 vWorldXY;
  varying float vBend;

  vec2 rot2d(vec2 v, float a) {
    float c = cos(a), s = sin(a);
    return vec2(v.x * c - v.y * s, v.x * s + v.y * c);
  }

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 fromCenter = vWorldXY - uCenter;
    float dist = length(fromCenter);
    float flowWeight = 1.0 - smoothstep(0.0, 0.85, uMorph);

    // Per-pixel glassy portal zone (fades out cleanly as cards morph into the 3D ring)
    float glassZone = (1.0 - smoothstep(uInnerR * 0.55, uOuterR, dist)) * flowWeight;
    float exitZone = smoothstep(uFarR * 0.72, uFarR * 1.12, dist) * 0.55 * flowWeight;
    // Slight motion smear right at the peak of the mid-scroll swoop + optical lens depth softness on ring cards
    float transSmear = sin(uMorph * 3.14159) * 0.22 + sin(uGridMorph * 3.14159) * 0.14;
    float ringLens = uMorph * (1.0 - uGridMorph) * smoothstep(0.32, 0.52, length(vUv - 0.5)) * 0.22;
    float smearAmt = clamp(glassZone + exitZone + transSmear + ringLens, 0.0, 1.0);

    vec2 worldRad = fromCenter / max(dist, 0.001);
    vec2 localRad = rot2d(worldRad, -uRot);

    vec3 col;
    if (smearAmt > 0.008) {
      vec3 acc = vec3(0.0);
      float wSum = 0.0;
      float spread = (0.115 * glassZone + 0.042 * exitZone + 0.025 * transSmear + 0.014 * ringLens);
      float chroma = (0.062 * glassZone + 0.024 * exitZone + 0.015 * transSmear + 0.012 * ringLens);
      float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;

      for (int i = -7; i <= 7; i++) {
        float fi = (float(i) + jitter * 0.7) / 7.0;
        float w = exp(-fi * fi * 2.2);
        vec2 baseUv = vUv + localRad * (fi * spread);

        vec2 uvR = clamp(baseUv - localRad * chroma * 1.15, 0.002, 0.998);
        vec2 uvG = clamp(baseUv - localRad * chroma * 0.15, 0.002, 0.998);
        vec2 uvB = clamp(baseUv + localRad * chroma * 1.05, 0.002, 0.998);

        acc.r += texture2D(uTex, uvR).r * w;
        acc.g += texture2D(uTex, uvG).g * w;
        acc.b += texture2D(uTex, uvB).b * w;
        wSum += w;
      }
      col = acc / wSum;

      float bloom = pow(glassZone, 1.35);
      vec3 warmLight = mix(vec3(1.0, 0.86, 0.62), vec3(0.98, 0.98, 1.0), smoothstep(0.35, 0.95, glassZone));
      col = mix(col, warmLight, bloom * 0.68);
    } else {
      col = texture2D(uTex, vUv).rgb;
    }

    // Subtle silky specular sheen following the fluid water-like bend
    float sheen = pow(clamp(vBend * 0.5 + 0.5, 0.0, 1.0), 3.0) * 0.065;
    col += vec3(sheen);

    // Center dissolve only applies in radial flow mode; ring cards stay solid
    float centerMask = mix(smoothstep(uInnerR * 0.55, uInnerR * 1.35, dist), 1.0, smoothstep(0.15, 0.75, uMorph));
    float alpha = uOpacity * centerMask;

    // Crisp rounded flyer corners (softer when glowing inside the refraction zone)
    float rad = mix(0.032, 0.045, uMorph);
    float dBox = sdRoundBox(vUv - 0.5, vec2(0.5), rad);
    float feather = 0.006 + glassZone * 0.055;
    alpha *= 1.0 - smoothstep(-feather, 0.002, dBox);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

/* ---------- seamless glowing center light (zero visible circumference) ---------- */
const GLASS_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GLASS_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    // Pure Gaussian light falloff that hits 0.0 well before r = 1.0 — zero hard ring
    float glow = exp(-r * r * 5.2);
    float pulse = 1.0 + 0.04 * sin(uTime * 1.4);
    float alpha = clamp(glow * 1.08 * pulse, 0.0, 1.0) * (1.0 - smoothstep(0.75, 1.0, r)) * uOpacity;

    // Bright luminous white core softly transitioning to #f5f5f7
    vec3 col = mix(vec3(0.961, 0.961, 0.969), vec3(1.0, 1.0, 1.0), glow);

    gl_FragColor = vec4(col, alpha);
  }
`;

/* ---------- optical tilt-shift + chromatic bokeh post-process ---------- */
const POST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const POST_FRAG = /* glsl */ `
  uniform sampler2D uScene;
  uniform vec2 uRes;
  uniform float uMorph;
  uniform float uGridMorph;
  uniform float uShowcaseMorph;
  uniform float uStackMorph;
  uniform float uDistortMorph;
  uniform float uIsMobile;
  uniform float uDistortMode;   // 0=Off, 1=Flare, 2=Prism, 3=Barrel Bend, 4=Pincushion Bend
  uniform float uDistortAmount; // 0.0 .. 2.0
  uniform float uTime;
  uniform vec2 uCursor;
  uniform float uCursorAmt;
  varying vec2 vUv;

  vec3 sampleChroma(vec2 uv, vec2 dir) {
    float r = texture2D(uScene, clamp(uv - dir, 0.001, 0.999)).r;
    float g = texture2D(uScene, clamp(uv, 0.001, 0.999)).g;
    float b = texture2D(uScene, clamp(uv + dir, 0.001, 0.999)).b;
    return vec3(r, g, b);
  }

  void main() {
    // --- Full-screen GPU Distortion Stage ("Distort anything") ---
    if (uDistortMorph > 0.01) {
      float dm = smoothstep(0.0, 1.0, uDistortMorph);
      float amt = uDistortAmount * dm;
      vec2 p = vUv - 0.5;
      float aspect = uRes.x / max(uRes.y, 1.0);
      vec2 pa = vec2(p.x * aspect, p.y);
      float r = length(pa);
      float r2 = dot(pa, pa);
      vec2 radDir = pa / max(r, 0.0001);
      vec2 texel = 1.0 / uRes;
      float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;

      vec3 col = texture2D(uScene, vUv).rgb;
      int mode = int(uDistortMode + 0.5);

      if (mode == 1 && amt > 0.01) {
        // FLARE: warm anamorphic optical streak + chromatic glow
        vec3 acc = vec3(0.0);
        float wSum = 0.0;
        float spread = 0.08 * amt;
        for (int i = -6; i <= 6; i++) {
          float fi = (float(i) + jitter * 0.6) / 6.0;
          float w = exp(-fi * fi * 2.4);
          vec2 u = vUv + vec2(fi * spread, 0.0);
          vec3 s = sampleChroma(u, vec2(0.014 * amt, 0.0));
          acc += s * w;
          wSum += w;
        }
        vec3 base = texture2D(uScene, vUv).rgb;
        vec3 streak = acc / wSum;
        float luma = dot(streak, vec3(0.299, 0.587, 0.114));
        col = base + streak * smoothstep(0.35, 0.95, luma) * (0.65 * amt) * vec3(1.15, 0.96, 0.85);
      } else if (mode == 2 && amt > 0.01) {
        // PRISM: crisp center window surrounded by radial rainbow glass zoom-streaks (Frame 3)
        vec2 boxDist = max(abs(p) - vec2(0.20, 0.30), 0.0);
        float edgeMask = smoothstep(0.0, 0.24, length(boxDist));
        if (edgeMask > 0.005) {
          vec3 acc = vec3(0.0);
          float wSum = 0.0;
          float stretch = edgeMask * 0.19 * amt;
          float chroma = edgeMask * 0.048 * amt;
          for (int i = 0; i < 12; i++) {
            float fi = (float(i) + 0.5 + jitter * 0.5) / 12.0;
            float w = 1.0 - fi * 0.55;
            vec2 baseUv = vUv - p * (fi * stretch);
            vec2 cOff = radDir * (chroma * (0.4 + fi * 0.9));
            acc += sampleChroma(baseUv, cOff) * w;
            wSum += w;
          }
          col = acc / wSum;
        }
      } else if (mode == 3 && amt > 0.01) {
        // BEND (Barrel / Fisheye Dome — Frames 1 & 2)
        float k = 0.72 * amt;
        vec2 warped = p / (1.0 + k * r2);
        // Subtle magnification inside the glass dome
        warped *= mix(1.0, 0.82, clamp(amt * 0.45, 0.0, 0.6));
        vec2 uv = warped + 0.5;
        float rim = smoothstep(0.22, 0.68, r);
        vec2 cOff = radDir * (rim * 0.026 * amt);
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
          col = vec3(0.913098, 0.913098, 0.92964); // light frame outside extreme fisheye
        } else {
          col = sampleChroma(uv, cOff);
        }
      } else if (mode == 4 && amt > 0.01) {
        // BEND (Pincushion Hourglass Warp -> Hyper-warp Rainbow Tunnel into 3D Phones)
        float k = 0.85 * amt;
        vec2 warped = p * (1.0 + k * r2 * 1.55);
        vec2 uv = warped + 0.5;
        float rim = smoothstep(0.12, 0.65, r);
        float hyper = smoothstep(1.45, 2.8, amt);
        if (hyper > 0.01) {
          vec3 acc = vec3(0.0);
          float wSum = 0.0;
          float stretch = hyper * 0.24 * (0.3 + r);
          float chroma = (rim * 0.024 * amt) + hyper * 0.05;
          for (int i = -5; i <= 5; i++) {
            float fi = (float(i) + jitter * 0.6) / 5.0;
            float w = exp(-fi * fi * 2.0);
            vec2 su = clamp(uv - radDir * (fi * stretch), 0.001, 0.999);
            acc += sampleChroma(su, radDir * chroma) * w;
            wSum += w;
          }
          col = acc / wSum;
        } else {
          vec2 cOff = radDir * (rim * 0.022 * amt);
          col = sampleChroma(clamp(uv, 0.001, 0.999), cOff);
        }
      }

      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
      return;
    }

    // Clean split-screen mask: right 50% on desktop, bottom 46% on mobile (cards above, text below)
    float splitMask = smoothstep(0.62, 0.96, uGridMorph) * (1.0 - smoothstep(0.0, 0.35, uShowcaseMorph));
    float inCopyHalf = uIsMobile > 0.5 ? step(vUv.y, 0.46) : step(0.5, vUv.x);
    if (splitMask > 0.001 && inCopyHalf > 0.5) {
      vec3 bgLin = vec3(0.913098, 0.913098, 0.92964); // #f5f5f7 in linear space
      vec4 baseCol = texture2D(uScene, vUv);
      gl_FragColor = vec4(mix(baseCol.rgb, bgLin, splitMask), 1.0);
      #include <colorspace_fragment>
      return;
    }

    if (uMorph < 0.01) {
      gl_FragColor = texture2D(uScene, vUv);
      #include <colorspace_fragment>
      return;
    }

    vec2 p = vUv - 0.5;
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 pa = vec2(p.x * aspect, p.y);

    // Base optical depth-of-field map for the 3D ring (transitions to soft top-horizon DoF on the tilted grid)
    float ringWeight = 1.0 - smoothstep(0.1, 0.85, uGridMorph);
    float upperArc = smoothstep(0.02, 0.28, p.y);
    float flankBand = exp(-pow((abs(pa.x) - 0.24) / 0.16, 2.0)) * smoothstep(-0.24, 0.16, p.y);
    float outerSoft = smoothstep(0.32, 0.62, length(pa)) * 0.4;

    float ringBlur = clamp(upperArc * 0.78 + flankBand * 0.64 + outerSoft, 0.0, 1.0);
    float sharpFocus = exp(-pow(pa.x / 0.11, 2.0)) * smoothstep(0.16, -0.08, p.y);
    ringBlur = clamp(ringBlur * (1.0 - sharpFocus * 0.85), 0.0, 1.0);

    // Subtle distance DoF on the far top edge of the tilted split-screen grid (calms in showcase)
    float gridTopBlur = smoothstep(0.24, 0.48, p.y) * 0.45 * smoothstep(0.3, 1.0, uGridMorph) * (1.0 - smoothstep(0.0, 0.5, uShowcaseMorph));
    float baseBlur = ringBlur * ringWeight + gridTopBlur;

    // Interactive cursor-following optical bokeh + prism lens (calms when the crisp deck locks in)
    vec2 toCursor = (vUv - uCursor) * vec2(aspect, 1.0);
    float cDist = length(toCursor);
    float cursorBlur = exp(-cDist * cDist * 26.0) * uCursorAmt * (0.45 + 0.55 * ringWeight) * (1.0 - smoothstep(0.0, 0.6, uStackMorph));

    float blurField = clamp(max(baseBlur, cursorBlur * 1.15), 0.0, 1.0) * smoothstep(0.05, 0.85, uMorph) * (1.0 - smoothstep(0.2, 0.9, uStackMorph));

    if (blurField < 0.01) {
      gl_FragColor = texture2D(uScene, vUv);
      #include <colorspace_fragment>
      return;
    }

    // 16-tap golden-angle spiral bokeh with per-pixel rotation dither + RGB chromatic split
    float radius = blurField * (14.0 + cursorBlur * 8.0);
    vec2 texel = 1.0 / uRes;
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.28318;

    // Chromatic dispersion blends smoothly from screen-radial to cursor-radial under the pointer
    vec2 baseDir = normalize(pa + vec2(0.0001));
    vec2 curDir = normalize(toCursor + vec2(0.0001));
    vec2 chromaVec = normalize(mix(baseDir, curDir, clamp(cursorBlur * 1.4, 0.0, 1.0)));
    vec2 chromaDir = chromaVec * (blurField * (5.0 + cursorBlur * 5.5)) * texel;

    vec3 acc = vec3(0.0);
    float wSum = 0.0;
    const float GOLDEN = 2.3999632;

    for (int i = 0; i < 16; i++) {
      float fi = (float(i) + 0.5) / 16.0;
      float r = sqrt(fi) * radius;
      float a = float(i) * GOLDEN + jitter;
      vec2 off = vec2(cos(a), sin(a)) * r * texel;
      float w = 1.0 - fi * 0.35;

      float cr = texture2D(uScene, clamp(vUv + off - chromaDir, 0.001, 0.999)).r;
      float cg = texture2D(uScene, clamp(vUv + off, 0.001, 0.999)).g;
      float cb = texture2D(uScene, clamp(vUv + off + chromaDir, 0.001, 0.999)).b;

      acc += vec3(cr, cg, cb) * w;
      wSum += w;
    }

    gl_FragColor = vec4(acc / wSum, 1.0);
    #include <colorspace_fragment>
  }
`;

export function initHeroStage(container, { reduced = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero__canvas';
  container.append(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0xf5f5f7, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
  camera.position.z = 7.2;

  // Offscreen target + fullscreen post-process quad for the optical ring blur
  const rt = new THREE.WebGLRenderTarget(1, 1, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    samples: 4,
  });
  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    vertexShader: POST_VERT,
    fragmentShader: POST_FRAG,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uScene: { value: rt.texture },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMorph: { value: 0 },
      uGridMorph: { value: 0 },
      uShowcaseMorph: { value: 0 },
      uStackMorph: { value: 0 },
      uDistortMorph: { value: 0 },
      uIsMobile: { value: 0 },
      uDistortMode: { value: 3 },
      uDistortAmount: { value: 1.4 },
      uTime: { value: 0 },
      uCursor: { value: new THREE.Vector2(0.5, 0.5) },
      uCursorAmt: { value: 0 },
    },
  });
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

  const textures = FOOD_SOURCES.map((spec) => makeFoodTexture(spec));
  const geo = new THREE.PlaneGeometry(1.05, 1.32, 22, 22);

  const CARD_COUNT = 30;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const cards = [];

  const sharedCenter = new THREE.Vector2(0, 0.08);
  const radii = { inner: 1.05, outer: 2.15, far: 4.4 };

  for (let i = 0; i < CARD_COUNT; i++) {
    const angle = i * goldenAngle + ((i % 3) - 1) * 0.14;
    const mat = new THREE.ShaderMaterial({
      vertexShader: CARD_VERT,
      fragmentShader: CARD_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTex: { value: textures[i % textures.length] },
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uMorph: { value: 0 },
        uGridMorph: { value: 0 },
        uCarouselBend: { value: 0 },
        uSeed: { value: (i * 0.371) % 1 },
        uDir: { value: new THREE.Vector2(Math.cos(angle), Math.sin(angle)) },
        uCenter: { value: sharedCenter },
        uInnerR: { value: radii.inner },
        uOuterR: { value: radii.outer },
        uFarR: { value: radii.far },
        uRot: { value: 0 },
        uOpacity: { value: 0 },
      },
    });

    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    cards.push({
      mesh,
      mat,
      index: i,
      angle,
      cos: Math.cos(angle),
      sin: Math.sin(angle),
      p: i / CARD_COUNT,
      speed: 0.052 + (i % 4) * 0.008,
      baseRot: ((i * 53) % 60 - 30) * (Math.PI / 180),
      spin: (i % 2 ? 1 : -1) * (0.28 + (i % 5) * 0.06),
      scaleMul: 0.84 + (i % 4) * 0.09,
      // Keep radial stream airy (16 active in stream) while all 26 fill the 3D carousel ring
      // Base mixed-menu texture index (used in hero, ring, grid, deck, distort)
      baseTex: textures[i % textures.length],
      inStream: i < 16,
      ringAngle: (i / CARD_COUNT) * Math.PI * 2,
      // 5 cols x 6 rows tilted grid slot (ordered so back of ring peels up first into top rows)
      gridCol: i % 5,
      gridRow: Math.floor(i / 5),
    });
  }

  // Seamless glowing center light
  const glassMat = new THREE.ShaderMaterial({
    vertexShader: GLASS_VERT,
    fragmentShader: GLASS_FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 } },
  });
  const glassMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 2.85), glassMat);
  glassMesh.position.set(0, 0.08, 0.45);
  glassMesh.renderOrder = 2000;
  scene.add(glassMesh);

  let viewW = 8, viewH = 5, isMobile = false;
  const resize = () => {
    const w = container.clientWidth || innerWidth;
    const h = container.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    rt.setSize(Math.max(1, Math.round(w * dpr)), Math.max(1, Math.round(h * dpr)));
    postMat.uniforms.uRes.value.set(w * dpr, h * dpr);
    camera.aspect = w / h;
    isMobile = camera.aspect < 0.92;
    postMat.uniforms.uIsMobile.value = isMobile ? 1 : 0;
    camera.updateProjectionMatrix();

    const vFov = THREE.MathUtils.degToRad(camera.fov);
    viewH = 2 * Math.tan(vFov / 2) * 7.2;
    viewW = viewH * camera.aspect;

    const minDim = Math.min(viewW, viewH);
    radii.inner = minDim * 0.21;
    radii.outer = minDim * 0.44;
    radii.far = Math.hypot(viewW * 0.5, viewH * 0.5) * 1.15;

    const glassSize = minDim * 0.85;
    glassMesh.scale.set(glassSize / 2.85, glassSize / 2.85, 1);

    cards.forEach((c) => {
      c.mat.uniforms.uInnerR.value = radii.inner;
      c.mat.uniforms.uOuterR.value = radii.outer;
      c.mat.uniforms.uFarR.value = radii.far;
    });
  };
  resize();
  addEventListener('resize', resize);

  let mx = 0, my = 0, tmx = 0, tmy = 0;
  let cx = 0.5, cy = 0.5, tcx = 0.5, tcy = 0.5, cursorAmt = 0, targetCursorAmt = 0;
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      tmx = (e.clientX / innerWidth - 0.5) * 2;
      tmy = -(e.clientY / innerHeight - 0.5) * 2;
      tcx = e.clientX / innerWidth;
      tcy = 1 - e.clientY / innerHeight;
      targetCursorAmt = 1;
    });
    addEventListener('pointerleave', () => { targetCursorAmt = 0; });
  }

  let time = 0;
  const state = {
    active: true, gate: 0, morph: 0, ringScroll: 0, gridMorph: 0, gridSlide: 0,
    showcaseMorph: 0, showcaseIdx: 0, stackMorph: 0,
    distortMorph: 0, distortPan: 0, distortMode: 3, distortAmount: 1.4, userOverride: false,
  };

  const clearLight = new THREE.Color(0xf5f5f7);
  const clearDark = new THREE.Color(0x060608);
  const clearCur = new THREE.Color(0xf5f5f7);

  // Reusable quaternion & vector helpers for silky multi-stage morphs
  const qA = new THREE.Quaternion();
  const qB = new THREE.Quaternion();
  const qC = new THREE.Quaternion();
  const qD0 = new THREE.Quaternion();
  const qD1 = new THREE.Quaternion();
  const qD = new THREE.Quaternion();
  const qE = new THREE.Quaternion();
  const qMid = new THREE.Quaternion();
  const qABC = new THREE.Quaternion();
  const qABCD = new THREE.Quaternion();
  const qFinal = new THREE.Quaternion();
  const eTmp = new THREE.Euler();
  // Tilted 3D perspective plane for the left-half split-screen grid
  const gridQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.76, 0.24, 0.44, 'YXZ'));
  const gridVec = new THREE.Vector3();

  // Shared tilt quaternion for the open cylindrical Carousel
  const carouselTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.24, 0, 0.11, 'YXZ'));
  const cylLocal = new THREE.Vector3();
  const qLocal = new THREE.Quaternion();

  // All 7 courses use the "Sides" upright 3D depth-field arrangement, shifting slightly per course
  const evalShowcase = (mode, i, N, t, minDim, centerX, outQ) => {
    let x = centerX, y = 0, z = 0, sc = minDim * 0.12, op = 1;
    outQ.identity(); // crisp upright front-facing cards
    const phase = mode * 1.15;
    if (i < 7) {
      // Foreground hero cluster right around centerX (each course shifts the cluster subtly)
      const offsets = [
        [-0.08, 0.02, 1.35, 0.155],
        [0.09, -0.04, 1.45, 0.155],
        [0.0, 0.14, 0.95, 0.14],
        [0.18, 0.08, 0.75, 0.125],
        [-0.14, -0.15, 0.55, 0.12],
        [0.04, -0.2, 0.35, 0.115],
        [0.24, -0.12, 0.25, 0.11],
      ];
      const slot = (i + mode * 2) % offsets.length;
      const [ox, oy, oz, os] = offsets[slot];
      x = centerX + ox * minDim;
      y = oy * minDim + Math.sin(t * 0.8 + i * 1.3 + phase) * 0.04;
      z = oz + Math.cos(t * 0.6 + i + phase) * 0.08;
      sc = minDim * os;
    } else {
      // Distant tiny cards scattered wide in deep Z perspective, drifting forward smoothly
      const k = i - 7;
      const phi = k * 2.3999632 + 0.6 + mode * 0.45;
      const spread = 0.28 + ((k * 37) % 100) / 100 * 0.62;
      const zCycle = ((k / (N - 7)) + t * 0.035) % 1;
      z = -5.2 + zCycle * 4.4;
      x = centerX + Math.cos(phi) * spread * minDim * 0.85;
      y = Math.sin(phi) * spread * minDim * 0.72;
      sc = minDim * (0.09 + (k % 3) * 0.015);
      op = Math.min(zCycle / 0.15, (1 - zCycle) / 0.15, 1);
    }
    return { x, y, z, sc, op };
  };

  // Quintic smootherstep (zero velocity & zero acceleration at both ends) + frame-rate-independent damping
  const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  let curMorph = 0, curRing = 0, curGrid = 0, curSlide = 0, curShowcase = 0, curIdx = 0, curStack = 0, curDistort = 0, curPan = 0, curAmt = 1.4;

  const tick = (dt, scrollVel = 0) => {
    if (!state.active && state.gate >= 1) return;
    time += dt;
    const damp = 1 - Math.exp(-5.2 * dt);
    mx += (tmx - mx) * 0.05;
    my += (tmy - my) * 0.05;
    cx += (tcx - cx) * 0.12;
    cy += (tcy - cy) * 0.12;
    cursorAmt += (targetCursorAmt - cursorAmt) * 0.07;

    curMorph += (THREE.MathUtils.clamp(state.morph, 0, 1) - curMorph) * damp;
    curRing += (state.ringScroll - curRing) * damp;
    curGrid += (THREE.MathUtils.clamp(state.gridMorph, 0, 1) - curGrid) * damp;
    curSlide += (state.gridSlide - curSlide) * damp;
    curShowcase += (THREE.MathUtils.clamp(state.showcaseMorph, 0, 1) - curShowcase) * damp;
    curIdx += (THREE.MathUtils.clamp(state.showcaseIdx, 0, 6) - curIdx) * damp;
    curStack += (THREE.MathUtils.clamp(state.stackMorph, 0, 1) - curStack) * damp;
    curDistort += (THREE.MathUtils.clamp(state.distortMorph, 0, 1) - curDistort) * damp;
    curPan += (state.distortPan - curPan) * damp;
    curAmt += (state.distortAmount - curAmt) * damp;

    const mGlobal = curMorph;
    const mEase = smooth(mGlobal);
    const gGlobal = curGrid;
    const gEase = smooth(gGlobal);
    const sGlobal = curShowcase;
    const sEase = smooth(sGlobal);
    const kGlobal = curStack;
    const kEase = smooth(kGlobal);
    const dGlobal = curDistort;
    const dEase = smooth(dGlobal);
    const flowFactor = 1 - mGlobal;

    // Darken clear color to obsidian black gutters during "Distort anything"
    clearCur.lerpColors(clearLight, clearDark, dEase);
    renderer.setClearColor(clearCur, 1);

    // Camera smoothly elevates for the 3D ring, settles for split-screen & showcase, centers for deck & distort wall
    const camYGrid = THREE.MathUtils.lerp(mEase * 2.55, 0.22, gEase);
    const camZGrid = THREE.MathUtils.lerp(THREE.MathUtils.lerp(7.2, 7.4, mEase), 6.8, gEase);
    const camYShow = THREE.MathUtils.lerp(camYGrid, 0.12, sEase);
    const camZShow = THREE.MathUtils.lerp(camZGrid, 7.1, sEase);
    const camY = THREE.MathUtils.lerp(camYShow, 0, Math.max(kEase, dEase));
    const camZ = THREE.MathUtils.lerp(THREE.MathUtils.lerp(camZShow, 7.0, kEase), 6.2, dEase);
    camera.position.set(0, camY, camZ);
    camera.lookAt(0, THREE.MathUtils.lerp(-0.05 * mEase, 0, Math.max(gEase, sEase, kEase, dEase)), 0);

    // Subtle responsive shift of the center with pointer
    sharedCenter.set(mx * 0.18 * flowFactor, 0.08 * flowFactor + my * 0.14 * flowFactor);
    glassMesh.position.x = sharedCenter.x;
    glassMesh.position.y = sharedCenter.y;
    glassMat.uniforms.uTime.value = time;
    glassMat.uniforms.uOpacity.value = Math.max(0, 1 - mGlobal * 1.6);

    const rxMax = viewW * 0.62;
    const ryMax = viewH * 0.65;
    const vBoost = Math.min(Math.abs(scrollVel) * 0.0022, 0.07) * flowFactor;

    // 3D fanned cylinder / rolodex ring: rotates ONLY with scroll (bigger & lusher on mobile)
    const minDim = Math.min(viewW, viewH);
    const ringR = isMobile ? viewW * 0.34 : Math.min(viewW * 0.16, minDim * 0.27);
    const ringScale = isMobile ? viewW * 0.34 : Math.min(minDim * 0.2, 1.02);
    const ringSpin = curRing * 2.0;

    // Pose C: 5x6 tilted perspective grid (left 50% on desktop, top 54% above copy on mobile)
    const gridCardScale = isMobile ? Math.min(viewW * 0.29, 0.92) : Math.min(minDim * 0.23, 1.24);
    const spacingX = 1.16 * gridCardScale;
    const spacingY = 1.44 * gridCardScale;
    const gridCenterX = isMobile ? 0 : -viewW * 0.28;
    const gridCenterY = isMobile ? viewH * 0.24 : 0.06;
    const gridCenterZ = 0.15;

    // Pose D: Preset showcase (right side on desktop, centered-lower below list on mobile)
    const showcaseCenterX = isMobile ? 0 : viewW * 0.21;
    const showcaseYOff = isMobile ? -viewH * 0.14 : 0;
    const idx0 = Math.floor(curIdx);
    const idx1 = Math.min(idx0 + 1, 6);
    const idxFrac = smooth(curIdx - idx0);
    const activeCourse = Math.round(THREE.MathUtils.clamp(curIdx, 0, 6));
    const inCourseMode = sEase > 0.35 && kEase < 0.35;

    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      // Swap card image dynamically to match the active course when in the 7-course showcase
      if (inCourseMode) {
        const pool = COURSE_TEX_MAP[activeCourse];
        c.mat.uniforms.uTex.value = textures[pool[i % pool.length]];
      } else {
        c.mat.uniforms.uTex.value = c.baseTex;
      }
      if (!reduced) {
        c.p = (c.p + (c.speed + vBoost) * dt * (1 - mGlobal * 0.85)) % 1;
      }

      const stagger = (i / cards.length) * 0.26;
      const m = smooth(THREE.MathUtils.clamp((mGlobal - stagger * 0.5) / (1 - stagger * 0.5), 0, 1));

      // Stagger Pose B -> Pose C peel by grid row (back/top cards peel up and lay flat first!)
      const rowNorm = (c.gridRow * 5 + c.gridCol) / (cards.length - 1);
      const gSpan = 0.62;
      const gStart = rowNorm * (1 - gSpan);
      const g = smooth(THREE.MathUtils.clamp((gGlobal - gStart) / gSpan, 0, 1));

      // Stagger Pose C -> Pose D swoop across to the right-side showcase
      const sSpan = 0.65;
      const sStart = (i / cards.length) * (1 - sSpan);
      const s = smooth(THREE.MathUtils.clamp((sGlobal - sStart) / sSpan, 0, 1));

      // --- Pose A: Radial glowing stream ---
      const p = c.p * state.gate;
      const radial = Math.pow(p, 1.42);
      const ax = sharedCenter.x + c.cos * radial * rxMax;
      const ay = sharedCenter.y + c.sin * radial * ryMax;
      const az = -0.35 + p * 0.72;
      const aScale = (0.34 + Math.pow(p, 1.15) * 1.05) * c.scaleMul;
      const aRotX = Math.sin(time * 1.4 + i * 1.3) * 0.16 * (0.4 + p * 0.6);
      const aRotY = Math.cos(time * 1.2 + i * 0.9) * 0.18 * (0.4 + p * 0.6);
      const aRotZ = c.baseRot + p * c.spin;
      const fadeIn = Math.min(Math.max((p - 0.02) / 0.14, 0), 1);
      const fadeOut = 1 - Math.min(Math.max((p - 0.86) / 0.14, 0), 1);
      const aOpacity = c.inStream ? fadeIn * fadeOut * state.gate : 0;

      // --- Pose B: 3D fanned circular carousel ring in true horizontal XZ plane ---
      const theta = c.ringAngle + ringSpin;
      const bx = Math.sin(theta) * ringR;
      const bz = Math.cos(theta) * ringR;
      const by = 0;
      const bRotY = theta + Math.PI * 0.5;
      const bScale = ringScale;
      const bOpacity = state.gate;

      // --- Blend A -> B ---
      const swoop = Math.sin(m * Math.PI);
      const swirlAngle = swoop * 0.45 * (i % 2 ? 1 : -1);
      const rawX = THREE.MathUtils.lerp(ax, bx, m);
      const rawY = THREE.MathUtils.lerp(ay, by, m);
      const abX = rawX * Math.cos(swirlAngle) - rawY * Math.sin(swirlAngle);
      const abY = rawX * Math.sin(swirlAngle) + rawY * Math.cos(swirlAngle);
      const abZ = THREE.MathUtils.lerp(az, bz, m) + swoop * 0.35;
      const abScale = THREE.MathUtils.lerp(aScale, bScale, m);

      qA.setFromEuler(eTmp.set(aRotX, aRotY, aRotZ, 'XYZ'));
      qB.setFromEuler(eTmp.set(0, bRotY, 0, 'XYZ'));
      qMid.slerpQuaternions(qA, qB, m);

      // --- Pose C: Tilted 5x6 3D grid on the left 50% of screen with alternating row conveyor slide ---
      const rowDir = c.gridRow % 2 === 0 ? -1 : 1;
      const rawCol = c.gridCol + rowDir * curSlide * 2.1;
      const wrappedCol = (((rawCol % 5) + 5) % 5) - 2.0;
      gridVec.set(wrappedCol * spacingX, (2.5 - c.gridRow) * spacingY, 0).applyQuaternion(gridQuat);
      const cxPos = gridCenterX + gridVec.x;
      const cyPos = gridCenterY + gridVec.y;
      const czPos = gridCenterZ + gridVec.z;

      // --- Blend (AB) -> C with graceful upward peel arc ---
      const peelArc = Math.sin(g * Math.PI);
      const abcX = THREE.MathUtils.lerp(abX, cxPos, g);
      const abcY = THREE.MathUtils.lerp(abY, cyPos, g) + peelArc * 0.65;
      const abcZ = THREE.MathUtils.lerp(abZ, czPos, g) + peelArc * 0.4;
      const abcScale = THREE.MathUtils.lerp(abScale, gridCardScale, g);
      qC.copy(gridQuat);
      qABC.slerpQuaternions(qMid, qC, g);
      const abcOpacity = THREE.MathUtils.lerp(aOpacity, bOpacity, smooth(THREE.MathUtils.clamp(m * 1.35, 0, 1)));

      // --- Pose D: Right-side 7-category preset showcase ---
      let abcdX = abcX, abcdY = abcY, abcdZ = abcZ, abcdScale = abcScale, abcdOpacity = abcOpacity;
      qABCD.copy(qABC);

      if (s > 0.001) {
        const d0 = evalShowcase(idx0, i, cards.length, time, minDim, showcaseCenterX, qD0);
        let dx = d0.x, dy = d0.y, dz = d0.z, dSc = d0.sc, dOp = d0.op;
        qD.copy(qD0);
        if (idx1 !== idx0 && idxFrac > 0.001) {
          const d1 = evalShowcase(idx1, i, cards.length, time, minDim, showcaseCenterX, qD1);
          const swapArc = Math.sin(idxFrac * Math.PI) * 0.25;
          dx = THREE.MathUtils.lerp(d0.x, d1.x, idxFrac);
          dy = THREE.MathUtils.lerp(d0.y, d1.y, idxFrac) + swapArc * ((i % 2) ? 1 : -1) * 0.4;
          dz = THREE.MathUtils.lerp(d0.z, d1.z, idxFrac) + swapArc;
          dSc = THREE.MathUtils.lerp(d0.sc, d1.sc, idxFrac);
          dOp = THREE.MathUtils.lerp(d0.op, d1.op, idxFrac);
          qD.slerpQuaternions(qD0, qD1, idxFrac);
        }
        const flyArc = Math.sin(s * Math.PI);
        abcdX = THREE.MathUtils.lerp(abcX, dx, s);
        abcdY = THREE.MathUtils.lerp(abcY, dy + showcaseYOff, s) + flyArc * 0.5;
        abcdZ = THREE.MathUtils.lerp(abcZ, dz, s) + flyArc * 0.45;
        abcdScale = THREE.MathUtils.lerp(abcScale, dSc, s);
        abcdOpacity = THREE.MathUtils.lerp(abcOpacity, dOp * state.gate, s);
        qABCD.slerpQuaternions(qABC, qD, s);
      }

      // --- Pose E: Centered fanned vertical deck of 10 cards ---
      let x = abcdX, y = abcdY, z = abcdZ, sc = abcdScale, opacity = abcdOpacity;
      qFinal.copy(qABCD);

      if (kGlobal > 0.001) {
        const deckCount = 10;
        const kSpan = 0.65;
        const kStart = (i / cards.length) * (1 - kSpan);
        const k = smooth(THREE.MathUtils.clamp((kGlobal - kStart) / kSpan, 0, 1));
        const u = Math.min(i, deckCount - 1) / (deckCount - 1);
        const ex = (u - 0.5) * minDim * 0.16;
        const ey = (u - 0.5) * 0.04;
        const ez = -0.35 + u * 0.9;
        const eSc = minDim * (0.21 + u * 0.032);
        const eOp = i < deckCount ? state.gate : 0;
        qE.setFromEuler(eTmp.set(0, 0, 0.13 - u * 0.25, 'XYZ'));

        const stackArc = Math.sin(k * Math.PI);
        x = THREE.MathUtils.lerp(abcdX, ex, k);
        y = THREE.MathUtils.lerp(abcdY, ey, k) + stackArc * 0.25;
        z = THREE.MathUtils.lerp(abcdZ, ez, k) + stackArc * 0.3;
        sc = THREE.MathUtils.lerp(abcdScale, eSc, k);
        opacity = THREE.MathUtils.lerp(abcdOpacity, eOp, k);
        qFinal.slerpQuaternions(qABCD, qE, k);
      }

      // --- Pose F: Giant edge-to-edge full-screen poster wall for "Distort anything" ---
      if (dGlobal > 0.001) {
        const cols = 6, rows = 3;
        const dIdx = i % (cols * rows);
        const dc = dIdx % cols;
        const dr = Math.floor(dIdx / cols);
        const tileSc = Math.max(viewH * 0.56, 2.75);
        const spX = 1.1 * tileSc;
        const spY = 1.38 * tileSc;
        // Continuous horizontal pan across the giant posters with seamless wrapping
        const rawC = dc - curPan * 2.6;
        const wrapC = (((rawC % cols) + cols) % cols) - (cols - 1) * 0.5;
        const fx = wrapC * spX;
        const fy = (1 - dr) * spY;
        const fz = 0.0;
        const fOp = i < (cols * rows) ? state.gate : 0;

        x = THREE.MathUtils.lerp(x, fx, dEase);
        y = THREE.MathUtils.lerp(y, fy, dEase);
        z = THREE.MathUtils.lerp(z, fz, dEase);
        sc = THREE.MathUtils.lerp(sc, tileSc, dEase);
        opacity = THREE.MathUtils.lerp(opacity, fOp, dEase);
        qE.identity();
        qFinal.slerpQuaternions(qFinal, qE, dEase);
      }

      c.mesh.position.set(x, y, z);
      c.mesh.scale.set(sc, sc, 1);
      c.mesh.quaternion.copy(qFinal);

      // True camera-distance back-to-front sorting
      const camDist = camera.position.distanceTo(c.mesh.position);
      c.mesh.renderOrder = Math.round((30 - camDist) * 100);

      c.mat.uniforms.uTime.value = time;
      c.mat.uniforms.uProgress.value = p;
      c.mat.uniforms.uMorph.value = m;
      c.mat.uniforms.uGridMorph.value = g;
      // Keep cards flat in the "Sides" depth-field showcase
      c.mat.uniforms.uCarouselBend.value = 0;
      c.mat.uniforms.uRot.value = THREE.MathUtils.lerp(aRotZ, 0, m);
      c.mat.uniforms.uOpacity.value = opacity;
    }

    postMat.uniforms.uMorph.value = mEase;
    postMat.uniforms.uGridMorph.value = gEase;
    postMat.uniforms.uShowcaseMorph.value = sEase;
    postMat.uniforms.uStackMorph.value = kEase;
    postMat.uniforms.uDistortMorph.value = dEase;
    postMat.uniforms.uDistortMode.value = state.distortMode;
    postMat.uniforms.uDistortAmount.value = curAmt;
    postMat.uniforms.uTime.value = time;
    postMat.uniforms.uCursor.value.set(cx, cy);
    postMat.uniforms.uCursorAmt.value = cursorAmt;

    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  };

  return { state, tick };
}
