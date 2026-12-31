import * as THREE from 'three';

const MONSTER_STATS = {
  goblin: {
    name: 'Goblin Torchbearer',
    hp: 65,
    speed: 6.4,
    damage: 10,
    attackCooldown: 1.15,
    radius: 0.72,
    height: 1.65,
    mass: 0.75,
    score: 100,
    flying: false,
    isBoss: false,
  },
  skeleton: {
    name: 'Risen Skeleton',
    hp: 105,
    speed: 4.5,
    damage: 15,
    attackCooldown: 1.4,
    radius: 0.8,
    height: 2.05,
    mass: 0.9,
    score: 140,
    flying: false,
    isBoss: false,
  },
  black_knight: {
    name: 'Black Knight',
    hp: 260,
    speed: 3.4,
    damage: 26,
    attackCooldown: 1.65,
    radius: 1.05,
    height: 2.6,
    mass: 1.6,
    score: 220,
    flying: false,
    isBoss: false,
  },
  necromancer: {
    name: 'Dread Necromancer',
    hp: 175,
    speed: 3.2,
    damage: 22,
    attackCooldown: 2.9,
    radius: 0.95,
    height: 2.45,
    mass: 1.0,
    score: 260,
    flying: false,
    isBoss: false,
  },
  siege_ogre: {
    name: 'Siege Ogre',
    hp: 620,
    speed: 2.25,
    damage: 48,
    attackCooldown: 2.2,
    radius: 1.9,
    height: 5.5,
    mass: 3.2,
    score: 420,
    flying: false,
    isBoss: false,
  },
  wyvern: {
    name: 'Shadow Wyvern',
    hp: 195,
    speed: 8.6,
    damage: 24,
    attackCooldown: 1.7,
    radius: 1.85,
    height: 2.4,
    mass: 1.2,
    score: 280,
    flying: true,
    isBoss: false,
  },
  demon_boss: {
    name: 'Abyssal Demon Lord',
    hp: 2800,
    speed: 1.95,
    damage: 85,
    attackCooldown: 2.4,
    radius: 3.1,
    height: 9.0,
    mass: 6.5,
    score: 2500,
    flying: false,
    isBoss: true,
  },
};

function createDemonAuraTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2);

  ctx.strokeStyle = '#ff3a1e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#ff8b2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.stroke();

  // Pentagram
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) {
    const idx = (i * 2) % 5;
    const a = (idx * Math.PI * 2) / 5 - Math.PI / 2;
    const x = Math.cos(a) * 90;
    const y = Math.sin(a) * 90;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHealthBarSprite(isBoss) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 24;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(isBoss ? 5.6 : 2.1, isBoss ? 0.85 : 0.34, 1);
  sprite.visible = isBoss;

  let lastRatio = -1;
  function redraw(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    if (Math.abs(clamped - lastRatio) < 0.015 && lastRatio >= 0) return;
    lastRatio = clamped;

    ctx.clearRect(0, 0, 128, 24);
    ctx.fillStyle = 'rgba(10, 8, 14, 0.82)';
    ctx.fillRect(2, 4, 124, 16);
    ctx.strokeStyle = isBoss ? '#e8aa42' : '#70657a';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 4, 124, 16);

    const fillW = Math.max(0, Math.round(118 * clamped));
    ctx.fillStyle = isBoss ? '#d92828' : clamped > 0.4 ? '#df3b32' : '#ff8c24';
    ctx.fillRect(5, 7, fillW, 10);
    tex.needsUpdate = true;
  }

  redraw(1);
  return { sprite, redraw, texture: tex, material: mat };
}

function makeMat(opts) {
  return new THREE.MeshStandardMaterial({
    roughness: 0.72,
    metalness: 0.15,
    ...opts,
  });
}

function enableShadows(root) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function buildGoblinMesh() {
  const root = new THREE.Group();
  const skinMat = makeMat({ color: 0x4b7434, roughness: 0.78 });
  const clothMat = makeMat({ color: 0x4c3522, roughness: 0.9 });
  const eyeMat = makeMat({ color: 0xffd23f, emissive: 0xffa800, emissiveIntensity: 2.0 });
  const woodMat = makeMat({ color: 0x4a2f1a });
  const torchFlameMat = makeMat({
    color: 0xff9d33,
    emissive: 0xff5a12,
    emissiveIntensity: 3.2,
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.42), clothMat);
  torso.position.y = 0.78;
  torso.rotation.x = 0.18;
  root.add(torso);

  const head = new THREE.Group();
  head.position.set(0, 1.24, 0.12);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.4, 0.42), skinMat);
  head.add(skull);
  // Pointed ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 4), skinMat);
    ear.position.set(s * 0.28, 0.05, 0);
    ear.rotation.z = -s * 1.15;
    head.add(ear);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), eyeMat);
    eye.position.set(s * 0.11, 0.04, 0.21);
    head.add(eye);
  }
  root.add(head);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.18, 0.48, 0);
  const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.18), skinMat);
  lLegMesh.position.y = -0.24;
  leftLeg.add(lLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.18, 0.48, 0);
  const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.18), skinMat);
  rLegMesh.position.y = -0.24;
  rightLeg.add(rLegMesh);
  root.add(rightLeg);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.4, 0.98, 0.06);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.15), skinMat);
  lArmMesh.position.y = -0.22;
  leftArm.add(lArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.4, 0.98, 0.06);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.15), skinMat);
  rArmMesh.position.y = -0.22;
  rightArm.add(rArmMesh);
  // Torch held in right hand
  const torchStick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 6), woodMat);
  torchStick.position.set(0, -0.42, 0.22);
  torchStick.rotation.x = Math.PI * 0.35;
  rightArm.add(torchStick);
  const torchFlame = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), torchFlameMat);
  torchFlame.position.set(0, -0.26, 0.56);
  torchFlame.rotation.x = 0.25;
  rightArm.add(torchFlame);
  root.add(rightArm);

  enableShadows(root);
  return { root, parts: { torso, head, leftLeg, rightLeg, leftArm, rightArm, torchFlame } };
}

function buildSkeletonMesh() {
  const root = new THREE.Group();
  const boneMat = makeMat({ color: 0xd9d2c1, roughness: 0.75 });
  const eyeMat = makeMat({ color: 0x6ef3ff, emissive: 0x2fd0ff, emissiveIntensity: 1.8 });
  const shieldWoodMat = makeMat({ color: 0x4b311e, roughness: 0.85 });
  const ironMat = makeMat({ color: 0x5d646e, roughness: 0.45, metalness: 0.7 });

  const torso = new THREE.Group();
  torso.position.y = 1.18;
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.75, 6), boneMat);
  torso.add(spine);
  for (let i = 0; i < 3; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.56 - i * 0.06, 0.09, 0.32), boneMat);
    rib.position.y = 0.22 - i * 0.16;
    torso.add(rib);
  }
  root.add(torso);

  const head = new THREE.Group();
  head.position.set(0, 1.75, 0);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.4), boneMat);
  head.add(skull);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.05), eyeMat);
    eye.position.set(s * 0.09, 0.03, 0.2);
    head.add(eye);
  }
  root.add(head);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.17, 0.8, 0);
  const lLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.8, 6), boneMat);
  lLegMesh.position.y = -0.4;
  leftLeg.add(lLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.17, 0.8, 0);
  const rLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.8, 6), boneMat);
  rLegMesh.position.y = -0.4;
  rightLeg.add(rLegMesh);
  root.add(rightLeg);

  // Left arm + round wooden shield
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.38, 1.45, 0);
  const lArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 6), boneMat);
  lArmMesh.position.y = -0.3;
  leftArm.add(lArmMesh);
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 12), shieldWoodMat);
  shield.rotation.z = Math.PI / 2;
  shield.position.set(-0.14, -0.38, 0.16);
  leftArm.add(shield);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), ironMat);
  boss.position.set(-0.2, -0.38, 0.16);
  leftArm.add(boss);
  root.add(leftArm);

  // Right arm + rusted sword
  const rightArm = new THREE.Group();
  rightArm.position.set(0.38, 1.45, 0);
  const rArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 6), boneMat);
  rArmMesh.position.y = -0.3;
  rightArm.add(rArmMesh);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.95, 0.03), ironMat);
  blade.position.set(0, -0.52, 0.4);
  blade.rotation.x = Math.PI * 0.38;
  rightArm.add(blade);
  root.add(rightArm);

  enableShadows(root);
  return { root, parts: { torso, head, leftLeg, rightLeg, leftArm, rightArm } };
}

function buildBlackKnightMesh() {
  const root = new THREE.Group();
  const armorMat = makeMat({ color: 0x20232a, roughness: 0.36, metalness: 0.82 });
  const plumeMat = makeMat({ color: 0x8f1822, roughness: 0.8 });
  const eyeMat = makeMat({ color: 0xff3b2f, emissive: 0xff2211, emissiveIntensity: 2.0 });
  const steelMat = makeMat({ color: 0x8d96a6, roughness: 0.28, metalness: 0.88 });
  const woodMat = makeMat({ color: 0x352216 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.6), armorMat);
  torso.position.y = 1.45;
  root.add(torso);

  // Pauldrons
  for (const s of [-1, 1]) {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), armorMat);
    pauldron.position.set(s * 0.6, 1.88, 0);
    root.add(pauldron);
  }

  const head = new THREE.Group();
  head.position.set(0, 2.2, 0);
  const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.5, 8), armorMat);
  head.add(helm);
  const visorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.06), eyeMat);
  visorGlow.position.set(0, 0.03, 0.24);
  head.add(visorGlow);
  // Horns + crimson plume
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.35, 6), steelMat);
    horn.position.set(s * 0.24, 0.24, 0);
    horn.rotation.z = -s * 0.55;
    head.add(horn);
  }
  const plume = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.42), plumeMat);
  plume.position.set(0, 0.34, -0.05);
  head.add(plume);
  root.add(head);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.26, 0.92, 0);
  const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 0.3), armorMat);
  lLeg.position.y = -0.46;
  leftLeg.add(lLeg);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.26, 0.92, 0);
  const rLeg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 0.3), armorMat);
  rLeg.position.y = -0.46;
  rightLeg.add(rLeg);
  root.add(rightLeg);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.62, 1.82, 0);
  const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.24), armorMat);
  lArm.position.y = -0.36;
  leftArm.add(lArm);
  root.add(leftArm);

  // Right arm + Halberd
  const rightArm = new THREE.Group();
  rightArm.position.set(0.62, 1.82, 0);
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.24), armorMat);
  rArm.position.y = -0.36;
  rightArm.add(rArm);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.5, 6), woodMat);
  pole.position.set(0, -0.25, 0.52);
  pole.rotation.x = Math.PI * 0.25;
  rightArm.add(pole);
  const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.36), steelMat);
  axeHead.position.set(0, 0.55, 1.2);
  axeHead.rotation.x = Math.PI * 0.25;
  rightArm.add(axeHead);
  root.add(rightArm);

  enableShadows(root);
  return { root, parts: { torso, head, leftLeg, rightLeg, leftArm, rightArm } };
}

function buildNecromancerMesh() {
  const root = new THREE.Group();
  const robeMat = makeMat({ color: 0x1e112b, roughness: 0.85 });
  const trimMat = makeMat({ color: 0x5c2496, emissive: 0x3b126b, emissiveIntensity: 0.8 });
  const eyeMat = makeMat({ color: 0xd46bff, emissive: 0xb938ff, emissiveIntensity: 2.6 });
  const boneMat = makeMat({ color: 0xd4cbb8 });
  const orbMat = makeMat({ color: 0xc24dff, emissive: 0xa21fff, emissiveIntensity: 3.0 });

  const robe = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.85, 10), robeMat);
  robe.position.y = 0.94;
  root.add(robe);

  const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.35, 10), trimMat);
  mantle.position.y = 1.72;
  root.add(mantle);

  const head = new THREE.Group();
  head.position.set(0, 2.08, 0.04);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.65, 8), robeMat);
  hood.rotation.x = -0.2;
  head.add(hood);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
    eye.position.set(s * 0.09, -0.04, 0.22);
    head.add(eye);
  }
  root.add(head);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46, 1.68, 0.1);
  const lSleeve = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 7), robeMat);
  lSleeve.position.y = -0.28;
  leftArm.add(lSleeve);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.46, 1.68, 0.1);
  const rSleeve = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 7), robeMat);
  rSleeve.position.y = -0.28;
  rightArm.add(rSleeve);

  // Skull staff
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 2.25, 6), boneMat);
  staff.position.set(0, -0.1, 0.28);
  rightArm.add(staff);
  const skullTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), boneMat);
  skullTop.position.set(0, 1.05, 0.28);
  rightArm.add(skullTop);
  const staffOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), orbMat);
  staffOrb.position.set(0, 1.32, 0.28);
  rightArm.add(staffOrb);
  root.add(rightArm);

  enableShadows(root);
  return { root, parts: { torso: robe, head, leftArm, rightArm, staffOrb } };
}

function buildSiegeOgreMesh() {
  const root = new THREE.Group();
  const skinMat = makeMat({ color: 0x576359, roughness: 0.85 });
  const woodArmorMat = makeMat({ color: 0x452d1a, roughness: 0.9 });
  const ironMat = makeMat({ color: 0x3b4048, roughness: 0.5, metalness: 0.72 });
  const eyeMat = makeMat({ color: 0xff6b2b, emissive: 0xff4511, emissiveIntensity: 2.0 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.35, 1.45), skinMat);
  torso.position.y = 3.05;
  root.add(torso);

  // Wooden shoulder armor
  for (const s of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 1.35), woodArmorMat);
    pad.position.set(s * 1.15, 4.05, 0);
    pad.rotation.z = -s * 0.22;
    root.add(pad);
  }

  const head = new THREE.Group();
  head.position.set(0, 4.65, 0.25);
  const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.92, 0.92), skinMat);
  head.add(cranium);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.08), eyeMat);
    eye.position.set(s * 0.22, 0.1, 0.46);
    head.add(eye);
  }
  root.add(head);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.62, 1.9, 0);
  const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.9, 0.72), skinMat);
  lLeg.position.y = -0.95;
  leftLeg.add(lLeg);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.62, 1.9, 0);
  const rLeg = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.9, 0.72), skinMat);
  rLeg.position.y = -0.95;
  rightLeg.add(rLeg);
  root.add(rightLeg);

  const leftArm = new THREE.Group();
  leftArm.position.set(-1.35, 3.85, 0);
  const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.85, 0.56), skinMat);
  lArm.position.y = -0.9;
  leftArm.add(lArm);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(1.35, 3.85, 0);
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.85, 0.56), skinMat);
  rArm.position.y = -0.9;
  rightArm.add(rArm);

  // Giant spiked iron war-club
  const club = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.14, 2.9, 8), ironMat);
  club.position.set(0, -1.65, 0.85);
  club.rotation.x = Math.PI * 0.42;
  rightArm.add(club);
  root.add(rightArm);

  enableShadows(root);
  return { root, parts: { torso, head, leftLeg, rightLeg, leftArm, rightArm } };
}

function buildWyvernMesh() {
  const root = new THREE.Group();
  const scaleMat = makeMat({ color: 0x3a1c28, roughness: 0.65 });
  const wingMembraneMat = makeMat({
    color: 0x5c1824,
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  const eyeMat = makeMat({ color: 0xffaa2b, emissive: 0xff6600, emissiveIntensity: 2.3 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 2.35), scaleMat);
  root.add(body);

  const head = new THREE.Group();
  head.position.set(0, 0.35, 1.45);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.95, 6), scaleMat);
  snout.rotation.x = Math.PI / 2;
  head.add(snout);
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 5), scaleMat);
    horn.position.set(s * 0.2, 0.28, -0.2);
    horn.rotation.x = -0.5;
    head.add(horn);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eyeMat);
    eye.position.set(s * 0.18, 0.1, 0.12);
    head.add(eye);
  }
  root.add(head);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.1, 6), scaleMat);
  tail.rotation.x = -Math.PI / 2;
  tail.position.set(0, 0.1, -2.05);
  root.add(tail);

  const leftWing = new THREE.Group();
  leftWing.position.set(-0.48, 0.2, 0.2);
  const lwMem = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.55), wingMembraneMat);
  lwMem.rotation.x = -Math.PI / 2;
  lwMem.position.set(-1.3, 0, -0.15);
  leftWing.add(lwMem);
  root.add(leftWing);

  const rightWing = new THREE.Group();
  rightWing.position.set(0.48, 0.2, 0.2);
  const rwMem = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.55), wingMembraneMat);
  rwMem.rotation.x = -Math.PI / 2;
  rwMem.position.set(1.3, 0, -0.15);
  rightWing.add(rwMem);
  root.add(rightWing);

  enableShadows(root);
  return { root, parts: { torso: body, head, leftWing, rightWing, tail } };
}

function buildDemonBossMesh(auraTex) {
  const root = new THREE.Group();
  const obsidianMat = makeMat({
    color: 0x1a1016,
    emissive: 0x5c1108,
    emissiveIntensity: 0.75,
    roughness: 0.42,
    metalness: 0.65,
  });
  const magmaMat = makeMat({
    color: 0xff5a1f,
    emissive: 0xff3b0d,
    emissiveIntensity: 3.1,
    roughness: 0.3,
  });
  const wingMat = makeMat({
    color: 0x260811,
    emissive: 0x450912,
    emissiveIntensity: 0.6,
    side: THREE.DoubleSide,
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 2.1), obsidianMat);
  torso.position.y = 4.9;
  root.add(torso);

  // Magma chest core
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), magmaMat);
  core.position.set(0, 5.2, 1.05);
  root.add(core);

  // Giant shoulder spikes
  for (const s of [-1, 1]) {
    const sh = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.8, 6), obsidianMat);
    sh.position.set(s * 2.0, 6.7, 0);
    sh.rotation.z = -s * 0.45;
    root.add(sh);
  }

  const head = new THREE.Group();
  head.position.set(0, 7.35, 0.25);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.35, 1.3), obsidianMat);
  head.add(skull);
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.9, 6), obsidianMat);
    horn.position.set(s * 0.72, 1.05, -0.1);
    horn.rotation.z = -s * 0.42;
    head.add(horn);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.1), magmaMat);
    eye.position.set(s * 0.3, 0.16, 0.66);
    head.add(eye);
  }
  root.add(head);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.92, 3.1, 0);
  const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.96, 3.1, 1.0), obsidianMat);
  lLeg.position.y = -1.55;
  leftLeg.add(lLeg);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.92, 3.1, 0);
  const rLeg = new THREE.Mesh(new THREE.BoxGeometry(0.96, 3.1, 1.0), obsidianMat);
  rLeg.position.y = -1.55;
  rightLeg.add(rLeg);
  root.add(rightLeg);

  const leftArm = new THREE.Group();
  leftArm.position.set(-2.1, 6.2, 0);
  const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.8, 0.8), obsidianMat);
  lArm.position.y = -1.3;
  leftArm.add(lArm);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(2.1, 6.2, 0);
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.8, 0.8), obsidianMat);
  rArm.position.y = -1.3;
  rightArm.add(rArm);

  // Massive flaming greatsword
  const sword = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.8, 0.14), magmaMat);
  sword.position.set(0, -2.1, 1.6);
  sword.rotation.x = Math.PI * 0.38;
  rightArm.add(sword);
  root.add(rightArm);

  // Shadow-flame wings
  const leftWing = new THREE.Group();
  leftWing.position.set(-1.1, 6.0, -0.9);
  const lw = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.4), wingMat);
  lw.position.set(-2.1, 0.5, -0.3);
  lw.rotation.y = 0.32;
  leftWing.add(lw);
  root.add(leftWing);

  const rightWing = new THREE.Group();
  rightWing.position.set(1.1, 6.0, -0.9);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.4), wingMat);
  rw.position.set(2.1, 0.5, -0.3);
  rw.rotation.y = -0.32;
  rightWing.add(rw);
  root.add(rightWing);

  // Rotating demonic magic circle at feet
  const auraMat = new THREE.MeshBasicMaterial({
    map: auraTex,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), auraMat);
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.08;
  root.add(aura);

  enableShadows(root);
  return { root, parts: { torso, head, leftLeg, rightLeg, leftArm, rightArm, leftWing, rightWing, aura } };
}

export function createMonsterManager(scene) {
  let nextId = 1;
  let monsters = [];
  let spawnQueue = [];
  let enemyProjectiles = [];
  let iceBarriers = [];
  let fxBursts = [];
  let waveActive = false;
  let currentWave = 0;

  const demonAuraTex = createDemonAuraTexture();

  // Shared status-effect visual geometries/materials
  const iceShellGeo = new THREE.IcosahedronGeometry(1, 0);
  const iceShellMat = new THREE.MeshStandardMaterial({
    color: 0x8ae6ff,
    emissive: 0x2ba8ff,
    emissiveIntensity: 0.75,
    transparent: true,
    opacity: 0.45,
    roughness: 0.15,
    metalness: 0.1,
  });
  const burnPuffGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
  const burnPuffMat = new THREE.MeshBasicMaterial({ color: 0xff7b22 });
  const stunSparkGeo = new THREE.BoxGeometry(0.14, 0.32, 0.14);
  const stunSparkMat = new THREE.MeshBasicMaterial({ color: 0x70f5ff });

  const necroOrbGeo = new THREE.SphereGeometry(0.38, 10, 8);
  const necroOrbMat = new THREE.MeshBasicMaterial({ color: 0xc24dff });

  const burstCubeGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);

  function buildMonsterMesh(type) {
    switch (type) {
      case 'goblin':
        return buildGoblinMesh();
      case 'skeleton':
        return buildSkeletonMesh();
      case 'black_knight':
        return buildBlackKnightMesh();
      case 'necromancer':
        return buildNecromancerMesh();
      case 'siege_ogre':
        return buildSiegeOgreMesh();
      case 'wyvern':
        return buildWyvernMesh();
      case 'demon_boss':
        return buildDemonBossMesh(demonAuraTex);
      default:
        return buildGoblinMesh();
    }
  }

  function spawnMonster(type, x, z, waveScale = 1) {
    const base = MONSTER_STATS[type] || MONSTER_STATS.goblin;
    const { root, parts } = buildMonsterMesh(type);

    const startY = base.flying ? 13.5 + Math.random() * 4.5 : 0;
    root.position.set(x, startY, z);
    scene.add(root);

    // Health bar sprite
    const hpBar = createHealthBarSprite(base.isBoss);
    hpBar.sprite.position.set(0, base.height + 0.65, 0);
    root.add(hpBar.sprite);

    // Status visual meshes attached to monster root (toggled when active)
    const iceShell = new THREE.Mesh(iceShellGeo, iceShellMat);
    iceShell.scale.set(base.radius * 1.15, base.height * 0.56, base.radius * 1.15);
    iceShell.position.y = base.height * 0.5;
    iceShell.visible = false;
    root.add(iceShell);

    const burnVisuals = [];
    for (let i = 0; i < 3; i++) {
      const p = new THREE.Mesh(burnPuffGeo, burnPuffMat);
      p.visible = false;
      root.add(p);
      burnVisuals.push(p);
    }

    const stunVisuals = [];
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(stunSparkGeo, stunSparkMat);
      s.visible = false;
      root.add(s);
      stunVisuals.push(s);
    }

    // Collect original emissives for clean hit-flash
    const meshMaterials = [];
    root.traverse((obj) => {
      if (obj.isMesh && obj !== iceShell && obj.material && obj.material.emissive) {
        if (!meshMaterials.some((entry) => entry.mat === obj.material)) {
          meshMaterials.push({
            mat: obj.material,
            origEmissive: obj.material.emissive.clone(),
            origIntensity: obj.material.emissiveIntensity || 0,
          });
        }
      }
    });

    const maxHp = Math.round(base.hp * waveScale);
    const monster = {
      id: nextId++,
      type,
      name: base.name,
      mesh: root,
      parts,
      position: root.position,
      radius: base.radius,
      height: base.height,
      mass: base.mass,
      hp: maxHp,
      maxHp,
      speed: base.speed,
      damage: Math.round(base.damage * (0.9 + waveScale * 0.1)),
      attackRange: base.flying ? 4.5 : 7.0,
      attackCooldown: base.attackCooldown,
      attackTimer: 0.4,
      score: base.score,
      alive: true,
      flying: base.flying,
      isBoss: base.isBoss,
      targetX: THREE.MathUtils.clamp(x * 0.25, -3.5, 3.5),
      necroStopZ: type === 'necromancer' ? -(48 + Math.random() * 16) : -7.0,
      vy: 0,
      vx: 0,
      vz: 0,
      baseFlyY: startY,
      phase: Math.random() * Math.PI * 2,
      hitFlashTimer: 0,
      deathTimer: 0,
      dying: false,
      burn: null,
      freeze: null,
      stun: null,
      chillTimer: 0,
      hpBar,
      iceShell,
      burnVisuals,
      stunVisuals,
      meshMaterials,
    };

    monsters.push(monster);
    return monster;
  }

  function spawnDeathBurst(pos, colorHex, count = 12, spread = 1.6) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(burstCubeGeo, mat);
      m.position.copy(pos);
      m.position.y += 0.8 + Math.random() * 1.2;
      scene.add(m);
      fxBursts.push({
        mesh: m,
        mat,
        vx: (Math.random() - 0.5) * spread * 6,
        vy: 2.5 + Math.random() * 5.5,
        vz: (Math.random() - 0.5) * spread * 6,
        life: 0.55 + Math.random() * 0.35,
        age: 0,
      });
    }
  }

  function startWave(waveNumber) {
    currentWave = Math.max(1, waveNumber);
    waveActive = true;
    spawnQueue = [];

    const waveScale = 1 + (currentWave - 1) * 0.14;
    const isBossWave = currentWave % 5 === 0;

    if (currentWave === 1) {
      // Immediate vanguard within first 0.5s so player has targets in clear view right away!
      const vanguard = [
        { type: 'goblin', x: -5.5, z: -60, delay: 0.08 },
        { type: 'goblin', x: 5.5, z: -66, delay: 0.18 },
        { type: 'skeleton', x: -2.0, z: -74, delay: 0.32 },
        { type: 'skeleton', x: 3.0, z: -80, delay: 0.45 },
      ];
      for (const v of vanguard) {
        spawnQueue.push({ ...v, scale: waveScale });
      }
      // Follow-up wave 1 reinforcements
      for (let i = 0; i < 6; i++) {
        spawnQueue.push({
          type: i % 3 === 2 ? 'skeleton' : 'goblin',
          x: (Math.random() - 0.5) * 32,
          z: -115 - Math.random() * 35,
          delay: 3.0 + i * 2.2,
          scale: waveScale,
        });
      }
      return;
    }

    const totalCount = Math.min(34, 8 + currentWave * 3);
    for (let i = 0; i < totalCount; i++) {
      const r = Math.random();
      let type = 'goblin';
      if (currentWave >= 2 && r > 0.55) type = 'skeleton';
      if (currentWave >= 2 && r > 0.78) type = 'black_knight';
      if (currentWave >= 3 && r > 0.85) type = 'necromancer';
      if (currentWave >= 3 && r > 0.91) type = 'wyvern';
      if (currentWave >= 4 && r > 0.94) type = 'siege_ogre';

      // Initial quick scouts in first 0.5s
      const isScout = i < 3;
      spawnQueue.push({
        type,
        x: isScout ? (i - 1) * 7 : (Math.random() - 0.5) * 42,
        z: isScout ? -72 - i * 8 : -118 - Math.random() * 45,
        delay: isScout ? 0.12 * (i + 1) : 1.5 + i * Math.max(0.75, 1.9 - currentWave * 0.08),
        scale: waveScale,
      });
    }

    if (isBossWave) {
      spawnQueue.push({
        type: 'demon_boss',
        x: 0,
        z: -140,
        delay: 2.2,
        scale: waveScale,
      });
    }
  }

  function getAliveMonsters() {
    return monsters.filter((m) => m.alive);
  }

  function getActiveBoss() {
    for (const m of monsters) {
      if (m.alive && m.isBoss) return m;
    }
    return null;
  }

  function isWaveCleared() {
    if (!waveActive) return false;
    if (spawnQueue.length > 0) return false;
    for (const m of monsters) {
      if (m.alive) return false;
    }
    return true;
  }

  function getRemainingCount() {
    let aliveCount = 0;
    for (const m of monsters) {
      if (m.alive) aliveCount++;
    }
    return aliveCount + spawnQueue.length;
  }

  function applyStatusFromOpts(monster, opts) {
    if (!opts) return;

    if (opts.burn) {
      const dur = typeof opts.burn === 'number' ? opts.burn : opts.burn.timer ?? opts.burn.duration ?? 3.5;
      const dps = (typeof opts.burn === 'object' && opts.burn.dps) ? opts.burn.dps : 18;
      monster.burn = { timer: Math.max(monster.burn ? monster.burn.timer : 0, dur), dps };
    }

    if (opts.freeze) {
      const dur = typeof opts.freeze === 'number' ? opts.freeze : opts.freeze.timer ?? opts.freeze.duration ?? 2.8;
      monster.freeze = { timer: Math.max(monster.freeze ? monster.freeze.timer : 0, dur) };
    }

    if (opts.stun) {
      const dur = typeof opts.stun === 'number' ? opts.stun : opts.stun.timer ?? opts.stun.duration ?? 1.6;
      monster.stun = { timer: Math.max(monster.stun ? monster.stun.timer : 0, dur) };
    }

    if (opts.knockback && opts.knockback > 0) {
      const kbScale = opts.knockback / monster.mass;
      let dx = 0;
      let dz = -1;
      if (opts.origin) {
        dx = monster.position.x - opts.origin.x;
        dz = monster.position.z - opts.origin.z;
        const len = Math.hypot(dx, dz) || 1;
        dx /= len;
        dz /= len;
      }
      monster.vx += dx * kbScale;
      monster.vz += dz * kbScale;
      monster.vy = Math.max(monster.vy, Math.min(8, kbScale * 0.45));
    }

    if (opts.lift && opts.lift > 0) {
      monster.vy = Math.max(monster.vy, opts.lift / Math.sqrt(monster.mass));
    }
  }

  function damageMonster(monster, amount, opts = {}) {
    if (!monster || !monster.alive) {
      return { killed: false, damageDone: 0, isBoss: false, scoreGained: 0 };
    }

    const dmg = Math.max(0, amount);
    const actualDamage = Math.min(monster.hp, dmg);
    monster.hp -= dmg;
    monster.hitFlashTimer = 0.14;

    applyStatusFromOpts(monster, opts);

    if (monster.hp <= 0) {
      monster.hp = 0;
      monster.alive = false;
      monster.dying = true;
      monster.deathTimer = 0.55;
      monster.hpBar.sprite.visible = false;

      const burstColor =
        monster.type === 'skeleton'
          ? 0xe2dac8
          : monster.type === 'necromancer'
          ? 0xa93dff
          : monster.isBoss
          ? 0xff4518
          : 0xff7b28;
      spawnDeathBurst(monster.position, burstColor, monster.isBoss ? 26 : 12, monster.isBoss ? 2.8 : 1.5);

      return {
        killed: true,
        damageDone: actualDamage,
        isBoss: monster.isBoss,
        scoreGained: monster.score,
      };
    }

    monster.hpBar.sprite.visible = true;
    monster.hpBar.redraw(monster.hp / monster.maxHp);

    return {
      killed: false,
      damageDone: actualDamage,
      isBoss: monster.isBoss,
      scoreGained: 0,
    };
  }

  function damageInRadius(centerVec3, radius, amount, opts = {}) {
    let hits = 0;
    let kills = 0;
    let scoreGained = 0;

    const mergedOpts = { origin: centerVec3, ...opts };
    for (const m of monsters) {
      if (!m.alive) continue;
      const cy = m.position.y + m.height * 0.45;
      const dx = m.position.x - centerVec3.x;
      const dy = cy - centerVec3.y;
      const dz = m.position.z - centerVec3.z;
      const effectiveR = radius + m.radius;
      if (dx * dx + dy * dy + dz * dz <= effectiveR * effectiveR) {
        const res = damageMonster(m, amount, mergedOpts);
        hits++;
        if (res.killed) {
          kills++;
          scoreGained += res.scoreGained;
        }
      }
    }
    return { hits, kills, scoreGained };
  }

  function damageAlongSegment(aVec3, bVec3, hitRadius, amount, opts = {}) {
    let hits = 0;
    let kills = 0;
    let scoreGained = 0;

    const abX = bVec3.x - aVec3.x;
    const abY = bVec3.y - aVec3.y;
    const abZ = bVec3.z - aVec3.z;
    const abLenSq = abX * abX + abY * abY + abZ * abZ || 1e-6;

    const mergedOpts = { origin: aVec3, ...opts };

    for (const m of monsters) {
      if (!m.alive) continue;
      const cx = m.position.x;
      const cy = m.position.y + m.height * 0.45;
      const cz = m.position.z;

      const apX = cx - aVec3.x;
      const apY = cy - aVec3.y;
      const apZ = cz - aVec3.z;
      const t = THREE.MathUtils.clamp((apX * abX + apY * abY + apZ * abZ) / abLenSq, 0, 1);

      const closestX = aVec3.x + abX * t;
      const closestY = aVec3.y + abY * t;
      const closestZ = aVec3.z + abZ * t;

      const dx = cx - closestX;
      const dy = cy - closestY;
      const dz = cz - closestZ;
      const r = hitRadius + m.radius;
      if (dx * dx + dy * dy + dz * dz <= r * r) {
        const res = damageMonster(m, amount, mergedOpts);
        hits++;
        if (res.killed) {
          kills++;
          scoreGained += res.scoreGained;
        }
      }
    }

    return { hits, kills, scoreGained };
  }

  function pullMonstersInRadius(centerVec3, radius, strength, dt) {
    const safeDt = Math.min(dt || 0.016, 0.05);
    for (const m of monsters) {
      if (!m.alive) continue;
      const cy = m.position.y + m.height * 0.45;
      const dx = centerVec3.x - m.position.x;
      const dy = centerVec3.y - cy;
      const dz = centerVec3.z - m.position.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist <= radius + m.radius && dist > 0.25) {
        const pullFactor = (1 - dist / (radius + m.radius + 1)) * (strength / m.mass) * safeDt;
        m.position.x += (dx / dist) * pullFactor;
        m.position.z += (dz / dist) * pullFactor;
        // Lift lightly toward vortex center
        m.vy += Math.min(18, (dy / dist) * pullFactor * 5.5 + 3.5 * safeDt);
      }
    }
  }

  function destroyEnemyProjectilesInRadius(centerVec3, radius) {
    let destroyed = 0;
    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
      const p = enemyProjectiles[i];
      const r = radius + p.radius;
      if (p.position.distanceToSquared(centerVec3) <= r * r) {
        spawnDeathBurst(p.position, 0xc24dff, 6, 0.9);
        scene.remove(p.mesh);
        enemyProjectiles.splice(i, 1);
        destroyed++;
      }
    }
    return destroyed;
  }

  function addIceBarrier(centerVec3, radius, durationSec) {
    iceBarriers.push({
      center: centerVec3.clone(),
      radius: Math.max(1.0, radius),
      timer: Math.max(0.5, durationSec),
    });
  }

  function spawnNecromancerProjectile(caster, gatePosition) {
    const mesh = new THREE.Mesh(necroOrbGeo, necroOrbMat);
    const start = new THREE.Vector3(
      caster.position.x,
      caster.position.y + 2.1,
      caster.position.z + 0.6
    );
    mesh.position.copy(start);
    scene.add(mesh);

    // Target gate/wall region slightly elevated so players can spot and shoot it out of the air
    const target = new THREE.Vector3(
      gatePosition.x + (Math.random() - 0.5) * 4.5,
      gatePosition.y + 3.5 + Math.random() * 5.5,
      gatePosition.z
    );
    const travelTime = 2.6;
    const vel = target.clone().sub(start).divideScalar(travelTime);

    enemyProjectiles.push({
      mesh,
      position: mesh.position,
      velocity: vel,
      radius: 0.75,
      damage: caster.damage,
      age: 0,
      maxAge: travelTime + 0.3,
    });
  }

  function animateMonsterLimbs(m, elapsed, isMoving, isAttacking) {
    const p = m.parts;
    const strideFreq = m.type === 'goblin' ? 11.5 : m.isBoss ? 4.2 : 7.0;
    const swing = isMoving ? Math.sin(elapsed * strideFreq + m.phase) * 0.58 : 0;

    if (p.leftLeg) p.leftLeg.rotation.x = swing;
    if (p.rightLeg) p.rightLeg.rotation.x = -swing;

    if (p.leftArm) {
      p.leftArm.rotation.x = -swing * 0.75;
    }
    if (p.rightArm) {
      if (isAttacking) {
        p.rightArm.rotation.x = -1.25 + Math.sin(elapsed * 16 + m.phase) * 0.75;
      } else if (m.type === 'necromancer') {
        p.rightArm.rotation.x = -0.35 + Math.sin(elapsed * 3.0 + m.phase) * 0.15;
      } else {
        p.rightArm.rotation.x = swing * 0.75;
      }
    }

    if (m.flying) {
      const flap = Math.sin(elapsed * 8.5 + m.phase) * 0.65;
      if (p.leftWing) p.leftWing.rotation.z = flap;
      if (p.rightWing) p.rightWing.rotation.z = -flap;
    } else if (m.isBoss) {
      const wingSway = Math.sin(elapsed * 2.5) * 0.18;
      if (p.leftWing) p.leftWing.rotation.y = wingSway;
      if (p.rightWing) p.rightWing.rotation.y = -wingSway;
      if (p.aura) p.aura.rotation.z = elapsed * 0.9;
    }

    if (p.torchFlame) {
      const s = 0.85 + Math.sin(elapsed * 19 + m.phase) * 0.25;
      p.torchFlame.scale.set(s, s * 1.15, s);
    }
    if (p.staffOrb) {
      p.staffOrb.rotation.y = elapsed * 3.0;
    }
  }

  function cleanupMonster(m, idx) {
    scene.remove(m.mesh);
    if (m.hpBar && m.hpBar.texture) m.hpBar.texture.dispose();
    if (m.hpBar && m.hpBar.material) m.hpBar.material.dispose();
    monsters.splice(idx, 1);
  }

  function update(dt, elapsed, gatePosition, onGateAttack) {
    const safeDt = Math.min(dt || 0.016, 0.05);

    // 1. Drain spawn queue
    for (let i = spawnQueue.length - 1; i >= 0; i--) {
      spawnQueue[i].delay -= safeDt;
      if (spawnQueue[i].delay <= 0) {
        const item = spawnQueue[i];
        spawnQueue.splice(i, 1);
        spawnMonster(item.type, item.x, item.z, item.scale);
      }
    }

    // 2. Update ice barriers
    for (let i = iceBarriers.length - 1; i >= 0; i--) {
      iceBarriers[i].timer -= safeDt;
      if (iceBarriers[i].timer <= 0) {
        iceBarriers.splice(i, 1);
      }
    }

    // 3. Update monsters
    for (let i = monsters.length - 1; i >= 0; i--) {
      const m = monsters[i];

      // Death animation
      if (m.dying) {
        m.deathTimer -= safeDt;
        const t = Math.max(0, m.deathTimer / 0.55);
        m.mesh.scale.setScalar(0.35 + t * 0.65);
        m.mesh.rotation.x += safeDt * 2.4;
        if (m.deathTimer <= 0) {
          cleanupMonster(m, i);
        }
        continue;
      }

      // Hit flash decay
      if (m.hitFlashTimer > 0) {
        m.hitFlashTimer = Math.max(0, m.hitFlashTimer - safeDt);
        const flashFactor = m.hitFlashTimer / 0.14;
        for (const entry of m.meshMaterials) {
          entry.mat.emissive.setRGB(1.0, 0.72, 0.45).lerp(entry.origEmissive, 1 - flashFactor);
          entry.mat.emissiveIntensity = entry.origIntensity + flashFactor * 2.1;
        }
      } else {
        for (const entry of m.meshMaterials) {
          entry.mat.emissive.copy(entry.origEmissive);
          entry.mat.emissiveIntensity = entry.origIntensity;
        }
      }

      // Status ticks: Burn
      if (m.burn) {
        m.burn.timer -= safeDt;
        const burnDmg = m.burn.dps * safeDt;
        m.hp -= burnDmg;
        for (let b = 0; b < m.burnVisuals.length; b++) {
          const bv = m.burnVisuals[b];
          bv.visible = true;
          const ang = elapsed * 5 + b * 2.1;
          bv.position.set(
            Math.cos(ang) * m.radius * 0.7,
            ((elapsed * 2 + b * 0.35) % 1) * m.height,
            Math.sin(ang) * m.radius * 0.7
          );
        }
        if (m.hp <= 0) {
          damageMonster(m, 9999);
          continue;
        }
        m.hpBar.sprite.visible = true;
        m.hpBar.redraw(m.hp / m.maxHp);
        if (m.burn.timer <= 0) {
          m.burn = null;
          for (const bv of m.burnVisuals) bv.visible = false;
        }
      }

      // Status ticks: Freeze
      let isFrozen = false;
      if (m.freeze) {
        m.freeze.timer -= safeDt;
        isFrozen = true;
        m.iceShell.visible = true;
        if (m.freeze.timer <= 0) {
          m.freeze = null;
          m.iceShell.visible = false;
          isFrozen = false;
        }
      }

      // Status ticks: Stun
      let isStunned = false;
      if (m.stun) {
        m.stun.timer -= safeDt;
        isStunned = true;
        for (let s = 0; s < m.stunVisuals.length; s++) {
          const sv = m.stunVisuals[s];
          sv.visible = true;
          sv.position.set(
            (Math.random() - 0.5) * m.radius * 1.6,
            0.3 + Math.random() * m.height,
            (Math.random() - 0.5) * m.radius * 1.6
          );
        }
        if (m.stun.timer <= 0) {
          m.stun = null;
          for (const sv of m.stunVisuals) sv.visible = false;
          isStunned = false;
        }
      }

      if (m.chillTimer > 0) {
        m.chillTimer = Math.max(0, m.chillTimer - safeDt);
      }

      // Knockback / Lift velocity integration
      if (Math.abs(m.vx) > 0.01 || Math.abs(m.vz) > 0.01) {
        m.position.x += m.vx * safeDt;
        m.position.z += m.vz * safeDt;
        const damp = Math.exp(-5.5 * safeDt);
        m.vx *= damp;
        m.vz *= damp;
      }

      const groundY = !m.flying && m.position.z < -18 && m.position.z > -38 && Math.abs(m.position.x) < 6.0
        ? 0.65
        : 0;
      const targetRestY = m.flying ? m.baseFlyY : groundY;

      if (m.position.y > targetRestY + 0.02 || Math.abs(m.vy) > 0.05) {
        m.position.y += m.vy * safeDt;
        if (!m.flying) {
          m.vy -= 22.0 * safeDt;
        } else {
          m.vy += (targetRestY - m.position.y) * 5.0 * safeDt;
          m.vy *= Math.exp(-4 * safeDt);
        }
        if (m.position.y <= targetRestY && !m.flying) {
          m.position.y = targetRestY;
          m.vy = 0;
        }
      } else if (m.flying) {
        m.position.y = m.baseFlyY + Math.sin(elapsed * 2.2 + m.phase) * 0.8;
      }

      // Clamp battlefield lateral bounds
      m.position.x = THREE.MathUtils.clamp(m.position.x, -64, 64);

      // Movement & AI
      let isMoving = false;
      let isAttacking = false;

      if (!isFrozen && !isStunned) {
        const chillMult = m.chillTimer > 0 ? 0.48 : 1.0;
        const effSpeed = m.speed * chillMult;

        if (m.type === 'necromancer') {
          if (m.position.z < m.necroStopZ) {
            isMoving = true;
            m.position.z += effSpeed * safeDt;
          } else {
            isAttacking = true;
            m.attackTimer -= safeDt;
            if (m.attackTimer <= 0) {
              m.attackTimer = m.attackCooldown;
              spawnNecromancerProjectile(m, gatePosition);
            }
          }
        } else if (m.flying) {
          // Wyvern flies over moat straight to battlements (z = -4.5, y = 12.5)
          if (m.position.z < -4.5) {
            isMoving = true;
            m.position.z += effSpeed * safeDt;
            const dx = m.targetX - m.position.x;
            m.position.x += Math.sign(dx) * Math.min(Math.abs(dx), effSpeed * 0.35 * safeDt);
            m.baseFlyY = THREE.MathUtils.lerp(m.baseFlyY, 12.5, safeDt * 0.5);
          } else {
            isAttacking = true;
            m.attackTimer -= safeDt;
            if (m.attackTimer <= 0) {
              m.attackTimer = m.attackCooldown;
              if (onGateAttack) onGateAttack(m.damage, m.position);
            }
          }
        } else {
          // Ground melee units: steer across stone bridge at z = -19..-37
          const stopZ = -7.0;
          if (m.position.z < stopZ) {
            isMoving = true;
            let desiredX = m.targetX;
            if (m.position.z < -16 && m.position.z > -48) {
              // Funnel smoothly through bridge lane x in [-4.5, 4.5]
              desiredX = THREE.MathUtils.clamp(m.position.x, -4.4, 4.4);
            }
            const dx = desiredX - m.position.x;
            const stepZ = effSpeed * safeDt;
            const stepX = Math.sign(dx) * Math.min(Math.abs(dx), effSpeed * 0.72 * safeDt);

            m.position.z += stepZ;
            m.position.x += stepX;

            // Ice barrier collision for ground monsters
            for (const ib of iceBarriers) {
              const bx = m.position.x - ib.center.x;
              const bz = m.position.z - ib.center.z;
              const minD = ib.radius + m.radius;
              const dSq = bx * bx + bz * bz;
              if (dSq < minD * minD) {
                const d = Math.sqrt(dSq) || 0.01;
                // Push back & steer sideways around barrier
                m.position.x = ib.center.x + (bx / d) * minD;
                m.position.z = ib.center.z + (bz / d) * minD;
                m.position.x += (bx >= 0 ? 1 : -1) * effSpeed * 0.6 * safeDt;
                m.chillTimer = 0.8;
              }
            }

            // Face direction of movement (+Z toward gate)
            const targetRotY = Math.atan2(stepX, stepZ);
            m.mesh.rotation.y += (targetRotY - m.mesh.rotation.y) * Math.min(1, safeDt * 8);
          } else {
            isAttacking = true;
            m.mesh.rotation.y = 0;
            m.attackTimer -= safeDt;
            if (m.attackTimer <= 0) {
              m.attackTimer = m.attackCooldown;
              if (onGateAttack) onGateAttack(m.damage, m.position);
            }
          }
        }

        animateMonsterLimbs(m, elapsed, isMoving, isAttacking);
      }
    }

    // 4. Update Necromancer projectiles
    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
      const p = enemyProjectiles[i];
      p.age += safeDt;
      p.position.addScaledVector(p.velocity, safeDt);
      p.mesh.rotation.y += safeDt * 6;
      if (p.age >= p.maxAge || p.position.z >= gatePosition.z) {
        spawnDeathBurst(p.position, 0xc24dff, 7, 1.0);
        if (onGateAttack) onGateAttack(p.damage, p.position);
        scene.remove(p.mesh);
        enemyProjectiles.splice(i, 1);
      }
    }

    // 5. Update death/shatter particle bursts
    for (let i = fxBursts.length - 1; i >= 0; i--) {
      const fb = fxBursts[i];
      fb.age += safeDt;
      fb.mesh.position.x += fb.vx * safeDt;
      fb.mesh.position.y += fb.vy * safeDt;
      fb.mesh.position.z += fb.vz * safeDt;
      fb.vy -= 14 * safeDt;
      const s = Math.max(0.01, 1 - fb.age / fb.life);
      fb.mesh.scale.setScalar(s);
      if (fb.age >= fb.life) {
        scene.remove(fb.mesh);
        fxBursts.splice(i, 1);
      }
    }
  }

  function reset() {
    for (const m of monsters) {
      scene.remove(m.mesh);
      if (m.hpBar && m.hpBar.texture) m.hpBar.texture.dispose();
      if (m.hpBar && m.hpBar.material) m.hpBar.material.dispose();
    }
    monsters = [];
    spawnQueue = [];

    for (const p of enemyProjectiles) {
      scene.remove(p.mesh);
    }
    enemyProjectiles = [];

    for (const fb of fxBursts) {
      scene.remove(fb.mesh);
    }
    fxBursts = [];

    iceBarriers = [];
    waveActive = false;
    currentWave = 0;
  }

  return {
    getAliveMonsters,
    getActiveBoss,
    startWave,
    isWaveCleared,
    getRemainingCount,
    damageMonster,
    damageInRadius,
    damageAlongSegment,
    pullMonstersInRadius,
    destroyEnemyProjectilesInRadius,
    addIceBarrier,
    update,
    reset,
  };
}
