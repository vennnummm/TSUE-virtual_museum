import * as THREE from 'three';
import { loadExhibitTexture, fitTextureToAspect, createWoodTexture } from './TextureHelper.js';

/**
 * ExhibitsBuilder — builds all interactive museum content from exhibits.json:
 *  Zone 1 (north wall): central monument plaque + vintage framed exhibits
 *  Zone 2 (west wall):  golden-framed portrait gallery
 *  Zone 3 (center):     glass pedestals with rotating holographic objects
 *  Zone 4 (south wall): illuminated glass cases with rotating trophies
 *
 * Every interactive mesh carries userData.exhibitId for raycasting.
 */

const GOLD = 0xc9a227;

function goldMaterial() {
  return new THREE.MeshStandardMaterial({
    color: GOLD,
    metalness: 0.9,
    roughness: 0.28,
    emissive: 0x2a1f05,
    emissiveIntensity: 0.25,
  });
}

function frameMesh(w, h, depth = 0.12) {
  const geo = new THREE.BoxGeometry(w + 0.22, h + 0.22, depth);
  const mesh = new THREE.Mesh(geo, goldMaterial());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function canvasMesh(w, h, texture, isPlaceholder) {
  const mat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: 0.85,
    metalness: 0.0,
    emissive: 0xffffff,
    emissiveMap: texture,
    emissiveIntensity: isPlaceholder ? 0.22 : 0.08,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.receiveShadow = true;
  return mesh;
}

function makeInteractive(mesh, exhibit) {
  mesh.userData.exhibitId = exhibit.id;
  mesh.userData.isInteractive = true;
  return mesh;
}

/** Wall frame at a given position/rotation. Returns group. */
async function buildWallFrame(exhibit, position, rotationY, maxAnisotropy) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;

  const w = 2.6;
  const h = w / (exhibit.aspectRatio || 1.33);
  const { texture, isPlaceholder } = await loadExhibitTexture(exhibit, maxAnisotropy);
  fitTextureToAspect(texture, exhibit.aspectRatio || 1.33);

  const frame = frameMesh(w, h);
  const canvas = canvasMesh(w, h, texture, isPlaceholder);
  canvas.position.z = 0.07;
  group.add(frame, canvas);

  // invisible larger hit-box for easy clicking (especially on mobile)
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.5, h + 0.5, 0.6),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.z = 0.2;
  makeInteractive(hit, exhibit);
  group.add(hit);

  group.userData.exhibitId = exhibit.id;
  group.userData.exhibit = exhibit;
  group.userData.canvasMesh = canvas;
  group.userData.baseEmissive = canvas.material.emissiveIntensity;
  return group;
}

/** Central monument plaque for Zone 1. */
async function buildMonument(exhibit, maxAnisotropy) {
  const group = new THREE.Group();
  group.position.set(0, 0, -19.4);

  const wood = new THREE.MeshStandardMaterial({
    map: createWoodTexture(),
    roughness: 0.6,
    metalness: 0.05,
  });

  // pedestal base
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 1.0), wood);
  base.position.y = 0.55;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // plaque
  const w = 3.4;
  const h = 2.2;
  const { texture, isPlaceholder } = await loadExhibitTexture(exhibit, maxAnisotropy);
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.18),
    goldMaterial()
  );
  plaque.position.y = 2.6;
  plaque.castShadow = true;
  group.add(plaque);

  const canvas = canvasMesh(w, h, texture, isPlaceholder);
  canvas.position.set(0, 2.6, 0.11);
  group.add(canvas);

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.6, h + 0.6, 0.8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.set(0, 2.6, 0.3);
  makeInteractive(hit, exhibit);
  group.add(hit);

  group.userData.exhibitId = exhibit.id;
  group.userData.exhibit = exhibit;
  group.userData.canvasMesh = canvas;
  group.userData.baseEmissive = canvas.material.emissiveIntensity;
  return group;
}

/** Glass pedestal with a rotating holographic object (Zone 3). */
function buildPedestal(exhibit, position, kind) {
  const group = new THREE.Group();
  group.position.copy(position);

  const wood = new THREE.MeshStandardMaterial({
    map: createWoodTexture(),
    roughness: 0.55,
    metalness: 0.05,
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.6), wood);
  base.position.y = 0.5;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // glass cylinder
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.85, 1.1, 32, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xcfe8ff,
      transparent: true,
      opacity: 0.16,
      roughness: 0.05,
      metalness: 0,
      side: THREE.DoubleSide,
    })
  );
  glass.position.y = 1.55;
  group.add(glass);

  // glowing ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.03, 12, 48),
    new THREE.MeshStandardMaterial({
      color: GOLD,
      emissive: 0xc9a227,
      emissiveIntensity: 1.2,
      metalness: 0.8,
      roughness: 0.3,
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.02;
  group.add(ring);

  // holographic object (rotates in update())
  const holo = new THREE.Group();
  holo.position.y = 1.6;

  if (kind === 'globe') {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 32, 32),
      new THREE.MeshStandardMaterial({
        color: GOLD,
        metalness: 0.95,
        roughness: 0.15,
        emissive: 0x6b5208,
        emissiveIntensity: 0.5,
      })
    );
    sphere.castShadow = true;
    holo.add(sphere);
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xe8cf8a, wireframe: true, transparent: true, opacity: 0.35 })
    );
    holo.add(wire);
  } else if (kind === 'campus') {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf3ead8,
      metalness: 0.3,
      roughness: 0.4,
      emissive: 0x3a2f18,
      emissiveIntensity: 0.4,
    });
    const gold = goldMaterial();
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.6), mat);
    b1.position.y = -0.1;
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.5), gold);
    b2.position.set(0.1, 0.25, 0);
    const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.4), mat);
    b3.position.set(-0.5, -0.2, 0.25);
    b1.castShadow = b2.castShadow = b3.castShadow = true;
    holo.add(b1, b2, b3);
  } else {
    // data cube
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.7, 0.7),
      new THREE.MeshStandardMaterial({
        color: 0x2a4a6b,
        metalness: 0.6,
        roughness: 0.2,
        emissive: 0x1e6fd9,
        emissiveIntensity: 0.9,
      })
    );
    cube.castShadow = true;
    holo.add(cube);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(cube.geometry),
      new THREE.LineBasicMaterial({ color: 0x9fd0ff })
    );
    holo.add(edges);
  }

  group.add(holo);

  // point light glow
  const glow = new THREE.PointLight(0xd9b45b, 6, 6, 2);
  glow.position.y = 1.7;
  group.add(glow);

  // info plaque in front
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.5, 0.06),
    goldMaterial()
  );
  plaque.position.set(0, 0.55, 0.83);
  plaque.rotation.x = -0.35;
  group.add(plaque);

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 2.4, 1.9),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = 1.3;
  makeInteractive(hit, exhibit);
  group.add(hit);

  group.userData.exhibitId = exhibit.id;
  group.userData.exhibit = exhibit;
  group.userData.holo = holo;
  group.userData.ring = ring;
  return group;
}

/** Illuminated glass display case with rotating trophy (Zone 4). */
function buildTrophyCase(exhibit, position, rotationY) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;

  const wood = new THREE.MeshStandardMaterial({
    map: createWoodTexture(),
    roughness: 0.55,
    metalness: 0.05,
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 1.0), wood);
  base.position.y = 0.45;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // glass case
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.5, 0.85),
    new THREE.MeshPhysicalMaterial({
      color: 0xfff2d0,
      transparent: true,
      opacity: 0.14,
      roughness: 0.05,
      metalness: 0,
    })
  );
  glass.position.y = 1.65;
  group.add(glass);

  // case lighting strip
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.06, 0.85),
    new THREE.MeshStandardMaterial({
      color: 0xfff6dd,
      emissive: 0xffe9a8,
      emissiveIntensity: 2.2,
    })
  );
  strip.position.y = 2.42;
  group.add(strip);

  // trophy (rotates in update)
  const trophy = new THREE.Group();
  trophy.position.y = 1.55;
  const cupMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 1.0,
    roughness: 0.18,
    emissive: 0x4a3808,
    emissiveIntensity: 0.35,
  });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.18, 0.45, 24), cupMat);
  cup.position.y = 0.25;
  cup.castShadow = true;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 12), cupMat);
  stem.position.y = -0.05;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.1, 24), cupMat);
  foot.position.y = -0.2;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), cupMat);
  orb.position.y = 0.56;
  trophy.add(cup, stem, foot, orb);
  group.add(trophy);

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 2.6, 1.1),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = 1.4;
  makeInteractive(hit, exhibit);
  group.add(hit);

  group.userData.exhibitId = exhibit.id;
  group.userData.exhibit = exhibit;
  group.userData.trophy = trophy;
  return group;
}

export class ExhibitsBuilder {
  constructor() {
    this.group = new THREE.Group();
    this.interactives = [];
    this.animated = [];
    this.byId = new Map();
  }

  async build(exhibits, maxAnisotropy = 8) {
    const z1 = exhibits.filter((e) => e.zone === 1);
    const z2 = exhibits.filter((e) => e.zone === 2);
    const z3 = exhibits.filter((e) => e.zone === 3);
    const z4 = exhibits.filter((e) => e.zone === 4);

    // Zone 1 — north wall (z = -20), facing +z. Monument center, frames flanking.
    const monument = await buildMonument(z1[0], maxAnisotropy);
    this.group.add(monument);
    this._register(monument);
    const z1x = [-13, -7.5, 7.5, 13];
    for (let i = 1; i < z1.length; i++) {
      const f = await buildWallFrame(
        z1[i],
        new THREE.Vector3(z1x[i - 1] ?? 0, 3.3, -19.85),
        0,
        maxAnisotropy
      );
      this.group.add(f);
      this._register(f);
    }

    // Zone 2 — west wall (x = -30), facing +x.
    const z2z = [-12, -6, 0, 6, 12];
    for (let i = 0; i < z2.length; i++) {
      const f = await buildWallFrame(
        z2[i],
        new THREE.Vector3(-29.85, 3.3, z2z[i] ?? 0),
        Math.PI / 2,
        maxAnisotropy
      );
      this.group.add(f);
      this._register(f);
    }

    // Zone 3 — center pedestals.
    const kinds = ['globe', 'campus', 'cube'];
    const spots = [
      new THREE.Vector3(-8, 0, 4),
      new THREE.Vector3(0, 0, 6),
      new THREE.Vector3(8, 0, 4),
    ];
    for (let i = 0; i < z3.length; i++) {
      const p = buildPedestal(z3[i], spots[i] ?? new THREE.Vector3(0, 0, 0), kinds[i] ?? 'cube');
      this.group.add(p);
      this._register(p);
      this.animated.push(p);
    }

    // Zone 4 — south wall (z = +20), facing -z.
    const z4x = [-12, -4, 4, 12];
    for (let i = 0; i < z4.length; i++) {
      const c = buildTrophyCase(z4[i], new THREE.Vector3(z4x[i] ?? 0, 0, 19.6), Math.PI);
      this.group.add(c);
      this._register(c);
      this.animated.push(c);
    }

    return this.group;
  }

  _register(group) {
    group.traverse((obj) => {
      if (obj.userData.isInteractive) this.interactives.push(obj);
    });
    if (group.userData.exhibitId) this.byId.set(group.userData.exhibitId, group);
  }

  getInteractiveMeshes() {
    return this.interactives;
  }

  getGroupById(id) {
    return this.byId.get(id) || null;
  }

  /** Soft gold rim hover glow. */
  setHover(id) {
    for (const [, g] of this.byId) {
      const canvas = g.userData.canvasMesh;
      if (canvas) {
        canvas.material.emissiveIntensity =
          g.userData.exhibitId === id ? 0.55 : g.userData.baseEmissive;
      }
      const holo = g.userData.holo;
      if (holo) {
        holo.traverse((o) => {
          if (o.material && o.material.emissiveIntensity !== undefined) {
            o.material.emissiveIntensity = g.userData.exhibitId === id ? 1.4 : 0.5;
          }
        });
      }
    }
  }

  update(t) {
    for (const g of this.animated) {
      if (g.userData.holo) {
        g.userData.holo.rotation.y = t * 0.6;
        g.userData.holo.position.y = 1.6 + Math.sin(t * 1.4) * 0.08;
      }
      if (g.userData.ring) {
        g.userData.ring.rotation.z = t * 0.4;
      }
      if (g.userData.trophy) {
        g.userData.trophy.rotation.y = t * 0.8;
      }
    }
  }

  dispose() {
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
  }
}
