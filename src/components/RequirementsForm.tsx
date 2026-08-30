import React from 'react';
import { 
  ListChecks, 
  Plus, 
  Trash2, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Check, 
  SlidersHorizontal,
  Info
} from 'lucide-react';
import { ProjectData, RoomCategory, RoomRequirement } from '../types';

interface RequirementsFormProps {
  project: ProjectData;
  onUpdateProject: (updater: (prev: ProjectData) => ProjectData) => void;
  onNext: () => void;
  onBack: () => void;
}

const DEFAULT_REQUIREMENTS_PRESETS: Record<string, { label: string; rooms: Partial<RoomRequirement>[] }> = {
  '2BHK': {
    label: 'Compact 2BHK Villa',
    rooms: [
      { name: 'Living Room', category: 'LIVING', targetArea: 16.0, minWidth: 3.2, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Dining Space', category: 'DINING', targetArea: 10.0, minWidth: 2.7, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Kitchen & Utility', category: 'KITCHEN', targetArea: 7.5, minWidth: 2.1, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Master Bedroom', category: 'MASTER_BEDROOM', targetArea: 13.5, minWidth: 3.2, minHeight: 2.75, count: 1, floor: 0, hasAttachedToilet: true },
      { name: 'Bedroom 2', category: 'BEDROOM', targetArea: 11.0, minWidth: 3.0, minHeight: 2.75, count: 1, floor: 1 },
      { name: 'Attached Toilet', category: 'ATTACHED_TOILET', targetArea: 3.5, minWidth: 1.5, minHeight: 2.4, count: 1, floor: 0 },
      { name: 'Common Toilet', category: 'COMMON_TOILET', targetArea: 3.0, minWidth: 1.3, minHeight: 2.4, count: 1, floor: 0 },
      { name: 'Pooja Room', category: 'POOJA', targetArea: 2.5, minWidth: 1.5, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Staircase & Foyer', category: 'STAIRCASE', targetArea: 7.0, minWidth: 2.1, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Car Porch & Sitout', category: 'VERANDAH_SITOUT', targetArea: 14.0, minWidth: 3.0, minHeight: 2.75, count: 1, floor: 0 }
    ]
  },
  '3BHK': {
    label: 'Standard 3BHK Duplex',
    rooms: [
      { name: 'Formal Living Hall', category: 'LIVING', targetArea: 20.0, minWidth: 3.6, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Dining Hall', category: 'DINING', targetArea: 12.0, minWidth: 3.0, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Modular Kitchen', category: 'KITCHEN', targetArea: 9.0, minWidth: 2.4, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Master Suite 1 (GF)', category: 'MASTER_BEDROOM', targetArea: 15.0, minWidth: 3.5, minHeight: 2.75, count: 1, floor: 0, hasAttachedToilet: true },
      { name: 'Master Suite 2 (FF)', category: 'MASTER_BEDROOM', targetArea: 16.0, minWidth: 3.6, minHeight: 2.75, count: 1, floor: 1, hasAttachedToilet: true },
      { name: 'Children / Guest Bed', category: 'BEDROOM', targetArea: 12.5, minWidth: 3.2, minHeight: 2.75, count: 1, floor: 1 },
      { name: 'Family Lounge (FF)', category: 'LIVING', targetArea: 12.0, minWidth: 3.0, minHeight: 2.75, count: 1, floor: 1 },
      { name: 'Attached Bath 1', category: 'ATTACHED_TOILET', targetArea: 3.8, minWidth: 1.5, minHeight: 2.4, count: 1, floor: 0 },
      { name: 'Attached Bath 2', category: 'ATTACHED_TOILET', targetArea: 3.8, minWidth: 1.5, minHeight: 2.4, count: 1, floor: 1 },
      { name: 'Common Toilet', category: 'COMMON_TOILET', targetArea: 3.0, minWidth: 1.3, minHeight: 2.4, count: 1, floor: 0 },
      { name: 'Pooja Sanctum', category: 'POOJA', targetArea: 3.0, minWidth: 1.6, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Staircase Core', category: 'STAIRCASE', targetArea: 8.0, minWidth: 2.2, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Car Porch', category: 'VERANDAH_SITOUT', targetArea: 15.0, minWidth: 3.2, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Balcony', category: 'BALCONY', targetArea: 6.0, minWidth: 1.5, minHeight: 2.75, count: 1, floor: 1 }
    ]
  },
  '4BHK': {
    label: 'Luxury 4BHK Courtyard Villa',
    rooms: [
      { name: 'Grand Living Room', category: 'LIVING', targetArea: 24.0, minWidth: 4.0, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Courtyard / Light Well', category: 'COURTYARD', targetArea: 10.0, minWidth: 3.0, minHeight: 5.5, count: 1, floor: 0 },
      { name: 'Dining & Dry Kitchen', category: 'DINING', targetArea: 15.0, minWidth: 3.5, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Wet Kitchen & Utility', category: 'KITCHEN', targetArea: 10.0, minWidth: 2.7, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Master Suite (GF)', category: 'MASTER_BEDROOM', targetArea: 18.0, minWidth: 4.0, minHeight: 2.75, count: 1, floor: 0, hasAttachedToilet: true },
      { name: 'Master Suite (FF)', category: 'MASTER_BEDROOM', targetArea: 18.0, minWidth: 4.0, minHeight: 2.75, count: 1, floor: 1, hasAttachedToilet: true },
      { name: 'Bedroom 3', category: 'BEDROOM', targetArea: 14.0, minWidth: 3.5, minHeight: 2.75, count: 1, floor: 1, hasAttachedToilet: true },
      { name: 'Bedroom 4 / Study', category: 'BEDROOM', targetArea: 12.0, minWidth: 3.2, minHeight: 2.75, count: 1, floor: 1 },
      { name: 'Upper Family Lounge', category: 'LIVING', targetArea: 16.0, minWidth: 3.6, minHeight: 2.75, count: 1, floor: 1 },
      { name: 'Pooja Mandir', category: 'POOJA', targetArea: 3.5, minWidth: 1.8, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Dog-Legged Staircase', category: 'STAIRCASE', targetArea: 9.0, minWidth: 2.4, minHeight: 2.75, count: 1, floor: 0 },
      { name: 'Covered Car Porch (2 Cars)', category: 'VERANDAH_SITOUT', targetArea: 24.0, minWidth: 5.0, minHeight: 2.75, count: 1, floor: 0 }
    ]
  }
};

export const RequirementsForm: React.FC<RequirementsFormProps> = ({
  project,
  onUpdateProject,
  onNext,
  onBack
}) => {
  const reqs = project.roomRequirements || [];
  const totalTargetCarpet = reqs.reduce((acc, r) => acc + (r.targetArea * r.count), 0);
  const plotArea = project.site.width * project.site.depth;
  const permissibleFAR = project.location.permissibleFAR || 1.75;
  const maxPermissibleBuiltUp = plotArea * permissibleFAR;

  const handleApplyPreset = (presetKey: string) => {
    const preset = DEFAULT_REQUIREMENTS_PRESETS[presetKey];
    if (preset) {
      const fullRooms: RoomRequirement[] = preset.rooms.map((r, i) => ({
        id: `req-${Date.now()}-${i}`,
        name: r.name || 'Room',
        category: r.category || 'BEDROOM',
        floor: r.floor || 0,
        targetArea: r.targetArea || 12.0,
        minWidth: r.minWidth || 2.4,
        minHeight: r.minHeight || 2.75,
        hasAttachedToilet: !!r.hasAttachedToilet,
        requiresVentilation: true,
        count: r.count || 1
      }));
      onUpdateProject(prev => ({ ...prev, roomRequirements: fullRooms }));
    }
  };

  const handleAddRoom = () => {
    const newRoom: RoomRequirement = {
      id: `req-${Date.now()}`,
      name: 'New Room / Space',
      category: 'BEDROOM',
      floor: 0,
      targetArea: 12.0,
      minWidth: 2.7,
      minHeight: 2.75,
      hasAttachedToilet: false,
      requiresVentilation: true,
      count: 1
    };
    onUpdateProject(prev => ({
      ...prev,
      roomRequirements: [...(prev.roomRequirements || []), newRoom]
    }));
  };

  const handleUpdateRoom = (id: string, updates: Partial<RoomRequirement>) => {
    onUpdateProject(prev => ({
      ...prev,
      roomRequirements: (prev.roomRequirements || []).map(r => r.id === id ? { ...r, ...updates } : r)
    }));
  };

  const handleRemoveRoom = (id: string) => {
    onUpdateProject(prev => ({
      ...prev,
      roomRequirements: (prev.roomRequirements || []).filter(r => r.id !== id)
    }));
  };

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-6 px-3 sm:px-6 space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight">
                3. Space & Room Program Requirements
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-900 rounded-full border border-amber-200">
                NBC PART 3 CL 12
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1">
              Specify required spaces, target carpet areas, and special functional requirements.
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
              <span>Generate 7 Concepts</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </button>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-stone-700">Quick Configuration Presets:</span>
          <div className="flex items-center gap-2">
            {Object.keys(DEFAULT_REQUIREMENTS_PRESETS).map(key => (
              <button
                key={key}
                onClick={() => handleApplyPreset(key)}
                className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-lg border border-stone-200 transition-colors"
              >
                {DEFAULT_REQUIREMENTS_PRESETS[key].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Target Area vs Permissible Tracker */}
      <div className="p-4 bg-white rounded-2xl border border-stone-200/90 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs text-stone-500 block">Total Target Carpet Area</span>
          <span className="text-xl font-bold font-mono text-stone-900">
            {totalTargetCarpet.toFixed(1)} m² <span className="text-xs text-stone-500 font-sans">({(totalTargetCarpet * 10.764).toFixed(0)} sq ft)</span>
          </span>
        </div>
        <div className="text-right">
          <span className="text-xs text-stone-500 block">Plot Max Permissible Built-Up (FAR {permissibleFAR})</span>
          <span className="text-sm font-bold font-mono text-emerald-800">
            {maxPermissibleBuiltUp.toFixed(1)} m² <span className="text-xs font-normal text-stone-500">max</span>
          </span>
        </div>
      </div>

      {/* Room Requirements Table / Cards */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListChecks className="w-4 h-4 text-amber-700" />
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">
              Configured Spaces List ({reqs.length} Rooms)
            </h3>
          </div>
          <button
            onClick={handleAddRoom}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-semibold shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Custom Space</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {reqs.map((room) => {
            const isHabitable = ['LIVING', 'MASTER_BEDROOM', 'BEDROOM', 'DINING'].includes(room.category);
            const nbcMinArea = room.category === 'KITCHEN' ? 5.0 : room.category.includes('TOILET') ? 2.8 : isHabitable ? 9.5 : 1.5;

            return (
              <div 
                key={room.id}
                className="p-3.5 bg-stone-50 hover:bg-stone-100/70 border border-stone-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={room.name}
                      onChange={e => handleUpdateRoom(room.id, { name: e.target.value })}
                      className="font-bold text-sm text-stone-900 bg-transparent border-b border-transparent hover:border-stone-300 focus:border-stone-900 focus:outline-none"
                    />
                    <span className="text-[10px] font-mono px-1.5 py-0.5 bg-white text-stone-600 rounded border border-stone-200">
                      NBC Min: {nbcMinArea} m²
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-stone-500 mt-1">
                    <select
                      value={room.category}
                      onChange={e => handleUpdateRoom(room.id, { category: e.target.value as RoomCategory })}
                      className="text-xs bg-white border border-stone-200 rounded px-2 py-0.5 text-stone-700 focus:ring-1 focus:ring-amber-500"
                    >
                      <option value="LIVING">Living Room</option>
                      <option value="MASTER_BEDROOM">Master Bedroom</option>
                      <option value="BEDROOM">Bedroom</option>
                      <option value="KITCHEN">Kitchen & Utility</option>
                      <option value="DINING">Dining Hall</option>
                      <option value="POOJA">Pooja Room</option>
                      <option value="ATTACHED_TOILET">Attached Toilet</option>
                      <option value="COMMON_TOILET">Common Toilet</option>
                      <option value="VERANDAH_SITOUT">Verandah / Sitout</option>
                      <option value="BALCONY">Balcony</option>
                      <option value="STAIRCASE">Staircase Core</option>
                      <option value="COURTYARD">Courtyard</option>
                    </select>

                    <span>Floor: {room.floor === 0 ? 'Ground' : `Floor ${room.floor}`}</span>
                  </div>
                </div>

                {/* Target Area Control */}
                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-stone-500">Area:</span>
                    <input
                      type="number"
                      step="0.5"
                      min={nbcMinArea}
                      value={room.targetArea}
                      onChange={e => handleUpdateRoom(room.id, { targetArea: parseFloat(e.target.value) || nbcMinArea })}
                      className="w-16 px-2 py-1 text-xs bg-white border border-stone-200 rounded font-mono font-bold text-stone-900 focus:ring-1 focus:ring-amber-500"
                    />
                    <span className="text-xs text-stone-400 font-mono">m²</span>
                  </div>

                  <button
                    onClick={() => handleRemoveRoom(room.id)}
                    className="p-1.5 text-stone-400 hover:text-rose-700 rounded-lg hover:bg-white transition-colors"
                    title="Delete Space"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
