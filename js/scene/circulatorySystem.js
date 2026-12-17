/**
 * 3D Circulatory System Builder
 * Animated Heart (lub-dub beat), Aortic Arch & Descending Aorta (arterial red),
 * Superior/Inferior Vena Cava (venous blue), Carotid & Femoral vessels.
 */
(function (global) {
  'use strict';

  function tagOrgan(obj, organId) {
    obj.traverse((child) => {
      if (child.isMesh) child.userData.organId = organId;
    });
  }

  function buildCirculatorySystem(sceneManager) {
    const group = new THREE.Group();
    group.name = 'CirculatorySystem';

    const heartMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.34,
      metalness: 0.08
    });

    const arteryMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.38,
      metalness: 0.06
    });

    const veinMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      roughness: 0.4,
      metalness: 0.06
    });

    // 1. HEART (positioned slightly anatomical left -> +x)
    const heartGroup = new THREE.Group();
    heartGroup.position.set(0.08, 2.02, 0.08);

    // Main ventricular body (tilted apex toward left)
    const mainBody = new THREE.Mesh(new THREE.SphereGeometry(0.155, 22, 18), heartMat);
    mainBody.scale.set(0.92, 1.18, 0.84);
    mainBody.rotation.z = -0.34;
    heartGroup.add(mainBody);

    // Apex tip
    const apex = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.19, 18), heartMat);
    apex.rotation.z = Math.PI - 0.34;
    apex.position.set(0.055, -0.14, 0.02);
    heartGroup.add(apex);

    // Right & Left Atria
    const rightAtrium = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 14), heartMat);
    rightAtrium.position.set(-0.08, 0.11, 0.01);
    heartGroup.add(rightAtrium);

    const leftAtrium = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 14), heartMat);
    leftAtrium.position.set(0.06, 0.12, -0.02);
    heartGroup.add(leftAtrium);

    tagOrgan(heartGroup, 'heart');
    group.add(heartGroup);
    sceneManager.animatedParts.heart = heartGroup;
    sceneManager.registerLabelAnchor('heart', new THREE.Vector3(0.12, 2.05, 0.22));

    // 2. AORTA & MAJOR BLOOD VESSELS
    const vesselGroup = new THREE.Group();

    // Aortic Arch & Descending Aorta (Arterial Red)
    const aortaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 2.14, 0.07),
      new THREE.Vector3(0.02, 2.30, 0.05),
      new THREE.Vector3(0.05, 2.34, -0.03),
      new THREE.Vector3(0.04, 2.12, -0.07),
      new THREE.Vector3(0.03, 1.55, -0.07),
      new THREE.Vector3(0.02, 1.04, -0.05)
    ]);
    vesselGroup.add(new THREE.Mesh(new THREE.TubeGeometry(aortaCurve, 28, 0.028, 10, false), arteryMat));

    // Superior & Inferior Vena Cava (Venous Blue)
    const venaCavaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.06, 2.52, 0.01),
      new THREE.Vector3(-0.05, 2.14, 0.02),
      new THREE.Vector3(-0.04, 1.55, -0.04),
      new THREE.Vector3(-0.04, 1.04, -0.04)
    ]);
    vesselGroup.add(new THREE.Mesh(new THREE.TubeGeometry(venaCavaCurve, 22, 0.025, 10, false), veinMat));

    // Carotid Arteries & Jugular Veins (to head)
    [-1, 1].forEach((side) => {
      const carotid = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.03, 2.32, 0.02),
        new THREE.Vector3(side * 0.07, 2.66, 0.01),
        new THREE.Vector3(side * 0.06, 2.98, 0.0)
      ]);
      vesselGroup.add(new THREE.Mesh(new THREE.TubeGeometry(carotid, 14, 0.012, 8, false), arteryMat));

      // Iliac & Femoral Arteries (to legs)
      const femoralArt = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.02, 1.04, -0.05),
        new THREE.Vector3(side * 0.22, 0.78, 0.02),
        new THREE.Vector3(side * 0.26, 0.05, 0.03),
        new THREE.Vector3(side * 0.28, -0.95, 0.01)
      ]);
      vesselGroup.add(new THREE.Mesh(new THREE.TubeGeometry(femoralArt, 18, 0.014, 8, false), arteryMat));

      // Femoral Veins
      const femoralVein = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.04, 1.04, -0.04),
        new THREE.Vector3(side * 0.19, 0.76, 0.01),
        new THREE.Vector3(side * 0.23, 0.05, 0.02),
        new THREE.Vector3(side * 0.25, -0.95, 0.0)
      ]);
      vesselGroup.add(new THREE.Mesh(new THREE.TubeGeometry(femoralVein, 18, 0.013, 8, false), veinMat));
    });

    tagOrgan(vesselGroup, 'aorta');
    group.add(vesselGroup);
    sceneManager.registerLabelAnchor('aorta', new THREE.Vector3(-0.1, 2.34, 0.06));

    return group;
  }

  global.AnatomyBuilders = global.AnatomyBuilders || {};
  global.AnatomyBuilders.buildCirculatorySystem = buildCirculatorySystem;
})(window);
