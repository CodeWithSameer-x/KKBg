import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type VaultStage =
  | 'KEY_ALIGNMENT'
  | 'ORBIT_TOP_VIEW'
  | 'ORBIT_ZOOM_IN'
  | 'ORBIT_360_BACK'
  | 'CONGRATS_REVEAL'
  | 'VIBRATING'
  | 'KEY_ARRIVING'
  | 'CHEST_OPENING'
  | 'SCROLL_UNFURLING'
  | 'WISHES_PLAYING';

interface Vault3DChestStageProps {
  stage: VaultStage;
  fireworkTrigger: number;
  alignedKeyCount?: number;
  keyPulse?: number;
  onAutoFireworkSound?: () => void;
}

interface FireworkRocket {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  targetY: number;
  color: THREE.Color;
}

interface FireworkSpark {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  color: THREE.Color;
  size: number;
}

const FIREWORK_PALETTE = [
  new THREE.Color('#FFD66B'), // Royal Gold
  new THREE.Color('#FF5A7E'), // Crimson Rose
  new THREE.Color('#5CE1FF'), // Starlight Cyan
  new THREE.Color('#6BFFB8'), // Emerald Spark
  new THREE.Color('#FF9F43'), // Warm Amber
  new THREE.Color('#D980FA'), // Royal Violet
];

// Reusable module-scope math helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _targetCam = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _curLook = new THREE.Vector3(0, 1.1, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function Vault3DChestStage({
  stage,
  fireworkTrigger,
  alignedKeyCount = 0,
  keyPulse = 0,
  onAutoFireworkSound,
}: Vault3DChestStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<VaultStage>(stage);
  const stageChangedAtRef = useRef<number>(performance.now());
  const alignedKeyCountRef = useRef<number>(alignedKeyCount);
  const lastKeyPulseAtRef = useRef<number>(-9999);
  const soundCbRef = useRef(onAutoFireworkSound);
  const launchQueueRef = useRef<number>(0);

  useEffect(() => {
    stageRef.current = stage;
    stageChangedAtRef.current = performance.now();
  }, [stage]);

  useEffect(() => {
    alignedKeyCountRef.current = alignedKeyCount;
  }, [alignedKeyCount]);

  useEffect(() => {
    if (keyPulse > 0) {
      lastKeyPulseAtRef.current = performance.now();
    }
  }, [keyPulse]);

  useEffect(() => {
    soundCbRef.current = onAutoFireworkSound;
  }, [onAutoFireworkSound]);

  useEffect(() => {
    if (fireworkTrigger > 0) {
      launchQueueRef.current += 2;
    }
  }, [fireworkTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#06040D');
    scene.fog = new THREE.FogExp2('#06040D', 0.028);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.set(0, 2.2, 7.6);

    // Studio RoomEnvironment reflection map for gleaming PBR brass & jewels
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Balanced warm/cool studio 3-point lighting rig
    const hemi = new THREE.HemisphereLight('#473B7D', '#1B1124', 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFE0A3', 2.4);
    keyLight.position.set(4.5, 8.5, 6.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#E04C70', 1.35);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Warm rear golden fill light so the 360-degree back view shines like a cinema hero shot
    const backGoldLight = new THREE.DirectionalLight('#FFD98E', 1.65);
    backGoldLight.position.set(2.5, 5.2, -7.2);
    scene.add(backGoldLight);

    // Inner chest treasure glow point light (explodes in brightness when chest opens)
    const treasureLight = new THREE.PointLight('#FFD466', 0.4, 14, 1.5);
    treasureLight.position.set(0, 1.25, 0);
    scene.add(treasureLight);

    // Sky firework flash light
    const skyFlashLight = new THREE.PointLight('#FFE6A3', 0, 32, 1.5);
    skyFlashLight.position.set(0, 5.5, -4);
    scene.add(skyFlashLight);

    // === SHARED PBR MATERIALS (varied roughness >= 0.25 & metalness) ===
    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: '#472512',
      roughness: 0.78,
      metalness: 0.08,
    });
    const deepWoodTrimMat = new THREE.MeshStandardMaterial({
      color: '#2B1409',
      roughness: 0.85,
      metalness: 0.05,
    });
    const goldMetalMat = new THREE.MeshPhysicalMaterial({
      color: '#EAB954',
      metalness: 0.95,
      roughness: 0.17,
      clearcoat: 0.55,
      anisotropy: 0.75,
    });
    const brightGoldMat = new THREE.MeshPhysicalMaterial({
      color: '#FFE082',
      metalness: 0.96,
      roughness: 0.13,
      emissive: '#593A06',
      emissiveIntensity: 0.45,
      clearcoat: 0.7,
    });
    const rubyMat = new THREE.MeshPhysicalMaterial({
      color: '#E62E5C',
      emissive: '#6B0C24',
      emissiveIntensity: 0.9,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1.0,
    });
    const obsidianPedestalMat = new THREE.MeshStandardMaterial({
      color: '#171124',
      roughness: 0.48,
      metalness: 0.35,
    });

    // === ROYAL PEDESTAL & CONTACT SHADOW GROUNDING ===
    const pedestalGroup = new THREE.Group();
    const pedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.65, 3.05, 0.42, 32),
      obsidianPedestalMat
    );
    pedBase.position.y = -0.21;
    pedBase.receiveShadow = true;

    const pedGoldRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.68, 0.05, 12, 48),
      goldMetalMat
    );
    pedGoldRing.rotation.x = Math.PI / 2;
    pedGoldRing.position.y = 0.01;

    const pedInnerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.95, 0.03, 12, 48),
      goldMetalMat
    );
    pedInnerRing.rotation.x = Math.PI / 2;
    pedInnerRing.position.y = 0.02;

    pedestalGroup.add(pedBase, pedGoldRing, pedInnerRing);
    scene.add(pedestalGroup);

    // === COMPOSITE 14-PART 3D ROYAL TREASURE CHEST (bottom-center pivot at y=0) ===
    const chestRoot = new THREE.Group();
    chestRoot.position.set(0, 0.02, 0);
    scene.add(chestRoot);

    // 1. Chest lower wooden body
    const bodyW = 2.6;
    const bodyH = 1.24;
    const bodyD = 1.56;
    const chestBody = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW, bodyH, bodyD),
      darkWoodMat
    );
    chestBody.position.y = bodyH / 2;
    chestBody.castShadow = true;
    chestBody.receiveShadow = true;
    chestRoot.add(chestBody);

    // 2. Horizontal recessed wood plank accents
    const plankStrip = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.03, 0.06, bodyD + 0.03),
      deepWoodTrimMat
    );
    plankStrip.position.y = bodyH * 0.5;
    chestRoot.add(plankStrip);

    // 3. Base gold rim skirt
    const baseRim = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.14, 0.14, bodyD + 0.14),
      goldMetalMat
    );
    baseRim.position.y = 0.07;
    baseRim.castShadow = true;
    chestRoot.add(baseRim);

    // 4. Upper lip gold rim
    const topLip = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.12, 0.1, bodyD + 0.12),
      goldMetalMat
    );
    topLip.position.y = bodyH - 0.04;
    chestRoot.add(topLip);

    // 5. Two vertical gold armor bands wrapping lower body
    [-0.76, 0.76].forEach((xPos) => {
      const band = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, bodyH + 0.02, bodyD + 0.09),
        goldMetalMat
      );
      band.position.set(xPos, bodyH / 2, 0);
      chestRoot.add(band);
    });

    // 6. Four gold corner reinforcement pillars
    const cornerOffsets: Array<[number, number]> = [
      [-bodyW / 2, -bodyD / 2],
      [bodyW / 2, -bodyD / 2],
      [-bodyW / 2, bodyD / 2],
      [bodyW / 2, bodyD / 2],
    ];
    cornerOffsets.forEach(([cx, cz]) => {
      const corner = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, bodyH + 0.02, 0.16),
        goldMetalMat
      );
      corner.position.set(cx, bodyH / 2, cz);
      chestRoot.add(corner);
    });

    // 7. Ornate Front Lock Escutcheon Plate + Dark Keyhole + Ruby Gem
    const lockPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.56, 0.1),
      brightGoldMat
    );
    lockPlate.position.set(0, bodyH - 0.18, bodyD / 2 + 0.06);
    chestRoot.add(lockPlate);

    const keyholeMat = new THREE.MeshBasicMaterial({ color: '#0A0505' });
    const keyholeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16), keyholeMat);
    keyholeTop.rotation.x = Math.PI / 2;
    keyholeTop.position.set(0, bodyH - 0.14, bodyD / 2 + 0.1);
    const keyholeSlot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.15, 0.06), keyholeMat);
    keyholeSlot.position.set(0, bodyH - 0.23, bodyD / 2 + 0.1);
    chestRoot.add(keyholeTop, keyholeSlot);

    const lockRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), rubyMat);
    lockRuby.position.set(0, bodyH + 0.02, bodyD / 2 + 0.11);
    chestRoot.add(lockRuby);

    // 7b. Detailed Rear Brass Hinges, Back Royal Medallion Crest & Side Carrying Rings (for 360° Back View!)
    [-0.76, 0.76].forEach((xPos) => {
      const hingeBarrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.24, 14),
        brightGoldMat
      );
      hingeBarrel.rotation.z = Math.PI / 2;
      hingeBarrel.position.set(xPos, bodyH - 0.02, -bodyD / 2 - 0.055);
      chestRoot.add(hingeBarrel);

      const hingeStrap = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.42, 0.06),
        goldMetalMat
      );
      hingeStrap.position.set(xPos, bodyH - 0.24, -bodyD / 2 - 0.03);
      chestRoot.add(hingeStrap);
    });

    const rearCrestPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.07, 8),
      brightGoldMat
    );
    rearCrestPlate.rotation.x = Math.PI / 2;
    rearCrestPlate.position.set(0, bodyH * 0.52, -bodyD / 2 - 0.045);
    chestRoot.add(rearCrestPlate);

    const rearCrestRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), rubyMat);
    rearCrestRuby.position.set(0, bodyH * 0.52, -bodyD / 2 - 0.1);
    chestRoot.add(rearCrestRuby);

    [-1, 1].forEach((side) => {
      const mountPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.28, 0.32),
        goldMetalMat
      );
      mountPlate.position.set(side * (bodyW / 2 + 0.04), bodyH * 0.56, 0);
      chestRoot.add(mountPlate);

      const handleRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.032, 10, 22),
        brightGoldMat
      );
      handleRing.rotation.y = Math.PI / 2;
      handleRing.position.set(side * (bodyW / 2 + 0.1), bodyH * 0.48, 0);
      chestRoot.add(handleRing);
    });

    // 8. Glowing Golden Treasure Mound Inside the Chest (Coins + Gems)
    const innerGlowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(bodyW - 0.18, bodyD - 0.18),
      new THREE.MeshBasicMaterial({ color: '#FFE89E' })
    );
    innerGlowPlane.rotation.x = -Math.PI / 2;
    innerGlowPlane.position.y = bodyH - 0.06;
    chestRoot.add(innerGlowPlane);

    const coinCount = 34;
    const coinGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.04, 14);
    const coinInstanced = new THREE.InstancedMesh(coinGeo, brightGoldMat, coinCount);
    for (let i = 0; i < coinCount; i++) {
      _dummy.position.set(
        (Math.random() - 0.5) * (bodyW - 0.45),
        bodyH - 0.02 + Math.random() * 0.18,
        (Math.random() - 0.5) * (bodyD - 0.42)
      );
      _dummy.rotation.set(
        (Math.random() - 0.5) * 0.5,
        Math.random() * Math.PI,
        (Math.random() - 0.5) * 0.5
      );
      _dummy.scale.setScalar(0.85 + Math.random() * 0.35);
      _dummy.updateMatrix();
      coinInstanced.setMatrixAt(i, _dummy.matrix);
    }
    coinInstanced.instanceMatrix.needsUpdate = true;
    chestRoot.add(coinInstanced);

    // Volumetric Golden Light Cone rising from inside when open
    const beamMat = new THREE.MeshBasicMaterial({
      color: '#FFE082',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const lightBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 1.05, 5.2, 24, 1, true),
      beamMat
    );
    lightBeam.position.set(0, bodyH + 2.4, 0);
    chestRoot.add(lightBeam);

    // 9. HINGED 3D ARCHED LID (pivot along back top edge: y = bodyH, z = -bodyD/2)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, bodyH, -bodyD / 2);
    chestRoot.add(lidPivot);

    // Arched mahogany lid cylinder rotated along X axis
    const lidArch = new THREE.Mesh(
      new THREE.CylinderGeometry(bodyD / 2, bodyD / 2, bodyW, 24, 1, false, 0, Math.PI),
      darkWoodMat
    );
    lidArch.rotation.z = Math.PI / 2;
    lidArch.rotation.x = -Math.PI / 2;
    lidArch.position.set(0, 0, bodyD / 2);
    lidArch.castShadow = true;
    lidPivot.add(lidArch);

    // Gold lid rim frame
    const lidRim = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW + 0.12, 0.1, bodyD + 0.12),
      goldMetalMat
    );
    lidRim.position.set(0, 0.04, bodyD / 2);
    lidPivot.add(lidRim);

    // Two curved gold bands over the arched lid
    [-0.76, 0.76].forEach((xPos) => {
      const lidBand = new THREE.Mesh(
        new THREE.TorusGeometry(bodyD / 2 + 0.02, 0.055, 10, 24, Math.PI),
        goldMetalMat
      );
      lidBand.rotation.y = Math.PI / 2;
      lidBand.position.set(xPos, 0, bodyD / 2);
      lidPivot.add(lidBand);
    });

    // === COMPOSITE 6-PART 3D GOLDEN SKELETON KEY ===
    const keyGroup = new THREE.Group();
    const keyBow = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.052, 14, 28), brightGoldMat);
    const keyBowInner = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.026, 10, 20), goldMetalMat);
    const keyShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.92, 14),
      brightGoldMat
    );
    keyShaft.rotation.x = Math.PI / 2;
    keyShaft.position.z = -0.68;

    const keyCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.024, 10, 18),
      goldMetalMat
    );
    keyCollar.position.z = -0.32;

    const keyTooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.17, 0.08), brightGoldMat);
    keyTooth1.position.set(0, -0.09, -0.92);
    const keyTooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.07), brightGoldMat);
    keyTooth2.position.set(0, -0.07, -1.06);

    const keyRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), rubyMat);
    keyGroup.add(keyBow, keyBowInner, keyShaft, keyCollar, keyTooth1, keyTooth2, keyRuby);
    keyGroup.visible = false;
    scene.add(keyGroup);

    // === BACKGROUND 3D STARFIELD ===
    const starCount = 160;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 48;
      starPositions[i * 3 + 1] = 1.5 + Math.random() * 22;
      starPositions[i * 3 + 2] = -10 - Math.random() * 28;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#FFF2CC',
      size: 0.14,
      transparent: true,
      opacity: 0.78,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // === 3D SKY FIRECRACKERS SYSTEM (InstancedMesh Rockets + InstancedMesh Sparks) ===
    const MAX_ROCKETS = 8;
    const MAX_SPARKS = 360;

    const rocketGeo = new THREE.SphereGeometry(0.09, 10, 10);
    const rocketMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const rocketInstanced = new THREE.InstancedMesh(rocketGeo, rocketMat, MAX_ROCKETS);
    rocketInstanced.frustumCulled = false;
    scene.add(rocketInstanced);

    const sparkGeo = new THREE.OctahedronGeometry(0.08, 0);
    const sparkMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const sparkInstanced = new THREE.InstancedMesh(sparkGeo, sparkMat, MAX_SPARKS);
    sparkInstanced.frustumCulled = false;
    scene.add(sparkInstanced);

    const rockets: FireworkRocket[] = Array.from({ length: MAX_ROCKETS }, () => ({
      active: false,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      targetY: 5,
      color: new THREE.Color('#FFD66B'),
    }));

    const sparks: FireworkSpark[] = Array.from({ length: MAX_SPARKS }, () => ({
      active: false,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      life: 0,
      maxLife: 1,
      color: new THREE.Color('#FFD66B'),
      size: 1,
    }));

    let nextSparkCursor = 0;
    let skyFlashStrength = 0;

    const spawnBurst = (origin: THREE.Vector3, baseColor: THREE.Color) => {
      const count = 42;
      const accentColor =
        FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
      for (let i = 0; i < count; i++) {
        const sp = sparks[nextSparkCursor % MAX_SPARKS];
        nextSparkCursor += 1;

        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 2.4 + Math.random() * 3.8;

        sp.active = true;
        sp.pos.copy(origin);
        sp.vel.set(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed * 0.9 + 0.6,
          Math.sin(phi) * Math.sin(theta) * speed * 0.75
        );
        sp.life = 0;
        sp.maxLife = 1.15 + Math.random() * 0.7;
        sp.color.copy(i % 3 === 0 ? accentColor : baseColor);
        sp.size = 0.7 + Math.random() * 1.15;
      }
      skyFlashStrength = 28;
      skyFlashLight.position.copy(origin);
      skyFlashLight.color.copy(baseColor);
    };

    const launchRocket = (withSound = true) => {
      const slot = rockets.find((r) => !r.active);
      if (!slot) return;
      slot.active = true;
      slot.pos.set((Math.random() - 0.5) * 9.5, -0.5, -5.5 - Math.random() * 5.5);
      slot.vel.set((Math.random() - 0.5) * 1.2, 8.8 + Math.random() * 3.2, 0);
      slot.targetY = 3.6 + Math.random() * 3.6;
      slot.color.copy(FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)]);
      if (withSound) {
        soundCbRef.current?.();
      }
    };

    // Hide all unused firework instances initially
    _dummy.scale.setScalar(0);
    _dummy.updateMatrix();
    for (let i = 0; i < MAX_ROCKETS; i++) rocketInstanced.setMatrixAt(i, _dummy.matrix);
    for (let i = 0; i < MAX_SPARKS; i++) sparkInstanced.setMatrixAt(i, _dummy.matrix);
    rocketInstanced.instanceMatrix.needsUpdate = true;
    sparkInstanced.instanceMatrix.needsUpdate = true;

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      // Pull camera FOV slightly wider on portrait mobile screens so the entire 3D chest + fireworks fit gloriously
      camera.fov = w < 640 ? 62 : 48;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();
    let lastAutoRocketAt = 0;
    let initialSalvoFired = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(0.06, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const curStage = stageRef.current;
      const stageAgeSec = (performance.now() - stageChangedAtRef.current) / 1000;
      const isOpen =
        curStage === 'CHEST_OPENING' ||
        curStage === 'SCROLL_UNFURLING' ||
        curStage === 'WISHES_PLAYING';

      const keyProgress = Math.min(1, alignedKeyCountRef.current / 9);
      const pulseAgeSec = (performance.now() - lastKeyPulseAtRef.current) / 1000;
      const isKeyFlyingInAlignment = curStage === 'KEY_ALIGNMENT' && pulseAgeSec >= 0 && pulseAgeSec < 0.72;

      const isInspectOrbit =
        curStage === 'ORBIT_TOP_VIEW' ||
        curStage === 'ORBIT_ZOOM_IN' ||
        curStage === 'ORBIT_360_BACK';

      // 1. CHEST VIBRATION & LID HINGE KINEMATICS
      if (curStage === 'KEY_ALIGNMENT') {
        initialSalvoFired = false;
        const energy = 0.008 + keyProgress * 0.032 + (isKeyFlyingInAlignment ? 0.025 : 0);
        chestRoot.position.x = Math.sin(elapsed * 30) * energy;
        chestRoot.position.y = 0.02 + Math.abs(Math.sin(elapsed * 16)) * (energy * 0.65);
        chestRoot.rotation.z = Math.sin(elapsed * 24) * (energy * 0.7);
        lidPivot.rotation.x = THREE.MathUtils.damp(
          lidPivot.rotation.x,
          -keyProgress * 0.08,
          10,
          delta
        );
        treasureLight.intensity = THREE.MathUtils.damp(
          treasureLight.intensity,
          1.2 + keyProgress * 12 + (isKeyFlyingInAlignment ? 6 : 0),
          8,
          delta
        );
        beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, keyProgress * 0.08, 6, delta);
      } else if (isInspectOrbit) {
        initialSalvoFired = false;
        chestRoot.position.x = THREE.MathUtils.damp(chestRoot.position.x, 0, 10, delta);
        chestRoot.position.y = THREE.MathUtils.damp(
          chestRoot.position.y,
          0.02 + Math.sin(elapsed * 3.5) * 0.025,
          10,
          delta
        );
        chestRoot.rotation.z = THREE.MathUtils.damp(chestRoot.rotation.z, 0, 10, delta);
        lidPivot.rotation.x = THREE.MathUtils.damp(lidPivot.rotation.x, -0.05, 8, delta);
        treasureLight.intensity = THREE.MathUtils.damp(
          treasureLight.intensity,
          9 + Math.sin(elapsed * 5) * 2.5,
          6,
          delta
        );
        beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, 0.06, 6, delta);
      } else if (curStage === 'VIBRATING' || curStage === 'CONGRATS_REVEAL') {
        initialSalvoFired = false;
        const intensityScale = curStage === 'CONGRATS_REVEAL' ? 0.72 : 1;
        const rumble = Math.sin(elapsed * 42) * 0.055 * intensityScale;
        chestRoot.position.x = rumble;
        chestRoot.position.y = 0.02 + Math.abs(Math.sin(elapsed * 28)) * 0.045 * intensityScale;
        chestRoot.rotation.z = Math.sin(elapsed * 34) * 0.036 * intensityScale;
        lidPivot.rotation.x = THREE.MathUtils.damp(
          lidPivot.rotation.x,
          -0.07 - Math.abs(Math.sin(elapsed * 20)) * 0.05,
          12,
          delta
        );
        treasureLight.intensity = THREE.MathUtils.damp(
          treasureLight.intensity,
          11 + Math.sin(elapsed * 14) * 3,
          10,
          delta
        );
        beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, 0.08, 8, delta);
      } else {
        chestRoot.position.x = THREE.MathUtils.damp(chestRoot.position.x, 0, 10, delta);
        chestRoot.position.y = THREE.MathUtils.damp(chestRoot.position.y, 0.02, 10, delta);
        chestRoot.rotation.z = THREE.MathUtils.damp(chestRoot.rotation.z, 0, 10, delta);

        const targetLidAngle = isOpen ? -1.92 : 0;
        lidPivot.rotation.x = THREE.MathUtils.damp(lidPivot.rotation.x, targetLidAngle, 4.6, delta);
        treasureLight.intensity = THREE.MathUtils.damp(
          treasureLight.intensity,
          isOpen ? 26 + Math.sin(elapsed * 3.2) * 4 : 1.2,
          5,
          delta
        );
        beamMat.opacity = THREE.MathUtils.damp(
          beamMat.opacity,
          isOpen ? 0.24 + Math.sin(elapsed * 2.5) * 0.05 : 0,
          4,
          delta
        );
      }

      // Keep chest rotation locked steady during 360° camera orbit so the camera's 360° sweep is crystal clear
      const targetChestRotY = isInspectOrbit
        ? 0
        : curStage === 'KEY_ARRIVING' || curStage === 'KEY_ALIGNMENT' || curStage === 'CONGRATS_REVEAL'
        ? Math.sin(elapsed * 0.6) * 0.05
        : isOpen
        ? Math.sin(elapsed * 0.45) * 0.24
        : Math.sin(elapsed * 0.7) * 0.08;
      chestRoot.rotation.y = THREE.MathUtils.damp(chestRoot.rotation.y, targetChestRotY, 4.5, delta);

      // 2. FLYING 3D GOLDEN KEY ANIMATION (both during 9-key alignment & final master turn)
      if (isKeyFlyingInAlignment) {
        keyGroup.visible = true;
        const t = Math.min(1, pulseAgeSec / 0.72);
        if (t < 0.65) {
          const u = t / 0.65;
          const ease = 1 - Math.pow(1 - u, 3);
          keyGroup.position.set(
            THREE.MathUtils.lerp(-1.9 + (alignedKeyCountRef.current % 3) * 1.9, 0, ease),
            THREE.MathUtils.lerp(-0.4, bodyH - 0.14, ease),
            THREE.MathUtils.lerp(3.6, bodyD / 2 + 1.05, ease)
          );
          keyGroup.rotation.set(0, THREE.MathUtils.lerp(0.4, 0, ease), THREE.MathUtils.lerp(-0.5, 0, ease));
        } else {
          const u = (t - 0.65) / 0.35;
          keyGroup.position.set(0, bodyH - 0.14, THREE.MathUtils.lerp(bodyD / 2 + 1.05, bodyD / 2 + 0.9, u));
          keyGroup.rotation.set(0, 0, THREE.MathUtils.lerp(0, Math.PI / 2, u));
        }
      } else if (curStage === 'KEY_ARRIVING') {
        keyGroup.visible = true;
        const t = Math.min(1, stageAgeSec / 1.55);
        if (t < 0.62) {
          // Swoop smoothly from upper right into front keyhole
          const u = t / 0.62;
          const ease = 1 - Math.pow(1 - u, 3);
          keyGroup.position.set(
            THREE.MathUtils.lerp(2.8, 0, ease),
            THREE.MathUtils.lerp(3.0, bodyH - 0.14, ease),
            THREE.MathUtils.lerp(3.2, bodyD / 2 + 1.12, ease)
          );
          keyGroup.rotation.set(
            THREE.MathUtils.lerp(-0.45, 0, ease),
            THREE.MathUtils.lerp(0.55, 0, ease),
            THREE.MathUtils.lerp(-0.6, 0, ease)
          );
        } else {
          // Seat into lock and rotate 90 degrees!
          const u = (t - 0.62) / 0.38;
          const ease = 1 - Math.pow(1 - u, 2);
          keyGroup.position.set(0, bodyH - 0.14, THREE.MathUtils.lerp(bodyD / 2 + 1.12, bodyD / 2 + 0.94, ease));
          keyGroup.rotation.set(0, 0, THREE.MathUtils.lerp(0, Math.PI / 2, ease));
        }
      } else {
        keyGroup.visible = false;
      }

      // 3. AUTOMATIC & ON-DEMAND 3D SKY FIRECRACKERS
      if (isOpen) {
        if (!initialSalvoFired) {
          initialSalvoFired = true;
          launchRocket(true);
          window.setTimeout(() => !disposed && launchRocket(false), 260);
          window.setTimeout(() => !disposed && launchRocket(true), 580);
          lastAutoRocketAt = elapsed;
        }
        // Keep launching celebratory sky firecrackers automatically!
        const interval = curStage === 'CHEST_OPENING' ? 0.72 : 1.45;
        if (elapsed - lastAutoRocketAt > interval) {
          lastAutoRocketAt = elapsed;
          launchRocket(true);
        }
      }

      while (launchQueueRef.current > 0) {
        launchQueueRef.current -= 1;
        launchRocket(true);
      }

      // Update rockets
      for (let i = 0; i < MAX_ROCKETS; i++) {
        const r = rockets[i];
        if (!r.active) {
          _dummy.scale.setScalar(0);
          _dummy.updateMatrix();
          rocketInstanced.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        r.pos.addScaledVector(r.vel, delta);
        r.vel.y -= 2.2 * delta;

        if (r.pos.y >= r.targetY || r.vel.y <= 0.5) {
          r.active = false;
          spawnBurst(r.pos, r.color);
          _dummy.scale.setScalar(0);
        } else {
          _dummy.position.copy(r.pos);
          _dummy.scale.set(0.9, 1.8, 0.9);
          rocketInstanced.setColorAt(i, r.color);
        }
        _dummy.updateMatrix();
        rocketInstanced.setMatrixAt(i, _dummy.matrix);
      }
      rocketInstanced.instanceMatrix.needsUpdate = true;
      if (rocketInstanced.instanceColor) rocketInstanced.instanceColor.needsUpdate = true;

      // Update firework burst sparks
      for (let i = 0; i < MAX_SPARKS; i++) {
        const sp = sparks[i];
        if (!sp.active) {
          _dummy.scale.setScalar(0);
          _dummy.updateMatrix();
          sparkInstanced.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        sp.life += delta;
        if (sp.life >= sp.maxLife) {
          sp.active = false;
          _dummy.scale.setScalar(0);
        } else {
          sp.pos.addScaledVector(sp.vel, delta);
          sp.vel.multiplyScalar(0.975);
          sp.vel.y -= 3.1 * delta;
          const fade = Math.max(0, 1 - sp.life / sp.maxLife);
          _dummy.position.copy(sp.pos);
          _dummy.rotation.set(sp.life * 4, sp.life * 3, 0);
          _dummy.scale.setScalar(sp.size * fade);
          sparkInstanced.setColorAt(i, sp.color);
        }
        _dummy.updateMatrix();
        sparkInstanced.setMatrixAt(i, _dummy.matrix);
      }
      sparkInstanced.instanceMatrix.needsUpdate = true;
      if (sparkInstanced.instanceColor) sparkInstanced.instanceColor.needsUpdate = true;

      // Decay sky flash light
      skyFlashStrength = THREE.MathUtils.damp(skyFlashStrength, 0, 5.5, delta);
      skyFlashLight.intensity = skyFlashStrength;

      // 4. CINEMATIC 3D MOVIE CAMERA CHOREOGRAPHY (Top View -> Zoom In -> 360° Back Orbit -> Front -> Open)
      const isPortrait = window.innerWidth < 640;
      let camDamp = 3.6;

      if (curStage === 'KEY_ALIGNMENT') {
        _targetCam.set(
          Math.sin(elapsed * 0.35) * 0.35,
          1.75,
          isPortrait ? 8.2 : 6.6
        );
        _targetLook.set(0, 0.72, 0);
      } else if (curStage === 'ORBIT_TOP_VIEW') {
        // Dramatic Bird's-Eye Top View sweeping directly above the gleaming 3D vault
        const sweepT = Math.min(1, stageAgeSec / 2.4);
        const topAngle = sweepT * 0.55;
        const topRadius = isPortrait ? 2.4 : 1.9;
        _targetCam.set(
          Math.sin(topAngle) * topRadius,
          isPortrait ? 7.6 : 6.4,
          Math.cos(topAngle) * topRadius
        );
        _targetLook.set(0, 0.85, 0);
        camDamp = 3.2;
      } else if (curStage === 'ORBIT_ZOOM_IN') {
        // Plunge down from top view and zoom right into the glowing royal lock & ruby crest
        _targetCam.set(
          0.35,
          1.55,
          isPortrait ? 4.65 : 3.55
        );
        _targetLook.set(0, 1.05, 0.55);
        camDamp = 3.8;
      } else if (curStage === 'ORBIT_360_BACK') {
        // Full 360° cinematic sweep around the vault: Front -> Side -> Full Back View (180°) -> Side -> Front!
        const rawT = Math.min(1, stageAgeSec / 4.8);
        const smoothT = rawT * rawT * (3 - 2 * rawT);
        const angle = smoothT * Math.PI * 2;
        const radius = isPortrait ? 7.5 : 5.9;
        _targetCam.set(
          Math.sin(angle) * radius,
          2.05 + Math.sin(angle) * 0.65,
          Math.cos(angle) * radius
        );
        _targetLook.set(0, 1.0, 0);
        camDamp = 5.4;
      } else if (curStage === 'CONGRATS_REVEAL' || curStage === 'VIBRATING') {
        // Heroic front framing while Congratulations banner plays right before opening
        _targetCam.set(
          Math.sin(elapsed * 12) * 0.03,
          1.95,
          isPortrait ? 7.9 : 6.35
        );
        _targetLook.set(0, 1.0, 0);
        camDamp = 4.2;
      } else if (curStage === 'KEY_ARRIVING') {
        _targetCam.set(1.15, 1.65, isPortrait ? 6.6 : 5.1);
        _targetLook.set(0, 1.05, 0.6);
      } else if (curStage === 'CHEST_OPENING') {
        _targetCam.set(0, 2.55, isPortrait ? 9.4 : 7.6);
        _targetLook.set(0, 1.85, -0.5);
      } else {
        // Frame chest lower & sky firecrackers wide above so the scroll & Happy Birthday banner shine cleanly
        _targetCam.set(
          Math.sin(elapsed * 0.35) * 1.4,
          2.6,
          isPortrait ? 10.6 : 8.6
        );
        _targetLook.set(0, 2.2, -1.0);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, camDamp, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, camDamp, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, camDamp, delta);

      _curLook.x = THREE.MathUtils.damp(_curLook.x, _targetLook.x, camDamp, delta);
      _curLook.y = THREE.MathUtils.damp(_curLook.y, _targetLook.y, camDamp, delta);
      _curLook.z = THREE.MathUtils.damp(_curLook.z, _targetLook.z, camDamp, delta);
      camera.lookAt(_curLook);

      starField.rotation.y = elapsed * 0.015;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      starGeo.dispose();
      starMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
