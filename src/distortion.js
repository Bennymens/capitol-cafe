import * as THREE from 'three';
import { gsap } from 'gsap';

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const frag = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform float uTime, uStrength;
uniform vec2 uMouse, uRes;
varying vec2 vUv;
void main() {
  vec2 uv = vUv;
  float asp = uRes.x / uRes.y;
  vec2 d = (uv - uMouse) * vec2(asp, 1.0);
  float dist = length(d);
  float ripple = sin(dist * 38.0 - uTime * 3.2) * exp(-dist * 3.5);
  uv += normalize(d + 1e-4) * ripple * 0.035 * uStrength;
  uv.y += sin(uv.x * 9.0 + uTime * 1.1) * 0.018 * uStrength;
  uv.x += sin(uv.y * 7.0 - uTime * 0.9) * 0.018 * uStrength;
  float ca = 0.007 * uStrength * (0.4 + dist);
  vec3 col = vec3(
    texture2D(uTex, uv + vec2(ca, 0.0)).r,
    texture2D(uTex, uv).g,
    texture2D(uTex, uv - vec2(ca, 0.0)).b
  );
  gl_FragColor = vec4(col, 1.0);
}
`;

function makeTexture() {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1152;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, c.width, c.height);
  grad.addColorStop(0, '#ffd6a5'); grad.addColorStop(0.35, '#ffadad');
  grad.addColorStop(0.7, '#a0c4ff'); grad.addColorStop(1, '#bdb2ff');
  g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 24; i++) g.fillRect(0, i * 96 + 20, c.width, 26);
  g.fillStyle = '#1d1d1f';
  g.font = '700 560px "Inter Tight Variable", Inter, Helvetica, Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('MOTION', c.width / 2, c.height / 2 + 20);
  g.strokeStyle = '#fff'; g.lineWidth = 10;
  [[300, 220, 90], [1760, 920, 130], [1700, 200, 50]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearFilter;
  return t;
}

export function initDistortion() {
  const wrap = document.getElementById('distort');
  const canvas = document.getElementById('distortCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uTex: { value: null },
    uTime: { value: 0 },
    uStrength: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uRes: { value: new THREE.Vector2(1, 1) },
  };
  // font may not be loaded when first drawn, so build texture once fonts resolve
  const build = () => { uniforms.uTex.value?.dispose(); uniforms.uTex.value = makeTexture(); };
  build();
  document.fonts?.ready.then(build);
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  const resize = () => {
    const { width, height } = wrap.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    uniforms.uRes.value.set(width, height);
  };
  new ResizeObserver(resize).observe(wrap);
  resize();

  const mx = gsap.quickTo(uniforms.uMouse.value, 'x', { duration: 0.8, ease: 'power3.out' });
  const my = gsap.quickTo(uniforms.uMouse.value, 'y', { duration: 0.8, ease: 'power3.out' });
  wrap.addEventListener('pointermove', (e) => {
    const r = wrap.getBoundingClientRect();
    mx((e.clientX - r.left) / r.width);
    my(1 - (e.clientY - r.top) / r.height);
  });

  const api = { active: false, strength: 0 };
  gsap.ticker.add((t) => {
    if (!api.active) return;
    uniforms.uTime.value = t;
    uniforms.uStrength.value = api.strength;
    renderer.render(scene, camera);
  });
  return api;
}
