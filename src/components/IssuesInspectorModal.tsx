import React, { useState } from 'react';
import {
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  X,
  Zap,
  ArrowRight,
  Maximize2,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Sliders,
  Layers,
  MapPin,
  ExternalLink,
  ChevronRight,
  History
} from 'lucide-react';
import { ProjectData, ValidationFinding } from '../types';
import { issueResolutionEngine, ResolutionChangeDetail } from '../engine/issueResolutionEngine';

interface IssuesInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectData;
  onUpdateProject: (updated: ProjectData) => void;
  onLocateInCad: (floorIndex: number, roomId: string, findingId: string) => void;
  onOpenAiForFinding: (finding: ValidationFinding) => void;
  onOpenValidationPage: () => void;
}

export const IssuesInspectorModal: React.FC<IssuesInspectorModalProps> = ({
  isOpen,
  onClose,
  project,
  onUpdateProject,
  onLocateInCad,
  onOpenAiForFinding,
  onOpenValidationPage
}) => {
  const [filter, setFilter] = useState<'ALL' | 'CRITICAL' | 'ERROR' | 'WARNING'>('ALL');
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [changeLog, setChangeLog] = useState<ResolutionChangeDetail[]>([]);

  if (!isOpen) return null;

  const findings = project.validationFindings || [];
  const criticals = findings.filter(f => f.severity === 'CRITICAL');
  const errors = findings.filter(f => f.severity === 'ERROR');
  const warnings = findings.filter(f => f.severity === 'WARNING');

  const filtered = findings.filter(f => {
    if (filter === 'CRITICAL') return f.severity === 'CRITICAL';
    if (filter === 'ERROR') return f.severity === 'ERROR';
    if (filter === 'WARNING') return f.severity === 'WARNING';
    return true;
  });

  const handleAutoFix = (finding: ValidationFinding) => {
    const res = issueResolutionEngine.resolveFinding(finding, project);
    if (res.success) {
      onUpdateProject(res.updatedProject);
      setSuccessToast(res.message);
      if (res.changes && res.changes.length > 0) {
        setChangeLog(prev => [...res.changes, ...prev]);
      }
      setTimeout(() => setSuccessToast(null), 4000);
    }
  };

  const handleFixAll = () => {
    const res = issueResolutionEngine.fixAllIssues(project);
    if (res.fixedCount > 0) {
      onUpdateProject(res.updatedProject);
      setSuccessToast(`Successfully resolved ${res.fixedCount} compliance issues automatically!`);
      if (res.allChanges && res.allChanges.length > 0) {
        setChangeLog(prev => [...res.allChanges, ...prev]);
      }
      setTimeout(() => setSuccessToast(null), 4000);
    }
  };

  const handleJumpToCad = (finding: ValidationFinding) => {
    const loc = issueResolutionEngine.locateFinding(finding, project);
    if (loc && loc.roomId) {
      onLocateInCad(loc.floorIndex, loc.roomId, finding.id);
      onClose();
    } else {
      // General finding, just go to CAD editor floor 0
      onLocateInCad(0, '', finding.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-stone-200 max-w-3xl w-full p-5 sm:p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs ${
              criticals.length > 0
                ? 'bg-rose-100 text-rose-700'
                : errors.length > 0
                ? 'bg-amber-100 text-amber-700'
                : 'bg-emerald-100 text-emerald-700'
            }`}>
              {criticals.length > 0 ? (
                <AlertOctagon className="w-5 h-5" />
              ) : errors.length > 0 ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-stone-900 text-base sm:text-lg">
                  Compliance Issue Inspector & Quick-Fix
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-stone-100 text-stone-700 rounded-full border border-stone-200">
                  {findings.length} ISSUES
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Click any issue to locate it on the floor plan or apply a 1-click statutory fix.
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

        {/* Toast Notification */}
        {successToast && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs flex items-center gap-2 animate-in fade-in slide-in-from-top-2 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium flex-1">{successToast}</span>
          </div>
        )}

        {/* What Changes Were Made Diff Log */}
        {changeLog.length > 0 && (
          <div className="p-3.5 bg-amber-50/70 border border-amber-200/90 rounded-2xl space-y-2 shrink-0 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-amber-600" />
                <span>What Changes Were Made ({changeLog.length})</span>
              </span>
              <button
                onClick={() => setChangeLog([])}
                className="text-[10px] text-stone-500 hover:text-stone-800 underline"
              >
                Clear log
              </button>
            </div>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {changeLog.slice(0, 5).map((ch, idx) => (
                <div key={idx} className="p-2 bg-white rounded-xl border border-amber-200 text-stone-800 text-[11px] space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span>{ch.elementName}</span>
                    <span className="text-[9px] font-mono bg-amber-100 text-amber-900 px-1 rounded">{ch.codeClause}</span>
                  </div>
                  <p className="text-[10px] text-stone-600">{ch.description}</p>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-stone-600">
                    <span className="text-rose-700">Before: <strong>{ch.before}</strong></span>
                    <span>→</span>
                    <span className="text-emerald-700">After: <strong>{ch.after}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Control Bar with Quick-Fix All */}
        <div className="flex items-center justify-between flex-wrap gap-2 shrink-0 bg-stone-50 p-2 rounded-2xl border border-stone-200/80">
          <div className="flex items-center gap-1 overflow-x-auto">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
                filter === 'ALL' ? 'bg-white text-stone-900 shadow-xs border border-stone-200' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              All ({findings.length})
            </button>
            <button
              onClick={() => setFilter('CRITICAL')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
                filter === 'CRITICAL' ? 'bg-rose-100 text-rose-900 font-bold' : 'text-stone-600 hover:text-rose-700'
              }`}
            >
              Critical ({criticals.length})
            </button>
            <button
              onClick={() => setFilter('ERROR')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
                filter === 'ERROR' ? 'bg-amber-100 text-amber-900 font-bold' : 'text-stone-600 hover:text-amber-800'
              }`}
            >
              Errors ({errors.length})
            </button>
            <button
              onClick={() => setFilter('WARNING')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
                filter === 'WARNING' ? 'bg-stone-200 text-stone-900' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Warnings ({warnings.length})
            </button>
          </div>

          {findings.length > 0 && (
            <button
              onClick={handleFixAll}
              className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-amber-400 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Fix All Issues (1-Click)</span>
            </button>
          )}
        </div>

        {/* Findings List */}
        <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
          {filtered.length === 0 ? (
            <div className="p-8 text-center bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-bold text-stone-900 text-sm">No Non-Compliance Issues in this Category</h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                All elements strictly meet National Building Code 2016 and {project.location.authorityName} regulations.
              </p>
            </div>
          ) : (
            filtered.map(finding => {
              const isCrit = finding.severity === 'CRITICAL';
              const isErr = finding.severity === 'ERROR';
              const loc = issueResolutionEngine.locateFinding(finding, project);

              return (
                <div
                  key={finding.id}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-2.5 shadow-2xs ${
                    isCrit
                      ? 'bg-rose-50/40 border-rose-200'
                      : isErr
                      ? 'bg-amber-50/40 border-amber-200'
                      : 'bg-stone-50/70 border-stone-200'
                  }`}
                >
                  {/* Top line */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md uppercase ${
                        isCrit
                          ? 'bg-rose-100 text-rose-900 border border-rose-300'
                          : isErr
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-stone-200 text-stone-800'
                      }`}>
                        {finding.severity}
                      </span>
                      <span className="font-bold text-stone-900 text-xs sm:text-sm">
                        {finding.elementName || finding.parameter.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-stone-500">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{finding.ruleReference?.codeId || 'NBC 2016'} Cl {finding.ruleReference?.clause || '4.1'}</span>
                    </div>
                  </div>

                  {/* Reason */}
                  <p className="text-xs text-stone-700 leading-relaxed">
                    {finding.reason}
                  </p>

                  {/* Required vs Actual Comparison Table */}
                  <div className="grid grid-cols-2 gap-2 p-2.5 bg-white/90 rounded-xl border border-stone-200/80 text-xs">
                    <div>
                      <span className="text-[10px] text-stone-400 font-medium block uppercase tracking-wider">
                        Statutory Requirement
                      </span>
                      <strong className="text-emerald-700 font-semibold font-mono">
                        {finding.requiredCondition}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-400 font-medium block uppercase tracking-wider">
                        Current Actual Value
                      </span>
                      <strong className="text-rose-700 font-semibold font-mono">
                        {finding.actualValue}
                      </strong>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      {loc && (
                        <button
                          onClick={() => handleJumpToCad(finding)}
                          className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 border border-stone-200"
                        >
                          <MapPin className="w-3.5 h-3.5 text-amber-600" />
                          <span>Locate in CAD ({loc.floorName})</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          onOpenAiForFinding(finding);
                          onClose();
                        }}
                        className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Ask AI Copilot</span>
                      </button>
                    </div>

                    <button
                      onClick={() => handleAutoFix(finding)}
                      className="px-4 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 ml-auto"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>1-Click Auto-Fix</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between shrink-0">
          <button
            onClick={() => {
              onOpenValidationPage();
              onClose();
            }}
            className="text-xs font-semibold text-stone-600 hover:text-stone-900 flex items-center gap-1"
          >
            <span>Open Full Validation Dashboard</span>
            <ChevronRight className="w-4 h-4 text-stone-400" />
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
