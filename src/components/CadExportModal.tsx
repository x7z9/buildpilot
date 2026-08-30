import React, { useState } from 'react';
import { 
  Download, 
  X, 
  Layers, 
  FileCode2, 
  FileSpreadsheet, 
  CheckCircle2, 
  ShieldCheck, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { ProjectData } from '../types';
import { exportDesignToDxf, downloadDxfFile } from '../engine/dxfExporter';
import { generateFullPdfDocument } from '../engine/pdfDocumentGenerator';

interface CadExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectData;
}

export const CadExportModal: React.FC<CadExportModalProps> = ({
  isOpen,
  onClose,
  project
}) => {
  const [dxfUnits, setDxfUnits] = useState<'MILLIMETERS' | 'METERS'>('MILLIMETERS');
  const [selectedFloor, setSelectedFloor] = useState<number>(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const [layers, setLayers] = useState({
    'C-PROP': true,
    'C-SETBACK': true,
    'A-WALL-EXTR': true,
    'A-WALL-INTR': true,
    'A-DOOR': true,
    'A-GLAZ': true,
    'S-COLS': true,
    'S-GRID': true,
    'A-DIMS': true,
    'A-LABL': true,
  });

  if (!isOpen) return null;

  const variant = project.customizedVariant || project.variants[0];

  const handleToggleLayer = (layerName: string) => {
    setLayers(prev => ({
      ...prev,
      [layerName]: !prev[layerName as keyof typeof prev]
    }));
  };

  const handleDownloadDxf = () => {
    if (!variant) return;
    setIsExporting(true);
    try {
      const activeLayers = Object.keys(layers).filter(k => layers[k as keyof typeof layers]);
      const dxfContent = exportDesignToDxf(variant, project, {
        unit: dxfUnits,
        layers: activeLayers,
        floorIndex: selectedFloor
      });

      const prefix = project.customFilePrefix || 'bldg_design';
      const filename = `${prefix}_fl${selectedFloor}_rev${project.revision || '1.0'}.dxf`;
      downloadDxfFile(dxfContent, filename);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (err) {
      console.error('DXF export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!variant) return;
    setIsExporting(true);
    try {
      await generateFullPdfDocument(project, variant);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-stone-200 max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-base sm:text-lg">
                Export CAD DXF & PDF Drawings
              </h3>
              <p className="text-xs text-stone-500">
                AutoCAD R12/2000 compliant format with layered entities.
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

        {/* DXF Configuration Options */}
        <div className="space-y-4 text-xs">
          {/* Unit selection */}
          <div>
            <label className="block font-bold text-stone-800 mb-1">
              CAD Coordinate Unit System
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDxfUnits('MILLIMETERS')}
                className={`p-2.5 rounded-xl border text-left font-medium transition-all ${
                  dxfUnits === 'MILLIMETERS'
                    ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <div className="font-bold">Millimeters (mm)</div>
                <span className="text-[10px] opacity-70">1 Unit = 1mm (Indian CAD Standard)</span>
              </button>
              <button
                type="button"
                onClick={() => setDxfUnits('METERS')}
                className={`p-2.5 rounded-xl border text-left font-medium transition-all ${
                  dxfUnits === 'METERS'
                    ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <div className="font-bold">Meters (m)</div>
                <span className="text-[10px] opacity-70">1 Unit = 1.00m</span>
              </button>
            </div>
          </div>

          {/* Layer Selection Checklist */}
          <div>
            <label className="block font-bold text-stone-800 mb-1">
              Select DXF Export Layers ({Object.values(layers).filter(Boolean).length} Active)
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-stone-50 rounded-xl border border-stone-200">
              {Object.keys(layers).map(layerName => (
                <label
                  key={layerName}
                  className="flex items-center gap-2 p-1.5 hover:bg-white rounded cursor-pointer text-[11px] font-mono text-stone-800"
                >
                  <input
                    type="checkbox"
                    checked={layers[layerName as keyof typeof layers]}
                    onChange={() => handleToggleLayer(layerName)}
                    className="w-3.5 h-3.5 text-stone-900 accent-amber-600 rounded border-stone-300"
                  />
                  <span>{layerName}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Automated Geometric Verification Note */}
          <div className="p-3 bg-emerald-50/80 rounded-xl border border-emerald-200 flex items-start gap-2 text-[11px] text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              Pre-export validator guarantees zero duplicate entities, properly closed polylines, and standard AutoCAD ASCII header definitions.
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={handleDownloadDxf}
            disabled={isExporting}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs disabled:opacity-50"
          >
            <FileCode2 className="w-4 h-4 text-amber-400" />
            <span>{isExporting ? 'Generating...' : 'Download AutoCAD DXF'}</span>
          </button>

          <button
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-stone-100 hover:bg-stone-200 text-stone-900 rounded-xl text-xs font-bold border border-stone-300 transition-all disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4 text-amber-700" />
            <span>Download 8-Sheet PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
