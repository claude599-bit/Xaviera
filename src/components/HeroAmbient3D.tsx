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

function createContactShadowTexture(darkTheme: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    if (darkTheme) {
      grad.addColorStop(0, 'rgba(222, 148, 51, 0.16)');
      grad.addColorStop(0.55, 'rgba(222, 148, 51, 0.05)');
      grad.addColorStop(1, 'rgba(20, 17, 15, 0)');
    } else {
      grad.addColorStop(0, 'rgba(30, 27, 24, 0.24)');
      grad.addColorStop(0.55, 'rgba(30, 27, 24, 0.08)');
      grad.addColorStop(1, 'rgba(30, 27, 24, 0)');
    }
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

export function HeroAmbient2DFallback({ theme = 'light' }: { theme?: 'light' | 'dark' }) {
  const isDark = theme === 'dark';
  return (
    <div
      aria-hidden="true"
      className={`relative w-full h-full min-h-[280px] sm:min-h-[340px] flex flex-col items-center justify-center overflow-hidden p-5 sm:p-6 ${
        isDark
          ? 'bg-[#14110F] border border-white/10'
          : 'bg-[#FAF7F2] border border-black/10'
      }`}
    >
      <svg viewBox="0 0 420 420" className="w-full h-full max-w-[260px] sm:max-w-[340px] opacity-90">
        <defs>
          <radialGradient id={`xav-glow-${theme}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DE9433" stopOpacity="0.28" />
            <stop offset="65%" stopColor="#870B0B" stopOpacity="0.1" />
            <stop offset="100%" stopColor={isDark ? '#14110F' : '#FAF7F2'} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="210" cy="210" r="185" fill={`url(#xav-glow-${theme})`} />
        <ellipse cx="210" cy="210" rx="145" ry="62" transform="rotate(-24 210 210)" fill="none" stroke="#DE9433" strokeWidth="1.2" strokeOpacity="0.55" />
        <ellipse cx="210" cy="210" rx="145" ry="62" transform="rotate(24 210 210)" fill="none" stroke="#870B0B" strokeWidth="0.9" strokeOpacity={isDark ? '0.45' : '0.25'} />
        <line x1="78" y1="78" x2="342" y2="342" stroke="#870B0B" strokeWidth="14" strokeOpacity="0.92" strokeLinecap="square" />
        <line x1="342" y1="78" x2="78" y2="342" stroke="#870B0B" strokeWidth="14" strokeOpacity="0.92" strokeLinecap="square" />
        <polygon
          points="210,128 268,210 210,292 152,210"
          fill={isDark ? '#1A1715' : '#FAF7F2'}
          fillOpacity="0.94"
          stroke="#DE9433"
          strokeWidth="2"
        />
        <polygon
          points="210,156 244,210 210,264 176,210"
          fill="#DE9433"
          fillOpacity="0.88"
        />
      </svg>
      <p
        className={`text-[11px] tracking-[0.2em] uppercase text-center mt-2 ${
          isDark ? 'text-[#E8C58E]' : 'text-[#5C554E]'
        }`}
      >
        Xaviera — L’art de l’accueil à Tropicana
      </p>
    </div>
  );
}

function shouldUse2DFallback(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  if (window.innerWidth < 640) return true;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  if (nav.connection?.saveData) return true;
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 2) {
    return true;
  }
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) {
    return true;
  }
  return false;
}

export default function HeroAmbient3D({ theme = 'light' }: { theme?: 'light' | 'dark' }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [useFallback, setUseFallback] = useState(() => shouldUse2DFallback());

  useEffect(() => {
    const syncFallback = () => {
      setUseFallback(shouldUse2DFallback());
    };
    window.addEventListener('resize', syncFallback);
    window.addEventListener('orientationchange', syncFallback);
    return () => {
      window.removeEventListener('resize', syncFallback);
      window.removeEventListener('orientationchange', syncFallback);
    };
  }, []);

  useEffect(() => {
    if (useFallback) return;

    const mount = containerRef.current;
    if (!mount) return;

    const isDark = theme === 'dark';
    const bgHex = isDark ? '#14110F' : '#FAF7F2';
    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;
    let disposed = false;
    let inViewport = true;

    try {
      const width = mount.clientWidth || 460;
      const height = mount.clientHeight || 460;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.Fog(bgHex, 8.5, 16);

      const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
      camera.position.set(0, 0.45, 7.6);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      const maxDpr = window.innerWidth < 1024 ? 1.5 : 2;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = isDark ? 1.18 : 1.08;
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

      const hemi = new THREE.HemisphereLight(
        isDark ? '#F5E6CF' : '#FAF7F2',
        isDark ? '#2C221E' : '#CFC5B6',
        isDark ? 0.72 : 0.85
      );
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#FFF3DC', isDark ? 2.0 : 1.75);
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

      const rimLight = new THREE.DirectionalLight('#870B0B', isDark ? 1.65 : 1.1);
      rimLight.position.set(-3.5, -2.5, -3.5);
      scene.add(rimLight);

      const rootGroup = new THREE.Group();
      const sculptureGroup = new THREE.Group();

      const burgundyMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#870B0B'),
        metalness: 0.22,
        roughness: 0.3,
        clearcoat: 0.75,
        clearcoatRoughness: 0.2,
      });

      const goldMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#DE9433'),
        metalness: 0.94,
        roughness: 0.16,
        anisotropy: 0.85,
        anisotropyRotation: Math.PI / 4,
      });

      const champagneMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E8C07D'),
        metalness: 0.86,
        roughness: 0.22,
      });

      const stoneMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(isDark ? '#26211D' : '#EAE3D6'),
        metalness: 0.06,
        roughness: 0.74,
      });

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

      const trimGeom = new THREE.BoxGeometry(0.045, 3.05, 0.24);
      const trimA = new THREE.Mesh(trimGeom, champagneMat);
      trimA.rotation.z = Math.PI / 5.1;
      trimA.position.z = 0.01;
      sculptureGroup.add(trimA);

      const trimB = new THREE.Mesh(trimGeom, champagneMat);
      trimB.rotation.z = -Math.PI / 5.1;
      trimB.position.z = -0.03;
      sculptureGroup.add(trimB);

      const diamondGeom = new THREE.OctahedronGeometry(0.54, 0);
      const diamond = new THREE.Mesh(diamondGeom, goldMat);
      diamond.scale.set(0.76, 1.16, 0.48);
      diamond.position.z = 0.08;
      diamond.castShadow = !isSoftwareGl;
      sculptureGroup.add(diamond);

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

      const shadowTex = createContactShadowTexture(isDark);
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
        opacity: isDark ? 0.85 : 0.72,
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
        targetRotY = nx * 0.56;
        targetRotX = ny * 0.26;
      };

      const onScroll = () => {
        scrollRatio = Math.min(Math.max(window.scrollY / 900, 0), 1);
      };

      mount.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });

      const onResize = () => {
        if (!mount || !renderer) return;
        const w = mount.clientWidth || 460;
        const h = mount.clientHeight || 460;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        const nextDpr = window.innerWidth < 1024 ? 1.5 : 2;
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, nextDpr));
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);
      const resizeObserver =
        typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
      resizeObserver?.observe(mount);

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
      let loopActive = false;

      const tick = () => {
        if (disposed || !renderer || !inViewport) {
          loopActive = false;
          return;
        }
        loopActive = true;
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

      const startLoop = () => {
        if (disposed || loopActive || !inViewport) return;
        clock.getDelta();
        loopActive = true;
        if (isSoftwareGl) {
          renderer?.render(scene, camera);
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      const intersectionObserver =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver(
              (entries) => {
                const entry = entries[0];
                inViewport = Boolean(entry?.isIntersecting);
                if (inViewport) {
                  startLoop();
                } else {
                  loopActive = false;
                  cancelAnimationFrame(frameId);
                  clearTimeout(frameId);
                }
              },
              { threshold: 0.05 }
            )
          : null;
      intersectionObserver?.observe(mount);

      startLoop();

      return () => {
        disposed = true;
        loopActive = false;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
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
  }, [theme, useFallback]);

  if (useFallback) {
    return <HeroAmbient2DFallback theme={theme} />;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`w-full h-full min-h-[280px] sm:min-h-[360px] overflow-hidden ${
        theme === 'dark'
          ? 'bg-[#14110F] border border-white/10'
          : 'bg-[#FAF7F2] border border-black/10'
      }`}
    />
  );
}
