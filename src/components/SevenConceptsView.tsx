import React, { useState } from 'react';
import { 
  Sparkles, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  SlidersHorizontal, 
  Maximize2, 
  Layers, 
  Sun, 
  Wind, 
  TrendingUp, 
  CheckCircle2,
  Compass,
  Zap,
  Info
} from 'lucide-react';
import { ConceptStrategy, DesignVariant, ProjectData } from '../types';

interface SevenConceptsViewProps {
  project: ProjectData;
  onSelectVariant: (variant: DesignVariant) => void;
  onBack: () => void;
}

export const SevenConceptsView: React.FC<SevenConceptsViewProps> = ({
  project,
  onSelectVariant,
  onBack
}) => {
  const [filterPriority, setFilterPriority] = useState<'ALL' | 'EFFICIENCY' | 'VASTU' | 'VENTILATION' | 'BUDGET'>('ALL');
  const [compareMode, setCompareMode] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  const variants = project.variants || [];

  const handleToggleCompare = (id: string) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare(selectedForCompare.filter(x => x !== id));
    } else if (selectedForCompare.length < 3) {
      setSelectedForCompare([...selectedForCompare, id]);
    }
  };

  const filteredVariants = [...variants].sort((a, b) => {
    if (filterPriority === 'EFFICIENCY') return b.scores.areaEfficiency - a.scores.areaEfficiency;
    if (filterPriority === 'VASTU') return b.scores.vastuOrientation - a.scores.vastuOrientation;
    if (filterPriority === 'VENTILATION') return b.scores.daylightVentilation - a.scores.daylightVentilation;
    if (filterPriority === 'BUDGET') return a.estimatedCostMinLakhs - b.estimatedCostMinLakhs;
    return b.scores.overall - a.scores.overall;
  });

  return (
    <div className="max-w-7xl mx-auto py-4 sm:py-6 px-3 sm:px-6 space-y-6">
      {/* Header Bar */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight">
              4. Seven Distinct 2D Planning Alternatives
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-900 rounded-full border border-amber-200">
              EXACTLY 7 ALGORITHMIC CONCEPTS
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Each concept employs a distinct spatial logic, circulation hierarchy, and bioclimatic orientation.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <button
            onClick={() => setCompareMode(!compareMode)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all ${
              compareMode
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
            }`}
          >
            {compareMode ? 'Exit Compare' : 'Compare Concepts'}
          </button>
        </div>
      </div>

      {/* Priority Filter Bar */}
      <div className="flex items-center justify-between flex-wrap gap-2 bg-stone-100/80 p-1.5 rounded-xl border border-stone-200">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'ALL', label: 'All 7 Alternatives' },
            { id: 'EFFICIENCY', label: 'Max Area Efficiency' },
            { id: 'VASTU', label: 'Vastu & Sun-Path' },
            { id: 'VENTILATION', label: 'Natural Cross-Breeze' },
            { id: 'BUDGET', label: 'Cost-Optimised' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterPriority(f.id as any)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterPriority === f.id
                  ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-stone-500 font-mono pr-2 hidden sm:inline">
          Plot: {project.site.width}m x {project.site.depth}m ({project.site.roadSide} Facing)
        </span>
      </div>

      {/* 7 Visual Concept Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredVariants.map((variant, idx) => {
          const isSelected = project.selectedVariantId === variant.id;
          const groundFloor = variant.floors[0];

          return (
            <div
              key={variant.id}
              className={`bg-white rounded-2xl border transition-all flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md ${
                isSelected
                  ? 'border-stone-900 ring-2 ring-amber-500/60'
                  : 'border-stone-200/90 hover:border-stone-300'
              }`}
            >
              {/* Card Top Title & Score */}
              <div className="p-4 border-b border-stone-100 flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-1.5 py-0.5 bg-stone-100 text-stone-700 rounded">
                      0{idx + 1}
                    </span>
                    <h3 className="font-bold text-stone-900 text-sm sm:text-base leading-tight">
                      {variant.title.split(':')[1] || variant.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-stone-500 mt-1 line-clamp-1">
                    {variant.shortTagline}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-extrabold font-mono text-stone-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg">
                    {variant.scores.overall}/100
                  </div>
                  <span className="text-[9px] text-stone-400 font-medium block mt-0.5">Score</span>
                </div>
              </div>

              {/* Vector SVG Mini Preview Canvas */}
              <div className="p-3 bg-stone-50/50 flex items-center justify-center border-b border-stone-100 relative">
                <div className="w-full h-44 rounded-xl bg-white border border-stone-200/80 p-2 relative overflow-hidden cad-grid-pattern flex items-center justify-center">
                  <svg
                    viewBox={`0 0 ${project.site.width} ${project.site.depth}`}
                    className="w-full h-full max-h-40"
                    preserveAspectRatio="xMidYMid meet"
                  >
                    {/* Plot Outline */}
                    <rect
                      x="0"
                      y="0"
                      width={project.site.width}
                      height={project.site.depth}
                      fill="#fafaf9"
                      stroke="#d6d3d1"
                      strokeWidth="0.2"
                    />

                    {/* Setback dashed */}
                    <rect
                      x={project.site.setbacks.left}
                      y={project.site.setbacks.rear}
                      width={project.site.width - project.site.setbacks.left - project.site.setbacks.right}
                      height={project.site.depth - project.site.setbacks.front - project.site.setbacks.rear}
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth="0.15"
                      strokeDasharray="0.6,0.6"
                    />

                    {/* Rooms */}
                    {groundFloor?.rooms.map(room => {
                      const isCourt = room.category === 'COURTYARD';
                      const isLiving = room.category === 'LIVING';
                      const isBed = room.category.includes('BEDROOM');
                      const isKit = room.category === 'KITCHEN';

                      let fillColor = '#f5f5f4';
                      if (isCourt) fillColor = '#f0fdf4';
                      else if (isLiving) fillColor = '#fefce8';
                      else if (isBed) fillColor = '#fef3c7';
                      else if (isKit) fillColor = '#ffedd5';

                      return (
                        <g key={room.id}>
                          <rect
                            x={room.x}
                            y={room.y}
                            width={room.width}
                            height={room.length}
                            fill={fillColor}
                            stroke="#44403c"
                            strokeWidth="0.18"
                            rx="0.1"
                          />
                          <text
                            x={room.x + room.width / 2}
                            y={room.y + room.length / 2}
                            fontSize="0.75"
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#1c1917"
                            fontWeight="bold"
                          >
                            {room.name.substring(0, 8)}
                          </text>
                        </g>
                      );
                    })}

                    {/* North indicator */}
                    <g transform={`translate(${project.site.width - 1.2}, 1.2)`}>
                      <line x1="0" y1="0.8" x2="0" y2="-0.8" stroke="#b91c1c" strokeWidth="0.15" />
                      <polygon points="0,-0.8 -0.3,-0.3 0.3,-0.3" fill="#b91c1c" />
                      <text x="0" y="-1.0" fontSize="0.7" textAnchor="middle" fill="#b91c1c" fontWeight="bold">N</text>
                    </g>
                  </svg>
                </div>
              </div>

              {/* Card Metrics & Strengths */}
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-stone-600 leading-relaxed mb-3">
                    {variant.planningLogic}
                  </p>

                  {/* Metric Chips */}
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div className="p-2 bg-stone-50 rounded-lg border border-stone-100">
                      <span className="text-stone-400 block text-[10px]">Built-up Area</span>
                      <span className="font-bold text-stone-900 font-mono">{variant.totalBuiltUpArea} m²</span>
                    </div>
                    <div className="p-2 bg-stone-50 rounded-lg border border-stone-100">
                      <span className="text-stone-400 block text-[10px]">Carpet Area</span>
                      <span className="font-bold text-stone-900 font-mono">{variant.totalCarpetArea} m² ({variant.efficiencyPercent}%)</span>
                    </div>
                    <div className="p-2 bg-stone-50 rounded-lg border border-stone-100">
                      <span className="text-stone-400 block text-[10px]">Ground Coverage</span>
                      <span className="font-bold text-emerald-800 font-mono">{variant.groundCoveragePercent}%</span>
                    </div>
                    <div className="p-2 bg-stone-50 rounded-lg border border-stone-100">
                      <span className="text-stone-400 block text-[10px]">Est. Cost (Lakhs)</span>
                      <span className="font-bold text-stone-900 font-mono">₹{variant.estimatedCostMinLakhs} - {variant.estimatedCostMaxLakhs}L</span>
                    </div>
                  </div>

                  {/* Strengths & Trade-offs */}
                  <div className="space-y-1 text-xs">
                    {variant.strengths.slice(0, 2).map((st, sIdx) => (
                      <div key={sIdx} className="flex items-center gap-1.5 text-stone-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="line-clamp-1">{st}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Action */}
                <div className="pt-4 border-t border-stone-100 flex items-center gap-2">
                  <button
                    onClick={() => onSelectVariant(variant)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                  >
                    <span>Customise in 2D CAD</span>
                    <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
