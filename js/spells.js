/**
 * Locked 8-Spell Anime Grimoire & 3D Spell VFX/Combat System for Medieval Rune Warden.
 * Three.js r160 ES module with 100% procedural Canvas2D textures & geometries.
 */

import * as THREE from 'three';

export const SPELL_CATALOG = [
  {
    id: 'beam',
    name: 'Hư Không Quang Pháo',
    animeRef: 'Kamehameha',
    runeChar: '—',
    runeName: 'Nét ngang',
    mode: 'channel',
    color: '#22e6ff',
    colorHex: 0x22e6ff,
    manaCost: 22,
    cooldown: 1.5,
    maxChannelSec: 3.6,
    chant: 'KA-ME-HA-ME-HAAA!',
    shortDesc: 'Tia quang pháo đa lớp quét xuyên đội hình & triệt tiêu đạn phép.',
    svgPath: 'M 10 32 L 54 32',
    svgStart: { x: 10, y: 32 },
  },
  {
    id: 'ice',
    name: 'Băng Thành Tuyệt Đối',
    animeRef: 'Todoroki Glacial Wall',
    runeChar: '|',
    runeName: 'Nét dọc',
    mode: 'charge',
    color: '#7ef3ff',
    colorHex: 0x7ef3ff,
    manaCost: 26,
    cooldown: 4.0,
    maxChargeSec: 1.3,
    chant: 'Băng Sơn Vạn Trượng — PHONG ẤN!',
    shortDesc: 'Dựng tường gai băng pha lê chặn quái & đóng băng diện rộng.',
    svgPath: 'M 32 10 L 32 54',
    svgStart: { x: 32, y: 10 },
  },
  {
    id: 'slash',
    name: 'Không Gian Trảm',
    animeRef: 'Sukuna Dismantle / Getsuga',
    runeChar: '∨',
    runeName: 'Chữ V',
    mode: 'charge',
    color: '#ff2b4a',
    colorHex: 0xff2b4a,
    manaCost: 24,
    cooldown: 2.2,
    maxChargeSec: 1.2,
    chant: 'Giải Phóng — KHÔNG GIAN TRẢM!',
    shortDesc: 'Phóng 1–3 trảm kích bán nguyệt đỏ-đen rạch nát chiến tuyến.',
    svgPath: 'M 14 16 L 32 50 L 50 16',
    svgStart: { x: 14, y: 16 },
  },
  {
    id: 'fire',
    name: 'Viêm Đế Hắc Hoả',
    animeRef: 'Roy Mustang / Amaterasu',
    runeChar: '△',
    runeName: 'Tam giác',
    mode: 'channel',
    color: '#ff5d22',
    colorHex: 0xff5d22,
    manaCost: 26,
    cooldown: 3.0,
    maxChannelSec: 3.6,
    chant: 'Hắc Viêm Luyện Ngục — THIÊU RỤI!',
    shortDesc: 'Bùng nổ liên hoàn cột lửa đỏ-đen cao 14m & thiêu đốt mặt đất.',
    svgPath: 'M 32 12 L 52 50 L 12 50 Z',
    svgStart: { x: 32, y: 12 },
  },
  {
    id: 'lightning',
    name: 'Lôi Long Thiên Phạt',
    animeRef: 'Kirin Thunder Dragon',
    runeChar: '⚡',
    runeName: 'Tia chớp Z',
    mode: 'charge',
    color: '#6ec4ff',
    colorHex: 0x6ec4ff,
    manaCost: 34,
    cooldown: 5.5,
    maxChargeSec: 1.45,
    chant: 'Hỡi Lôi Thú Cửu Thiên — LÂN GIÁNG!',
    shortDesc: 'Triệu hồi Rồng Sét 3D giáng từ mây bão làm choáng toàn vùng.',
    svgPath: 'M 16 14 L 46 14 L 18 50 L 48 50',
    svgStart: { x: 16, y: 14 },
  },
  {
    id: 'void',
    name: 'Hư Thức Tử',
    animeRef: 'Hollow Purple',
    runeChar: '◯',
    runeName: 'Vòng tròn',
    mode: 'charge',
    color: '#b84cff',
    colorHex: 0xb84cff,
    manaCost: 40,
    cooldown: 6.5,
    maxChargeSec: 1.55,
    chant: 'Thuận Chuyển · Nghịch Chuyển — HƯ THỨC: TỬ!',
    shortDesc: 'Hội tụ Đỏ & Xanh thành Hố Đen hút nghiền quái rồi nổ co lại.',
    svgPath: 'M 32 12 A 20 20 0 1 1 31.99 12 Z',
    svgStart: { x: 32, y: 12 },
  },
  {
    id: 'gate',
    name: 'Vương Chi Bảo Khố',
    animeRef: 'Gate of Babylon',
    runeChar: '⊓',
    runeName: 'Cổng vòm Π',
    mode: 'channel',
    color: '#ffd24d',
    colorHex: 0xffd24d,
    manaCost: 28,
    cooldown: 4.0,
    maxChannelSec: 3.8,
    chant: 'Mở Ra — VƯƠNG CHI BẢO KHỐ!',
    shortDesc: 'Mở hàng loạt cổng vàng trên không trút mưa thần binh hủy diệt.',
    svgPath: 'M 14 50 L 14 16 L 50 16 L 50 50',
    svgStart: { x: 14, y: 50 },
  },
  {
    id: 'explosion',
    name: 'Bạo Liệt Ma Pháp — EXPLOSION!',
    animeRef: 'Megumin',
    runeChar: '☆',
    runeName: 'Ngôi sao 5 cánh',
    mode: 'charge',
    color: '#ff9022',
    colorHex: 0xff9022,
    manaCost: 58,
    cooldown: 11.0,
    maxChargeSec: 1.8,
    chant: 'Hắc Ám Thuần Khiết Hơn Bóng Đêm — EXPLOSION!!',
    shortDesc: '5 vòng ma pháp đồng tâm giáng đại bạo liệt san phẳng chiến trường.',
    svgPath: 'M 32 10 L 45 52 L 10 26 L 54 26 L 19 52 Z',
    svgStart: { x: 32, y: 10 },
  },
  {
    id: 'doom',
    name: 'Án Tử Diệt Thế — DOOM',
    animeRef: 'Malevolent Shrine / Black Flash',
    runeChar: '◇',
    runeName: 'Hình thoi',
    mode: 'charge',
    color: '#ff1f5a',
    colorHex: 0xff1f5a,
    manaCost: 48,
    cooldown: 8.5,
    maxChargeSec: 1.5,
    chant: 'Lãnh Địa Khai Mở — ÁN TỬ DIỆT THẾ!',
    shortDesc: 'Triệu hồi vòm lãnh địa đỏ-đen tung bão nhát chém & hắc thiểm liên hoàn.',
    svgPath: 'M 32 10 L 54 32 L 32 54 L 10 32 Z',
    svgStart: { x: 32, y: 10 },
  },
  {
    id: 'singularity',
    name: 'Thiên Tinh Hố Đen',
    animeRef: 'Chibaku Tensei / Black Hole',
    runeChar: '🌀',
    runeName: 'Xoắn ốc',
    mode: 'charge',
    color: '#9b5cff',
    colorHex: 0x9b5cff,
    manaCost: 52,
    cooldown: 9.5,
    maxChargeSec: 1.6,
    chant: 'Địa Bạo Thiên Tinh — HỐ ĐEN NUỐT CHỬNG!',
    shortDesc: 'Hố đen trọng lực cấp thần hút bổng cả quân đoàn lên trời rồi nghiền nát.',
    svgPath: 'M 32 32 C 32 24, 42 24, 42 32 C 42 44, 20 44, 20 30 C 20 14, 50 14, 50 32 C 50 50, 14 52, 12 32',
    svgStart: { x: 32, y: 32 },
  },
  {
    id: 'ea',
    name: 'Thiên Địa Quai Ly — EA',
    animeRef: 'Gilgamesh Enuma Elish',
    runeChar: '∞',
    runeName: 'Vô cực',
    mode: 'charge',
    color: '#ff3b30',
    colorHex: 0xff3b30,
    manaCost: 54,
    cooldown: 10.0,
    maxChargeSec: 1.65,
    chant: 'Thánh Kiếm Khai Thiên — ENUMA ELISH!!',
    shortDesc: 'Mở 36 cổng vàng xoay tròn & phóng xoáy đỏ-đen xé rách không gian.',
    svgPath: 'M 32 32 C 24 18, 10 18, 10 32 C 10 46, 24 46, 32 32 C 40 18, 54 18, 54 32 C 54 46, 40 46, 32 32',
    svgStart: { x: 32, y: 32 },
  },
  {
    id: 'meteor',
    name: 'Thiên Thạch Giáng Lâm',
    animeRef: 'Madara Tengai Shinsei',
    runeChar: 'M',
    runeName: 'Chữ M',
    mode: 'charge',
    color: '#ff7733',
    colorHex: 0xff7733,
    manaCost: 46,
    cooldown: 8.0,
    maxChargeSec: 1.5,
    chant: 'Thiên Ngại Chấn Tinh — THIÊN THẠCH GIÁNG!',
    shortDesc: 'Kéo thiên thạch rực lửa từ tầng mây xoáy giáng xuống nghiền nát chiến tuyến.',
    svgPath: 'M 12 50 L 18 14 L 32 36 L 46 14 L 52 50',
    svgStart: { x: 12, y: 50 },
  },
  {
    id: 'summon_dragon',
    name: 'Triệu Hồi Cự Long',
    animeRef: 'Bahamut / Dragon Summon',
    runeChar: 'S',
    runeName: 'Chữ S',
    mode: 'charge',
    color: '#ffaa22',
    colorHex: 0xffaa22,
    manaCost: 50,
    cooldown: 11.0,
    maxChargeSec: 1.5,
    chant: 'Hỡi Bá Vương Bầu Trời — GIÁNG LÂM!',
    shortDesc: 'Triệu hồi Cự Long 3D bay lượn 14s tự động phun cầu lửa thiêu rụi quái.',
    svgPath: 'M 48 14 C 18 10, 14 28, 32 32 C 50 36, 46 54, 16 50',
    svgStart: { x: 48, y: 14 },
  },
  {
    id: 'summon_skeletons',
    name: 'Triệu Hồi Quân Đoàn Xương',
    animeRef: 'Solo Leveling — ARISE!',
    runeChar: 'W',
    runeName: 'Chữ W',
    mode: 'charge',
    color: '#38f8ff',
    colorHex: 0x38f8ff,
    manaCost: 42,
    cooldown: 9.0,
    maxChargeSec: 1.4,
    chant: 'Đứng Dậy Hỡi Chiến Binh Bất Tử — ARISE!',
    shortDesc: 'Triệu hồi 5–7 Chiến Binh Xương đồng minh lao ra chém & chặn đứng ma quân.',
    svgPath: 'M 10 16 L 22 50 L 32 26 L 42 50 L 54 16',
    svgStart: { x: 10, y: 16 },
  },
];

export const SPELL_MAP = Object.fromEntries(SPELL_CATALOG.map((s) => [s.id, s]));

const SPELL_RADIUS_HINT = {
  beam: 3.5,
  ice: 8.0,
  slash: 4.5,
  fire: 6.5,
  lightning: 11.0,
  void: 15.0,
  doom: 16.0,
  singularity: 18.0,
  ea: 7.0,
  meteor: 14.5,
  summon_dragon: 12.0,
  summon_skeletons: 10.0,
  gate: 9.0,
  explosion: 24.0,
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function createMagicCircleTexture() {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size * 0.5;
  const cy = size * 0.5;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 10;

  // Outer double ring
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 236, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 212, 0, Math.PI * 2);
  ctx.stroke();

  // Inner circle
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 152, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.stroke();

  // 24 runic tick notches between outer rings
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 212, cy + Math.sin(a) * 212);
    ctx.lineTo(cx + Math.cos(a) * 236, cy + Math.sin(a) * 236);
    ctx.stroke();
  }

  // Hexagram (two overlapping equilateral triangles)
  ctx.lineWidth = 2.6;
  for (let t = 0; t < 2; t++) {
    ctx.beginPath();
    for (let i = 0; i <= 3; i++) {
      const a = (t * Math.PI) / 3 + (i * Math.PI * 2) / 3 - Math.PI / 2;
      const x = cx + Math.cos(a) * 210;
      const y = cy + Math.sin(a) * 210;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Inner 6-point star nodes
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 152, cy + Math.sin(a) * 152, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft center radial glow
  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 86);
  grad.addColorStop(0, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createSoftGlowTexture() {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.7)');
  grad.addColorStop(0.65, 'rgba(255,255,255,0.16)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createSpellSystem({ scene, world, player, monsters, audio, onSpellFeedback }) {
  const magicCircleTex = createMagicCircleTexture();
  const glowTex = createSoftGlowTexture();

  const cooldowns = Object.fromEntries(SPELL_CATALOG.map((s) => [s.id, 0]));
  const activeEffects = [];
  let skyMood = 0;

  // --- Helpers for safe monster/world/player calls ---
  function getStaffPos() {
    const pos = player?.getStaffTipWorldPos?.();
    return pos ? pos.clone() : new THREE.Vector3(0, 12.5, 18);
  }

  function safePoint(pt) {
    if (!pt) return new THREE.Vector3(0, 0.1, -35);
    return new THREE.Vector3(pt.x || 0, Math.max(0.05, pt.y || 0), pt.z ?? -35);
  }

  function dealRadiusDamage(center, radius, damage, opts = {}) {
    const res = monsters?.damageInRadius?.(center, radius, damage, opts);
    clearProjRadius(center, radius);
    return normalizeCombatResult(res);
  }

  function dealSegmentDamage(p1, p2, width, damage, opts = {}) {
    const res = monsters?.damageAlongSegment?.(p1, p2, width, damage, opts);
    clearProjSegment(p1, p2, width);
    return normalizeCombatResult(res);
  }

  function clearProjRadius(center, radius) {
    if (typeof monsters?.destroyEnemyProjectilesInRadius === 'function') {
      monsters.destroyEnemyProjectilesInRadius(center, radius);
    } else if (typeof monsters?.clearProjectilesInRadius === 'function') {
      monsters.clearProjectilesInRadius(center, radius);
    } else if (typeof monsters?.destroyProjectilesInRadius === 'function') {
      monsters.destroyProjectilesInRadius(center, radius);
    }
  }

  function clearProjSegment(p1, p2, width) {
    if (typeof monsters?.destroyEnemyProjectilesInRadius === 'function') {
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      monsters.destroyEnemyProjectilesInRadius(mid, p1.distanceTo(p2) * 0.5 + width);
    } else if (typeof monsters?.clearProjectilesAlongSegment === 'function') {
      monsters.clearProjectilesAlongSegment(p1, p2, width);
    } else if (typeof monsters?.destroyProjectilesAlongSegment === 'function') {
      monsters.destroyProjectilesAlongSegment(p1, p2, width);
    }
  }

  function shakeCamera(amount) {
    if (typeof player?.addCameraShake === 'function') {
      player.addCameraShake(amount);
    } else {
      world?.addCameraShake?.(amount);
    }
  }

  function normalizeCombatResult(res) {
    if (!res) return { hits: 0, kills: 0, scoreGained: 0 };
    if (typeof res === 'number') return { hits: res, kills: 0, scoreGained: 0 };
    return {
      hits: res.hits || 0,
      kills: res.kills || 0,
      scoreGained: res.scoreGained || res.score || 0,
    };
  }

  function disposeGroup(group) {
    if (!group) return;
    scene?.remove(group);
    group.traverse((obj) => {
      if (obj.geometry && typeof obj.geometry.dispose === 'function') {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && typeof m.dispose === 'function') m.dispose();
        }
      }
    });
  }

  function makeCirclePlane(radius, colorHex, opacity = 0.8) {
    const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    const mat = new THREE.MeshBasicMaterial({
      map: magicCircleTex,
      color: colorHex,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  }

  // --- 3D Target Reticle + Charge Concentric Circles ---
  const reticleGroup = new THREE.Group();
  reticleGroup.visible = false;
  scene?.add(reticleGroup);

  const reticleCircle = makeCirclePlane(4.5, 0x22e6ff, 0.72);
  reticleCircle.position.y = 0.14;
  reticleGroup.add(reticleCircle);

  const reticleRingGeo = new THREE.RingGeometry(0.94, 1.0, 48);
  const reticleRingMat = new THREE.MeshBasicMaterial({
    color: 0x22e6ff,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const reticleOuterRing = new THREE.Mesh(reticleRingGeo, reticleRingMat);
  reticleOuterRing.rotation.x = -Math.PI / 2;
  reticleOuterRing.position.y = 0.16;
  reticleGroup.add(reticleOuterRing);

  const reticleBeamGeo = new THREE.CylinderGeometry(0.16, 0.38, 32, 12, 1, true);
  const reticleBeamMat = new THREE.MeshBasicMaterial({
    color: 0x22e6ff,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const reticleBeam = new THREE.Mesh(reticleBeamGeo, reticleBeamMat);
  reticleBeam.position.y = 16;
  reticleGroup.add(reticleBeam);

  // 5 concentric charge rings (ground + sky)
  const chargeGroup = new THREE.Group();
  chargeGroup.visible = false;
  scene?.add(chargeGroup);

  const chargeRings = [];
  const chargeRadii = [5.5, 9.5, 13.5, 17.5, 22.0];
  const chargeHeights = [0.22, 0.32, 14.0, 21.0, 28.0];
  for (let i = 0; i < 5; i++) {
    const ring = makeCirclePlane(chargeRadii[i], 0xff9022, 0.0);
    ring.position.y = chargeHeights[i];
    chargeGroup.add(ring);
    chargeRings.push({
      mesh: ring,
      baseRadius: chargeRadii[i],
      speed: (i % 2 === 0 ? 1 : -1) * (0.9 + i * 0.35),
    });
  }

  // Staff charge orb
  const staffOrbGeo = new THREE.SphereGeometry(0.55, 16, 16);
  const staffOrbMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const staffOrb = new THREE.Mesh(staffOrbGeo, staffOrbMat);
  staffOrb.visible = false;
  scene?.add(staffOrb);

  let aimPreviewSpellId = null;
  let aimVisible = false;
  const currentAimPoint = new THREE.Vector3(0, 0.1, -35);

  function setAimPreview(spellId, worldPoint, visible = true) {
    aimPreviewSpellId = spellId;
    aimVisible = Boolean(visible && spellId);
    if (worldPoint) currentAimPoint.copy(safePoint(worldPoint));
    reticleGroup.visible = aimVisible;
    if (!aimVisible) return;

    const spell = SPELL_MAP[spellId];
    const colorHex = spell ? spell.colorHex : 0x22e6ff;
    const rad = SPELL_RADIUS_HINT[spellId] || 6;

    reticleGroup.position.set(currentAimPoint.x, 0, currentAimPoint.z);
    reticleCircle.material.color.setHex(colorHex);
    reticleCircle.scale.setScalar(rad / 4.5);
    reticleRingMat.color.setHex(colorHex);
    reticleOuterRing.scale.setScalar(rad);
    reticleBeamMat.color.setHex(colorHex);
  }

  function clearAimPreview() {
    aimVisible = false;
    aimPreviewSpellId = null;
    reticleGroup.visible = false;
  }

  // --- Active Hold / Channel State ---
  let holdState = null;

  function beginHold(spellId, worldPoint) {
    const spell = SPELL_MAP[spellId];
    if (!spell) return false;
    if (isOnCooldown(spellId)) return false;

    const pt = safePoint(worldPoint);
    currentAimPoint.copy(pt);

    holdState = {
      spellId,
      spell,
      holdTime: 0,
      worldPoint: pt,
      channelState: null,
      inwardTimer: 0,
      manaSpent: 0,
    };

    if (spell.mode === 'charge') {
      chargeGroup.visible = true;
      chargeGroup.position.set(pt.x, 0, pt.z);
      for (const r of chargeRings) {
        r.mesh.material.color.setHex(spell.colorHex);
        r.mesh.material.opacity = 0;
        r.mesh.visible = false;
      }
      staffOrb.visible = true;
      staffOrbMat.color.setHex(spell.colorHex);
      staffOrbMat.opacity = 0.6;
      audio?.startChargeLoop?.(spellId);
    } else {
      // Channel spell opens immediately
      holdState.channelState = createChannelController(spellId, pt);
      audio?.playSpellCast?.(spellId, 1.0);
      audio?.startChargeLoop?.(spellId);
      onSpellFeedback?.({
        type: 'channel_start',
        spellId,
        text: `${spell.name} · ${spell.chant}`,
        power: 1,
        hits: 0,
        kills: 0,
        scoreGained: 0,
      });
    }
    return true;
  }

  function spawnInwardParticle(target, colorHex) {
    const group = new THREE.Group();
    const ang = Math.random() * Math.PI * 2;
    const dist = 8 + Math.random() * 14;
    const start = new THREE.Vector3(
      target.x + Math.cos(ang) * dist,
      0.8 + Math.random() * 8,
      target.z + Math.sin(ang) * dist
    );
    const geo = new THREE.SphereGeometry(0.24, 6, 6);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(start);
    group.add(m);
    scene?.add(group);

    let life = 0;
    const maxLife = 0.36;
    activeEffects.push({
      skyWeight: 0,
      update(dt) {
        life += dt;
        const t = life / maxLife;
        if (t >= 1) return false;
        m.position.lerpVectors(start, new THREE.Vector3(target.x, 1.2, target.z), t * t);
        mat.opacity = (1 - t) * 0.9;
        return true;
      },
      dispose() {
        disposeGroup(group);
      },
    });
  }

  function updateHold(dt, worldPoint, manaAvailable = 999, consumeManaFn = null) {
    if (!holdState) {
      return {
        progress: 0,
        tier: 1,
        powerRatio: 0.72,
        completed: true,
        manaSpent: 0,
        shouldAutoRelease: false,
      };
    }

    const pt = safePoint(worldPoint || holdState.worldPoint);
    holdState.worldPoint.copy(pt);
    currentAimPoint.copy(pt);
    holdState.holdTime += dt;

    const { spell, spellId } = holdState;
    setAimPreview(spellId, pt, true);

    if (spell.mode === 'charge') {
      const progress = clamp(holdState.holdTime / spell.maxChargeSec, 0, 1);
      const tier = progress >= 0.85 ? 3 : progress >= 0.45 ? 2 : 1;
      const powerRatio = 0.72 + progress * 0.78;

      audio?.updateChargeLoop?.(progress);

      // Show 1..5 concentric circles with progress
      chargeGroup.position.set(pt.x, 0, pt.z);
      const ringThresholds = [0.0, 0.22, 0.45, 0.68, 0.85];
      for (let i = 0; i < chargeRings.length; i++) {
        const ring = chargeRings[i];
        const show = progress >= ringThresholds[i];
        ring.mesh.visible = show;
        if (show) {
          const localP = clamp((progress - ringThresholds[i]) / 0.22, 0.2, 1);
          ring.mesh.material.opacity = 0.42 + localP * 0.45;
          ring.mesh.rotation.z += ring.speed * dt * (1 + progress * 1.4);
          const scalePulse = 0.85 + localP * 0.25 + Math.sin(holdState.holdTime * 8 + i) * 0.04;
          ring.mesh.scale.setScalar(scalePulse);
        }
      }

      const staffTip = getStaffPos();
      staffOrb.position.copy(staffTip);
      staffOrb.scale.setScalar(0.55 + progress * 1.15);
      staffOrbMat.opacity = 0.55 + progress * 0.45;

      holdState.inwardTimer += dt;
      if (holdState.inwardTimer >= 0.07) {
        holdState.inwardTimer = 0;
        spawnInwardParticle(pt, spell.colorHex);
      }

      if (spellId === 'explosion') {
        skyMood = Math.max(skyMood, 0.25 + progress * 0.65);
      } else if (spellId === 'lightning') {
        skyMood = Math.max(skyMood, 0.2 + progress * 0.55);
      } else if (spellId === 'void') {
        skyMood = Math.max(skyMood, 0.15 + progress * 0.4);
      }

      return {
        progress,
        tier,
        powerRatio,
        completed: false,
        manaSpent: 0,
        shouldAutoRelease: false,
      };
    }

    // Channel spell update
    const cost = spell.manaCost * dt;
    const ok = consumeManaFn ? consumeManaFn(cost) : manaAvailable >= cost;
    const progress = clamp(holdState.holdTime / spell.maxChannelSec, 0, 1);
    const tier = progress >= 0.65 ? 3 : progress >= 0.3 ? 2 : 1;
    const powerRatio = 1 + progress * 0.35;

    if (!ok || holdState.holdTime >= spell.maxChannelSec) {
      closeActiveHold(true);
      return {
        progress,
        tier,
        powerRatio,
        completed: true,
        manaSpent: 0,
        shouldAutoRelease: true,
      };
    }

    holdState.manaSpent += cost;
    audio?.updateChargeLoop?.(0.35 + progress * 0.65);
    holdState.channelState?.update(dt, pt, powerRatio);

    return {
      progress,
      tier,
      powerRatio,
      completed: false,
      manaSpent: cost,
      shouldAutoRelease: false,
    };
  }

  function closeActiveHold(applyCooldown = true) {
    if (!holdState) return;
    audio?.stopChargeLoop?.();
    chargeGroup.visible = false;
    staffOrb.visible = false;
    if (holdState.channelState) {
      holdState.channelState.end();
    }
    if (applyCooldown) {
      cooldowns[holdState.spellId] = holdState.spell.cooldown;
    }
    holdState = null;
  }

  function releaseHold(worldPoint, consumeManaFn = null) {
    if (!holdState) {
      return { released: false, fired: false };
    }

    const { spell, spellId, holdTime } = holdState;
    const pt = safePoint(worldPoint || holdState.worldPoint);

    if (spell.mode === 'channel') {
      closeActiveHold(true);
      return { released: true, fired: true, spellId, mode: 'channel' };
    }

    // Charge spell release
    const progress = clamp(holdTime / spell.maxChargeSec, 0, 1);
    const tier = progress >= 0.85 ? 3 : progress >= 0.45 ? 2 : 1;
    const powerRatio = Math.max(0.72, 0.72 + progress * 0.78);

    audio?.stopChargeLoop?.();
    chargeGroup.visible = false;
    staffOrb.visible = false;
    holdState = null;

    const paid = consumeManaFn ? consumeManaFn(spell.manaCost) : true;
    if (!paid) {
      return { released: true, fired: false, spellId, reason: 'no_mana' };
    }

    cooldowns[spellId] = spell.cooldown;
    audio?.playSpellCast?.(spellId, powerRatio);

    const combat = executeChargeSpell(spellId, pt, tier, powerRatio);
    onSpellFeedback?.({
      type: 'cast',
      spellId,
      text: `${spell.name} · ${spell.chant}`,
      power: powerRatio,
      tier,
      hits: combat.hits,
      kills: combat.kills,
      scoreGained: combat.scoreGained,
    });

    return {
      released: true,
      fired: true,
      spellId,
      tier,
      powerRatio,
      ...combat,
    };
  }

  // =========================================================================
  // CHANNEL SPELLS: 'beam' (Kamehameha), 'fire' (Amaterasu), 'gate' (Babylon)
  // =========================================================================
  function createChannelController(spellId, initialPoint) {
    if (spellId === 'beam') return createBeamChannel(initialPoint);
    if (spellId === 'fire') return createFireChannel(initialPoint);
    if (spellId === 'gate') return createGateChannel(initialPoint);
    return { update() {}, end() {} };
  }

  function createBeamChannel(initialPoint) {
    const group = new THREE.Group();
    scene?.add(group);

    // Core cylinder + outer plasma sheath (pivot along +Y then oriented from staff -> target)
    const coreGeo = new THREE.CylinderGeometry(0.48, 0.72, 1, 16, 1, true);
    coreGeo.translate(0, 0.5, 0);
    coreGeo.rotateX(Math.PI / 2);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);

    const outerGeo = new THREE.CylinderGeometry(1.35, 1.85, 1, 18, 1, true);
    outerGeo.translate(0, 0.5, 0);
    outerGeo.rotateX(Math.PI / 2);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x22e6ff,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);

    const beamPivot = new THREE.Group();
    beamPivot.add(coreMesh, outerMesh);

    // 3 swirling spiral wave rings along beam
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const rGeo = new THREE.TorusGeometry(2.1, 0.16, 8, 24);
      const rMat = new THREE.MeshBasicMaterial({
        color: 0x7ef3ff,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      beamPivot.add(rMesh);
      rings.push({ mesh: rMesh, offset: i / 3 });
    }

    const impactOrb = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 18, 18),
      new THREE.MeshBasicMaterial({
        color: 0x22e6ff,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const impactCore = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 14, 14),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const muzzleFlare = makeCirclePlane(3.2, 0x22e6ff, 0.85);
    muzzleFlare.rotation.x = 0;

    group.add(beamPivot, impactOrb, impactCore, muzzleFlare);

    let tickTimer = 0;
    let time = 0;
    let ended = false;
    const currentEnd = initialPoint.clone();

    function updateBeam(dt, targetPt, powerRatio) {
      time += dt;
      tickTimer += dt;
      currentEnd.lerp(targetPt, clamp(dt * 12, 0, 1));

      const origin = getStaffPos();
      const dir = new THREE.Vector3().subVectors(currentEnd, origin);
      const len = Math.max(dir.length(), 2);

      beamPivot.position.copy(origin);
      beamPivot.lookAt(currentEnd);
      coreMesh.scale.set(1, 1, len);
      outerMesh.scale.set(1 + Math.sin(time * 28) * 0.12, 1 + Math.cos(time * 28) * 0.12, len);

      for (const r of rings) {
        const u = (r.offset + time * 2.4) % 1;
        r.mesh.position.set(0, 0, u * len);
        r.mesh.rotation.z = time * 8 + u * 5;
        r.mesh.scale.setScalar(0.85 + Math.sin(u * Math.PI) * 0.55);
      }

      impactOrb.position.copy(currentEnd);
      impactCore.position.copy(currentEnd);
      const pulse = 1 + Math.sin(time * 32) * 0.22;
      impactOrb.scale.setScalar(pulse);
      impactCore.scale.setScalar(pulse * 0.9);

      muzzleFlare.position.copy(origin);
      muzzleFlare.lookAt(currentEnd);
      muzzleFlare.rotateZ(time * 6);

      shakeCamera(0.14);

      if (tickTimer >= 0.1) {
        tickTimer = 0;
        const c1 = dealSegmentDamage(origin, currentEnd, 3.4, 16 * powerRatio, {
          spellId: 'beam',
          knockback: 2.2,
        });
        const c2 = dealRadiusDamage(currentEnd, 4.5, 10 * powerRatio, {
          spellId: 'beam',
          knockback: 3.0,
        });
        if (c1.hits + c2.hits > 0) {
          audio?.playHit?.('light');
          onSpellFeedback?.({
            type: 'tick',
            spellId: 'beam',
            hits: c1.hits + c2.hits,
            kills: c1.kills + c2.kills,
            scoreGained: c1.scoreGained + c2.scoreGained,
          });
        }
      }
    }

    updateBeam(0.016, initialPoint, 1);

    return {
      update: updateBeam,
      end() {
        if (ended) return;
        ended = true;
        let fade = 0;
        activeEffects.push({
          skyWeight: 0,
          update(dt) {
            fade += dt;
            const a = clamp(1 - fade / 0.25, 0, 1);
            coreMat.opacity = a;
            outerMat.opacity = a * 0.5;
            impactOrb.material.opacity = a * 0.7;
            impactCore.material.opacity = a * 0.9;
            muzzleFlare.material.opacity = a * 0.8;
            return fade < 0.25;
          },
          dispose() {
            disposeGroup(group);
          },
        });
      },
    };
  }

  function spawnFirePillar(center, powerRatio = 1) {
    const group = new THREE.Group();
    group.position.set(center.x, 0, center.z);
    scene?.add(group);

    // Towering 14m crimson-black flame pillar
    const outerGeo = new THREE.ConeGeometry(2.6, 14.5, 12, 1, true);
    outerGeo.translate(0, 7.25, 0);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xff4411,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const outerCone = new THREE.Mesh(outerGeo, outerMat);

    const blackFlameGeo = new THREE.ConeGeometry(2.9, 12.0, 10, 1, true);
    blackFlameGeo.translate(0, 6.0, 0);
    const blackFlameMat = new THREE.MeshBasicMaterial({
      color: 0x24050a,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const blackCone = new THREE.Mesh(blackFlameGeo, blackFlameMat);

    const innerGeo = new THREE.CylinderGeometry(0.45, 1.35, 13.5, 10, 1, true);
    innerGeo.translate(0, 6.75, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xffb84d,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);

    const patch = makeCirclePlane(4.2, 0xff5d22, 0.72);
    patch.position.y = 0.12;

    group.add(blackCone, outerCone, innerCore, patch);

    // Immediate blast damage + burn DoT
    const res = dealRadiusDamage(center, 5.4, 34 * powerRatio, {
      spellId: 'fire',
      burn: 3.0,
      burnDamage: 12 * powerRatio,
      knockback: 2.5,
    });
    if (res.hits > 0) {
      audio?.playHit?.('heavy');
      onSpellFeedback?.({
        type: 'tick',
        spellId: 'fire',
        ...res,
      });
    }

    let life = 0;
    let burnTick = 0;
    const totalLife = 3.0;
    activeEffects.push({
      skyWeight: 0,
      update(dt) {
        life += dt;
        burnTick += dt;
        if (life >= totalLife) return false;

        // Pillar erupts fast in first 0.55s, ground patch lingers 3.0s
        if (life < 0.62) {
          const p = life / 0.62;
          const rise = Math.sin(p * Math.PI);
          outerCone.scale.set(0.8 + p * 0.4, 0.35 + rise * 0.95, 0.8 + p * 0.4);
          outerCone.rotation.y += dt * 7;
          blackCone.scale.set(0.85 + p * 0.35, 0.3 + rise * 0.9, 0.85 + p * 0.35);
          blackCone.rotation.y -= dt * 5;
          innerCore.scale.set(1 - p * 0.3, 0.4 + rise * 0.9, 1 - p * 0.3);
          outerMat.opacity = (1 - p) * 0.82;
          blackFlameMat.opacity = (1 - p) * 0.65;
          innerMat.opacity = (1 - p) * 0.92;
        } else {
          outerCone.visible = false;
          blackCone.visible = false;
          innerCore.visible = false;
        }

        const groundFade = clamp(1 - (life - 0.5) / 2.5, 0, 1);
        patch.material.opacity = groundFade * (0.55 + Math.sin(life * 14) * 0.14);
        patch.rotation.z += dt * 1.4;

        if (burnTick >= 0.45 && life < 2.8) {
          burnTick = 0;
          const dotRes = dealRadiusDamage(center, 4.4, 11 * powerRatio, {
            spellId: 'fire',
            burn: 1.5,
          });
          if (dotRes.hits > 0) {
            onSpellFeedback?.({ type: 'tick', spellId: 'fire', ...dotRes });
          }
        }
        return true;
      },
      dispose() {
        disposeGroup(group);
      },
    });
  }

  function createFireChannel(initialPoint) {
    let eruptTimer = 0.18;
    const currentPt = initialPoint.clone();

    return {
      update(dt, targetPt, powerRatio) {
        currentPt.lerp(targetPt, clamp(dt * 10, 0, 1));
        eruptTimer += dt;
        if (eruptTimer >= 0.18) {
          eruptTimer = 0;
          const jitter = new THREE.Vector3(
            (Math.random() - 0.5) * 4.5,
            0,
            (Math.random() - 0.5) * 4.5
          );
          spawnFirePillar(currentPt.clone().add(jitter), powerRatio);
          audio?.playSpellCast?.('fire', 0.85);
          shakeCamera(0.18);
        }
      },
      end() {},
    };
  }

  function createGoldenWeaponMesh() {
    const wGroup = new THREE.Group();
    const goldMat = new THREE.MeshBasicMaterial({
      color: 0xffd85a,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // Blade pointing along +Y (or rotated forward on flight)
    const bladeGeo = new THREE.ConeGeometry(0.24, 3.4, 4);
    bladeGeo.rotateX(Math.PI / 2);
    const blade = new THREE.Mesh(bladeGeo, goldMat);
    blade.position.z = 1.4;

    const innerGeo = new THREE.BoxGeometry(0.1, 0.1, 3.0);
    const inner = new THREE.Mesh(innerGeo, coreMat);
    inner.position.z = 1.0;

    const guardGeo = new THREE.BoxGeometry(1.1, 0.14, 0.16);
    const guard = new THREE.Mesh(guardGeo, goldMat);
    guard.position.z = -0.25;

    const hiltGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.9, 6);
    hiltGeo.rotateX(Math.PI / 2);
    const hilt = new THREE.Mesh(hiltGeo, goldMat);
    hilt.position.z = -0.7;

    wGroup.add(blade, inner, guard, hilt);
    return { wGroup, goldMat, coreMat };
  }

  function spawnGateProjectile(origin, target, powerRatio) {
    const { wGroup, goldMat, coreMat } = createGoldenWeaponMesh();
    wGroup.position.copy(origin);
    wGroup.lookAt(target);
    scene?.add(wGroup);

    const dist = origin.distanceTo(target);
    const speed = 78 + Math.random() * 24;
    const travelTime = Math.max(0.15, dist / speed);

    let elapsed = 0;
    let impacted = false;
    let impactRing = null;

    activeEffects.push({
      skyWeight: 0,
      update(dt) {
        elapsed += dt;
        if (!impacted) {
          const t = clamp(elapsed / travelTime, 0, 1);
          wGroup.position.lerpVectors(origin, target, t);
          if (t >= 1) {
            impacted = true;
            elapsed = 0;
            impactRing = makeCirclePlane(3.0, 0xffd24d, 0.88);
            impactRing.position.set(target.x, 0.14, target.z);
            scene?.add(impactRing);

            const res = dealRadiusDamage(target, 3.8, 30 * powerRatio, {
              spellId: 'gate',
              knockback: 3.2,
            });
            if (res.hits > 0) {
              audio?.playHit?.('light');
              onSpellFeedback?.({ type: 'tick', spellId: 'gate', ...res });
            }
          }
          return true;
        }

        // Stick in ground and fade out
        const p = elapsed / 0.55;
        if (p >= 1) return false;
        goldMat.opacity = (1 - p) * 0.95;
        coreMat.opacity = (1 - p) * 0.9;
        if (impactRing) {
          impactRing.scale.setScalar(0.7 + p * 1.4);
          impactRing.material.opacity = (1 - p) * 0.85;
        }
        return true;
      },
      dispose() {
        disposeGroup(wGroup);
        if (impactRing) {
          scene?.remove(impactRing);
          impactRing.geometry?.dispose();
          impactRing.material?.dispose();
        }
      },
    });
  }

  function createGateChannel(initialPoint) {
    const portalGroup = new THREE.Group();
    scene?.add(portalGroup);

    const portals = [];
    const count = 9;
    const staffPos = getStaffPos();

    for (let i = 0; i < count; i++) {
      const frac = (i / (count - 1)) * 2 - 1; // -1..1
      const pPos = new THREE.Vector3(
        staffPos.x + frac * 14,
        15 + Math.cos(frac * 1.2) * 7 + (i % 2) * 2.5,
        staffPos.z + 2 - Math.abs(frac) * 3
      );
      const portalMesh = makeCirclePlane(2.4, 0xffd24d, 0.92);
      portalMesh.position.copy(pPos);
      portalMesh.lookAt(initialPoint);
      portalGroup.add(portalMesh);
      portals.push({ mesh: portalMesh, pos: pPos, rotSpeed: (i % 2 === 0 ? 1 : -1) * 2.2, spin: i * 0.6 });
    }

    let fireTimer = 0.06;
    let ended = false;
    const currentPt = initialPoint.clone();

    return {
      update(dt, targetPt, powerRatio) {
        currentPt.lerp(targetPt, clamp(dt * 10, 0, 1));
        for (const p of portals) {
          p.spin += p.rotSpeed * dt;
          p.mesh.lookAt(currentPt);
          p.mesh.rotateZ(p.spin);
        }
        fireTimer += dt;
        if (fireTimer >= 0.075) {
          fireTimer = 0;
          const chosen = portals[Math.floor(Math.random() * portals.length)];
          const spread = new THREE.Vector3(
            (Math.random() - 0.5) * 8.5,
            0.05,
            (Math.random() - 0.5) * 8.5
          );
          spawnGateProjectile(chosen.pos.clone(), currentPt.clone().add(spread), powerRatio);
        }
      },
      end() {
        if (ended) return;
        ended = true;
        let fade = 0;
        activeEffects.push({
          skyWeight: 0,
          update(dt) {
            fade += dt;
            const a = clamp(1 - fade / 0.35, 0, 1);
            for (const p of portals) {
              p.mesh.material.opacity = a * 0.9;
              p.mesh.scale.setScalar(0.5 + a * 0.5);
            }
            return fade < 0.35;
          },
          dispose() {
            disposeGroup(portalGroup);
          },
        });
      },
    };
  }

  // =========================================================================
  // CHARGE SPELLS: 'ice', 'slash', 'lightning', 'void', 'explosion'
  // =========================================================================
  function executeChargeSpell(spellId, pt, tier, powerRatio) {
    switch (spellId) {
      case 'ice':
        return spawnIceWall(pt, tier, powerRatio);
      case 'slash':
        return spawnSpaceSlash(pt, tier, powerRatio);
      case 'lightning':
        return spawnKirinDragon(pt, tier, powerRatio);
      case 'void':
        return spawnHollowPurple(pt, tier, powerRatio);
      case 'explosion':
        return spawnMeguminExplosion(pt, tier, powerRatio);
      case 'doom':
        return castDoom(pt, tier, powerRatio);
      case 'singularity':
        return castSingularity(pt, tier, powerRatio);
      case 'ea':
        return castEnumaElish(pt, tier, powerRatio);
      case 'meteor':
        return castMeteor(pt, tier, powerRatio);
      case 'summon_dragon':
        return castSummonDragon(pt, tier, powerRatio);
      case 'summon_skeletons':
        return castSummonSkeletons(pt, tier, powerRatio);
      default:
        return { hits: 0, kills: 0, scoreGained: 0 };
    }
  }

  function spawnIceWall(pt, tier, powerRatio) {
    const group = new THREE.Group();
    group.position.set(pt.x, 0, pt.z);
    scene?.add(group);

    const spikeCount = 11 + tier * 4;
    const wallWidth = 10 + tier * 3.5;
    const spikes = [];

    for (let i = 0; i < spikeCount; i++) {
      const frac = (i / (spikeCount - 1)) * 2 - 1;
      const h = (5.2 + Math.cos(frac * 1.1) * 4.5 + Math.random() * 2.5) * (0.85 + tier * 0.18);
      const r = 0.85 + Math.random() * 0.75;
      const geo = new THREE.ConeGeometry(r, h, 5);
      geo.translate(0, h * 0.5, 0);
      const mat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x9bf6ff : 0x5cd8f5,
        emissive: 0x1a7899,
        emissiveIntensity: 0.55,
        roughness: 0.18,
        metalness: 0.15,
        transparent: true,
        opacity: 0.88,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(frac * wallWidth * 0.5, 0, Math.abs(frac) * 2.4 + (Math.random() - 0.5) * 1.2);
      mesh.rotation.z = -frac * 0.34 + (Math.random() - 0.5) * 0.12;
      mesh.rotation.x = -0.18 + (Math.random() - 0.5) * 0.16;
      mesh.scale.y = 0.05;
      group.add(mesh);
      spikes.push({ mesh, mat });
    }

    const frostRing = makeCirclePlane(wallWidth * 0.65, 0x7ef3ff, 0.8);
    frostRing.position.y = 0.12;
    group.add(frostRing);

    const duration = 4.2 + tier * 1.1;
    const radius = 5.8 + tier * 1.8;
    monsters?.addIceBarrier?.(pt, radius, duration);
    const combat = dealRadiusDamage(pt, radius + 1.5, 58 * powerRatio, {
      spellId: 'ice',
      freeze: 3.4 + tier * 0.75,
      knockback: 4.5,
    });
    shakeCamera(0.32);

    let life = 0;
    activeEffects.push({
      skyWeight: 0,
      update(dt) {
        life += dt;
        if (life >= duration) return false;
        const grow = clamp(life / 0.22, 0.05, 1);
        const fade = life > duration - 0.75 ? clamp((duration - life) / 0.75, 0, 1) : 1;
        for (const s of spikes) {
          s.mesh.scale.y = grow * fade;
          s.mat.opacity = 0.88 * fade;
        }
        frostRing.material.opacity = 0.72 * fade;
        frostRing.rotation.z += dt * 0.4;
        return true;
      },
      dispose() {
        disposeGroup(group);
      },
    });

    return combat;
  }

  function spawnSpaceSlash(pt, tier, powerRatio) {
    const origin = getStaffPos();
    origin.y = 2.6;
    const dir = new THREE.Vector3(pt.x - origin.x, 0, pt.z - origin.z);
    if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
    dir.normalize();

    const bladeCount = tier; // 1, 2, or 3 blades
    const totalCombat = { hits: 0, kills: 0, scoreGained: 0 };

    for (let b = 0; b < bladeCount; b++) {
      const spreadAngle = (b - (bladeCount - 1) * 0.5) * 0.16;
      const bDir = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), spreadAngle);

      const group = new THREE.Group();
      group.position.copy(origin);
      group.lookAt(origin.clone().add(bDir));
      scene?.add(group);

      // Crescent slash arc
      const arcGeo = new THREE.RingGeometry(4.2, 6.2, 28, 1, -Math.PI * 0.42, Math.PI * 0.84);
      const arcMat = new THREE.MeshBasicMaterial({
        color: 0xff2b4a,
        transparent: true,
        opacity: 0.94,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const arcMesh = new THREE.Mesh(arcGeo, arcMat);
      arcMesh.rotation.y = Math.PI / 2;
      arcMesh.rotation.z = (b % 2 === 0 ? 1 : -1) * 0.24;

      const darkArcGeo = new THREE.RingGeometry(3.4, 6.8, 28, 1, -Math.PI * 0.44, Math.PI * 0.88);
      const darkArcMat = new THREE.MeshBasicMaterial({
        color: 0x1e0008,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const darkMesh = new THREE.Mesh(darkArcGeo, darkArcMat);
      darkMesh.rotation.copy(arcMesh.rotation);

      const whiteEdgeGeo = new THREE.RingGeometry(5.6, 6.1, 28, 1, -Math.PI * 0.38, Math.PI * 0.76);
      const whiteEdgeMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const whiteMesh = new THREE.Mesh(whiteEdgeGeo, whiteEdgeMat);
      whiteMesh.rotation.copy(arcMesh.rotation);

      group.add(darkMesh, arcMesh, whiteMesh);

      const speed = 105;
      const delay = b * 0.08;
      let elapsed = -delay;
      let prevPos = origin.clone();

      activeEffects.push({
        skyWeight: 0,
        update(dt) {
          elapsed += dt;
          if (elapsed < 0) {
            group.visible = false;
            return true;
          }
          group.visible = true;
          const nextPos = origin.clone().addScaledVector(bDir, elapsed * speed);
          group.position.copy(nextPos);
          group.scale.setScalar(1 + elapsed * 0.55);

          const c = dealSegmentDamage(prevPos, nextPos, 5.2, 76 * powerRatio, {
            spellId: 'slash',
            knockback: 6.5,
          });
          if (c.hits > 0) {
            audio?.playHit?.('heavy');
            onSpellFeedback?.({ type: 'tick', spellId: 'slash', ...c });
          }
          prevPos.copy(nextPos);

          if (nextPos.z < -175 || elapsed > 2.2) return false;
          if (elapsed > 1.7) {
            const fade = clamp(1 - (elapsed - 1.7) / 0.5, 0, 1);
            arcMat.opacity = 0.94 * fade;
            darkArcMat.opacity = 0.72 * fade;
            whiteEdgeMat.opacity = 0.95 * fade;
          }
          return true;
        },
        dispose() {
          disposeGroup(group);
        },
      });
    }

    shakeCamera(0.38);
    return totalCombat;
  }

  function spawnKirinDragon(pt, tier, powerRatio) {
    const group = new THREE.Group();
    scene?.add(group);

    // Dark thundercloud overhead
    const cloudMat = new THREE.MeshBasicMaterial({
      color: 0x1e2b4d,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const cloudGroup = new THREE.Group();
    cloudGroup.position.set(pt.x, 42, pt.z);
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(5 + Math.random() * 4, 10, 8), cloudMat);
      puff.position.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 16);
      cloudGroup.add(puff);
    }
    group.add(cloudGroup);

    // 3D Segmented Thunder Dragon (Kirin)
    const dragonSegs = [];
    const segCount = 16;
    for (let i = 0; i < segCount; i++) {
      const isHead = i === 0;
      const rad = isHead ? 1.9 : Math.max(0.45, 1.5 - i * 0.07);
      const geo = isHead
        ? new THREE.ConeGeometry(1.9, 4.4, 6)
        : new THREE.SphereGeometry(rad, 8, 8);
      if (isHead) geo.rotateX(Math.PI);
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x6ec4ff : 0xffffff,
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pt.x, 46 + i * 2.1, pt.z);
      group.add(mesh);
      dragonSegs.push({ mesh, mat, idx: i });
    }

    // Impact bolt & shockwave
    const boltGeo = new THREE.CylinderGeometry(1.2, 2.2, 46, 8, 1, true);
    boltGeo.translate(0, 23, 0);
    const boltMat = new THREE.MeshBasicMaterial({
      color: 0xa0e0ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const boltMesh = new THREE.Mesh(boltGeo, boltMat);
    boltMesh.position.set(pt.x, 0, pt.z);
    group.add(boltMesh);

    const shockRing = makeCirclePlane(12 + tier * 2, 0x6ec4ff, 0);
    shockRing.position.set(pt.x, 0.2, pt.z);
    group.add(shockRing);

    let life = 0;
    let struck = false;
    const strikeTime = 0.42;
    const totalLife = 1.95;

    activeEffects.push({
      skyWeight: 0.95,
      update(dt) {
        life += dt;
        if (life >= totalLife) return false;

        if (life < strikeTime) {
          const p = life / strikeTime;
          for (const s of dragonSegs) {
            const delayP = clamp(p * 1.25 - s.idx * 0.045, 0, 1);
            const y = 46 * (1 - delayP) + 1.2;
            const wiggle = Math.sin(life * 22 + s.idx * 0.7) * 3.2 * (1 - delayP * 0.5);
            const zWig = Math.cos(life * 19 + s.idx * 0.6) * 2.6 * (1 - delayP * 0.5);
            s.mesh.position.set(pt.x + wiggle, y, pt.z + zWig);
          }
        } else {
          if (!struck) {
            struck = true;
            shakeCamera(0.78);
            const rad = 10 + tier * 2.5;
            const combat = dealRadiusDamage(pt, rad, 115 * powerRatio, {
              spellId: 'lightning',
              stun: 2.2 + tier * 0.6,
              knockback: 7.5,
            });
            audio?.playHit?.('lightning');
            onSpellFeedback?.({ type: 'impact', spellId: 'lightning', ...combat });
          }

          const after = (life - strikeTime) / (totalLife - strikeTime);
          const fade = clamp(1 - after, 0, 1);
          for (const s of dragonSegs) {
            s.mat.opacity = fade * 0.9;
            s.mesh.scale.setScalar(1 + after * 0.6);
          }
          boltMat.opacity = fade * fade * 0.95;
          shockRing.material.opacity = fade * 0.85;
          shockRing.scale.setScalar(0.35 + after * 1.45);
          cloudMat.opacity = fade * 0.75;
        }
        return true;
      },
      dispose() {
        disposeGroup(group);
      },
    });

    return { hits: 0, kills: 0, scoreGained: 0 };
  }

  function spawnHollowPurple(pt, tier, powerRatio) {
    const group = new THREE.Group();
    scene?.add(group);

    // Phase 1: Red & Blue orbs converge -> Phase 2: Black Hole Pull -> Phase 3: Implosion!
    const redOrb = new THREE.Mesh(
      new THREE.SphereGeometry(1.7, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0xff2855,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const blueOrb = new THREE.Mesh(
      new THREE.SphereGeometry(1.7, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0x2299ff,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );

    const bhCenter = new THREE.Vector3(pt.x, 3.2, pt.z);
    const blackCore = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 22, 22),
      new THREE.MeshBasicMaterial({ color: 0x090012 })
    );
    const purpleHalo = new THREE.Mesh(
      new THREE.SphereGeometry(3.4, 22, 22),
      new THREE.MeshBasicMaterial({
        color: 0xb84cff,
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const disk = makeCirclePlane(7.5 + tier * 1.5, 0xb84cff, 0.9);
    disk.rotation.x = -Math.PI / 2 + 0.28;
    const blackHoleGroup = new THREE.Group();
    blackHoleGroup.position.copy(bhCenter);
    blackHoleGroup.add(blackCore, purpleHalo, disk);
    blackHoleGroup.visible = false;

    const implosionWave = new THREE.Mesh(
      new THREE.SphereGeometry(2.0, 24, 18),
      new THREE.MeshBasicMaterial({
        color: 0xd078ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    implosionWave.position.copy(bhCenter);
    implosionWave.visible = false;

    group.add(redOrb, blueOrb, blackHoleGroup, implosionWave);

    const mergeDur = 0.45;
    const pullDur = 2.4 + tier * 0.35;
    const explodeDur = 0.65;
    const pullRadius = 15 + tier * 2.5;
    let life = 0;
    let tickTimer = 0;
    let exploded = false;

    activeEffects.push({
      skyWeight: 0.55,
      update(dt) {
        life += dt;
        if (life < mergeDur) {
          const t = life / mergeDur;
          const rad = (1 - t) * 7.5;
          const ang = t * Math.PI * 3.5;
          redOrb.position.set(bhCenter.x + Math.cos(ang) * rad, bhCenter.y, bhCenter.z + Math.sin(ang) * rad);
          blueOrb.position.set(bhCenter.x - Math.cos(ang) * rad, bhCenter.y, bhCenter.z - Math.sin(ang) * rad);
          return true;
        }

        redOrb.visible = false;
        blueOrb.visible = false;

        if (life < mergeDur + pullDur) {
          blackHoleGroup.visible = true;
          const p = (life - mergeDur) / pullDur;
          const pulse = 1 + Math.sin(life * 16) * 0.12 + p * 0.28;
          blackHoleGroup.scale.setScalar(pulse);
          disk.rotation.z += dt * 4.5;

          monsters?.pullMonstersInRadius?.(pt, pullRadius, 18 + tier * 4, dt);
          clearProjRadius(pt, pullRadius);

          tickTimer += dt;
          if (tickTimer >= 0.25) {
            tickTimer = 0;
            const res = dealRadiusDamage(pt, 6.5, 16 * powerRatio, {
              spellId: 'void',
            });
            if (res.hits > 0) {
              onSpellFeedback?.({ type: 'tick', spellId: 'void', ...res });
            }
          }
          return true;
        }

        // Implosion finale
        blackHoleGroup.visible = false;
        implosionWave.visible = true;
        if (!exploded) {
          exploded = true;
          shakeCamera(0.86);
          audio?.playSpellCast?.('explosion', 0.9);
          const finalCombat = dealRadiusDamage(pt, pullRadius * 0.85, 145 * powerRatio, {
            spellId: 'void',
            knockback: 11,
          });
          onSpellFeedback?.({ type: 'impact', spellId: 'void', ...finalCombat });
        }

        const eP = (life - mergeDur - pullDur) / explodeDur;
        if (eP >= 1) return false;
        implosionWave.scale.setScalar(1 + eP * (7 + tier * 2));
        implosionWave.material.opacity = (1 - eP) * 0.9;
        return true;
      },
      dispose() {
        disposeGroup(group);
      },
    });

    return { hits: 0, kills: 0, scoreGained: 0 };
  }

  function spawnMeguminExplosion(pt, tier, powerRatio) {
    const group = new THREE.Group();
    group.position.set(pt.x, 0, pt.z);
    scene?.add(group);

    // Sky-piercing crimson-gold pillar
    const pillarGeo = new THREE.CylinderGeometry(3.2, 6.5, 86, 20, 1, true);
    pillarGeo.translate(0, 43, 0);
    const pillarMat = new THREE.MeshBasicMaterial({
      color: 0xffb347,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);

    // Expanding shockwave dome (35m+)
    const domeGeo = new THREE.SphereGeometry(1, 28, 18);
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0xff5a1f,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);

    // Ground blast circle
    const groundBlast = makeCirclePlane(36, 0xff9022, 0.95);
    groundBlast.position.y = 0.18;

    // Multi-tier mushroom cloud spheres
    const mushroom = new THREE.Group();
    const stemMat = new THREE.MeshBasicMaterial({
      color: 0xff621a,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const capMat = new THREE.MeshBasicMaterial({
      color: 0xffaa33,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 6.2, 24, 16), stemMat);
    stem.position.y = 12;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(11.5, 22, 16), capMat);
    cap.scale.set(1.35, 0.72, 1.35);
    cap.position.y = 26;
    const capRing = new THREE.Mesh(new THREE.TorusGeometry(10.5, 2.2, 10, 28), capMat);
    capRing.rotation.x = Math.PI / 2;
    capRing.position.y = 23;
    mushroom.add(stem, cap, capRing);

    // Blazing embers flying out
    const embers = [];
    for (let i = 0; i < 28; i++) {
      const eMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffd24d : 0xff4411,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const eMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42 + Math.random() * 0.4, 6, 6), eMat);
      const a = Math.random() * Math.PI * 2;
      const spd = 16 + Math.random() * 34;
      eMesh.position.set(0, 1.5, 0);
      group.add(eMesh);
      embers.push({
        mesh: eMesh,
        mat: eMat,
        vx: Math.cos(a) * spd,
        vy: 12 + Math.random() * 26,
        vz: Math.sin(a) * spd,
      });
    }

    group.add(pillar, dome, groundBlast, mushroom);

    // Cataclysmic blast damage + full-screen shake
    const blastRadius = 24 + tier * 5;
    const damage = (165 + tier * 72) * powerRatio;
    const combat = dealRadiusDamage(pt, blastRadius, damage, {
      spellId: 'explosion',
      burn: 4.0,
      knockback: 14,
    });
    clearProjRadius(pt, 36);
    shakeCamera(1.0);
    skyMood = 1.0;

    let life = 0;
    const totalLife = 2.8;
    activeEffects.push({
      skyWeight: 1.0,
      update(dt) {
        life += dt;
        const p = life / totalLife;
        if (p >= 1) return false;

        // Dome races to 36m+
        const domeR = 4 + Math.pow(clamp(p / 0.48, 0, 1), 0.55) * 34;
        dome.scale.setScalar(domeR);
        domeMat.opacity = clamp(1 - p / 0.62, 0, 1) * 0.85;

        // Pillar flashes bright then fades
        pillarMat.opacity = clamp(1 - p / 0.55, 0, 1) * 0.95;
        pillar.scale.x = 1 + p * 0.9;
        pillar.scale.z = 1 + p * 0.9;

        // Mushroom rises & expands
        const mGrow = clamp(p / 0.35, 0.2, 1.35);
        mushroom.scale.set(mGrow, clamp(p / 0.25, 0.15, 1.25), mGrow);
        const mFade = p > 0.45 ? clamp(1 - (p - 0.45) / 0.55, 0, 1) : 1;
        stemMat.opacity = mFade * 0.8;
        capMat.opacity = mFade * 0.88;

        groundBlast.scale.setScalar(0.3 + clamp(p / 0.35, 0, 1) * 0.95);
        groundBlast.material.opacity = clamp(1 - p / 0.85, 0, 1) * 0.9;
        groundBlast.rotation.z += dt * 0.7;

        for (const em of embers) {
          em.vy -= 22 * dt;
          em.mesh.position.x += em.vx * dt;
          em.mesh.position.y = Math.max(0.2, em.mesh.position.y + em.vy * dt);
          em.mesh.position.z += em.vz * dt;
          em.mat.opacity = clamp(1 - p, 0, 1);
        }
        return true;
      },
      dispose() {
        disposeGroup(group);
      },
    });

    return combat;
  }

  function castDoom(pt, tier, powerRatio) {
    const group = new THREE.Group();
    scene?.add(group);
    const radius = 13 + tier * 2.5;
    const domeGeo = new THREE.SphereGeometry(radius, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0x2a0410,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.set(pt.x, 0, pt.z);
    const floorSeal = makeCirclePlane(radius, 0xff1f5a, 0.85);
    floorSeal.position.set(pt.x, 0.14, pt.z);
    group.add(dome, floorSeal);

    const slashes = [];
    const slashGeo = new THREE.BoxGeometry(radius * 1.4, 0.18, 0.45);
    for (let i = 0; i < 14 + tier * 4; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0x110008 : 0xff1f5a,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const m = new THREE.Mesh(slashGeo, mat);
      m.position.set(pt.x + (Math.random() - 0.5) * radius * 0.8, 1 + Math.random() * 7, pt.z + (Math.random() - 0.5) * radius * 0.8);
      m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      group.add(m);
      slashes.push({ mesh: m, mat, phase: Math.random() * 6 });
    }

    const combat = dealRadiusDamage(pt, radius, 95 * powerRatio, { spellId: 'doom', stun: 2.0, knockback: 3 });
    clearProjRadius(pt, radius);
    shakeCamera(0.75);
    skyMood = 0.9;

    let life = 0;
    let tick = 0;
    const totalLife = 2.6;
    activeEffects.push({
      skyWeight: 0.85,
      update(dt) {
        life += dt;
        tick += dt;
        if (life >= totalLife) return false;
        const p = life / totalLife;
        floorSeal.rotation.z += dt * 1.8;
        domeMat.opacity = (1 - p) * 0.48;
        floorSeal.material.opacity = (1 - p) * 0.85;
        for (const s of slashes) {
          s.mesh.rotation.z += dt * 12;
          s.mat.opacity = (0.35 + 0.65 * Math.abs(Math.sin(life * 22 + s.phase))) * (1 - p);
        }
        if (tick >= 0.38 && life < 2.3) {
          tick = 0;
          const r = dealRadiusDamage(pt, radius, 34 * powerRatio, { spellId: 'doom', stun: 0.5 });
          if (r.hits > 0) onSpellFeedback?.({ type: 'tick', spellId: 'doom', ...r });
        }
        return true;
      },
      dispose() { disposeGroup(group); },
    });
    return combat;
  }

  function castSingularity(pt, tier, powerRatio) {
    const group = new THREE.Group();
    scene?.add(group);
    const center = new THREE.Vector3(pt.x, 8.5, pt.z);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(2.6 + tier * 0.6, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0x05020a })
    );
    core.position.copy(center);
    const halo = makeCirclePlane(7 + tier * 2, 0x9b5cff, 0.92);
    halo.position.copy(center);
    halo.rotation.x = Math.PI * 0.36;
    group.add(core, halo);

    const pullRadius = 17 + tier * 3;
    let life = 0;
    const totalLife = 3.0;
    let exploded = false;
    activeEffects.push({
      skyWeight: 0.9,
      update(dt) {
        life += dt;
        const p = life / totalLife;
        if (p >= 1) return false;
        halo.rotation.z += dt * 5.5;
        if (p < 0.78) {
          monsters?.pullMonstersInRadius?.(center, pullRadius, 24 + tier * 5, dt);
          clearProjRadius(center, pullRadius);
          core.scale.setScalar(1 + Math.sin(life * 16) * 0.08);
        } else if (!exploded) {
          exploded = true;
          const res = dealRadiusDamage(pt, pullRadius, 175 * powerRatio, { spellId: 'singularity', knockback: 18, stun: 1.5 });
          shakeCamera(0.92);
          audio?.playHit?.('heavy');
          if (res.hits > 0) onSpellFeedback?.({ type: 'tick', spellId: 'singularity', ...res });
          core.scale.setScalar(2.6);
        } else {
          const fade = clamp((1 - p) / 0.22, 0, 1);
          halo.material.opacity = fade * 0.92;
          core.scale.setScalar(fade * 2.6);
        }
        return true;
      },
      dispose() { disposeGroup(group); },
    });
    return { hits: 0, kills: 0, scoreGained: 0 };
  }

  function castEnumaElish(pt, tier, powerRatio) {
    const group = new THREE.Group();
    scene?.add(group);
    const startPos = getStaffPos().add(new THREE.Vector3(0, 1.2, -2));
    const dir = new THREE.Vector3(pt.x - startPos.x, 0, pt.z - startPos.z).normalize();
    const endPos = startPos.clone().addScaledVector(dir, 145);
    endPos.y = 1.5;

    const beamLen = startPos.distanceTo(endPos);
    const beamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4 + tier * 0.5, 2.2 + tier * 0.6, beamLen, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xff2b38,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    beamMesh.position.copy(startPos).lerp(endPos, 0.5);
    beamMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), endPos.clone().sub(startPos).normalize());
    const coreMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.65, beamLen, 10),
      new THREE.MeshBasicMaterial({ color: 0xffd266, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    coreMesh.position.copy(beamMesh.position);
    coreMesh.quaternion.copy(beamMesh.quaternion);
    group.add(beamMesh, coreMesh);

    const combat = dealSegmentDamage(startPos, endPos, 6.5 + tier * 1.5, 195 * powerRatio, { spellId: 'ea', knockback: 16 });
    shakeCamera(0.95);
    skyMood = 0.95;

    let life = 0;
    const totalLife = 1.45;
    activeEffects.push({
      skyWeight: 0.9,
      update(dt) {
        life += dt;
        const p = life / totalLife;
        if (p >= 1) return false;
        beamMesh.rotation.y += dt * 16;
        const s = 1 + p * 0.6;
        beamMesh.scale.set(s, 1, s);
        beamMesh.material.opacity = (1 - p) * 0.92;
        coreMesh.material.opacity = (1 - p) * 0.95;
        return true;
      },
      dispose() { disposeGroup(group); },
    });
    return combat;
  }

  function castMeteor(pt, tier, powerRatio) {
    const group = new THREE.Group();
    scene?.add(group);
    const startPos = new THREE.Vector3(pt.x + 18, 46, pt.z - 22);
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(3.2 + tier * 0.7, 1),
      new THREE.MeshStandardMaterial({ color: 0x3b170e, emissive: 0xff5511, emissiveIntensity: 1.8, roughness: 0.7 })
    );
    rock.position.copy(startPos);
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(4.2 + tier * 0.8, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xff7722, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    rock.add(glow);
    const impactRing = makeCirclePlane(12 + tier * 2, 0xff7733, 0.85);
    impactRing.position.set(pt.x, 0.14, pt.z);
    group.add(rock, impactRing);

    let life = 0;
    const fallTime = 0.75;
    const totalLife = 2.0;
    let impacted = false;
    activeEffects.push({
      skyWeight: 0.8,
      update(dt) {
        life += dt;
        if (life >= totalLife) return false;
        if (life < fallTime) {
          const t = life / fallTime;
          rock.position.lerpVectors(startPos, new THREE.Vector3(pt.x, 1.8, pt.z), t * t);
          rock.rotation.x += dt * 4;
          rock.rotation.y += dt * 5;
          impactRing.rotation.z += dt * 3;
        } else if (!impacted) {
          impacted = true;
          rock.visible = false;
          const res = dealRadiusDamage(pt, 13 + tier * 2.5, 185 * powerRatio, { spellId: 'meteor', burn: 4.0, knockback: 15 });
          clearProjRadius(pt, 15);
          shakeCamera(0.95);
          audio?.playHit?.('heavy');
          if (res.hits > 0) onSpellFeedback?.({ type: 'tick', spellId: 'meteor', ...res });
        } else {
          const fade = clamp(1 - (life - fallTime) / (totalLife - fallTime), 0, 1);
          impactRing.scale.setScalar(1 + (1 - fade) * 0.6);
          impactRing.material.opacity = fade * 0.85;
        }
        return true;
      },
      dispose() { disposeGroup(group); },
    });
    return { hits: 0, kills: 0, scoreGained: 0 };
  }

  function castSummonDragon(pt, tier, powerRatio) {
    const group = new THREE.Group();
    scene?.add(group);

    const dragon = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b0d0c, emissive: 0xff5500, emissiveIntensity: 0.7, roughness: 0.4 });
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xff7722, transparent: true, opacity: 0.82, side: THREE.DoubleSide });

    const body = new THREE.Mesh(new THREE.ConeGeometry(1.4, 7.5, 8), bodyMat);
    body.rotation.x = Math.PI / 2;
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 2.2), bodyMat);
    head.position.set(0, 0.3, 4.2);

    const wingGeo = new THREE.PlaneGeometry(6.8, 3.2);
    const wingL = new THREE.Mesh(wingGeo, wingMat);
    wingL.position.set(-3.4, 0.4, 0.5);
    wingL.rotation.x = -Math.PI / 2;
    const wingR = new THREE.Mesh(wingGeo, wingMat);
    wingR.position.set(3.4, 0.4, 0.5);
    wingR.rotation.x = -Math.PI / 2;

    dragon.add(body, head, wingL, wingR);
    dragon.position.set(pt.x, 16, pt.z - 6);
    group.add(dragon);

    const fireballs = [];
    const fbGeo = new THREE.SphereGeometry(0.9, 10, 8);
    const fbMat = new THREE.MeshBasicMaterial({ color: 0xffaa22, blending: THREE.AdditiveBlending });

    let life = 0;
    let breathTimer = 0.25;
    const totalLife = 14.0;
    activeEffects.push({
      skyWeight: 0.35,
      update(dt, elapsed) {
        life += dt;
        breathTimer -= dt;
        if (life >= totalLife) return false;

        // Wing flap & patrol figure-8 over target zone
        const flap = Math.sin(elapsed * 9) * 0.45;
        wingL.rotation.z = flap;
        wingR.rotation.z = -flap;

        const alive = monsters?.getAliveMonsters?.() || [];
        const focus = alive[0]?.position || pt;
        const tx = focus.x + Math.cos(life * 0.9) * 14;
        const tz = clamp(focus.z + Math.sin(life * 0.9) * 10, -140, -12);
        dragon.position.x += (tx - dragon.position.x) * clamp(dt * 2.2, 0, 1);
        dragon.position.z += (tz - dragon.position.z) * clamp(dt * 2.2, 0, 1);
        dragon.position.y = 15 + Math.sin(elapsed * 3) * 1.4;
        dragon.lookAt(focus.x, 1, focus.z);

        if (breathTimer <= 0 && alive.length > 0) {
          breathTimer = 0.72 - tier * 0.08;
          const m = new THREE.Mesh(fbGeo, fbMat);
          m.position.copy(dragon.position);
          group.add(m);
          fireballs.push({ mesh: m, target: focus.clone(), speed: 46 });
          audio?.playSpellCast?.('fire', 0.7);
        }

        for (let i = fireballs.length - 1; i >= 0; i--) {
          const fb = fireballs[i];
          const d = fb.target.clone().sub(fb.mesh.position);
          const dist = d.length();
          if (dist < 1.6) {
            const res = dealRadiusDamage(fb.target, 7.5 + tier, 52 * powerRatio, { spellId: 'summon_dragon', burn: 2.5, knockback: 5 });
            clearProjRadius(fb.target, 7);
            if (res.hits > 0) onSpellFeedback?.({ type: 'tick', spellId: 'summon_dragon', ...res });
            group.remove(fb.mesh);
            fireballs.splice(i, 1);
          } else {
            fb.mesh.position.addScaledVector(d.normalize(), fb.speed * dt);
          }
        }
        return true;
      },
      dispose() { disposeGroup(group); },
    });
    return { hits: 0, kills: 0, scoreGained: 0 };
  }

  function castSummonSkeletons(pt, tier, powerRatio) {
    const group = new THREE.Group();
    scene?.add(group);

    const count = 4 + tier;
    const allies = [];
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xd8f8ff, emissive: 0x18aaff, emissiveIntensity: 0.65, roughness: 0.5 });
    const swordMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });

    for (let i = 0; i < count; i++) {
      const sk = new THREE.Group();
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.0, 0.35), boneMat);
      torso.position.y = 1.1;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), boneMat);
      head.position.y = 1.9;
      const sword = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.16), swordMat);
      sword.position.set(0.48, 1.25, 0.35);
      sword.rotation.x = 0.6;
      sk.add(torso, head, sword);

      const ang = (i / count) * Math.PI * 2;
      sk.position.set(pt.x + Math.cos(ang) * 3.5, 0, pt.z + Math.sin(ang) * 3.5);
      group.add(sk);
      allies.push({ mesh: sk, sword, atkCd: Math.random() * 0.4 });
    }

    const seal = makeCirclePlane(6.5, 0x38f8ff, 0.85);
    seal.position.set(pt.x, 0.12, pt.z);
    group.add(seal);

    let life = 0;
    const totalLife = 13.0;
    activeEffects.push({
      skyWeight: 0,
      update(dt, elapsed) {
        life += dt;
        if (life >= totalLife) return false;
        seal.material.opacity = clamp(1 - life / 1.8, 0, 1) * 0.85;

        const alive = monsters?.getAliveMonsters?.() || [];
        for (const a of allies) {
          a.atkCd = Math.max(0, a.atkCd - dt);
          let nearest = null;
          let bestD = Infinity;
          for (const m of alive) {
            if (m.flying) continue;
            const d = a.mesh.position.distanceTo(m.position);
            if (d < bestD) { bestD = d; nearest = m; }
          }
          if (nearest) {
            const dir = nearest.position.clone().sub(a.mesh.position);
            dir.y = 0;
            if (bestD > 2.1) {
              a.mesh.position.addScaledVector(dir.normalize(), 9.5 * dt);
              a.mesh.position.y = Math.abs(Math.sin(elapsed * 12)) * 0.18;
            } else if (a.atkCd <= 0) {
              a.atkCd = 0.65;
              const r = monsters?.damageMonster?.(nearest, 26 * powerRatio, { spellId: 'summon_skeletons', knockback: 2.5 });
              if (r?.killed) onSpellFeedback?.({ type: 'tick', spellId: 'summon_skeletons', hits: 1, kills: 1, scoreGained: r.scoreGained || 100 });
            }
            a.mesh.lookAt(nearest.position.x, a.mesh.position.y, nearest.position.z);
            a.sword.rotation.x = 0.6 + Math.sin(elapsed * 14) * 0.55;
          }
        }
        return true;
      },
      dispose() { disposeGroup(group); },
    });
    return { hits: 0, kills: 0, scoreGained: 0 };
  }

  // --- Global Update & Lifecycle ---
  function update(dt = 0.016, elapsed = 0) {
    // Cooldowns
    for (const id of Object.keys(cooldowns)) {
      if (cooldowns[id] > 0) {
        cooldowns[id] = Math.max(0, cooldowns[id] - dt);
      }
    }

    // Reticle idle spin
    if (reticleGroup.visible) {
      reticleCircle.rotation.z = elapsed * 0.9;
      reticleOuterRing.scale.setScalar(
        (SPELL_RADIUS_HINT[aimPreviewSpellId] || 6) * (1 + Math.sin(elapsed * 5) * 0.03)
      );
    }

    // Active VFX updates & automatic disposal
    let desiredSky = holdState?.spellId === 'explosion' ? 0.65 : holdState?.spellId === 'lightning' ? 0.5 : 0;
    for (let i = activeEffects.length - 1; i >= 0; i--) {
      const eff = activeEffects[i];
      if (eff.skyWeight > desiredSky) desiredSky = eff.skyWeight;
      const alive = eff.update(dt, elapsed);
      if (!alive) {
        eff.dispose();
        activeEffects.splice(i, 1);
      }
    }

    // Smoothly return skyMood toward desiredSky (0 when calm)
    skyMood += (desiredSky - skyMood) * clamp(dt * 2.5, 0, 1);
    if (Math.abs(skyMood) < 0.005 && desiredSky === 0) skyMood = 0;
    world?.setSkyMood?.(skyMood);
  }

  function getCooldowns() {
    return { ...cooldowns };
  }

  function isOnCooldown(spellId) {
    return (cooldowns[spellId] || 0) > 0;
  }

  function reset() {
    closeActiveHold(false);
    clearAimPreview();
    for (const eff of activeEffects) {
      eff.dispose();
    }
    activeEffects.length = 0;
    for (const id of Object.keys(cooldowns)) {
      cooldowns[id] = 0;
    }
    skyMood = 0;
    world?.setSkyMood?.(0);
  }

  function cancelHold() {
    closeActiveHold(false);
  }

  return {
    setAimPreview,
    clearAimPreview,
    beginHold,
    updateHold,
    releaseHold,
    cancelHold,
    update,
    getCooldowns,
    isOnCooldown,
    reset,
  };
}
