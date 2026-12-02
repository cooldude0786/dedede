"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function HeroThreeCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0, 0.5, 11);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Ambient + Netflix red key light
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const redLight = new THREE.PointLight(0xe50914, 18, 30);
    redLight.position.set(4, 3, 6);
    scene.add(redLight);

    const coolLight = new THREE.PointLight(0x46d369, 8, 25);
    coolLight.position.set(-5, -2, 5);
    scene.add(coolLight);

    // Architecture constellation nodes
    const nodePositions: [number, number, number][] = [
      [-5.2, 1.8, -1.2],
      [-2.8, -1.4, 0.6],
      [-0.8, 2.2, 0.4],
      [1.8, 0.4, -0.8],
      [3.9, 2.1, 0.8],
      [5.4, -0.6, -0.4],
      [2.1, -2.1, 0.9],
      [-4.1, -2.0, -1.5],
      [0.2, -0.3, 1.4],
    ];

    const nodeMeshes: THREE.Mesh[] = [];
    const sphereGeo = new THREE.IcosahedronGeometry(0.32, 1);
    const ringGeo = new THREE.TorusGeometry(0.55, 0.02, 8, 32);

    nodePositions.forEach((pos, idx) => {
      const isAccent = idx % 3 === 0;
      const mat = new THREE.MeshStandardMaterial({
        color: isAccent ? 0xe50914 : 0x2b2b2b,
        emissive: isAccent ? 0xe50914 : 0x111111,
        emissiveIntensity: isAccent ? 0.55 : 0.25,
        roughness: 0.35,
        metalness: 0.6,
        wireframe: idx % 2 === 1,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(...pos);
      rootGroup.add(mesh);
      nodeMeshes.push(mesh);

      if (isAccent) {
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xe50914,
          transparent: true,
          opacity: 0.28,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI * 0.35;
        mesh.add(ring);
      }
    });

    // Connection edges + moving data packets
    const edges: [number, number][] = [
      [0, 1],
      [0, 2],
      [1, 8],
      [2, 8],
      [8, 3],
      [3, 4],
      [3, 5],
      [3, 6],
      [1, 7],
      [7, 6],
      [4, 5],
    ];

    const curves: THREE.QuadraticBezierCurve3[] = [];
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
    });

    edges.forEach(([a, b], i) => {
      const start = new THREE.Vector3(...nodePositions[a]);
      const end = new THREE.Vector3(...nodePositions[b]);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.z += i % 2 === 0 ? 0.8 : -0.6;
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      curves.push(curve);

      const points = curve.getPoints(24);
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      rootGroup.add(new THREE.Line(geo, lineMat));
    });

    const packetGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const packets = curves.map((curve, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        color: idx % 3 === 0 ? 0xe50914 : idx % 3 === 1 ? 0x46d369 : 0xffffff,
      });
      const mesh = new THREE.Mesh(packetGeo, mat);
      rootGroup.add(mesh);
      return {
        mesh,
        curve,
        offset: (idx * 0.19) % 1,
        speed: 0.14 + (idx % 4) * 0.04,
      };
    });

    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      targetX = nx * 0.18;
      targetY = -ny * 0.12;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const elapsed = clock.getElapsedTime();

      rootGroup.rotation.y += (targetX - rootGroup.rotation.y) * 0.04;
      rootGroup.rotation.x += (targetY - rootGroup.rotation.x) * 0.04;

      nodeMeshes.forEach((mesh, idx) => {
        mesh.rotation.y = elapsed * (0.25 + (idx % 3) * 0.1);
        mesh.rotation.x = elapsed * 0.15;
      });

      packets.forEach((p) => {
        const t = (p.offset + elapsed * p.speed) % 1;
        p.curve.getPoint(t, p.mesh.position);
      });

      renderer?.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      if (renderer && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer?.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
    />
  );
}
