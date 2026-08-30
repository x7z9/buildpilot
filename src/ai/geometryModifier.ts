/**
 * Geometry Engine & Mutation Manager
 * Strict architectural rule: AI decides WHAT should change; Geometry Engine computes
 * HOW coordinates, boundaries, and walls change deterministically.
 */

import { DesignVariant, FloorPlan, ProjectData, RoomSpace, WallSegment } from '../types';
import { AIStructuredAction } from './types';
import { runNBCValidation } from '../engine/validationEngine';

export interface MutationResult {
  success: boolean;
  message: string;
  updatedVariant: DesignVariant;
  newRevisionId?: string;
  violationsIntroduced: number;
  violationsResolved: number;
}

export class GeometryModifier {
  /**
   * Applies an AIStructuredAction safely onto a DesignVariant
   */
  public applyAction(
    action: AIStructuredAction,
    variant: DesignVariant,
    project: ProjectData
  ): MutationResult {
    // Clone variant deeply
    const clonedVariant: DesignVariant = JSON.parse(JSON.stringify(variant));
    const floorIndex = action.targetFloorIndex ?? 0;
    const floor = clonedVariant.floors[floorIndex];

    if (!floor) {
      return {
        success: false,
        message: `Floor index ${floorIndex} not found in project plan.`,
        updatedVariant: variant,
        violationsIntroduced: 0,
        violationsResolved: 0
      };
    }

    const priorFindings = runNBCValidation(variant, project);
    const priorCriticalCount = priorFindings.filter(f => f.severity === 'CRITICAL' || f.severity === 'ERROR').length;

    let modified = false;

    switch (action.actionType) {
      case 'MOVE_ROOM': {
        const room = floor.rooms.find(r => r.id === action.targetRoomId);
        if (room && action.parameters) {
          const dx = action.parameters.dx ?? 0;
          const dy = action.parameters.dy ?? 0;
          const newX = action.parameters.newX ?? (room.x + dx);
          const newY = action.parameters.newY ?? (room.y + dy);

          // Boundary clamp within buildable area
          const minX = project.site.setbacks.left;
          const maxX = project.site.width - project.site.setbacks.right - room.width;
          const minY = project.site.setbacks.front;
          const maxY = project.site.depth - project.site.setbacks.rear - room.length;

          room.x = Math.max(minX, Math.min(maxX, parseFloat(newX.toFixed(2))));
          room.y = Math.max(minY, Math.min(maxY, parseFloat(newY.toFixed(2))));
          room.userOverridden = true;
          modified = true;
        }
        break;
      }

      case 'RESIZE_ROOM': {
        const room = floor.rooms.find(r => r.id === action.targetRoomId);
        if (room && action.parameters) {
          if (action.parameters.newWidth && action.parameters.newWidth > 1.2) {
            room.width = parseFloat(action.parameters.newWidth.toFixed(2));
          }
          if (action.parameters.newLength && action.parameters.newLength > 1.2) {
            room.length = parseFloat(action.parameters.newLength.toFixed(2));
          }
          room.area = parseFloat((room.width * room.length).toFixed(2));
          room.userOverridden = true;
          modified = true;
        }
        break;
      }

      case 'SWAP_ROOMS': {
        const room1 = floor.rooms.find(r => r.id === action.targetRoomId);
        const room2Id = action.parameters?.newValue;
        const room2 = floor.rooms.find(r => r.id === room2Id);
        if (room1 && room2) {
          const tempX = room1.x;
          const tempY = room1.y;
          const tempW = room1.width;
          const tempL = room1.length;

          room1.x = room2.x;
          room1.y = room2.y;
          room1.width = room2.width;
          room1.length = room2.length;
          room1.area = parseFloat((room1.width * room1.length).toFixed(2));

          room2.x = tempX;
          room2.y = tempY;
          room2.width = tempW;
          room2.length = tempL;
          room2.area = parseFloat((room2.width * room2.length).toFixed(2));

          room1.userOverridden = true;
          room2.userOverridden = true;
          modified = true;
        }
        break;
      }

      case 'OPTIMIZE_CIRCULATION': {
        // Adjust room alignments to align corridor paths
        floor.rooms.forEach(r => {
          r.x = parseFloat(r.x.toFixed(1));
          r.y = parseFloat(r.y.toFixed(1));
        });
        modified = true;
        break;
      }

      default:
        break;
    }

    if (!modified) {
      return {
        success: false,
        message: 'Could not apply geometry modification: target room or parameters missing.',
        updatedVariant: variant,
        violationsIntroduced: 0,
        violationsResolved: 0
      };
    }

    // Reconstruct wall segments from updated room coordinates
    this.recalculateWallsForFloor(floor);

    // Recalculate floor and variant totals
    let totalCarpet = 0;
    clonedVariant.floors.forEach(fl => {
      const flCarpet = fl.rooms.reduce((sum, r) => sum + r.area, 0);
      fl.carpetArea = parseFloat(flCarpet.toFixed(2));
      fl.builtUpArea = parseFloat((flCarpet * 1.18).toFixed(2)); // ~18% walls/circulation
      totalCarpet += fl.carpetArea;
    });

    clonedVariant.totalCarpetArea = parseFloat(totalCarpet.toFixed(2));
    clonedVariant.totalBuiltUpArea = parseFloat((totalCarpet * 1.18).toFixed(2));
    clonedVariant.efficiencyPercent = Math.round((clonedVariant.totalCarpetArea / clonedVariant.totalBuiltUpArea) * 100);

    const postFindings = runNBCValidation(clonedVariant, project);
    const postCriticalCount = postFindings.filter(f => f.severity === 'CRITICAL' || f.severity === 'ERROR').length;

    const revId = `rev-${Date.now().toString().slice(-4)}`;

    return {
      success: true,
      message: `Action '${action.title}' successfully executed on ${floor.floorName}.`,
      updatedVariant: clonedVariant,
      newRevisionId: revId,
      violationsIntroduced: Math.max(0, postCriticalCount - priorCriticalCount),
      violationsResolved: Math.max(0, priorCriticalCount - postCriticalCount)
    };
  }

  /**
   * Rebuilds wall segments from updated room bounding boxes
   */
  private recalculateWallsForFloor(floor: FloorPlan) {
    const walls: WallSegment[] = [];
    let wallIdCounter = 1;

    floor.rooms.forEach(room => {
      const ext = 0.20; // 200mm wall thickness
      // Top wall
      walls.push({
        id: `w_t_${room.id}_${wallIdCounter++}`,
        x1: room.x,
        y1: room.y,
        x2: room.x + room.width,
        y2: room.y,
        thickness: ext,
        isExternal: false,
        floor: floor.floorIndex
      });
      // Bottom wall
      walls.push({
        id: `w_b_${room.id}_${wallIdCounter++}`,
        x1: room.x,
        y1: room.y + room.length,
        x2: room.x + room.width,
        y2: room.y + room.length,
        thickness: ext,
        isExternal: false,
        floor: floor.floorIndex
      });
      // Left wall
      walls.push({
        id: `w_l_${room.id}_${wallIdCounter++}`,
        x1: room.x,
        y1: room.y,
        x2: room.x,
        y2: room.y + room.length,
        thickness: ext,
        isExternal: false,
        floor: floor.floorIndex
      });
      // Right wall
      walls.push({
        id: `w_r_${room.id}_${wallIdCounter++}`,
        x1: room.x + room.width,
        y1: room.y,
        x2: room.x + room.width,
        y2: room.y + room.length,
        thickness: ext,
        isExternal: false,
        floor: floor.floorIndex
      });
    });

    floor.walls = walls;
  }
}

export const geometryModifier = new GeometryModifier();
