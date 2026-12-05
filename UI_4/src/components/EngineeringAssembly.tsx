import React, { useState } from 'react';

interface EngineeringAssemblyProps {
  className?: string;
  isRotating?: boolean;
  speedMultiplier?: number;
  activeNode?: string | null;
  onHoverNode?: (nodeId: string | null) => void;
}

export default function EngineeringAssembly({
  className = '',
  isRotating = true,
  speedMultiplier = 1,
  activeNode = null,
  onHoverNode
}: EngineeringAssemblyProps) {
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  const handleMouseEnter = (partId: string) => {
    setHoveredPart(partId);
    if (onHoverNode) onHoverNode(partId);
  };

  const handleMouseLeave = () => {
    setHoveredPart(null);
    if (onHoverNode) onHoverNode(null);
  };

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {/* Blueprint Grid Watermark */}
      <div className="absolute inset-0 engineering-grid-fine opacity-20 pointer-events-none rounded-xl" />

      {/* SVG Container */}
      <svg
        viewBox="0 0 800 320"
        className="w-full h-auto text-gray-400 stroke-current fill-none select-none"
        style={{ strokeWidth: '1.2px' }}
      >
        {/* Definition for gradients & patterns */}
        <defs>
          <pattern id="hatch-pattern" width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Center line (symmetry line) */}
        <line
          x1="50"
          y1="160"
          x2="750"
          y2="160"
          stroke="rgba(255, 255, 255, 0.15)"
          strokeDasharray="12, 6, 2, 6"
        />

        {/* Casing / Frame Outer Structure */}
        <path
          d="M 120,70 L 260,70 L 320,50 L 520,50 L 580,70 L 680,70 L 690,100 L 640,160 L 690,220 L 680,250 L 580,250 L 520,270 L 320,270 L 260,250 L 120,250 Z"
          stroke="rgba(255, 255, 255, 0.25)"
          fill="url(#hatch-pattern)"
        />

        {/* Front Inlet Guide Vanes (Static) */}
        <g stroke="rgba(255, 255, 255, 0.4)">
          <line x1="130" y1="70" x2="140" y2="250" />
          <line x1="145" y1="70" x2="155" y2="250" />
          <line x1="160" y1="70" x2="170" y2="250" />
          <path d="M 115,110 L 130,120 L 130,200 L 115,210 Z" fill="rgba(255,255,255,0.03)" />
        </g>

        {/* Compressors & Turbine Shaft (Rotating Body) */}
        <g
          className={`${isRotating ? 'origin-[400px_160px]' : ''}`}
          style={{
            animation: isRotating ? `spin ${24 / speedMultiplier}s linear infinite` : 'none',
          }}
        >
          {/* Main Axis Shaft */}
          <rect
            x="120"
            y="152"
            width="510"
            height="16"
            fill="rgba(9, 10, 15, 0.9)"
            stroke="rgba(255, 255, 255, 0.6)"
          />

          {/* Compressor Rotor Assemblies (Stage 1-4 Vanes) */}
          <g stroke="rgba(6, 182, 212, 0.6)" className="transition-all duration-300">
            <path d="M 180,90 L 195,90 L 195,230 L 180,230 Z" fill="rgba(6, 182, 212, 0.05)" />
            <line x1="187" y1="90" x2="187" y2="230" strokeWidth="2" />
            
            <path d="M 210,100 L 222,100 L 222,220 L 210,220 Z" fill="rgba(6, 182, 212, 0.05)" />
            <line x1="216" y1="100" x2="216" y2="220" strokeWidth="2" />

            <path d="M 240,110 L 250,110 L 250,210 L 240,210 Z" fill="rgba(6, 182, 212, 0.05)" />
            <line x1="245" y1="110" x2="245" y2="210" strokeWidth="2" />

            <path d="M 270,120 L 278,120 L 278,200 L 270,200 Z" fill="rgba(6, 182, 212, 0.05)" />
            <line x1="274" y1="120" x2="274" y2="200" strokeWidth="2" />
          </g>

          {/* High-Pressure Turbine Stages */}
          <g stroke="rgba(139, 92, 246, 0.7)">
            <path d="M 500,85 L 512,85 L 512,235 L 500,235 Z" fill="rgba(139, 92, 246, 0.1)" />
            <path d="M 530,90 L 540,90 L 540,230 L 530,230 Z" fill="rgba(139, 92, 246, 0.1)" />
          </g>
        </g>

        {/* Combustion Chamber Core */}
        <g
          className="cursor-pointer transition-all duration-300"
          onMouseEnter={() => handleMouseEnter('combustor')}
          onMouseLeave={handleMouseLeave}
        >
          <path
            d="M 310,110 L 450,90 L 470,110 L 450,130 L 330,130 Z"
            stroke={hoveredPart === 'combustor' || activeNode === 'combustor' ? '#8b5cf6' : 'rgba(255, 255, 255, 0.35)'}
            fill={hoveredPart === 'combustor' || activeNode === 'combustor' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(255, 255, 255, 0.02)'}
          />
          <path
            d="M 310,210 L 450,230 L 470,210 L 450,190 L 330,190 Z"
            stroke={hoveredPart === 'combustor' || activeNode === 'combustor' ? '#8b5cf6' : 'rgba(255, 255, 255, 0.35)'}
            fill={hoveredPart === 'combustor' || activeNode === 'combustor' ? 'rgba(139, 92, 246, 0.1)' : 'rgba(255, 255, 255, 0.02)'}
          />
          <line x1="300" y1="120" x2="330" y2="120" stroke="#06b6d4" strokeWidth="2" />
          <line x1="300" y1="200" x2="330" y2="200" stroke="#06b6d4" strokeWidth="2" />
          
          <circle cx="300" cy="120" r="3" fill="#06b6d4" />
          <circle cx="300" cy="200" r="3" fill="#06b6d4" />
        </g>

        {/* Exhaust Nozzle Section */}
        <g stroke="rgba(255, 255, 255, 0.35)">
          <path d="M 580,70 L 650,95 L 650,140" />
          <path d="M 580,250 L 650,225 L 650,180" />
          <line x1="590" y1="75" x2="600" y2="245" />
          <line x1="610" y1="85" x2="620" y2="235" />
        </g>

        {/* Technical Callout Lines */}
        <g stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" strokeDasharray="3, 3">
          <line x1="220" y1="60" x2="220" y2="20" />
          <line x1="220" y1="20" x2="120" y2="20" />

          <line x1="390" y1="100" x2="390" y2="15" />
          <line x1="390" y1="15" x2="480" y2="15" />

          <line x1="520" y1="70" x2="520" y2="20" />
          <line x1="520" y1="20" x2="620" y2="20" />
        </g>

        {/* Text Callout Labels */}
        <g fill="rgba(255, 255, 255, 0.6)" className="font-mono text-[9px] select-none">
          <text x="125" y="15" fill="#06b6d4">COMPRESSOR SECTION</text>
          <text x="485" y="15" fill="#8b5cf6">COMBUSTOR CHAMBER</text>
          <text x="625" y="15">HP TURBINE UNIT</text>

          <text x="125" y="310">AXIAL COMPRESSOR STAGES 01-04</text>
          <text x="485" y="310">EXHAUST PLENUM STAGE 05</text>
        </g>

        {/* Live Status Indicators */}
        <g className="font-mono text-[10px]">
          <circle cx="70" cy="40" r="4" fill="#10b981" className="animate-pulse" />
          <text x="82" y="43" fill="rgba(255,255,255,0.7)">X2 STATUS: ACTIVE</text>

          <circle cx="70" cy="60" r="4" fill="#8b5cf6" />
          <text x="82" y="63" fill="rgba(255,255,255,0.7)">ROTOR: 12,450 RPM</text>
        </g>
      </svg>

      <style>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
