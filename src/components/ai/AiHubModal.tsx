import React, { useState, useEffect } from 'react';
import {
  X,
  Bot,
  Sparkles,
  Server,
  Shield,
  Zap,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Eye,
  EyeOff,
  Cpu,
  Lock,
  Globe,
  Sliders,
  DollarSign,
  Activity,
  Terminal,
  Layers,
  ChevronRight,
  HardDrive,
  Info
} from 'lucide-react';
import { 
  AIConnectionStatus, 
  AIPrivacyMode, 
  AIProviderConfig, 
  AIProviderId 
} from '../../ai/types';
import { providerRegistry } from '../../ai/providerRegistry';
import { modelRouter } from '../../ai/modelRouter';
import { aiOrchestrator } from '../../ai/aiOrchestrator';

interface AiHubModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AiHubModal: React.FC<AiHubModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'PROVIDERS' | 'PRIVACY' | 'TELEMETRY' | 'CAPABILITIES'>('PROVIDERS');
  const [providers, setProviders] = useState<AIProviderConfig[]>([]);
  const [privacyMode, setPrivacyMode] = useState<AIPrivacyMode>('STANDARD');
  const [selectedProviderId, setSelectedProviderId] = useState<AIProviderId>('gemini');
  
  // Form editing state for selected provider
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [baseUrlInput, setBaseUrlInput] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ status: AIConnectionStatus; message: string; latency?: number } | null>(null);

  // Telemetry state
  const [telemetry, setTelemetry] = useState(aiOrchestrator.getTelemetry());

  useEffect(() => {
    if (isOpen) {
      refreshData();
    }
  }, [isOpen]);

  const refreshData = () => {
    const pList = providerRegistry.getProviders();
    setProviders(pList);
    setPrivacyMode(modelRouter.getPrivacyMode());
    setTelemetry(aiOrchestrator.getTelemetry());

    const active = providerRegistry.getProvider(selectedProviderId);
    if (active) {
      setBaseUrlInput(active.baseUrl || '');
      setSelectedModel(active.defaultModel || '');
      setApiKeyInput('');
      setTestResult(null);
    }
  };

  const handleSelectProvider = (id: AIProviderId) => {
    setSelectedProviderId(id);
    const active = providerRegistry.getProvider(id);
    if (active) {
      setBaseUrlInput(active.baseUrl || '');
      setSelectedModel(active.defaultModel || '');
      setApiKeyInput('');
      setTestResult(null);
    }
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);

    // Save preliminary fields before testing
    if (baseUrlInput) {
      providerRegistry.updateProvider(selectedProviderId, { baseUrl: baseUrlInput });
    }
    if (selectedModel) {
      providerRegistry.updateProvider(selectedProviderId, { defaultModel: selectedModel });
    }
    if (apiKeyInput.trim()) {
      providerRegistry.setSecretApiKey(selectedProviderId, apiKeyInput.trim());
    }

    const res = await providerRegistry.testProviderConnection(selectedProviderId);
    setIsTesting(false);
    setTestResult({
      status: res.status,
      message: res.message,
      latency: res.latencyMs
    });
    setProviders(providerRegistry.getProviders());
  };

  const handleSaveProviderConfig = () => {
    providerRegistry.updateProvider(selectedProviderId, {
      baseUrl: baseUrlInput,
      defaultModel: selectedModel,
      enabled: true
    });
    if (apiKeyInput.trim()) {
      providerRegistry.setSecretApiKey(selectedProviderId, apiKeyInput.trim());
      setApiKeyInput('');
    }
    setProviders(providerRegistry.getProviders());
    setTestResult({
      status: 'connected',
      message: 'Configuration saved successfully.'
    });
  };

  const handlePrivacyModeChange = (mode: AIPrivacyMode) => {
    setPrivacyMode(mode);
    modelRouter.setPrivacyMode(mode);
  };

  if (!isOpen) return null;

  const currentProvider = providers.find(p => p.id === selectedProviderId) || providers[0];

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-stone-200 max-w-4xl w-full p-5 sm:p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-stone-900 text-amber-400 flex items-center justify-center shadow-xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-stone-900 text-base sm:text-lg">
                  AI Intelligence Platform Hub
                </h3>
                {privacyMode === 'LOCAL_ONLY' && (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 text-[10px] font-bold rounded-full border border-emerald-300 flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" /> LOCAL AI ACTIVE
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500">
                Provider-agnostic AI subsystem grounded in authoritative NBC 2016 & IS Standards.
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

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('PROVIDERS')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'PROVIDERS' ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Server className="w-3.5 h-3.5 text-amber-600" />
            <span>AI Providers & Models</span>
          </button>
          <button
            onClick={() => setActiveTab('PRIVACY')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'PRIVACY' ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <span>Privacy & Local AI</span>
          </button>
          <button
            onClick={() => setActiveTab('CAPABILITIES')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'CAPABILITIES' ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-amber-700" />
            <span>Capability Matrix</span>
          </button>
          <button
            onClick={() => setActiveTab('TELEMETRY')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'TELEMETRY' ? 'bg-white text-stone-900 shadow-xs border border-stone-200/60' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-blue-600" />
            <span>Usage & Telemetry</span>
          </button>
        </div>

        {/* Tab 1: PROVIDERS */}
        {activeTab === 'PROVIDERS' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 overflow-y-auto flex-1 pr-1">
            {/* Left Provider List (4 cols) */}
            <div className="md:col-span-4 space-y-2">
              <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                Available Providers
              </label>
              {providers.map(p => (
                <button
                  key={p.id}
                  onClick={() => handleSelectProvider(p.id)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                    selectedProviderId === p.id
                      ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                      : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-stone-100/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs truncate">{p.name}</span>
                      {p.type === 'local' && (
                        <span className={`text-[9px] font-mono px-1 py-0.2 rounded ${selectedProviderId === p.id ? 'bg-emerald-900 text-emerald-200' : 'bg-emerald-100 text-emerald-800'}`}>
                          LOCAL
                        </span>
                      )}
                      {p.type === 'builtin' && (
                        <span className={`text-[9px] font-mono px-1 py-0.2 rounded ${selectedProviderId === p.id ? 'bg-amber-900 text-amber-200' : 'bg-amber-100 text-amber-800'}`}>
                          BUILT-IN
                        </span>
                      )}
                    </div>
                    <p className={`text-[10px] truncate ${selectedProviderId === p.id ? 'text-stone-300' : 'text-stone-500'}`}>
                      {p.defaultModel}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {p.status === 'connected' ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" title="Connected" />
                    ) : p.status === 'error' ? (
                      <span className="w-2 h-2 rounded-full bg-rose-500" title="Error" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-stone-300" title="Untested" />
                    )}
                    <ChevronRight className={`w-3.5 h-3.5 ${selectedProviderId === p.id ? 'text-amber-400' : 'text-stone-400'}`} />
                  </div>
                </button>
              ))}
            </div>

            {/* Right Configuration Card (8 cols) */}
            <div className="md:col-span-8 bg-stone-50 rounded-2xl border border-stone-200 p-4 sm:p-5 space-y-4">
              {currentProvider && (
                <>
                  <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                    <div>
                      <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                        {currentProvider.name}
                        {currentProvider.status === 'connected' ? (
                          <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            Connected {currentProvider.latencyMs ? `(${currentProvider.latencyMs}ms)` : ''}
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono font-bold text-stone-500 bg-stone-200 px-2 py-0.5 rounded-full">
                            {currentProvider.status.toUpperCase()}
                          </span>
                        )}
                      </h4>
                      <p className="text-[11px] text-stone-500">
                        {currentProvider.type === 'builtin'
                          ? 'Zero-API-key offline deterministic engineering reasoning grounded in NBC 2016.'
                          : currentProvider.type === 'local'
                          ? 'Local Ollama server running on your machine or private LAN.'
                          : 'Cloud inference engine with API key credentials.'}
                      </p>
                    </div>

                    <button
                      onClick={handleTestConnection}
                      disabled={isTesting}
                      className="px-3 py-1.5 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs disabled:opacity-50 transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-amber-600 ${isTesting ? 'animate-spin' : ''}`} />
                      <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
                    </button>
                  </div>

                  {/* Test Result Banner */}
                  {testResult && (
                    <div className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                      testResult.status === 'connected'
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                        : 'bg-rose-50 text-rose-900 border-rose-200'
                    }`}>
                      {testResult.status === 'connected' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-bold">{testResult.message}</div>
                        {testResult.latency && (
                          <div className="text-[10px] opacity-80">Measured Latency: {testResult.latency} ms</div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Provider Settings Inputs */}
                  {currentProvider.id !== 'builtin_rule_engine' && (
                    <div className="space-y-3">
                      {/* Base URL */}
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Base Endpoint URL
                        </label>
                        <input
                          type="text"
                          value={baseUrlInput}
                          onChange={e => setBaseUrlInput(e.target.value)}
                          placeholder="e.g. http://localhost:11434 or https://api.openai.com/v1"
                          className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                        />
                      </div>

                      {/* API Key (if cloud or custom) */}
                      {currentProvider.type !== 'local' && (
                        <div>
                          <label className="block text-xs font-bold text-stone-700 mb-1">
                            API Key Secret {currentProvider.apiKeyMasked && `(${currentProvider.apiKeyMasked})`}
                          </label>
                          <div className="relative">
                            <input
                              type={showApiKey ? 'text' : 'password'}
                              value={apiKeyInput}
                              onChange={e => setApiKeyInput(e.target.value)}
                              placeholder={currentProvider.apiKeyMasked || 'Enter API Key (e.g. sk-...) - masked securely'}
                              className="w-full pl-3 pr-9 py-2 bg-white border border-stone-300 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                            />
                            <button
                              type="button"
                              onClick={() => setShowApiKey(!showApiKey)}
                              className="absolute right-2.5 top-2 text-stone-400 hover:text-stone-700"
                            >
                              {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                          <p className="text-[10px] text-stone-500 mt-1">
                            Keys are never exposed in exports, logs, prompts, or CAD files.
                          </p>
                        </div>
                      )}

                      {/* Model Selector */}
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Selected Model
                        </label>
                        <select
                          value={selectedModel}
                          onChange={e => setSelectedModel(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                        >
                          {currentProvider.availableModels.map(m => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.costTier.toUpperCase()})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={handleSaveProviderConfig}
                          className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                        >
                          Save Provider Settings
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Capabilities Tags */}
                  <div className="pt-2 border-t border-stone-200">
                    <span className="text-[10px] font-bold text-stone-500 block mb-1.5">
                      SUPPORTED CAPABILITIES
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(currentProvider.capabilities).map(([cap, supported]) => (
                        <span
                          key={cap}
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-md flex items-center gap-1 ${
                            supported
                              ? 'bg-amber-100 text-amber-900 border border-amber-200'
                              : 'bg-stone-200 text-stone-500 opacity-50'
                          }`}
                        >
                          {supported ? '✓' : '✗'} {cap.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: PRIVACY */}
        {activeTab === 'PRIVACY' && (
          <div className="space-y-4 overflow-y-auto flex-1 pr-1">
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-700" />
                <span>Strict Architectural Privacy Boundary</span>
              </div>
              <p className="leading-relaxed">
                Your project geometry and municipal parameters are protected. In Local Only mode, zero bytes leave your local device.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'STANDARD' as AIPrivacyMode,
                  title: 'Standard (Smart Routing)',
                  desc: 'Uses best available provider based on task complexity (Fast cloud models + Built-in statutory engine).'
                },
                {
                  id: 'LOCAL_PREFERRED' as AIPrivacyMode,
                  title: 'Local Preferred',
                  desc: 'Prioritizes local Ollama / LAN models, with cloud failover if local is offline.'
                },
                {
                  id: 'LOCAL_ONLY' as AIPrivacyMode,
                  title: 'Local Only (Strict Airgap)',
                  desc: 'Strictly forbids all cloud API calls. Only Ollama and local deterministic engine operate.'
                },
                {
                  id: 'CLOUD_ONLY' as AIPrivacyMode,
                  title: 'Cloud Only',
                  desc: 'Dispatches all reasoning to high-capacity cloud models (Gemini / OpenAI / Claude).'
                }
              ].map(mode => (
                <button
                  key={mode.id}
                  onClick={() => handlePrivacyModeChange(mode.id)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    privacyMode === mode.id
                      ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                      : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs">{mode.title}</span>
                    {privacyMode === mode.id && (
                      <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    )}
                  </div>
                  <p className={`text-[11px] leading-relaxed ${privacyMode === mode.id ? 'text-stone-300' : 'text-stone-500'}`}>
                    {mode.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: CAPABILITIES */}
        {activeTab === 'CAPABILITIES' && (
          <div className="overflow-y-auto flex-1 pr-1 space-y-3">
            <table className="w-full text-left text-xs border border-stone-200 rounded-2xl overflow-hidden">
              <thead className="bg-stone-100 text-stone-700 font-bold border-b border-stone-200">
                <tr>
                  <th className="p-2.5">Provider / Engine</th>
                  <th className="p-2.5 text-center">Chat</th>
                  <th className="p-2.5 text-center">Reasoning</th>
                  <th className="p-2.5 text-center">Vision</th>
                  <th className="p-2.5 text-center">Tools / CAD</th>
                  <th className="p-2.5 text-center">Structured JSON</th>
                  <th className="p-2.5 text-center">Local / Offline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 bg-white">
                {providers.map(p => (
                  <tr key={p.id} className="hover:bg-stone-50">
                    <td className="p-2.5 font-bold text-stone-900">
                      <div>{p.name}</div>
                      <span className="text-[10px] text-stone-400 font-mono">{p.defaultModel}</span>
                    </td>
                    <td className="p-2.5 text-center">{p.capabilities.chat ? '✓' : '—'}</td>
                    <td className="p-2.5 text-center">{p.capabilities.reasoning ? '✓' : '—'}</td>
                    <td className="p-2.5 text-center">{p.capabilities.vision ? '✓' : '—'}</td>
                    <td className="p-2.5 text-center">{p.capabilities.toolCalling ? '✓' : '—'}</td>
                    <td className="p-2.5 text-center">{p.capabilities.structuredOutput ? '✓' : '—'}</td>
                    <td className="p-2.5 text-center font-bold text-emerald-700">{p.capabilities.local ? 'YES' : 'NO'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: TELEMETRY */}
        {activeTab === 'TELEMETRY' && (
          <div className="space-y-4 overflow-y-auto flex-1 pr-1">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                <span className="text-[10px] font-bold text-stone-500 block">TOTAL REQUESTS</span>
                <span className="text-xl font-bold font-mono text-stone-900">{telemetry.totalRequests}</span>
              </div>
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                <span className="text-[10px] font-bold text-stone-500 block">TOTAL TOKENS</span>
                <span className="text-xl font-bold font-mono text-stone-900">{telemetry.totalTokens}</span>
              </div>
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                <span className="text-[10px] font-bold text-stone-500 block">ESTIMATED CLOUD COST</span>
                <span className="text-xl font-bold font-mono text-amber-700">${telemetry.estimatedCostUSD.toFixed(4)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="font-bold text-xs text-stone-800">Recent AI Execution Logs</h5>
                <button
                  onClick={() => {
                    aiOrchestrator.clearHistory();
                    setTelemetry(aiOrchestrator.getTelemetry());
                  }}
                  className="text-[11px] text-stone-500 hover:text-stone-900 underline"
                >
                  Clear History
                </button>
              </div>

              {telemetry.history.length === 0 ? (
                <div className="p-6 text-center text-xs text-stone-400 bg-stone-50 rounded-2xl border border-stone-200">
                  No AI tasks executed yet in this session.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {telemetry.history.map(item => (
                    <div
                      key={item.id}
                      className="p-2.5 bg-stone-50 rounded-xl border border-stone-200 text-[11px] font-mono flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-stone-800">{item.task}</span>
                        <span className="text-stone-400">({item.provider})</span>
                      </div>
                      <div className="flex items-center gap-3 text-stone-500">
                        <span>{item.tokens} tokens</span>
                        <span>{item.latencyMs} ms</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500 shrink-0">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <Info className="w-3.5 h-3.5 text-stone-400" />
            <span>AI recommendation ≠ Statutory building approval.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
