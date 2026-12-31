import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function createStoneTextures() {
  const size = 512;
  const diffCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const dCtx = diffCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = createRng(1337);

  // Mortar base
  dCtx.fillStyle = '#242228';
  dCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#1d1d1d';
  bCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    let x = (r % 2) * -32;
    while (x < size) {
      const w = 56 + Math.floor(rand() * 44);
      const pad = 4;
      const bx = x + pad;
      const by = y + pad;
      const bw = w - pad * 2;
      const bh = rowH - pad * 2;

      const base = 66 + Math.floor(rand() * 34);
      const warm = Math.floor(rand() * 10);
      dCtx.fillStyle = `rgb(${base + warm}, ${base + 2}, ${base + 8})`;
      dCtx.fillRect(bx, by, bw, bh);

      // Bevel highlight & shadow
      dCtx.fillStyle = 'rgba(210, 200, 190, 0.14)';
      dCtx.fillRect(bx, by, bw, 4);
      dCtx.fillRect(bx, by, 4, bh);
      dCtx.fillStyle = 'rgba(10, 10, 14, 0.35)';
      dCtx.fillRect(bx, by + bh - 4, bw, 4);
      dCtx.fillRect(bx + bw - 4, by, 4, bh);

      const bVal = 135 + Math.floor(rand() * 75);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(bx, by, bw, bh);

      // Grit speckles
      for (let i = 0; i < 18; i++) {
        const sx = bx + rand() * bw;
        const sy = by + rand() * bh;
        const sr = 1 + rand() * 3.5;
        dCtx.fillStyle = rand() > 0.5 ? 'rgba(20,18,24,0.28)' : 'rgba(180,175,168,0.12)';
        dCtx.fillRect(sx, sy, sr, sr);
        bCtx.fillStyle = rand() > 0.5 ? 'rgba(60,60,60,0.4)' : 'rgba(235,235,235,0.28)';
        bCtx.fillRect(sx, sy, sr, sr);
      }

      // Moss patches near mortar seams
      if (rand() > 0.52) {
        const mx = bx + rand() * Math.max(4, bw - 14);
        const my = by + (rand() > 0.5 ? 0 : bh - 10);
        const mw = 8 + rand() * 18;
        const mh = 5 + rand() * 10;
        dCtx.fillStyle = `rgba(${34 + Math.floor(rand() * 18)}, ${58 + Math.floor(rand() * 24)}, 28, 0.55)`;
        dCtx.fillRect(mx, my, mw, mh);
      }

      x += w;
    }
  }

  const map = new THREE.CanvasTexture(diffCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

function createCobbleTextures() {
  const size = 512;
  const diffCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const dCtx = diffCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = createRng(4242);

  dCtx.fillStyle = '#1e1c21';
  dCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#1a1a1a';
  bCtx.fillRect(0, 0, size, size);

  const cols = 10;
  const rows = 10;
  const cw = size / cols;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jitterX = (rand() - 0.5) * 6;
      const jitterY = (rand() - 0.5) * 6;
      const cx = (c + 0.5) * cw + jitterX + (r % 2 ? cw * 0.25 : 0);
      const cy = (r + 0.5) * ch + jitterY;
      const rx = cw * (0.37 + rand() * 0.08);
      const ry = ch * (0.36 + rand() * 0.08);
      const shade = 58 + Math.floor(rand() * 34);

      dCtx.save();
      dCtx.translate(cx % size, cy % size);
      dCtx.beginPath();
      dCtx.ellipse(0, 0, rx, ry, (rand() - 0.5) * 0.3, 0, Math.PI * 2);
      dCtx.fillStyle = `rgb(${shade + 4}, ${shade + 2}, ${shade + 7})`;
      dCtx.fill();
      dCtx.strokeStyle = 'rgba(200,195,185,0.12)';
      dCtx.lineWidth = 2;
      dCtx.stroke();
      dCtx.restore();

      bCtx.save();
      bCtx.translate(cx % size, cy % size);
      bCtx.beginPath();
      bCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      const bv = 150 + Math.floor(rand() * 75);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fill();
      bCtx.restore();
    }
  }

  const map = new THREE.CanvasTexture(diffCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createOakGateTextures() {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rand = createRng(9001);

  ctx.fillStyle = '#2c1c12';
  ctx.fillRect(0, 0, size, size);

  const planks = 8;
  const pw = size / planks;
  for (let i = 0; i < planks; i++) {
    const x = i * pw;
    const tone = 38 + Math.floor(rand() * 18);
    ctx.fillStyle = `rgb(${tone + 18}, ${tone + 5}, ${tone - 6})`;
    ctx.fillRect(x + 2, 0, pw - 4, size);

    // Wood grain streaks
    for (let g = 0; g < 35; g++) {
      const gx = x + 4 + rand() * (pw - 8);
      const gy = rand() * size;
      const gh = 30 + rand() * 120;
      ctx.fillStyle = rand() > 0.4 ? 'rgba(18, 10, 5, 0.35)' : 'rgba(110, 74, 44, 0.16)';
      ctx.fillRect(gx, gy, 2, gh);
    }
  }

  // Horizontal forged iron straps with rivets
  const bandYs = [64, 210, 360, 468];
  for (const by of bandYs) {
    ctx.fillStyle = '#24272e';
    ctx.fillRect(0, by, size, 28);
    ctx.fillStyle = 'rgba(160, 175, 195, 0.18)';
    ctx.fillRect(0, by + 2, size, 4);
    ctx.fillStyle = 'rgba(8, 8, 12, 0.55)';
    ctx.fillRect(0, by + 23, size, 5);

    for (let i = 0; i < planks; i++) {
      const rx = i * pw + pw * 0.5;
      const ry = by + 14;
      ctx.beginPath();
      ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#535a66';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(rx - 1.5, ry - 1.5, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#9aa4b2';
      ctx.fill();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function createGroundTexture() {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rand = createRng(7711);

  ctx.fillStyle = '#1c2419';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * 14;
    const pick = rand();
    if (pick < 0.45) {
      ctx.fillStyle = 'rgba(32, 44, 26, 0.35)';
    } else if (pick < 0.8) {
      ctx.fillStyle = 'rgba(26, 22, 18, 0.32)';
    } else {
      ctx.fillStyle = 'rgba(46, 56, 32, 0.25)';
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoadTexture() {
  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const rand = createRng(5522);

  ctx.fillStyle = '#2d241c';
  ctx.fillRect(0, 0, size, size);

  // Wheel ruts & muddy churned earth
  ctx.fillStyle = 'rgba(18, 13, 10, 0.45)';
  ctx.fillRect(110, 0, 52, size);
  ctx.fillRect(350, 0, 52, size);

  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 3 + rand() * 10;
    const h = 4 + rand() * 14;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(58, 46, 34, 0.35)' : 'rgba(22, 17, 14, 0.38)';
    ctx.fillRect(x, y, w, h);
  }

  // Scattered pebbles
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.5 + rand() * 4;
    ctx.fillStyle = 'rgba(84, 78, 74, 0.45)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBannerTexture() {
  const w = 256;
  const h = 512;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Tattered swallowtail crimson banner shape
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(w - 8, 8);
  ctx.lineTo(w - 14, h - 75);
  ctx.lineTo(w * 0.76, h - 22);
  ctx.lineTo(w * 0.62, h - 92);
  ctx.lineTo(w * 0.5, h - 14);
  ctx.lineTo(w * 0.36, h - 86);
  ctx.lineTo(w * 0.22, h - 28);
  ctx.lineTo(14, h - 82);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#6e111b');
  grad.addColorStop(0.65, '#4b0b13');
  grad.addColorStop(1, '#2a070c');
  ctx.fillStyle = grad;
  ctx.fill();

  // Gold border
  ctx.strokeStyle = '#c89b3c';
  ctx.lineWidth = 10;
  ctx.stroke();

  // Royal Warden Rune Emblem
  ctx.save();
  ctx.translate(w / 2, 185);
  ctx.strokeStyle = '#e2b857';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(32, 0);
  ctx.lineTo(0, 44);
  ctx.lineTo(-32, 0);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.lineTo(0, 68);
  ctx.moveTo(-48, 0);
  ctx.lineTo(48, 0);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyDome() {
  const geo = new THREE.SphereGeometry(390, 32, 24);
  const uniforms = {
    uTime: { value: 0 },
    uMood: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uMood;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, -0.2, 1.0);

        // Normal medieval dusk palette
        vec3 zenithCalm = vec3(0.055, 0.045, 0.13);
        vec3 midCalm = vec3(0.19, 0.11, 0.24);
        vec3 horizonCalm = vec3(0.56, 0.24, 0.16);

        // Dramatic storm/ultimate mood palette
        vec3 zenithStorm = vec3(0.025, 0.015, 0.06);
        vec3 midStorm = vec3(0.11, 0.035, 0.14);
        vec3 horizonStorm = vec3(0.28, 0.07, 0.10);

        vec3 zenith = mix(zenithCalm, zenithStorm, uMood);
        vec3 mid = mix(midCalm, midStorm, uMood);
        vec3 horizon = mix(horizonCalm, horizonStorm, uMood);

        vec3 col = mix(horizon, mid, smoothstep(-0.02, 0.28, h));
        col = mix(col, zenith, smoothstep(0.22, 0.78, h));

        // Sunset glow toward -Z horizon
        vec3 sunDir = normalize(vec3(-0.28, 0.08, -0.95));
        float sunGlow = pow(max(dot(dir, sunDir), 0.0), 7.0);
        col += mix(vec3(0.62, 0.26, 0.09), vec3(0.32, 0.08, 0.18), uMood) * sunGlow * 0.75;

        // Pale veiled moon high-right
        vec3 moonDir = normalize(vec3(0.42, 0.44, -0.79));
        float moonDist = length(dir - moonDir);
        float moonDisc = smoothstep(0.055, 0.046, moonDist);
        float moonHalo = pow(max(dot(dir, moonDir), 0.0), 42.0) * 0.35;
        vec3 moonColor = mix(vec3(0.95, 0.88, 0.78), vec3(0.75, 0.35, 0.45), uMood);
        col += moonColor * (moonDisc * 0.65 + moonHalo) * (1.0 - uMood * 0.35);

        // Subtle high stars
        if (h > 0.18) {
          vec2 starUv = floor(dir.xz / max(0.25, dir.y) * 95.0);
          float st = hash(starUv);
          if (st > 0.992) {
            float twinkle = 0.55 + 0.45 * sin(uTime * 2.4 + st * 90.0);
            col += vec3(0.85, 0.88, 1.0) * smoothstep(0.18, 0.55, h) * twinkle * 0.55 * (1.0 - uMood * 0.7);
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

export function createWorld(containerEl) {
  const width = (containerEl && containerEl.clientWidth) || window.innerWidth;
  const height = (containerEl && containerEl.clientHeight) || window.innerHeight;

  const scene = new THREE.Scene();
  const baseFogColor = new THREE.Color(0x1b1221);
  const stormFogColor = new THREE.Color(0x0c0612);
  scene.fog = new THREE.FogExp2(baseFogColor.getHex(), 0.0066);

  const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 450);
  camera.position.set(0, 13.3, -0.7);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  if (containerEl) {
    containerEl.innerHTML = '';
    containerEl.appendChild(renderer.domElement);
  }

  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(width, height),
    0.72,
    0.42,
    0.80
  );
  const outputPass = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  // Sky
  const sky = createSkyDome();
  scene.add(sky.mesh);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0x8c70a8, 0x261d17, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffb48a, 1.55);
  sunLight.position.set(-46, 54, -90);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 260;
  sunLight.shadow.camera.left = -80;
  sunLight.shadow.camera.right = 80;
  sunLight.shadow.camera.top = 75;
  sunLight.shadow.camera.bottom = -45;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const moonFill = new THREE.DirectionalLight(0x6e85c9, 0.48);
  moonFill.position.set(40, 48, 35);
  scene.add(moonFill);

  // Procedural textures & shared materials
  const stoneTex = createStoneTextures();
  const cobbleTex = createCobbleTextures();
  const oakGateTex = createOakGateTextures();
  const groundTex = createGroundTexture();
  const roadTex = createRoadTexture();
  const bannerTex = createBannerTexture();

  const wallStoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex.map,
    bumpMap: stoneTex.bumpMap,
    bumpScale: 0.14,
    roughness: 0.88,
    metalness: 0.05,
  });
  // Clone repeats for large wall sections
  const wallStoneWideTex = stoneTex.map.clone();
  wallStoneWideTex.needsUpdate = true;
  wallStoneWideTex.repeat.set(6, 1.4);
  const wallStoneWideBump = stoneTex.bumpMap.clone();
  wallStoneWideBump.needsUpdate = true;
  wallStoneWideBump.repeat.set(6, 1.4);
  const wallMainMat = new THREE.MeshStandardMaterial({
    map: wallStoneWideTex,
    bumpMap: wallStoneWideBump,
    bumpScale: 0.15,
    roughness: 0.88,
    metalness: 0.05,
  });

  const cobbleRampartTex = cobbleTex.map.clone();
  cobbleRampartTex.needsUpdate = true;
  cobbleRampartTex.repeat.set(16, 1.5);
  const cobbleMat = new THREE.MeshStandardMaterial({
    map: cobbleRampartTex,
    bumpMap: cobbleTex.bumpMap,
    bumpScale: 0.09,
    roughness: 0.84,
    metalness: 0.06,
  });

  const darkSlateMat = new THREE.MeshStandardMaterial({
    color: 0x1b2733,
    roughness: 0.72,
    metalness: 0.18,
  });

  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f38,
    roughness: 0.45,
    metalness: 0.75,
  });

  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x3b2618,
    roughness: 0.88,
    metalness: 0.04,
  });

  const raycastMeshes = [];

  // === TERRAIN & BATTLEFIELD GROUND ===
  const groundGeo = new THREE.PlaneGeometry(340, 290, 24, 24);
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: 0.94,
    metalness: 0.02,
  });
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.position.set(0, 0, -92);
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);
  raycastMeshes.push(groundMesh);

  // Winding Siege Road (curved ribbon from z = -5 to z = -180)
  const roadSegments = 36;
  const roadGeo = new THREE.PlaneGeometry(10.5, 175, 4, roadSegments);
  roadGeo.rotateX(-Math.PI / 2);
  const rPos = roadGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const zLocal = rPos.getZ(i); // -87.5..+87.5
    const zWorld = zLocal - 92;
    // Straighten near gate and bridge (-5 to -42), wind gently further out
    const windMask = THREE.MathUtils.smoothstep(-zWorld, 42, 130);
    const curveX = Math.sin(zWorld * 0.045) * 9.5 * windMask;
    rPos.setX(i, rPos.getX(i) + curveX);
    // Avoid dipping through moat (-19..-37)
    const inMoat = zWorld < -19 && zWorld > -37;
    rPos.setY(i, inMoat ? -0.45 : 0.03);
  }
  roadGeo.computeVertexNormals();
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.92,
    metalness: 0.03,
  });
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.position.set(0, 0, -92);
  roadMesh.receiveShadow = true;
  scene.add(roadMesh);
  raycastMeshes.push(roadMesh);

  // === DARK MOAT (z = -28) & MEDIEVAL STONE ARCH BRIDGE ===
  const moatCutoutMat = new THREE.MeshStandardMaterial({
    color: 0x091319,
    roughness: 0.18,
    metalness: 0.65,
  });
  const moatWater = new THREE.Mesh(new THREE.PlaneGeometry(220, 17), moatCutoutMat);
  moatWater.rotation.x = -Math.PI / 2;
  moatWater.position.set(0, 0.015, -28);
  moatWater.receiveShadow = true;
  scene.add(moatWater);

  // Moat stone retaining banks
  const bankGeo = new THREE.BoxGeometry(220, 1.2, 1.2);
  const bankNear = new THREE.Mesh(bankGeo, wallStoneMat);
  bankNear.position.set(0, 0.25, -19.2);
  bankNear.receiveShadow = true;
  scene.add(bankNear);
  const bankFar = new THREE.Mesh(bankGeo, wallStoneMat);
  bankFar.position.set(0, 0.25, -36.8);
  bankFar.receiveShadow = true;
  scene.add(bankFar);

  // Stone Arch Bridge (x = -5.8..5.8, z = -19..-37)
  const bridgeGroup = new THREE.Group();
  const bridgeDeckGeo = new THREE.BoxGeometry(11.6, 0.6, 18.8);
  const bridgeDeck = new THREE.Mesh(bridgeDeckGeo, cobbleMat);
  bridgeDeck.position.set(0, 0.35, -28);
  bridgeDeck.receiveShadow = true;
  bridgeDeck.castShadow = true;
  bridgeGroup.add(bridgeDeck);
  raycastMeshes.push(bridgeDeck);

  // Arch curve stones + side low parapets
  const parapetGeo = new THREE.BoxGeometry(0.75, 1.15, 18.8);
  const parapetL = new THREE.Mesh(parapetGeo, wallStoneMat);
  parapetL.position.set(-5.45, 0.95, -28);
  parapetL.castShadow = true;
  parapetL.receiveShadow = true;
  bridgeGroup.add(parapetL);
  const parapetR = new THREE.Mesh(parapetGeo, wallStoneMat);
  parapetR.position.set(5.45, 0.95, -28);
  parapetR.castShadow = true;
  parapetR.receiveShadow = true;
  bridgeGroup.add(parapetR);

  for (const bx of [-5.45, 5.45]) {
    for (const bz of [-19.2, -28, -36.8]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.85, 1.15), wallStoneMat);
      post.position.set(bx, 1.25, bz);
      post.castShadow = true;
      bridgeGroup.add(post);
    }
  }
  scene.add(bridgeGroup);

  // === MAIN CASTLE WALL (x = -68..+68, rampart floor y = 11.5) ===
  const castleGroup = new THREE.Group();

  // Left and Right main wall bodies leaving central gate arch opening cleanly defined
  // Solid wall body behind/under ramparts: x = -68..68, height 11.5, z = -2.8..+2.2
  // Split around gate passage below y=8 so gatehouse arch looks solid from outside
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(63, 11.5, 5.0), wallMainMat);
  wallLeft.position.set(-36.5, 5.75, -0.3);
  wallLeft.castShadow = true;
  wallLeft.receiveShadow = true;
  castleGroup.add(wallLeft);
  raycastMeshes.push(wallLeft);

  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(63, 11.5, 5.0), wallMainMat);
  wallRight.position.set(36.5, 5.75, -0.3);
  wallRight.castShadow = true;
  wallRight.receiveShadow = true;
  castleGroup.add(wallRight);
  raycastMeshes.push(wallRight);

  // Center bridge wall above gate arch (x = -5..5, y = 7.5..11.5)
  const wallCenterTop = new THREE.Mesh(new THREE.BoxGeometry(10.4, 4.0, 5.0), wallStoneMat);
  wallCenterTop.position.set(0, 9.5, -0.3);
  wallCenterTop.castShadow = true;
  wallCenterTop.receiveShadow = true;
  castleGroup.add(wallCenterTop);

  // Rampart top walkway deck at y = 11.5
  const rampartDeck = new THREE.Mesh(new THREE.BoxGeometry(136, 0.3, 4.8), cobbleMat);
  rampartDeck.position.set(0, 11.36, -0.2);
  rampartDeck.receiveShadow = true;
  castleGroup.add(rampartDeck);
  raycastMeshes.push(rampartDeck);

  // Front Parapet & Crenellations (z = -2.1)
  // Wide open embrasure right in front of player: x = -2.6 to +2.6!
  const lowParapetCenter = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.42, 0.72), wallStoneMat);
  lowParapetCenter.position.set(0, 11.71, -2.1);
  lowParapetCenter.castShadow = true;
  lowParapetCenter.receiveShadow = true;
  castleGroup.add(lowParapetCenter);

  // Side parapet walls (x = -68..-2.7 and +2.7..+68)
  const sideParapetL = new THREE.Mesh(new THREE.BoxGeometry(65.3, 0.85, 0.72), wallStoneMat);
  sideParapetL.position.set(-35.35, 11.92, -2.1);
  sideParapetL.castShadow = true;
  castleGroup.add(sideParapetL);

  const sideParapetR = new THREE.Mesh(new THREE.BoxGeometry(65.3, 0.85, 0.72), wallStoneMat);
  sideParapetR.position.set(35.35, 11.92, -2.1);
  sideParapetR.castShadow = true;
  castleGroup.add(sideParapetR);

  // Merlons along front wall, skipping central x = [-3.2, 3.2] so camera view is 100% open
  const merlonGeo = new THREE.BoxGeometry(1.75, 1.05, 0.78);
  const merlonCapGeo = new THREE.BoxGeometry(1.95, 0.22, 0.92);
  for (let mx = -65; mx <= 65; mx += 3.6) {
    if (Math.abs(mx) < 3.5) continue;
    const m = new THREE.Mesh(merlonGeo, wallStoneMat);
    m.position.set(mx, 12.85, -2.1);
    m.castShadow = true;
    m.receiveShadow = true;
    castleGroup.add(m);

    const cap = new THREE.Mesh(merlonCapGeo, wallStoneMat);
    cap.position.set(mx, 13.42, -2.1);
    cap.castShadow = true;
    castleGroup.add(cap);
  }

  // Rear low guard curb on rampart
  const rearCurb = new THREE.Mesh(new THREE.BoxGeometry(136, 0.55, 0.55), wallStoneMat);
  rearCurb.position.set(0, 11.77, 1.95);
  castleGroup.add(rearCurb);

  // === IRON CASTLE GATEHOUSE AT gatePosition = (0, 1.5, -5.0) ===
  const gatePosition = new THREE.Vector3(0, 1.5, -5.0);
  const gatehouseGroup = new THREE.Group();

  // Gatehouse stone buttresses flanking the gate
  for (const gx of [-4.6, 4.6]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 11.4, 3.2), wallStoneMat);
    pillar.position.set(gx, 5.7, -3.9);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    gatehouseGroup.add(pillar);
    raycastMeshes.push(pillar);
  }

  // Arch lintel above gate
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(11.8, 3.2, 3.2), wallStoneMat);
  lintel.position.set(0, 9.8, -3.9);
  lintel.castShadow = true;
  gatehouseGroup.add(lintel);

  // Heavy Oak + Iron Gate Doors (centered around z = -5.0)
  const gateDoorsGroup = new THREE.Group();
  gateDoorsGroup.position.set(0, 0, -5.0);

  const gateWoodMat = new THREE.MeshStandardMaterial({
    map: oakGateTex,
    roughness: 0.78,
    metalness: 0.16,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });

  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(3.35, 7.8, 0.55), gateWoodMat);
  leftDoor.position.set(-1.7, 3.9, 0);
  leftDoor.castShadow = true;
  leftDoor.receiveShadow = true;
  gateDoorsGroup.add(leftDoor);

  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(3.35, 7.8, 0.55), gateWoodMat);
  rightDoor.position.set(1.7, 3.9, 0);
  rightDoor.castShadow = true;
  rightDoor.receiveShadow = true;
  gateDoorsGroup.add(rightDoor);

  // Iron portcullis spikes & cross-bars on the gate
  for (let px = -3.0; px <= 3.0; px += 1.0) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7.9, 8), darkIronMat);
    bar.position.set(px, 4.0, -0.32);
    gateDoorsGroup.add(bar);
  }
  // Glowing Defensive Ward Seal on Gate Arch
  const gateWardMat = new THREE.MeshStandardMaterial({
    color: 0x5cc8ff,
    emissive: new THREE.Color(0x3ba8ff),
    emissiveIntensity: 1.5,
    roughness: 0.3,
    metalness: 0.5,
  });
  const gateWardRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 10, 28), gateWardMat);
  gateWardRing.position.set(0, 8.95, -0.6);
  gatehouseGroup.add(gateWardRing);
  gatehouseGroup.add(gateDoorsGroup);
  castleGroup.add(gatehouseGroup);

  // === WATCHTOWERS (x = ±18, z = -3.2) & FLANK TOWERS (x = ±42, z = -4.0) ===
  function buildWatchtower(tx, tz, radius, height, hasWindowGlow = true) {
    const tGroup = new THREE.Group();
    tGroup.position.set(tx, 0, tz);

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.08, height, 18),
      wallMainMat
    );
    body.position.y = height * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    tGroup.add(body);
    raycastMeshes.push(body);

    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.14, radius * 1.04, 1.5, 18),
      wallStoneMat
    );
    crown.position.y = height + 0.55;
    crown.castShadow = true;
    tGroup.add(crown);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 1.32, height * 0.38, 18),
      darkSlateMat
    );
    roof.position.y = height + 1.2 + height * 0.19;
    roof.castShadow = true;
    tGroup.add(roof);

    // Finial spire
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 2.2, 8), darkIronMat);
    spire.position.y = height + 1.2 + height * 0.38 + 0.9;
    tGroup.add(spire);

    if (hasWindowGlow) {
      const winMat = new THREE.MeshStandardMaterial({
        color: 0xffaa55,
        emissive: new THREE.Color(0xff7722),
        emissiveIntensity: 1.65,
      });
      for (const wy of [height * 0.52, height * 0.78]) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 0.35), winMat);
        win.position.set(0, wy, -radius + 0.05);
        tGroup.add(win);
      }
    }

    castleGroup.add(tGroup);
    return tGroup;
  }

  buildWatchtower(-18, -3.2, 3.6, 18.5, true);
  buildWatchtower(18, -3.2, 3.6, 18.5, true);
  buildWatchtower(-42, -4.0, 4.2, 22.0, true);
  buildWatchtower(42, -4.0, 4.2, 22.0, true);

  // Inner keep silhouette behind wall (z = +18)
  const innerKeep = new THREE.Mesh(new THREE.BoxGeometry(26, 24, 18), wallMainMat);
  innerKeep.position.set(0, 12, 22);
  castleGroup.add(innerKeep);
  const keepRoof = new THREE.Mesh(new THREE.ConeGeometry(16, 11, 4), darkSlateMat);
  keepRoof.rotation.y = Math.PI / 4;
  keepRoof.position.set(0, 29.5, 22);
  castleGroup.add(keepRoof);

  scene.add(castleGroup);

  // === ROYAL TORN BANNERS WAVING ===
  const bannerMat = new THREE.MeshStandardMaterial({
    map: bannerTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.85,
  });
  const banners = [];
  const bannerPlacements = [
    { x: -14.2, y: 11.4, z: -2.85, scale: 1.0 },
    { x: 14.2, y: 11.4, z: -2.85, scale: 1.0 },
    { x: -6.8, y: 10.8, z: -4.2, scale: 0.85 },
    { x: 6.8, y: 10.8, z: -4.2, scale: 0.85 },
    { x: -38, y: 11.4, z: -2.85, scale: 1.05 },
    { x: 38, y: 11.4, z: -2.85, scale: 1.05 },
  ];
  for (let i = 0; i < bannerPlacements.length; i++) {
    const bp = bannerPlacements[i];
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), darkIronMat);
    pole.rotation.z = Math.PI / 2;
    pole.position.set(bp.x, bp.y, bp.z - 0.5);
    scene.add(pole);

    const bGeo = new THREE.PlaneGeometry(1.7 * bp.scale, 3.6 * bp.scale, 4, 10);
    const bMesh = new THREE.Mesh(bGeo, bannerMat);
    bMesh.position.set(bp.x, bp.y - 1.8 * bp.scale, bp.z - 0.6);
    bMesh.castShadow = true;
    scene.add(bMesh);
    banners.push({
      mesh: bMesh,
      basePositions: bGeo.attributes.position.array.slice(),
      phase: i * 1.15,
    });
  }

  // === BRAZIERS & FLICKERING FIRE LIGHTS ===
  const braziers = [];
  const emberParticles = [];
  const emberGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff9b33 });

  const brazierCoords = [
    { x: -9.5, y: 11.55, z: -1.4, hasLight: true, intensity: 14 },
    { x: 9.5, y: 11.55, z: -1.4, hasLight: true, intensity: 14 },
    { x: -4.4, y: 4.5, z: -5.6, hasLight: true, intensity: 18 },
    { x: 4.4, y: 4.5, z: -5.6, hasLight: true, intensity: 18 },
    { x: -5.45, y: 2.25, z: -19.2, hasLight: true, intensity: 15 },
    { x: 5.45, y: 2.25, z: -19.2, hasLight: false, intensity: 0 },
    { x: -5.45, y: 2.25, z: -36.8, hasLight: true, intensity: 15 },
    { x: 5.45, y: 2.25, z: -36.8, hasLight: false, intensity: 0 },
  ];

  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xff9e3b,
    emissive: new THREE.Color(0xff5a14),
    emissiveIntensity: 3.1,
    roughness: 0.3,
  });

  for (let i = 0; i < brazierCoords.length; i++) {
    const bc = brazierCoords[i];
    const bGroup = new THREE.Group();
    bGroup.position.set(bc.x, bc.y, bc.z);

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.9, 8), darkIronMat);
    stand.position.y = 0.45;
    bGroup.add(stand);

    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.22, 0.38, 10), darkIronMat);
    bowl.position.y = 0.98;
    bGroup.add(bowl);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 7), flameMat);
    flame.position.y = 1.38;
    bGroup.add(flame);

    let light = null;
    if (bc.hasLight) {
      light = new THREE.PointLight(0xff7d2b, bc.intensity, 28, 1.6);
      light.position.set(0, 1.65, 0);
      bGroup.add(light);
    }

    scene.add(bGroup);
    braziers.push({
      flame,
      light,
      baseIntensity: bc.intensity,
      phase: i * 1.9,
      worldPos: new THREE.Vector3(bc.x, bc.y + 1.4, bc.z),
    });

    // 4 ember sparks per brazier
    for (let e = 0; e < 4; e++) {
      const sp = new THREE.Mesh(emberGeo, emberMat);
      sp.position.set(bc.x, bc.y + 1.4, bc.z);
      scene.add(sp);
      emberParticles.push({
        mesh: sp,
        origin: new THREE.Vector3(bc.x, bc.y + 1.35, bc.z),
        age: Math.random(),
        speed: 1.2 + Math.random() * 1.4,
        driftX: (Math.random() - 0.5) * 0.7,
        driftZ: (Math.random() - 0.5) * 0.7,
      });
    }
  }

  // === BATTLEFIELD PROPS: CHEVAL-DE-FRISE, RUINED ARCHES, PINES, HILLS & MOUNTAINS ===
  // Wooden Cheval-de-frise barricades flanking approaches
  function createBarricade(x, z, rotY) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.6, 8), darkWoodMat);
    beam.rotation.z = Math.PI / 2;
    beam.position.y = 0.85;
    beam.castShadow = true;
    g.add(beam);

    for (let sx = -1.8; sx <= 1.8; sx += 0.9) {
      const spikeA = new THREE.Mesh(new THREE.ConeGeometry(0.11, 2.3, 6), darkWoodMat);
      spikeA.position.set(sx, 0.9, 0);
      spikeA.rotation.x = 0.72;
      spikeA.castShadow = true;
      g.add(spikeA);

      const spikeB = new THREE.Mesh(new THREE.ConeGeometry(0.11, 2.3, 6), darkWoodMat);
      spikeB.position.set(sx, 0.9, 0);
      spikeB.rotation.x = -0.72;
      spikeB.castShadow = true;
      g.add(spikeB);
    }
    scene.add(g);
  }

  const barricadeSpots = [
    [-11.5, -13, 0.18],
    [11.5, -13, -0.18],
    [-18.5, -15, 0.32],
    [18.5, -15, -0.32],
    [-12.5, -42, -0.25],
    [12.5, -42, 0.25],
  ];
  for (const [bx, bz, br] of barricadeSpots) {
    createBarricade(bx, bz, br);
  }

  // Ruined Stone Arches out on the moorland
  function createRuinedArch(x, z, rotY, scale = 1) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    g.scale.setScalar(scale);

    const pL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.2, 1.5), wallStoneMat);
    pL.position.set(-2.6, 3.1, 0);
    pL.castShadow = true;
    pL.receiveShadow = true;
    g.add(pL);
    raycastMeshes.push(pL);

    const pR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.4, 1.5), wallStoneMat);
    pR.position.set(2.6, 2.2, 0);
    pR.castShadow = true;
    g.add(pR);

    const brokenTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 1.45), wallStoneMat);
    brokenTop.position.set(-1.1, 6.4, 0);
    brokenTop.rotation.z = -0.09;
    brokenTop.castShadow = true;
    g.add(brokenTop);

    scene.add(g);
  }

  createRuinedArch(-26, -58, 0.35, 1.1);
  createRuinedArch(28, -72, -0.42, 1.15);
  createRuinedArch(-22, -108, -0.22, 1.25);
  createRuinedArch(24, -120, 0.28, 1.2);

  // Dark Pine Trees flanking the valley
  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x162417,
    roughness: 0.92,
  });
  const randTree = createRng(2026);
  for (let i = 0; i < 42; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tx = side * (28 + randTree() * 58);
    const tz = -42 - randTree() * 125;
    const scale = 0.85 + randTree() * 0.95;

    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 3.2, 6), darkWoodMat);
    trunk.position.y = 1.6;
    trunk.castShadow = true;
    tree.add(trunk);

    for (let layer = 0; layer < 3; layer++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(2.4 - layer * 0.55, 3.8 - layer * 0.5, 7),
        pineMat
      );
      cone.position.y = 3.2 + layer * 1.9;
      cone.castShadow = true;
      tree.add(cone);
    }
    scene.add(tree);
  }

  // Flanking Rolling Hills
  const hillMat = new THREE.MeshStandardMaterial({
    color: 0x1a2018,
    roughness: 0.95,
  });
  const hillConfigs = [
    { x: -64, z: -75, rx: 32, ry: 12, rz: 45 },
    { x: 66, z: -80, rx: 34, ry: 13, rz: 48 },
    { x: -75, z: -135, rx: 38, ry: 17, rz: 55 },
    { x: 74, z: -140, rx: 40, ry: 16, rz: 52 },
  ];
  for (const hc of hillConfigs) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), hillMat);
    hill.scale.set(hc.rx, hc.ry, hc.rz);
    hill.position.set(hc.x, -2.0, hc.z);
    hill.receiveShadow = true;
    scene.add(hill);
    raycastMeshes.push(hill);
  }

  // Distant Jagged Mountain Range (z = -185..-245)
  const mountainMat = new THREE.MeshStandardMaterial({
    color: 0x171422,
    roughness: 0.95,
    flatShading: true,
  });
  const randMtn = createRng(8888);
  for (let i = 0; i < 16; i++) {
    const mx = -185 + i * 24 + (randMtn() - 0.5) * 12;
    const mz = -195 - randMtn() * 45;
    const mh = 42 + randMtn() * 46;
    const mr = 24 + randMtn() * 18;
    const mtn = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 6), mountainMat);
    mtn.position.set(mx, mh * 0.42, mz);
    mtn.rotation.y = randMtn() * Math.PI;
    scene.add(mtn);
  }

  // === STATE FOR MOOD & GATE DAMAGE ===
  let currentMood = 0;
  let targetMood = 0;
  let gateShakeTimer = 0;
  let gateHpRatio = 1;

  function setSkyMood(factor) {
    targetMood = THREE.MathUtils.clamp(factor, 0, 1);
  }

  function damageGateVisual(hpRatio) {
    gateHpRatio = THREE.MathUtils.clamp(hpRatio, 0, 1);
    gateShakeTimer = 0.35;

    const dmg = 1 - gateHpRatio;
    // Crimson charred glow increases as gate takes heavy damage
    gateWoodMat.emissive.setRGB(0.65 * dmg, 0.1 * dmg, 0.02 * dmg);
    gateWoodMat.emissiveIntensity = dmg * 1.45;

    // Ward seal shifts from calm arcane blue to warning orange/red
    gateWardMat.color.setRGB(
      THREE.MathUtils.lerp(0.36, 1.0, dmg),
      THREE.MathUtils.lerp(0.78, 0.25, dmg),
      THREE.MathUtils.lerp(1.0, 0.12, dmg)
    );
    gateWardMat.emissive.copy(gateWardMat.color);
    gateWardMat.emissiveIntensity = 1.5 - dmg * 0.4;
  }

  function update(dt, elapsed) {
    // Smooth sky mood transition
    currentMood += (targetMood - currentMood) * Math.min(1, dt * 3.5);
    sky.uniforms.uTime.value = elapsed;
    sky.uniforms.uMood.value = currentMood;

    // Adjust fog & lights with sky mood
    scene.fog.color.copy(baseFogColor).lerp(stormFogColor, currentMood);
    scene.fog.density = THREE.MathUtils.lerp(0.0066, 0.0105, currentMood);
    sunLight.intensity = THREE.MathUtils.lerp(1.55, 0.65, currentMood);
    hemiLight.intensity = THREE.MathUtils.lerp(0.85, 0.42, currentMood);

    // Gate impact rattle
    if (gateShakeTimer > 0) {
      gateShakeTimer = Math.max(0, gateShakeTimer - dt);
      const amp = (gateShakeTimer / 0.35) * 0.12;
      gateDoorsGroup.position.x = Math.sin(elapsed * 55) * amp;
      gateDoorsGroup.position.z = -5.0 + Math.cos(elapsed * 48) * amp * 0.6;
    } else {
      gateDoorsGroup.position.x = 0;
      gateDoorsGroup.position.z = -5.0;
    }

    // Banner cloth wave
    for (const b of banners) {
      const posAttr = b.mesh.geometry.attributes.position;
      const base = b.basePositions;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        // Top vertices stay pinned
        const pin = THREE.MathUtils.clamp((1.8 - by) / 3.6, 0, 1);
        const wave = Math.sin(elapsed * 3.4 + b.phase - by * 1.15 + bx * 0.6) * 0.24 * pin;
        posAttr.setZ(i, base[i * 3 + 2] + wave);
      }
      posAttr.needsUpdate = true;
    }

    // Brazier flicker + rising embers
    for (const br of braziers) {
      const flick =
        0.86 +
        0.14 * Math.sin(elapsed * 13.0 + br.phase) +
        0.09 * Math.sin(elapsed * 23.0 + br.phase * 1.7);
      br.flame.scale.set(0.9 + flick * 0.14, 0.8 + flick * 0.35, 0.9 + flick * 0.14);
      if (br.light) {
        br.light.intensity = br.baseIntensity * flick;
      }
    }

    for (const em of emberParticles) {
      em.age += dt * 0.85;
      if (em.age >= 1) {
        em.age = 0;
      }
      const t = em.age;
      em.mesh.position.set(
        em.origin.x + Math.sin(elapsed * 4 + em.origin.x) * 0.16 + em.driftX * t,
        em.origin.y + t * em.speed * 1.8,
        em.origin.z + em.driftZ * t
      );
      const s = 1 - t * 0.75;
      em.mesh.scale.setScalar(s);
    }

    // Subtle rotation of gate ward ring
    gateWardRing.rotation.z = elapsed * 0.45;
  }

  function resize() {
    const w = (containerEl && containerEl.clientWidth) || window.innerWidth;
    const h = (containerEl && containerEl.clientHeight) || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloomPass.setSize(w, h);
  }

  return {
    scene,
    camera,
    renderer,
    composer,
    bloomPass,
    raycastMeshes,
    gatePosition,
    update,
    setSkyMood,
    damageGateVisual,
    resize,
  };
}
