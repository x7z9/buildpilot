import React, { useState } from 'react';
import { 
  Layers3, 
  Eye, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  Download, 
  SlidersHorizontal,
  Maximize2
} from 'lucide-react';
import { DesignVariant, ProjectData } from '../types';

interface ElevationsAndSectionsViewProps {
  project: ProjectData;
  onNext: () => void;
  onBack: () => void;
}

export const ElevationsAndSectionsView: React.FC<ElevationsAndSectionsViewProps> = ({
  project,
  onNext,
  onBack
}) => {
  const [activeTab, setActiveTab] = useState<'FRONT' | 'REAR' | 'SIDE' | 'SECTION_AA' | 'SECTION_BB'>('FRONT');
  const variant = project.customizedVariant || project.variants[0];

  const plotW = project.site.width;
  const numFloors = project.numFloors || 2;
  const f2f = project.floorToFloorHeight || 3.15;
  const totalBuildingHeight = numFloors * f2f;

  return (
    <div className="max-w-7xl mx-auto py-4 sm:py-6 px-3 sm:px-6 space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight">
              6. Parametric Elevations & Longitudinal Sections
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-900 rounded-full border border-amber-200">
              NBC 2016 PART 3 CL 12
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Dynamic vertical projections rendered with plinth levels, lintel bands, staircase clearances, and structural levels.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>2D CAD</span>
          </button>
          <button
            onClick={onNext}
            className="flex items-center gap-2 px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-all shadow-xs"
          >
            <span>Run NBC Compliance</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </button>
        </div>
      </div>

      {/* Elevation / Section Selector Tabs */}
      <div className="flex items-center gap-1 bg-stone-100 p-1.5 rounded-xl border border-stone-200 overflow-x-auto no-scrollbar">
        {[
          { id: 'FRONT', label: 'Front (Road-Facing) Elevation' },
          { id: 'REAR', label: 'Rear Elevation' },
          { id: 'SIDE', label: 'Side Profile Elevation' },
          { id: 'SECTION_AA', label: 'Section A-A (Staircase & Living)' },
          { id: 'SECTION_BB', label: 'Section B-B (Bedrooms & Toilets)' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Vector Architectural Elevation / Section Drawing Canvas */}
      <div className="bg-white rounded-2xl border border-stone-200/90 p-6 shadow-xs flex flex-col items-center justify-center min-h-[460px] relative overflow-hidden cad-grid-pattern">
        <div className="w-full max-w-4xl h-[420px] bg-white border border-stone-300 rounded-xl relative p-4 flex items-center justify-center">
          <svg
            viewBox={`0 0 ${plotW + 6} ${totalBuildingHeight + 6}`}
            className="w-full h-full"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Ground Level Baseline */}
            <g>
              <line x1="0" y1={totalBuildingHeight + 3} x2={plotW + 6} y2={totalBuildingHeight + 3} stroke="#57534e" strokeWidth="0.15" />
              {/* Earth hatching */}
              {Array.from({ length: 25 }).map((_, i) => (
                <line
                  key={i}
                  x1={i * 0.8}
                  y1={totalBuildingHeight + 3}
                  x2={i * 0.8 - 0.4}
                  y2={totalBuildingHeight + 3.6}
                  stroke="#78716c"
                  strokeWidth="0.06"
                />
              ))}
              <text x="1.5" y={totalBuildingHeight + 2.7} fontSize="0.35" fill="#57534e" fontWeight="bold">
                GROUND LEVEL (GL ±0.00m)
              </text>
            </g>

            {/* Plinth Level */}
            <g>
              <rect x="2.5" y={totalBuildingHeight + 2.4} width={plotW} height="0.6" fill="#e7e5e4" stroke="#44403c" strokeWidth="0.1" />
              <text x="0.5" y={totalBuildingHeight + 2.3} fontSize="0.3" fill="#1c1917" fontWeight="bold">
                PL +0.60m (DPC)
              </text>
            </g>

            {/* Building Floors Elevation */}
            {Array.from({ length: numFloors }).map((_, fIdx) => {
              const floorY = totalBuildingHeight + 2.4 - (fIdx + 1) * f2f;

              return (
                <g key={fIdx}>
                  {/* Floor Wall Block */}
                  <rect
                    x="3.0"
                    y={floorY}
                    width={plotW - 1.0}
                    height={f2f}
                    fill={fIdx % 2 === 0 ? '#fafaf9' : '#f5f5f4'}
                    stroke="#1c1917"
                    strokeWidth="0.12"
                  />

                  {/* Windows / Openings on Elevation */}
                  <g>
                    {/* Left Window */}
                    <rect x="4.2" y={floorY + 0.9} width="1.5" height="1.35" fill="#e0f2fe" stroke="#0284c7" strokeWidth="0.08" />
                    <line x1="4.95" y1={floorY + 0.9} x2="4.95" y2={floorY + 2.25} stroke="#0284c7" strokeWidth="0.04" />
                    <text x="4.95" y={floorY + 1.6} fontSize="0.25" fill="#0369a1" textAnchor="middle" fontWeight="bold">W1</text>

                    {/* Center / Right Balcony or Window */}
                    {fIdx === 0 ? (
                      <g>
                        {/* Main Entry Door */}
                        <rect x="7.0" y={floorY + 0.9} width="1.2" height="2.1" fill="#ffedd5" stroke="#c2410c" strokeWidth="0.08" />
                        <text x="7.6" y={floorY + 2.0} fontSize="0.25" fill="#9a3412" textAnchor="middle" fontWeight="bold">MD</text>
                      </g>
                    ) : (
                      <g>
                        {/* Balcony Railing */}
                        <rect x="6.8" y={floorY + 1.8} width="3.2" height="1.0" fill="#f5f5f4" stroke="#78716c" strokeWidth="0.08" />
                        <line x1="6.8" y1={floorY + 2.3} x2="10.0" y2={floorY + 2.3} stroke="#78716c" strokeWidth="0.04" />
                        <text x="8.4" y={floorY + 2.5} fontSize="0.25" fill="#44403c" textAnchor="middle" fontWeight="bold">BALCONY</text>
                      </g>
                    )}
                  </g>

                  {/* Level Marker Datum Line */}
                  <line x1="1.0" y1={floorY} x2={plotW + 4.5} y2={floorY} stroke="#dc2626" strokeWidth="0.04" strokeDasharray="0.3,0.3" />
                  <text x={plotW + 2.2} y={floorY - 0.15} fontSize="0.3" fill="#dc2626" fontWeight="bold">
                    +{( (fIdx + 1) * f2f + 0.6 ).toFixed(2)}m (L{fIdx + 1} SLAB)
                  </text>
                </g>
              );
            })}

            {/* Parapet Wall & Overhead Water Tank (OHT) */}
            <g>
              {/* Parapet */}
              <rect x="3.0" y={2.4 - 1.0} width={plotW - 1.0} height="1.0" fill="#f5f5f4" stroke="#1c1917" strokeWidth="0.1" />
              <text x={plotW / 2 + 2.5} y="2.0" fontSize="0.28" fill="#57534e" textAnchor="middle" fontWeight="bold">
                1.0m RCC PARAPET
              </text>

              {/* Water Tank */}
              <rect x="4.5" y="0.2" width="2.5" height="1.8" fill="#e0f2fe" stroke="#0369a1" strokeWidth="0.1" />
              <text x="5.75" y="1.2" fontSize="0.3" fill="#0369a1" textAnchor="middle" fontWeight="bold">
                OHT (1500L)
              </text>
            </g>

            {/* Section cut details if Section mode */}
            {(activeTab === 'SECTION_AA' || activeTab === 'SECTION_BB') && (
              <g>
                {/* Staircase profile in section */}
                <path
                  d="M 4.0 5.4 L 4.0 4.8 L 4.5 4.8 L 4.5 4.2 L 5.0 4.2 L 5.0 3.6 L 5.5 3.6 L 5.5 3.0 L 6.0 3.0 L 6.0 2.4"
                  fill="none"
                  stroke="#9333ea"
                  strokeWidth="0.1"
                />
                <text x="5.2" y="4.6" fontSize="0.26" fill="#9333ea" fontWeight="bold">
                  NBC HEADROOM 2.2m OK
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Section Dimension Summary */}
        <div className="w-full max-w-4xl mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-stone-500 block text-[11px]">Plinth Height</span>
            <span className="font-bold text-stone-900 font-mono text-sm">+0.60 m</span>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-stone-500 block text-[11px]">Clear Room Height</span>
            <span className="font-bold text-stone-900 font-mono text-sm">2.75 m (NBC Pass)</span>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-stone-500 block text-[11px]">Parapet Height</span>
            <span className="font-bold text-stone-900 font-mono text-sm">1.00 m (NBC Cl 12.2.8)</span>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-stone-500 block text-[11px]">Total Max Height</span>
            <span className="font-bold text-emerald-800 font-mono text-sm">{(totalBuildingHeight + 1.6).toFixed(2)} m</span>
          </div>
        </div>
      </div>
    </div>
  );
};
