"use client";

import { useEffect, useRef } from "react";

// A slowly turning iridescent chrome heart. Rotation also follows page scroll a little.
// Loaded lazily, paused when off-screen, static when the user prefers reduced motion.
export default function ChromeHeart({ className = "" }: { className?: string }) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      // Custom "studio" of glowing colored panels: this is what the chrome reflects,
      // giving the coral / teal / lilac / green sheen instead of plain silver.
      const studio = new THREE.Scene();
      studio.background = new THREE.Color(0x0d0d10);
      const panels: [number, [number, number, number], [number, number, number], [number, number]][] = [
        [0xff5a48, [-6, 2, 3], [0, Math.PI / 2.5, 0], [6, 10]],
        [0x4fe0d0, [6, 1, 2], [0, -Math.PI / 2.5, 0], [6, 10]],
        [0x8f7dff, [0, 7, 0], [Math.PI / 2, 0, 0], [14, 8]],
        [0x3fa02c, [0, -7, 1], [-Math.PI / 2, 0, 0], [14, 6]],
        [0xc9f3ff, [2, 3, 7], [0, Math.PI, 0], [3, 3]],
        [0xff8fb0, [-3, -2, 7], [0, Math.PI, 0], [4, 2]],
      ];
      for (const [c, pos, rot, [w, h]] of panels) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
        m.position.set(...pos);
        m.rotation.set(...rot);
        m.lookAt(0, 0, 0);
        studio.add(m);
      }
      scene.environment = pmrem.fromScene(studio, 0.03).texture;

      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 0, 9);

      // Heart outline → extruded with a fat bevel so it reads as a chunky, glossy object.
      const s = new THREE.Shape();
      s.moveTo(0, -1.6);
      s.bezierCurveTo(-0.6, -1.05, -2.2, -0.2, -2.2, 0.85);
      s.bezierCurveTo(-2.2, 1.8, -1.2, 2.2, -0.55, 2.0);
      s.bezierCurveTo(-0.25, 1.9, -0.05, 1.65, 0, 1.4);
      s.bezierCurveTo(0.05, 1.65, 0.25, 1.9, 0.55, 2.0);
      s.bezierCurveTo(1.2, 2.2, 2.2, 1.8, 2.2, 0.85);
      s.bezierCurveTo(2.2, -0.2, 0.6, -1.05, 0, -1.6);
      const geo = new THREE.ExtrudeGeometry(s, {
        depth: 0.7, bevelEnabled: true, bevelThickness: 0.45, bevelSize: 0.35, bevelSegments: 16, curveSegments: 48,
      });
      geo.center();

      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, metalness: 1, roughness: 0.14, envMapIntensity: 1.6,
        iridescence: 1, iridescenceIOR: 2.0, iridescenceThicknessMinimum: 250, iridescenceThicknessMaximum: 1100,
        clearcoat: 1, clearcoatRoughness: 0.15,
      });
      const heart = new THREE.Mesh(geo, mat);
      scene.add(heart);

      // Colored rim lights for the coral / lilac / teal sheen.
      const lights: [number, [number, number, number]][] = [
        [0xff7a6b, [-4, 3, 4]], [0xa99cff, [4, -2, 3]], [0x5fe3d0, [0, 4, -3]], [0xd4f56a, [3, 3, 2]],
      ];
      for (const [c, p] of lights) {
        const l = new THREE.PointLight(c, 60, 25);
        l.position.set(...p);
        scene.add(l);
      }

      const resize = () => {
        const { width, height } = el.getBoundingClientRect();
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(el);

      let raf = 0;
      const t0 = performance.now();
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible) return;
        const t = (performance.now() - t0) / 1000;
        const scroll = window.scrollY / window.innerHeight;
        heart.rotation.y = Math.sin((reduced ? 0 : t * 0.5)) * 0.75 + Math.min(scroll, 1) * 0.6;
        heart.rotation.x = -0.25 + Math.sin(t * 0.6) * (reduced ? 0 : 0.08);
        heart.position.y = reduced ? 0 : Math.sin(t * 0.9) * 0.12;
        renderer.render(scene, camera);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        geo.dispose();
        mat.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={mount} className={className} aria-hidden />;
}
