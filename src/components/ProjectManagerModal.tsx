import React, { useState } from 'react';
import { 
  FolderKanban, 
  X, 
  Plus, 
  Check, 
  MapPin, 
  Building, 
  History, 
  ArrowRight,
  Sparkles,
  Save,
  RotateCcw
} from 'lucide-react';
import { ProjectData } from '../types';
import { generateSevenDesignVariants } from '../engine/sevenConceptsGenerator';
import { runNBCValidation } from '../engine/validationEngine';

interface ProjectManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProject: ProjectData;
  onLoadProject: (project: ProjectData) => void;
}

const TEMPLATES: Array<{
  id: string;
  name: string;
  tagline: string;
  locationName: string;
  authorityKey: string;
  plotW: number;
  plotD: number;
  roadW: number;
  roadFacing: 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';
  floors: number;
  occupancy: 'RESIDENTIAL_A1' | 'RESIDENTIAL_A2';
}> = [
  {
    id: 'tpl_blr_30x40',
    name: 'Bengaluru 30x40 G+1 Duplex',
    tagline: 'Standard 1,200 sq ft urban plot with BBMP setback clearances',
    locationName: 'BBMP Bengaluru, Karnataka',
    authorityKey: 'BBMP_BANGALORE',
    plotW: 9.14,
    plotD: 12.19,
    roadW: 9.0,
    roadFacing: 'NORTH',
    floors: 2,
    occupancy: 'RESIDENTIAL_A1'
  },
  {
    id: 'tpl_chn_40x60',
    name: 'Chennai 40x60 G+2 Family Villa',
    tagline: '2,400 sq ft plot with CMDA / DTCP compliance and multi-car parking',
    locationName: 'CMDA Chennai, Tamil Nadu',
    authorityKey: 'DTCP_TAMILNADU',
    plotW: 12.19,
    plotD: 18.28,
    roadW: 12.0,
    roadFacing: 'EAST',
    floors: 3,
    occupancy: 'RESIDENTIAL_A1'
  },
  {
    id: 'tpl_del_20x50',
    name: 'Delhi 20x50 G+2 Row House',
    tagline: '1,000 sq ft urban row housing with DDA UBBL 2016 light shafts',
    locationName: 'DDA Delhi UBBL 2016',
    authorityKey: 'DDA_DELHI',
    plotW: 6.10,
    plotD: 15.24,
    roadW: 9.0,
    roadFacing: 'NORTH',
    floors: 3,
    occupancy: 'RESIDENTIAL_A2'
  },
  {
    id: 'tpl_ker_courtyard',
    name: 'Kerala 50x80 Nalukettu Courtyard',
    tagline: '4,000 sq ft traditional central courtyard with natural bioclimatic ventilation',
    locationName: 'KMBR Kochi, Kerala',
    authorityKey: 'KMBR_KERALA',
    plotW: 15.24,
    plotD: 24.38,
    roadW: 10.0,
    roadFacing: 'EAST',
    floors: 2,
    occupancy: 'RESIDENTIAL_A1'
  },
  {
    id: 'tpl_hyd_30x50',
    name: 'Hyderabad 30x50 G+1 Contemporary',
    tagline: '1,500 sq ft plot with HMDA / GHMC building rules & modern open layout',
    locationName: 'GHMC Hyderabad, Telangana',
    authorityKey: 'HMDA_HYDERABAD',
    plotW: 9.14,
    plotD: 15.24,
    roadW: 10.0,
    roadFacing: 'NORTH',
    floors: 2,
    occupancy: 'RESIDENTIAL_A1'
  }
];

export const ProjectManagerModal: React.FC<ProjectManagerModalProps> = ({
  isOpen,
  onClose,
  currentProject,
  onLoadProject
}) => {
  const [activeTab, setActiveTab] = useState<'TEMPLATES' | 'SAVED' | 'REVISIONS'>('TEMPLATES');
  const [savedProjects, setSavedProjects] = useState<ProjectData[]>(() => {
    try {
      const data = localStorage.getItem('ibds_saved_projects');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  });

  if (!isOpen) return null;

  const handleSelectTemplate = (tpl: typeof TEMPLATES[0]) => {
    const newProjectData: ProjectData = {
      id: `proj-${Date.now()}`,
      name: tpl.name,
      clientName: 'Residential Client',
      customFilePrefix: tpl.id,
      revision: '1.0',
      date: new Date().toISOString().split('T')[0],
      site: {
        width: tpl.plotW,
        depth: tpl.plotD,
        roadWidth: tpl.roadW,
        roadSide: tpl.roadFacing,
        northAngleDegrees: 0,
        setbacks: {
          front: 1.5,
          rear: 1.0,
          left: 1.0,
          right: 1.0
        },
        soilType: 'MEDIUM_STIFF_CLAY',
        sbc: 180,
        groundwaterDepth: 4.5,
        hasSoilReport: true
      },
      location: {
        state: tpl.locationName.split(' ')[1] || 'Karnataka',
        district: tpl.locationName.split(' ')[0] || 'Bengaluru',
        authorityName: tpl.locationName,
        bylawVersion: '2020 Rev',
        permissibleFAR: 1.75,
        maxGroundCoveragePercent: 65,
        maxHeight: 11.5,
        isUrban: true
      },
      occupancy: tpl.occupancy,
      structuralSystem: 'RCC_FRAMED',
      wallMaterial: 'AAC_BLOCKS',
      seismicZone: 'ZONE_II',
      climateZone: 'TEMPERATE',
      selectedVariantId: '',
      numFloors: tpl.floors,
      floorToFloorHeight: 3.15,
      roomRequirements: [
        { id: 'r1', name: 'Living Hall', category: 'LIVING', floor: 0, targetArea: 18.0, minWidth: 3.6, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true },
        { id: 'r2', name: 'Dining Room', category: 'DINING', floor: 0, targetArea: 11.0, minWidth: 3.0, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true },
        { id: 'r3', name: 'Kitchen & Utility', category: 'KITCHEN', floor: 0, targetArea: 8.0, minWidth: 2.4, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true },
        { id: 'r4', name: 'Master Bedroom', category: 'MASTER_BEDROOM', floor: 0, targetArea: 14.0, minWidth: 3.3, minHeight: 2.75, count: 1, hasAttachedToilet: true, requiresVentilation: true },
        { id: 'r5', name: 'Pooja Room', category: 'POOJA', floor: 0, targetArea: 2.5, minWidth: 1.5, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true }
      ],
      variants: [],
      validationFindings: [],
      revisions: [
        {
          id: 'rev-1',
          version: '1.0',
          timestamp: new Date().toISOString(),
          author: 'Architect / System',
          description: `Initial base layout generated from ${tpl.name} template.`
        }
      ]
    };

    const variants = generateSevenDesignVariants(newProjectData);
    newProjectData.variants = variants;
    newProjectData.selectedVariantId = variants[0].id;
    newProjectData.customizedVariant = variants[0];
    newProjectData.validationFindings = runNBCValidation(variants[0], newProjectData);

    onLoadProject(newProjectData);
    onClose();
  };

  const handleSaveCurrentProject = () => {
    const updated = [
      currentProject,
      ...savedProjects.filter(p => p.id !== currentProject.id)
    ];
    setSavedProjects(updated);
    try {
      localStorage.setItem('ibds_saved_projects', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-base sm:text-lg">
                Project Templates & Revision Manager
              </h3>
              <p className="text-xs text-stone-500">
                Load standard Indian plot archetypes or manage project versions.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('TEMPLATES')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                activeTab === 'TEMPLATES' ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60' : 'text-stone-600'
              }`}
            >
              Plot Templates
            </button>
            <button
              onClick={() => setActiveTab('REVISIONS')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                activeTab === 'REVISIONS' ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60' : 'text-stone-600'
              }`}
            >
              Revision History
            </button>
          </div>

          <button
            onClick={handleSaveCurrentProject}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" />
            <span>Save to Storage</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="space-y-3 overflow-y-auto flex-1 pr-1">
          {activeTab === 'TEMPLATES' && (
            <div className="space-y-3">
              {TEMPLATES.map(tpl => (
                <div
                  key={tpl.id}
                  className="p-4 bg-stone-50 hover:bg-stone-100/80 rounded-2xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-stone-900">{tpl.name}</h4>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 bg-white text-stone-600 rounded border border-stone-200">
                        {tpl.plotW}m x {tpl.plotD}m
                      </span>
                    </div>
                    <p className="text-xs text-stone-500">{tpl.tagline}</p>
                    <div className="flex items-center gap-3 text-[11px] text-stone-600 pt-1 font-mono">
                      <span>Authority: {tpl.locationName.split(' ')[0]}</span>
                      <span>Facing: {tpl.roadFacing}</span>
                      <span>Floors: G+{tpl.floors - 1}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectTemplate(tpl)}
                    className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold shrink-0"
                  >
                    <span>Load Template</span>
                    <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'REVISIONS' && (
            <div className="space-y-3">
              {currentProject.revisions.map((rev, idx) => (
                <div key={rev.id} className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs bg-white px-2 py-0.5 rounded border border-stone-300 text-stone-900">
                      Revision {rev.version}
                    </span>
                    <span className="text-[11px] text-stone-400 font-mono">
                      {new Date(rev.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-stone-700 font-medium pt-1">{rev.description}</p>
                  <span className="text-[10px] text-stone-400 block font-mono">Author: {rev.author}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
