/**
 * 3D Urinary System Builder
 * Left & Right Kidneys, Ureters, and Urinary Bladder.
 */
(function (global) {
  'use strict';

  function tagOrgan(obj, organId) {
    obj.traverse((child) => {
      if (child.isMesh) child.userData.organId = organId;
    });
  }

  function buildUrinarySystem(sceneManager) {
    const group = new THREE.Group();
    group.name = 'UrinarySystem';

    const kidneyMat = new THREE.MeshStandardMaterial({
      color: 0x9333ea,
      roughness: 0.4,
      metalness: 0.06
    });

    const ureterMat = new THREE.MeshStandardMaterial({
      color: 0xd8b4fe,
      roughness: 0.45,
      metalness: 0.04
    });

    const bladderMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      roughness: 0.42,
      metalness: 0.05
    });

    // 1. KIDNEYS & URETERS
    const kidneyGroup = new THREE.Group();

    // Right kidney (-x) sits slightly lower than left kidney (+x) because of liver
    const kidneySpecs = [
      { side: -1, y: 1.37 },
      { side: 1, y: 1.43 }
    ];

    kidneySpecs.forEach(({ side, y }) => {
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), kidneyMat);
      k.scale.set(0.75, 1.25, 0.65);
      k.position.set(side * 0.17, y, -0.10);
      k.rotation.z = side * 0.18;
      kidneyGroup.add(k);

      // Ureter down to bladder
      const ureterCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.13, y - 0.04, -0.09),
        new THREE.Vector3(side * 0.11, 1.12, -0.05),
        new THREE.Vector3(side * 0.05, 0.84, 0.05)
      ]);
      kidneyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(ureterCurve, 16, 0.011, 8, false), ureterMat));
    });

    tagOrgan(kidneyGroup, 'kidneys');
    group.add(kidneyGroup);
    sceneManager.registerLabelAnchor('kidneys', new THREE.Vector3(0.24, 1.44, -0.14));

    // 2. URINARY BLADDER
    const bladder = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), bladderMat);
    bladder.scale.set(1.05, 0.88, 0.95);
    bladder.position.set(0, 0.80, 0.08);
    tagOrgan(bladder, 'bladder');
    group.add(bladder);
    sceneManager.registerLabelAnchor('bladder', new THREE.Vector3(0, 0.78, 0.18));

    return group;
  }

  global.AnatomyBuilders = global.AnatomyBuilders || {};
  global.AnatomyBuilders.buildUrinarySystem = buildUrinarySystem;
})(window);
