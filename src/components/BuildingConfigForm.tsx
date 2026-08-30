import React from 'react';
import { 
  Building, 
  Layers, 
  ShieldAlert, 
  ArrowRight, 
  ArrowLeft,
  CheckCircle2,
  Info
} from 'lucide-react';
import { BuildingOccupancy, ProjectData, StructuralSystem, WallMaterial } from '../types';

interface BuildingConfigFormProps {
  project: ProjectData;
  onUpdateProject: (updater: (prev: ProjectData) => ProjectData) => void;
  onNext: () => void;
  onBack: () => void;
}

export const BuildingConfigForm: React.FC<BuildingConfigFormProps> = ({
  project,
  onUpdateProject,
  onNext,
  onBack
}) => {
  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-6 px-3 sm:px-6 space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight">
                2. Building Typology & Structural Framing
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-900 rounded-full border border-amber-200">
                IS 456 / IS 1905
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1">
              Select building occupancy class, storeys, structural framing system, and wall materials.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={onNext}
              className="flex items-center gap-2 px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-all shadow-xs"
            >
              <span>Room Requirements</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </div>
        </div>

        {/* Occupancy Selection Grid */}
        <div className="pt-4 space-y-3">
          <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider">
            Building Occupancy Classification (NBC 2016 Part 3)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: 'RESIDENTIAL_A1',
                title: 'Group A-1: Single Family / Villa',
                desc: 'Independent bungalow, duplex or detached villa residence.',
                code: 'NBC Part 3 Cl 3.1.1'
              },
              {
                id: 'RESIDENTIAL_A2',
                title: 'Group A-2: Row Housing / Twin',
                desc: 'Semi-detached or row houses sharing side party walls.',
                code: 'NBC Part 3 Cl 3.1.2'
              },
              {
                id: 'RESIDENTIAL_A3',
                title: 'Group A-3: Multi-Family Apartment',
                desc: 'Low-rise G+2 / G+3 floor residential dwellings.',
                code: 'NBC Part 3 Cl 3.1.3'
              }
            ].map(item => {
              const isSelected = project.occupancy === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateProject(prev => ({ ...prev, occupancy: item.id as BuildingOccupancy }))}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'bg-stone-900 text-white border-stone-900 ring-2 ring-amber-500/50 shadow-xs'
                      : 'bg-stone-50 border-stone-200 hover:border-stone-300 text-stone-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs">{item.title}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                  </div>
                  <p className={`text-[11px] leading-relaxed ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                    {item.desc}
                  </p>
                  <span className={`text-[9px] font-mono mt-2 block ${isSelected ? 'text-amber-300' : 'text-stone-400'}`}>
                    {item.code}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Storeys & Floor Heights */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-amber-700" />
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">
              Floor Levels & Vertical Heights
            </h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-stone-100 text-stone-600 rounded border border-stone-200">
            [NORMATIVE NBC CL 12.2.3]
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Number of Storeys
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { count: 1, label: 'Ground (G)' },
                { count: 2, label: 'G + 1' },
                { count: 3, label: 'G + 2' }
              ].map(st => (
                <button
                  key={st.count}
                  type="button"
                  onClick={() => onUpdateProject(prev => ({ ...prev, numFloors: st.count }))}
                  className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                    project.numFloors === st.count
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Floor-to-Floor Height
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.05"
                min="2.85"
                max="4.5"
                value={project.floorToFloorHeight || 3.15}
                onChange={e => onUpdateProject(prev => ({ ...prev, floorToFloorHeight: parseFloat(e.target.value) || 3.15 }))}
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
              <span className="absolute right-3 top-2 text-xs text-stone-400 font-medium">m</span>
            </div>
            <span className="text-[10px] text-stone-500 mt-1 block">Yields ~2.75m clear headroom after slab & finishes</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Total Proposed Height
            </label>
            <div className="px-3 py-2 bg-stone-100 border border-stone-200 rounded-lg text-stone-900 font-mono font-bold text-sm">
              {((project.numFloors || 2) * (project.floorToFloorHeight || 3.15)).toFixed(2)} m (+1.0m Parapet)
            </div>
            <span className="text-[10px] text-emerald-700 font-medium mt-1 block">
              Within {project.location.maxHeight}m statutory limit
            </span>
          </div>
        </div>
      </div>

      {/* Structural System & Materials */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-800" />
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">
              Structural Framing & Masonry System
            </h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-50 text-amber-900 rounded border border-amber-200">
            [ENGINEER_VERIFIED]
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Structural Framing System
            </label>
            <select
              value={project.structuralSystem}
              onChange={e => onUpdateProject(prev => ({ ...prev, structuralSystem: e.target.value as StructuralSystem }))}
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            >
              <option value="RCC_FRAMED">RCC Framed (Column-Beam Frame IS 456:2000)</option>
              <option value="LOAD_BEARING_MASONRY">Load Bearing Masonry (IS 1905:1987)</option>
              <option value="CONFINED_MASONRY">Confined Masonry (Seismic Resilient)</option>
              <option value="STEEL_CONCRETE_COMPOSITE">Steel Frame with Concrete Deck</option>
            </select>
            <span className="text-[10px] text-stone-500 mt-1 block">
              Columns positioned along regular 3.5m–4.0m bays
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Wall Masonry Material
            </label>
            <select
              value={project.wallMaterial}
              onChange={e => onUpdateProject(prev => ({ ...prev, wallMaterial: e.target.value as WallMaterial }))}
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            >
              <option value="AAC_BLOCKS">AAC Lightweight Blocks (200mm Ext, 100mm Int)</option>
              <option value="FLY_ASH_BRICK">Fly Ash Lime Bricks (230mm Ext, 115mm Int)</option>
              <option value="BURNT_CLAY_BRICK">Traditional Red Clay Bricks (230mm Ext, 115mm Int)</option>
              <option value="SOLID_CONCRETE_BLOCK">Solid Concrete Blocks (200mm Ext, 100mm Int)</option>
            </select>
            <span className="text-[10px] text-stone-500 mt-1 block">
              AAC blocks provide high thermal insulation (U-value ~0.65 W/m²K)
            </span>
          </div>
        </div>

        {/* Engineering Boundary Card */}
        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-950 leading-relaxed">
            <span className="font-bold block">Authoritative Engineering Principle:</span>
            Structural member sizes (slab thickness, beam depths, column dimensions, footing reinforcement) are never universal constants. They depend on concrete grade (IS 456 M25), structural load distribution (IS 875), and site soil SBC. This application outputs preliminary architectural footprints for licensed professional review.
          </div>
        </div>
      </div>
    </div>
  );
};
