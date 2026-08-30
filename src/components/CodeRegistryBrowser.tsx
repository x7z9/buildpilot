import React, { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  X, 
  Tag, 
  FileText, 
  Check, 
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { CODE_RULES_DATABASE, CodeRuleDefinition } from '../rules/indianCodesRegistry';

interface CodeRegistryBrowserProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CodeRegistryBrowser: React.FC<CodeRegistryBrowserProps> = ({
  isOpen,
  onClose
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  if (!isOpen) return null;

  const categories = [
    'ALL',
    'DEVELOPMENT_CONTROL',
    'GENERAL_BUILDING',
    'FIRE_SAFETY',
    'STRUCTURAL',
    'LIGHT_VENT',
    'PLUMBING_SERVICES'
  ];

  const filteredRules = CODE_RULES_DATABASE.filter(rule => {
    if (selectedCategory !== 'ALL' && rule.category !== selectedCategory) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        rule.clause.toLowerCase().includes(q) ||
        rule.parameter.toLowerCase().includes(q) ||
        rule.description.toLowerCase().includes(q) ||
        rule.codeTitle.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-stone-200 max-w-3xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-base sm:text-lg">
                National Building Code (NBC 2016) & IS Standards Registry
              </h3>
              <p className="text-xs text-stone-500">
                Authoritative statutory database of dimensional limits and engineering codes.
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

        {/* Search & Category Filter */}
        <div className="space-y-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search clauses (e.g. 'staircase headroom', 'kitchen area', 'IS 456', 'setback')..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-600"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {cat.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Rules Cards List */}
        <div className="space-y-3 overflow-y-auto flex-1 pr-1">
          {filteredRules.length === 0 ? (
            <div className="text-center py-8 text-xs text-stone-500">
              No matching statutory clauses found.
            </div>
          ) : (
            filteredRules.map(rule => (
              <div
                key={rule.codeId}
                className="p-4 bg-stone-50/70 rounded-2xl border border-stone-200 space-y-2 hover:border-stone-300 transition-colors"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs bg-white px-2 py-0.5 rounded border border-stone-300 text-stone-900">
                      {rule.clause}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
                      {rule.part}
                    </span>
                  </div>
                  <span className="text-[9px] font-mono px-2 py-0.5 bg-stone-200 text-stone-700 rounded">
                    [{rule.provenance}]
                  </span>
                </div>

                <h4 className="font-bold text-xs sm:text-sm text-stone-900">
                  {rule.parameter}
                </h4>

                <p className="text-xs text-stone-600 leading-relaxed">
                  {rule.description}
                </p>

                {rule.minValue !== undefined && (
                  <div className="flex items-center gap-3 pt-1 text-[11px] font-mono text-stone-700">
                    <span>Statutory Min: <strong className="text-stone-900">{rule.minValue} {rule.unit}</strong></span>
                    {rule.maxValue !== undefined && (
                      <span>Max Limit: <strong className="text-stone-900">{rule.maxValue} {rule.unit}</strong></span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
