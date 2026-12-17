/**
 * 3D Respiratory System Builder
 * Trachea (with cartilaginous rings), Bronchi, Left & Right Lungs (with breathing animation),
 * and Dome-shaped Diaphragm.
 */
(function (global) {
  'use strict';

  function tagOrgan(obj, organId) {
    obj.traverse((child) => {
      if (child.isMesh) child.userData.organId = organId;
    });
  }

  function buildRespiratorySystem(sceneManager) {
    const group = new THREE.Group();
    group.name = 'RespiratorySystem';

    const tracheaMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.45,
      metalness: 0.06
    });

    const lungMat = new THREE.MeshStandardMaterial({
      color: 0xf48fb1,
      roughness: 0.48,
      metalness: 0.04
    });

    const diaphragmMat = new THREE.MeshStandardMaterial({
      color: 0xb45353,
      roughness: 0.55,
      metalness: 0.05,
      side: THREE.DoubleSide
    });

    // 1. TRACHEA & BRONCHI
    const tracheaGroup = new THREE.Group();
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.44, 16), tracheaMat);
    tube.position.set(0, 2.52, 0.02);
    tracheaGroup.add(tube);

    // Cartilage rings along trachea
    for (let i = 0; i < 8; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.009, 8, 16), tracheaMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 2.70 - i * 0.048, 0.02);
      tracheaGroup.add(ring);
    }

    // Left & Right Main Bronchi
    [-1, 1].forEach((side) => {
      const bronchus = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.24, 12), tracheaMat);
      bronchus.position.set(side * 0.10, 2.24, 0.01);
      bronchus.rotation.z = side * 0.82;
      tracheaGroup.add(bronchus);
    });

    tagOrgan(tracheaGroup, 'trachea');
    group.add(tracheaGroup);
    sceneManager.registerLabelAnchor('trachea', new THREE.Vector3(0, 2.62, 0.12));

    // 2. LUNGS (Right Lung = -x, Left Lung = +x with slightly narrower medial profile for heart)
    const lungsGroup = new THREE.Group();
    sceneManager.animatedParts.lungs = [];

    // Right Lung (viewer's left, 3 lobes -> slightly larger)
    const rightLung = new THREE.Group();
    rightLung.position.set(-0.23, 2.08, 0.01);
    const rMain = new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 18), lungMat);
    rMain.scale.set(0.88, 1.52, 0.86);
    rightLung.add(rMain);
    lungsGroup.add(rightLung);
    sceneManager.animatedParts.lungs.push(rightLung);

    // Left Lung (viewer's right, 2 lobes + space for heart)
    const leftLung = new THREE.Group();
    leftLung.position.set(0.24, 2.10, 0.0);
    const lMain = new THREE.Mesh(new THREE.SphereGeometry(0.205, 22, 18), lungMat);
    lMain.scale.set(0.82, 1.48, 0.84);
    leftLung.add(lMain);
    lungsGroup.add(leftLung);
    sceneManager.animatedParts.lungs.push(leftLung);

    tagOrgan(lungsGroup, 'lungs');
    group.add(lungsGroup);
    sceneManager.registerLabelAnchor('lungs', new THREE.Vector3(-0.34, 2.20, 0.15));

    // 3. DIAPHRAGM
    const diaphragmGeo = new THREE.SphereGeometry(0.41, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.44);
    const diaphragm = new THREE.Mesh(diaphragmGeo, diaphragmMat);
    diaphragm.scale.set(1.02, 0.42, 0.62);
    diaphragm.position.set(0, 1.72, 0.02);
    tagOrgan(diaphragm, 'diaphragm');
    group.add(diaphragm);
    sceneManager.animatedParts.diaphragm = diaphragm;
    sceneManager.registerLabelAnchor('diaphragm', new THREE.Vector3(0.32, 1.76, 0.16));

    return group;
  }

  global.AnatomyBuilders = global.AnatomyBuilders || {};
  global.AnatomyBuilders.buildRespiratorySystem = buildRespiratorySystem;
})(window);
