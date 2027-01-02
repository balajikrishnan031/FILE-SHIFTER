"use client";

import React, { useEffect, useRef, useState } from "react";

interface FloatCardSpec {
  code: string;
  label: string;
  accent: string;
  x: number;
  y: number;
  z: number;
  rotZ: number;
  phase: number;
  speed: number;
}

const FLOAT_CARDS: FloatCardSpec[] = [
  { code: "PDF", label: "Document", accent: "#C8922A", x: -4.2, y: 1.05, z: -0.6, rotZ: -0.14, phase: 0.0, speed: 0.55 },
  { code: "DOCX", label: "OpenXML", accent: "#A47118", x: 4.15, y: 1.25, z: -1.1, rotZ: 0.16, phase: 1.5, speed: 0.48 },
  { code: "JPG", label: "Image", accent: "#D4A036", x: -4.65, y: -1.35, z: -1.4, rotZ: 0.11, phase: 3.0, speed: 0.52 },
  { code: "ZIP", label: "Archive", accent: "#B4831D", x: 4.45, y: -1.2, z: -0.8, rotZ: -0.13, phase: 4.2, speed: 0.44 },
];

function createGoldSheetTexture(THREE: typeof import("three"), spec: FloatCardSpec) {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 410;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 320, 410);
  grad.addColorStop(0, "rgba(255, 253, 246, 0.92)");
  grad.addColorStop(1, "rgba(244, 232, 206, 0.78)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 410);

  // Subtle gold top ribbon
  ctx.fillStyle = spec.accent;
  ctx.fillRect(0, 0, 320, 8);

  // Format badge
  ctx.fillStyle = "rgba(200, 146, 42, 0.16)";
  ctx.fillRect(28, 36, 100, 38);
  ctx.fillStyle = spec.accent;
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(spec.code, 46, 62);

  ctx.fillStyle = "#2B2118";
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(spec.label, 28, 128);

  // Soft minimal content lines
  [240, 195, 255, 165, 215].forEach((w, i) => {
    ctx.fillStyle = i === 0 ? "rgba(164, 113, 24, 0.22)" : "rgba(43, 33, 24, 0.08)";
    ctx.fillRect(28, 166 + i * 32, w, 10);
  });

  ctx.fillStyle = "rgba(164, 113, 24, 0.2)";
  ctx.fillRect(28, 344, 264, 1.5);
  ctx.fillStyle = "#6A5A49";
  ctx.font = "500 14px system-ui, -apple-system, sans-serif";
  ctx.fillText("SHIFTO AI · GOLDEN GLASS", 28, 376);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 2;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Frameless full-bleed background 3D Golden Sandal Glass scene.
 * Optimized for low-end laptops (DPR <= 1.5, pauses offscreen, honors reduced motion).
 */
export const HeroScene3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [ok, setOk] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.getAttribute("data-reduced-motion") === "true";
    if (reduced) {
      queueMicrotask(() => setOk(false));
      return;
    }

    let disposed = false;
    let visible = true;
    let raf = 0;
    const cleanups: (() => void)[] = [];

    (async () => {
      try {
        const THREE = await import("three");
        if (disposed || !container) return;

        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || 720;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(w, h);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;

        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
        camera.position.set(0, 0, 9.2);

        // Warm champagne & golden studio lighting
        scene.add(new THREE.AmbientLight(0xfff8ea, 1.6));
        const key = new THREE.DirectionalLight(0xfff3d4, 1.85);
        key.position.set(5, 6, 7);
        scene.add(key);
        const rim = new THREE.PointLight(0xe6b84c, 3.2, 20);
        rim.position.set(-6, 2, 3);
        scene.add(rim);
        const warmFill = new THREE.PointLight(0xf6dc8a, 2.4, 20);
        warmFill.position.set(6, -2, 3);
        scene.add(warmFill);

        // Subtle sweeping translucent golden orbital rings behind the center title
        const ringGeo1 = new THREE.TorusGeometry(3.65, 0.035, 18, 96);
        const ringMat1 = new THREE.MeshPhysicalMaterial({
          color: 0xe6b84c,
          roughness: 0.2,
          metalness: 0.45,
          transparent: true,
          opacity: 0.34,
          clearcoat: 1,
        });
        const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
        ring1.position.set(0, 0, -2.2);
        ring1.rotation.x = 1.18;
        scene.add(ring1);

        const ringGeo2 = new THREE.TorusGeometry(4.55, 0.024, 16, 96);
        const ringMat2 = new THREE.MeshPhysicalMaterial({
          color: 0xc8922a,
          roughness: 0.25,
          metalness: 0.38,
          transparent: true,
          opacity: 0.22,
        });
        const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
        ring2.position.set(0, 0, -2.8);
        ring2.rotation.x = 1.32;
        ring2.rotation.y = 0.28;
        scene.add(ring2);

        // Soft floating champagne glass spheres
        const sphereGeo = new THREE.SphereGeometry(0.42, 22, 22);
        const sphereMat = new THREE.MeshPhysicalMaterial({
          color: 0xf6dc8a,
          roughness: 0.14,
          metalness: 0.08,
          transparent: true,
          opacity: 0.38,
          clearcoat: 1,
        });
        const spheres = [
          { x: -2.9, y: 2.1, z: -2.4, s: 1.1, p: 0.4 },
          { x: 3.1, y: -2.0, z: -2.2, s: 1.35, p: 1.9 },
          { x: 0.2, y: 2.65, z: -3.4, s: 0.85, p: 3.2 },
          { x: -5.4, y: -0.1, z: -2.5, s: 0.7, p: 4.5 },
          { x: 5.5, y: 0.2, z: -2.6, s: 0.8, p: 5.3 },
        ].map((cfg) => {
          const m = new THREE.Mesh(sphereGeo, sphereMat);
          m.position.set(cfg.x, cfg.y, cfg.z);
          m.scale.setScalar(cfg.s);
          scene.add(m);
          return { mesh: m, baseY: cfg.y, baseX: cfg.x, phase: cfg.p };
        });

        // Floating frameless golden glass format slabs
        const sheetGeo = new THREE.BoxGeometry(1.48, 1.92, 0.055);
        const edgeMat = new THREE.MeshPhysicalMaterial({
          color: 0xf6dc8a,
          roughness: 0.22,
          metalness: 0.3,
          transparent: true,
          opacity: 0.65,
        });

        const cards = FLOAT_CARDS.map((spec) => {
          const tex = createGoldSheetTexture(THREE, spec);
          const frontMat = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.3,
            metalness: 0.06,
            transparent: true,
            opacity: 0.85,
          });
          const backMat = new THREE.MeshStandardMaterial({
            color: 0xf7eedc,
            roughness: 0.35,
            transparent: true,
            opacity: 0.74,
          });
          const mesh = new THREE.Mesh(sheetGeo, [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, backMat]);
          mesh.add(
            new THREE.LineSegments(
              new THREE.EdgesGeometry(sheetGeo),
              new THREE.LineBasicMaterial({ color: 0xc8922a, transparent: true, opacity: 0.28 })
            )
          );
          mesh.position.set(spec.x, spec.y, spec.z);
          scene.add(mesh);
          return { mesh, spec, tex, frontMat, backMat };
        });

        let pointerX = 0;
        let pointerY = 0;
        const onPointer = (e: PointerEvent) => {
          pointerX = (e.clientX / window.innerWidth - 0.5) * 0.45;
          pointerY = (e.clientY / window.innerHeight - 0.5) * 0.25;
        };
        const onResize = () => {
          if (!container) return;
          const nw = container.clientWidth || window.innerWidth;
          const nh = container.clientHeight || 720;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
          const scaleFactor = nw < 768 ? 0.58 : nw < 1024 ? 0.78 : 1;
          cards.forEach((c) => {
            c.mesh.visible = nw >= 640;
            c.mesh.scale.setScalar(scaleFactor);
          });
        };
        onResize();

        const observer = new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;
          },
          { threshold: 0.05 }
        );
        observer.observe(container);

        window.addEventListener("pointermove", onPointer, { passive: true });
        window.addEventListener("resize", onResize);

        const start = performance.now();
        const animate = () => {
          if (disposed) return;
          raf = requestAnimationFrame(animate);
          if (!visible || document.hidden) return;

          const t = (performance.now() - start) * 0.001;

          camera.position.x += (pointerX - camera.position.x) * 0.03;
          camera.position.y += (-pointerY - camera.position.y) * 0.03;
          camera.lookAt(0, 0, -1);

          ring1.rotation.z = t * 0.14;
          ring1.rotation.y = Math.sin(t * 0.2) * 0.18;
          ring2.rotation.z = -t * 0.1;

          spheres.forEach((s) => {
            s.mesh.position.y = s.baseY + Math.sin(t * 0.65 + s.phase) * 0.28;
            s.mesh.position.x = s.baseX + Math.cos(t * 0.45 + s.phase) * 0.18;
          });

          cards.forEach((c) => {
            const { spec } = c;
            c.mesh.position.y = spec.y + Math.sin(t * spec.speed + spec.phase) * 0.32;
            c.mesh.position.x = spec.x + Math.cos(t * spec.speed * 0.7 + spec.phase) * 0.22;
            c.mesh.rotation.y = Math.sin(t * 0.42 + spec.phase) * 0.28 + (spec.x < 0 ? 0.28 : -0.28);
            c.mesh.rotation.x = Math.cos(t * 0.35 + spec.phase) * 0.08;
            c.mesh.rotation.z = spec.rotZ + Math.sin(t * 0.3 + spec.phase) * 0.05;
          });

          renderer.render(scene, camera);
        };
        animate();

        cleanups.push(
          () => observer.disconnect(),
          () => window.removeEventListener("pointermove", onPointer),
          () => window.removeEventListener("resize", onResize),
          () => {
            renderer.dispose();
            ringGeo1.dispose();
            ringMat1.dispose();
            ringGeo2.dispose();
            ringMat2.dispose();
            sphereGeo.dispose();
            sphereMat.dispose();
            sheetGeo.dispose();
            edgeMat.dispose();
            cards.forEach((c) => {
              c.tex.dispose();
              c.frontMat.dispose();
              c.backMat.dispose();
            });
          }
        );
      } catch {
        setOk(false);
      }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cleanups.forEach((fn) => fn());
    };
  }, []);

  if (!ok) return null;

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full overflow-hidden"
    />
  );
};
