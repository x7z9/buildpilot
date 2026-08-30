import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  X,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  BookOpen,
  ArrowRight,
  Sliders,
  Maximize2,
  Minimize2,
  Trash2,
  Lock,
  Cpu,
  Layers,
  ChevronDown,
  Info,
  ShieldCheck,
  Zap,
  History,
  FileCheck2,
  Check,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import { ProjectData, DesignVariant, ValidationFinding } from '../../types';
import { AIConversationMessage, AIStructuredAction, AITaskType } from '../../ai/types';
import { aiOrchestrator } from '../../ai/aiOrchestrator';
import { modelRouter } from '../../ai/modelRouter';
import { geometryModifier } from '../../ai/geometryModifier';
import { issueResolutionEngine, ResolutionChangeDetail } from '../../engine/issueResolutionEngine';

interface AiCopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectData;
  onUpdateProject: (updated: ProjectData) => void;
  activeStep: string;
  activeFloorIndex: number;
  onOpenAiHub: () => void;
  onLocateInCad?: (floorIndex: number, roomId: string, findingId: string) => void;
}

export const AiCopilotDrawer: React.FC<AiCopilotDrawerProps> = ({
  isOpen,
  onClose,
  project,
  onUpdateProject,
  activeStep,
  activeFloorIndex,
  onOpenAiHub,
  onLocateInCad
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'remediation'>('chat');
  const [messages, setMessages] = useState<AIConversationMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [changeLog, setChangeLog] = useState<ResolutionChangeDetail[]>([]);
  const [lastFixSummary, setLastFixSummary] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const findings = project.validationFindings || [];
  const criticalCount = findings.filter(f => f.severity === 'CRITICAL').length;
  const errorCount = findings.filter(f => f.severity === 'ERROR').length;
  const warningCount = findings.filter(f => f.severity === 'WARNING').length;

  useEffect(() => {
    setMessages(aiOrchestrator.getConversations());
  }, [isOpen]);

  useEffect(() => {
    if (activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, activeTab]);

  // Contextual quick prompt chips based on active step
  const quickPrompts = React.useMemo(() => {
    switch (activeStep) {
      case 'site':
      case 'building':
        return [
          { text: 'Verify setbacks & FAR under local bylaws', task: 'SITE_ANALYSIS' as AITaskType },
          { text: 'Explain seismic & soil loading parameters', task: 'CODE_EXPLANATION' as AITaskType },
          { text: 'What is permissible ground coverage for this plot?', task: 'SITE_ANALYSIS' as AITaskType }
        ];
      case 'requirements':
        return [
          { text: 'Check NBC minimum area for all rooms', task: 'ROOM_REQUIREMENT_ANALYSIS' as AITaskType },
          { text: 'Assess ventilation requirements (NBC Part 8)', task: 'ROOM_REQUIREMENT_ANALYSIS' as AITaskType },
          { text: 'Suggest standard Indian 3BHK room distribution', task: 'ROOM_REQUIREMENT_ANALYSIS' as AITaskType }
        ];
      case 'concepts':
        return [
          { text: 'Compare the 7 layout strategies', task: 'PLAN_CRITIQUE' as AITaskType },
          { text: 'Which concept provides highest carpet efficiency?', task: 'PLAN_CRITIQUE' as AITaskType },
          { text: 'Vastu & orientation analysis for Concept 1', task: 'VASTU_ANALYSIS' as AITaskType }
        ];
      case 'editor':
        return [
          { text: 'Optimise circulation and reduce corridor area', task: 'CAD_ASSIST' as AITaskType },
          { text: 'Check kitchen placement against Vastu & NBC', task: 'CAD_ASSIST' as AITaskType },
          { text: 'Verify staircase flight width & headroom', task: 'CAD_ASSIST' as AITaskType }
        ];
      case 'elevations':
        return [
          { text: 'Verify minimum 2.75m habitable room height', task: 'CODE_EXPLANATION' as AITaskType },
          { text: 'Check parapet height code (1.0m min)', task: 'CODE_EXPLANATION' as AITaskType }
        ];
      case 'validation':
        return [
          { text: 'Explain critical non-compliance issues', task: 'COMPLIANCE_EXPLANATION' as AITaskType },
          { text: 'Suggest CAD adjustments for violation #1', task: 'ERROR_EXPLANATION' as AITaskType }
        ];
      case 'documentation':
        return [
          { text: 'Draft municipal approval notes & specs', task: 'DOCUMENT_GENERATION_ASSIST' as AITaskType },
          { text: 'Summarize NBC 2016 compliance declaration', task: 'DOCUMENT_SUMMARY' as AITaskType }
        ];
      default:
        return [
          { text: 'Analyze this project plan', task: 'GENERAL_ASSISTANT' as AITaskType },
          { text: 'Explain NBC 2016 statutory guidelines', task: 'CODE_EXPLANATION' as AITaskType }
        ];
    }
  }, [activeStep]);

  const handleSendMessage = async (queryText?: string, taskType?: AITaskType) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    setInputQuery('');
    setIsLoading(true);

    const task = taskType || 'GENERAL_ASSISTANT';

    try {
      await aiOrchestrator.executeTask(
        textToSend,
        project,
        task,
        { activeFloorIndex }
      );
      setMessages(aiOrchestrator.getConversations());
    } catch (error) {
      console.error('AI Execution failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 1-Click Single Finding Auto-Fix from Copilot
  const handleAutoFixFinding = (finding: ValidationFinding) => {
    const res = issueResolutionEngine.resolveFinding(finding, project);
    if (res.success) {
      onUpdateProject(res.updatedProject);
      setLastFixSummary(res.message);
      if (res.changes && res.changes.length > 0) {
        setChangeLog(prev => [...res.changes, ...prev]);
      }
    }
  };

  // 1-Click Batch Fix All Issues from Copilot
  const handleFixAllIssues = () => {
    const res = issueResolutionEngine.fixAllIssues(project);
    if (res.fixedCount > 0) {
      onUpdateProject(res.updatedProject);
      setLastFixSummary(`Resolved ${res.fixedCount} compliance issues automatically!`);
      if (res.allChanges && res.allChanges.length > 0) {
        setChangeLog(prev => [...res.allChanges, ...prev]);
      }
    }
  };

  // Ask AI in chat about a specific finding
  const handleAskAiAboutFinding = (finding: ValidationFinding) => {
    setActiveTab('chat');
    const prompt = `Please explain the statutory requirements for "${finding.parameter}" under ${finding.ruleReference?.codeId || 'NBC 2016'}. The current actual value is "${finding.actualValue}" but required is "${finding.requiredCondition}". How does this affect building sanction and occupant comfort?`;
    handleSendMessage(prompt, 'COMPLIANCE_EXPLANATION');
  };

  const handleApplyAction = (action: AIStructuredAction) => {
    const variant = project.customizedVariant || project.variants[0];
    if (!variant) return;

    const res = geometryModifier.applyAction(action, variant, project);
    if (res.success) {
      action.status = 'APPLIED';
      const updatedProject: ProjectData = {
        ...project,
        customizedVariant: res.updatedVariant,
        revision: `${(parseFloat(String(project.revision || '1.0')) + 0.1).toFixed(1)}`,
        revisions: [
          ...(project.revisions || []),
          {
            id: res.newRevisionId || `rev-${Date.now()}`,
            version: `${(parseFloat(String(project.revision || '1.0')) + 0.1).toFixed(1)}`,
            timestamp: new Date().toISOString(),
            author: 'AI Copilot (Verified Mutation)',
            description: `Applied mutation: ${action.title}. (${res.violationsResolved} issues resolved).`
          }
        ]
      };
      onUpdateProject(updatedProject);
      setMessages([...messages]); // trigger re-render
    }
  };

  const handleRejectAction = (action: AIStructuredAction) => {
    action.status = 'REJECTED';
    setMessages([...messages]);
  };

  if (!isOpen) return null;

  const privacyMode = modelRouter.getPrivacyMode();

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[490px] bg-white border-l border-stone-200 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
      {/* Drawer Header */}
      <div className="p-4 border-b border-stone-200/90 flex items-center justify-between bg-stone-50/80 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-stone-900 text-sm">AI Design Copilot</h3>
              {privacyMode === 'LOCAL_ONLY' && (
                <span className="text-[9px] font-mono px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold">
                  LOCAL ONLY
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-500">
              NBC 2016 Grounded • Step: <span className="font-bold uppercase text-stone-700">{activeStep}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onOpenAiHub}
            className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg text-xs flex items-center gap-1 transition-colors"
            title="Configure AI Providers & Privacy"
          >
            <Sliders className="w-4 h-4 text-amber-600" />
          </button>
          <button
            onClick={() => {
              aiOrchestrator.clearHistory();
              setMessages([]);
            }}
            className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mode Navigation Tabs */}
      <div className="grid grid-cols-2 p-1.5 bg-stone-100/90 border-b border-stone-200 shrink-0 text-xs">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center justify-center gap-2 py-2 rounded-xl font-bold transition-all ${
            activeTab === 'chat'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <Bot className="w-4 h-4 text-amber-600" />
          <span>AI Assistant</span>
        </button>

        <button
          onClick={() => setActiveTab('remediation')}
          className={`flex items-center justify-center gap-2 py-2 rounded-xl font-bold transition-all relative ${
            activeTab === 'remediation'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-500 hover:text-stone-800'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-500" />
          <span>Auto-Fix & Issues</span>
          {findings.length > 0 && (
            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
              criticalCount > 0
                ? 'bg-rose-500 text-white'
                : 'bg-amber-500 text-stone-950'
            }`}>
              {findings.length}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: AI CHAT ASSISTANT */}
      {activeTab === 'chat' && (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {messages.length === 0 ? (
              <div className="p-6 text-center space-y-3 bg-stone-50 rounded-2xl border border-stone-200/80 my-4">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-stone-900 text-sm">How can I assist your design?</h4>
                  <p className="text-stone-500 text-xs mt-1 leading-relaxed">
                    I can review setbacks, optimize circulation, compare layouts, explain NBC clauses, or propose CAD modifications.
                  </p>
                </div>
              </div>
            ) : (
              messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex flex-col space-y-1.5 ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`p-3.5 rounded-2xl max-w-[90%] space-y-2 leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-stone-900 text-white shadow-xs'
                        : 'bg-stone-50 text-stone-800 border border-stone-200/90 shadow-xs'
                    }`}
                  >
                    {/* Text Content */}
                    <div className="whitespace-pre-wrap leading-relaxed text-xs">
                      {msg.content}
                    </div>

                    {/* Verified Rule Citations */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="pt-2 border-t border-stone-200 space-y-1">
                        <span className="text-[10px] font-bold text-stone-500 flex items-center gap-1 uppercase">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          Statutory Citations ({msg.citations.length})
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {msg.citations.slice(0, 3).map((cit, i) => (
                            <div
                              key={i}
                              className="text-[10px] bg-white text-stone-800 px-2 py-0.5 rounded border border-stone-300 font-mono flex items-center gap-1"
                            >
                              <span className="font-bold text-amber-800">{cit.clause}</span>
                              <span className="text-stone-400">({cit.source.slice(0, 14)}...)</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Structured Action Proposal Cards */}
                    {msg.structuredActions && msg.structuredActions.map(action => (
                      <div
                        key={action.id}
                        className="p-3 bg-white rounded-xl border border-amber-300 space-y-2 text-stone-900 shadow-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-amber-900 flex items-center gap-1">
                            <Sliders className="w-3.5 h-3.5 text-amber-600" />
                            {action.title}
                          </span>
                          <span className="text-[9px] font-mono px-1.5 py-0.2 bg-amber-100 text-amber-900 rounded font-bold">
                            {action.status}
                          </span>
                        </div>

                        <p className="text-[11px] text-stone-600 leading-snug">
                          {action.description}
                        </p>

                        <div className="flex items-center gap-2 pt-1">
                          {action.status === 'PROPOSED' ? (
                            <>
                              <button
                                onClick={() => handleApplyAction(action)}
                                className="flex-1 px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                                <span>Apply Change</span>
                              </button>
                              <button
                                onClick={() => handleRejectAction(action)}
                                className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg text-xs font-medium transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <div className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Action executed in project revision.</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Message metadata tag */}
                  {msg.role === 'assistant' && (
                    <div className="text-[10px] text-stone-400 px-1 font-mono flex items-center gap-2">
                      <span>{msg.providerUsed || 'AI Engine'}</span>
                      {msg.latencyMs && <span>• {msg.latencyMs} ms</span>}
                    </div>
                  )}
                </div>
              ))
            )}

            {isLoading && (
              <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200/90 max-w-[80%] flex items-center gap-2.5 text-stone-500 text-xs">
                <RefreshCw className="w-4 h-4 text-amber-600 animate-spin" />
                <span>Analyzing NBC rules & project geometry...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Contextual Action Chips */}
          <div className="p-2 border-t border-stone-100 bg-stone-50/50 flex gap-1.5 overflow-x-auto shrink-0">
            {quickPrompts.map((qp, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(qp.text, qp.task)}
                disabled={isLoading}
                className="px-2.5 py-1 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors shadow-2xs shrink-0"
              >
                {qp.text}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <div className="p-3 border-t border-stone-200 bg-white shrink-0">
            <form
              onSubmit={e => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputQuery}
                onChange={e => setInputQuery(e.target.value)}
                placeholder="Ask anything about this plan, NBC rules, or geometry..."
                disabled={isLoading}
                className="flex-1 px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-600"
              />
              <button
                type="submit"
                disabled={!inputQuery.trim() || isLoading}
                className="p-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl disabled:opacity-40 transition-colors shadow-xs"
              >
                <Send className="w-4 h-4 text-amber-400" />
              </button>
            </form>
          </div>
        </>
      )}

      {/* TAB 2: STATUTORY REMEDIATION & AUTO-FIX */}
      {activeTab === 'remediation' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {/* Top Status Banner & 1-Click Fix All */}
          <div className="p-4 bg-stone-900 text-white rounded-2xl shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-stone-100 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Statutory Compliance Solver</span>
                </h4>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Deterministic NBC 2016 & IS Code automatic resolution
                </p>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                {criticalCount > 0 && (
                  <span className="px-2 py-0.5 bg-rose-500 text-white rounded-md font-bold">
                    {criticalCount} Critical
                  </span>
                )}
                {errorCount > 0 && (
                  <span className="px-2 py-0.5 bg-amber-500 text-stone-950 rounded-md font-bold">
                    {errorCount} Errors
                  </span>
                )}
                {warningCount > 0 && (
                  <span className="px-2 py-0.5 bg-stone-700 text-stone-200 rounded-md">
                    {warningCount} Warnings
                  </span>
                )}
                {findings.length === 0 && (
                  <span className="px-2 py-0.5 bg-emerald-500 text-white rounded-md font-bold flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    <span>Compliant</span>
                  </span>
                )}
              </div>
            </div>

            {findings.length > 0 ? (
              <button
                onClick={handleFixAllIssues}
                className="w-full py-2.5 bg-amber-400 hover:bg-amber-300 text-stone-950 rounded-xl font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4 fill-stone-950" />
                <span>Fix All {findings.length} Issues (1-Click Auto-Resolve)</span>
              </button>
            ) : (
              <div className="p-2.5 bg-stone-800/80 rounded-xl border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>All statutory parameters fully comply with NBC 2016 & local bylaws.</span>
              </div>
            )}
          </div>

          {/* Last Fix Toast Banner */}
          {lastFixSummary && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs flex items-start gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">Resolution Executed</p>
                <p className="text-[11px] text-emerald-800 leading-snug">{lastFixSummary}</p>
              </div>
            </div>
          )}

          {/* "What Changes Were Made" Live Change Diff Log */}
          {changeLog.length > 0 && (
            <div className="p-3.5 bg-amber-50/70 border border-amber-200/90 rounded-2xl space-y-2.5 animate-in fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
                  <History className="w-4 h-4 text-amber-600" />
                  <span>What Changes Were Made ({changeLog.length})</span>
                </div>
                <button
                  onClick={() => setChangeLog([])}
                  className="text-[10px] text-stone-500 hover:text-stone-800 underline"
                >
                  Clear log
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {changeLog.map((change, idx) => (
                  <div key={idx} className="p-2.5 bg-white rounded-xl border border-amber-200/70 space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900 text-[11px]">{change.elementName}</span>
                      <span className="text-[9px] font-mono px-1.5 py-0.2 bg-amber-100 text-amber-900 rounded border border-amber-300">
                        {change.codeClause}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-tight">
                      {change.description}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono pt-1 border-t border-stone-100">
                      <div className="p-1 bg-rose-50 text-rose-900 rounded border border-rose-100">
                        <span className="text-stone-400 block text-[8px] font-sans uppercase">Before</span>
                        <strong className="truncate block">{change.before}</strong>
                      </div>
                      <div className="p-1 bg-emerald-50 text-emerald-900 rounded border border-emerald-100">
                        <span className="text-stone-400 block text-[8px] font-sans uppercase">After</span>
                        <strong className="truncate block">{change.after}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Non-Compliances Section */}
          <div className="space-y-2.5">
            <h5 className="font-bold text-stone-900 text-xs flex items-center justify-between">
              <span>Active Statutory Non-Compliances</span>
              <span className="text-stone-400 font-normal font-mono text-[11px]">{findings.length} findings</span>
            </h5>

            {findings.length === 0 ? (
              <div className="p-6 text-center space-y-2 bg-stone-50 rounded-2xl border border-stone-200/80">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="font-bold text-stone-800 text-xs">No active violations detected</p>
                <p className="text-stone-500 text-[11px]">
                  All room dimensions, setbacks, staircase geometries, and daylighting ratios meet statutory standards.
                </p>
              </div>
            ) : (
              findings.map(finding => {
                const isCrit = finding.severity === 'CRITICAL';
                const isErr = finding.severity === 'ERROR';

                return (
                  <div
                    key={finding.id}
                    className={`p-3.5 rounded-2xl border transition-all space-y-2.5 ${
                      isCrit
                        ? 'bg-rose-50/50 border-rose-200/90 text-stone-900'
                        : isErr
                        ? 'bg-amber-50/40 border-amber-200/90 text-stone-900'
                        : 'bg-white border-stone-200 text-stone-900'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {isCrit ? (
                          <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        )}
                        <div>
                          <span className="font-bold text-xs text-stone-900">
                            {finding.elementName || finding.parameter.replace(/_/g, ' ')}
                          </span>
                          <span className="block text-[10px] text-stone-500 font-mono">
                            {finding.ruleReference?.clause || 'NBC 2016'} • {finding.category}
                          </span>
                        </div>
                      </div>

                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                        isCrit
                          ? 'bg-rose-100 text-rose-800'
                          : isErr
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-stone-100 text-stone-700'
                      }`}>
                        {finding.severity}
                      </span>
                    </div>

                    {/* Reason */}
                    <p className="text-[11px] text-stone-700 leading-snug">
                      {finding.reason}
                    </p>

                    {/* Metric Comparison Card */}
                    <div className="grid grid-cols-2 gap-1.5 p-2 bg-stone-100/70 rounded-xl text-[10px] font-mono">
                      <div>
                        <span className="text-stone-400 block text-[8px] font-sans uppercase">Required</span>
                        <strong className="text-emerald-700">{finding.requiredCondition}</strong>
                      </div>
                      <div>
                        <span className="text-stone-400 block text-[8px] font-sans uppercase">Actual</span>
                        <strong className="text-rose-700">{finding.actualValue}</strong>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        onClick={() => handleAutoFixFinding(finding)}
                        className="flex-1 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        <span>1-Click Auto-Fix</span>
                      </button>

                      {onLocateInCad && finding.elementId && (
                        <button
                          onClick={() => {
                            const loc = issueResolutionEngine.locateFinding(finding, project);
                            if (loc) {
                              onLocateInCad(loc.floorIndex, loc.roomId || '', finding.id);
                              onClose();
                            }
                          }}
                          className="px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-semibold transition-colors border border-stone-200"
                          title="Highlight in 2D CAD"
                        >
                          Locate
                        </button>
                      )}

                      <button
                        onClick={() => handleAskAiAboutFinding(finding)}
                        className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-medium transition-colors"
                        title="Ask AI Copilot for advice"
                      >
                        <Bot className="w-3.5 h-3.5 text-amber-700" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
