import * as THREE from 'three';
import { createWorld } from './world.js';
import { createFirstPersonMage } from './player-fpv.js';
import { createMonsterManager } from './monsters.js';
import { createAudioEngine } from './audio.js';
import { createRuneAndHandInput } from './input-rune.js';
import { SPELL_CATALOG, SPELL_MAP, createSpellSystem } from './spells.js';

const FALLBACK_SPELL_META = {
  beam: {
    name: 'Thiên Phạt Quang Pháo',
    anime: 'Shinsei — Soul Resonance Beam',
    chant: '« Ánh sáng thánh điện, xé toạc màn đêm! »',
    desc: 'Xả tia quang năng liên tục từ đỉnh trượng, xuyên phá và thiêu đốt hàng loạt ma quân.',
    color: '#ffe082',
  },
  ice: {
    name: 'Tuyệt Đối Băng Ngục',
    anime: 'Hyōrinmaru — Absolute Zero Seal',
    chant: '« Vạn vật đóng băng, ngưng đọng thời gian! »',
    desc: 'Triệu hồi tường băng kết giới chặn đứng bước tiến và đóng băng quái vật trong vùng ảnh hưởng.',
    color: '#67e8f9',
  },
  slash: {
    name: 'Ảo Ảnh Trảm Kích',
    anime: 'Zantetsuken — Crescent Blade',
    chant: '« Một đường trăng khuyết, chém đôi thiên hà! »',
    desc: 'Phóng ra nhát chém kiếm khí khổng lồ quét sạch quái vật theo đường thẳng.',
    color: '#c084fc',
  },
  fire: {
    name: 'Hỏa Ngục Thiên Thạch',
    anime: 'Guren — Crimson Meteorfall',
    chant: '« Ngọn lửa luyện ngục, giáng trần thiêu rụi! »',
    desc: 'Triệu hồi quả cầu hỏa ngục rơi xuống điểm ngắm, nổ tung gây sát thương diện rộng và thiêu đốt.',
    color: '#fb923c',
  },
  lightning: {
    name: 'Cửu Thiên Thần Lôi',
    anime: 'Raikiri — Divine Thunderchain',
    chant: '« Thiên lôi giáng thế, phán xét tà ma! »',
    desc: 'Giáng sét từ bầu trời xuống mục tiêu rồi phóng dây chuyền sang các quái vật lân cận.',
    color: '#fde047',
  },
  void: {
    name: 'Hắc Động Thôn Phệ',
    anime: 'Shibaku — Singularity Collapse',
    chant: '« Hư không mở lối, nuốt chửng vạn vật! »',
    desc: 'Tạo hố đen trọng lực hút chặt mọi quái vật và đạn thù vào tâm điểm rồi bùng nổ.',
    color: '#a855f7',
  },
  gate: {
    name: 'Thánh Quang Hộ Thành',
    anime: 'Aegis — Sacred Bastion Sanctuary',
    chant: '« Thánh thuẫn bất diệt, che chở cổ thành! »',
    desc: 'Giải phóng kết giới vàng kim hồi phục HP Cổng Thành, đẩy lùi và hóa giải đạn thù.',
    color: '#4ade80',
  },
  explosion: {
    name: 'Cấm Thuật Bạo Liệt',
    anime: 'Megumin — Crimson Explosion',
    chant: '« Hắc ám hơn bóng tối, đỏ rực hơn huyết lệ... EXPLOSION! »',
    desc: 'Tụ lực tối đa kích hoạt đại pháp trận hủy diệt toàn vùng chiến trường với uy lực tối thượng.',
    color: '#ef4444',
  },
};

function getSpellMeta(spell) {
  const id = typeof spell === 'string' ? spell : spell?.id;
  const s = typeof spell === 'object' && spell ? spell : SPELL_MAP[id] || {};
  const fb = FALLBACK_SPELL_META[id] || {
    name: id || 'Ấn Chú',
    anime: 'Arcane Arts',
    chant: '« Khai ấn! »',
    desc: 'Giải phóng ma lực cổ ngữ.',
    color: '#67e8f9',
  };
  return {
    id,
    name: s.name || s.viName || fb.name,
    anime: s.animeTitle || s.anime || s.subtitle || fb.anime,
    chant: s.chant || s.incantation || fb.chant,
    desc: s.description || s.desc || fb.desc,
    color: s.color || fb.color,
    manaCost: s.manaCost ?? 20,
    cooldown: s.cooldown ?? s.cd ?? 3,
    mode: s.mode || 'charge',
    svgPath: s.svgPath || 'M16 48 L32 16 L48 48 Z',
    svgStart: s.svgStart,
  };
}

function getSvgStartCoords(svgStart) {
  if (Array.isArray(svgStart)) {
    return { x: Number(svgStart[0]) || 32, y: Number(svgStart[1]) || 32 };
  }
  if (svgStart && typeof svgStart === 'object') {
    return { x: Number(svgStart.x) || 32, y: Number(svgStart.y) || 32 };
  }
  return { x: 32, y: 32 };
}

function createSpellSvgHtml(spell) {
  const meta = getSpellMeta(spell);
  const start = getSvgStartCoords(meta.svgStart);
  return `
    <svg class="spell-svg" viewBox="0 0 64 64" aria-hidden="true">
      <path d="${meta.svgPath}" fill="none" stroke="${meta.color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${start.x}" cy="${start.y}" r="4.2" fill="#ffffff" stroke="${meta.color}" stroke-width="2" />
    </svg>
  `;
}

// DOM Elements
const webglContainer = document.getElementById('webgl-container');
const runeCanvas = document.getElementById('rune-canvas');
const damageVignette = document.getElementById('damage-vignette');

const gateHpFill = document.getElementById('gate-hp-fill');
const gateHpText = document.getElementById('gate-hp-text');
const manaFill = document.getElementById('mana-fill');
const manaText = document.getElementById('mana-text');

const waveBadge = document.getElementById('wave-badge');
const remainingCountEl = document.getElementById('remaining-count');
const scoreValueEl = document.getElementById('score-value');
const comboValueEl = document.getElementById('combo-value');

const bossBar = document.getElementById('boss-bar');
const bossNameEl = document.getElementById('boss-name');
const bossHpFill = document.getElementById('boss-hp-fill');
const bossHpText = document.getElementById('boss-hp-text');

const btnHand = document.getElementById('btn-hand');
const btnGuide = document.getElementById('btn-guide');
const btnQuickcast = document.getElementById('btn-quickcast');
const btnMute = document.getElementById('btn-mute');
const btnFullscreen = document.getElementById('btn-fullscreen');
const btnCancelCast = document.getElementById('btn-cancel-cast');
const mobileLookPad = document.getElementById('mobile-look-pad');
const mobileLookKnob = document.getElementById('mobile-look-knob');

const webcamPanel = document.getElementById('webcam-panel');
const webcamVideo = document.getElementById('webcam-video');
const webcamCanvas = document.getElementById('webcam-canvas');
const handStatusEl = document.getElementById('hand-status');

const castBanner = document.getElementById('cast-banner');
const castSpellNameEl = document.getElementById('cast-spell-name');
const castTierEl = document.getElementById('cast-tier');
const castChantEl = document.getElementById('cast-chant');
const castProgressFill = document.getElementById('cast-progress-fill');
const castProgressPct = document.getElementById('cast-progress-pct');
const castInstructionEl = document.getElementById('cast-instruction');

const toastEl = document.getElementById('toast');
const spellBarEl = document.getElementById('spell-bar');

const startOverlay = document.getElementById('start-overlay');
const btnStart = document.getElementById('btn-start');

const guideModal = document.getElementById('guide-modal');
const guideGrid = document.getElementById('guide-grid');
const btnCloseGuide = document.getElementById('btn-close-guide');

const gameoverOverlay = document.getElementById('gameover-overlay');
const goWaveEl = document.getElementById('go-wave');
const goScoreEl = document.getElementById('go-score');
const goHighscoreEl = document.getElementById('go-highscore');
const goKillsEl = document.getElementById('go-kills');
const btnRestart = document.getElementById('btn-restart');

// Core Subsystems
const world = createWorld(webglContainer);
const player = createFirstPersonMage(world.camera, webglContainer);
const monsters = createMonsterManager(world.scene);
const audio = createAudioEngine();

// Game State
let gameState = 'TITLE'; // 'TITLE' | 'PLAYING' | 'GAMEOVER'
let inputPhase = 'IDLE_DRAW'; // 'IDLE_DRAW' | 'ARMED_AIM' | 'HOLD_CASTING' | 'LOCKED'
let armedSpellId = null;

let gateHp = 1000;
const maxGateHp = 1000;
let mana = 100;
const maxMana = 100;
let score = 0;
let highScore = 0;
try {
  highScore = Number(localStorage.getItem('mrw_highscore') || '0') || 0;
} catch {
  highScore = 0;
}
let kills = 0;
let combo = 0;
let comboTimer = 0;
let wave = 1;
let lastRemainingCount = 0;
let inWaveTransition = false;
let waveTransitionTimer = 0;

let quickcastEnabled = false;
let handTrackingActive = false;

let lastNdcX = 0;
let lastNdcY = 0;
const lastWorldPoint = new THREE.Vector3(0, 0.5, -24);
let debugForcedWorldPoint = null;

let toastTimeoutId = null;
let vignetteTimeoutId = null;
let lastInputRotateTs = 0;
let lastCastProgress = 0;

// Dynamic Spell Card Map
const spellCardElements = new Map();

function showToast(message, variant = 'default', durationMs = 2000) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.remove('hidden', 'warn', 'arcane');
  if (variant === 'warn') toastEl.classList.add('warn');
  if (variant === 'arcane') toastEl.classList.add('arcane');
  if (toastTimeoutId) clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, durationMs);
}

function flashGateDamageVignette() {
  damageVignette.classList.add('flash');
  if (vignetteTimeoutId) clearTimeout(vignetteTimeoutId);
  vignetteTimeoutId = setTimeout(() => {
    damageVignette.classList.remove('flash');
  }, 220);
}

function consumeMana(amount) {
  const cost = Math.max(0, Number(amount) || 0);
  if (mana + 1e-4 < cost) return false;
  mana = Math.max(0, mana - cost);
  return true;
}

function raycastTarget(ndcX, ndcY) {
  if (debugForcedWorldPoint) {
    lastWorldPoint.copy(debugForcedWorldPoint);
    return lastWorldPoint;
  }
  const hit = player.raycastBattlefield(ndcX, ndcY, world.raycastMeshes, monsters.getAliveMonsters());
  if (hit && hit.point) {
    lastWorldPoint.copy(hit.point);
  }
  return lastWorldPoint;
}

function handleSpellFeedback(info, extra) {
  const payload = typeof info === 'object' && info ? info : { type: info, ...(extra || {}) };
  const heal = Number(payload.healGate ?? payload.gateHeal ?? payload.healAmount ?? 0);
  if (heal > 0 && gameState === 'PLAYING') {
    gateHp = Math.min(maxGateHp, gateHp + heal);
    world.damageGateVisual(gateHp / maxGateHp);
    showToast(`🛡 Hồi +${Math.round(heal)} HP Cổng Thành!`, 'arcane', 1800);
  }
  if (payload.shake && Number.isFinite(payload.shake)) {
    player.addCameraShake(payload.shake);
  }
  if (payload.message || payload.toast) {
    showToast(payload.message || payload.toast, payload.variant || 'arcane', 1800);
  }
}

const spells = createSpellSystem({
  scene: world.scene,
  world,
  player,
  monsters,
  audio,
  onSpellFeedback: handleSpellFeedback,
});

function updateCastBanner(progress = 0) {
  if (gameState !== 'PLAYING' || !armedSpellId || (inputPhase !== 'ARMED_AIM' && inputPhase !== 'HOLD_CASTING')) {
    castBanner.classList.add('hidden');
    return;
  }

  const meta = getSpellMeta(armedSpellId);
  castBanner.classList.remove('hidden');
  castSpellNameEl.textContent = meta.name.toUpperCase();
  castChantEl.textContent = meta.chant;

  const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
  castProgressFill.style.width = `${pct}%`;
  castProgressPct.textContent = `${pct}%`;

  castTierEl.classList.remove('tier-1', 'tier-2', 'tier-max');
  if (progress >= 0.92) {
    castTierEl.textContent = 'MAX!';
    castTierEl.classList.add('tier-max');
  } else if (progress >= 0.45) {
    castTierEl.textContent = 'CẤP II';
    castTierEl.classList.add('tier-2');
  } else {
    castTierEl.textContent = 'CẤP I';
    castTierEl.classList.add('tier-1');
  }

  if (meta.mode === 'channel') {
    castInstructionEl.textContent =
      inputPhase === 'HOLD_CASTING'
        ? 'ĐANG XẢ TIA MA PHÁP! Rê chuột điều hướng tia (Thả để dừng)'
        : 'RÊ CHỌN VỊ TRÍ & GIỮ CHUỘT TRÁI ĐỂ XẢ TIA! (Chuột phải / Esc: Hủy)';
  } else {
    castInstructionEl.textContent =
      inputPhase === 'HOLD_CASTING'
        ? 'ĐANG TỤ LỰC! Nhả chuột để khai hoả (Cấp I → II → MAX!)'
        : 'RÊ CHỌN VỊ TRÍ & GIỮ CHUỘT TRÁI ĐỂ KHAI HOẢ! (Chuột phải / Esc: Hủy)';
  }
}

function armSpell(spellId, ndcX = lastNdcX, ndcY = lastNdcY) {
  if (gameState !== 'PLAYING') return false;
  if (inputPhase === 'HOLD_CASTING' || inputPhase === 'LOCKED') return false;

  const spell = SPELL_MAP[spellId] || SPELL_CATALOG.find((s) => s.id === spellId);
  if (!spell) return false;

  const meta = getSpellMeta(spell);
  if (spells.isOnCooldown(spellId)) {
    const cds = spells.getCooldowns() || {};
    const rem = Math.ceil(Number(cds[spellId]) || 1);
    showToast(`⏳ ${meta.name} còn ${rem}s hồi chiêu!`, 'warn', 1700);
    inputPhase = 'IDLE_DRAW';
    return false;
  }

  const requiredMana = meta.mode === 'channel' ? 10 : meta.manaCost;
  if (mana < requiredMana) {
    showToast(`✦ Không đủ Mana cho ${meta.name}!`, 'warn', 1700);
    inputPhase = 'IDLE_DRAW';
    return false;
  }

  armedSpellId = spellId;
  inputPhase = 'ARMED_AIM';
  lastCastProgress = 0;

  if (typeof ndcX === 'number') lastNdcX = ndcX;
  if (typeof ndcY === 'number') lastNdcY = ndcY;

  player.setArmedSpellVisual(spell);
  audio.playRuneRecognized(spellId);

  const pt = raycastTarget(lastNdcX, lastNdcY);
  spells.setAimPreview(spellId, pt, true);
  updateCastBanner(0);
  return true;
}

function finishCastingCleanly() {
  debugForcedWorldPoint = null;
  audio.stopChargeLoop();
  spells.clearAimPreview();
  player.setHoldProgress(0, false);
  player.setArmedSpellVisual(null);
  armedSpellId = null;
  lastCastProgress = 0;
  inputPhase = 'IDLE_DRAW';
  updateCastBanner(0);
}

function cancelArmedSpell(silent = false) {
  if (inputPhase !== 'ARMED_AIM' && inputPhase !== 'HOLD_CASTING') return;
  debugForcedWorldPoint = null;
  audio.stopChargeLoop();
  spells.cancelHold?.();
  spells.clearAimPreview();
  player.setHoldProgress(0, false);
  player.setArmedSpellVisual(null);
  armedSpellId = null;
  lastCastProgress = 0;
  inputPhase = 'IDLE_DRAW';
  updateCastBanner(0);
  if (!silent) {
    showToast('Đã hủy ấn chú', 'default', 1100);
  }
}

function handleRuneRecognized(spellIdOrObj, _score, _source) {
  const spellId = typeof spellIdOrObj === 'string' ? spellIdOrObj : spellIdOrObj?.spellId || spellIdOrObj?.id;
  if (!spellId) return;
  armSpell(spellId, lastNdcX, lastNdcY);
}

function handleRuneFailed(reason) {
  if (gameState !== 'PLAYING' || inputPhase !== 'IDLE_DRAW') return;
  audio.playRuneFail();
  const msg = typeof reason === 'string' && reason.length > 0 ? reason : 'Ấn chú chưa khớp — thử vẽ lại hoặc xem Sổ Ấn Chú!';
  showToast(msg, 'warn', 1500);
}

function handleAimMove(ndcX, ndcY) {
  if (typeof ndcX === 'number') lastNdcX = ndcX;
  if (typeof ndcY === 'number') lastNdcY = ndcY;
  if (gameState !== 'PLAYING' || !armedSpellId) return;
  if (inputPhase === 'ARMED_AIM') {
    const pt = raycastTarget(lastNdcX, lastNdcY);
    spells.setAimPreview(armedSpellId, pt, true);
  }
}

function handleHoldStart(ndcX, ndcY) {
  if (gameState !== 'PLAYING' || inputPhase !== 'ARMED_AIM' || !armedSpellId) return;
  if (typeof ndcX === 'number') lastNdcX = ndcX;
  if (typeof ndcY === 'number') lastNdcY = ndcY;
  const pt = raycastTarget(lastNdcX, lastNdcY);
  inputPhase = 'HOLD_CASTING';
  lastCastProgress = 0;
  spells.beginHold(armedSpellId, pt);
  audio.startChargeLoop(armedSpellId);
  updateCastBanner(0);
}

function handleHoldEnd(ndcX, ndcY) {
  if (gameState !== 'PLAYING' || inputPhase !== 'HOLD_CASTING' || !armedSpellId) return;
  if (typeof ndcX === 'number') lastNdcX = ndcX;
  if (typeof ndcY === 'number') lastNdcY = ndcY;
  const pt = raycastTarget(lastNdcX, lastNdcY);
  const meta = getSpellMeta(armedSpellId);
  audio.stopChargeLoop();
  spells.releaseHold(pt, consumeMana);
  const recoil = meta.id === 'explosion' ? 0.95 : meta.mode === 'channel' ? 0.35 : 0.6;
  player.triggerCastRecoil(recoil);
  finishCastingCleanly();
}

function updateHandStatus(statusText, isError = false) {
  if (!handStatusEl) return;
  handStatusEl.textContent = statusText || 'Giơ ngón trỏ: Vẽ • Xòe tay: Nhận • Chụm/Nắm: Giữ bắn';
  handStatusEl.style.color = isError ? '#fca5a5' : '#ffe082';
}

function handleHandStateChange(state) {
  if (typeof state === 'string') {
    updateHandStatus(state, false);
    return;
  }
  if (!state || typeof state !== 'object') return;
  const isErr = Boolean(state.error);
  const text = state.error || state.statusText || '';
  updateHandStatus(text, isErr);
  if (state.enabled) {
    handTrackingActive = true;
    btnHand.classList.add('active');
    webcamPanel.classList.remove('hidden');
  } else if (!state.loading) {
    handTrackingActive = false;
    btnHand.classList.remove('active');
    if (state.error) {
      showToast(state.error, 'warn', 2600);
    }
  }
}

const input = createRuneAndHandInput({
  canvasEl: runeCanvas,
  webcamVideoEl: webcamVideo,
  webcamCanvasEl: webcamCanvas,
  getInputPhase: () => inputPhase,
  onDrawSoundTick: (speedNorm) => audio.playDrawTick(speedNorm),
  onRuneRecognized: handleRuneRecognized,
  onRuneRejected: (_pts, _source) => handleRuneFailed(),
  onAimMove: handleAimMove,
  onHoldStart: handleHoldStart,
  onHoldEnd: handleHoldEnd,
  onCancelRequest: () => cancelArmedSpell(false),
  onCameraDrag: (dYaw, dPitch) => {
    lastInputRotateTs = performance.now();
    if (gameState === 'PLAYING') {
      player.rotateLook(dYaw, dPitch);
    }
  },
  onHandStateChange: handleHandStateChange,
});

// Build Bottom Spell Bar & Guide Modal from SPELL_CATALOG
function buildSpellUI() {
  spellBarEl.innerHTML = '';
  guideGrid.innerHTML = '';
  spellCardElements.clear();

  SPELL_CATALOG.forEach((spell, idx) => {
    const meta = getSpellMeta(spell);
    const keyNum = idx + 1;
    const svgHtml = createSpellSvgHtml(spell);

    // Bottom Spell Card
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'spell-card';
    card.style.setProperty('--spell-color', meta.color);
    card.title = `${meta.name} (${meta.manaCost} Mana) — Bấm để chiếu nét vẽ mẫu`;
    card.innerHTML = `
      <span class="spell-key">${keyNum}</span>
      <span class="spell-mana">${meta.manaCost}</span>
      ${svgHtml}
      <span class="spell-name">${meta.name}</span>
      <div class="spell-cd-overlay"></div>
    `;
    card.addEventListener('click', () => {
      audio.unlock();
      input.flashTemplateGuide(meta.id);
      if (quickcastEnabled && gameState === 'PLAYING') {
        armSpell(meta.id, lastNdcX, lastNdcY);
      } else {
        showToast(`✦ Chiếu mẫu: ${meta.name}`, 'arcane', 1400);
      }
    });
    spellBarEl.appendChild(card);
    spellCardElements.set(meta.id, {
      card,
      cdOverlay: card.querySelector('.spell-cd-overlay'),
      manaCost: meta.manaCost,
      mode: meta.mode,
    });

    // Grimoire Guide Item
    const item = document.createElement('div');
    item.className = 'guide-item';
    const modeLabel = meta.mode === 'channel' ? 'Duy trì (Channel)' : 'Tụ lực (Charge)';
    item.innerHTML = `
      <div class="guide-item-head">
        <div class="guide-svg-box">${svgHtml}</div>
        <div>
          <div class="guide-spell-title">${keyNum}. ${meta.name}</div>
          <div class="guide-anime">${meta.anime}</div>
        </div>
      </div>
      <div class="guide-badges">
        <span class="g-badge">${modeLabel}</span>
        <span class="g-badge">Mana: ${meta.manaCost}</span>
        <span class="g-badge">Hồi: ${meta.cooldown}s</span>
      </div>
      <div class="guide-desc">${meta.desc}</div>
      <button type="button" class="btn-flash-guide">✦ Chiếu mẫu lên màn hình</button>
    `;
    const flashBtn = item.querySelector('.btn-flash-guide');
    flashBtn.addEventListener('click', () => {
      audio.unlock();
      guideModal.classList.add('hidden');
      input.flashTemplateGuide(meta.id);
      showToast(`✦ Đang chiếu mẫu ấn chú: ${meta.name}`, 'arcane', 1800);
    });
    guideGrid.appendChild(item);
  });
}

buildSpellUI();

function handleGateAttack(dmg) {
  if (gameState !== 'PLAYING') return;
  const amount = Math.max(1, Number(dmg) || 25);
  gateHp = Math.max(0, gateHp - amount);
  world.damageGateVisual(gateHp / maxGateHp);
  player.addCameraShake(Math.min(0.85, 0.25 + amount / 120));
  audio.playGateHit();
  flashGateDamageVignette();

  if (gateHp <= 0) {
    triggerGameOver();
  }
}

function triggerGameOver() {
  gameState = 'GAMEOVER';
  cancelArmedSpell(true);
  player.setEdgePan(0, 0, false);

  if (score > highScore) {
    highScore = score;
    try {
      localStorage.setItem('mrw_highscore', String(highScore));
    } catch {
      // Ignore storage quota errors
    }
  }

  goWaveEl.textContent = String(wave);
  goScoreEl.textContent = score.toLocaleString('vi-VN');
  goHighscoreEl.textContent = highScore.toLocaleString('vi-VN');
  goKillsEl.textContent = String(kills);

  gameoverOverlay.classList.remove('hidden');
}

function startGame() {
  audio.unlock();
  startOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  guideModal.classList.add('hidden');

  gateHp = maxGateHp;
  mana = maxMana;
  score = 0;
  kills = 0;
  combo = 0;
  comboTimer = 0;
  wave = 1;
  inWaveTransition = false;
  waveTransitionTimer = 0;
  armedSpellId = null;
  lastCastProgress = 0;
  inputPhase = 'IDLE_DRAW';

  world.camera.position.set(0, 13.3, -0.7);
  world.damageGateVisual(1);
  world.setSkyMood(0.1);

  player.reset();
  player.setArmedSpellVisual(null);
  player.setHoldProgress(0, false);
  monsters.reset();
  spells.reset();
  spells.clearAimPreview();
  audio.stopChargeLoop();

  monsters.startWave(1);
  lastRemainingCount = monsters.getRemainingCount();
  audio.playWaveHorn(false);
  gameState = 'PLAYING';

  updateCastBanner(0);
  updateHUD();
  showToast('⚔ ĐỢT 1 — BẢO VỆ CỔNG THÀNH!', 'arcane', 2400);
}

function updateHUD() {
  const hpPct = Math.max(0, Math.min(100, (gateHp / maxGateHp) * 100));
  gateHpFill.style.width = `${hpPct.toFixed(1)}%`;
  gateHpText.textContent = `${Math.ceil(gateHp)} / ${maxGateHp}`;

  const manaPct = Math.max(0, Math.min(100, (mana / maxMana) * 100));
  manaFill.style.width = `${manaPct.toFixed(1)}%`;
  manaText.textContent = `${Math.floor(mana)} / ${maxMana}`;

  waveBadge.textContent = `ĐỢT ${wave}`;
  remainingCountEl.textContent = String(monsters.getRemainingCount());
  scoreValueEl.textContent = score.toLocaleString('vi-VN');
  const mult = Math.min(4, 1 + Math.floor(combo / 5) * 0.5);
  comboValueEl.textContent = combo > 0 ? `${combo} (x${mult.toFixed(1)})` : 'x1';

  const boss = monsters.getActiveBoss();
  if (boss && boss.hp > 0) {
    bossBar.classList.remove('hidden');
    const maxB = boss.maxHp || boss.hp || 1;
    const bPct = Math.max(0, Math.min(100, (boss.hp / maxB) * 100));
    bossNameEl.textContent = (boss.name || 'ĐẠI ÁC QUỶ CÔNG THÀNH').toUpperCase();
    bossHpFill.style.width = `${bPct.toFixed(1)}%`;
    bossHpText.textContent = `${Math.ceil(boss.hp)} / ${Math.ceil(maxB)}`;
  } else {
    bossBar.classList.add('hidden');
  }

  const cds = spells.getCooldowns() || {};
  for (const [id, entry] of spellCardElements.entries()) {
    const cd = Number(cds[id]) || 0;
    const isArmed = armedSpellId === id && (inputPhase === 'ARMED_AIM' || inputPhase === 'HOLD_CASTING');
    const minReq = entry.mode === 'channel' ? 10 : entry.manaCost;

    entry.card.classList.toggle('armed', isArmed);
    entry.card.classList.toggle('low-mana', mana < minReq);
    entry.card.classList.toggle('on-cd', cd > 0.05);
    entry.cdOverlay.textContent = cd > 0.05 ? `${cd.toFixed(1)}s` : '';
  }
}

// UI Button Handlers
btnStart.addEventListener('click', startGame);
btnRestart.addEventListener('click', startGame);

btnGuide.addEventListener('click', () => {
  audio.unlock();
  guideModal.classList.toggle('hidden');
});

btnCloseGuide.addEventListener('click', () => {
  guideModal.classList.add('hidden');
});

guideModal.addEventListener('click', (e) => {
  if (e.target === guideModal) {
    guideModal.classList.add('hidden');
  }
});

btnQuickcast.addEventListener('click', () => {
  audio.unlock();
  quickcastEnabled = !quickcastEnabled;
  btnQuickcast.classList.toggle('active', quickcastEnabled);
  showToast(
    quickcastEnabled ? '⚡ Bật chọn nhanh Phím 1–8 & Click thẻ' : '⚡ Tắt chế độ chọn nhanh',
    'arcane',
    1800
  );
});

btnMute.addEventListener('click', () => {
  audio.unlock();
  const nextMuted = !audio.isMuted();
  audio.setMuted(nextMuted);
  btnMute.textContent = nextMuted ? '🔇 Tắt' : '🔊 Âm';
  btnMute.classList.toggle('active', nextMuted);
});

btnFullscreen?.addEventListener('click', () => {
  audio.unlock();
  try {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  } catch {
    // ignore
  }
});

btnCancelCast?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  cancelArmedSpell(false);
});

// Mobile Look Thumbpad (one-handed camera rotation + continuous rim velocity)
let lookPadPointerId = null;
let lookPadStartX = 0;
let lookPadStartY = 0;
let lookPadLastX = 0;
let lookPadLastY = 0;
let lookPadVelYaw = 0;
let lookPadVelPitch = 0;

if (mobileLookPad) {
  const MAX_PAD_R = 28;
  const resetLookPad = () => {
    lookPadPointerId = null;
    lookPadVelYaw = 0;
    lookPadVelPitch = 0;
    mobileLookPad.classList.remove('active');
    if (mobileLookKnob) {
      mobileLookKnob.style.transform = 'translate(0px, 0px)';
    }
  };

  mobileLookPad.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    audio.unlock();
    lookPadPointerId = e.pointerId;
    const rect = mobileLookPad.getBoundingClientRect();
    lookPadStartX = rect.left + rect.width * 0.5;
    lookPadStartY = rect.top + rect.height * 0.5;
    lookPadLastX = e.clientX;
    lookPadLastY = e.clientY;
    mobileLookPad.classList.add('active');
    try {
      mobileLookPad.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  });

  mobileLookPad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== lookPadPointerId) return;
    e.stopPropagation();
    e.preventDefault();
    const dx = e.clientX - lookPadLastX;
    const dy = e.clientY - lookPadLastY;
    lookPadLastX = e.clientX;
    lookPadLastY = e.clientY;

    let ox = e.clientX - lookPadStartX;
    let oy = e.clientY - lookPadStartY;
    const dist = Math.hypot(ox, oy);
    if (dist > MAX_PAD_R) {
      ox = (ox / dist) * MAX_PAD_R;
      oy = (oy / dist) * MAX_PAD_R;
    }
    if (mobileLookKnob) {
      mobileLookKnob.style.transform = `translate(${ox}px, ${oy}px)`;
    }

    if (gameState === 'PLAYING') {
      player.rotateLook(-dx * 0.0055, -dy * 0.0045);
      lookPadVelYaw = (-ox / MAX_PAD_R) * 1.45;
      lookPadVelPitch = (-oy / MAX_PAD_R) * 0.95;
    }
  });

  mobileLookPad.addEventListener('pointerup', (e) => {
    if (e.pointerId !== lookPadPointerId) return;
    e.stopPropagation();
    try {
      mobileLookPad.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    resetLookPad();
  });

  mobileLookPad.addEventListener('pointercancel', (e) => {
    if (e.pointerId !== lookPadPointerId) return;
    resetLookPad();
  });
}

btnHand.addEventListener('click', async () => {
  audio.unlock();
  const currentlyOn = input.isHandTrackingEnabled?.() ?? handTrackingActive;
  if (currentlyOn) {
    input.disableHandTracking?.();
    handTrackingActive = false;
    btnHand.classList.remove('active');
    webcamPanel.classList.add('hidden');
    showToast('✋ Đã tắt Camera Vẽ Tay', 'default', 1600);
  } else {
    webcamPanel.classList.remove('hidden');
    updateHandStatus('Đang khởi động camera & MediaPipe...');
    try {
      await input.enableHandTracking?.();
      if (input.isHandTrackingEnabled?.()) {
        handTrackingActive = true;
        btnHand.classList.add('active');
        showToast('✋ Camera Vẽ Tay đã sẵn sàng!', 'arcane', 2000);
      } else {
        handTrackingActive = false;
        btnHand.classList.remove('active');
      }
    } catch (err) {
      handTrackingActive = false;
      btnHand.classList.remove('active');
      updateHandStatus('Không mở được Camera — dùng chuột để vẽ ấn!', true);
      showToast('Không thể truy cập Webcam!', 'warn', 2400);
    }
  }
});

// Right-Click Drag Fallback & Cancel Aim on Rune Canvas
let rightDragActive = false;
let rightDragDownX = 0;
let rightDragDownY = 0;
let rightDragPrevX = 0;
let rightDragPrevY = 0;
let rightDragMoved = false;

runeCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

runeCanvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  if (e.button === 2) {
    rightDragActive = true;
    rightDragDownX = e.clientX;
    rightDragDownY = e.clientY;
    rightDragPrevX = e.clientX;
    rightDragPrevY = e.clientY;
    rightDragMoved = false;
  }
});

window.addEventListener('pointermove', (e) => {
  const rect = runeCanvas.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    lastNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    lastNdcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  if (rightDragActive && (e.buttons & 2)) {
    const dx = e.clientX - rightDragPrevX;
    const dy = e.clientY - rightDragPrevY;
    rightDragPrevX = e.clientX;
    rightDragPrevY = e.clientY;
    if (Math.hypot(e.clientX - rightDragDownX, e.clientY - rightDragDownY) > 6) {
      rightDragMoved = true;
    }
    if (gameState === 'PLAYING' && performance.now() - lastInputRotateTs > 20) {
      player.rotateLook(-dx * 0.0032, -dy * 0.0024);
    }
  }
});

window.addEventListener('pointerup', (e) => {
  if (e.button === 2 && rightDragActive) {
    rightDragActive = false;
    if (!rightDragMoved && gameState === 'PLAYING' && (inputPhase === 'ARMED_AIM' || inputPhase === 'HOLD_CASTING')) {
      cancelArmedSpell(false);
    }
  }
});

// Keyboard Controls (WASD/Arrows, Esc, Space, 1..8)
const digitHoldTimers = new Map();

window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (!guideModal.classList.contains('hidden')) {
      guideModal.classList.add('hidden');
      return;
    }
    if (gameState === 'PLAYING') {
      cancelArmedSpell(false);
    }
    return;
  }

  if (gameState === 'PLAYING') {
    player.setKeyState(e.code, true);
  }

  if (e.code === 'Space' && gameState === 'PLAYING' && !e.repeat) {
    e.preventDefault();
    if (inputPhase === 'ARMED_AIM') {
      handleHoldStart(lastNdcX, lastNdcY);
    }
    return;
  }

  const digitMatch = e.code.match(/^Digit([1-8])$/);
  if (digitMatch && gameState === 'PLAYING' && !e.repeat) {
    const idx = Number(digitMatch[1]) - 1;
    const spell = SPELL_CATALOG[idx];
    if (!spell) return;

    if (quickcastEnabled) {
      armSpell(spell.id, lastNdcX, lastNdcY);
    } else {
      const timer = setTimeout(() => {
        digitHoldTimers.delete(e.code);
        armSpell(spell.id, lastNdcX, lastNdcY);
      }, 240);
      digitHoldTimers.set(e.code, timer);
    }
  }
});

window.addEventListener('keyup', (e) => {
  player.setKeyState(e.code, false);

  if (e.code === 'Space' && gameState === 'PLAYING' && inputPhase === 'HOLD_CASTING') {
    handleHoldEnd(lastNdcX, lastNdcY);
  }

  const timer = digitHoldTimers.get(e.code);
  if (timer) {
    clearTimeout(timer);
    digitHoldTimers.delete(e.code);
  }
});

// Window Resize
window.addEventListener('resize', () => {
  world.resize();
  input.resize?.();
});

// Main RAF Loop
let prevTime = performance.now();
let elapsed = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
  prevTime = now;
  elapsed += dt;

  if (gameState === 'TITLE') {
    world.camera.position.set(
      Math.sin(elapsed * 0.35) * 0.55,
      13.3 + Math.sin(elapsed * 0.55) * 0.14,
      -0.7
    );
    world.camera.lookAt(Math.sin(elapsed * 0.22) * 1.4, 4.2, -32);
    world.setSkyMood(0.15 + 0.08 * Math.sin(elapsed * 0.4));
    world.update(dt, elapsed);
    input.update?.(dt, elapsed);
  } else if (gameState === 'PLAYING') {
    mana = Math.min(maxMana, mana + 14 * dt);

    if (combo > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        combo = 0;
      }
    }

    const edgePanOn = inputPhase === 'ARMED_AIM' || inputPhase === 'HOLD_CASTING';
    player.setEdgePan(lastNdcX, lastNdcY, edgePanOn);
    if (Math.abs(lookPadVelYaw) > 0.14 || Math.abs(lookPadVelPitch) > 0.14) {
      player.rotateLook(lookPadVelYaw * dt, lookPadVelPitch * dt);
    }
    player.update(dt, elapsed);

    if (inputPhase === 'HOLD_CASTING' && armedSpellId) {
      const pt = raycastTarget(lastNdcX, lastNdcY);
      const spell = SPELL_MAP[armedSpellId];
      const res = spells.updateHold(dt, pt, mana, consumeMana) || {};
      lastCastProgress = Math.max(0, Math.min(1, res.progress ?? lastCastProgress));
      player.setHoldProgress(lastCastProgress, spell?.mode === 'channel');
      audio.updateChargeLoop(lastCastProgress);
      updateCastBanner(lastCastProgress);

      if (res.completed) {
        finishCastingCleanly();
      }
    }

    monsters.update(dt, elapsed, world.gatePosition, handleGateAttack);
    spells.update(dt, elapsed);

    const currentRemaining = monsters.getRemainingCount();
    if (currentRemaining < lastRemainingCount) {
      const newlyKilled = lastRemainingCount - currentRemaining;
      kills += newlyKilled;
      combo += newlyKilled;
      comboTimer = 4.5;
      const mult = Math.min(4, 1 + Math.floor(combo / 5) * 0.5);
      score += Math.round(newlyKilled * (100 + wave * 25) * mult);
      mana = Math.min(maxMana, mana + newlyKilled * 8);
      lastRemainingCount = currentRemaining;
    }

    if (monsters.isWaveCleared() && !inWaveTransition) {
      inWaveTransition = true;
      waveTransitionTimer = 2.8;
      showToast(`✨ Hoàn thành Đợt ${wave}! Hồi +80 HP Cổng Thành`, 'arcane', 2600);
    }

    if (inWaveTransition) {
      waveTransitionTimer -= dt;
      if (waveTransitionTimer <= 0) {
        inWaveTransition = false;
        wave += 1;
        gateHp = Math.min(maxGateHp, gateHp + 80);
        world.damageGateVisual(gateHp / maxGateHp);
        monsters.startWave(wave);
        lastRemainingCount = monsters.getRemainingCount();
        const isBoss = wave % 5 === 0;
        audio.playWaveHorn(isBoss);
        showToast(
          isBoss ? `☠ ĐỢT ${wave}: BOSS ĐẠI ÁC QUỶ XUẤT HIỆN!` : `⚔ ĐỢT ${wave} BẮT ĐẦU!`,
          isBoss ? 'warn' : 'arcane',
          3200
        );
      }
    }

    const activeBoss = monsters.getActiveBoss();
    const bossFactor = activeBoss ? 0.85 : Math.min(0.6, (wave - 1) * 0.08);
    const lowHpFactor = gateHp < maxGateHp * 0.3 ? 0.9 : 0;
    world.setSkyMood(Math.max(bossFactor, lowHpFactor));

    world.update(dt, elapsed);
    input.update?.(dt, elapsed);
    updateHUD();
  } else {
    // GAMEOVER
    world.update(dt, elapsed);
    input.update?.(dt, elapsed);
  }

  if (world.composer) {
    world.composer.render();
  } else {
    world.renderer.render(world.scene, world.camera);
  }
}

requestAnimationFrame(animate);

// Debug / Automated QA Hook
window.__GAME_DEBUG__ = {
  getState: () => ({
    gameState,
    inputPhase,
    armedSpellId,
    wave,
    gateHp,
    maxGateHp,
    mana,
    maxMana,
    score,
    kills,
    aliveCount: monsters.getAliveMonsters().length,
    remainingCount: monsters.getRemainingCount(),
    look: player.getLookAngles(),
    cooldowns: spells.getCooldowns(),
    monsters: monsters.getAliveMonsters().map((m) => ({
      id: m.id,
      type: m.type,
      hp: m.hp,
      x: m.position.x,
      y: m.position.y,
      z: m.position.z,
    })),
  }),
  startGame: () => startGame(),
  rotateCamera: (dYaw, dPitch) => player.rotateLook(dYaw, dPitch),
  drawSyntheticRune: (spellId) => {
    const pts = input.getTemplatePoints?.(spellId);
    if (!pts) return null;
    const res = input.recognizePoints?.(pts);
    const matchedId = typeof res === 'string' ? res : res?.spellId || res?.id;
    if (matchedId && gameState === 'PLAYING') {
      armSpell(matchedId, lastNdcX, lastNdcY);
    }
    return res;
  },
  testRecognizeAndCast: (spellId, targetPosOrNdc, holdMs = 600) => {
    if (gameState !== 'PLAYING') startGame();
    const armed = armSpell(spellId, 0, 0);
    if (!armed) {
      return Promise.resolve({ ok: false, reason: 'Could not arm spell' });
    }

    let targetVec;
    if (targetPosOrNdc && typeof targetPosOrNdc.x === 'number' && typeof targetPosOrNdc.z === 'number') {
      targetVec = new THREE.Vector3(targetPosOrNdc.x, targetPosOrNdc.y ?? 0.5, targetPosOrNdc.z);
      debugForcedWorldPoint = targetVec.clone();
      lastWorldPoint.copy(targetVec);
    } else if (targetPosOrNdc && typeof targetPosOrNdc.ndcX === 'number') {
      debugForcedWorldPoint = null;
      lastNdcX = targetPosOrNdc.ndcX;
      lastNdcY = targetPosOrNdc.ndcY ?? 0;
      targetVec = raycastTarget(lastNdcX, lastNdcY).clone();
    } else {
      const alive = monsters.getAliveMonsters();
      if (alive.length > 0) {
        targetVec = alive[0].position.clone();
      } else {
        targetVec = new THREE.Vector3(0, 0.5, -24);
      }
      debugForcedWorldPoint = targetVec.clone();
      lastWorldPoint.copy(targetVec);
    }

    const projected = targetVec.clone().project(world.camera);
    lastNdcX = projected.x;
    lastNdcY = projected.y;

    inputPhase = 'HOLD_CASTING';
    spells.beginHold(spellId, targetVec);
    audio.startChargeLoop(spellId);

    return new Promise((resolve) => {
      setTimeout(() => {
        if (inputPhase === 'HOLD_CASTING' && armedSpellId === spellId) {
          handleHoldEnd(lastNdcX, lastNdcY);
        }
        resolve({
          ok: true,
          spellId,
          target: { x: targetVec.x, y: targetVec.y, z: targetVec.z },
        });
      }, Math.max(50, Number(holdMs) || 600));
    });
  },
  getSpellIds: () => SPELL_CATALOG.map((s) => s.id),
  flashGuide: (spellId) => input.flashTemplateGuide(spellId),
  forceNextWave: () => {
    if (gameState !== 'PLAYING') startGame();
    inWaveTransition = false;
    wave += 1;
    monsters.startWave(wave);
    lastRemainingCount = monsters.getRemainingCount();
    const isBoss = wave % 5 === 0;
    audio.playWaveHorn(isBoss);
    updateHUD();
    return wave;
  },
};
