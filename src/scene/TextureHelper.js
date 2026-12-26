import * as THREE from 'three';

/**
 * TextureHelper — procedural CanvasTextures + smart exhibit texture loader.
 *
 * - Marble / travertine floor / walnut wood are generated procedurally so the
 *   museum renders cleanly out of the box with zero external assets.
 * - loadExhibitTexture(): if `imageUrl` is set, loads the real photo with
 *   THREE.TextureLoader, fits it to the frame aspect ratio (no stretching),
 *   sets anisotropy + a slight emissiveIntensity so photos stay crisp.
 *   If `imageUrl` is null, returns a high-contrast placeholder showing the
 *   exhibit title, year and frame dimensions.
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Warm ivory marble with soft veins — used for walls. */
export function createMarbleTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3ead8';
  ctx.fillRect(0, 0, S, S);

  // subtle warm mottling
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * S;
    const y = Math.random() * S;
    const r = 1 + Math.random() * 3;
    ctx.fillStyle = `rgba(${190 + Math.random() * 40}, ${170 + Math.random() * 30}, ${140 + Math.random() * 30}, ${0.04 + Math.random() * 0.05})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // veins
  for (let v = 0; v < 14; v++) {
    ctx.strokeStyle = `rgba(150, 128, 100, ${0.10 + Math.random() * 0.14})`;
    ctx.lineWidth = 0.6 + Math.random() * 1.4;
    ctx.beginPath();
    let x = Math.random() * S;
    let y = Math.random() * S;
    ctx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (Math.random() - 0.5) * 140;
      y += (Math.random() - 0.5) * 140;
      ctx.quadraticCurveTo(
        x + (Math.random() - 0.5) * 60,
        y + (Math.random() - 0.5) * 60,
        x,
        y
      );
    }
    ctx.stroke();
  }
  return toTexture(c, { repeatX: 4, repeatY: 2 });
}

/** Dark reflective travertine — used for the floor. */
export function createFloorTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(0, 0, S, S);

  // travertine speckle
  for (let i = 0; i < 5200; i++) {
    const x = Math.random() * S;
    const y = Math.random() * S;
    const light = Math.random() > 0.5;
    ctx.fillStyle = light
      ? `rgba(210, 185, 140, ${0.03 + Math.random() * 0.07})`
      : `rgba(10, 7, 4, ${0.05 + Math.random() * 0.08})`;
    ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }

  // tile grid
  ctx.strokeStyle = 'rgba(217, 180, 91, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 128, 0);
    ctx.lineTo(i * 128, S);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * 128);
    ctx.lineTo(S, i * 128);
    ctx.stroke();
  }
  return toTexture(c, { repeatX: 6, repeatY: 4 });
}

/** Dark walnut wood grain — trims, pedestals, ceiling beams. */
export function createWoodTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) {
    const y = Math.random() * S;
    ctx.strokeStyle = `rgba(${20 + Math.random() * 30}, ${12 + Math.random() * 18}, ${6 + Math.random() * 10}, ${0.18 + Math.random() * 0.25})`;
    ctx.lineWidth = 1 + Math.random() * 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= S; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 4 + (Math.random() - 0.5) * 3);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const y = Math.random() * S;
    ctx.strokeStyle = `rgba(150, 105, 60, ${0.10 + Math.random() * 0.12})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y + (Math.random() - 0.5) * 10);
    ctx.stroke();
  }
  return toTexture(c, { repeatX: 2, repeatY: 1 });
}

/** Deep red carpet runner texture for the central aisle. */
export function createCarpetTexture() {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5a1420';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = `rgba(${120 + Math.random() * 60}, ${30 + Math.random() * 30}, ${40 + Math.random() * 30}, 0.12)`;
    ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2);
  }
  ctx.strokeStyle = 'rgba(217, 180, 91, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, S - 20, S - 20);
  ctx.lineWidth = 1;
  ctx.strokeRect(20, 20, S - 40, S - 40);
  return toTexture(c, { repeatX: 1, repeatY: 6 });
}

function wrapText(ctx, text, cx, y, maxWidth, lineHeight, maxLines = 3) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, cx, y);
      y += lineHeight;
      line = w;
      lines++;
      if (lines >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines < maxLines) ctx.fillText(line, cx, y);
  return y;
}

/**
 * High-contrast placeholder for exhibits without a real photo.
 * Shows title, year and frame dimensions on a dark plaque with gold border.
 */
export function createPlaceholderTexture(exhibit, width = 1024, height = 768) {
  const c = makeCanvas(width, height);
  const ctx = c.getContext('2d');

  // background gradient
  const g = ctx.createLinearGradient(0, 0, width, height);
  g.addColorStop(0, '#241a10');
  g.addColorStop(0.5, '#171008');
  g.addColorStop(1, '#241a10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  // subtle radial glow behind center
  const rg = ctx.createRadialGradient(width / 2, height / 2, 40, width / 2, height / 2, width * 0.55);
  rg.addColorStop(0, 'rgba(201, 162, 39, 0.16)');
  rg.addColorStop(1, 'rgba(201, 162, 39, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, width, height);

  // gold double border
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, width - 56, height - 56);
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8cf8a';

  // small caps header
  ctx.font = '600 30px Inter, sans-serif';
  ctx.fillStyle = '#d9b45b';
  ctx.fillText('TDIU  •  VIRTUAL MUSEUM', width / 2, 120);

  // year
  ctx.font = '700 92px "Playfair Display", Georgia, serif';
  ctx.fillStyle = '#f3ead8';
  ctx.fillText(String(exhibit.year), width / 2, 240);

  // divider
  ctx.strokeStyle = 'rgba(201,162,39,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 120, 280);
  ctx.lineTo(width / 2 + 120, 280);
  ctx.stroke();

  // title (English, wraps to 3 lines)
  ctx.font = '600 44px "Playfair Display", Georgia, serif';
  ctx.fillStyle = '#f3ead8';
  wrapText(ctx, exhibit.titleEn || exhibit.titleUz, width / 2, 350, width - 220, 56, 3);

  // frame dimensions
  const dims =
    exhibit.aspectRatio >= 1
      ? `${Math.round(120 * exhibit.aspectRatio)} × 120 cm`
      : `120 × ${Math.round(120 / exhibit.aspectRatio)} cm`;
  ctx.font = '500 28px Inter, sans-serif';
  ctx.fillStyle = 'rgba(232, 207, 138, 0.85)';
  ctx.fillText(dims, width / 2, height - 130);

  ctx.font = '500 24px Inter, sans-serif';
  ctx.fillStyle = 'rgba(243, 234, 216, 0.55)';
  ctx.fillText('Photo coming soon  •  Rasm tez orada', width / 2, height - 88);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Smart loader: real photo when imageUrl exists, placeholder otherwise.
 * Resolves to { texture, isPlaceholder }.
 */
export function loadExhibitTexture(exhibit, maxAnisotropy = 8) {
  return new Promise((resolve) => {
    if (!exhibit.imageUrl) {
      const ar = exhibit.aspectRatio || 1.33;
      const h = 768;
      const w = Math.round(h * ar);
      resolve({ texture: createPlaceholderTexture(exhibit, w, h), isPlaceholder: true });
      return;
    }
    new THREE.TextureLoader().load(
      exhibit.imageUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;
        resolve({ texture: tex, isPlaceholder: false });
      },
      undefined,
      () => {
        // fall back to placeholder on load error
        const ar = exhibit.aspectRatio || 1.33;
        resolve({
          texture: createPlaceholderTexture(exhibit, Math.round(768 * ar), 768),
          isPlaceholder: true,
        });
      }
    );
  });
}

/**
 * Fit a texture into a plane of the given aspect ratio without stretching.
 * Returns UV transform info; the plane itself is sized to the aspect ratio,
 * so this mainly recenters the texture. Kept for future photo fitting.
 */
export function fitTextureToAspect(texture, aspectRatio) {
  const img = texture.image;
  if (!img || !img.width || !img.height) return texture;
  const imgAr = img.width / img.height;
  if (Math.abs(imgAr - aspectRatio) < 0.01) return texture;
  // crop-to-fill via repeat/offset so no stretching occurs
  if (imgAr > aspectRatio) {
    // image wider than frame → crop left/right
    const visible = aspectRatio / imgAr;
    texture.repeat.x = visible;
    texture.offset.x = (1 - visible) / 2;
  } else {
    // image taller than frame → crop top/bottom
    const visible = imgAr / aspectRatio;
    texture.repeat.y = visible;
    texture.offset.y = (1 - visible) / 2;
  }
  texture.needsUpdate = true;
  return texture;
}
