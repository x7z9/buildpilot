/**
 * AI Intelligence Platform - Core Types & Definitions
 * Provider-agnostic, locally runnable, grounded in NBC 2016 & IS Standards.
 */

import { ProjectData, DesignVariant, ValidationFinding, RuleReference, RoomSpace } from '../types';

export type AIProviderId = 
  | 'gemini' 
  | 'openai' 
  | 'anthropic' 
  | 'ollama' 
  | 'custom_openai'
  | 'builtin_rule_engine';

export type AIProviderType = 'cloud' | 'local' | 'custom' | 'builtin';

export type AIPrivacyMode = 
  | 'STANDARD'          // Uses configured routing policy
  | 'LOCAL_PREFERRED'   // Tries local Ollama/endpoint first, falls back if permitted
  | 'LOCAL_ONLY'        // Strict: No data leaves localhost/LAN
  | 'CLOUD_ONLY'        // Uses configured cloud providers only
  | 'CUSTOM';           // User manual selection

export type AIConnectionStatus = 
  | 'connected' 
  | 'untested' 
  | 'testing' 
  | 'error' 
  | 'disconnected'
  | 'partially_supported';

export interface AIProviderCapabilities {
  chat: boolean;
  reasoning: boolean;
  vision: boolean;
  toolCalling: boolean;
  structuredOutput: boolean;
  embeddings: boolean;
  streaming: boolean;
  local: boolean;
}

export interface AIModelMetadata {
  id: string;
  name: string;
  providerId: AIProviderId;
  contextWindow: number; // in tokens
  maxOutput: number;
  isVision: boolean;
  isReasoning: boolean;
  isToolCalling: boolean;
  isLocal: boolean;
  costTier: 'free' | 'low' | 'medium' | 'high';
  description?: string;
}

export interface AIProviderConfig {
  id: AIProviderId;
  name: string;
  type: AIProviderType;
  enabled: boolean;
  baseUrl?: string;
  apiKeyMasked?: string; // e.g. "sk-••••••••1234"
  organization?: string;
  defaultModel: string;
  availableModels: AIModelMetadata[];
  timeoutMs: number;
  temperature: number;
  maxTokens: number;
  customHeaders?: Record<string, string>;
  status: AIConnectionStatus;
  latencyMs?: number;
  lastTested?: string;
  lastError?: string;
  capabilities: AIProviderCapabilities;
  isConfigured: boolean;
}

export type AITaskType =
  | 'PROJECT_ASSISTANT'
  | 'SITE_ANALYSIS'
  | 'ROOM_REQUIREMENT_ANALYSIS'
  | 'LAYOUT_RECOMMENDATION'
  | 'PLAN_CRITIQUE'
  | 'DESIGN_ALTERNATIVE_REASONING'
  | 'CODE_EXPLANATION'
  | 'CODE_RULE_RETRIEVAL'
  | 'COMPLIANCE_EXPLANATION'
  | 'DOCUMENT_SUMMARY'
  | 'DOCUMENT_GENERATION_ASSIST'
  | 'CAD_ASSIST'
  | 'DESIGN_CHANGE_ASSIST'
  | 'ERROR_EXPLANATION'
  | 'CONSTRUCTION_SEQUENCE_ASSIST'
  | 'MATERIAL_ASSIST'
  | 'VASTU_ANALYSIS'
  | 'GENERAL_ASSISTANT';

export interface VerifiedCodeCitation {
  source: string;          // e.g. "NBC 2016 Part 3", "IS 456:2000"
  edition: string;         // e.g. "SP 7:2016", "Fourth Revision"
  clause: string;          // e.g. "12.2.1", "Table 10"
  ruleId: string;          // e.g. "NBC-2016-P3-12.2"
  status: 'VERIFIED' | 'UNVERIFIED' | 'DERIVED';
  parameter: string;
  requirementText: string;
  provenance: string;
}

export interface AIStructuredAction {
  id: string;
  actionType: 'MOVE_ROOM' | 'RESIZE_ROOM' | 'SWAP_ROOMS' | 'REALIGN_WALL' | 'OPTIMIZE_CIRCULATION' | 'ADJUST_SETBACK';
  title: string;
  description: string;
  targetFloorIndex: number;
  targetRoomId?: string;
  targetRoomName?: string;
  targetWallId?: string;
  parameters: {
    dx?: number; // delta in meters
    dy?: number;
    newWidth?: number;
    newLength?: number;
    newX?: number;
    newY?: number;
    property?: string;
    oldValue?: any;
    newValue?: any;
  };
  ruleReferences: VerifiedCodeCitation[];
  estimatedImpact: {
    carpetAreaChangeM2: number;
    circulationScoreChange: number;
    complianceScoreChange: number;
  };
  status: 'PROPOSED' | 'PREVIEWING' | 'APPLIED' | 'REJECTED';
}

export interface AIResponse {
  content: string;
  structuredActions?: AIStructuredAction[];
  citations: VerifiedCodeCitation[];
  providerUsed: string;
  modelUsed: string;
  latencyMs: number;
  tokensUsed?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  isLocal: boolean;
  taskType: AITaskType;
  requiresEngineerReview?: boolean;
}

export interface AIConversationMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  citations?: VerifiedCodeCitation[];
  structuredActions?: AIStructuredAction[];
  isError?: boolean;
  latencyMs?: number;
  providerUsed?: string;
  modelUsed?: string;
  taskType?: AITaskType;
}

export interface AIUsageStats {
  totalRequests: number;
  totalTokens: number;
  estimatedCostUSD: number;
  requestCountByProvider: Record<string, number>;
  history: Array<{
    id: string;
    timestamp: string;
    task: string;
    provider: string;
    model: string;
    tokens: number;
    latencyMs: number;
  }>;
}

export interface AIPromptTemplate {
  promptId: string;
  version: string;
  task: AITaskType;
  systemPrompt: string;
  requiredContext: string[];
  status: 'ACTIVE' | 'EXPERIMENTAL';
}
