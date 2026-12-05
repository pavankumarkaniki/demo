import React, { useState, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Html, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { turbinePartByMeshId } from '../data/turbinePartCatalog';

interface Turbofan3DViewerProps {
  className?: string;
  explodeAmount?: number; // 0 (assembled) to 1 (fully exploded)
  onSelectPart?: (partName: string, partNumber: string) => void;
  isRotating?: boolean;
  presentationScale?: number;
  modelUrl?: string;
  partByNodeName?: Map<string, { partName: string; partNumber: string }>;
  productLabel?: string;
  showExplodeControl?: boolean;
  guidedAccessTarget?: 'impeller';
}

const pumpExplodeOffset = (nodeName: string) => {
  if (nodeName.includes('Pump_Casing')) return new THREE.Vector3(0, 0, 0);
  if (nodeName.includes('Bearing_Housing')) return new THREE.Vector3(0, 0, -16);
  if (nodeName.includes('Bearing_01')) return new THREE.Vector3(0, 0, -12);
  if (nodeName.includes('Bearing_02')) return new THREE.Vector3(0, 0, -9);
  if (nodeName.includes('Drive_Coupling')) return new THREE.Vector3(0, 0, -20);
  if (nodeName.includes('Shaft')) return new THREE.Vector3(0, 0, -6);
  if (nodeName.includes('Mechanical_Seal_Stationary')) return new THREE.Vector3(0, 0, 4);
  if (nodeName.includes('Mechanical_Seal_Rotating')) return new THREE.Vector3(0, 0, 6);
  if (nodeName.includes('Impeller')) return new THREE.Vector3(0, 0, 9);
  if (nodeName.includes('Casing_Gasket')) return new THREE.Vector3(0, 0, 12);
  if (nodeName.includes('Suction_Cover')) return new THREE.Vector3(0, 0, 15);
  if (nodeName.includes('Cover_Screw')) {
    const screw = Number(nodeName.match(/_(\d+)$/)?.[1] ?? 1) - 1;
    return new THREE.Vector3(0, (screw - 2.5) * 1.4, 19);
  }
  return new THREE.Vector3(0, 0, 0);
};

function Model({ explodeAmount = 0, guidedAccessPrepared = false, onSelectPart, onInternalSelect, selectedNodeName, isolatedNodeName, isRotating = true, presentationScale = 1, modelUrl, partByNodeName }: { explodeAmount: number; guidedAccessPrepared?: boolean; onSelectPart?: (partName: string, partNumber: string) => void; onInternalSelect?: (partNumber: string, nodeName: string) => void; selectedNodeName?: string | null; isolatedNodeName?: string | null; isRotating?: boolean; presentationScale?: number; modelUrl: string; partByNodeName?: Map<string, { partName: string; partNumber: string }> }) {
  const { scene } = useGLTF(modelUrl);
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);

  const getPartIdentity = (object: THREE.Object3D) => {
    let namedObject: THREE.Object3D | null = object;
    let catalogPart: { partName: string; partNumber?: string; cadReference?: string } | undefined;
    while (namedObject) {
      const candidate = namedObject.name?.trim();
      catalogPart = candidate ? partByNodeName?.get(candidate) ?? turbinePartByMeshId.get(candidate) : undefined;
      if (catalogPart) break;
      namedObject = namedObject.parent;
    }
    const sourceName = namedObject?.name?.trim() || object.name?.trim();
    const sourceHasUsefulName = sourceName && !/^empty_\d+$/i.test(sourceName);
    const componentNumber = Number(object.userData.index ?? 0) + 1;
    return {
      name: catalogPart?.partName ?? (sourceHasUsefulName ? sourceName : `Assembly Component ${String(componentNumber).padStart(2, '0')}`),
      partNumber: catalogPart ? (catalogPart.partNumber ?? `CAD REF: ${catalogPart.cadReference}`) : `UNMAPPED MESH: ${sourceName || componentNumber}`,
      nodeName: sourceName || '',
    };
  };

  useFrame((_, delta) => {
    if (isRotating && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  // Clone scene to allow position modifications per instance
  const clonedScene = React.useMemo(() => {
    const clone = scene.clone(true);
    let index = 0;
    
    // Apply initial materials, shadows & custom data tags
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        // Dense CAD tessellation self-shadows badly in WebGL and creates the
        // striped "shadow acne" seen across otherwise smooth pump surfaces.
        // The inspection viewer uses direct lighting, so self-shadowing adds
        // noise without helping the learner read the component geometry.
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.visible = true;
        mesh.frustumCulled = false;
        
        // Ensure material looks metallic and crisp
        if (mesh.material) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          // Retain the authored material while keeping highlights readable.
          mat.roughness = Math.max(mat.roughness, 0.32);
          // STEP-derived shells can contain open, single-sided surfaces. Both
          // sides must remain visible while a student rotates the inspection.
          mat.side = THREE.DoubleSide;
          mesh.material = mat;
        }

        mesh.userData.index = index;
        mesh.userData.originalPosition = mesh.position.clone();
        mesh.userData.originalRaycast = mesh.raycast;
        const authoredMaterial = mesh.material as THREE.MeshStandardMaterial;
        mesh.userData.originalOpacity = authoredMaterial.opacity;
        mesh.userData.originalTransparent = authoredMaterial.transparent;
        mesh.userData.originalDepthWrite = authoredMaterial.depthWrite;
        index++;
      }
    });
    return clone;
  }, [scene]);

  // STEP exports can use very different engineering units. Normalize the real
  // assembly from its bounding box instead of relying on a hard-coded scale.
  const modelTransform = React.useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(clonedScene);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const largestDimension = Math.max(size.x, size.y, size.z) || 1;
    const scale = 5.5 / largestDimension;
    return {
      scale,
      position: new THREE.Vector3(-center.x * scale, -center.y * scale, -center.z * scale),
    };
  }, [clonedScene]);

  // Update mesh positions dynamically during explode animation
  React.useEffect(() => {
    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const { nodeName } = getPartIdentity(mesh);
        const offset = partByNodeName
          ? pumpExplodeOffset(nodeName).multiplyScalar(explodeAmount)
          : new THREE.Vector3(0, 0, 0);
        const original = mesh.userData.originalPosition as THREE.Vector3 | undefined;
        mesh.position.copy(original ?? new THREE.Vector3()).add(offset);
        if (guidedAccessPrepared && (nodeName.includes('Cover_Screw') || nodeName.includes('Suction_Cover') || nodeName.includes('Casing_Gasket'))) {
          mesh.position.add(pumpExplodeOffset(nodeName));
        }
        mesh.visible = !isolatedNodeName || nodeName === isolatedNodeName;
        const material = mesh.material as THREE.MeshStandardMaterial;
        const isGhostCasing = guidedAccessPrepared && nodeName.includes('Pump_Casing');
        if (material) {
          material.opacity = isGhostCasing ? 0.14 : (mesh.userData.originalOpacity as number ?? 1);
          material.transparent = isGhostCasing ? true : Boolean(mesh.userData.originalTransparent);
          material.depthWrite = isGhostCasing ? false : Boolean(mesh.userData.originalDepthWrite);
          material.needsUpdate = true;
        }
        mesh.raycast = isGhostCasing
          ? (() => undefined)
          : mesh.userData.originalRaycast as THREE.Mesh['raycast'];
        if (material?.emissive) {
          material.emissive.set(nodeName === selectedNodeName ? '#0891b2' : '#000000');
          material.emissiveIntensity = nodeName === selectedNodeName ? 0.45 : 0;
        }
      }
    });
  }, [clonedScene, explodeAmount, guidedAccessPrepared, isolatedNodeName, partByNodeName, selectedNodeName]);

  const handlePointerOver = (e: any) => {
    const { name } = getPartIdentity(e.object);
    setHoveredPart(name);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHoveredPart(null);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: any) => {
    // Select only the closest visible component. Without this, one click can
    // bubble through several overlapping CAD meshes and end on a hidden part.
    e.stopPropagation();
    const { name, partNumber, nodeName } = getPartIdentity(e.object);
    setSelectedPart(name);
    onInternalSelect?.(partNumber, nodeName);
    if (onSelectPart) {
      onSelectPart(name, partNumber);
    }
  };

  return (
    <group ref={groupRef} rotation={[0, Math.PI / 2, 0]}>
      <primitive
        object={clonedScene}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
        scale={modelTransform.scale * presentationScale}
        position={modelTransform.position.clone().multiplyScalar(presentationScale)}
      />

      {hoveredPart && (
        <Html position={[0, 2, 0]} center pointerEvents="none">
          <div className="px-3 py-1.5 rounded-lg bg-black/90 text-cyan-300 border border-cyan-500/50 text-xs font-mono font-bold whitespace-nowrap shadow-2xl animate-pulse">
            🔍 CLICK TO INSPECT: {hoveredPart}
          </div>
        </Html>
      )}

      {selectedPart && (
        <Html position={[0, -2.2, 0]} center pointerEvents="none">
          <div className="px-3 py-1.5 rounded-lg bg-cyan-950/90 text-cyan-100 border border-cyan-400/60 text-[10px] font-mono font-bold whitespace-nowrap shadow-2xl">
            SELECTED // {selectedPart}
          </div>
        </Html>
      )}
    </group>
  );
}

// Preload the GLTF 3D model file
useGLTF.preload('/models/turbineassemblySTEP.glb');

export default function Turbofan3DViewer({
  className = '',
  explodeAmount = 0,
  onSelectPart,
  isRotating = true,
  presentationScale = 1,
  modelUrl = '/models/turbineassemblySTEP.glb',
  partByNodeName,
  productLabel = '3D ENGINE MODEL',
  showExplodeControl = false,
  guidedAccessTarget,
}: Turbofan3DViewerProps) {
  const controlsRef = useRef<any>(null);
  const [explodeProgress, setExplodeProgress] = useState(explodeAmount);
  const [selectedPartNumber, setSelectedPartNumber] = useState<string | null>(null);
  const [selectedNodeName, setSelectedNodeName] = useState<string | null>(null);
  const [isolatedNodeName, setIsolatedNodeName] = useState<string | null>(null);
  const [componentsOpen, setComponentsOpen] = useState(false);
  const [guidedAccessPrepared, setGuidedAccessPrepared] = useState(false);
  const componentEntries = React.useMemo(() => partByNodeName ? Array.from(partByNodeName.entries()) : [], [partByNodeName]);
  const effectiveExplodeAmount = showExplodeControl ? explodeProgress : explodeAmount;

  const resetViewer = () => {
    setExplodeProgress(0);
    setSelectedPartNumber(null);
    setSelectedNodeName(null);
    setIsolatedNodeName(null);
    setGuidedAccessPrepared(false);
    controlsRef.current?.reset();
  };

  return (
    <div className={`relative w-full h-[400px] sm:h-[500px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#090a0f] via-[#11131c] to-[#090a0f] border border-purple-500/30 shadow-2xl ${className}`}>
      {/* Blueprint Grid Overlay */}
      <div className="absolute inset-0 engineering-grid-fine opacity-20 pointer-events-none" />

      {/* 3D Canvas */}
      <Canvas shadows="basic">
        <PerspectiveCamera makeDefault position={[0, 1, 8]} fov={42} />
        
        {/* Lights */}
        <ambientLight intensity={1.2} />
        <directionalLight position={[10, 10, 10]} intensity={2} castShadow />
        <directionalLight position={[-10, -10, -10]} intensity={0.8} color="#00ffff" />
        <pointLight position={[0, 5, 0]} intensity={1.5} color="#a855f7" />

        {/* 3D Model with Suspense Fallback */}
        <Suspense
          fallback={
            <Html center>
              <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-purple-950/80 border border-purple-500/50 text-purple-300 font-mono text-xs font-bold shadow-2xl animate-pulse whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                LOADING {productLabel}...
              </div>
            </Html>
          }
        >
          <Model explodeAmount={effectiveExplodeAmount} guidedAccessPrepared={guidedAccessPrepared} onSelectPart={onSelectPart} onInternalSelect={(partNumber, nodeName) => { setExplodeProgress(0); setSelectedPartNumber(partNumber); setSelectedNodeName(nodeName); }} selectedNodeName={selectedNodeName} isolatedNodeName={isolatedNodeName} isRotating={isRotating} presentationScale={presentationScale} modelUrl={modelUrl} partByNodeName={partByNodeName} />
        </Suspense>

        {/* Camera Controls */}
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          enableDamping={true}
          dampingFactor={0.08}
          rotateSpeed={0.85}
          minDistance={1.2}
          maxDistance={24}
          zoomSpeed={1.15}
          target={[0, 0, 0]}
          mouseButtons={{
            LEFT: THREE.MOUSE.ROTATE,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.PAN,
          }}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN,
          }}
        />
      </Canvas>

      {showExplodeControl && (
        <div className="absolute bottom-4 left-4 right-4 z-10 rounded-xl border border-white/10 bg-black/85 p-3 text-white backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => { setExplodeProgress(0); setGuidedAccessPrepared(false); }} className={`rounded-lg border px-3 py-2 font-mono text-[9px] font-bold ${explodeProgress === 0 && !guidedAccessPrepared ? 'border-cyan-400 bg-cyan-950 text-cyan-200' : 'border-white/15 text-slate-300'}`}>ASSEMBLY</button>
            {guidedAccessTarget === 'impeller' && <button type="button" onClick={() => { setGuidedAccessPrepared((value) => !value); setSelectedNodeName(null); setSelectedPartNumber(null); }} className={`rounded-lg border px-3 py-2 font-mono text-[9px] font-bold ${guidedAccessPrepared ? 'border-emerald-400 bg-emerald-950 text-emerald-200' : 'border-amber-400/50 text-amber-200'}`}>{guidedAccessPrepared ? 'RESTORE PUMP COVER' : 'OPEN IMPELLER ACCESS'}</button>}
            <button type="button" onClick={() => setComponentsOpen((value) => !value)} className="rounded-lg border border-purple-400/40 px-3 py-2 font-mono text-[9px] font-bold text-purple-200">COMPONENTS</button>
            <button type="button" onClick={resetViewer} className="rounded-lg border border-white/15 px-3 py-2 font-mono text-[9px] font-bold text-slate-300">RESET</button>
          </div>
          {selectedPartNumber && <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-white/10 pt-2"><span className="min-w-36 flex-1 truncate font-mono text-[9px] text-cyan-200">SELECTED // {selectedPartNumber}</span><button type="button" onClick={() => setIsolatedNodeName(selectedNodeName)} className="rounded border border-purple-400/40 px-2 py-1 font-mono text-[9px] text-purple-200">ISOLATE</button><button type="button" onClick={() => setIsolatedNodeName(null)} className="rounded border border-white/15 px-2 py-1 font-mono text-[9px] text-slate-300">SHOW ALL</button></div>}
        </div>
      )}

      {showExplodeControl && componentsOpen && (
        <aside className="absolute right-4 top-20 z-20 max-h-[55%] w-72 overflow-y-auto rounded-xl border border-white/10 bg-black/90 p-3 text-white shadow-2xl backdrop-blur-sm">
          <div className="mb-2 flex items-center justify-between"><span className="font-mono text-[10px] font-bold text-purple-200">COMPONENT TREE</span><button type="button" onClick={() => setComponentsOpen(false)} className="text-slate-400">×</button></div>
          <div className="space-y-1">{componentEntries.map(([nodeName, part]) => <button key={nodeName} type="button" onClick={() => { setExplodeProgress(0); setSelectedNodeName(nodeName); setSelectedPartNumber(part.partNumber); onSelectPart?.(part.partName, part.partNumber); }} className={`w-full rounded-lg border px-3 py-2 text-left ${selectedNodeName === nodeName ? 'border-cyan-400 bg-cyan-950/80' : 'border-white/10 hover:border-purple-400/50'}`}><span className="block font-mono text-[9px] font-bold text-cyan-200">{part.partNumber}</span><span className="block truncate text-[10px] text-slate-200">{part.partName}{nodeName.includes('Cover_Screw') ? ` · ${nodeName.slice(-2)}` : ''}</span></button>)}</div>
        </aside>
      )}
    </div>
  );
}
