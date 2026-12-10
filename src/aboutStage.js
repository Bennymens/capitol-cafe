import * as THREE from 'three';

/* ---------- 7 story textures for the single falling, flipping 3D card ---------- */
const STORY_IMGS = [
  '/cards/dish-6.jpg', // Chef plating
  '/cards/dish-1.jpg', // Smoky Jollof
  '/cards/dish-5.jpg', // Luxury buffet spread
  '/cards/dish-4.jpg', // Candlelit guests
  '/cards/dish-3.jpg', // Grilled mains
  '/cards/dish-7.jpg', // Plated delicacies
  '/cards/dish-8.jpg', // Event hospitality
];

function loadCardTexture(url) {
  const W = 640, H = 800;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#1f1916';
  g.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const sc = Math.max(W / iw, H / ih);
    const dw = iw * sc, dh = ih * sc;
    g.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    tex.needsUpdate = true;
  };
  img.src = url;
  return tex;
}

const FALL_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uVel;
  uniform float uFlip;
  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Silky falling-paper air-resistance ripples + diagonal flex during flips
    float air = 0.055 + clamp(abs(uVel) * 0.35, 0.0, 0.22);
    float w1 = sin(uv.x * 3.4 - uTime * 2.1) * cos(uv.y * 2.8 - uTime * 1.5);
    float w2 = sin((uv.x + uv.y) * 3.0 - uTime * 2.6);
    float bend = (w1 * 0.65 + w2 * 0.35) * air;

    // Graceful curl along the horizontal axis while tumbling
    float curl = sin(uFlip * 3.14159) * -0.28 * ((uv.x - 0.5) * (uv.x - 0.5) * 4.0);
    pos.z += bend + curl;
    pos.x += w2 * 0.02 * air;

    vWave = w1;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FALL_FRAG = /* glsl */ `
  uniform sampler2D uTexFront;
  uniform sampler2D uTexBack;
  uniform float uVel;
  varying vec2 vUv;
  varying float vWave;

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    // Flip UV horizontally on the back face so back-side photos are never mirrored
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    float chroma = clamp(abs(uVel) * 0.028, 0.0, 0.026);

    vec3 col;
    if (gl_FrontFacing) {
      col.r = texture2D(uTexFront, clamp(uv + vec2(chroma, 0.0), 0.002, 0.998)).r;
      col.g = texture2D(uTexFront, uv).g;
      col.b = texture2D(uTexFront, clamp(uv - vec2(chroma, 0.0), 0.002, 0.998)).b;
    } else {
      col.r = texture2D(uTexBack, clamp(uv + vec2(chroma, 0.0), 0.002, 0.998)).r;
      col.g = texture2D(uTexBack, uv).g;
      col.b = texture2D(uTexBack, clamp(uv - vec2(chroma, 0.0), 0.002, 0.998)).b;
    }

    // Subtle specular silk sheen across the bending paper
    col += vec3(pow(clamp(vWave * 0.5 + 0.5, 0.0, 1.0), 3.0) * 0.075);

    // Crisp rounded card corners
    float dBox = sdRoundBox(vUv - 0.5, vec2(0.5), 0.045);
    float alpha = 1.0 - smoothstep(-0.005, 0.003, dBox);
    if (alpha < 0.005) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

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
  uniform vec2 uCursor;
  uniform float uCursorAmt;
  uniform float uVel;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - 0.5;
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 toCursor = (vUv - uCursor) * vec2(aspect, 1.0);
    float cDist = length(toCursor);
    float cLens = exp(-cDist * cDist * 26.0) * uCursorAmt;
    float velBlur = clamp(abs(uVel) * 0.55, 0.0, 0.5);
    float blurAmt = clamp(max(cLens, velBlur), 0.0, 1.0);

    if (blurAmt < 0.01) {
      gl_FragColor = texture2D(uScene, vUv);
      #include <colorspace_fragment>
      return;
    }

    vec2 texel = 1.0 / uRes;
    vec2 dir = normalize(toCursor + vec2(0.0001));
    float radius = blurAmt * 12.0;
    vec2 chromaDir = dir * (blurAmt * 4.8) * texel;
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.28318;

    vec3 acc = vec3(0.0);
    float aSum = 0.0;
    float wSum = 0.0;
    const float GOLDEN = 2.3999632;
    for (int i = 0; i < 12; i++) {
      float fi = (float(i) + 0.5) / 12.0;
      float r = sqrt(fi) * radius;
      float a = float(i) * GOLDEN + jitter;
      vec2 off = vec2(cos(a), sin(a)) * r * texel;
      float w = 1.0 - fi * 0.35;
      vec4 sr = texture2D(uScene, clamp(vUv + off - chromaDir, 0.001, 0.999));
      vec4 sg = texture2D(uScene, clamp(vUv + off, 0.001, 0.999));
      vec4 sb = texture2D(uScene, clamp(vUv + off + chromaDir, 0.001, 0.999));
      acc.r += sr.r * sr.a * w;
      acc.g += sg.g * sg.a * w;
      acc.b += sb.b * sb.a * w;
      aSum += ((sr.a + sg.a + sb.a) / 3.0) * w;
      wSum += w;
    }

    float outA = aSum / wSum;
    if (outA < 0.003) discard;
    gl_FragColor = vec4(acc / max(aSum, 0.0001), outA);
    #include <colorspace_fragment>
  }
`;

export function initAboutStage(container, { reduced = false, steps = 12 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'about__canvas';
  container.append(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 0, 6.8);

  const textures = STORY_IMGS.map(loadCardTexture);

  const geo = new THREE.PlaneGeometry(1.75, 2.25, 36, 36);
  const mat = new THREE.ShaderMaterial({
    vertexShader: FALL_VERT,
    fragmentShader: FALL_FRAG,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTexFront: { value: textures[0] },
      uTexBack: { value: textures[1] },
      uTime: { value: 0 },
      uVel: { value: 0 },
      uFlip: { value: 0 },
    },
  });
  const card = new THREE.Mesh(geo, mat);
  scene.add(card);

  // Offscreen render target + cursor optical bokeh post-pass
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
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uScene: { value: rt.texture },
      uRes: { value: new THREE.Vector2(1, 1) },
      uCursor: { value: new THREE.Vector2(0.5, 0.5) },
      uCursorAmt: { value: 0 },
      uVel: { value: 0 },
    },
  });
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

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
    camera.updateProjectionMatrix();
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    viewH = 2 * Math.tan(vFov / 2) * camera.position.z;
    viewW = viewH * camera.aspect;
  };
  resize();
  addEventListener('resize', resize);

  let cx = 0.5, cy = 0.5, tcx = 0.5, tcy = 0.5, cursorAmt = 0, targetCursorAmt = 0;
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      tcx = e.clientX / innerWidth;
      tcy = 1 - e.clientY / innerHeight;
      targetCursorAmt = 1;
    });
    addEventListener('pointerleave', () => { targetCursorAmt = 0; });
  }

  const state = { progress: 0 };
  let curP = 0, vel = 0, time = 0;

  const tick = (dt) => {
    time += dt;
    const damp = 1 - Math.exp(-5.0 * dt);
    const prevP = curP;
    curP += (THREE.MathUtils.clamp(state.progress, 0, 1) - curP) * damp;
    vel += (((curP - prevP) / Math.max(dt, 0.008)) - vel) * 0.14;

    cx += (tcx - cx) * 0.12;
    cy += (tcy - cy) * 0.12;
    cursorAmt += (targetCursorAmt - cursorAmt) * 0.08;

    // N checkpoints across progress [0..1] -> stage in [0..steps]
    const stage = curP * steps;

    // Smooth S-curve horizontal sway as the single card falls from checkpoint to checkpoint:
    // Even CPs (card right) <-> Odd CPs (card left) -> Finale (card center)
    const finaleBlend = THREE.MathUtils.smoothstep(stage, steps - 0.85, steps);
    const swayAmp = isMobile ? viewW * 0.08 : viewW * 0.21;
    const xSway = Math.cos(stage * Math.PI) * swayAmp;
    const x = THREE.MathUtils.lerp(xSway, 0, finaleBlend);

    // Falling arc: gentle drop pulse between checkpoints + buoyant float in air
    const fallDrop = -Math.sin(stage * Math.PI) * (isMobile ? 0.18 : 0.28);
    const floatY = reduced ? 0 : Math.sin(time * 1.35) * 0.07;
    const baseY = isMobile ? viewH * 0.19 : 0;
    const y = THREE.MathUtils.lerp(baseY + fallDrop + floatY, floatY * 0.6, finaleBlend);

    // Depth breathing as it tumbles forward and settles into the hero finale
    const z = Math.sin(stage * Math.PI) * 0.45 + finaleBlend * 0.55;

    // Half-flip per checkpoint (0 -> pi -> 2pi ... -> steps*pi) so each checkpoint reveals a fresh dish side!
    const rotY = stage * Math.PI;
    const rotX = Math.sin(stage * Math.PI * 2) * 0.24 * (1 - finaleBlend) + (reduced ? 0 : Math.cos(time * 0.9) * 0.04);
    const rotZ = -Math.sin(stage * Math.PI) * 0.18 * (1 - finaleBlend);

    // Swap front/back textures seamlessly while each side is facing away!
    const frontStep = Math.floor((stage + 0.5) / 2);
    const backStep = Math.max(0, Math.floor((stage - 0.5) / 2));
    const frontIdx = (frontStep * 2) % textures.length;
    const backIdx = (backStep * 2 + 1) % textures.length;
    mat.uniforms.uTexFront.value = textures[frontIdx];
    mat.uniforms.uTexBack.value = textures[backIdx];

    const baseScale = isMobile ? Math.min(viewW * 0.36, 0.96) : Math.min(viewH * 0.28, 1.32);
    const scale = baseScale * (1.0 + finaleBlend * 0.14);

    card.position.set(x, y, z);
    card.rotation.set(rotX, rotY, rotZ);
    card.scale.setScalar(scale);

    mat.uniforms.uTime.value = time;
    mat.uniforms.uVel.value = vel;
    mat.uniforms.uFlip.value = stage % 1;

    postMat.uniforms.uCursor.value.set(cx, cy);
    postMat.uniforms.uCursorAmt.value = cursorAmt;
    postMat.uniforms.uVel.value = vel;

    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  };

  return { state, tick };
}
