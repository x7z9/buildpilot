/**
 * Project Context Engine & Permission Scoping
 * Extracts minimal, task-relevant project data without leaking sensitive credentials
 * or transmitting unnecessary whole-database dumps.
 */

import { ProjectData, DesignVariant, RoomSpace, ValidationFinding } from '../types';
import { AITaskType } from './types';

export interface ScopedProjectContext {
  taskType: AITaskType;
  projectSummary: {
    name: string;
    authorityName: string;
    bylawVersion: string;
    siteWidthM: number;
    siteDepthM: number;
    plotAreaM2: number;
    roadWidthM: number;
    roadFacing: string;
    numFloors: number;
    occupancy: string;
    structuralSystem: string;
    seismicZone: string;
    climateZone: string;
  };
  siteConstraints?: {
    setbacks: { front: number; rear: number; left: number; right: number };
    maxGroundCoveragePercent: number;
    permissibleFAR: number;
    maxHeightM: number;
  };
  currentPlan?: {
    variantId: string;
    strategy: string;
    title: string;
    groundCoveragePercent: number;
    totalBuiltUpAreaM2: number;
    totalCarpetAreaM2: number;
    efficiencyPercent: number;
    activeFloorIndex: number;
    activeFloorName: string;
    roomsOnFloor: Array<{
      id: string;
      name: string;
      category: string;
      widthM: number;
      lengthM: number;
      areaM2: number;
      heightM: number;
      x: number;
      y: number;
      openingsCount: number;
    }>;
  };
  selectedElement?: {
    type: 'ROOM' | 'WALL' | 'STAIR' | 'VIOLATION';
    id: string;
    name?: string;
    category?: string;
    dimensions?: string;
    details?: any;
  };
  activeViolations?: Array<{
    severity: string;
    parameter: string;
    actualValue: string | number;
    requiredCondition: string;
    reason: string;
  }>;
}

export class ContextEngine {
  /**
   * Generates a filtered, task-specific context object
   */
  public generateScopedContext(
    project: ProjectData,
    taskType: AITaskType,
    options?: {
      activeFloorIndex?: number;
      selectedRoomId?: string;
      selectedWallId?: string;
      selectedFindingId?: string;
    }
  ): ScopedProjectContext {
    const activeFloorIdx = options?.activeFloorIndex ?? project.activeFloorIndex ?? 0;
    const variant = project.customizedVariant || project.variants[0];
    const floor = variant?.floors[activeFloorIdx];

    const plotArea = (project.site.width * project.site.depth);

    const context: ScopedProjectContext = {
      taskType,
      projectSummary: {
        name: project.name,
        authorityName: project.location.authorityName,
        bylawVersion: project.location.bylawVersion,
        siteWidthM: project.site.width,
        siteDepthM: project.site.depth,
        plotAreaM2: parseFloat(plotArea.toFixed(2)),
        roadWidthM: project.site.roadWidth,
        roadFacing: project.site.roadSide,
        numFloors: project.numFloors,
        occupancy: project.occupancy,
        structuralSystem: project.structuralSystem,
        seismicZone: project.seismicZone,
        climateZone: project.climateZone,
      }
    };

    // Permission filter based on task type
    switch (taskType) {
      case 'SITE_ANALYSIS':
      case 'ROOM_REQUIREMENT_ANALYSIS':
        context.siteConstraints = {
          setbacks: project.site.setbacks,
          maxGroundCoveragePercent: project.location.maxGroundCoveragePercent,
          permissibleFAR: project.location.permissibleFAR,
          maxHeightM: project.location.maxHeight
        };
        break;

      case 'CAD_ASSIST':
      case 'DESIGN_CHANGE_ASSIST':
      case 'PLAN_CRITIQUE':
      case 'VASTU_ANALYSIS':
      case 'LAYOUT_RECOMMENDATION':
        context.siteConstraints = {
          setbacks: project.site.setbacks,
          maxGroundCoveragePercent: project.location.maxGroundCoveragePercent,
          permissibleFAR: project.location.permissibleFAR,
          maxHeightM: project.location.maxHeight
        };

        if (variant && floor) {
          context.currentPlan = {
            variantId: variant.id,
            strategy: variant.strategy,
            title: variant.title,
            groundCoveragePercent: variant.groundCoveragePercent,
            totalBuiltUpAreaM2: variant.totalBuiltUpArea,
            totalCarpetAreaM2: variant.totalCarpetArea,
            efficiencyPercent: variant.efficiencyPercent,
            activeFloorIndex: activeFloorIdx,
            activeFloorName: floor.floorName,
            roomsOnFloor: floor.rooms.map(r => ({
              id: r.id,
              name: r.name,
              category: r.category,
              widthM: r.width,
              lengthM: r.length,
              areaM2: parseFloat(r.area.toFixed(2)),
              heightM: r.height,
              x: r.x,
              y: r.y,
              openingsCount: r.openings.length
            }))
          };
        }
        break;

      case 'ERROR_EXPLANATION':
      case 'COMPLIANCE_EXPLANATION':
        context.activeViolations = project.validationFindings.slice(0, 8).map(f => ({
          severity: f.severity,
          parameter: f.parameter,
          actualValue: f.actualValue,
          requiredCondition: f.requiredCondition,
          reason: f.reason
        }));
        break;

      default:
        // GENERAL_ASSISTANT
        if (variant) {
          context.currentPlan = {
            variantId: variant.id,
            strategy: variant.strategy,
            title: variant.title,
            groundCoveragePercent: variant.groundCoveragePercent,
            totalBuiltUpAreaM2: variant.totalBuiltUpArea,
            totalCarpetAreaM2: variant.totalCarpetArea,
            efficiencyPercent: variant.efficiencyPercent,
            activeFloorIndex: activeFloorIdx,
            activeFloorName: floor?.floorName || 'Ground Floor',
            roomsOnFloor: (floor?.rooms || []).map(r => ({
              id: r.id,
              name: r.name,
              category: r.category,
              widthM: r.width,
              lengthM: r.length,
              areaM2: parseFloat(r.area.toFixed(2)),
              heightM: r.height,
              x: r.x,
              y: r.y,
              openingsCount: r.openings.length
            }))
          };
        }
        break;
    }

    // Selected element contextualization
    if (options?.selectedRoomId && floor) {
      const selectedRoom = floor.rooms.find(r => r.id === options.selectedRoomId);
      if (selectedRoom) {
        context.selectedElement = {
          type: 'ROOM',
          id: selectedRoom.id,
          name: selectedRoom.name,
          category: selectedRoom.category,
          dimensions: `${selectedRoom.width.toFixed(2)}m x ${selectedRoom.length.toFixed(2)}m (${selectedRoom.area.toFixed(2)} m²)`,
          details: {
            x: selectedRoom.x,
            y: selectedRoom.y,
            height: selectedRoom.height,
            openings: selectedRoom.openings.map(o => `${o.tag} (${o.type})`)
          }
        };
      }
    } else if (options?.selectedFindingId) {
      const finding = project.validationFindings.find(f => f.id === options.selectedFindingId);
      if (finding) {
        context.selectedElement = {
          type: 'VIOLATION',
          id: finding.id,
          name: finding.parameter,
          details: {
            severity: finding.severity,
            clause: finding.ruleReference?.clause,
            reason: finding.reason
          }
        };
      }
    }

    return context;
  }

  /**
   * Compact string representation for prompt injection
   */
  public formatContextForPrompt(ctx: ScopedProjectContext): string {
    return JSON.stringify(ctx, null, 2);
  }
}

export const contextEngine = new ContextEngine();
