/**
 * 3D Nervous System Builder
 * Brain (cerebral hemispheres, cerebellum, brainstem) & Spinal Cord with peripheral nerve roots.
 */
(function (global) {
  'use strict';

  function tagOrgan(obj, organId) {
    obj.traverse((child) => {
      if (child.isMesh) child.userData.organId = organId;
    });
  }

  function buildNervousSystem(sceneManager) {
    const group = new THREE.Group();
    group.name = 'NervousSystem';

    const brainMat = new THREE.MeshStandardMaterial({
      color: 0xf0a8b8,
      roughness: 0.42,
      metalness: 0.04
    });

    const nerveMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.35,
      metalness: 0.08,
      emissive: 0x854d0e,
      emissiveIntensity: 0.2
    });

    // 1. BRAIN
    const brainGroup = new THREE.Group();
    // Left & Right Cerebral Hemispheres
    [-1, 1].forEach((side) => {
      const hemi = new THREE.Mesh(new THREE.SphereGeometry(0.18, 22, 18), brainMat);
      hemi.scale.set(0.76, 0.92, 1.18);
      hemi.position.set(side * 0.105, 3.25, 0.01);
      brainGroup.add(hemi);
    });

    // Cerebellum (posterior inferior)
    const cerebellum = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), brainMat);
    cerebellum.scale.set(1.25, 0.72, 0.85);
    cerebellum.position.set(0, 3.07, -0.11);
    brainGroup.add(cerebellum);

    // Brainstem
    const brainstem = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.22, 14), nerveMat);
    brainstem.position.set(0, 2.97, -0.05);
    brainstem.rotation.x = 0.25;
    brainGroup.add(brainstem);

    tagOrgan(brainGroup, 'brain');
    group.add(brainGroup);
    sceneManager.registerLabelAnchor('brain', new THREE.Vector3(0, 3.44, 0.05));

    // 2. SPINAL CORD & MAJOR NERVE TRUNKS
    const cordGroup = new THREE.Group();
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.88, -0.10),
      new THREE.Vector3(0, 2.35, -0.16),
      new THREE.Vector3(0, 1.75, -0.18),
      new THREE.Vector3(0, 1.25, -0.14),
      new THREE.Vector3(0, 0.90, -0.13)
    ]);
    const cordMesh = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 28, 0.024, 10, false), nerveMat);
    cordGroup.add(cordMesh);

    // Brachial & Sciatic nerve branches
    [-1, 1].forEach((side) => {
      // Brachial plexus into arm
      const armNerve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.48, -0.15),
        new THREE.Vector3(side * 0.42, 2.38, -0.05),
        new THREE.Vector3(side * 0.76, 1.98, 0),
        new THREE.Vector3(side * 0.88, 1.25, 0.02)
      ]);
      cordGroup.add(new THREE.Mesh(new THREE.TubeGeometry(armNerve, 18, 0.011, 8, false), nerveMat));

      // Sciatic nerve into leg
      const legNerve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.96, -0.13),
        new THREE.Vector3(side * 0.24, 0.72, -0.08),
        new THREE.Vector3(side * 0.27, 0.02, -0.05),
        new THREE.Vector3(side * 0.29, -1.02, -0.04)
      ]);
      cordGroup.add(new THREE.Mesh(new THREE.TubeGeometry(legNerve, 18, 0.012, 8, false), nerveMat));
    });

    tagOrgan(cordGroup, 'spinal_cord');
    group.add(cordGroup);
    sceneManager.registerLabelAnchor('spinal_cord', new THREE.Vector3(0, 2.05, -0.24));

    return group;
  }

  global.AnatomyBuilders = global.AnatomyBuilders || {};
  global.AnatomyBuilders.buildNervousSystem = buildNervousSystem;
})(window);
