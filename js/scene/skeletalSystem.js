/**
 * 3D Skeletal System Builder
 * Constructs Skull, Vertebral Column, Ribcage & Sternum, Pelvis,
 * Upper Limb Bones, and Lower Limb Bones.
 */
(function (global) {
  'use strict';

  function tagOrgan(obj, organId) {
    obj.traverse((child) => {
      if (child.isMesh) {
        child.userData.organId = organId;
      }
    });
  }

  function createBoneCylinder(rTop, rBot, len, mat) {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(rTop * 0.72, rBot * 0.72, len, 12), mat);
    g.add(shaft);
    const topJoint = new THREE.Mesh(new THREE.SphereGeometry(rTop, 12, 10), mat);
    topJoint.position.y = len / 2;
    g.add(topJoint);
    const botJoint = new THREE.Mesh(new THREE.SphereGeometry(rBot, 12, 10), mat);
    botJoint.position.y = -len / 2;
    g.add(botJoint);
    return g;
  }

  function buildSkeletalSystem(sceneManager) {
    const group = new THREE.Group();
    group.name = 'SkeletalSystem';

    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xe6dfd0,
      roughness: 0.45,
      metalness: 0.08
    });

    // 1. SKULL (Cranium + Jaw)
    const skullGroup = new THREE.Group();
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 20), boneMat);
    cranium.scale.set(0.88, 1.0, 0.98);
    cranium.position.set(0, 3.21, -0.01);
    skullGroup.add(cranium);

    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.24, 16), boneMat);
    jaw.scale.set(0.95, 1, 0.85);
    jaw.position.set(0, 2.94, 0.09);
    skullGroup.add(jaw);

    // Subtle eye socket recesses
    const socketMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
    [-0.1, 0.1].forEach((x) => {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), socketMat);
      socket.position.set(x, 3.13, 0.25);
      socket.scale.set(1.1, 0.9, 0.5);
      skullGroup.add(socket);
    });

    tagOrgan(skullGroup, 'skull');
    group.add(skullGroup);
    sceneManager.registerLabelAnchor('skull', new THREE.Vector3(0.28, 3.32, 0.1));

    // 2. VERTEBRAL COLUMN (SPINE) - 22 segmented vertebrae
    const spineGroup = new THREE.Group();
    const numVertebrae = 22;
    for (let i = 0; i < numVertebrae; i++) {
      const t = i / (numVertebrae - 1);
      const y = 2.82 - t * 1.98;
      // Natural S-curve
      const z = -0.17 + Math.sin(t * Math.PI * 2.1) * 0.055;
      const radius = 0.065 + t * 0.035;

      const vBody = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.05, 0.068, 14), boneMat);
      vBody.position.set(0, y, z);
      spineGroup.add(vBody);

      // Spinous process protruding posteriorly
      const spinous = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.04, 0.09), boneMat);
      spinous.position.set(0, y - 0.01, z - radius - 0.02);
      spineGroup.add(spinous);
    }
    tagOrgan(spineGroup, 'spine');
    group.add(spineGroup);
    sceneManager.registerLabelAnchor('spine', new THREE.Vector3(0, 1.75, -0.32));

    // 3. RIBCAGE & STERNUM + CLAVICLES
    const ribGroup = new THREE.Group();
    // Sternum
    const sternum = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.56, 0.045), boneMat);
    sternum.position.set(0, 2.14, 0.27);
    ribGroup.add(sternum);

    // Clavicles (collarbones)
    [-1, 1].forEach((side) => {
      const clav = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.52, 10), boneMat);
      clav.rotation.z = side * (Math.PI / 2 - 0.14);
      clav.rotation.y = side * 0.25;
      clav.position.set(side * 0.30, 2.48, 0.18);
      ribGroup.add(clav);
    });

    // 9 anatomical rib pairs represented as smooth 3D curved tubes
    for (let r = 0; r < 9; r++) {
      const frac = r / 8;
      const y = 2.40 - frac * 0.62;
      const widthX = 0.36 + Math.sin(frac * Math.PI * 0.85) * 0.16;
      const depthZ = 0.25 + Math.sin(frac * Math.PI * 0.8) * 0.06;
      const isFloating = r >= 7;

      [-1, 1].forEach((side) => {
        const pts = [
          new THREE.Vector3(side * 0.06, y + 0.03, -0.17),
          new THREE.Vector3(side * widthX * 0.85, y + 0.01, -0.10),
          new THREE.Vector3(side * widthX, y - 0.03, 0.06),
          new THREE.Vector3(
            side * (isFloating ? widthX * 0.65 : 0.07),
            y - (isFloating ? 0.08 : 0.06),
            isFloating ? 0.14 : depthZ
          )
        ];
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.021, 8, false), boneMat);
        ribGroup.add(tube);
      });
    }
    tagOrgan(ribGroup, 'ribcage');
    group.add(ribGroup);
    sceneManager.registerLabelAnchor('ribcage', new THREE.Vector3(-0.48, 2.15, 0.18));

    // 4. PELVIC GIRDLE
    const pelvisGroup = new THREE.Group();
    // Sacrum
    const sacrum = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 12), boneMat);
    sacrum.rotation.x = Math.PI;
    sacrum.position.set(0, 0.82, -0.14);
    pelvisGroup.add(sacrum);

    // Left & Right Iliac Wings
    [-1, 1].forEach((side) => {
      const ilium = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), boneMat);
      ilium.scale.set(0.95, 1.0, 0.42);
      ilium.position.set(side * 0.25, 0.90, -0.02);
      ilium.rotation.y = side * 0.45;
      ilium.rotation.z = -side * 0.25;
      pelvisGroup.add(ilium);

      // Pubic arch ring
      const pubis = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 10, 16), boneMat);
      pubis.position.set(side * 0.16, 0.72, 0.06);
      pubis.rotation.y = side * 0.35;
      pelvisGroup.add(pubis);
    });
    tagOrgan(pelvisGroup, 'pelvis');
    group.add(pelvisGroup);
    sceneManager.registerLabelAnchor('pelvis', new THREE.Vector3(-0.42, 0.88, 0.08));

    // 5. ARM BONES (Humerus, Radius & Ulna)
    const armGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const humerus = createBoneCylinder(0.072, 0.062, 0.82, boneMat);
      humerus.position.set(side * 0.78, 1.98, 0);
      humerus.rotation.z = side * 0.12;
      armGroup.add(humerus);

      const radius = createBoneCylinder(0.042, 0.038, 0.76, boneMat);
      radius.position.set(side * 0.93, 1.18, 0.05);
      radius.rotation.z = side * 0.08;
      armGroup.add(radius);

      const ulna = createBoneCylinder(0.042, 0.035, 0.76, boneMat);
      ulna.position.set(side * 0.87, 1.18, 0.01);
      ulna.rotation.z = side * 0.08;
      armGroup.add(ulna);
    });
    tagOrgan(armGroup, 'humerus');
    group.add(armGroup);
    sceneManager.registerLabelAnchor('humerus', new THREE.Vector3(0.92, 1.88, 0.06));

    // 6. LEG BONES (Femur, Tibia & Fibula)
    const legGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const femur = createBoneCylinder(0.095, 0.082, 1.08, boneMat);
      femur.position.set(side * 0.28, 0.08, 0);
      femur.rotation.z = -side * 0.03;
      legGroup.add(femur);

      // Patella (kneecap)
      const patella = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), boneMat);
      patella.scale.set(1, 1.1, 0.55);
      patella.position.set(side * 0.29, -0.50, 0.09);
      legGroup.add(patella);

      const tibia = createBoneCylinder(0.074, 0.056, 1.04, boneMat);
      tibia.position.set(side * 0.28, -1.06, -0.01);
      legGroup.add(tibia);

      const fibula = createBoneCylinder(0.032, 0.028, 1.0, boneMat);
      fibula.position.set(side * 0.36, -1.06, -0.04);
      legGroup.add(fibula);
    });
    tagOrgan(legGroup, 'femur');
    group.add(legGroup);
    sceneManager.registerLabelAnchor('femur', new THREE.Vector3(0.42, 0.06, 0.1));

    return group;
  }

  global.AnatomyBuilders = global.AnatomyBuilders || {};
  global.AnatomyBuilders.buildSkeletalSystem = buildSkeletalSystem;
})(window);
