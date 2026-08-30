import React from 'react';
import { 
  Building2, 
  Layers, 
  RotateCcw, 
  RotateCw, 
  FileText, 
  Download, 
  CheckCircle2, 
  AlertTriangle,
  FolderKanban,
  BookOpen,
  Menu,
  X,
  Compass,
  Sparkles,
  Sliders,
  Bot
} from 'lucide-react';
import { ProjectData } from '../types';
import { modelRouter } from '../ai/modelRouter';

interface HeaderProps {
  project: ProjectData;
  activeStep: string;
  setActiveStep: (step: string) => void;
  onOpenProjects: () => void;
  onOpenCodes: () => void;
  onOpenExportModal: () => void;
  onOpenAiHub: () => void;
  onOpenAiCopilot: () => void;
  onOpenIssuesModal?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  unit: 'm' | 'mm' | 'ft';
  setUnit: (u: 'm' | 'mm' | 'ft') => void;
}

export const Header: React.FC<HeaderProps> = ({
  project,
  activeStep,
  setActiveStep,
  onOpenProjects,
  onOpenCodes,
  onOpenExportModal,
  onOpenAiHub,
  onOpenAiCopilot,
  onOpenIssuesModal,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  unit,
  setUnit
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const errorCount = project.validationFindings.filter(f => f.severity === 'CRITICAL' || f.severity === 'ERROR').length;
  const warningCount = project.validationFindings.filter(f => f.severity === 'WARNING').length;
  const privacyMode = modelRouter.getPrivacyMode();

  return (
    <header className="sticky top-0 z-40 bg-white/95 border-b border-stone-200/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Left Branding & Project Info */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setActiveStep('site')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
            title="Indian Building Design System"
          >
            <div className="w-10 h-10 rounded-xl bg-stone-900 text-amber-500 flex items-center justify-center font-mono font-bold text-lg shadow-xs group-hover:bg-stone-800 transition-colors">
              <Building2 className="w-5 h-5 text-amber-400" />
            </div>
            <div className="min-w-0 hidden xs:block">
              <div className="flex items-center gap-2">
                <span className="font-bold text-stone-900 text-sm sm:text-base tracking-tight truncate">
                  {project.name || 'Indian Building Design'}
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 bg-stone-100 text-stone-700 rounded border border-stone-200">
                  Rev {project.revision || '1.0'}
                </span>
              </div>
              <p className="text-[11px] text-stone-500 truncate">
                NBC 2016 • {project.location.authorityName ? project.location.authorityName.split(' ')[0] : 'Local Bylaws'}
              </p>
            </div>
          </button>

          {/* Quick Projects Switcher Button */}
          <button
            onClick={onOpenProjects}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200/80 rounded-lg transition-colors border border-stone-200/60"
          >
            <FolderKanban className="w-3.5 h-3.5 text-stone-500" />
            <span>Templates</span>
          </button>
        </div>

        {/* Center / Right Control Cluster */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Unit Toggle */}
          <div className="flex items-center bg-stone-100 p-0.5 rounded-lg border border-stone-200 text-xs font-medium">
            <button
              onClick={() => setUnit('m')}
              className={`px-2 py-1 rounded-md transition-colors ${unit === 'm' ? 'bg-white text-stone-900 shadow-xs font-semibold' : 'text-stone-500 hover:text-stone-900'}`}
            >
              m
            </button>
            <button
              onClick={() => setUnit('mm')}
              className={`px-2 py-1 rounded-md transition-colors ${unit === 'mm' ? 'bg-white text-stone-900 shadow-xs font-semibold' : 'text-stone-500 hover:text-stone-900'}`}
            >
              mm
            </button>
            <button
              onClick={() => setUnit('ft')}
              className={`px-2 py-1 rounded-md transition-colors ${unit === 'ft' ? 'bg-white text-stone-900 shadow-xs font-semibold' : 'text-stone-500 hover:text-stone-900'}`}
            >
              ft
            </button>
          </div>

          {/* Undo / Redo */}
          {activeStep === 'editor' && (
            <div className="hidden md:flex items-center gap-1">
              <button
                onClick={onUndo}
                disabled={!canUndo}
                className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 disabled:opacity-30 rounded-lg transition-colors"
                title="Undo (Ctrl+Z)"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={onRedo}
                disabled={!canRedo}
                className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 disabled:opacity-30 rounded-lg transition-colors"
                title="Redo (Ctrl+Y)"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Code Registry Browser */}
          <button
            onClick={onOpenCodes}
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors border border-stone-200"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-700" />
            <span>NBC 2016 Codes</span>
          </button>

          {/* AI Copilot Trigger */}
          <button
            onClick={onOpenAiCopilot}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100/80 text-amber-900 border border-amber-200/80 rounded-lg text-xs font-bold transition-colors shadow-2xs"
            title="Open AI Design Copilot"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            <span className="hidden sm:inline">AI Copilot</span>
            {privacyMode === 'LOCAL_ONLY' && (
              <span className="text-[9px] font-mono px-1 py-0.2 bg-emerald-100 text-emerald-800 rounded font-bold">
                LOCAL
              </span>
            )}
          </button>

          {/* AI Hub Settings */}
          <button
            onClick={onOpenAiHub}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors border border-stone-200"
            title="AI Providers & Privacy Hub"
          >
            <Bot className="w-3.5 h-3.5 text-stone-600" />
            <span>AI Hub</span>
          </button>

          {/* Validation Status Pill */}
          <button
            onClick={() => {
              if (onOpenIssuesModal) {
                onOpenIssuesModal();
              } else {
                setActiveStep('validation');
              }
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all shadow-2xs ${
              errorCount > 0
                ? 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100 hover:shadow-xs'
                : warningCount > 0
                ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100 hover:shadow-xs'
                : 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
            }`}
            title="Click to inspect problems & apply 1-click automatic statutory fixes"
          >
            {errorCount > 0 ? (
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            )}
            <span className="hidden sm:inline font-bold">
              {errorCount > 0 ? `${errorCount} Issues (Fix)` : warningCount > 0 ? `${warningCount} Warnings (Fix)` : 'NBC Compliant'}
            </span>
          </button>

          {/* Export CAD / PDF Action */}
          <button
            onClick={onOpenExportModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>Export</span>
          </button>

          {/* Mobile menu hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-stone-600 hover:text-stone-900 md:hidden rounded-lg hover:bg-stone-100"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-2">
          <div className="flex items-center justify-between text-xs text-stone-600 pb-2 border-b border-stone-100">
            <span>Current Project:</span>
            <span className="font-semibold text-stone-900">{project.name || 'Residence'}</span>
          </div>
          <button
            onClick={() => { onOpenAiCopilot(); setMobileMenuOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 rounded-lg"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Launch AI Design Copilot</span>
          </button>
          <button
            onClick={() => { onOpenAiHub(); setMobileMenuOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-stone-700 hover:bg-stone-100 rounded-lg"
          >
            <Bot className="w-4 h-4 text-stone-600" />
            <span>AI Platform & Privacy Hub</span>
          </button>
          <button
            onClick={() => { onOpenProjects(); setMobileMenuOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-stone-700 hover:bg-stone-100 rounded-lg"
          >
            <FolderKanban className="w-4 h-4 text-stone-500" />
            <span>Switch Project Template</span>
          </button>
          <button
            onClick={() => { onOpenCodes(); setMobileMenuOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-stone-700 hover:bg-stone-100 rounded-lg"
          >
            <BookOpen className="w-4 h-4 text-amber-700" />
            <span>Explore NBC 2016 Code Clauses</span>
          </button>
          <button
            onClick={() => { setActiveStep('documentation'); setMobileMenuOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-stone-700 hover:bg-stone-100 rounded-lg"
          >
            <FileText className="w-4 h-4 text-stone-700" />
            <span>View 8-Sheet PDF Blueprints</span>
          </button>
        </div>
      )}
    </header>
  );
};
