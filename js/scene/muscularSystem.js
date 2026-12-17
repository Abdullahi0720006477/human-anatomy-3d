/**
 * 3D Muscular System Builder
 * Major skeletal muscle groups: Pectorals, Deltoids, Biceps, Abdominals, Quadriceps.
 */
(function (global) {
  'use strict';

  function tagOrgan(obj, organId) {
    obj.traverse((child) => {
      if (child.isMesh) child.userData.organId = organId;
    });
  }

  function buildMuscularSystem(sceneManager) {
    const group = new THREE.Group();
    group.name = 'MuscularSystem';

    const muscleMat = new THREE.MeshStandardMaterial({
      color: 0xc94a4a,
      roughness: 0.52,
      metalness: 0.06
    });

    const deepMuscleMat = new THREE.MeshStandardMaterial({
      color: 0xb33b3b,
      roughness: 0.55,
      metalness: 0.05
    });

    // 1. Pectoralis Major
    const pecGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const pec = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), muscleMat);
      pec.scale.set(1.18, 0.82, 0.42);
      pec.position.set(side * 0.23, 2.18, 0.27);
      pec.rotation.y = -side * 0.24;
      pecGroup.add(pec);
    });
    tagOrgan(pecGroup, 'pectorals');
    group.add(pecGroup);
    sceneManager.registerLabelAnchor('pectorals', new THREE.Vector3(0.26, 2.22, 0.36));

    // 2. Deltoids
    const deltGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const delt = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), deepMuscleMat);
      delt.scale.set(0.95, 1.35, 0.92);
      delt.position.set(side * 0.67, 2.38, 0.02);
      delt.rotation.z = side * 0.22;
      deltGroup.add(delt);
    });
    tagOrgan(deltGroup, 'deltoids');
    group.add(deltGroup);
    sceneManager.registerLabelAnchor('deltoids', new THREE.Vector3(-0.76, 2.44, 0.08));

    // 3. Biceps Brachii
    const bicepsGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), muscleMat);
      bicep.scale.set(0.88, 2.4, 0.95);
      bicep.position.set(side * 0.78, 1.94, 0.06);
      bicep.rotation.z = side * 0.12;
      bicepsGroup.add(bicep);
    });
    tagOrgan(bicepsGroup, 'biceps');
    group.add(bicepsGroup);
    sceneManager.registerLabelAnchor('biceps', new THREE.Vector3(0.86, 1.96, 0.14));

    // 4. Rectus Abdominis (6-segment core)
    const absGroup = new THREE.Group();
    const rowY = [1.66, 1.46, 1.26];
    rowY.forEach((y, idx) => {
      [-0.105, 0.105].forEach((x) => {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), muscleMat);
        seg.scale.set(1.05, 0.95 - idx * 0.05, 0.45);
        seg.position.set(x, y, 0.26 - idx * 0.01);
        absGroup.add(seg);
      });
    });
    tagOrgan(absGroup, 'abdominals');
    group.add(absGroup);
    sceneManager.registerLabelAnchor('abdominals', new THREE.Vector3(0, 1.46, 0.34));

    // 5. Quadriceps Femoris
    const quadGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const quad = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 14), muscleMat);
      quad.scale.set(0.95, 2.75, 0.95);
      quad.position.set(side * 0.28, 0.08, 0.08);
      quad.rotation.z = -side * 0.03;
      quadGroup.add(quad);
    });
    tagOrgan(quadGroup, 'quadriceps');
    group.add(quadGroup);
    sceneManager.registerLabelAnchor('quadriceps', new THREE.Vector3(-0.38, 0.12, 0.18));

    return group;
  }

  global.AnatomyBuilders = global.AnatomyBuilders || {};
  global.AnatomyBuilders.buildMuscularSystem = buildMuscularSystem;
})(window);
