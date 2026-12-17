/**
 * Translucent Human Body Surface Silhouette
 * Provides clear spatial orientation for students exploring internal anatomy.
 */
(function (global) {
  'use strict';

  function createLimbSegment(rTop, rBottom, height, material) {
    const group = new THREE.Group();
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBottom, height, 20),
      material
    );
    group.add(cyl);

    const topCap = new THREE.Mesh(new THREE.SphereGeometry(rTop, 16, 12), material);
    topCap.position.y = height / 2;
    group.add(topCap);

    const botCap = new THREE.Mesh(new THREE.SphereGeometry(rBottom, 16, 12), material);
    botCap.position.y = -height / 2;
    group.add(botCap);

    return group;
  }

  function buildBodyShell() {
    const group = new THREE.Group();
    group.name = 'BodyShell';

    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      roughness: 0.35,
      metalness: 0.05,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      side: THREE.FrontSide
    });

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.37, 28, 24), shellMat);
    head.scale.set(0.88, 1.12, 0.96);
    head.position.set(0, 3.16, 0.02);
    group.add(head);

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.36, 20), shellMat);
    neck.position.set(0, 2.66, -0.01);
    group.add(neck);

    // Upper Torso / Chest
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.45, 0.88, 28), shellMat);
    chest.scale.set(1.06, 1, 0.62);
    chest.position.set(0, 2.08, 0);
    group.add(chest);

    // Shoulders rounding
    [-0.64, 0.64].forEach((x) => {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), shellMat);
      shoulder.position.set(x, 2.41, 0);
      group.add(shoulder);
    });

    // Abdomen / Waist
    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.49, 0.78, 26), shellMat);
    abdomen.scale.set(1.04, 1, 0.6);
    abdomen.position.set(0, 1.32, 0);
    group.add(abdomen);

    // Pelvis / Hips
    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 18), shellMat);
    hips.scale.set(1.02, 0.64, 0.62);
    hips.position.set(0, 0.82, 0);
    group.add(hips);

    // Arms (Left & Right)
    [-1, 1].forEach((side) => {
      // Upper arm
      const upperArm = createLimbSegment(0.145, 0.12, 0.82, shellMat);
      upperArm.position.set(side * 0.78, 1.98, 0);
      upperArm.rotation.z = side * 0.12;
      group.add(upperArm);

      // Forearm
      const forearm = createLimbSegment(0.115, 0.085, 0.78, shellMat);
      forearm.position.set(side * 0.91, 1.18, 0.04);
      forearm.rotation.z = side * 0.08;
      group.add(forearm);

      // Hand
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), shellMat);
      hand.scale.set(0.75, 1.35, 0.45);
      hand.position.set(side * 0.97, 0.68, 0.06);
      group.add(hand);
    });

    // Legs (Left & Right)
    [-1, 1].forEach((side) => {
      // Thigh
      const thigh = createLimbSegment(0.22, 0.155, 1.12, shellMat);
      thigh.position.set(side * 0.28, 0.05, 0);
      thigh.rotation.z = -side * 0.03;
      group.add(thigh);

      // Calf / Shin
      const shin = createLimbSegment(0.145, 0.10, 1.08, shellMat);
      shin.position.set(side * 0.30, -1.06, -0.02);
      group.add(shin);

      // Foot
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), shellMat);
      foot.scale.set(0.85, 0.55, 1.75);
      foot.position.set(side * 0.30, -1.68, 0.10);
      group.add(foot);
    });

    return group;
  }

  global.AnatomyBuilders = global.AnatomyBuilders || {};
  global.AnatomyBuilders.buildBodyShell = buildBodyShell;
})(window);
