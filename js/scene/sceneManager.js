/**
 * Three.js Scene Manager
 * Handles WebGL renderer, camera, OrbitControls, studio lighting,
 * raycasting (hover & click selection), smooth camera transitions,
 * exploded view interpolation, and physiological animations.
 */
(function (global) {
  'use strict';

  class SceneManager {
    constructor(canvas, callbacks = {}) {
      this.canvas = canvas;
      this.callbacks = callbacks;

      this.systems = {};        // systemId -> { group, opacity, visible, explodeVec }
      this.organMeshes = [];    // raycastable meshes with userData.organId
      this.organGroups = {};    // organId -> Array<THREE.Mesh>
      this.labelAnchors = {};   // organId -> THREE.Vector3 (local to rootGroup)

      this.selectedOrganId = null;
      this.hoveredOrganId = null;
      this.explodeAmount = 0;
      this.isAnimatingPhysiology = true;
      this.isAutoRotating = false;

      // Animated organ references
      this.animatedParts = {
        heart: null,
        lungs: [],
        diaphragm: null
      };

      // Smooth camera transition state
      this.cameraTransition = null;
      this.clock = new THREE.Clock();
      this.raycaster = new THREE.Raycaster();
      this.pointer = new THREE.Vector2();
      this.pointerDownPos = { x: 0, y: 0 };

      this._initScene();
      this._initLights();
      this._initEnvironment();
      this._initEvents();
      this._startLoop();
    }

    _initScene() {
      this.scene = new THREE.Scene();

      const width = this.canvas.clientWidth || window.innerWidth;
      const height = this.canvas.clientHeight || window.innerHeight;
      const aspect = width / height;

      this.camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 100);
      const startZ = aspect < 0.75 ? 9.6 : aspect < 1.0 ? 8.4 : 7.2;
      this.camera.position.set(0, 1.75, startZ);

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.setSize(width, height, false);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;

      this.controls = new THREE.OrbitControls(this.camera, this.canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.07;
      this.controls.target.set(0, 1.35, 0);
      this.controls.minDistance = 1.4;
      this.controls.maxDistance = 14;
      this.controls.maxPolarAngle = Math.PI * 0.92;
      this.controls.update();

      // Root container for all anatomical systems
      this.rootGroup = new THREE.Group();
      this.scene.add(this.rootGroup);
    }

    _initLights() {
      const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
      hemiLight.position.set(0, 8, 0);
      this.scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
      keyLight.position.set(4.5, 6.5, 5.5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      this.scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
      fillLight.position.set(-5, 3, 2);
      this.scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
      rimLight.position.set(0, 4, -6);
      this.scene.add(rimLight);
    }

    _initEnvironment() {
      // Subtle anatomical studio turntable pedestal
      const pedestalGeo = new THREE.CylinderGeometry(1.55, 1.75, 0.14, 48);
      const pedestalMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.4,
        roughness: 0.55
      });
      const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
      pedestal.position.set(0, -1.82, 0);
      pedestal.receiveShadow = true;
      this.scene.add(pedestal);

      // Glowing measurement ring on pedestal
      const ringGeo = new THREE.RingGeometry(1.48, 1.54, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, -1.745, 0);
      this.scene.add(ring);

      // Subtle floor grid
      const grid = new THREE.GridHelper(12, 24, 0x334155, 0x1e293b);
      grid.position.y = -1.89;
      grid.material.opacity = 0.35;
      grid.material.transparent = true;
      this.scene.add(grid);
    }

    registerSystem(systemId, group, options = {}) {
      const explodeVec = options.explodeVec || new THREE.Vector3(0, 0, 0);
      const defaultVisible = options.defaultVisible !== undefined ? options.defaultVisible : true;
      const defaultOpacity = options.defaultOpacity !== undefined ? options.defaultOpacity : 1.0;

      group.visible = defaultVisible;
      this.rootGroup.add(group);

      this.systems[systemId] = {
        group,
        visible: defaultVisible,
        opacity: defaultOpacity,
        explodeVec
      };

      // Traverse and register interactive meshes
      group.traverse((child) => {
        if (child.isMesh) {
          child.userData.systemId = systemId;
          // Clone material so per-organ highlight & per-system opacity never leak
          if (child.material) {
            child.material = child.material.clone();
            child.userData.baseOpacity = child.material.opacity !== undefined ? child.material.opacity : 1.0;
            child.userData.baseEmissive = child.material.emissive ? child.material.emissive.clone() : new THREE.Color(0x000000);
            child.userData.baseEmissiveIntensity = child.material.emissiveIntensity || 0;
          }

          if (child.userData.organId) {
            this.organMeshes.push(child);
            const oid = child.userData.organId;
            if (!this.organGroups[oid]) this.organGroups[oid] = [];
            this.organGroups[oid].push(child);
          }
        }
      });

      this.setSystemOpacity(systemId, defaultOpacity);
    }

    registerLabelAnchor(organId, vector3) {
      this.labelAnchors[organId] = vector3.clone();
    }

    setSystemVisibility(systemId, visible) {
      const sys = this.systems[systemId];
      if (!sys) return;
      sys.visible = visible;
      sys.group.visible = visible;
    }

    setSystemOpacity(systemId, opacity) {
      const sys = this.systems[systemId];
      if (!sys) return;
      sys.opacity = opacity;
      sys.group.traverse((child) => {
        if (child.isMesh && child.material) {
          const finalOpacity = Math.min(1, Math.max(0.04, (child.userData.baseOpacity || 1) * opacity));
          child.material.opacity = finalOpacity;
          child.material.transparent = finalOpacity < 0.99 || systemId === 'shell';
          child.material.depthWrite = systemId !== 'shell' && finalOpacity > 0.65;
          child.material.needsUpdate = true;
        }
      });
    }

    setExplodeAmount(value) {
      this.explodeAmount = Math.max(0, Math.min(1, value));
      Object.keys(this.systems).forEach((id) => {
        const sys = this.systems[id];
        sys.group.position.copy(sys.explodeVec).multiplyScalar(this.explodeAmount);
      });
    }

    selectOrgan(organId, focusCamera = true) {
      this.selectedOrganId = organId;
      this._refreshHighlights();

      if (organId && focusCamera) {
        const organ = global.AnatomyData.getOrganById(organId);
        if (organ) {
          // Ensure its system is visible
          this.setSystemVisibility(organ.system, true);
          const sys = this.systems[organ.system];
          const sysOffset = sys ? sys.group.position : new THREE.Vector3();

          const target = new THREE.Vector3(...organ.focusTarget).add(sysOffset);
          const camPos = target.clone().add(new THREE.Vector3(...organ.cameraOffset));
          this.animateCameraTo(camPos, target);
        }
      }
    }

    _refreshHighlights() {
      Object.keys(this.organGroups).forEach((oid) => {
        const isSelected = oid === this.selectedOrganId;
        const isHovered = oid === this.hoveredOrganId;

        this.organGroups[oid].forEach((mesh) => {
          if (!mesh.material || !mesh.material.emissive) return;
          if (isSelected) {
            mesh.material.emissive.setHex(0x38bdf8);
            mesh.material.emissiveIntensity = 0.55;
          } else if (isHovered) {
            mesh.material.emissive.setHex(0x7dd3fc);
            mesh.material.emissiveIntensity = 0.3;
          } else {
            mesh.material.emissive.copy(mesh.userData.baseEmissive);
            mesh.material.emissiveIntensity = mesh.userData.baseEmissiveIntensity;
          }
        });
      });
    }

    setCameraPreset(presetName) {
      const aspect = this.camera.aspect || 1;
      const distScale = aspect < 0.75 ? 1.32 : aspect < 1.0 ? 1.15 : 1.0;

      const presets = {
        front: { pos: [0, 1.85, 7.2 * distScale], target: [0, 1.35, 0] },
        back: { pos: [0, 1.85, -7.2 * distScale], target: [0, 1.35, 0] },
        left: { pos: [6.8 * distScale, 1.75, 0.2], target: [0, 1.35, 0] },
        right: { pos: [-6.8 * distScale, 1.75, 0.2], target: [0, 1.35, 0] },
        head: { pos: [0.3, 3.25, 2.3 * distScale], target: [0, 3.12, 0] },
        torso: { pos: [0.25, 1.85, 3.2 * distScale], target: [0, 1.65, 0] }
      };
      const p = presets[presetName] || presets.front;
      this.animateCameraTo(new THREE.Vector3(...p.pos), new THREE.Vector3(...p.target));
    }

    animateCameraTo(targetPos, lookAtPos, duration = 0.65) {
      this.cameraTransition = {
        startPos: this.camera.position.clone(),
        endPos: targetPos.clone(),
        startTarget: this.controls.target.clone(),
        endTarget: lookAtPos.clone(),
        elapsed: 0,
        duration
      };
    }

    getProjectedLabels() {
      const width = this.canvas.clientWidth;
      const height = this.canvas.clientHeight;
      const results = [];

      Object.keys(this.labelAnchors).forEach((organId) => {
        const organ = global.AnatomyData.getOrganById(organId);
        if (!organ) return;
        const sys = this.systems[organ.system];
        if (!sys || !sys.visible) return;

        const worldPos = this.labelAnchors[organId].clone().add(sys.group.position);
        const projected = worldPos.project(this.camera);

        // Only show labels in front of camera
        if (projected.z < 1) {
          results.push({
            organId,
            name: organ.name,
            x: (projected.x * 0.5 + 0.5) * width,
            y: (-projected.y * 0.5 + 0.5) * height,
            selected: organId === this.selectedOrganId
          });
        }
      });

      return results;
    }

    _initEvents() {
      window.addEventListener('resize', () => this._handleResize());
      window.addEventListener('orientationchange', () => {
        this._handleResize();
        setTimeout(() => this._handleResize(), 200);
      });

      this.canvas.addEventListener('pointerdown', (e) => {
        this.pointerDownPos = { x: e.clientX, y: e.clientY, type: e.pointerType };
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        this._updatePointer(e);
        const hit = this._pickOrgan();
        const nextHover = hit ? hit.object.userData.organId : null;

        if (nextHover !== this.hoveredOrganId) {
          this.hoveredOrganId = nextHover;
          this._refreshHighlights();
          this.canvas.style.cursor = nextHover ? 'pointer' : 'grab';
        }

        if (this.callbacks.onHover) {
          const rect = this.canvas.getBoundingClientRect();
          this.callbacks.onHover(nextHover, e.clientX - rect.left, e.clientY - rect.top);
        }
      });

      this.canvas.addEventListener('pointerup', (e) => {
        const dx = e.clientX - this.pointerDownPos.x;
        const dy = e.clientY - this.pointerDownPos.y;
        const tapThreshold = e.pointerType === 'touch' ? 14 : 6;
        // Treat as click/tap only if pointer barely moved (not orbit drag)
        if (Math.hypot(dx, dy) < tapThreshold) {
          this._updatePointer(e);
          const hit = this._pickOrgan();
          const clickedOrganId = hit ? hit.object.userData.organId : null;
          if (clickedOrganId && this.callbacks.onSelect) {
            this.callbacks.onSelect(clickedOrganId);
          }
        }
      });
    }

    _updatePointer(event) {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    }

    _pickOrgan() {
      const visibleMeshes = this.organMeshes.filter((m) => {
        const sys = this.systems[m.userData.systemId];
        return sys && sys.visible && m.visible;
      });
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const intersects = this.raycaster.intersectObjects(visibleMeshes, false);
      return intersects.length > 0 ? intersects[0] : null;
    }

    _handleResize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    }

    _startLoop() {
      const animate = () => {
        requestAnimationFrame(animate);
        const dt = Math.min(this.clock.getDelta(), 0.05);
        const t = this.clock.getElapsedTime();

        // Smooth camera interpolation
        if (this.cameraTransition) {
          const tr = this.cameraTransition;
          tr.elapsed += dt;
          const alpha = Math.min(1, tr.elapsed / tr.duration);
          const eased = 1 - Math.pow(1 - alpha, 3);
          this.camera.position.lerpVectors(tr.startPos, tr.endPos, eased);
          this.controls.target.lerpVectors(tr.startTarget, tr.endTarget, eased);
          if (alpha >= 1) this.cameraTransition = null;
        }

        // Auto-rotate turntable
        if (this.isAutoRotating && !this.cameraTransition) {
          this.controls.autoRotate = true;
          this.controls.autoRotateSpeed = 1.4;
        } else {
          this.controls.autoRotate = false;
        }

        // Physiological animations (heartbeat & breathing)
        if (this.isAnimatingPhysiology) {
          // Heartbeat (~72 BPM double-pulse lub-dub)
          if (this.animatedParts.heart) {
            const beatPhase = (t * 1.2) % 1;
            const pulse =
              Math.exp(-Math.pow((beatPhase - 0.14) * 14, 2)) * 0.075 +
              Math.exp(-Math.pow((beatPhase - 0.30) * 16, 2)) * 0.045;
            const s = 1 + pulse;
            this.animatedParts.heart.scale.set(s, s, s);
          }

          // Breathing cycle (~15 breaths/min)
          const breath = Math.sin(t * 1.6) * 0.5 + 0.5;
          this.animatedParts.lungs.forEach((lung) => {
            lung.scale.set(1 + breath * 0.045, 1 + breath * 0.025, 1 + breath * 0.05);
          });
          if (this.animatedParts.diaphragm) {
            this.animatedParts.diaphragm.position.y = 1.72 - breath * 0.045;
          }
        }

        this.controls.update();
        this.renderer.render(this.scene, this.camera);

        if (this.callbacks.onFrame) {
          this.callbacks.onFrame();
        }
      };

      animate();
    }
  }

  global.SceneManager = SceneManager;
})(window);
