import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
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

function createSoftParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(222, 148, 51, 0.95)');
    grad.addColorStop(0.45, 'rgba(222, 148, 51, 0.35)');
    grad.addColorStop(1, 'rgba(222, 148, 51, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(30, 27, 24, 0.24)');
    grad.addColorStop(0.55, 'rgba(30, 27, 24, 0.08)');
    grad.addColorStop(1, 'rgba(30, 27, 24, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChamferedRibbonGeometry(): THREE.ExtrudeGeometry {
  const w = 0.14;
  const h = 1.62;
  const c = 0.035;
  const shape = new THREE.Shape();
  shape.moveTo(-w + c, -h);
  shape.lineTo(w - c, -h);
  shape.lineTo(w, -h + c);
  shape.lineTo(w, h - c);
  shape.lineTo(w - c, h);
  shape.lineTo(-w + c, h);
  shape.lineTo(-w, h - c);
  shape.lineTo(-w, -h + c);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geom.center();
  return geom;
}

export function HeroAmbient2DFallback() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full h-full min-h-[340px] flex flex-col items-center justify-center bg-[#FAF7F2] border border-black/10 overflow-hidden p-6"
    >
      <svg viewBox="0 0 420 420" className="w-full h-full max-w-[360px] opacity-90">
        <defs>
          <radialGradient id="xav-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DE9433" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#870B0B" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#FAF7F2" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="210" cy="210" r="185" fill="url(#xav-glow)" />
        <ellipse cx="210" cy="210" rx="145" ry="62" transform="rotate(-24 210 210)" fill="none" stroke="#DE9433" strokeWidth="1.2" strokeOpacity="0.55" />
        <ellipse cx="210" cy="210" rx="145" ry="62" transform="rotate(24 210 210)" fill="none" stroke="#870B0B" strokeWidth="0.9" strokeOpacity="0.25" />
        <line x1="78" y1="78" x2="342" y2="342" stroke="#870B0B" strokeWidth="14" strokeOpacity="0.88" strokeLinecap="square" />
        <line x1="342" y1="78" x2="78" y2="342" stroke="#870B0B" strokeWidth="14" strokeOpacity="0.88" strokeLinecap="square" />
        <polygon
          points="210,128 268,210 210,292 152,210"
          fill="#FAF7F2"
          fillOpacity="0.92"
          stroke="#DE9433"
          strokeWidth="2"
        />
        <polygon
          points="210,156 244,210 210,264 176,210"
          fill="#DE9433"
          fillOpacity="0.85"
        />
      </svg>
      <p className="text-[11px] text-[#5C554E] tracking-wide text-center mt-2">
        XAVIERA — L’art de l’accueil à Tropicana
      </p>
    </div>
  );
}

export default function HeroAmbient3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallViewport = typeof window !== 'undefined' && window.innerWidth < 640;

    if (prefersReduced || isSmallViewport) {
      setUseFallback(true);
      return;
    }

    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;
    let disposed = false;

    try {
      const width = mount.clientWidth || 460;
      const height = mount.clientHeight || 460;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#FAF7F2');
      scene.fog = new THREE.Fog('#FAF7F2', 8.5, 16);

      const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
      camera.position.set(0, 0.45, 7.6);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const onContextLost = (e: Event) => {
        e.preventDefault();
        setUseFallback(true);
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      pmrem.dispose();

      // Éclairage studio 3 points chaud / neutre
      const hemi = new THREE.HemisphereLight('#FAF7F2', '#CFC5B6', 0.85);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#FFF3DC', 1.75);
      keyLight.position.set(4.5, 6.5, 5.5);
      if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.left = -3.5;
        keyLight.shadow.camera.right = 3.5;
        keyLight.shadow.camera.top = 3.5;
        keyLight.shadow.camera.bottom = -3.5;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight('#E5DACA', 0.65);
      fillLight.position.set(-4.5, 2.0, 3.5);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight('#870B0B', 1.1);
      rimLight.position.set(-3.5, -2.5, -3.5);
      scene.add(rimLight);

      // Sculpture architecturale composite Xaviera (8 pièces distinctes)
      const rootGroup = new THREE.Group();
      const sculptureGroup = new THREE.Group();

      const burgundyMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#870B0B'),
        metalness: 0.18,
        roughness: 0.34,
        clearcoat: 0.65,
        clearcoatRoughness: 0.22,
      });

      const goldMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#DE9433'),
        metalness: 0.94,
        roughness: 0.18,
        anisotropy: 0.8,
        anisotropyRotation: Math.PI / 4,
      });

      const champagneMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E8C07D'),
        metalness: 0.85,
        roughness: 0.24,
      });

      const stoneMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#EAE3D6'),
        metalness: 0.04,
        roughness: 0.78,
      });

      // 1 & 2. Branches principales du X chanfreinées
      const ribbonGeom = createChamferedRibbonGeometry();
      const ribbonA = new THREE.Mesh(ribbonGeom, burgundyMat);
      ribbonA.rotation.z = Math.PI / 5.1;
      ribbonA.castShadow = !isSoftwareGl;
      sculptureGroup.add(ribbonA);

      const ribbonB = new THREE.Mesh(ribbonGeom, burgundyMat);
      ribbonB.rotation.z = -Math.PI / 5.1;
      ribbonB.position.z = -0.04;
      ribbonB.castShadow = !isSoftwareGl;
      sculptureGroup.add(ribbonB);

      // 3 & 4. Lisérés dorés épousant l'intersection
      const trimGeom = new THREE.BoxGeometry(0.045, 3.05, 0.24);
      const trimA = new THREE.Mesh(trimGeom, champagneMat);
      trimA.rotation.z = Math.PI / 5.1;
      trimA.position.z = 0.01;
      sculptureGroup.add(trimA);

      const trimB = new THREE.Mesh(trimGeom, champagneMat);
      trimB.rotation.z = -Math.PI / 5.1;
      trimB.position.z = -0.03;
      sculptureGroup.add(trimB);

      // 5. Losange central sculpté en laiton/or brossé
      const diamondGeom = new THREE.OctahedronGeometry(0.54, 0);
      const diamond = new THREE.Mesh(diamondGeom, goldMat);
      diamond.scale.set(0.76, 1.16, 0.48);
      diamond.position.z = 0.08;
      diamond.castShadow = !isSoftwareGl;
      sculptureGroup.add(diamond);

      // 6 & 7. Double anneau orbital incliné
      const outerRingGeom = new THREE.TorusGeometry(2.05, 0.022, 16, 84);
      const outerRing = new THREE.Mesh(outerRingGeom, goldMat);
      outerRing.rotation.x = Math.PI / 2.5;
      outerRing.rotation.y = 0.32;
      sculptureGroup.add(outerRing);

      const innerRingGeom = new THREE.TorusGeometry(1.52, 0.014, 14, 72);
      const innerRing = new THREE.Mesh(innerRingGeom, champagneMat);
      innerRing.rotation.x = -Math.PI / 3.1;
      innerRing.rotation.y = -0.28;
      sculptureGroup.add(innerRing);

      sculptureGroup.position.y = 0.22;
      rootGroup.add(sculptureGroup);

      // 8 & 9. Socle pierre architecturale & bague dorée
      const plinthGeom = new THREE.CylinderGeometry(1.42, 1.62, 0.16, 48);
      const plinth = new THREE.Mesh(plinthGeom, stoneMat);
      plinth.position.y = -1.96;
      plinth.receiveShadow = !isSoftwareGl;
      rootGroup.add(plinth);

      const plinthTrimGeom = new THREE.TorusGeometry(1.44, 0.016, 12, 64);
      const plinthTrim = new THREE.Mesh(plinthTrimGeom, goldMat);
      plinthTrim.rotation.x = Math.PI / 2;
      plinthTrim.position.y = -1.88;
      rootGroup.add(plinthTrim);

      // 10. Ombre douce de contact ancrée au sol
      const shadowTex = createContactShadowTexture();
      const shadowPlaneGeom = new THREE.PlaneGeometry(3.8, 3.8);
      const shadowPlaneMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      });
      const shadowPlane = new THREE.Mesh(shadowPlaneGeom, shadowPlaneMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -2.05;
      rootGroup.add(shadowPlane);

      // 11. Poussière dorée flottante discrète
      const particleCount = 36;
      const particlePos = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2;
        const radius = 1.6 + (i % 5) * 0.34;
        particlePos[i * 3] = Math.cos(angle) * radius;
        particlePos[i * 3 + 1] = ((i % 7) - 3) * 0.58;
        particlePos[i * 3 + 2] = Math.sin(angle) * (radius * 0.55);
      }
      const particleGeom = new THREE.BufferGeometry();
      particleGeom.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
      const particleTex = createSoftParticleTexture();
      const particleMat = new THREE.PointsMaterial({
        size: 0.08,
        map: particleTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        sizeAttenuation: true,
      });
      const particles = new THREE.Points(particleGeom, particleMat);
      rootGroup.add(particles);

      scene.add(rootGroup);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      mount.innerHTML = '';
      mount.appendChild(renderer.domElement);

      let targetRotX = 0.06;
      let targetRotY = -0.22;
      let scrollRatio = 0;

      const onPointerMove = (ev: PointerEvent) => {
        const rect = mount.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = (ev.clientX - rect.left) / rect.width - 0.5;
        const ny = (ev.clientY - rect.top) / rect.height - 0.5;
        targetRotY = nx * 0.52;
        targetRotX = ny * 0.24;
      };

      const onScroll = () => {
        scrollRatio = Math.min(Math.max(window.scrollY / 600, 0), 1);
      };

      mount.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });

      const onResize = () => {
        if (!mount || !renderer) return;
        const w = mount.clientWidth || 460;
        const h = mount.clientHeight || 460;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      const afterDraw = (cb: () => void) => {
        if (!renderer || disposed) return;
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) return;
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
        } else {
          frameId = window.setTimeout(cb, 80);
        }
      };

      const clock = new THREE.Clock();
      const tick = () => {
        if (disposed || !renderer) return;
        const dt = Math.min(clock.getDelta(), 0.08);
        const elapsed = clock.getElapsedTime();

        sculptureGroup.rotation.y = THREE.MathUtils.damp(
          sculptureGroup.rotation.y,
          targetRotY + Math.sin(elapsed * 0.35) * 0.16 + scrollRatio * 0.35,
          3.4,
          dt
        );
        sculptureGroup.rotation.x = THREE.MathUtils.damp(
          sculptureGroup.rotation.x,
          targetRotX + scrollRatio * 0.08,
          3.4,
          dt
        );
        sculptureGroup.position.y = 0.22 + Math.sin(elapsed * 0.9) * 0.045;

        diamond.rotation.y += dt * 0.45;
        outerRing.rotation.z += dt * 0.2;
        innerRing.rotation.z -= dt * 0.14;
        particles.rotation.y = elapsed * 0.04;

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      if (isSoftwareGl) {
        renderer.render(scene, camera);
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        renderer?.domElement.removeEventListener('webglcontextlost', onContextLost);
        mount.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);

        ribbonGeom.dispose();
        trimGeom.dispose();
        diamondGeom.dispose();
        outerRingGeom.dispose();
        innerRingGeom.dispose();
        plinthGeom.dispose();
        plinthTrimGeom.dispose();
        shadowPlaneGeom.dispose();
        particleGeom.dispose();

        burgundyMat.dispose();
        goldMat.dispose();
        champagneMat.dispose();
        stoneMat.dispose();
        shadowPlaneMat.dispose();
        particleMat.dispose();

        shadowTex.dispose();
        particleTex.dispose();
        envTexture.dispose();
        renderer?.dispose();
      };
    } catch {
      setUseFallback(true);
    }
  }, []);

  if (useFallback) {
    return <HeroAmbient2DFallback />;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="w-full h-full min-h-[360px] border border-black/10 bg-[#FAF7F2] overflow-hidden"
    />
  );
}
