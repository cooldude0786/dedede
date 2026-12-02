"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RotateCcw } from "lucide-react";
import type { DiagramDefinition, DiagramNode, DiagramStep, NodeKind } from "@/data/workshopContent";

interface ArchitectureThreeCanvasProps {
  diagram: DiagramDefinition;
  activeStepId: string | null;
  visibleSteps: DiagramStep[];
}

const KIND_COLORS: Record<NodeKind, number> = {
  client: 0x38bdf8,
  lb: 0xf59e0b,
  app: 0xe50914,
  replica: 0xef4444,
  cache: 0xa855f7,
  db: 0x3b82f6,
  queue: 0x22d3ee,
  analytics: 0x46d369,
  external: 0x94a3b8,
};

const STEP_COLOR_HEX: Record<DiagramStep["color"], number> = {
  red: 0xe50914,
  green: 0x46d369,
  amber: 0xf59e0b,
  blue: 0x3b82f6,
  purple: 0xa855f7,
};

function createGeometryForKind(kind: NodeKind): THREE.BufferGeometry {
  switch (kind) {
    case "db":
    case "cache":
      return new THREE.CylinderGeometry(0.55, 0.55, 0.9, 24);
    case "lb":
      return new THREE.OctahedronGeometry(0.62, 0);
    case "queue":
      return new THREE.BoxGeometry(1.25, 0.55, 0.65);
    default:
      return new THREE.BoxGeometry(1.1, 0.72, 0.6);
  }
}

function disposeGroupChildren(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}

export default function ArchitectureThreeCanvas({
  diagram,
  activeStepId,
  visibleSteps,
}: ArchitectureThreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dynamicGroupRef = useRef<THREE.Group | null>(null);
  const nodeMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const activeCurveRef = useRef<THREE.QuadraticBezierCurve3 | null>(null);
  const packetRef = useRef<THREE.Mesh | null>(null);
  const highlightedIdsRef = useRef<Set<string>>(new Set());
  const nodesRef = useRef<DiagramNode[]>(diagram.nodes);

  const [projectedLabels, setProjectedLabels] = useState<
    Record<string, { x: number; y: number; visible: boolean }>
  >({});
  const rotationRef = useRef({ rx: 0.14, ry: 0 });
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const activeStep = useMemo(
    () => visibleSteps.find((s) => s.id === activeStepId) ?? visibleSteps[0] ?? null,
    [visibleSteps, activeStepId],
  );

  const highlightedNodeIds = useMemo(() => {
    const set = new Set<string>();
    if (activeStep) {
      set.add(activeStep.from);
      set.add(activeStep.to);
    }
    return set;
  }, [activeStep]);

  highlightedIdsRef.current = highlightedNodeIds;
  nodesRef.current = diagram.nodes;

  // Effect 1: Create a single persistent WebGLRenderer for the component lifetime
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      44,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0, 0.6, 10.5);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const grid = new THREE.GridHelper(16, 16, 0x2d2d2d, 0x1e1e1e);
    grid.position.y = -2.25;
    stageGroup.add(grid);

    const dynamicGroup = new THREE.Group();
    stageGroup.add(dynamicGroup);
    dynamicGroupRef.current = dynamicGroup;

    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(4, 7, 8);
    scene.add(keyLight);

    const accentLight = new THREE.PointLight(0xe50914, 10, 22);
    accentLight.position.set(-4, 3, 5);
    scene.add(accentLight);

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
    let frameCounter = 0;

    const animate = () => {
      const elapsed = clock.getElapsedTime();

      stageGroup.rotation.x += (rotationRef.current.rx - stageGroup.rotation.x) * 0.1;
      stageGroup.rotation.y += (rotationRef.current.ry - stageGroup.rotation.y) * 0.1;

      nodeMeshesRef.current.forEach((mesh, id) => {
        const isActive = highlightedIdsRef.current.has(id);
        const targetScale = isActive ? 1.12 + Math.sin(elapsed * 4) * 0.04 : 1;
        mesh.scale.setScalar(targetScale);
      });

      if (packetRef.current && activeCurveRef.current) {
        const t = (elapsed * 0.55) % 1;
        activeCurveRef.current.getPoint(t, packetRef.current.position);
      }

      renderer?.render(scene, camera);

      frameCounter += 1;
      if (frameCounter % 2 === 0 && container) {
        const w = container.clientWidth;
        const h = Math.max(container.clientHeight, 1);
        const nextLabels: Record<string, { x: number; y: number; visible: boolean }> = {};
        stageGroup.updateMatrixWorld();

        nodesRef.current.forEach((node) => {
          const mesh = nodeMeshesRef.current.get(node.id);
          if (!mesh) return;
          const worldVec = new THREE.Vector3();
          mesh.getWorldPosition(worldVec);
          worldVec.y -= 0.72;
          worldVec.project(camera);
          const x = (worldVec.x * 0.5 + 0.5) * w;
          const y = (-worldVec.y * 0.5 + 0.5) * h;
          nextLabels[node.id] = {
            x,
            y,
            visible: worldVec.z < 1 && x > 10 && x < w - 10 && y > 10 && y < h - 10,
          };
        });
        setProjectedLabels(nextLabels);
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposeGroupChildren(dynamicGroup);
      dynamicGroupRef.current = null;
      nodeMeshesRef.current.clear();
      activeCurveRef.current = null;
      packetRef.current = null;
      if (renderer && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer?.dispose();
    };
  }, []);

  // Effect 2: Rebuild only lightweight scene meshes inside dynamicGroup when diagram/step changes
  useEffect(() => {
    const dynamicGroup = dynamicGroupRef.current;
    if (!dynamicGroup) return;

    disposeGroupChildren(dynamicGroup);
    nodeMeshesRef.current.clear();
    activeCurveRef.current = null;
    packetRef.current = null;

    const nodePosMap = new Map<string, THREE.Vector3>();

    diagram.nodes.forEach((node: DiagramNode) => {
      const colorHex = KIND_COLORS[node.kind];
      const isActive = highlightedNodeIds.has(node.id);
      const geo = createGeometryForKind(node.kind);
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: isActive ? 0.55 : 0.16,
        roughness: 0.35,
        metalness: 0.45,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...node.position);
      dynamicGroup.add(mesh);

      const edgesGeo = new THREE.EdgesGeometry(geo);
      const edgesMat = new THREE.LineBasicMaterial({
        color: isActive ? 0xffffff : colorHex,
        transparent: true,
        opacity: isActive ? 0.9 : 0.35,
      });
      mesh.add(new THREE.LineSegments(edgesGeo, edgesMat));

      nodePosMap.set(node.id, new THREE.Vector3(...node.position));
      nodeMeshesRef.current.set(node.id, mesh);
    });

    const stepCurves: { step: DiagramStep; curve: THREE.QuadraticBezierCurve3 }[] = [];

    visibleSteps.forEach((step, idx) => {
      const fromPos = nodePosMap.get(step.from);
      const toPos = nodePosMap.get(step.to);
      if (!fromPos || !toPos) return;

      const isStepActive = activeStep?.id === step.id;
      const mid = fromPos.clone().add(toPos).multiplyScalar(0.5);
      mid.y += idx % 2 === 0 ? 0.65 : -0.65;
      mid.z += isStepActive ? 0.75 : 0.25;

      const curve = new THREE.QuadraticBezierCurve3(fromPos, mid, toPos);
      stepCurves.push({ step, curve });

      const curvePoints = curve.getPoints(32);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
      const lineMat = new THREE.LineBasicMaterial({
        color: isStepActive ? STEP_COLOR_HEX[step.color] : 0x52525b,
        transparent: true,
        opacity: isStepActive ? 1 : 0.28,
      });
      dynamicGroup.add(new THREE.Line(lineGeo, lineMat));
    });

    const activeCurveEntry =
      stepCurves.find((c) => c.step.id === activeStep?.id) ?? stepCurves[0] ?? null;

    if (activeCurveEntry) {
      activeCurveRef.current = activeCurveEntry.curve;
      const color = STEP_COLOR_HEX[activeCurveEntry.step.color];

      // Moving packet
      const packetMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffffff }),
      );
      const haloMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 16, 16),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45 }),
      );
      packetMesh.add(haloMesh);
      dynamicGroup.add(packetMesh);
      packetRef.current = packetMesh;

      // Directional cone arrowhead near target
      const tipPoint = activeCurveEntry.curve.getPoint(0.84);
      const tangent = activeCurveEntry.curve.getTangent(0.84).normalize();
      const arrowCone = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.36, 12),
        new THREE.MeshBasicMaterial({ color }),
      );
      arrowCone.position.copy(tipPoint);
      arrowCone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
      dynamicGroup.add(arrowCone);
    }
  }, [diagram, activeStep, visibleSteps, highlightedNodeIds]);

  const onPointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    rotationRef.current = {
      rx: Math.max(-0.45, Math.min(0.65, rotationRef.current.rx + dy * 0.005)),
      ry: Math.max(-0.65, Math.min(0.65, rotationRef.current.ry + dx * 0.005)),
    };
  };

  const onPointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div
      className="relative h-[360px] w-full overflow-hidden rounded-xl border border-white/10 bg-gradient-to-b from-[#161616] to-[#0d0d0d] select-none sm:h-[420px]"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      <div className="pointer-events-none absolute inset-0">
        {diagram.nodes.map((node) => {
          const coords = projectedLabels[node.id];
          if (!coords || !coords.visible) return null;
          const isHighlighted = highlightedNodeIds.has(node.id);
          return (
            <div
              key={node.id}
              style={{ left: `${coords.x}px`, top: `${coords.y}px` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-md border px-2.5 py-1 text-center transition-colors ${
                isHighlighted
                  ? "border-[#E50914] bg-[#141414]/95 text-white shadow-[0_0_16px_rgba(229,9,20,0.45)]"
                  : "border-white/15 bg-[#181818]/85 text-zinc-200"
              }`}
            >
              <div className="whitespace-nowrap text-xs font-semibold leading-tight">
                {node.label}
              </div>
              {node.sublabel && (
                <div className="whitespace-nowrap text-[10px] text-zinc-400">
                  {node.sublabel}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="absolute right-3 top-3 flex items-center gap-2">
        <span className="hidden rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[11px] text-zinc-400 sm:inline-block">
          Drag to tilt 3D view
        </span>
        <button
          type="button"
          onClick={() => {
            rotationRef.current = { rx: 0.14, ry: 0 };
          }}
          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/70 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-white/40 hover:bg-black"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>
    </div>
  );
}
