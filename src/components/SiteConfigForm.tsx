import React from 'react';
import { 
  Compass, 
  MapPin, 
  Layers, 
  HelpCircle, 
  ArrowRight, 
  RotateCcw, 
  Info,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { STATE_AUTHORITY_PRESETS } from '../rules/indianCodesRegistry';
import { ClimateZone, ProjectData, RoadOrientation, SeismicZone, SoilType } from '../types';

interface SiteConfigFormProps {
  project: ProjectData;
  onUpdateProject: (updater: (prev: ProjectData) => ProjectData) => void;
  onNext: () => void;
  unit: 'm' | 'mm' | 'ft';
}

export const SiteConfigForm: React.FC<SiteConfigFormProps> = ({
  project,
  onUpdateProject,
  onNext,
  unit
}) => {
  const plot = project.site;
  const location = project.location;
  const plotAreaM2 = plot.width * plot.depth;
  const plotAreaSqFt = (plotAreaM2 * 10.764).toFixed(0);

  const handleAuthorityChange = (authKey: string) => {
    const preset = STATE_AUTHORITY_PRESETS[authKey];
    if (preset) {
      const newSetbacks = preset.setbackFormula(plotAreaM2, plot.roadWidth);
      onUpdateProject(prev => ({
        ...prev,
        location: {
          ...prev.location,
          state: preset.state,
          district: preset.district,
          authorityName: preset.authorityName,
          bylawVersion: preset.bylawVersion,
          permissibleFAR: preset.defaultFAR,
          maxGroundCoveragePercent: preset.maxGroundCoveragePercent
        },
        site: {
          ...prev.site,
          setbacks: newSetbacks
        }
      }));
    }
  };

  const handleApplyPresetSetbacks = () => {
    const matchingKey = Object.keys(STATE_AUTHORITY_PRESETS).find(
      k => STATE_AUTHORITY_PRESETS[k].authorityName === location.authorityName
    ) || 'BBMP_BANGALORE';
    const preset = STATE_AUTHORITY_PRESETS[matchingKey];
    if (preset) {
      const newSb = preset.setbackFormula(plotAreaM2, plot.roadWidth);
      onUpdateProject(prev => ({
        ...prev,
        site: {
          ...prev.site,
          setbacks: newSb
        }
      }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-6 px-3 sm:px-6 space-y-6">
      {/* Intro Header */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight">
                1. Site & Statutory Plot Configuration
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-900 rounded-full border border-amber-200">
                LOCAL BYLAW & NBC
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1">
              Capture exact land plot dimensions, road orientation, municipal jurisdiction, and statutory setbacks.
            </p>
          </div>
          <button
            onClick={onNext}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-sm font-semibold transition-all shadow-xs"
          >
            <span>Continue to Building</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </button>
        </div>

        {/* Project Metadata Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Project Title
            </label>
            <input
              type="text"
              value={project.name}
              onChange={e => onUpdateProject(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Urban Villa Residence"
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Client / Owner Name
            </label>
            <input
              type="text"
              value={project.clientName}
              onChange={e => onUpdateProject(prev => ({ ...prev, clientName: e.target.value }))}
              placeholder="e.g. S. Ramanathan"
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Custom File Prefix
            </label>
            <input
              type="text"
              value={project.customFilePrefix}
              onChange={e => onUpdateProject(prev => ({ ...prev, customFilePrefix: e.target.value }))}
              placeholder="e.g. blr_plot42_g1"
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 font-mono text-xs"
            />
          </div>
        </div>
      </div>

      {/* Jurisdiction & Municipal Authority Presets */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-700" />
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">
              Local Authority & Statutory Development Regulations
            </h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-stone-100 text-stone-600 rounded border border-stone-200">
            [LOCAL_RULE]
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Select City / Authority Template
            </label>
            <select
              onChange={e => handleAuthorityChange(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            >
              <option value="BBMP_BANGALORE">BBMP (Bengaluru, Karnataka)</option>
              <option value="DDA_DELHI">DDA (Delhi UBBL 2016)</option>
              <option value="MCGM_MUMBAI">MCGM / BMC (Mumbai DCPR-2034)</option>
              <option value="DTCP_TAMILNADU">DTCP / CMDA (Chennai / Tamil Nadu)</option>
              <option value="KMBR_KERALA">KMBR (Kerala Municipality Rules)</option>
              <option value="HMDA_HYDERABAD">HMDA / GHMC (Hyderabad, Telangana)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              State & District
            </label>
            <input
              type="text"
              value={`${location.state} - ${location.district}`}
              onChange={e => {
                const parts = e.target.value.split('-');
                onUpdateProject(prev => ({
                  ...prev,
                  location: { ...prev.location, state: parts[0]?.trim() || '', district: parts[1]?.trim() || '' }
                }));
              }}
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Zoning Context
            </label>
            <div className="flex items-center gap-2 mt-1">
              <button
                type="button"
                onClick={() => onUpdateProject(prev => ({ ...prev, location: { ...prev.location, isUrban: true } }))}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                  location.isUrban ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                Urban Municipal
              </button>
              <button
                type="button"
                onClick={() => onUpdateProject(prev => ({ ...prev, location: { ...prev.location, isUrban: false } }))}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                  !location.isUrban ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                Panchayat / Rural
              </button>
            </div>
          </div>
        </div>

        {/* Regulatory Limits Pill Display */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-stone-50 rounded-xl border border-stone-100 text-xs">
          <div>
            <span className="text-stone-500 block text-[11px]">Permissible FAR/FSI</span>
            <span className="font-bold text-stone-900 text-sm font-mono">{location.permissibleFAR}</span>
          </div>
          <div>
            <span className="text-stone-500 block text-[11px]">Max Ground Coverage</span>
            <span className="font-bold text-stone-900 text-sm font-mono">{location.maxGroundCoveragePercent}%</span>
          </div>
          <div>
            <span className="text-stone-500 block text-[11px]">Max Height Limit</span>
            <span className="font-bold text-stone-900 text-sm font-mono">{location.maxHeight} m</span>
          </div>
          <div>
            <span className="text-stone-500 block text-[11px]">Bylaw Code Ref</span>
            <span className="font-semibold text-stone-700 truncate block text-[11px]">{location.bylawVersion}</span>
          </div>
        </div>
      </div>

      {/* Plot Geometry & Dimensions */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-700" />
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">
              Plot Dimensions & Road Access
            </h3>
          </div>
          <span className="text-xs font-semibold text-stone-700 bg-stone-100 px-2.5 py-1 rounded-md border border-stone-200/60">
            Area: {plotAreaM2.toFixed(1)} m² ({plotAreaSqFt} sq ft)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Plot Width (Frontage)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.1"
                min="3.0"
                max="100.0"
                value={plot.width}
                onChange={e => onUpdateProject(prev => ({ ...prev, site: { ...prev.site, width: parseFloat(e.target.value) || 9.14 } }))}
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 font-mono"
              />
              <span className="absolute right-3 top-2 text-xs text-stone-400 font-medium">m</span>
            </div>
            <span className="text-[10px] text-stone-500 mt-1 block">{(plot.width * 3.28084).toFixed(1)} ft</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Plot Depth (Length)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.1"
                min="4.0"
                max="150.0"
                value={plot.depth}
                onChange={e => onUpdateProject(prev => ({ ...prev, site: { ...prev.site, depth: parseFloat(e.target.value) || 12.19 } }))}
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 font-mono"
              />
              <span className="absolute right-3 top-2 text-xs text-stone-400 font-medium">m</span>
            </div>
            <span className="text-[10px] text-stone-500 mt-1 block">{(plot.depth * 3.28084).toFixed(1)} ft</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Front Road Width
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.5"
                min="3.0"
                max="45.0"
                value={plot.roadWidth}
                onChange={e => onUpdateProject(prev => ({ ...prev, site: { ...prev.site, roadWidth: parseFloat(e.target.value) || 9.0 } }))}
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 font-mono"
              />
              <span className="absolute right-3 top-2 text-xs text-stone-400 font-medium">m</span>
            </div>
            <span className="text-[10px] text-stone-500 mt-1 block">Determines permissible height & setbacks</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Road Orientation (Facing)
            </label>
            <select
              value={plot.roadSide}
              onChange={e => onUpdateProject(prev => ({ ...prev, site: { ...prev.site, roadSide: e.target.value as RoadOrientation } }))}
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 font-medium"
            >
              <option value="NORTH">North Facing</option>
              <option value="SOUTH">South Facing</option>
              <option value="EAST">East Facing</option>
              <option value="WEST">West Facing</option>
              <option value="NORTH_EAST">North-East Corner</option>
              <option value="NORTH_WEST">North-West Corner</option>
              <option value="SOUTH_EAST">South-East Corner</option>
              <option value="SOUTH_WEST">South-West Corner</option>
            </select>
          </div>
        </div>

        {/* Setbacks Sub-panel */}
        <div className="border-t border-stone-100 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-stone-800 uppercase tracking-wider">
              Statutory Open Yard Setbacks (Meters)
            </label>
            <button
              onClick={handleApplyPresetSetbacks}
              className="flex items-center gap-1 text-xs text-amber-800 hover:text-amber-900 font-semibold"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset to Bylaw Defaults</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <span className="text-xs text-stone-600 block mb-1">Front Yard</span>
              <input
                type="number"
                step="0.1"
                min="0.5"
                value={plot.setbacks.front}
                onChange={e => onUpdateProject(prev => ({
                  ...prev,
                  site: { ...prev.site, setbacks: { ...prev.site.setbacks, front: parseFloat(e.target.value) || 1.5 } }
                }))}
                className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-200 rounded-lg font-mono"
              />
            </div>
            <div>
              <span className="text-xs text-stone-600 block mb-1">Rear Yard</span>
              <input
                type="number"
                step="0.1"
                min="0.5"
                value={plot.setbacks.rear}
                onChange={e => onUpdateProject(prev => ({
                  ...prev,
                  site: { ...prev.site, setbacks: { ...prev.site.setbacks, rear: parseFloat(e.target.value) || 1.0 } }
                }))}
                className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-200 rounded-lg font-mono"
              />
            </div>
            <div>
              <span className="text-xs text-stone-600 block mb-1">Left Side</span>
              <input
                type="number"
                step="0.1"
                min="0.0"
                value={plot.setbacks.left}
                onChange={e => onUpdateProject(prev => ({
                  ...prev,
                  site: { ...prev.site, setbacks: { ...prev.site.setbacks, left: parseFloat(e.target.value) || 1.0 } }
                }))}
                className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-200 rounded-lg font-mono"
              />
            </div>
            <div>
              <span className="text-xs text-stone-600 block mb-1">Right Side</span>
              <input
                type="number"
                step="0.1"
                min="0.0"
                value={plot.setbacks.right}
                onChange={e => onUpdateProject(prev => ({
                  ...prev,
                  site: { ...prev.site, setbacks: { ...prev.site.setbacks, right: parseFloat(e.target.value) || 1.0 } }
                }))}
                className="w-full px-3 py-1.5 text-sm bg-stone-50 border border-stone-200 rounded-lg font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Geotechnical & Environmental Parameters */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">
              Geotechnical, Seismic (IS 1893) & Climate Inputs
            </h3>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-50 text-amber-900 rounded border border-amber-200">
            [ENGINEER_VERIFIED]
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Soil Strata Type
            </label>
            <select
              value={plot.soilType}
              onChange={e => onUpdateProject(prev => ({ ...prev, site: { ...prev.site, soilType: e.target.value as SoilType } }))}
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg"
            >
              <option value="MEDIUM_STIFF_CLAY">Medium Stiff Clay / Red Soil</option>
              <option value="ROCK_HARD">Hard Rock / Hard Stratum</option>
              <option value="COARSE_SAND">Coarse Sandy Soil</option>
              <option value="SOFT_CLAY">Black Cotton / Soft Clay (Expansive)</option>
              <option value="FINE_SAND_SILT">Fine Sand & Silt</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Safe Bearing Capacity (SBC)
            </label>
            <div className="relative">
              <input
                type="number"
                step="10"
                min="60"
                max="500"
                value={plot.sbc}
                onChange={e => onUpdateProject(prev => ({ ...prev, site: { ...prev.site, sbc: parseFloat(e.target.value) || 180 } }))}
                className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg font-mono"
              />
              <span className="absolute right-3 top-2 text-xs text-stone-400 font-medium">kN/m²</span>
            </div>
            <span className="text-[10px] text-stone-500 mt-1 block">IS 1904 Table 1 standard ranges</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Seismic Zone (IS 1893:2016)
            </label>
            <select
              value={project.seismicZone}
              onChange={e => onUpdateProject(prev => ({ ...prev, seismicZone: e.target.value as SeismicZone }))}
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg font-semibold"
            >
              <option value="ZONE_II">Zone II (Low Damage Risk)</option>
              <option value="ZONE_III">Zone III (Moderate Risk)</option>
              <option value="ZONE_IV">Zone IV (Severe Risk - Delhi/North)</option>
              <option value="ZONE_V">Zone V (Very Severe - Himalayan/NE)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Climate Zone (NBC Part 8)
            </label>
            <select
              value={project.climateZone}
              onChange={e => onUpdateProject(prev => ({ ...prev, climateZone: e.target.value as ClimateZone }))}
              className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg"
            >
              <option value="COMPOSITE">Composite (Central/North Plains)</option>
              <option value="WARM_AND_HUMID">Warm & Humid (Coastal/South/East)</option>
              <option value="HOT_AND_DRY">Hot & Dry (Western/Rajasthan)</option>
              <option value="TEMPERATE">Temperate (Bengaluru/Pune High)</option>
              <option value="COLD">Cold (Himalayan)</option>
            </select>
          </div>
        </div>

        {/* Soil Investigation Checklist Toggle */}
        <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-200">
          <input
            type="checkbox"
            id="soilReportCheck"
            checked={plot.hasSoilReport}
            onChange={e => onUpdateProject(prev => ({ ...prev, site: { ...prev.site, hasSoilReport: e.target.checked } }))}
            className="w-4 h-4 text-stone-900 rounded border-stone-300 focus:ring-amber-500 accent-stone-900"
          />
          <label htmlFor="soilReportCheck" className="text-xs text-stone-800 cursor-pointer">
            <span className="font-semibold block">Site-Specific Geotechnical Borelog Report Available</span>
            <span className="text-stone-500">If unchecked, the engineering status sheet will mandate soil exploration before final structural foundation sign-off.</span>
          </label>
        </div>
      </div>
    </div>
  );
};
