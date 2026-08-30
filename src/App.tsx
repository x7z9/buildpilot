import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { StepWizard, WorkflowStep, STEPS } from './components/StepWizard';
import { SiteConfigForm } from './components/SiteConfigForm';
import { BuildingConfigForm } from './components/BuildingConfigForm';
import { RequirementsForm } from './components/RequirementsForm';
import { SevenConceptsView } from './components/SevenConceptsView';
import { CadEditor } from './components/CadEditor';
import { ElevationsAndSectionsView } from './components/ElevationsAndSectionsView';
import { ValidationDashboard } from './components/ValidationDashboard';
import { DocumentationView } from './components/DocumentationView';
import { CadExportModal } from './components/CadExportModal';
import { CodeRegistryBrowser } from './components/CodeRegistryBrowser';
import { ProjectManagerModal } from './components/ProjectManagerModal';
import { IssuesInspectorModal } from './components/IssuesInspectorModal';
import { AiHubModal } from './components/ai/AiHubModal';
import { AiCopilotDrawer } from './components/ai/AiCopilotDrawer';
import { AiFloatingPill } from './components/ai/AiFloatingPill';
import { DesignVariant, ProjectData, RoomRequirement } from './types';
import { generateSevenDesignVariants } from './engine/sevenConceptsGenerator';
import { runNBCValidation } from './engine/validationEngine';

const INITIAL_ROOMS: RoomRequirement[] = [
  { id: 'r1', name: 'Living Hall', category: 'LIVING', floor: 0, targetArea: 18.0, minWidth: 3.6, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true },
  { id: 'r2', name: 'Dining Space', category: 'DINING', floor: 0, targetArea: 11.0, minWidth: 3.0, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true },
  { id: 'r3', name: 'Modular Kitchen', category: 'KITCHEN', floor: 0, targetArea: 8.0, minWidth: 2.4, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true },
  { id: 'r4', name: 'Master Suite (GF)', category: 'MASTER_BEDROOM', floor: 0, targetArea: 14.5, minWidth: 3.5, minHeight: 2.75, count: 1, hasAttachedToilet: true, requiresVentilation: true },
  { id: 'r5', name: 'Pooja Sanctum', category: 'POOJA', floor: 0, targetArea: 2.5, minWidth: 1.5, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true },
  { id: 'r6', name: 'Staircase & Foyer', category: 'STAIRCASE', floor: 0, targetArea: 7.5, minWidth: 2.1, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true },
  { id: 'r7', name: 'Car Porch & Sitout', category: 'VERANDAH_SITOUT', floor: 0, targetArea: 14.0, minWidth: 3.0, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: false },
  { id: 'r8', name: 'Master Suite 2 (FF)', category: 'MASTER_BEDROOM', floor: 1, targetArea: 15.0, minWidth: 3.5, minHeight: 2.75, count: 1, hasAttachedToilet: true, requiresVentilation: true },
  { id: 'r9', name: 'Children Bedroom (FF)', category: 'BEDROOM', floor: 1, targetArea: 12.0, minWidth: 3.2, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true },
  { id: 'r10', name: 'Family Lounge (FF)', category: 'LIVING', floor: 1, targetArea: 12.0, minWidth: 3.0, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true },
  { id: 'r11', name: 'Balcony (FF)', category: 'BALCONY', floor: 1, targetArea: 6.0, minWidth: 1.5, minHeight: 2.75, count: 1, hasAttachedToilet: false, requiresVentilation: true }
];

const INITIAL_PROJECT: ProjectData = {
  id: 'proj-blr-30x40',
  name: 'Bengaluru 30x40 G+1 Duplex Villa',
  clientName: 'Residential Project',
  customFilePrefix: 'blr_30x40_duplex',
  revision: '1.0',
  date: new Date().toISOString().split('T')[0],
  site: {
    width: 9.14,
    depth: 12.19,
    roadWidth: 9.0,
    roadSide: 'NORTH',
    northAngleDegrees: 0,
    setbacks: {
      front: 1.5,
      rear: 1.0,
      left: 1.0,
      right: 1.0
    },
    soilType: 'MEDIUM_STIFF_CLAY',
    sbc: 180,
    groundwaterDepth: 4.5,
    hasSoilReport: true
  },
  location: {
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    authorityName: 'BBMP (Bruhat Bengaluru Mahanagara Palike)',
    bylawVersion: 'BBMP Building Bye-laws 2020',
    permissibleFAR: 1.75,
    maxGroundCoveragePercent: 65,
    maxHeight: 11.5,
    isUrban: true
  },
  occupancy: 'RESIDENTIAL_A1',
  structuralSystem: 'RCC_FRAMED',
  wallMaterial: 'AAC_BLOCKS',
  seismicZone: 'ZONE_II',
  climateZone: 'TEMPERATE',
  numFloors: 2,
  floorToFloorHeight: 3.15,
  selectedVariantId: 'v1',
  roomRequirements: INITIAL_ROOMS,
  variants: [],
  validationFindings: [],
  revisions: [
    {
      id: 'rev-1.0',
      version: '1.0',
      timestamp: new Date().toISOString(),
      author: 'Architect / System',
      description: 'Initial project setup conforming to BBMP Bye-laws and NBC 2016 Part 3.'
    }
  ]
};

export default function App() {
  const [project, setProject] = useState<ProjectData>(() => {
    // Initialise with generated 7 concepts & validation
    const baseProj = { ...INITIAL_PROJECT };
    const variants = generateSevenDesignVariants(baseProj);
    baseProj.variants = variants;
    baseProj.selectedVariantId = variants[0]?.id || 'v1';
    baseProj.customizedVariant = variants[0];
    baseProj.validationFindings = runNBCValidation(variants[0], baseProj);
    return baseProj;
  });

  const [activeStep, setActiveStep] = useState<WorkflowStep>('site');
  const [activeFloorIndex, setActiveFloorIndex] = useState(0);
  const [unit, setUnit] = useState<'m' | 'mm' | 'ft'>('m');

  // Modals state
  const [isProjectsModalOpen, setIsProjectsModalOpen] = useState(false);
  const [isCodesModalOpen, setIsCodesModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isAiHubOpen, setIsAiHubOpen] = useState(false);
  const [isAiCopilotOpen, setIsAiCopilotOpen] = useState(false);
  const [isIssuesModalOpen, setIsIssuesModalOpen] = useState(false);
  const [highlightRoomId, setHighlightRoomId] = useState<string | null>(null);
  const [activeFindingId, setActiveFindingId] = useState<string | null>(null);

  // Jump to specific element in CAD Editor with highlight
  const handleLocateInCad = (floorIndex: number, roomId: string, findingId: string) => {
    setActiveStep('editor');
    setActiveFloorIndex(floorIndex);
    setHighlightRoomId(roomId);
    setActiveFindingId(findingId);
  };

  // Undo / Redo History Stack for CAD variants
  const [history, setHistory] = useState<DesignVariant[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Re-generate variants when site geometry or requirements change significantly
  const regenerateConcepts = useCallback(() => {
    const newVariants = generateSevenDesignVariants(project);
    const selected = newVariants[0];
    const findings = runNBCValidation(selected, project);
    setProject(prev => ({
      ...prev,
      variants: newVariants,
      selectedVariantId: selected.id,
      customizedVariant: selected,
      validationFindings: findings
    }));
  }, [project]);

  // Handle selecting one of the 7 variants to customize
  const handleSelectVariant = (variant: DesignVariant) => {
    const findings = runNBCValidation(variant, project);
    setProject(prev => ({
      ...prev,
      selectedVariantId: variant.id,
      customizedVariant: variant,
      validationFindings: findings
    }));
    // Push to history
    setHistory([variant]);
    setHistoryIndex(0);
    setActiveStep('editor');
  };

  // Handle updating customized variant in 2D editor
  const handleUpdateVariant = (updatedVariant: DesignVariant) => {
    const findings = runNBCValidation(updatedVariant, project);
    setProject(prev => ({
      ...prev,
      customizedVariant: updatedVariant,
      validationFindings: findings
    }));

    // Update undo history
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(updatedVariant);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      const prevVariant = history[prevIdx];
      const findings = runNBCValidation(prevVariant, project);
      setProject(prev => ({
        ...prev,
        customizedVariant: prevVariant,
        validationFindings: findings
      }));
      setHistoryIndex(prevIdx);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      const nextVariant = history[nextIdx];
      const findings = runNBCValidation(nextVariant, project);
      setProject(prev => ({
        ...prev,
        customizedVariant: nextVariant,
        validationFindings: findings
      }));
      setHistoryIndex(nextIdx);
    }
  };

  // Step Completion % calculation
  const completionPercent = useMemo(() => {
    const stepIndex = STEPS.findIndex(s => s.id === activeStep);
    return Math.round(((stepIndex + 1) / STEPS.length) * 100);
  }, [activeStep]);

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-stone-900 flex flex-col font-sans selection:bg-amber-600/20 selection:text-stone-900">
      {/* Top Application Header */}
      <Header
        project={project}
        activeStep={activeStep}
        setActiveStep={(s) => setActiveStep(s as WorkflowStep)}
        onOpenProjects={() => setIsProjectsModalOpen(true)}
        onOpenCodes={() => setIsCodesModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onOpenAiHub={() => setIsAiHubOpen(true)}
        onOpenAiCopilot={() => setIsAiCopilotOpen(true)}
        onOpenIssuesModal={() => setIsIssuesModalOpen(true)}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        unit={unit}
        setUnit={setUnit}
      />

      {/* Step Wizard Bar */}
      <StepWizard
        currentStep={activeStep}
        onSelectStep={(s) => setActiveStep(s)}
        completionPercent={completionPercent}
      />

      {/* Main Active Step Canvas / Container */}
      <main className="flex-1">
        {activeStep === 'site' && (
          <SiteConfigForm
            project={project}
            onUpdateProject={setProject}
            onNext={() => {
              regenerateConcepts();
              setActiveStep('building');
            }}
            unit={unit}
          />
        )}

        {activeStep === 'building' && (
          <BuildingConfigForm
            project={project}
            onUpdateProject={setProject}
            onNext={() => {
              regenerateConcepts();
              setActiveStep('requirements');
            }}
            onBack={() => setActiveStep('site')}
          />
        )}

        {activeStep === 'requirements' && (
          <RequirementsForm
            project={project}
            onUpdateProject={setProject}
            onNext={() => {
              regenerateConcepts();
              setActiveStep('concepts');
            }}
            onBack={() => setActiveStep('building')}
          />
        )}

        {activeStep === 'concepts' && (
          <SevenConceptsView
            project={project}
            onSelectVariant={handleSelectVariant}
            onBack={() => setActiveStep('requirements')}
          />
        )}

        {activeStep === 'editor' && (
          <CadEditor
            project={project}
            activeFloorIndex={activeFloorIndex}
            setActiveFloorIndex={setActiveFloorIndex}
            onUpdateVariant={handleUpdateVariant}
            onUpdateProject={setProject}
            onNext={() => setActiveStep('elevations')}
            unit={unit}
            highlightRoomId={highlightRoomId}
            activeFindingId={activeFindingId}
            onOpenIssuesModal={() => setIsIssuesModalOpen(true)}
          />
        )}

        {activeStep === 'elevations' && (
          <ElevationsAndSectionsView
            project={project}
            onNext={() => setActiveStep('validation')}
            onBack={() => setActiveStep('editor')}
          />
        )}

        {activeStep === 'validation' && (
          <ValidationDashboard
            project={project}
            onUpdateProject={setProject}
            onNavigateToEditor={() => setActiveStep('editor')}
            onLocateInCad={handleLocateInCad}
            onOpenAiForFinding={(finding) => {
              setIsAiCopilotOpen(true);
            }}
            onNext={() => setActiveStep('documentation')}
            onBack={() => setActiveStep('elevations')}
          />
        )}

        {activeStep === 'documentation' && (
          <DocumentationView
            project={project}
            onBack={() => setActiveStep('validation')}
            onOpenExportModal={() => setIsExportModalOpen(true)}
          />
        )}
      </main>

      {/* Dialog Modals */}
      <IssuesInspectorModal
        isOpen={isIssuesModalOpen}
        onClose={() => setIsIssuesModalOpen(false)}
        project={project}
        onUpdateProject={setProject}
        onLocateInCad={handleLocateInCad}
        onOpenAiForFinding={(finding) => {
          setIsAiCopilotOpen(true);
        }}
        onOpenValidationPage={() => setActiveStep('validation')}
      />

      <ProjectManagerModal
        isOpen={isProjectsModalOpen}
        onClose={() => setIsProjectsModalOpen(false)}
        currentProject={project}
        onLoadProject={(loaded) => {
          setProject(loaded);
          setActiveStep('concepts');
        }}
      />

      <CodeRegistryBrowser
        isOpen={isCodesModalOpen}
        onClose={() => setIsCodesModalOpen(false)}
      />

      <CadExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        project={project}
      />

      {/* AI Hub Modal */}
      <AiHubModal
        isOpen={isAiHubOpen}
        onClose={() => setIsAiHubOpen(false)}
      />

      {/* AI Copilot Drawer */}
      <AiCopilotDrawer
        isOpen={isAiCopilotOpen}
        onClose={() => setIsAiCopilotOpen(false)}
        project={project}
        onUpdateProject={setProject}
        activeStep={activeStep}
        activeFloorIndex={activeFloorIndex}
        onOpenAiHub={() => setIsAiHubOpen(true)}
        onLocateInCad={handleLocateInCad}
      />

      {/* AI Floating Pill */}
      <AiFloatingPill
        isOpen={isAiCopilotOpen}
        onClick={() => setIsAiCopilotOpen(true)}
        onOpenHub={() => setIsAiHubOpen(true)}
      />
    </div>
  );
}
