/**
 * 3D Digestive System Builder
 * Liver & Gallbladder, Stomach, Small Intestine (coiled), and Large Intestine (Colon).
 */
(function (global) {
  'use strict';

  function tagOrgan(obj, organId) {
    obj.traverse((child) => {
      if (child.isMesh) child.userData.organId = organId;
    });
  }

  function buildDigestiveSystem(sceneManager) {
    const group = new THREE.Group();
    group.name = 'DigestiveSystem';

    const liverMat = new THREE.MeshStandardMaterial({
      color: 0x8b3a2b,
      roughness: 0.35,
      metalness: 0.08
    });

    const gallbladderMat = new THREE.MeshStandardMaterial({
      color: 0x3f8f4e,
      roughness: 0.35,
      metalness: 0.05
    });

    const stomachMat = new THREE.MeshStandardMaterial({
      color: 0xe89973,
      roughness: 0.45,
      metalness: 0.04
    });

    const smallIntMat = new THREE.MeshStandardMaterial({
      color: 0xf2b591,
      roughness: 0.5,
      metalness: 0.03
    });

    const colonMat = new THREE.MeshStandardMaterial({
      color: 0xc97b5d,
      roughness: 0.52,
      metalness: 0.04
    });

    // 1. LIVER & GALLBLADDER (anatomical right = viewer's left -> -x)
    const liverGroup = new THREE.Group();
    const rightLobe = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 16), liverMat);
    rightLobe.scale.set(1.22, 0.72, 0.82);
    rightLobe.position.set(-0.18, 1.59, 0.08);
    rightLobe.rotation.z = 0.22;
    liverGroup.add(rightLobe);

    const leftLobe = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 16), liverMat);
    leftLobe.rotation.z = -Math.PI / 2 + 0.15;
    leftLobe.scale.set(0.8, 1, 0.75);
    leftLobe.position.set(0.01, 1.63, 0.10);
    liverGroup.add(leftLobe);

    // Gallbladder tucked underneath liver
    const gallbladder = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 12), gallbladderMat);
    gallbladder.scale.set(0.85, 1.3, 0.85);
    gallbladder.position.set(-0.14, 1.46, 0.14);
    liverGroup.add(gallbladder);

    tagOrgan(liverGroup, 'liver');
    group.add(liverGroup);
    sceneManager.registerLabelAnchor('liver', new THREE.Vector3(-0.28, 1.60, 0.18));

    // 2. STOMACH (J-shaped organ, anatomical left -> +x)
    const stomachGroup = new THREE.Group();
    const stomachCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, 1.68, 0.04),
      new THREE.Vector3(0.20, 1.60, 0.08),
      new THREE.Vector3(0.22, 1.44, 0.10),
      new THREE.Vector3(0.10, 1.38, 0.09),
      new THREE.Vector3(0.02, 1.41, 0.06)
    ]);
    const stomachMesh = new THREE.Mesh(new THREE.TubeGeometry(stomachCurve, 22, 0.082, 14, false), stomachMat);
    stomachGroup.add(stomachMesh);

    const fundus = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), stomachMat);
    fundus.position.set(0.18, 1.58, 0.08);
    stomachGroup.add(fundus);

    tagOrgan(stomachGroup, 'stomach');
    group.add(stomachGroup);
    sceneManager.registerLabelAnchor('stomach', new THREE.Vector3(0.28, 1.52, 0.16));

    // 3. SMALL INTESTINE (serpentine coiled tube in central abdomen)
    const smallPts = [];
    const coils = 6;
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const y = 1.30 - t * 0.34;
      const x = Math.sin(t * Math.PI * coils) * 0.16;
      const z = 0.09 + Math.cos(t * Math.PI * coils * 2) * 0.03;
      smallPts.push(new THREE.Vector3(x, y, z));
    }
    const smallCurve = new THREE.CatmullRomCurve3(smallPts);
    const smallMesh = new THREE.Mesh(new THREE.TubeGeometry(smallCurve, 64, 0.036, 10, false), smallIntMat);
    tagOrgan(smallMesh, 'small_intestine');
    group.add(smallMesh);
    sceneManager.registerLabelAnchor('small_intestine', new THREE.Vector3(0, 1.13, 0.18));

    // 4. LARGE INTESTINE (Colon framing the small intestine)
    const colonPts = [
      new THREE.Vector3(-0.24, 0.96, 0.06),  // Cecum (right lower)
      new THREE.Vector3(-0.25, 1.18, 0.05),  // Ascending colon
      new THREE.Vector3(-0.23, 1.36, 0.07),  // Hepatic flexure
      new THREE.Vector3(0.0, 1.37, 0.11),    // Transverse colon
      new THREE.Vector3(0.24, 1.36, 0.07),   // Splenic flexure
      new THREE.Vector3(0.25, 1.14, 0.05),   // Descending colon
      new THREE.Vector3(0.20, 0.94, 0.04),   // Sigmoid colon
      new THREE.Vector3(0.0, 0.85, -0.02)    // Rectum
    ];
    const colonCurve = new THREE.CatmullRomCurve3(colonPts);
    const colonMesh = new THREE.Mesh(new THREE.TubeGeometry(colonCurve, 44, 0.052, 12, false), colonMat);
    tagOrgan(colonMesh, 'large_intestine');
    group.add(colonMesh);
    sceneManager.registerLabelAnchor('large_intestine', new THREE.Vector3(-0.30, 1.22, 0.12));

    return group;
  }

  global.AnatomyBuilders = global.AnatomyBuilders || {};
  global.AnatomyBuilders.buildDigestiveSystem = buildDigestiveSystem;
})(window);
