import * as THREE from 'three';
import {
  createMarbleTexture,
  createFloorTexture,
  createWoodTexture,
  createCarpetTexture,
} from './TextureHelper.js';
import { ExhibitsBuilder } from './ExhibitsBuilder.js';
import { CameraController } from './CameraController.js';

/**
 * MuseumScene — "Grand Hall of Economic History".
 * Luxury modern-classical gallery: ivory marble walls, walnut trims,
 * brushed gold frames, reflective dark travertine floor, track lighting.
 *
 * Public API:
 *   new MuseumScene(container, exhibits, { onSelect, onReady })
 *   scene.setZone(n) / scene.setMode('guided'|'free') / scene.focusExhibit(id)
 *   scene.dispose()
 */

const HALL_W = 60;
const HALL_D = 40;
const HALL_H = 10;

export class MuseumScene {
  constructor(container, exhibits, callbacks = {}) {
    this.container = container;
    this.exhibits = exhibits;
    this.onSelect = callbacks.onSelect || (() => {});
    this.onReady = callbacks.onReady || (() => {});
    this.disposed = false;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0e0b08);
    this.scene.fog = new THREE.Fog(0x0e0b08, 35, 95);

    this.camera = new THREE.PerspectiveCamera(
      55,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      200
    );

    this.maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-10, -10);
    this.hoveredId = null;

    this._buildHall();
    this._buildLights();

    this.builder = new ExhibitsBuilder();
    this.controller = new CameraController(this.camera, this.renderer.domElement);

    this._onResize = () => this._resize();
    this._onPointerMove = (e) => this._updatePointer(e);
    this._onClick = (e) => this._handleClick(e);
    window.addEventListener('resize', this._onResize);
    this.renderer.domElement.addEventListener('pointermove', this._onPointerMove);
    this.renderer.domElement.addEventListener('click', this._onClick);

    this.clock = new THREE.Clock();
    this._animate = this._animate.bind(this);
    this.renderer.setAnimationLoop(this._animate);

    // async exhibit build, then signal ready
    this.builder
      .build(this.exhibits, this.maxAnisotropy)
      .then((group) => {
        this.scene.add(group);
        if (!this.disposed) this.onReady();
      })
      .catch((err) => {
        console.error('ExhibitsBuilder failed:', err);
        if (!this.disposed) this.onReady();
      });
  }

  // ---------------------------------------------------------------- hall
  _buildHall() {
    const marble = createMarbleTexture();
    const floorTex = createFloorTexture();
    const woodTex = createWoodTexture();
    const carpetTex = createCarpetTexture();

    const wallMat = new THREE.MeshStandardMaterial({ map: marble, roughness: 0.55, metalness: 0.05 });
    const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.6, metalness: 0.05 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xc9a227,
      metalness: 0.9,
      roughness: 0.3,
      emissive: 0x2a1f05,
      emissiveIntensity: 0.3,
    });

    // floor — reflective dark travertine
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(HALL_W, HALL_D),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.22,
        metalness: 0.35,
        envMapIntensity: 0.6,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // central carpet runner
    const carpet = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 30),
      new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.95, metalness: 0 })
    );
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.02, 0);
    carpet.receiveShadow = true;
    this.scene.add(carpet);

    // glowing floor accents (thin gold strips)
    const stripMat = new THREE.MeshStandardMaterial({
      color: 0xc9a227,
      emissive: 0xc9a227,
      emissiveIntensity: 1.4,
      metalness: 0.8,
      roughness: 0.3,
    });
    for (const x of [-3.2, 3.2]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 30), stripMat);
      strip.position.set(x, 0.03, 0);
      this.scene.add(strip);
    }

    // walls
    const mkWall = (w, h, x, y, z, ry) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
      wall.position.set(x, y, z);
      wall.rotation.y = ry;
      wall.receiveShadow = true;
      this.scene.add(wall);
      return wall;
    };
    mkWall(HALL_W, HALL_H, 0, HALL_H / 2, -HALL_D / 2, 0); // north
    mkWall(HALL_W, HALL_H, 0, HALL_H / 2, HALL_D / 2, Math.PI); // south
    mkWall(HALL_D, HALL_H, -HALL_W / 2, HALL_H / 2, 0, Math.PI / 2); // west
    mkWall(HALL_D, HALL_H, HALL_W / 2, HALL_H / 2, 0, -Math.PI / 2); // east

    // ceiling
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(HALL_W, HALL_D),
      new THREE.MeshStandardMaterial({ color: 0x2a1d12, roughness: 0.9 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = HALL_H;
    this.scene.add(ceiling);

    // ceiling beams + gold trim lines
    for (let x = -24; x <= 24; x += 12) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, HALL_D), woodMat);
      beam.position.set(x, HALL_H - 0.25, 0);
      this.scene.add(beam);
    }

    // baseboards + crown molding (walnut)
    const baseboard = (w, x, z, ry) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, 0.15), woodMat);
      b.position.set(x, 0.25, z);
      b.rotation.y = ry;
      b.castShadow = true;
      this.scene.add(b);
    };
    baseboard(HALL_W, 0, -HALL_D / 2 + 0.08, 0);
    baseboard(HALL_W, 0, HALL_D / 2 - 0.08, 0);
    baseboard(HALL_D, -HALL_W / 2 + 0.08, 0, Math.PI / 2);
    baseboard(HALL_D, HALL_W / 2 - 0.08, 0, Math.PI / 2);

    const crown = (w, x, z, ry) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, 0.2), goldMat);
      c.position.set(x, HALL_H - 0.4, z);
      c.rotation.y = ry;
      this.scene.add(c);
    };
    crown(HALL_W, 0, -HALL_D / 2 + 0.1, 0);
    crown(HALL_W, 0, HALL_D / 2 - 0.1, 0);
    crown(HALL_D, -HALL_W / 2 + 0.1, 0, Math.PI / 2);
    crown(HALL_D, HALL_W / 2 - 0.1, 0, Math.PI / 2);

    // classical columns along east/west
    const colGeo = new THREE.CylinderGeometry(0.55, 0.65, HALL_H - 1, 20);
    for (const x of [-HALL_W / 2 + 2, HALL_W / 2 - 2]) {
      for (let z = -15; z <= 15; z += 10) {
        const col = new THREE.Mesh(colGeo, wallMat);
        col.position.set(x, (HALL_H - 1) / 2, z);
        col.castShadow = true;
        col.receiveShadow = true;
        this.scene.add(col);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 1.5), goldMat);
        cap.position.set(x, HALL_H - 1.15, z);
        this.scene.add(cap);
      }
    }
  }

  // -------------------------------------------------------------- lights
  _buildLights() {
    this.scene.add(new THREE.HemisphereLight(0xfff5e0, 0x3a2a1a, 0.55));
    this.scene.add(new THREE.AmbientLight(0xffe9c4, 0.25));

    const spot = (x, y, z, tx, ty, tz, intensity = 180, angle = 0.5) => {
      const s = new THREE.SpotLight(0xffe6b0, intensity, 40, angle, 0.45, 1.6);
      s.position.set(x, y, z);
      s.target.position.set(tx, ty, tz);
      s.castShadow = true;
      s.shadow.mapSize.set(1024, 1024);
      s.shadow.bias = -0.0004;
      this.scene.add(s, s.target);
      return s;
    };

    // Zone 1 — north wall track lights
    spot(-7, 8.5, -14, -7, 3, -20, 220);
    spot(7, 8.5, -14, 7, 3, -20, 220);
    spot(0, 8.5, -13, 0, 2.6, -19.4, 260);
    // Zone 2 — west wall
    spot(-24, 8.5, -6, -30, 3, -6, 200);
    spot(-24, 8.5, 6, -30, 3, 6, 200);
    // Zone 3 — pedestals
    spot(-8, 9, 4, -8, 1.5, 4, 160, 0.45);
    spot(0, 9, 6, 0, 1.5, 6, 160, 0.45);
    spot(8, 9, 4, 8, 1.5, 4, 160, 0.45);
    // Zone 4 — south wall
    spot(-8, 8.5, 14, -8, 1.8, 20, 200);
    spot(8, 8.5, 14, 8, 1.8, 20, 200);

    // soft center fill
    const fill = new THREE.PointLight(0xffe9c4, 40, 50, 1.8);
    fill.position.set(0, 7, 0);
    this.scene.add(fill);
  }

  // ---------------------------------------------------------- interaction
  _updatePointer(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _handleClick(e) {
    // in free-roam, ignore clicks that were actually drags
    if (this.controller.getMode() === 'free' && !this.controller.wasClick()) return;
    this._updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.builder.getInteractiveMeshes(), false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.exhibitId;
      const exhibit = this.exhibits.find((x) => x.id === id);
      if (exhibit) {
        const group = this.builder.getGroupById(id);
        const worldPos = new THREE.Vector3();
        if (group) group.getWorldPosition(worldPos);
        else worldPos.copy(hits[0].point);
        this.controller.focusOn(worldPos, this.camera.position);
        this.onSelect(exhibit);
      }
    }
  }

  _updateHover() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.builder.getInteractiveMeshes(), false);
    const id = hits.length > 0 ? hits[0].object.userData.exhibitId : null;
    if (id !== this.hoveredId) {
      this.hoveredId = id;
      this.builder.setHover(id);
      this.renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
    }
  }

  // ---------------------------------------------------------------- API
  setZone(zoneId) {
    this.controller.goToZone(zoneId);
  }

  setMode(mode) {
    this.controller.setMode(mode);
  }

  getMode() {
    return this.controller.getMode();
  }

  focusExhibit(id) {
    const group = this.builder.getGroupById(id);
    if (!group) return;
    const worldPos = new THREE.Vector3();
    group.getWorldPosition(worldPos);
    this.controller.focusOn(worldPos, this.camera.position);
  }

  // --------------------------------------------------------------- loop
  _animate() {
    if (this.disposed) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    this.controller.update(dt);
    this.builder.update(t);
    this._updateHover();
    this.renderer.render(this.scene, this.camera);
  }

  _resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  dispose() {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('resize', this._onResize);
    this.renderer.domElement.removeEventListener('pointermove', this._onPointerMove);
    this.renderer.domElement.removeEventListener('click', this._onClick);
    this.controller.dispose();
    this.builder.dispose();
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
