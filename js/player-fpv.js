import * as THREE from 'three';

const DEFAULT_YAW = 0;
const DEFAULT_PITCH = -0.22;
const YAW_MIN = -1.85;
const YAW_MAX = 1.85;
const PITCH_MIN = -1.02;
const PITCH_MAX = 0.62;

function createGrimoirePageTexture(isRightPage) {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Aged parchment gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#d8c59e');
  grad.addColorStop(0.5, '#cbb386');
  grad.addColorStop(1, '#b59969');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle border filigree
  ctx.strokeStyle = 'rgba(92, 58, 28, 0.55)';
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  if (!isRightPage) {
    // Left page: medieval arcane script lines
    ctx.strokeStyle = 'rgba(54, 34, 20, 0.72)';
    ctx.lineWidth = 2;
    for (let y = 42; y < 275; y += 20) {
      let x = 28;
      while (x < w - 34) {
        const seg = 10 + ((x * 7 + y * 13) % 24);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(Math.min(w - 30, x + seg), y + (((x + y) % 3) - 1) * 2);
        ctx.stroke();
        x += seg + 7;
      }
    }
  } else {
    // Right page: glowing arcane sigil diagram
    ctx.save();
    ctx.translate(w * 0.5, h * 0.46);
    ctx.strokeStyle = '#3d2514';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.stroke();

    // Hexagram / rune star
    for (let t = 0; t < 2; t++) {
      ctx.beginPath();
      for (let i = 0; i <= 3; i++) {
        const a = (i * Math.PI * 2) / 3 + t * (Math.PI / 3) - Math.PI / 2;
        const px = Math.cos(a) * 50;
        const py = Math.sin(a) * 50;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGrimoireEmissiveTexture() {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.46);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 66, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 48, Math.sin(a) * 48);
  }
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStaffRuneRingTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 86, 0, Math.PI * 2);
  ctx.stroke();

  // Rune ticks around ring
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(90, -5);
    ctx.lineTo(104, 0);
    ctx.lineTo(90, 5);
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFirstPersonMage(camera, domElement) {
  camera.position.set(0, 13.3, -0.7);
  camera.rotation.order = 'YXZ';

  let yaw = DEFAULT_YAW;
  let pitch = DEFAULT_PITCH;
  let targetYaw = DEFAULT_YAW;
  let targetPitch = DEFAULT_PITCH;

  let trauma = 0;
  let recoilAmount = 0;
  let recoilVelocity = 0;
  let holdProgress = 0;
  let isChanneling = false;

  const keyState = Object.create(null);
  let edgeNdcX = 0;
  let edgeNdcY = 0;
  let edgePanEnabled = false;

  const baseIdleColor = new THREE.Color(0x66dcff);
  const currentSpellColor = baseIdleColor.clone();
  const targetSpellColor = baseIdleColor.clone();

  // === VIEWMODEL ROOT ATTACHED TO CAMERA ===
  const viewmodelRoot = new THREE.Group();
  camera.add(viewmodelRoot);

  // Subtle local light from mage's staff/grimoire illuminating viewmodel
  const vmLight = new THREE.PointLight(0x7be0ff, 0.85, 2.5);
  vmLight.position.set(0.05, -0.1, -0.45);
  viewmodelRoot.add(vmLight);

  // --- LEFT HAND: OPEN MEDIEVAL GRIMOIRE ---
  const grimoireBasePos = new THREE.Vector3(-0.42, -0.36, -0.68);
  const grimoireGroup = new THREE.Group();
  grimoireGroup.position.copy(grimoireBasePos);
  grimoireGroup.rotation.set(-0.36, 0.42, -0.14);
  viewmodelRoot.add(grimoireGroup);

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x3b1812,
    roughness: 0.72,
    metalness: 0.12,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd4a442,
    roughness: 0.34,
    metalness: 0.82,
  });

  // Spine
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.30, 0.03), leatherMat);
  grimoireGroup.add(spine);

  // Left & Right covers + open angled pages
  const leftCoverPivot = new THREE.Group();
  leftCoverPivot.rotation.y = -0.38;
  const leftCover = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.29, 0.018), leatherMat);
  leftCover.position.set(-0.11, 0, -0.008);
  leftCoverPivot.add(leftCover);
  const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.018, 0.022), goldTrimMat);
  leftTrim.position.set(-0.11, 0.14, -0.008);
  leftCoverPivot.add(leftTrim);

  const leftPageMat = new THREE.MeshStandardMaterial({
    map: createGrimoirePageTexture(false),
    roughness: 0.88,
    emissive: baseIdleColor.clone(),
    emissiveIntensity: 0.08,
  });
  const leftPage = new THREE.Mesh(new THREE.PlaneGeometry(0.195, 0.265), leftPageMat);
  leftPage.position.set(-0.105, 0, 0.006);
  leftCoverPivot.add(leftPage);
  grimoireGroup.add(leftCoverPivot);

  const rightCoverPivot = new THREE.Group();
  rightCoverPivot.rotation.y = 0.38;
  const rightCover = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.29, 0.018), leatherMat);
  rightCover.position.set(0.11, 0, -0.008);
  rightCoverPivot.add(rightCover);
  const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.018, 0.022), goldTrimMat);
  rightTrim.position.set(0.11, 0.14, -0.008);
  rightCoverPivot.add(rightTrim);

  const rightPageEmissiveTex = createGrimoireEmissiveTexture();
  const rightPageMat = new THREE.MeshStandardMaterial({
    map: createGrimoirePageTexture(true),
    emissiveMap: rightPageEmissiveTex,
    emissive: baseIdleColor.clone(),
    emissiveIntensity: 0.9,
    roughness: 0.85,
  });
  const rightPage = new THREE.Mesh(new THREE.PlaneGeometry(0.195, 0.265), rightPageMat);
  rightPage.position.set(0.105, 0, 0.006);
  rightCoverPivot.add(rightPage);
  grimoireGroup.add(rightCoverPivot);

  // --- RIGHT HAND: CARVED MEDIEVAL STAFF ---
  const staffBasePos = new THREE.Vector3(0.44, -0.36, -0.70);
  const staffGroup = new THREE.Group();
  staffGroup.position.copy(staffBasePos);
  staffGroup.rotation.set(-0.42, -0.18, 0.16);
  viewmodelRoot.add(staffGroup);

  const ebonyMat = new THREE.MeshStandardMaterial({
    color: 0x261812,
    roughness: 0.65,
    metalness: 0.12,
  });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.82, 10), ebonyMat);
  shaft.position.y = -0.14;
  staffGroup.add(shaft);

  // Gold collars
  for (const cy of [-0.08, 0.14, 0.24]) {
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.028, 12),
      goldTrimMat
    );
    collar.position.y = cy;
    staffGroup.add(collar);
  }

  // Ornate prong cradle at staff head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.31, 0);
  staffGroup.add(headPivot);

  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.13, 6), goldTrimMat);
    prong.position.set(Math.cos(angle) * 0.036, 0.01, Math.sin(angle) * 0.036);
    prong.rotation.z = -Math.cos(angle) * 0.25;
    prong.rotation.x = Math.sin(angle) * 0.25;
    headPivot.add(prong);
  }

  // Floating Crystal Core + staffTip anchor
  const crystalMat = new THREE.MeshStandardMaterial({
    color: baseIdleColor.clone(),
    emissive: baseIdleColor.clone(),
    emissiveIntensity: 2.2,
    roughness: 0.15,
    metalness: 0.25,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), crystalMat);
  crystal.position.set(0, 0.075, 0);
  headPivot.add(crystal);

  const staffTip = new THREE.Object3D();
  staffTip.position.set(0, 0.075, 0);
  headPivot.add(staffTip);

  // Two counter-rotating magic rune rings around the crystal
  const runeRingTex = createStaffRuneRingTexture();
  const runeRingMat = new THREE.MeshBasicMaterial({
    map: runeRingTex,
    color: baseIdleColor.clone(),
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const runeRingA = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.20), runeRingMat);
  runeRingA.position.copy(crystal.position);
  headPivot.add(runeRingA);

  const runeRingB = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), runeRingMat);
  runeRingB.position.copy(crystal.position);
  runeRingB.rotation.x = Math.PI * 0.35;
  headPivot.add(runeRingB);

  // Reusable scratch objects for raycastBattlefield
  const raycaster = new THREE.Raycaster();
  const ndcVec = new THREE.Vector2();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const scratchVec = new THREE.Vector3();
  const scratchMonsterCenter = new THREE.Vector3();

  function clampAngles() {
    targetYaw = THREE.MathUtils.clamp(targetYaw, YAW_MIN, YAW_MAX);
    targetPitch = THREE.MathUtils.clamp(targetPitch, PITCH_MIN, PITCH_MAX);
  }

  function rotateLook(dYaw, dPitch) {
    targetYaw += dYaw;
    targetPitch += dPitch;
    clampAngles();
  }

  function setKeyState(code, isDown) {
    keyState[code] = !!isDown;
  }

  function setEdgePan(ndcX, ndcY, enabled) {
    edgeNdcX = ndcX;
    edgeNdcY = ndcY;
    edgePanEnabled = !!enabled;
  }

  function addCameraShake(amount) {
    trauma = Math.min(1.5, trauma + Math.max(0, amount));
  }

  function setArmedSpellVisual(spellMetaOrNull) {
    if (spellMetaOrNull) {
      const col = spellMetaOrNull.colorHex ?? spellMetaOrNull.color ?? 0x66dcff;
      targetSpellColor.set(col);
    } else {
      targetSpellColor.copy(baseIdleColor);
    }
  }

  function setHoldProgress(progress, channeling = false) {
    holdProgress = THREE.MathUtils.clamp(progress || 0, 0, 1);
    isChanneling = !!channeling;
  }

  function triggerCastRecoil(intensity = 1) {
    const power = THREE.MathUtils.clamp(intensity, 0.2, 2.2);
    recoilVelocity += 1.45 * power;
    recoilAmount = Math.min(1.4, recoilAmount + 0.12 * power);
    targetPitch = THREE.MathUtils.clamp(targetPitch + 0.014 * power, PITCH_MIN, PITCH_MAX);
    addCameraShake(0.18 * power);
  }

  function getStaffTipWorldPos(outVec3) {
    const target = outVec3 || new THREE.Vector3();
    camera.updateMatrixWorld(true);
    staffTip.getWorldPosition(target);
    return target;
  }

  function getLookAngles() {
    return { yaw, pitch };
  }

  function clampBattlefieldPoint(pt) {
    pt.x = THREE.MathUtils.clamp(pt.x, -78, 78);
    pt.z = THREE.MathUtils.clamp(pt.z, -175, -4);
    pt.y = THREE.MathUtils.clamp(pt.y, 0, 42);
    return pt;
  }

  function raycastBattlefield(ndcX, ndcY, raycastMeshes, monsters) {
    camera.updateMatrixWorld(true);
    ndcVec.set(ndcX, ndcY);
    raycaster.setFromCamera(ndcVec, camera);
    const ray = raycaster.ray;

    // 1. Check alive monsters first with generous bounding sphere
    let bestMonster = null;
    let bestMonsterDist = Infinity;
    const bestMonsterPoint = new THREE.Vector3();

    if (Array.isArray(monsters)) {
      for (const m of monsters) {
        if (!m || !m.alive || !m.position) continue;
        const mHeight = m.height || 2.0;
        scratchMonsterCenter.set(
          m.position.x,
          m.position.y + mHeight * 0.45,
          m.position.z
        );

        let hitRadius = Math.max((m.radius || 0.9) * 1.4, 1.55);
        if (m.type === 'wyvern' || m.flying) {
          hitRadius = Math.max((m.radius || 1.8) * 1.9, 3.4);
        } else if (m.isBoss || m.type === 'demon_boss') {
          hitRadius = Math.max((m.radius || 2.6) * 1.45, 4.4);
        }

        // Closest point on ray to monster center
        const t = scratchVec.copy(scratchMonsterCenter).sub(ray.origin).dot(ray.direction);
        if (t <= 0.5 || t >= bestMonsterDist) continue;

        const distSq = ray.distanceSqToPoint(scratchMonsterCenter);
        if (distSq <= hitRadius * hitRadius) {
          bestMonsterDist = t;
          bestMonster = m;
          bestMonsterPoint.copy(ray.origin).addScaledVector(ray.direction, t);
        }
      }
    }

    if (bestMonster) {
      return {
        point: clampBattlefieldPoint(bestMonsterPoint),
        hitMonster: bestMonster,
      };
    }

    // 2. Intersect environment raycastMeshes
    if (Array.isArray(raycastMeshes) && raycastMeshes.length > 0) {
      const hits = raycaster.intersectObjects(raycastMeshes, true);
      for (const hit of hits) {
        if (hit.distance > 1.2) {
          return {
            point: clampBattlefieldPoint(hit.point.clone()),
            hitMonster: null,
          };
        }
      }
    }

    // 3. Fallback: intersect ground plane y = 0, or project 85m along ray if pointing skyward
    const planeHit = new THREE.Vector3();
    const hitGround = ray.intersectPlane(groundPlane, planeHit);
    if (!hitGround || planeHit.z < -175 || planeHit.distanceTo(ray.origin) > 195) {
      planeHit.copy(ray.origin).addScaledVector(ray.direction, 85);
    }

    return {
      point: clampBattlefieldPoint(planeHit),
      hitMonster: null,
    };
  }

  function update(dt, elapsed) {
    const safeDt = Math.min(dt || 0.016, 0.05);

    // Keyboard pan
    const keySpeed = 1.65;
    let keyYaw = 0;
    let keyPitch = 0;
    if (keyState['KeyA'] || keyState['ArrowLeft']) keyYaw += keySpeed * safeDt;
    if (keyState['KeyD'] || keyState['ArrowRight']) keyYaw -= keySpeed * safeDt;
    if (keyState['KeyW'] || keyState['ArrowUp']) keyPitch += keySpeed * 0.78 * safeDt;
    if (keyState['KeyS'] || keyState['ArrowDown']) keyPitch -= keySpeed * 0.78 * safeDt;

    if (keyYaw !== 0 || keyPitch !== 0) {
      rotateLook(keyYaw, keyPitch);
    }

    // Edge pan near 8% screen borders (|ndc| > 0.84)
    if (edgePanEnabled) {
      const edgeThresh = 0.84;
      const edgeSpeed = 1.35;
      if (Math.abs(edgeNdcX) > edgeThresh) {
        const norm = (Math.abs(edgeNdcX) - edgeThresh) / (1 - edgeThresh);
        rotateLook(-Math.sign(edgeNdcX) * norm * edgeSpeed * safeDt, 0);
      }
      if (Math.abs(edgeNdcY) > edgeThresh) {
        const norm = (Math.abs(edgeNdcY) - edgeThresh) / (1 - edgeThresh);
        rotateLook(0, Math.sign(edgeNdcY) * norm * edgeSpeed * 0.72 * safeDt);
      }
    }

    // Smooth look interpolation
    const lookLerp = 1 - Math.exp(-18 * safeDt);
    yaw += (targetYaw - yaw) * lookLerp;
    pitch += (targetPitch - pitch) * lookLerp;

    // Trauma & camera shake
    trauma = Math.max(0, trauma - safeDt * 1.85);
    const shakeSq = trauma * trauma;
    const shakeYaw = Math.sin(elapsed * 43.0) * 0.024 * shakeSq;
    const shakePitch = Math.cos(elapsed * 51.0) * 0.020 * shakeSq;
    const shakeRoll = Math.sin(elapsed * 37.0) * 0.018 * shakeSq;

    camera.rotation.y = yaw + shakeYaw;
    camera.rotation.x = pitch + shakePitch;
    camera.rotation.z = shakeRoll;

    // Viewmodel color & energy transitions
    currentSpellColor.lerp(targetSpellColor, 1 - Math.exp(-10 * safeDt));
    crystalMat.color.copy(currentSpellColor);
    crystalMat.emissive.copy(currentSpellColor);
    runeRingMat.color.copy(currentSpellColor);
    rightPageMat.emissive.copy(currentSpellColor);
    leftPageMat.emissive.copy(currentSpellColor);
    vmLight.color.copy(currentSpellColor);

    const energyBoost = (isChanneling ? 0.55 : 0) + holdProgress * 1.45;
    crystalMat.emissiveIntensity = 2.0 + energyBoost * 1.8;
    rightPageMat.emissiveIntensity = 0.85 + energyBoost * 1.4;
    leftPageMat.emissiveIntensity = 0.08 + energyBoost * 0.35;
    vmLight.intensity = 0.85 + energyBoost * 1.15;

    // Recoil spring recovery
    recoilAmount += recoilVelocity * safeDt;
    recoilVelocity -= recoilAmount * 95 * safeDt;
    recoilVelocity *= Math.exp(-14 * safeDt);
    recoilAmount *= Math.exp(-8 * safeDt);
    if (Math.abs(recoilAmount) < 0.0005 && Math.abs(recoilVelocity) < 0.001) {
      recoilAmount = 0;
      recoilVelocity = 0;
    }

    // Idle breathing + channeling tremor
    const bobY = Math.sin(elapsed * 2.3) * 0.008;
    const bobX = Math.cos(elapsed * 1.15) * 0.006;
    const chJitter = (isChanneling ? 0.004 : 0) + holdProgress * 0.006;
    const jX = Math.sin(elapsed * 57) * chJitter;
    const jY = Math.cos(elapsed * 63) * chJitter;

    // Update staff position & pose
    staffGroup.position.set(
      staffBasePos.x + bobX + jX,
      staffBasePos.y + bobY + jY + holdProgress * 0.04,
      staffBasePos.z - holdProgress * 0.11 + recoilAmount * 0.16
    );
    staffGroup.rotation.set(
      -0.42 - holdProgress * 0.16 + recoilAmount * 0.32,
      -0.18,
      0.16
    );

    // Update grimoire hover & page flutter
    grimoireGroup.position.set(
      grimoireBasePos.x - bobX * 0.8 + jX * 0.7,
      grimoireBasePos.y + Math.sin(elapsed * 2.7 + 1.0) * 0.011 + holdProgress * 0.03,
      grimoireBasePos.z - holdProgress * 0.06 + recoilAmount * 0.08
    );
    const flutter = Math.sin(elapsed * (3.2 + holdProgress * 12)) * (0.03 + holdProgress * 0.06);
    leftCoverPivot.rotation.y = -0.38 - flutter;
    rightCoverPivot.rotation.y = 0.38 + flutter;

    // Crystal & Magic Rings spin
    const spinSpeed = 1.4 + holdProgress * 6.5 + (isChanneling ? 2.5 : 0);
    crystal.rotation.y += spinSpeed * safeDt;
    crystal.rotation.x = Math.sin(elapsed * 2.1) * 0.25;
    runeRingA.rotation.z += spinSpeed * 1.2 * safeDt;
    runeRingB.rotation.z -= spinSpeed * 1.6 * safeDt;
    runeRingB.rotation.y = Math.sin(elapsed * 1.5) * 0.5;
  }

  function reset() {
    yaw = DEFAULT_YAW;
    pitch = DEFAULT_PITCH;
    targetYaw = DEFAULT_YAW;
    targetPitch = DEFAULT_PITCH;
    trauma = 0;
    recoilAmount = 0;
    recoilVelocity = 0;
    holdProgress = 0;
    isChanneling = false;
    edgePanEnabled = false;
    for (const k of Object.keys(keyState)) {
      keyState[k] = false;
    }
    targetSpellColor.copy(baseIdleColor);
    currentSpellColor.copy(baseIdleColor);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }

  return {
    rotateLook,
    setKeyState,
    setEdgePan,
    addCameraShake,
    setArmedSpellVisual,
    setHoldProgress,
    triggerCastRecoil,
    getStaffTipWorldPos,
    getLookAngles,
    raycastBattlefield,
    update,
    reset,
  };
}
