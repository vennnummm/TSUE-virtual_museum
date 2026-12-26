import * as THREE from 'three';

/**
 * CameraController — dual camera modes:
 *  - "guided": cinematic tweened orbit/dolly between zone waypoints.
 *  - "free": drag-to-look + WASD/arrow-key walking with wall collision.
 */

export const ZONE_WAYPOINTS = {
  1: { pos: new THREE.Vector3(0, 3.4, -6), target: new THREE.Vector3(0, 3.0, -20) },
  2: { pos: new THREE.Vector3(-19, 3.4, 0), target: new THREE.Vector3(-30, 3.0, 0) },
  3: { pos: new THREE.Vector3(0, 3.8, 14), target: new THREE.Vector3(0, 1.6, 4) },
  4: { pos: new THREE.Vector3(0, 3.4, 8), target: new THREE.Vector3(0, 2.6, 20) },
};

const HALL = { x: 28.5, z: 18.5, y: 1.7 };
const PEDESTAL_COLLIDERS = [
  { x: -8, z: 4, r: 1.6 },
  { x: 0, z: 6, r: 1.6 },
  { x: 8, z: 4, r: 1.6 },
];

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class CameraController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.dom = domElement;
    this.mode = 'guided';
    this.tween = null;
    this.lookTarget = ZONE_WAYPOINTS[1].target.clone();

    // free-roam state
    this.yaw = 0;
    this.pitch = 0;
    this.keys = new Set();
    this.dragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.moved = 0;

    camera.rotation.order = 'YXZ';
    camera.position.copy(ZONE_WAYPOINTS[1].pos);
    camera.lookAt(this.lookTarget);

    this._onKeyDown = (e) => this.keys.add(e.code);
    this._onKeyUp = (e) => this.keys.delete(e.code);
    this._onPointerDown = (e) => {
      if (this.mode !== 'free') return;
      this.dragging = true;
      this.moved = 0;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    };
    this._onPointerMove = (e) => {
      if (!this.dragging || this.mode !== 'free') return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.moved += Math.abs(dx) + Math.abs(dy);
      this.yaw -= dx * 0.0032;
      this.pitch -= dy * 0.0032;
      this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch));
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    };
    this._onPointerUp = () => {
      this.dragging = false;
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  /** Cinematic move to a zone waypoint. */
  goToZone(zoneId) {
    const wp = ZONE_WAYPOINTS[zoneId];
    if (!wp) return;
    if (this.mode === 'free') {
      this.mode = 'guided';
    }
    this.tween = {
      t: 0,
      duration: 2.4,
      fromPos: this.camera.position.clone(),
      toPos: wp.pos.clone(),
      fromTarget: this.lookTarget.clone(),
      toTarget: wp.target.clone(),
    };
  }

  /** Smooth zoom toward an exhibit world position. */
  focusOn(worldPos, fromPos) {
    const dir = new THREE.Vector3().subVectors(worldPos, fromPos);
    dir.y = 0;
    if (dir.lengthSq() < 0.001) dir.set(0, 0, 1);
    dir.normalize();
    const dist = 4.2;
    const camPos = worldPos.clone().add(dir.multiplyScalar(dist));
    camPos.y = Math.max(1.7, worldPos.y + 0.4);
    camPos.x = Math.max(-HALL.x, Math.min(HALL.x, camPos.x));
    camPos.z = Math.max(-HALL.z, Math.min(HALL.z, camPos.z));
    this.tween = {
      t: 0,
      duration: 1.6,
      fromPos: this.camera.position.clone(),
      toPos: camPos,
      fromTarget: this.lookTarget.clone(),
      toTarget: worldPos.clone(),
    };
  }

  setMode(mode) {
    this.mode = mode;
    this.tween = null;
    if (mode === 'free') {
      // derive yaw/pitch from current view direction
      const dir = new THREE.Vector3();
      this.camera.getWorldDirection(dir);
      this.yaw = Math.atan2(-dir.x, -dir.z);
      this.pitch = Math.asin(Math.max(-1, Math.min(1, dir.y)));
      this.camera.position.y = HALL.y;
      this.camera.position.x = Math.max(-HALL.x, Math.min(HALL.x, this.camera.position.x));
      this.camera.position.z = Math.max(-HALL.z, Math.min(HALL.z, this.camera.position.z));
    } else {
      this.lookTarget.copy(ZONE_WAYPOINTS[1].target);
    }
  }

  getMode() {
    return this.mode;
  }

  /** True if the last drag was small enough to count as a click. */
  wasClick() {
    return this.moved < 6;
  }

  update(dt) {
    if (this.mode === 'guided') {
      if (this.tween) {
        this.tween.t += dt / this.tween.duration;
        const k = easeInOutCubic(Math.min(1, this.tween.t));
        this.camera.position.lerpVectors(this.tween.fromPos, this.tween.toPos, k);
        this.lookTarget.lerpVectors(this.tween.fromTarget, this.tween.toTarget, k);
        if (this.tween.t >= 1) this.tween = null;
      }
      this.camera.lookAt(this.lookTarget);
      return;
    }

    // free roam
    const speed = 4.2 * dt;
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const move = new THREE.Vector3();
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) move.add(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) move.sub(right);
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      this.camera.position.add(move);
    }

    // wall collision boundaries
    this.camera.position.x = Math.max(-HALL.x, Math.min(HALL.x, this.camera.position.x));
    this.camera.position.z = Math.max(-HALL.z, Math.min(HALL.z, this.camera.position.z));
    this.camera.position.y = HALL.y;

    // pedestal collision (circle push-out)
    for (const c of PEDESTAL_COLLIDERS) {
      const dx = this.camera.position.x - c.x;
      const dz = this.camera.position.z - c.z;
      const d = Math.hypot(dx, dz);
      if (d < c.r && d > 0.0001) {
        this.camera.position.x = c.x + (dx / d) * c.r;
        this.camera.position.z = c.z + (dz / d) * c.r;
      }
    }

    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.dom.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
  }
}
