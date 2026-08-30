import React from 'react';
import { 
  MapPin, 
  Building, 
  ListChecks, 
  Sparkles, 
  PenTool, 
  ShieldCheck, 
  FileSpreadsheet, 
  Layers3,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

export type WorkflowStep = 
  | 'site'
  | 'building'
  | 'requirements'
  | 'concepts'
  | 'editor'
  | 'elevations'
  | 'validation'
  | 'documentation';

interface StepWizardProps {
  currentStep: WorkflowStep;
  onSelectStep: (step: WorkflowStep) => void;
  completionPercent: number;
  onPrevStep?: () => void;
  onNextStep?: () => void;
}

export interface StepItem {
  id: WorkflowStep;
  number: number;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const STEPS: StepItem[] = [
  { 
    id: 'site', 
    number: 1,
    label: 'Site & Plot', 
    shortLabel: '1. Site', 
    description: 'Setbacks & Road',
    icon: MapPin 
  },
  { 
    id: 'building', 
    number: 2,
    label: 'Building & Structure', 
    shortLabel: '2. Building', 
    description: 'Floors & Structure',
    icon: Building 
  },
  { 
    id: 'requirements', 
    number: 3,
    label: 'Room Schedule', 
    shortLabel: '3. Rooms', 
    description: 'NBC Minimum Areas',
    icon: ListChecks 
  },
  { 
    id: 'concepts', 
    number: 4,
    label: '7 Concept Plans', 
    shortLabel: '4. Concepts', 
    description: 'Generated Layouts',
    icon: Sparkles 
  },
  { 
    id: 'editor', 
    number: 5,
    label: '2D CAD Editor', 
    shortLabel: '5. 2D CAD', 
    description: 'Interactive Plan',
    icon: PenTool 
  },
  { 
    id: 'elevations', 
    number: 6,
    label: 'Elevations & Sections', 
    shortLabel: '6. Elevations', 
    description: '4 Facades & Cuts',
    icon: Layers3 
  },
  { 
    id: 'validation', 
    number: 7,
    label: 'NBC Compliance', 
    shortLabel: '7. Validation', 
    description: 'Statutory Auto-Fix',
    icon: ShieldCheck 
  },
  { 
    id: 'documentation', 
    number: 8,
    label: 'PDF Blueprints', 
    shortLabel: '8. Blueprints', 
    description: '8-Sheet Municipal Set',
    icon: FileSpreadsheet 
  },
];

export const StepWizard: React.FC<StepWizardProps> = ({
  currentStep,
  onSelectStep,
  completionPercent,
  onPrevStep,
  onNextStep
}) => {
  const currentIdx = STEPS.findIndex(s => s.id === currentStep);
  const activeStepItem = STEPS[currentIdx] || STEPS[0];
  const canGoPrev = currentIdx > 0;
  const canGoNext = currentIdx < STEPS.length - 1;

  const handlePrev = () => {
    if (onPrevStep) {
      onPrevStep();
    } else if (canGoPrev) {
      onSelectStep(STEPS[currentIdx - 1].id);
    }
  };

  const handleNext = () => {
    if (onNextStep) {
      onNextStep();
    } else if (canGoNext) {
      onSelectStep(STEPS[currentIdx + 1].id);
    }
  };

  return (
    <div className="sticky top-16 z-30 bg-white border-b-2 border-stone-300/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-2 sm:py-2.5">
        
        {/* Top Mini Header: Workflow Progress & Quick Nav Controls */}
        <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-stone-200/60 text-xs">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 font-mono font-bold text-[11px] shadow-2xs">
              STEP {activeStepItem.number} OF 8
            </span>
            <span className="font-bold text-stone-900 sm:text-sm">
              {activeStepItem.label}
            </span>
            <span className="hidden sm:inline text-stone-400 font-medium">
              — {activeStepItem.description}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold text-stone-500 hidden md:inline">
              Workflow: {completionPercent}% Complete
            </span>

            {/* Quick Step Previous / Next Buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrev}
                disabled={!canGoPrev}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 disabled:opacity-30 disabled:pointer-events-none rounded-lg border border-stone-200 transition-colors"
                title="Go to previous step"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Back</span>
              </button>
              <button
                onClick={handleNext}
                disabled={!canGoNext}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 disabled:opacity-30 disabled:pointer-events-none rounded-lg transition-colors shadow-2xs"
                title="Proceed to next step"
              >
                <span className="hidden sm:inline">Next Step</span>
                <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </div>
          </div>
        </div>

        {/* 8-Step Pipeline Grid / Strip */}
        <div className="flex items-center justify-between gap-1 sm:gap-1.5 overflow-x-auto pb-1 pt-0.5 no-scrollbar scroll-smooth">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentIdx > idx;

            return (
              <button
                key={step.id}
                onClick={() => onSelectStep(step.id)}
                className={`group relative flex-1 min-w-[105px] sm:min-w-[125px] p-1.5 sm:p-2 rounded-xl text-left transition-all border shrink-0 flex flex-col justify-between ${
                  isActive
                    ? 'bg-stone-900 border-stone-950 text-white shadow-md ring-2 ring-amber-500/50 -translate-y-0.5'
                    : isCompleted
                    ? 'bg-emerald-50/70 hover:bg-emerald-100/80 border-emerald-300 text-stone-900 shadow-2xs'
                    : 'bg-stone-50 hover:bg-stone-100/90 border-stone-200/90 text-stone-700 shadow-2xs'
                }`}
              >
                {/* Step Number + Icon + Status Icon Header */}
                <div className="flex items-center justify-between gap-1 mb-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold ${
                      isActive
                        ? 'bg-amber-400 text-stone-950 shadow-xs'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-stone-200 text-stone-700 group-hover:bg-stone-300'
                    }`}>
                      {isCompleted ? '✓' : step.number}
                    </span>
                    <Icon className={`w-3.5 h-3.5 ${
                      isActive 
                        ? 'text-amber-400' 
                        : isCompleted 
                        ? 'text-emerald-700' 
                        : 'text-stone-500 group-hover:text-stone-800'
                    }`} />
                  </div>

                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  )}
                </div>

                {/* Step Title & Subtitle */}
                <div>
                  <p className={`font-bold text-[11px] sm:text-xs leading-tight truncate ${
                    isActive
                      ? 'text-white font-extrabold'
                      : isCompleted
                      ? 'text-stone-900'
                      : 'text-stone-800 group-hover:text-stone-950'
                  }`}>
                    {step.label.replace(/^\d+\.\s*/, '')}
                  </p>
                  <p className={`text-[9px] sm:text-[10px] truncate leading-tight mt-0.5 ${
                    isActive
                      ? 'text-stone-300'
                      : isCompleted
                      ? 'text-emerald-800'
                      : 'text-stone-500'
                  }`}>
                    {step.description}
                  </p>
                </div>

                {/* Bottom Active Stripe Indicator */}
                {isActive && (
                  <div className="absolute -bottom-1 left-2 right-2 h-1 bg-amber-400 rounded-full shadow-xs" />
                )}
              </button>
            );
          })}
        </div>

        {/* Continuous Linear Progress Bar */}
        <div className="w-full bg-stone-200/80 h-1.5 rounded-full overflow-hidden mt-1.5">
          <div 
            className="bg-amber-500 h-full transition-all duration-300 ease-out shadow-xs" 
            style={{ width: `${Math.max(5, completionPercent)}%` }}
          />
        </div>
      </div>
    </div>
  );
};
