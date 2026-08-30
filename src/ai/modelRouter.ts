/**
 * AI Model Router & Task Dispatcher
 * Determines optimal provider and model based on task type, context size, latency,
 * cost, and explicit user privacy modes.
 */

import { AIPrivacyMode, AITaskType, AIProviderId } from './types';
import { providerRegistry } from './providerRegistry';

const STORAGE_KEY_PRIVACY_MODE = 'ibds_ai_privacy_mode';

export interface RoutingDecision {
  providerId: AIProviderId;
  modelId: string;
  isLocal: boolean;
  reason: string;
}

export class ModelRouter {
  private privacyMode: AIPrivacyMode = 'STANDARD';

  constructor() {
    this.loadPrivacyMode();
  }

  public getPrivacyMode(): AIPrivacyMode {
    return this.privacyMode;
  }

  public setPrivacyMode(mode: AIPrivacyMode) {
    this.privacyMode = mode;
    try {
      localStorage.setItem(STORAGE_KEY_PRIVACY_MODE, mode);
    } catch (e) {
      // ignore
    }
  }

  /**
   * Intelligently selects the provider & model for a given task
   */
  public routeTask(taskType: AITaskType): RoutingDecision {
    const providers = providerRegistry.getProviders();

    // STRICT PRIVACY: LOCAL_ONLY
    if (this.privacyMode === 'LOCAL_ONLY') {
      const ollama = providers.find(p => p.id === 'ollama' && p.status === 'connected' && p.enabled);
      if (ollama) {
        return {
          providerId: 'ollama',
          modelId: ollama.defaultModel,
          isLocal: true,
          reason: 'Privacy Mode is set to LOCAL ONLY. Routed to local Ollama instance.'
        };
      }

      const customLocal = providers.find(p => p.id === 'custom_openai' && p.baseUrl?.includes('localhost') && p.enabled);
      if (customLocal) {
        return {
          providerId: 'custom_openai',
          modelId: customLocal.defaultModel,
          isLocal: true,
          reason: 'Privacy Mode is set to LOCAL ONLY. Routed to local custom endpoint.'
        };
      }

      // Fallback strictly to local built-in deterministic engine
      return {
        providerId: 'builtin_rule_engine',
        modelId: 'nbc-expert-v1',
        isLocal: true,
        reason: 'Privacy Mode is set to LOCAL ONLY. Operating strictly on local deterministic NBC/IS engine.'
      };
    }

    // PRIVACY: LOCAL_PREFERRED
    if (this.privacyMode === 'LOCAL_PREFERRED') {
      const ollama = providers.find(p => p.id === 'ollama' && p.status === 'connected' && p.enabled);
      if (ollama) {
        return {
          providerId: 'ollama',
          modelId: ollama.defaultModel,
          isLocal: true,
          reason: 'Local preferred: Dispatched to active Ollama local model.'
        };
      }
    }

    // TASK-BASED OPTIMAL ROUTING
    switch (taskType) {
      case 'CAD_ASSIST':
      case 'DESIGN_CHANGE_ASSIST':
      case 'LAYOUT_RECOMMENDATION': {
        // High-precision structured reasoning
        const gemini = providers.find(p => p.id === 'gemini' && p.enabled);
        if (gemini) {
          return {
            providerId: 'gemini',
            modelId: gemini.defaultModel || 'gemini-2.5-flash',
            isLocal: false,
            reason: 'Task requires geometric structured reasoning. Routed to Gemini 2.5.'
          };
        }

        const openai = providers.find(p => p.id === 'openai' && p.isConfigured && p.enabled);
        if (openai) {
          return {
            providerId: 'openai',
            modelId: openai.defaultModel,
            isLocal: false,
            reason: 'Routed to OpenAI GPT-4o for CAD assistance.'
          };
        }
        break;
      }

      case 'CODE_EXPLANATION':
      case 'CODE_RULE_RETRIEVAL':
      case 'COMPLIANCE_EXPLANATION': {
        // Grounded in RAG - fast reasoning
        const gemini = providers.find(p => p.id === 'gemini' && p.enabled);
        if (gemini) {
          return {
            providerId: 'gemini',
            modelId: 'gemini-2.5-flash',
            isLocal: false,
            reason: 'Retrieval-grounded statutory analysis routed to Gemini.'
          };
        }
        break;
      }

      case 'SITE_ANALYSIS':
      case 'ROOM_REQUIREMENT_ANALYSIS':
      case 'VASTU_ANALYSIS': {
        const gemini = providers.find(p => p.id === 'gemini' && p.enabled);
        if (gemini) {
          return {
            providerId: 'gemini',
            modelId: 'gemini-2.5-flash',
            isLocal: false,
            reason: 'Spatial and environmental analysis routed to Gemini.'
          };
        }
        break;
      }

      default:
        break;
    }

    // Default Fallbacks
    const activeCloud = providers.find(p => (p.id === 'gemini' || p.id === 'openai' || p.id === 'anthropic') && p.enabled && p.isConfigured);
    if (activeCloud) {
      return {
        providerId: activeCloud.id,
        modelId: activeCloud.defaultModel,
        isLocal: false,
        reason: `Routed to default configured cloud provider ${activeCloud.name}.`
      };
    }

    // Final Zero-API-Key Fallback: Built-in Deterministic NBC/IS Engine
    return {
      providerId: 'builtin_rule_engine',
      modelId: 'nbc-expert-v1',
      isLocal: true,
      reason: 'Executing via Built-in NBC 2016 & IS 456 Deterministic AI Engine (zero external API key required).'
    };
  }

  private loadPrivacyMode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PRIVACY_MODE);
      if (saved) {
        this.privacyMode = saved as AIPrivacyMode;
      }
    } catch (e) {
      this.privacyMode = 'STANDARD';
    }
  }
}

export const modelRouter = new ModelRouter();
