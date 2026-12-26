import * as THREE from 'three';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function finalizeTexture(canvas, { repeat = [1, 1], srgb = true, wrap = THREE.RepeatWrapping } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = wrap;
  tex.wrapT = wrap;
  tex.repeat.set(repeat[0], repeat[1]);
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 2; // gentle on Intel UHD 620
  tex.needsUpdate = true;
  return tex;
}

/** Wide-plank wooden floor texture */
export function createFloorTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#31231a';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 8;
  const plankH = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const shade = (i % 3 === 0 ? 12 : i % 2 === 0 ? -8 : 3);
    ctx.fillStyle = `rgb(${54 + shade}, ${38 + Math.round(shade * 0.7)}, ${28 + Math.round(shade * 0.5)})`;
    ctx.fillRect(0, i * plankH + 2, 512, plankH - 3);

    // Subtle grain lines
    ctx.strokeStyle = 'rgba(18, 11, 7, 0.25)';
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 6; g++) {
      const y = i * plankH + 6 + g * (plankH / 6.5);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + ((i + g) % 2 ? 3 : -3), 340, y + ((i + g) % 2 ? -2 : 2), 512, y);
      ctx.stroke();
    }

    // Staggered plank seam
    const seamX = ((i * 173) % 420) + 46;
    ctx.fillStyle = '#1b130e';
    ctx.fillRect(seamX, i * plankH, 2, plankH);
  }
  return finalizeTexture(canvas, { repeat: [2, 2] });
}

/** Warm handcrafted walnut desk top */
export function createDeskWoodTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = '#684730';
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * 256;
    const alpha = 0.05 + (Math.sin(i * 1.7) * 0.5 + 0.5) * 0.08;
    ctx.fillStyle = i % 2 === 0 ? `rgba(34, 19, 10, ${alpha})` : `rgba(145, 102, 67, ${alpha * 0.9})`;
    ctx.fillRect(0, y, 512, 3 + (i % 3));
  }

  // Subtle plank join lines
  ctx.fillStyle = 'rgba(26, 15, 9, 0.42)';
  ctx.fillRect(0, 84, 512, 2);
  ctx.fillRect(0, 170, 512, 2);

  return finalizeTexture(canvas, { repeat: [1, 1] });
}

/** Soft matte plaster wall grain */
export function createWallTexture(baseHex = '#293446') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 900; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53 + Math.floor(i / 8) * 19) % 256;
    const r = 1 + (i % 4);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 250, 240, 0.018)' : 'rgba(6, 10, 16, 0.035)';
    ctx.fillRect(x, y, r, r);
  }
  return finalizeTexture(canvas, { repeat: [3, 2] });
}

/** Radial soft fake shadow (replaces expensive real-time shadow maps) */
export function createContactShadowTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(6, 8, 12, 0.58)');
  grad.addColorStop(0.55, 'rgba(6, 8, 12, 0.28)');
  grad.addColorStop(1, 'rgba(6, 8, 12, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

/** Warm desk lamp glow pool painted onto the desk surface */
export function createLampPoolTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, 'rgba(255, 212, 140, 0.42)');
  grad.addColorStop(0.42, 'rgba(255, 184, 98, 0.18)');
  grad.addColorStop(1, 'rgba(255, 160, 72, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

/** Soft steam wisp for the coffee mug */
export function createSteamTexture() {
  const { canvas, ctx } = makeCanvas(64, 128);
  const grad = ctx.createRadialGradient(32, 64, 4, 32, 64, 30);
  grad.addColorStop(0, 'rgba(235, 232, 224, 0.45)');
  grad.addColorStop(0.6, 'rgba(220, 220, 218, 0.15)');
  grad.addColorStop(1, 'rgba(220, 220, 218, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

/** Repeating cool blue rain streaks on the window pane */
export function createRainTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  for (let i = 0; i < 48; i++) {
    const x = ((i * 53) % 246) + 5;
    const y = ((i * 91) % 236);
    const len = 18 + (i % 5) * 9;
    const alpha = 0.22 + (i % 4) * 0.1;

    const grad = ctx.createLinearGradient(x, y, x - 3, y + len);
    grad.addColorStop(0, 'rgba(170, 210, 250, 0.0)');
    grad.addColorStop(0.6, `rgba(170, 210, 250, ${alpha})`);
    grad.addColorStop(1, `rgba(215, 235, 255, ${Math.min(0.85, alpha + 0.22)})`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + len);
    ctx.stroke();

    // Small droplet bead at bottom of select streaks
    if (i % 4 === 0) {
      ctx.fillStyle = `rgba(205, 228, 255, ${alpha + 0.2})`;
      ctx.beginPath();
      ctx.arc(x - 3, y + len, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(canvas, { repeat: [1.5, 1.5], wrap: THREE.RepeatWrapping });
}

/** Exterior sky backdrop visible outside the workshop window (supports night & day modes) */
export function createWindowSkyDisplay() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const texture = finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });

  function render(mode = 'night', topHex = '#0d1a2e', bottomHex = '#1c3554') {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, topHex);
    grad.addColorStop(0.7, bottomHex);
    grad.addColorStop(1, mode === 'day' ? '#dceaf6' : '#263d5a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    if (mode === 'day') {
      // Soft morning sun disc centered cleanly in upper pane
      ctx.fillStyle = 'rgba(255, 248, 218, 0.95)';
      ctx.beginPath();
      ctx.arc(204, 108, 30, 0, Math.PI * 2);
      ctx.fill();

      // Gentle flat-shaded cloud bands
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fillRect(280, 138, 136, 22);
      ctx.fillRect(306, 120, 76, 20);
      ctx.fillRect(54, 184, 104, 18);
      ctx.fillRect(82, 168, 52, 16);
    } else {
      // Quiet stars (only a handful — tasteful, not noisy)
      ctx.fillStyle = 'rgba(232, 240, 255, 0.72)';
      const stars = [
        [64, 72, 1.5], [140, 48, 1.2], [228, 96, 1.6], [312, 60, 1.2],
        [408, 84, 1.8], [462, 140, 1.1], [96, 152, 1.2], [358, 146, 1.4],
      ];
      for (const [sx, sy, sr] of stars) {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft crescent moon
      ctx.fillStyle = '#e7edf7';
      ctx.beginPath();
      ctx.arc(385, 118, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#142640';
      ctx.beginPath();
      ctx.arc(397, 110, 25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant low-poly rooftops silhouette
    ctx.fillStyle = mode === 'day' ? '#6d849c' : '#0e1726';
    const buildings = [
      [0, 356, 78, 156], [70, 318, 92, 194], [156, 372, 68, 140],
      [216, 294, 88, 218], [298, 344, 78, 168], [368, 310, 86, 202], [446, 362, 66, 150],
    ];
    for (const [bx, by, bw, bh] of buildings) {
      ctx.fillRect(bx, by, bw, bh);
    }

    // Apartment windows (warm lit at night, soft reflective glass by day)
    ctx.fillStyle = mode === 'day' ? 'rgba(220, 236, 248, 0.55)' : 'rgba(244, 198, 122, 0.72)';
    const lit = [
      [94, 342], [116, 342], [116, 366], [238, 322], [264, 352],
      [322, 374], [392, 336], [418, 336], [392, 368],
    ];
    for (const [wx, wy] of lit) {
      ctx.fillRect(wx, wy, 9, 12);
    }

    texture.needsUpdate = true;
  }

  render('night');
  return { texture, render };
}

/** Live phosphor CRT monitor canvas display synced with terminal state */
export function createCrtDisplay() {
  const { canvas, ctx } = makeCanvas(384, 288);
  const texture = finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });

  function wrapLine(text, maxChars = 32) {
    const str = String(text || '');
    if (str.length <= maxChars) return [str];
    const out = [];
    let rest = str;
    while (rest.length > maxChars) {
      let split = rest.lastIndexOf(' ', maxChars);
      if (split <= 0) split = maxChars;
      out.push(rest.slice(0, split));
      rest = rest.slice(split).trimStart();
    }
    if (rest) out.push(rest);
    return out;
  }

  function render(lines = [], promptLine = 'amit@workshop:~$ _') {
    ctx.fillStyle = '#0c1814';
    ctx.fillRect(0, 0, 384, 288);

    // Soft phosphor vignette
    const vig = ctx.createRadialGradient(192, 144, 48, 192, 144, 210);
    vig.addColorStop(0, 'rgba(62, 180, 128, 0.12)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, 384, 288);

    ctx.font = '16px monospace';
    ctx.textBaseline = 'top';

    const expanded = [];
    for (const item of lines) {
      const text = typeof item === 'string' ? item : item.text;
      const color = typeof item === 'string' ? '#6be0a6' : item.color || '#6be0a6';
      for (const wrapped of wrapLine(text, 34)) {
        expanded.push({ text: wrapped, color });
      }
    }

    const maxLines = 10;
    const visible = expanded.slice(-maxLines);
    let y = 18;
    for (const entry of visible) {
      ctx.fillStyle = entry.color;
      ctx.fillText(entry.text, 16, y);
      y += 22;
    }

    // Active prompt line at bottom
    ctx.fillStyle = '#e6c27a';
    const promptText = wrapLine(promptLine, 34).slice(-1)[0] || promptLine;
    ctx.fillText(promptText, 16, 250);

    // Subtle scanlines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    for (let sy = 0; sy < 288; sy += 4) {
      ctx.fillRect(0, sy, 384, 1.5);
    }

    texture.needsUpdate = true;
  }

  // Initial calm idle screen
  render(
    [
      { text: 'amit@workshop:~$ help', color: '#8ef0bf' },
      { text: 'projects  safebox  photos', color: '#6be0a6' },
      { text: 'games     about    help', color: '#6be0a6' },
      { text: '', color: '#6be0a6' },
      { text: 'Click monitor to open shell.', color: '#e6c27a' },
    ],
    'amit@workshop:~$ _'
  );

  return { texture, render };
}

/** Woven desk rug texture */
export function createRugTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#3d2c28';
  ctx.fillRect(0, 0, 256, 256);

  // Woven border band
  ctx.strokeStyle = '#6c4838';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 220, 220);

  ctx.strokeStyle = '#b9834e';
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 192, 192);

  // Subtle crosshatch weave
  ctx.fillStyle = 'rgba(255, 240, 220, 0.04)';
  for (let y = 0; y < 256; y += 8) {
    ctx.fillRect(0, y, 256, 2);
  }
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

/** Corkboard texture */
export function createCorkTexture() {
  const { canvas, ctx } = makeCanvas(256, 192);
  ctx.fillStyle = '#8b5e38';
  ctx.fillRect(0, 0, 256, 192);

  for (let i = 0; i < 650; i++) {
    const x = (i * 71) % 256;
    const y = (i * 43 + Math.floor(i / 6) * 11) % 192;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(54, 31, 14, 0.25)' : 'rgba(182, 134, 88, 0.2)';
    ctx.fillRect(x, y, 2 + (i % 3), 2);
  }
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

/** Engraved SafeBox plinth plate texture */
export function createSafeBoxPlateTexture() {
  const { canvas, ctx } = makeCanvas(256, 64);
  ctx.fillStyle = '#1b222c';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#3b4a5e';
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, 244, 52);

  ctx.fillStyle = '#e6a95c';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SAFEBOX · 0 CAP', 128, 33);
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

/** Tiny label texture for animated SafeBox props (Files, Network, .EXE) */
export function createLabelTexture(text, bg = '#222b38', fg = '#f2ece1', border = '#4e5d73') {
  const { canvas, ctx } = makeCanvas(256, 96);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 90);

  ctx.fillStyle = fg;
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 50);
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}

/** Framed minimal night landscape poster on the back wall */
export function createPosterTexture() {
  const { canvas, ctx } = makeCanvas(192, 256);
  ctx.fillStyle = '#1d2b3d';
  ctx.fillRect(0, 0, 192, 256);
  ctx.fillStyle = '#e2a85f';
  ctx.beginPath();
  ctx.arc(124, 78, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#121c29';
  ctx.beginPath();
  ctx.moveTo(0, 196);
  ctx.lineTo(54, 134);
  ctx.lineTo(106, 178);
  ctx.lineTo(152, 122);
  ctx.lineTo(192, 174);
  ctx.lineTo(192, 256);
  ctx.lineTo(0, 256);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#334862';
  ctx.fillRect(0, 210, 192, 46);
  return finalizeTexture(canvas, { wrap: THREE.ClampToEdgeWrapping });
}
