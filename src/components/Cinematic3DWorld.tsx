import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ClueId, HuntPhase } from '../types/hunt';

interface Cinematic3DWorldProps {
  phase: HuntPhase;
  activeClueId: ClueId;
  paused?: boolean;
}

// Reusable module-scope math helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 0.5, 0);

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

export function Cinematic3DWorld({
  phase,
  activeClueId,
  paused = false,
}: Cinematic3DWorldProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ phase, activeClueId, paused });

  useEffect(() => {
    stateRef.current = { phase, activeClueId, paused };
  }, [phase, activeClueId, paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07050E');
    scene.fog = new THREE.FogExp2('#07050E', 0.036);

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.set(0, 1.8, 12.5);

    // Mandatory studio environment reflection map for brushed gold & ruby gems
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm/cool 3-point royal lighting rig
    const hemiLight = new THREE.HemisphereLight('#3A2E66', '#160E1E', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFD580', 2.2);
    keyLight.position.set(7, 11, 8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#D84B68', 22, 34, 1.6);
    rimLight.position.set(-7, 4, -5);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight('#F6C95E', 18, 28, 1.6);
    coreLight.position.set(0, 1.2, -3.5);
    scene.add(coreLight);

    // Shared PBR materials with varied roughness/metalness
    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: '#EAB954',
      metalness: 0.94,
      roughness: 0.2,
      clearcoat: 0.45,
      anisotropy: 0.65,
    });
    const darkBronzeMat = new THREE.MeshStandardMaterial({
      color: '#5B3E22',
      metalness: 0.72,
      roughness: 0.52,
    });
    const rubyGemMat = new THREE.MeshPhysicalMaterial({
      color: '#E0365A',
      emissive: '#590C20',
      emissiveIntensity: 0.8,
      metalness: 0.15,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    const starCoreMat = new THREE.MeshStandardMaterial({
      color: '#FFF6D6',
      emissive: '#EAB954',
      emissiveIntensity: 2.0,
      roughness: 0.2,
      metalness: 0.2,
    });

    // Composite 10-part Hero 3D Celestial Astrolabe floating in the background sanctuary
    const sanctuaryGroup = new THREE.Group();
    sanctuaryGroup.position.set(0, 0.9, -4.5);
    scene.add(sanctuaryGroup);

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.085, 16, 72), brushedGoldMat);
    const outerTrim = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.035, 12, 64), darkBronzeMat);
    const outerRingGroup = new THREE.Group();
    outerRingGroup.add(outerRing, outerTrim);

    // 4 cardinal ruby ornaments on outer ring
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), rubyGemMat);
      gem.position.set(Math.cos(a) * 4.4, Math.sin(a) * 4.4, 0);
      outerRingGroup.add(gem);
    }
    sanctuaryGroup.add(outerRingGroup);

    const midRingGroup = new THREE.Group();
    const midRing = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.07, 14, 60), brushedGoldMat);
    midRingGroup.add(midRing);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), starCoreMat);
      node.position.set(Math.cos(a) * 3.15, Math.sin(a) * 3.15, 0);
      midRingGroup.add(node);
    }
    sanctuaryGroup.add(midRingGroup);

    const innerRingGroup = new THREE.Group();
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.055, 14, 48), brushedGoldMat);
    const innerCross = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.04, 12, 48), darkBronzeMat);
    innerCross.rotation.y = Math.PI / 2;
    innerRingGroup.add(innerRing, innerCross);
    sanctuaryGroup.add(innerRingGroup);

    // Floating Royal Crystal Medallion at center
    const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), rubyGemMat);
    const coreHalo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.025, 12, 36), starCoreMat);
    coreHalo.rotation.x = Math.PI / 2.6;
    sanctuaryGroup.add(coreCrystal, coreHalo);

    // Distant sculpted palace arches forming a circular horizon perimeter (never a box)
    const archPillarGeo = new THREE.CylinderGeometry(0.22, 0.34, 11, 10);
    const archCapGeo = new THREE.ConeGeometry(0.45, 0.9, 8);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: '#1A1328',
      roughness: 0.78,
      metalness: 0.25,
    });
    const pillarRing = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = 16.5;
      const colGroup = new THREE.Group();
      const shaft = new THREE.Mesh(archPillarGeo, pillarMat);
      shaft.position.y = 0;
      const cap = new THREE.Mesh(archCapGeo, brushedGoldMat);
      cap.position.y = 5.95;
      colGroup.add(shaft, cap);
      colGroup.position.set(Math.cos(a) * r, -1.5, Math.sin(a) * r - 4);
      pillarRing.add(colGroup);
    }
    scene.add(pillarRing);

    // InstancedMesh 1: 24 Floating 3D Sky Lanterns rising in depth
    const lanternCount = 24;
    const lanternGeo = new THREE.CylinderGeometry(0.22, 0.16, 0.44, 8);
    const lanternMat = new THREE.MeshStandardMaterial({
      color: '#FFCF6E',
      emissive: '#E89228',
      emissiveIntensity: 1.45,
      roughness: 0.4,
      metalness: 0.1,
    });
    const lanternMesh = new THREE.InstancedMesh(lanternGeo, lanternMat, lanternCount);
    lanternMesh.frustumCulled = false;

    const lanternSeeds = Array.from({ length: lanternCount }, (_, i) => ({
      x: (Math.random() - 0.5) * 26,
      y: (Math.random() - 0.5) * 18,
      z: -14 + Math.random() * 18,
      speed: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      scale: 0.78 + (i % 5) * 0.1,
    }));
    scene.add(lanternMesh);

    // InstancedMesh 2: 120 3D Floating Golden Stardust Motes
    const moteCount = 120;
    const moteGeo = new THREE.OctahedronGeometry(0.055, 0);
    const moteMat = new THREE.MeshBasicMaterial({ color: '#FDE4A1' });
    const moteMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    moteMesh.frustumCulled = false;

    const moteSeeds = Array.from({ length: moteCount }, () => ({
      x: (Math.random() - 0.5) * 24,
      y: (Math.random() - 0.5) * 14,
      z: -12 + Math.random() * 18,
      speed: 0.18 + Math.random() * 0.38,
      phase: Math.random() * Math.PI * 2,
      scale: 0.65 + Math.random() * 0.9,
    }));
    scene.add(moteMesh);

    // Pointer parallax state
    let pointerNormX = 0;
    let pointerNormY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      pointerNormX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerNormY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      // Slightly wider FOV on portrait phones so the 3D astrolabe fills majestically
      camera.fov = w < 640 ? 64 : 52;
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

      const delta = Math.min(0.08, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const { phase: curPhase, activeClueId: curClue, paused: isPaused } = stateRef.current;

      if (!isPaused) {
        // Rotate 3D celestial astrolabe rings with cinematic grace
        outerRingGroup.rotation.y = elapsed * 0.16;
        outerRingGroup.rotation.x = Math.sin(elapsed * 0.25) * 0.22;

        midRingGroup.rotation.x = elapsed * 0.24;
        midRingGroup.rotation.z = elapsed * 0.14;

        innerRingGroup.rotation.y = -elapsed * 0.38;
        innerRingGroup.rotation.z = Math.cos(elapsed * 0.3) * 0.35;

        coreCrystal.rotation.y = elapsed * 0.7;
        coreCrystal.rotation.x = Math.sin(elapsed * 0.5) * 0.3;
        coreCrystal.position.y = Math.sin(elapsed * 1.4) * 0.16;
        coreHalo.rotation.z = elapsed * 0.85;

        pillarRing.rotation.y = elapsed * 0.025;

        // Update 3D sky lanterns
        for (let i = 0; i < lanternCount; i++) {
          const s = lanternSeeds[i];
          s.y += s.speed * delta;
          if (s.y > 9.5) s.y = -9.5;
          _dummy.position.set(
            s.x + Math.sin(elapsed * 0.7 + s.phase) * 0.45,
            s.y,
            s.z + Math.cos(elapsed * 0.5 + s.phase) * 0.35
          );
          _dummy.rotation.set(0, elapsed * 0.4 + s.phase, Math.sin(elapsed + s.phase) * 0.08);
          _dummy.scale.setScalar(s.scale);
          _dummy.updateMatrix();
          lanternMesh.setMatrixAt(i, _dummy.matrix);
        }
        lanternMesh.instanceMatrix.needsUpdate = true;

        // Update 3D golden dust motes
        for (let i = 0; i < moteCount; i++) {
          const m = moteSeeds[i];
          m.y += m.speed * delta;
          if (m.y > 7.5) m.y = -7.5;
          _dummy.position.set(
            m.x + Math.sin(elapsed * 0.9 + m.phase) * 0.25,
            m.y,
            m.z
          );
          _dummy.rotation.set(elapsed + m.phase, elapsed * 0.8, 0);
          const twinkle = m.scale * (0.7 + Math.sin(elapsed * 2.4 + m.phase) * 0.3);
          _dummy.scale.setScalar(twinkle);
          _dummy.updateMatrix();
          moteMesh.setMatrixAt(i, _dummy.matrix);
        }
        moteMesh.instanceMatrix.needsUpdate = true;

        // Dynamic 3D movie camera staging per phase & level act
        if (curPhase === 'GATEWAY') {
          _targetCamPos.set(pointerNormX * 1.2, 1.3 - pointerNormY * 0.6, 11.2);
          _targetLookAt.set(0, 0.8, -4.5);
          rimLight.color.set('#D84B68');
        } else if (curPhase === 'MAP') {
          const actOffset = (curClue - 6.5) * 0.42;
          _targetCamPos.set(
            actOffset + pointerNormX * 1.1,
            2.1 - pointerNormY * 0.5,
            13.2 - Math.abs(actOffset) * 0.2
          );
          _targetLookAt.set(actOffset * 0.35, 0.7, -4.5);
          // Subtle color mood shift across Acts I (1-4), II (5-8), III (9-12)
          if (curClue <= 4) rimLight.color.set('#EAB954');
          else if (curClue <= 8) rimLight.color.set('#5C8AE6');
          else rimLight.color.set('#D84B68');
        } else {
          _targetCamPos.set(
            Math.sin(elapsed * 0.18) * 2.4 + pointerNormX * 0.8,
            1.6 - pointerNormY * 0.4,
            10.8
          );
          _targetLookAt.set(0, 0.9, -4.5);
          rimLight.color.set('#F2A93B');
        }

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 3.2, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 3.2, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 3.2, delta);

        _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _targetLookAt.x, 3.2, delta);
        _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _targetLookAt.y, 3.2, delta);
        _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _targetLookAt.z, 3.2, delta);
        camera.lookAt(_currentLookAt);

        renderer.render(scene, camera);
      }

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
      window.removeEventListener('pointermove', handlePointerMove);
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
