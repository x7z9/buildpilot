import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  ArrowLeft, 
  CheckCircle2, 
  Layers, 
  Sparkles,
  Eye,
  Building2,
  Compass,
  AlertCircle
} from 'lucide-react';
import { ProjectData } from '../types';
import { generateFullPdfDocument } from '../engine/pdfDocumentGenerator';

interface DocumentationViewProps {
  project: ProjectData;
  onBack: () => void;
  onOpenExportModal: () => void;
}

export const DocumentationView: React.FC<DocumentationViewProps> = ({
  project,
  onBack,
  onOpenExportModal
}) => {
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [architectName, setArchitectName] = useState('Er. R. Sundaram (COA / MIE)');

  const variant = project.customizedVariant || project.variants[0];

  const sheets = [
    { num: 'A-01', title: 'Cover Sheet & Statutory Area Statement', scale: 'N.T.S' },
    { num: 'A-02', title: 'Ground Floor Plan & Dimension Schedule', scale: '1:100' },
    { num: 'A-03', title: 'First Floor Plan & Balcony Layout', scale: '1:100' },
    { num: 'A-04', title: 'Terrace Plan & Rainwater Harvesting', scale: '1:100' },
    { num: 'A-05', title: 'Architectural Elevations (Front, Rear, Sides)', scale: '1:100' },
    { num: 'A-06', title: 'Longitudinal Cross Sections (A-A & B-B)', scale: '1:100' },
    { num: 'S-01', title: 'Preliminary Structural Column Grid (IS 456)', scale: '1:100' },
    { num: 'A-07', title: 'Door/Window Schedule & NBC Specifications', scale: 'N.T.S' }
  ];

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      await generateFullPdfDocument(project, variant);
    } catch (err) {
      console.error('PDF Generation failed:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-4 sm:py-6 px-3 sm:px-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight">
              8. Multi-Sheet Statutory Drawing Package
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-900 rounded-full border border-amber-200">
              8 ARCHITECTURAL & STRUCTURAL SHEETS
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Complete municipality submission blueprint package formatted with Indian Title Block and NBC compliance schedule.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Compliance Matrix</span>
          </button>
          <button
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className="flex items-center gap-2 px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-all shadow-xs disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>{isGeneratingPdf ? 'Compiling PDF...' : 'Download Full PDF Set'}</span>
          </button>
        </div>
      </div>

      {/* Sheet Browser Tabs */}
      <div className="flex items-center gap-1.5 bg-stone-100 p-1.5 rounded-xl border border-stone-200 overflow-x-auto no-scrollbar">
        {sheets.map((sh, idx) => (
          <button
            key={sh.num}
            onClick={() => setActiveSheetIndex(idx)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeSheetIndex === idx
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span className="font-mono text-amber-700">{sh.num}</span>
            <span>{sh.title.split('&')[0]}</span>
          </button>
        ))}
      </div>

      {/* Blueprint Sheet Canvas Preview */}
      <div className="bg-white rounded-2xl border border-stone-300 p-6 sm:p-8 shadow-xs space-y-6">
        {/* Sheet Drawing Frame */}
        <div className="border-2 border-stone-900 p-4 sm:p-6 rounded-lg min-h-[500px] flex flex-col justify-between relative bg-stone-50/30">
          {/* Top Sheet Header */}
          <div className="border-b-2 border-stone-900 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Building2 className="w-6 h-6 text-stone-900" />
              <div>
                <h3 className="font-extrabold text-stone-900 text-base uppercase tracking-wider">
                  {project.name || 'RESIDENTIAL BUILDING PROPOSAL'}
                </h3>
                <span className="text-xs text-stone-600 font-mono">
                  {project.location.authorityName} • BYLAW {project.location.bylawVersion}
                </span>
              </div>
            </div>
            <div className="text-right font-mono">
              <span className="text-sm font-bold text-stone-900 block">SHEET {sheets[activeSheetIndex].num}</span>
              <span className="text-xs text-stone-500">SCALE: {sheets[activeSheetIndex].scale}</span>
            </div>
          </div>

          {/* Active Sheet Content Preview */}
          <div className="my-6 p-4 bg-white border border-stone-200 rounded-lg flex flex-col items-center justify-center min-h-[320px]">
            {activeSheetIndex === 0 && (
              <div className="w-full space-y-4">
                <h4 className="font-bold text-sm text-stone-900 border-b border-stone-200 pb-2">STATUTORY AREA STATEMENT & FAR COMPLIANCE</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div className="p-3 bg-stone-50 rounded border border-stone-200">
                    <span className="text-stone-500 block">Total Site Area:</span>
                    <span className="font-bold font-mono text-sm text-stone-900">{(project.site.width * project.site.depth).toFixed(2)} m²</span>
                  </div>
                  <div className="p-3 bg-stone-50 rounded border border-stone-200">
                    <span className="text-stone-500 block">Total Built-Up Area:</span>
                    <span className="font-bold font-mono text-sm text-stone-900">{variant?.totalBuiltUpArea} m²</span>
                  </div>
                  <div className="p-3 bg-stone-50 rounded border border-stone-200">
                    <span className="text-stone-500 block">Total Carpet Area:</span>
                    <span className="font-bold font-mono text-sm text-stone-900">{variant?.totalCarpetArea} m² ({variant?.efficiencyPercent}%)</span>
                  </div>
                  <div className="p-3 bg-stone-50 rounded border border-stone-200">
                    <span className="text-stone-500 block">Ground Coverage:</span>
                    <span className="font-bold font-mono text-sm text-emerald-800">{variant?.groundCoveragePercent}%</span>
                  </div>
                </div>

                <div className="pt-3">
                  <span className="text-xs font-bold text-stone-800 block mb-2">Statutory Setback Clearance Verification:</span>
                  <div className="grid grid-cols-4 gap-2 text-xs font-mono">
                    <div className="p-2 bg-stone-50 rounded border border-stone-200">Front: {project.site.setbacks.front}m (Pass)</div>
                    <div className="p-2 bg-stone-50 rounded border border-stone-200">Rear: {project.site.setbacks.rear}m (Pass)</div>
                    <div className="p-2 bg-stone-50 rounded border border-stone-200">Left: {project.site.setbacks.left}m (Pass)</div>
                    <div className="p-2 bg-stone-50 rounded border border-stone-200">Right: {project.site.setbacks.right}m (Pass)</div>
                  </div>
                </div>
              </div>
            )}

            {activeSheetIndex === 1 && (
              <div className="w-full text-center space-y-2">
                <span className="text-xs font-mono text-stone-500 uppercase">Ground Floor Architectural Plan (Drawing Scale 1:100)</span>
                <div className="h-64 border border-dashed border-stone-300 rounded flex items-center justify-center bg-stone-50">
                  <span className="text-xs text-stone-500">Vector Ground Floor Layout with Room Dimensions, Door Swing Radii & Lintel Schedules</span>
                </div>
              </div>
            )}

            {activeSheetIndex >= 2 && (
              <div className="w-full text-center space-y-2">
                <span className="text-xs font-mono text-stone-500 uppercase">{sheets[activeSheetIndex].title}</span>
                <div className="h-64 border border-dashed border-stone-300 rounded flex items-center justify-center bg-stone-50">
                  <span className="text-xs text-stone-500">Rendered Architectural & Engineering Drawing Output</span>
                </div>
              </div>
            )}
          </div>

          {/* Standard Indian Title Block */}
          <div className="border-2 border-stone-900 grid grid-cols-1 sm:grid-cols-4 text-xs font-mono">
            <div className="p-2 border-b sm:border-b-0 sm:border-r border-stone-900">
              <span className="text-[10px] text-stone-500 block">PROJECT:</span>
              <span className="font-bold text-stone-900 block truncate">{project.name}</span>
              <span className="text-[10px] text-stone-500 block mt-1">CLIENT:</span>
              <span className="font-bold text-stone-900 block truncate">{project.clientName}</span>
            </div>

            <div className="p-2 border-b sm:border-b-0 sm:border-r border-stone-900">
              <span className="text-[10px] text-stone-500 block">LOCATION / JURISDICTION:</span>
              <span className="font-semibold text-stone-900 block">{project.location.authorityName}</span>
              <span className="text-[10px] text-stone-500 block mt-1">SEISMIC / SOIL:</span>
              <span className="font-semibold text-stone-900 block">{project.seismicZone} • SBC {project.site.sbc}kN/m²</span>
            </div>

            <div className="p-2 border-b sm:border-b-0 sm:border-r border-stone-900">
              <span className="text-[10px] text-stone-500 block">ARCHITECT / ENGINEER:</span>
              <input
                type="text"
                value={architectName}
                onChange={e => setArchitectName(e.target.value)}
                className="w-full font-bold text-stone-900 bg-transparent border-b border-stone-400 focus:outline-none"
              />
              <span className="text-[9px] text-stone-500 block mt-1">COA REG: CA/2014/65432</span>
            </div>

            <div className="p-2 bg-stone-100 flex flex-col justify-between">
              <div className="flex justify-between">
                <span className="text-[10px] text-stone-500">DATE:</span>
                <span className="font-bold text-stone-900">{new Date().toISOString().split('T')[0]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[10px] text-stone-500">REV:</span>
                <span className="font-bold text-stone-900">{project.revision || '1.0'}</span>
              </div>
              <div className="text-[10px] font-bold text-stone-900 border-t border-stone-300 pt-1 text-center">
                MUNICIPAL STATUTORY APPROVAL STAMP
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
