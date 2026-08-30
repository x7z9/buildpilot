import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  AlertOctagon, 
  Info, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Filter, 
  BookOpen, 
  Check,
  Zap,
  RotateCcw,
  Sparkles,
  History
} from 'lucide-react';
import { ProjectData, ValidationFinding } from '../types';
import { runNBCValidation } from '../engine/validationEngine';
import { issueResolutionEngine, ResolutionChangeDetail } from '../engine/issueResolutionEngine';

interface ValidationDashboardProps {
  project: ProjectData;
  onUpdateProject: (updater: (prev: ProjectData) => ProjectData) => void;
  onNavigateToEditor: () => void;
  onLocateInCad?: (floorIndex: number, roomId: string, findingId: string) => void;
  onOpenAiForFinding?: (finding: ValidationFinding) => void;
  onNext: () => void;
  onBack: () => void;
}

export const ValidationDashboard: React.FC<ValidationDashboardProps> = ({
  project,
  onUpdateProject,
  onNavigateToEditor,
  onLocateInCad,
  onOpenAiForFinding,
  onNext,
  onBack
}) => {
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'ERROR' | 'WARNING' | 'INFO'>('ALL');
  const [layerFilter, setLayerFilter] = useState<string>('ALL');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [changeLog, setChangeLog] = useState<ResolutionChangeDetail[]>([]);

  const variant = project.customizedVariant || project.variants[0];
  const findings = project.validationFindings || [];

  const handleReRunValidation = () => {
    if (!variant) return;
    const newFindings = runNBCValidation(variant, project);
    onUpdateProject(prev => ({
      ...prev,
      validationFindings: newFindings
    }));
  };

  const handleAutoFix = (finding: ValidationFinding) => {
    const res = issueResolutionEngine.resolveFinding(finding, project);
    if (res.success) {
      onUpdateProject(() => res.updatedProject);
      setToastMessage(res.message);
      if (res.changes && res.changes.length > 0) {
        setChangeLog(prev => [...res.changes, ...prev]);
      }
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  const handleFixAll = () => {
    const res = issueResolutionEngine.fixAllIssues(project);
    if (res.fixedCount > 0) {
      onUpdateProject(() => res.updatedProject);
      setToastMessage(`Resolved ${res.fixedCount} compliance violations automatically!`);
      if (res.allChanges && res.allChanges.length > 0) {
        setChangeLog(prev => [...res.allChanges, ...prev]);
      }
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  const handleLocateFinding = (finding: ValidationFinding) => {
    const loc = issueResolutionEngine.locateFinding(finding, project);
    if (loc && onLocateInCad) {
      onLocateInCad(loc.floorIndex, loc.roomId || '', finding.id);
    } else {
      onNavigateToEditor();
    }
  };

  const filteredFindings = findings.filter(f => {
    if (severityFilter !== 'ALL' && f.severity !== severityFilter) return false;
    if (layerFilter !== 'ALL' && f.category !== layerFilter) return false;
    return true;
  });

  const criticalCount = findings.filter(f => f.severity === 'CRITICAL').length;
  const errorCount = findings.filter(f => f.severity === 'ERROR').length;
  const warningCount = findings.filter(f => f.severity === 'WARNING').length;
  const infoCount = findings.filter(f => f.severity === 'INFO').length;

  const isFullyCompliant = criticalCount === 0 && errorCount === 0;

  return (
    <div className="max-w-7xl mx-auto py-4 sm:py-6 px-3 sm:px-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-stone-900 tracking-tight">
              7. NBC 2016 & Local Bylaw Compliance Matrix
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-900 rounded-full border border-amber-200">
              8-LAYER STATUTORY AUDIT
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Automated compliance check against National Building Code of India 2016 and {project.location.authorityName || 'State Development Regulations'}.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {findings.length > 0 && (
            <button
              onClick={handleFixAll}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-stone-900 bg-amber-400 hover:bg-amber-300 rounded-xl transition-all shadow-xs"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Fix All Issues (1-Click)</span>
            </button>
          )}
          <button
            onClick={handleReRunValidation}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Re-Audit</span>
          </button>
          <button
            onClick={onNext}
            className="flex items-center gap-2 px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold transition-all shadow-xs"
          >
            <span>Proceed to PDF Blueprints</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </button>
        </div>
      </div>

      {/* Live Toast Message */}
      {toastMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs flex items-center gap-2.5 animate-in fade-in slide-in-from-top-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold flex-1">{toastMessage}</span>
        </div>
      )}

      {/* What Changes Were Made Diff Log */}
      {changeLog.length > 0 && (
        <div className="p-4 bg-amber-50/70 border border-amber-200/90 rounded-3xl space-y-2.5 animate-in fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
              <History className="w-4 h-4 text-amber-600" />
              <span>What Changes Were Made ({changeLog.length})</span>
            </span>
            <button
              onClick={() => setChangeLog([])}
              className="text-[10px] text-stone-500 hover:text-stone-800 underline"
            >
              Dismiss Log
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
            {changeLog.map((ch, idx) => (
              <div key={idx} className="p-2.5 bg-white rounded-2xl border border-amber-200 text-stone-800 text-xs space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-stone-900">{ch.elementName}</span>
                  <span className="text-[9px] font-mono bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded border border-amber-300">
                    {ch.codeClause}
                  </span>
                </div>
                <p className="text-[11px] text-stone-600 leading-snug">{ch.description}</p>
                <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono pt-1 border-t border-stone-100">
                  <div className="p-1.5 bg-rose-50 text-rose-900 rounded-lg border border-rose-100">
                    <span className="text-stone-400 block text-[8px] font-sans uppercase">Before</span>
                    <strong className="truncate block">{ch.before}</strong>
                  </div>
                  <div className="p-1.5 bg-emerald-50 text-emerald-900 rounded-lg border border-emerald-100">
                    <span className="text-stone-400 block text-[8px] font-sans uppercase">After</span>
                    <strong className="truncate block">{ch.after}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Compliance Overview Scorecards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className={`p-4 rounded-2xl border ${criticalCount > 0 ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-white border-stone-200/90 text-stone-900'}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider">Critical Violations</span>
            <AlertOctagon className={`w-4 h-4 ${criticalCount > 0 ? 'text-rose-600' : 'text-stone-400'}`} />
          </div>
          <span className="text-2xl font-bold font-mono mt-1 block">{criticalCount}</span>
          <span className="text-[10px] text-stone-500 block mt-0.5">Stops plan approval</span>
        </div>

        <div className={`p-4 rounded-2xl border ${errorCount > 0 ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-white border-stone-200/90 text-stone-900'}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider">Bylaw Errors</span>
            <AlertTriangle className={`w-4 h-4 ${errorCount > 0 ? 'text-amber-700' : 'text-stone-400'}`} />
          </div>
          <span className="text-2xl font-bold font-mono mt-1 block">{errorCount}</span>
          <span className="text-[10px] text-stone-500 block mt-0.5">Code clause discrepancies</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-stone-200/90 text-stone-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-600">Advisories / Warnings</span>
            <Info className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-2xl font-bold font-mono mt-1 block">{warningCount}</span>
          <span className="text-[10px] text-stone-500 block mt-0.5">Best practice & Vastu hints</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-stone-200/90 text-stone-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-600">Audit Status</span>
            <CheckCircle2 className={`w-4 h-4 ${isFullyCompliant ? 'text-emerald-700' : 'text-amber-600'}`} />
          </div>
          <span className={`text-lg font-bold mt-1 block ${isFullyCompliant ? 'text-emerald-800' : 'text-amber-800'}`}>
            {isFullyCompliant ? 'Passes NBC 2016' : 'Action Required'}
          </span>
          <span className="text-[10px] text-stone-500 block mt-0.5">8 Layers Evaluated</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-2 bg-stone-100/80 p-1.5 rounded-xl border border-stone-200">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'ALL', label: `All Findings (${findings.length})` },
            { id: 'CRITICAL', label: `Critical (${criticalCount})` },
            { id: 'ERROR', label: `Errors (${errorCount})` },
            { id: 'WARNING', label: `Warnings (${warningCount})` }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setSeverityFilter(f.id as any)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                severityFilter === f.id
                  ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Detailed Findings List */}
      <div className="space-y-3">
        {filteredFindings.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-stone-200/90 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
            <h3 className="font-bold text-stone-900 text-base">No Compliance Violations Found</h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              All room dimensions, setbacks, natural ventilation openings, staircase flights, and structural limits satisfy NBC 2016 and local authority standards.
            </p>
          </div>
        ) : (
          filteredFindings.map(finding => {
            const isCrit = finding.severity === 'CRITICAL';
            const isErr = finding.severity === 'ERROR';
            const isWarn = finding.severity === 'WARNING';

            return (
              <div
                key={finding.id}
                className={`p-4 bg-white rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs ${
                  isCrit
                    ? 'border-rose-300 bg-rose-50/20'
                    : isErr
                    ? 'border-amber-300 bg-amber-50/20'
                    : 'border-stone-200/90'
                }`}
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase font-mono ${
                        isCrit
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : isErr
                          ? 'bg-amber-100 text-amber-900 border border-amber-200'
                          : 'bg-stone-100 text-stone-800 border border-stone-200'
                      }`}
                    >
                      {finding.severity}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 bg-stone-100 text-stone-700 rounded border border-stone-200">
                      {finding.category.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs font-bold text-stone-900">
                      {finding.ruleReference?.clause || finding.parameter}
                    </span>
                  </div>

                  <p className="text-xs text-stone-800 font-medium leading-relaxed">
                    {finding.reason}
                  </p>

                  <div className="flex items-center gap-4 text-[11px] text-stone-500 font-mono">
                    <span>Required: <strong className="text-stone-700">{finding.requiredCondition}</strong></span>
                    <span>Actual: <strong className="text-stone-900">{finding.actualValue}</strong></span>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                  <button
                    onClick={() => handleLocateFinding(finding)}
                    className="flex items-center gap-1.5 px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold transition-colors border border-stone-200"
                    title="Locate & Highlight in 2D CAD Editor"
                  >
                    <span>Locate on 2D Plan</span>
                  </button>

                  <button
                    onClick={() => handleAutoFix(finding)}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>1-Click Fix</span>
                  </button>

                  {onOpenAiForFinding && (
                    <button
                      onClick={() => onOpenAiForFinding(finding)}
                      className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-semibold transition-colors"
                      title="Ask AI Copilot to fix"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
