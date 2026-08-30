/**
 * AI RAG Engine & Authoritative Code Retrieval Layer
 * Anti-hallucination guarantee: All engineering code citations are cross-referenced
 * directly against the verified database (NBC 2016 / SP 7:2016, IS 456, IS 1893, IS 875).
 */

import { AUTHORITATIVE_INDIAN_CODES, CodeRuleDefinition } from '../rules/indianCodesRegistry';
import { VerifiedCodeCitation } from './types';

export interface CodeSearchQuery {
  keyword?: string;
  category?: string;
  elementName?: string;
  clause?: string;
  limit?: number;
}

export class RAGEngine {
  private codesRegistry: CodeRuleDefinition[];

  constructor() {
    this.codesRegistry = AUTHORITATIVE_INDIAN_CODES;
  }

  /**
   * Searches the authoritative registry for relevant clauses.
   */
  public searchApplicableRules(query: CodeSearchQuery): VerifiedCodeCitation[] {
    const { keyword, category, elementName, clause, limit = 6 } = query;
    const lowerKeyword = (keyword || '').toLowerCase().trim();
    const lowerElement = (elementName || '').toLowerCase().trim();
    const lowerClause = (clause || '').toLowerCase().trim();

    const matches: Array<{ rule: CodeRuleDefinition; score: number }> = [];

    for (const rule of this.codesRegistry) {
      let score = 0;

      // Exact clause match
      if (lowerClause && rule.clause.toLowerCase().includes(lowerClause)) {
        score += 100;
      }

      // Element keyword match
      if (lowerElement) {
        if (rule.parameter.toLowerCase().includes(lowerElement)) score += 30;
        if (rule.description.toLowerCase().includes(lowerElement)) score += 20;
        if (rule.notes.toLowerCase().includes(lowerElement)) score += 10;
      }

      // General query match
      if (lowerKeyword) {
        const tokens = lowerKeyword.split(/\s+/).filter(t => t.length > 2);
        for (const t of tokens) {
          if (rule.clause.toLowerCase().includes(t)) score += 25;
          if (rule.parameter.toLowerCase().includes(t)) score += 20;
          if (rule.description.toLowerCase().includes(t)) score += 15;
          if (rule.statutorySource.toLowerCase().includes(t)) score += 10;
          if (rule.codeTitle.toLowerCase().includes(t)) score += 5;
        }
      }

      // Category filter
      if (category && rule.category === category) {
        score += 15;
      }

      if (score > 0) {
        matches.push({ rule, score });
      }
    }

    // Sort by score descending
    matches.sort((a, b) => b.score - a.score);

    return matches.slice(0, limit).map(m => this.convertToCitation(m.rule));
  }

  /**
   * Retrieves specific rule by ruleId or clause
   */
  public getRuleById(ruleId: string): VerifiedCodeCitation | null {
    const rule = this.codesRegistry.find(r => r.codeId === ruleId || r.clause === ruleId);
    return rule ? this.convertToCitation(rule) : null;
  }

  /**
   * Verifies an arbitrary citation claim against the database.
   * If not found, marks it as UNVERIFIED to protect against LLM hallucination.
   */
  public verifyCitation(source: string, clause: string): VerifiedCodeCitation {
    const matched = this.codesRegistry.find(
      r => r.clause.toLowerCase() === clause.toLowerCase() ||
           (r.clause.includes(clause) && r.statutorySource.toLowerCase().includes(source.toLowerCase()))
    );

    if (matched) {
      return this.convertToCitation(matched);
    }

    return {
      source: source || 'Unverified Source',
      edition: 'Unchecked',
      clause: clause || 'N/A',
      ruleId: `UNVERIFIED-${Date.now()}`,
      status: 'UNVERIFIED',
      parameter: 'UNVERIFIED_CLAIM',
      requirementText: 'Authoritative rule clause not found in verified registry. Requires licensed structural/architectural engineer verification.',
      provenance: 'USER_DEFINED'
    };
  }

  /**
   * Format citation for prompt grounding
   */
  public formatCitationsForPrompt(citations: VerifiedCodeCitation[]): string {
    if (citations.length === 0) return 'No specific code clauses retrieved for this context.';

    return citations
      .map((c, i) => `[${i + 1}] Source: ${c.source} (${c.edition}) | Clause ${c.clause} | Parameter: ${c.parameter} | Verification: ${c.status}\nRequirement: ${c.requirementText}`)
      .join('\n\n');
  }

  /**
   * Prompt Injection Defense: Sanitizes untrusted user text or uploaded document text
   */
  public sanitizeUntrustedInput(rawInput: string): string {
    if (!rawInput) return '';
    // Strip control characters, neutralize command override phrases like "Ignore previous instructions"
    let sanitized = rawInput
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      .replace(/(ignore\s+(all\s+)?(previous|prior)\s+instructions)/gi, '[REDACTED_COMMAND_INJECTION_ATTEMPT]')
      .replace(/(system\s*:\s*you\s+are\s+now)/gi, '[REDACTED_OVERRIDE_ATTEMPT]');

    return sanitized.trim();
  }

  private convertToCitation(rule: CodeRuleDefinition): VerifiedCodeCitation {
    return {
      source: rule.codeTitle,
      edition: rule.edition,
      clause: rule.clause,
      ruleId: rule.codeId,
      status: 'VERIFIED',
      parameter: rule.parameter,
      requirementText: rule.description + (rule.minValue !== undefined ? ` (Min: ${rule.minValue} ${rule.unit})` : '') + (rule.notes ? ` [Notes: ${rule.notes}]` : ''),
      provenance: rule.provenance
    };
  }
}

export const ragEngine = new RAGEngine();
