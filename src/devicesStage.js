import * as THREE from 'three';

/* ---------- rounded rectangle shape helper ---------- */
function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2, hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/* ---------- shared high-end food & hospitality image loader for phone screens ---------- */
const PHONE_FOOD_URLS = [
  '/cards/dish-1.jpg', // Jollof & chicken
  '/cards/dish-3.jpg', // Waakye bowl
  '/cards/dish-4.jpg', // Candlelit dinner guests
  '/cards/dish-5.jpg', // Catering buffet
  '/cards/dish-6.jpg', // Chef plating
];
const phoneFoodImgs = PHONE_FOOD_URLS.map((src) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = src;
  return img;
});

function drawCover(g, img, x, y, w, h, fallback) {
  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const sc = Math.max(w / iw, h / ih);
    const dw = iw * sc, dh = ih * sc;
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    g.restore();
  } else {
    g.fillStyle = fallback;
    g.fillRect(x, y, w, h);
  }
}

/* ---------- procedural high-res live editor screen texture ---------- */
function createEditorScreen() {
  const W = 720, H = 1560;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const draw = (t) => {
    // Soft light-gray app shell
    g.fillStyle = '#f4f4f7';
    g.fillRect(0, 0, W, H);

    // --- Status bar ---
    g.fillStyle = '#141416';
    g.font = '700 28px "Inter Tight", sans-serif';
    g.fillText('9:41', 64, 72);

    // Dynamic Island
    g.fillStyle = '#050507';
    g.beginPath();
    g.roundRect(W / 2 - 96, 36, 192, 54, 27);
    g.fill();

    // Signal bars
    g.fillStyle = '#141416';
    [0, 1, 2, 3].forEach((b) => {
      const bh = 9 + b * 4.5;
      g.beginPath();
      g.roundRect(W - 186 + b * 9, 71 - bh, 5.5, bh, 2);
      g.fill();
    });
    // Wi-Fi arcs
    g.strokeStyle = '#141416';
    g.lineWidth = 3;
    g.lineCap = 'round';
    [13, 8].forEach((rad) => {
      g.beginPath();
      g.arc(W - 126, 68, rad, -Math.PI * 0.78, -Math.PI * 0.22);
      g.stroke();
    });
    g.beginPath(); g.arc(W - 126, 69, 2.5, 0, Math.PI * 2); g.fill();
    // Battery icon
    g.strokeStyle = '#141416';
    g.lineWidth = 2.5;
    g.beginPath(); g.roundRect(W - 96, 51, 40, 20, 5); g.stroke();
    g.fillStyle = '#141416';
    g.beginPath(); g.roundRect(W - 92, 55, 29, 12, 2.5); g.fill();
    g.beginPath(); g.roundRect(W - 53, 57, 3.5, 8, 1.5); g.fill();

    // --- Top navigation bar ---
    g.strokeStyle = '#d4d4dc';
    g.lineWidth = 2;
    g.fillStyle = '#f8f8fa';
    g.beginPath(); g.roundRect(30, 118, 134, 58, 29); g.fill(); g.stroke();
    g.fillStyle = '#141416';
    g.font = '600 23px "Inter Tight", sans-serif';
    g.fillText('Sign in', 62, 155);

    g.fillStyle = '#2c2c30';
    g.font = '600 23px "Inter Tight", sans-serif';
    g.fillText('Capitol Menu ⌄', W / 2 - 80, 155);

    g.fillStyle = '#141416';
    g.beginPath(); g.roundRect(W - 166, 118, 136, 58, 29); g.fill();
    g.fillStyle = '#ffffff';
    g.fillText('Export', W - 134, 155);

    // --- Gray canvas stage ---
    g.fillStyle = '#e5e5ec';
    g.fillRect(0, 198, W, 876);

    // Theme moon circle button (top-left of stage)
    g.fillStyle = '#f4f4f7';
    g.beginPath(); g.arc(62, 244, 24, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#6e6e73';
    g.lineWidth = 2.5;
    g.beginPath(); g.arc(62, 244, 9, 0.4, Math.PI * 1.65); g.stroke();

    // Aspect & FPS pill (top-right of stage)
    g.fillStyle = '#f4f4f7';
    g.beginPath(); g.roundRect(W - 196, 218, 166, 52, 26); g.fill();
    g.fillStyle = '#1d1d1f';
    g.font = '600 21px "Inter Tight", sans-serif';
    g.fillText('3:4,  60 ⌄', W - 166, 251);

    // --- Center dark-guttered 3x3 poster canvas ---
    const cx = 78, cy = 282, cw = W - 156, ch = 710;
    g.save();
    g.beginPath();
    g.roundRect(cx, cy, cw, ch, 14);
    g.clip();
    g.fillStyle = '#060608';
    g.fillRect(cx, cy, cw, ch);

    const drift = Math.sin(t * 0.75) * 18;
    const gx = 32, gy = 32;
    const pw = 368, ph = 490;
    const midX = cx + (cw - pw) / 2 + drift;
    const midY = cy + (ch - ph) / 2;

    // Surrounding peeking dish cards (top, bottom, left, right)
    drawCover(g, phoneFoodImgs[1], midX, midY - ph - gy, pw, ph, '#d4ccb8');
    drawCover(g, phoneFoodImgs[2], midX + pw + gx, midY, pw, ph, '#9c201b');
    drawCover(g, phoneFoodImgs[3], midX - pw - gx, midY, pw, ph, '#e3e4e8');
    drawCover(g, phoneFoodImgs[4], midX, midY + ph + gy, pw, ph, '#1b1615');
    drawCover(g, phoneFoodImgs[0], midX + pw + gx, midY + ph + gy, pw, ph, '#e5dcc9');

    // Center hero dish (Smoky Ghanaian Jollof & Grilled Chicken)
    drawCover(g, phoneFoodImgs[0], midX, midY, pw, ph, '#231814');
    g.restore();

    // --- Transport & timeline controls ---
    // Play circle
    g.fillStyle = '#141416';
    g.beginPath(); g.arc(64, 1138, 28, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(57, 1126); g.lineTo(77, 1138); g.lineTo(57, 1150); g.closePath(); g.fill();

    // Scissors icon beside play
    g.strokeStyle = '#6e6e73'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(124, 1132, 5, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(124, 1146, 5, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(129, 1134); g.lineTo(146, 1146); g.moveTo(129, 1144); g.lineTo(146, 1132); g.stroke();

    // Two-line timecode
    const secs = ((t * 0.9) % 20).toFixed(2).padStart(5, '0');
    g.textAlign = 'center';
    g.fillStyle = '#141416';
    g.font = '600 22px ui-monospace, monospace';
    g.fillText(`0:${secs}`, W / 2, 1132);
    g.fillStyle = '#8e8e93';
    g.fillText('0:20.00', W / 2, 1158);
    g.textAlign = 'left';

    // Undo / Redo arrows
    g.strokeStyle = '#b4b4bc'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(W - 116, 1140, 10, Math.PI * 1.1, Math.PI * 0.25); g.stroke();
    g.beginPath(); g.arc(W - 64, 1140, 10, -Math.PI * 0.1, Math.PI * 0.75, true); g.stroke();

    // Time ruler (0s | 1s | 2s | 3s)
    const tlStart = W * 0.44;
    g.fillStyle = '#8e8e93';
    g.font = '500 20px "Inter Tight", sans-serif';
    ['0s', '1s', '2s', '3s', '4s'].forEach((lbl, i) => {
      const rx = tlStart + i * 94;
      g.fillText(lbl, rx + 8, 1216);
      g.fillStyle = '#d1d1d8';
      g.fillRect(rx, 1198, 2, 22);
      g.fillStyle = '#8e8e93';
    });

    // Dark clip strip with thumbnail blocks + white "Grid" pill + "+" button
    g.fillStyle = '#0e0e11';
    g.beginPath(); g.roundRect(tlStart, 1236, W - tlStart - 16, 86, 18); g.fill();
    const thumbCols = ['#f2efe9', '#cf3424', '#1674c4', '#a6141b'];
    thumbCols.forEach((tc, i) => {
      g.fillStyle = tc;
      g.beginPath(); g.roundRect(tlStart + 10 + i * 76, 1244, 68, 70, 8); g.fill();
    });
    // White "Menu" badge
    g.fillStyle = '#ffffff';
    g.beginPath(); g.roundRect(tlStart + 20, 1258, 92, 42, 21); g.fill();
    g.fillStyle = '#141416';
    g.font = '700 21px "Inter Tight", sans-serif';
    g.fillText('Menu', tlStart + 38, 1286);
    // "+" button
    g.fillStyle = '#242428';
    g.beginPath(); g.roundRect(W - 114, 1248, 72, 62, 14); g.fill();
    g.fillStyle = '#ffffff';
    g.font = '500 34px "Inter Tight", sans-serif';
    g.fillText('+', W - 89, 1290);

    // Playhead line + top marker triangle
    const phX = tlStart + (((t * 0.08) % 1) * 180);
    g.fillStyle = '#141416';
    g.beginPath(); g.moveTo(phX - 8, 1188); g.lineTo(phX + 8, 1188); g.lineTo(phX, 1202); g.closePath(); g.fill();
    g.fillRect(phX - 1.5, 1200, 3, 146);

    // --- Floating translucent bottom tab bar ---
    g.fillStyle = '#efeff3';
    g.strokeStyle = '#dcdce4';
    g.lineWidth = 2;
    g.beginPath(); g.roundRect(34, H - 182, W - 68, 122, 61); g.fill(); g.stroke();

    const tabs = ['Library', 'Media', 'Projects', 'Edit'];
    g.font = '500 22px "Inter Tight", sans-serif';
    g.textAlign = 'center';
    tabs.forEach((label, i) => {
      const tx = 122 + i * 158;
      const iy = H - 142;
      g.strokeStyle = i === 0 ? '#1d1d1f' : '#6e6e73';
      g.lineWidth = 2.6;
      if (i === 0) {
        // 2x2 grid icon
        g.strokeRect(tx - 14, iy - 14, 11, 11); g.strokeRect(tx + 3, iy - 14, 11, 11);
        g.strokeRect(tx - 14, iy + 3, 11, 11); g.strokeRect(tx + 3, iy + 3, 11, 11);
      } else if (i === 1) {
        // Media photo icon
        g.beginPath(); g.roundRect(tx - 14, iy - 13, 28, 24, 4); g.stroke();
        g.beginPath(); g.moveTo(tx - 10, iy + 7); g.lineTo(tx - 2, iy - 2); g.lineTo(tx + 5, iy + 4); g.lineTo(tx + 10, iy); g.stroke();
      } else if (i === 2) {
        // Folder icon
        g.beginPath(); g.roundRect(tx - 15, iy - 11, 30, 22, 4); g.stroke();
      } else {
        // Sliders icon
        [-8, 0, 8].forEach((dy) => { g.beginPath(); g.moveTo(tx - 14, iy + dy); g.lineTo(tx + 14, iy + dy); g.stroke(); });
      }
      g.fillStyle = i === 0 ? '#1d1d1f' : '#6e6e73';
      g.fillText(label, tx, H - 84);
    });
    g.textAlign = 'left';

    // Home indicator
    g.fillStyle = '#141416';
    g.beginPath(); g.roundRect(W / 2 - 102, H - 30, 204, 8, 4); g.fill();

    tex.needsUpdate = true;
  };
  draw(0);
  return { tex, draw };
}

function createReelScreen() {
  const W = 540, H = 1170;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const draw = (t) => {
    g.fillStyle = '#0e0e10';
    g.fillRect(0, 0, W, H);
    const scroll = (t * 85) % 1170;

    for (let rep = -1; rep <= 1; rep++) {
      const y0 = rep * 1170 - scroll;
      drawCover(g, phoneFoodImgs[4], 0, y0, W, 570, '#ebe1d0');
      drawCover(g, phoneFoodImgs[2], 0, y0 + 585, W, 570, '#4a060a');
    }

    // Dynamic Island overlay
    g.fillStyle = '#050507';
    g.beginPath(); g.roundRect(W / 2 - 74, 28, 148, 42, 21); g.fill();
    tex.needsUpdate = true;
  };
  draw(0);
  return { tex, draw };
}

/* ---------- procedural bright studio softbox environment (satin bead-blasted aluminum look) ---------- */
function createStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf2f4f7);

  const addPanel = (w, h, color, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    envScene.add(m);
  };

  // Bright airy white softboxes with subtle mid-gray studio bounce for clean satin aluminum gradients
  addPanel(18, 18, 0xffffff, [0, 8, 2], [Math.PI / 2, 0, 0]);
  addPanel(14, 14, 0xffffff, [8, 2, 5], [0, -Math.PI / 2.3, 0]);
  addPanel(14, 14, 0xf8faff, [-8, 2, 5], [0, Math.PI / 2.3, 0]);
  addPanel(16, 10, 0xd8dce3, [0, -7, 3], [-Math.PI / 2.2, 0, 0]);
  addPanel(4, 16, 0xb8bec8, [7, 0, -6], [0, -Math.PI / 1.4, 0]);
  addPanel(4, 16, 0xb8bec8, [-7, 0, -6], [0, Math.PI / 1.4, 0]);
  addPanel(14, 12, 0xffffff, [0, 3, -9], [0, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.045);
  pmrem.dispose();
  return rt.texture;
}

/* ---------- capsule pill geometry helper for realistic rounded side buttons ---------- */
function pillGeo(w, h, d) {
  const g = new THREE.ExtrudeGeometry(roundedRectShape(w, h, Math.min(w, h) * 0.48), {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 3,
    curveSegments: 14,
  });
  g.center();
  return g;
}

/* ---------- procedural photorealistic 3D satin-aluminum smartphone mesh ---------- */
function buildPhone(screenTex) {
  const group = new THREE.Group();
  const W = 1.48, H = 3.04, D = 0.148, R = 0.265;

  // Satin bead-blasted pearl-silver anodized aluminum unibody
  const bodyShape = roundedRectShape(W, H, R);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: D,
    bevelEnabled: true,
    bevelThickness: 0.036,
    bevelSize: 0.03,
    bevelSegments: 10,
    curveSegments: 36,
  });
  bodyGeo.center();

  const satinAlumMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6e8ec,
    metalness: 0.48,
    roughness: 0.28,
    clearcoat: 0.22,
    clearcoatRoughness: 0.24,
    envMapIntensity: 1.05,
  });
  const body = new THREE.Mesh(bodyGeo, satinAlumMat);
  group.add(body);

  // Subtle satin antenna bands wrapping the left & right rails near top and bottom
  const antMat = new THREE.MeshStandardMaterial({ color: 0xcfd3da, metalness: 0.18, roughness: 0.48 });
  [-H * 0.375, H * 0.375].forEach((ay) => {
    const ant = new THREE.Mesh(new THREE.BoxGeometry(W + 0.062, 0.022, D * 0.68), antMat);
    ant.position.set(0, ay, 0);
    group.add(ant);
  });

  // Ultra-thin glossy black OLED front bezel
  const bezelGeo = new THREE.ShapeGeometry(roundedRectShape(W - 0.022, H - 0.022, R - 0.012), 36);
  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x050507,
    metalness: 0.08,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });
  const bezel = new THREE.Mesh(bezelGeo, bezelMat);
  bezel.position.z = D * 0.5 + 0.037;
  group.add(bezel);

  // Edge-to-edge live OLED screen (concentric rounded corners)
  const scrW = W - 0.082, scrH = H - 0.082;
  const scrGeo = new THREE.ShapeGeometry(roundedRectShape(scrW, scrH, R - 0.042), 36);
  const posAttr = scrGeo.attributes.position;
  const uvs = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvs[i * 2] = posAttr.getX(i) / scrW + 0.5;
    uvs[i * 2 + 1] = posAttr.getY(i) / scrH + 0.5;
  }
  scrGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  const scrMat = new THREE.MeshBasicMaterial({ map: screenTex });
  const screen = new THREE.Mesh(scrGeo, scrMat);
  screen.position.z = D * 0.5 + 0.04;
  group.add(screen);

  // Rear frosted pearl-white matte glass back inset (crisp bright contrast against satin aluminum)
  const backInsetGeo = new THREE.ShapeGeometry(roundedRectShape(W - 0.15, H * 0.575, R - 0.075), 32);
  const frostedMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f8fa,
    metalness: 0.02,
    roughness: 0.36,
    clearcoat: 0.5,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.75,
  });
  const backInset = new THREE.Mesh(backInsetGeo, frostedMat);
  backInset.rotation.y = Math.PI;
  backInset.position.set(0, -H * 0.148, -(D * 0.5 + 0.037));
  group.add(backInset);

  // Subtle etched glossy glass emblem centered in the rear pearl glass
  const emblemCanvas = document.createElement('canvas');
  emblemCanvas.width = 256; emblemCanvas.height = 256;
  const eg = emblemCanvas.getContext('2d');
  eg.clearRect(0, 0, 256, 256);
  eg.fillStyle = 'rgba(205, 208, 214, 0.42)';
  eg.translate(128, 128);
  for (let k = 0; k < 4; k++) {
    eg.rotate(Math.PI / 2);
    eg.beginPath();
    eg.roundRect(-14, -66, 28, 52, 14);
    eg.fill();
  }
  const emblemTex = new THREE.CanvasTexture(emblemCanvas);
  const emblem = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.4),
    new THREE.MeshPhysicalMaterial({ map: emblemTex, transparent: true, metalness: 0.3, roughness: 0.16, clearcoat: 0.9 })
  );
  emblem.rotation.y = Math.PI;
  emblem.position.set(0, -H * 0.11, -(D * 0.5 + 0.04));
  group.add(emblem);

  // Rear satin-aluminum wide camera plateau with generous chamfered bevel
  const platW = W - 0.15, platH = 0.82;
  const platGeo = new THREE.ExtrudeGeometry(roundedRectShape(platW, platH, 0.19), {
    depth: 0.048,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.022,
    bevelSegments: 6,
    curveSegments: 28,
  });
  platGeo.center();
  const plateauMat = new THREE.MeshPhysicalMaterial({
    color: 0xd0d3d9,
    metalness: 0.44,
    roughness: 0.32,
    clearcoat: 0.25,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.0,
  });
  const plateau = new THREE.Mesh(platGeo, plateauMat);
  plateau.position.set(0, H * 0.305, -(D * 0.5 + 0.056));
  group.add(plateau);

  // 3 large pro camera lenses: polished silver outer bezel + stepped pitch-black barrel + recessed sapphire glass
  const ringMat = new THREE.MeshPhysicalMaterial({ color: 0xe6e9ee, metalness: 0.68, roughness: 0.16, clearcoat: 0.7 });
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0x050608, metalness: 0.25, roughness: 0.25 });
  const innerRingMat = new THREE.MeshStandardMaterial({ color: 0x161920, metalness: 0.5, roughness: 0.2 });
  const opticMat = new THREE.MeshPhysicalMaterial({
    color: 0x070a14,
    metalness: 0.12,
    roughness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.0,
  });
  const lensPos = [
    [0.37, H * 0.305 + 0.185],
    [0.37, H * 0.305 - 0.185],
    [0.04, H * 0.305],
  ];
  lensPos.forEach(([lx, ly]) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.178, 0.062, 40), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(lx, ly, -(D * 0.5 + 0.1));
    group.add(ring);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.068, 36), barrelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(lx, ly, -(D * 0.5 + 0.103));
    group.add(barrel);

    const step = new THREE.Mesh(new THREE.RingGeometry(0.072, 0.095, 28), innerRingMat);
    step.rotation.y = Math.PI;
    step.position.set(lx, ly, -(D * 0.5 + 0.138));
    group.add(step);

    const innerOptic = new THREE.Mesh(new THREE.SphereGeometry(0.064, 24, 16), opticMat);
    innerOptic.scale.set(1, 1, 0.3);
    innerOptic.position.set(lx, ly, -(D * 0.5 + 0.136));
    group.add(innerOptic);
  });

  // Right side of camera plateau: warm-ivory LED flash, tiny recessed mic pinhole, pitch-black LiDAR
  const flash = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.068, 0.02, 24),
    new THREE.MeshPhysicalMaterial({ color: 0xfbf8ec, roughness: 0.2, metalness: 0.05, clearcoat: 0.9 })
  );
  flash.rotation.x = Math.PI / 2;
  flash.position.set(-0.43, H * 0.305 + 0.185, -(D * 0.5 + 0.088));
  group.add(flash);

  const mic = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.02, 16),
    new THREE.MeshStandardMaterial({ color: 0x3a3d45, roughness: 0.4 })
  );
  mic.rotation.x = Math.PI / 2;
  mic.position.set(-0.43, H * 0.305, -(D * 0.5 + 0.088));
  group.add(mic);

  const lidar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.02, 24), barrelMat);
  lidar.rotation.x = Math.PI / 2;
  lidar.position.set(-0.43, H * 0.305 - 0.185, -(D * 0.5 + 0.088));
  group.add(lidar);

  // Capsule-rounded satin side buttons: right rail (Power + glossy recessed Camera Control pill)
  const btnMat = new THREE.MeshPhysicalMaterial({ color: 0xdce0e6, metalness: 0.52, roughness: 0.24, clearcoat: 0.3 });
  const powerBtn = new THREE.Mesh(pillGeo(0.044, 0.34, 0.022), btnMat);
  powerBtn.rotation.y = Math.PI / 2;
  powerBtn.position.set(W * 0.5 + 0.032, 0.32, 0);
  group.add(powerBtn);

  // Recessed glossy white Camera Control pill framed by a thin metallic rim
  const camRim = new THREE.Mesh(pillGeo(0.056, 0.3, 0.012), new THREE.MeshStandardMaterial({ color: 0xbec3cc, metalness: 0.5, roughness: 0.3 }));
  camRim.rotation.y = Math.PI / 2;
  camRim.position.set(W * 0.5 + 0.031, -0.46, 0);
  group.add(camRim);
  const camGlass = new THREE.Mesh(pillGeo(0.042, 0.27, 0.016), new THREE.MeshPhysicalMaterial({ color: 0xfafbfc, metalness: 0.05, roughness: 0.06, clearcoat: 1.0 }));
  camGlass.rotation.y = Math.PI / 2;
  camGlass.position.set(W * 0.5 + 0.033, -0.46, 0);
  group.add(camGlass);

  // Left rail (Action button + Volume Up & Down capsule pills)
  [[0.64, 0.15], [0.34, 0.24], [0.04, 0.24]].forEach(([by, bh]) => {
    const b = new THREE.Mesh(pillGeo(0.042, bh, 0.022), btnMat);
    b.rotation.y = Math.PI / 2;
    b.position.set(-(W * 0.5 + 0.032), by, 0);
    group.add(b);
  });

  return group;
}

/* ---------- post-process shader: warp-speed pinch entry + flanking chromatic swoop ---------- */
const DEV_POST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const DEV_POST_FRAG = /* glsl */ `
  uniform sampler2D uScene;
  uniform vec2 uRes;
  uniform float uWarp;      // 1.0 -> 0.0: intense hourglass rainbow warp entry
  uniform float uFlash;     // 0.0 -> 1.0 -> 0.0: bright white portal flash
  uniform float uSideBlur;  // 0.0 -> 1.0 -> 0.0: chromatic motion blur on flanking phones
  uniform vec2 uCursor;     // smoothed cursor UV [0..1]
  uniform vec2 uCursorVel;  // smoothed cursor velocity
  uniform float uCursorAmt; // 0..1 active strength
  varying vec2 vUv;

  vec3 sampleRGB(vec2 uv, vec2 off) {
    float r = texture2D(uScene, clamp(uv - off, 0.001, 0.999)).r;
    float g = texture2D(uScene, clamp(uv, 0.001, 0.999)).g;
    float b = texture2D(uScene, clamp(uv + off, 0.001, 0.999)).b;
    return vec3(r, g, b);
  }

  void main() {
    vec2 p = vUv - 0.5;
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 pa = vec2(p.x * aspect, p.y);
    float r = length(pa);
    float r2 = dot(pa, pa);
    vec2 radDir = pa / max(r, 0.0001);
    vec2 texel = 1.0 / uRes;
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;

    // Cursor liquid distortion + chromatic bokeh lens field
    vec2 toCursor = (vUv - uCursor) * vec2(aspect, 1.0);
    float cDist = length(toCursor);
    float speedBoost = clamp(length(uCursorVel) * 18.0, 0.0, 0.9);
    float cLens = exp(-cDist * cDist * 26.0) * uCursorAmt * (1.0 - smoothstep(0.05, 0.35, uWarp));

    vec3 col;
    if (uWarp > 0.008) {
      // 1) Hourglass pincushion warp + radial rainbow tunnel streaks on entry
      float k = uWarp * 1.95;
      vec2 warped = p * (1.0 + k * (r2 * 1.4 + p.y * p.y * 1.8));
      vec2 uv = warped + 0.5;

      vec3 acc = vec3(0.0);
      float wSum = 0.0;
      float stretch = uWarp * 0.16 * (0.35 + r);
      float chroma = uWarp * 0.042 * (0.4 + r);
      for (int i = -5; i <= 5; i++) {
        float fi = (float(i) + jitter * 0.6) / 5.0;
        float w = exp(-fi * fi * 2.2);
        vec2 su = uv - radDir * (fi * stretch);
        acc += sampleRGB(su, radDir * chroma) * w;
        wSum += w;
      }
      col = acc / wSum;
    } else if (uSideBlur > 0.008) {
      // 2) Flanking chromatic motion blur while the center phone stays razor-sharp
      float wing = smoothstep(0.14, 0.28, abs(p.x)) * uSideBlur;
      if (wing > 0.008) {
        vec3 acc = vec3(0.0);
        float wSum = 0.0;
        float spread = wing * 0.055;
        vec2 dir = vec2(sign(p.x), 0.12 * sign(p.y));
        for (int i = -5; i <= 5; i++) {
          float fi = (float(i) + jitter * 0.6) / 5.0;
          float w = exp(-fi * fi * 2.2);
          acc += sampleRGB(vUv + dir * (fi * spread), vec2(wing * 0.018, 0.004 * wing)) * w;
          wSum += w;
        }
        col = acc / wSum;
      } else {
        col = texture2D(uScene, vUv).rgb;
      }
    } else if (cLens > 0.008) {
      // 3) Interactive cursor liquid distortion + silky chromatic bokeh blur across the 3D phones
      vec2 curDir = normalize(toCursor + vec2(0.0001));
      vec2 distortUv = vUv + curDir * (cLens * (0.016 + speedBoost * 0.012)) - uCursorVel * (cLens * 0.35);
      float radius = cLens * (15.0 + speedBoost * 10.0);
      vec2 chromaDir = (curDir * (cLens * (6.5 + speedBoost * 5.0)) + uCursorVel * 140.0 * cLens) * texel;
      float rotJit = (jitter + 0.5) * 6.28318;

      vec3 acc = vec3(0.0);
      float wSum = 0.0;
      const float GOLDEN = 2.3999632;
      for (int i = 0; i < 12; i++) {
        float fi = (float(i) + 0.5) / 12.0;
        float rad = sqrt(fi) * radius;
        float a = float(i) * GOLDEN + rotJit;
        vec2 off = vec2(cos(a), sin(a)) * rad * texel;
        float w = 1.0 - fi * 0.35;
        acc += sampleRGB(distortUv + off, chromaDir) * w;
        wSum += w;
      }
      col = acc / wSum;
    } else {
      col = texture2D(uScene, vUv).rgb;
    }

    // Bright luminous white portal flash at peak entry
    if (uFlash > 0.005) {
      vec3 whiteLin = vec3(0.95, 0.95, 0.97);
      col = mix(col, whiteLin, clamp(uFlash, 0.0, 1.0));
    }

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

export function initDevicesStage(container, { reduced = false } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'devices__canvas';
  container.append(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0xf5f5f7, 1);

  const scene = new THREE.Scene();
  scene.environment = createStudioEnv(renderer);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 0, 8.6);

  // Studio key + fill + rim lighting paired with the softbox environment map
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8dce6, 0.9);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(4.5, 6.0, 7.0);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xeef4ff, 0.95);
  fill.position.set(-6.0, 2.5, 5.0);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xffffff, 1.35);
  rim.position.set(0, 4.0, -6.0);
  scene.add(rim);

  // Live procedural OLED screen textures
  const editorScreen = createEditorScreen();
  const reelScreen = createReelScreen();

  const phoneCenter = buildPhone(editorScreen.tex);
  const phoneLeft = buildPhone(reelScreen.tex);
  const phoneRight = buildPhone(reelScreen.tex);
  scene.add(phoneCenter, phoneLeft, phoneRight);

  // Offscreen MSAA render target + post-process quad
  const rt = new THREE.WebGLRenderTarget(1, 1, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    samples: 4,
  });
  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    vertexShader: DEV_POST_VERT,
    fragmentShader: DEV_POST_FRAG,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uScene: { value: rt.texture },
      uRes: { value: new THREE.Vector2(1, 1) },
      uWarp: { value: 1 },
      uFlash: { value: 0 },
      uSideBlur: { value: 0 },
      uCursor: { value: new THREE.Vector2(0.5, 0.5) },
      uCursorVel: { value: new THREE.Vector2(0, 0) },
      uCursorAmt: { value: 0 },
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

  let cx = 0.5, cy = 0.5, tcx = 0.5, tcy = 0.5, vx = 0, vy = 0, cursorAmt = 0, targetCursorAmt = 0;
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => {
      tcx = e.clientX / innerWidth;
      tcy = 1 - e.clientY / innerHeight;
      targetCursorAmt = 1;
    });
    addEventListener('pointerleave', () => { targetCursorAmt = 0; });
  }

  const state = { active: false, progress: 0, solo: 0 };
  let curP = 0, curSolo = 0, time = 0, lastTexDraw = 0;
  const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);

  const tick = (dt) => {
    if (!state.active) return;
    time += dt;
    const damp = 1 - Math.exp(-5.8 * dt);
    curP += (THREE.MathUtils.clamp(state.progress, 0, 1) - curP) * damp;
    curSolo += (THREE.MathUtils.clamp(state.solo, 0, 1) - curSolo) * damp;

    const prevX = cx, prevY = cy;
    cx += (tcx - cx) * 0.14;
    cy += (tcy - cy) * 0.14;
    vx += ((cx - prevX) - vx) * 0.22;
    vy += ((cy - prevY) - vy) * 0.22;
    cursorAmt += (targetCursorAmt - cursorAmt) * 0.08;

    // Update live OLED screen textures at ~30fps for crisp, low-overhead animation
    if (!reduced && time - lastTexDraw > 0.033) {
      lastTexDraw = time;
      editorScreen.draw(time);
      reelScreen.draw(time);
    }

    // --- Stage breakdown across curP in [0..1] ---
    // [0.00..0.38]: Portal warp entry + center phone flips from pinched rear view -> front editor screen
    // [0.35..0.72]: Flanking left & right phones swoop out with chromatic wing blur
    // [0.72..1.00]: Crisp 3-phone showcase with gentle scroll-driven 3D angle polish
    const entry = smooth(THREE.MathUtils.clamp(curP / 0.42, 0, 1));
    const spread = smooth(THREE.MathUtils.clamp((curP - 0.34) / 0.38, 0, 1));
    const settle = smooth(THREE.MathUtils.clamp((curP - 0.72) / 0.28, 0, 1));
    const solo = smooth(curSolo);

    // Warp + portal flash + flanking chromatic motion blur (both on entry spread and solo exit)
    const warp = Math.pow(1 - entry, 1.5);
    const flash = Math.sin(THREE.MathUtils.clamp(curP / 0.22, 0, 1) * Math.PI) * 0.72;
    const sideBlur = Math.max(Math.sin(spread * Math.PI) * 0.95, Math.sin(solo * Math.PI) * 0.75);

    const spanX = isMobile ? viewW * 0.36 : Math.min(viewW * 0.31, 3.15);
    const phoneScale = isMobile ? Math.min(viewW / 4.2, viewH / 6.0) : Math.min(viewW / 9.2, 1.05);

    // Center phone: zooms out from pinched rear -> front editor screen -> comes closer with a very light, gentle float
    const baseCScale = THREE.MathUtils.lerp(1.48, 1.02, entry) * phoneScale;
    const soloMul = isMobile ? 1.28 : 1.16;
    const cScale = THREE.MathUtils.lerp(baseCScale, soloMul * phoneScale, solo);
    const cRotY = THREE.MathUtils.lerp(THREE.MathUtils.lerp(Math.PI, 0, entry) + settle * 0.06, 0, solo);
    const bounceY = reduced ? 0 : Math.sin(time * 1.15) * 0.032 * solo;
    const cZ = THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.8, 0.15, entry), 1.35, solo);
    phoneCenter.position.set(0, bounceY, cZ);
    phoneCenter.rotation.set(0, cRotY, 0);
    phoneCenter.scale.setScalar(cScale);

    // Left phone: swoops in during 3-phone view, then glides smoothly off-screen left during solo focus
    const lVisible = spread > 0.01 && solo < 0.96;
    phoneLeft.visible = lVisible;
    if (lVisible) {
      const lxBase = THREE.MathUtils.lerp(-0.4, -spanX, spread);
      const lx = THREE.MathUtils.lerp(lxBase, -viewW * 0.95, solo);
      const lz = THREE.MathUtils.lerp(THREE.MathUtils.lerp(-1.2, -0.25, spread), -1.4, solo);
      const lRotY = THREE.MathUtils.lerp(-1.35, -0.68, spread) + settle * 0.14 - solo * 0.45;
      phoneLeft.position.set(lx, 0, lz);
      phoneLeft.rotation.set(-0.04, lRotY, 0.1 * (1 - settle * 0.25));
      phoneLeft.scale.setScalar(0.98 * phoneScale * THREE.MathUtils.lerp(0.75, 1, spread));
    }

    // Right phone: swoops in during 3-phone view, then glides smoothly off-screen right during solo focus
    const rVisible = spread > 0.01 && solo < 0.96;
    phoneRight.visible = rVisible;
    if (rVisible) {
      const rxBase = THREE.MathUtils.lerp(0.4, spanX, spread);
      const rx = THREE.MathUtils.lerp(rxBase, viewW * 0.95, solo);
      const rz = THREE.MathUtils.lerp(THREE.MathUtils.lerp(-1.2, -0.25, spread), -1.4, solo);
      const rRotY = THREE.MathUtils.lerp(-1.4, Math.PI + 0.58, spread) + settle * 0.16 + solo * 0.45;
      phoneRight.position.set(rx, 0, rz);
      phoneRight.rotation.set(0.02, rRotY, 0.04 * (1 - settle * 0.3));
      phoneRight.scale.setScalar(0.98 * phoneScale * THREE.MathUtils.lerp(0.75, 1, spread));
    }

    postMat.uniforms.uWarp.value = warp;
    postMat.uniforms.uFlash.value = flash;
    postMat.uniforms.uSideBlur.value = sideBlur;
    postMat.uniforms.uCursor.value.set(cx, cy);
    postMat.uniforms.uCursorVel.value.set(vx, vy);
    postMat.uniforms.uCursorAmt.value = cursorAmt;

    renderer.setRenderTarget(rt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  };

  return { state, tick };
}
