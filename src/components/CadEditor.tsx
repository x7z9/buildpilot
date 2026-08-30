import React, { useState, useRef, useEffect } from 'react';
import { 
  PenTool, 
  MousePointer, 
  Plus, 
  Trash2, 
  Maximize, 
  ZoomIn, 
  ZoomOut, 
  Grid, 
  Eye, 
  EyeOff, 
  Layers, 
  Move, 
  Sliders, 
  ShieldCheck, 
  AlertTriangle,
  RotateCcw, 
  ArrowRight,
  Sparkles,
  DoorOpen,
  Maximize2,
  Box,
  Compass,
  CornerDownRight,
  Info,
  Check,
  Zap
} from 'lucide-react';
import { 
  DesignVariant, 
  FloorPlan, 
  Opening, 
  ProjectData, 
  RoomCategory, 
  RoomSpace,
  ValidationFinding
} from '../types';
import { getCodeRuleByParameter } from '../rules/indianCodesRegistry';
import { issueResolutionEngine } from '../engine/issueResolutionEngine';

interface CadEditorProps {
  project: ProjectData;
  activeFloorIndex: number;
  setActiveFloorIndex: (idx: number) => void;
  onUpdateVariant: (variant: DesignVariant) => void;
  onUpdateProject?: (updated: ProjectData) => void;
  onNext: () => void;
  unit: 'm' | 'mm' | 'ft';
  highlightRoomId?: string | null;
  activeFindingId?: string | null;
  onOpenIssuesModal?: () => void;
}

type ToolMode = 'SELECT' | 'PAN' | 'ADD_ROOM' | 'ADD_DOOR' | 'ADD_WINDOW' | 'ADD_COLUMN' | 'MEASURE';

export const CadEditor: React.FC<CadEditorProps> = ({
  project,
  activeFloorIndex,
  setActiveFloorIndex,
  onUpdateVariant,
  onUpdateProject,
  onNext,
  unit,
  highlightRoomId,
  activeFindingId,
  onOpenIssuesModal
}) => {
  const currentVariant = project.customizedVariant || project.variants[0];
  const currentFloor = currentVariant?.floors[activeFloorIndex] || currentVariant?.floors[0];

  const [activeTool, setActiveTool] = useState<ToolMode>('SELECT');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(highlightRoomId || null);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showFurniture, setShowFurniture] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showStructuralGrid, setShowStructuralGrid] = useState(true);
  const [showSetbacks, setShowSetbacks] = useState(true);

  // Canvas Viewport Pan & Zoom
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 40, y: 40 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });

  // Dragging Room
  const [draggingRoomId, setDraggingRoomId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const svgRef = useRef<SVGSVGElement | null>(null);

  const plot = project.site;
  const plotW = plot.width;
  const plotD = plot.depth;

  // Scale factor: 1 meter = 24 pixels on default zoom
  const baseScale = 24;
  const scale = baseScale * zoom;

  // Map findings by elementId
  const floorFindings = (project.validationFindings || []).filter(f => {
    if (!f.elementId) return false;
    return currentFloor?.rooms.some(r => r.id === f.elementId);
  });

  const selectedRoom = currentFloor?.rooms.find(r => r.id === selectedRoomId);
  const selectedRoomFindings = (project.validationFindings || []).filter(
    f => f.elementId === selectedRoomId
  );

  // When highlightRoomId changes from parent, auto-select and center on it
  useEffect(() => {
    if (highlightRoomId) {
      setSelectedRoomId(highlightRoomId);
      const targetRoom = currentFloor?.rooms.find(r => r.id === highlightRoomId);
      if (targetRoom) {
        // Center room on canvas
        const targetX = 200 - (targetRoom.x + targetRoom.width / 2) * scale;
        const targetY = 180 - (targetRoom.y + targetRoom.length / 2) * scale;
        setPan({ x: targetX, y: targetY });
      }
    }
  }, [highlightRoomId, currentFloor, scale]);

  // Conversion helpers
  const formatDim = (valInM: number) => {
    if (unit === 'mm') return `${(valInM * 1000).toFixed(0)} mm`;
    if (unit === 'ft') return `${(valInM * 3.28084).toFixed(1)} ft`;
    return `${valInM.toFixed(2)} m`;
  };

  const handleRoomClick = (e: React.MouseEvent, roomId: string) => {
    e.stopPropagation();
    if (activeTool === 'SELECT') {
      setSelectedRoomId(roomId);
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (activeTool === 'PAN' || e.button === 1 || (e.button === 0 && e.altKey)) {
      setIsPanning(true);
      setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    } else {
      setSelectedRoomId(null);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
    } else if (draggingRoomId && activeTool === 'SELECT') {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const rawX = (e.clientX - rect.left - pan.x) / scale;
      const rawY = (e.clientY - rect.top - pan.y) / scale;

      let newX = rawX - dragOffset.x;
      let newY = rawY - dragOffset.y;

      if (snapToGrid) {
        newX = Math.round(newX * 4) / 4; // 0.25m snap
        newY = Math.round(newY * 4) / 4;
      }

      // Constrain inside plot
      newX = Math.max(0, Math.min(plotW - (selectedRoom?.width || 2), newX));
      newY = Math.max(0, Math.min(plotD - (selectedRoom?.length || 2), newY));

      updateRoomProperty(draggingRoomId, { x: Number(newX.toFixed(2)), y: Number(newY.toFixed(2)) });
    }
  };

  const handleCanvasMouseUp = () => {
    setIsPanning(false);
    setDraggingRoomId(null);
  };

  const handleStartDragRoom = (e: React.MouseEvent, room: RoomSpace) => {
    if (activeTool !== 'SELECT') return;
    e.stopPropagation();
    setSelectedRoomId(room.id);
    setDraggingRoomId(room.id);

    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clickMtrX = (e.clientX - rect.left - pan.x) / scale;
    const clickMtrY = (e.clientY - rect.top - pan.y) / scale;

    setDragOffset({
      x: clickMtrX - room.x,
      y: clickMtrY - room.y
    });
  };

  const updateRoomProperty = (roomId: string, updates: Partial<RoomSpace>) => {
    if (!currentVariant || !currentFloor) return;

    const updatedFloors = currentVariant.floors.map(fl => {
      if (fl.floorIndex !== activeFloorIndex) return fl;
      const updatedRooms = fl.rooms.map(r => {
        if (r.id !== roomId) return r;
        const newW = updates.width !== undefined ? updates.width : r.width;
        const newL = updates.length !== undefined ? updates.length : r.length;
        const newArea = Number((newW * newL).toFixed(2));
        return {
          ...r,
          ...updates,
          area: newArea,
          userOverridden: true,
          provenance: 'USER_DEFINED' as const
        };
      });
      return { ...fl, rooms: updatedRooms };
    });

    onUpdateVariant({
      ...currentVariant,
      floors: updatedFloors
    });
  };

  const handleAddOpeningToRoom = (roomId: string, type: 'DOOR' | 'WINDOW' | 'VENTILATOR') => {
    const room = currentFloor?.rooms.find(r => r.id === roomId);
    if (!room) return;

    const isDoor = type === 'DOOR';
    const isVent = type === 'VENTILATOR';
    const width = isDoor ? (room.category.includes('TOILET') ? 0.75 : 0.9) : isVent ? 0.6 : 1.5;
    const height = isDoor ? 2.1 : isVent ? 0.6 : 1.35;
    const sill = isDoor ? 0.0 : isVent ? 1.5 : 0.9;
    const tag = isDoor ? (room.openings.filter(o => o.type === 'DOOR').length > 0 ? 'D2' : 'D1') : isVent ? 'V1' : 'W1';

    const newOpening: Opening = {
      id: `op-${Date.now()}`,
      type,
      wallId: `wall-${roomId}`,
      roomId,
      width,
      height,
      sillHeight: sill,
      positionAlongWall: 0.4,
      tag
    };

    updateRoomProperty(roomId, {
      openings: [...room.openings, newOpening]
    });
  };

  const handleRemoveOpening = (roomId: string, openingId: string) => {
    const room = currentFloor?.rooms.find(r => r.id === roomId);
    if (!room) return;
    updateRoomProperty(roomId, {
      openings: room.openings.filter(o => o.id !== openingId)
    });
  };

  const handleAddNewRoomAtCenter = () => {
    if (!currentVariant || !currentFloor) return;
    const newRoom: RoomSpace = {
      id: `rm-${Date.now()}`,
      name: 'New Custom Room',
      category: 'BEDROOM',
      floor: activeFloorIndex,
      x: Number((plotW / 2 - 1.5).toFixed(2)),
      y: Number((plotD / 2 - 1.5).toFixed(2)),
      width: 3.0,
      length: 3.0,
      height: 3.15,
      area: 9.0,
      isHabitable: true,
      openings: [
        {
          id: `op-d-${Date.now()}`,
          type: 'DOOR',
          wallId: 'w-front',
          roomId: `rm-${Date.now()}`,
          width: 0.9,
          height: 2.1,
          sillHeight: 0,
          positionAlongWall: 0.3,
          tag: 'D1'
        },
        {
          id: `op-w-${Date.now()}`,
          type: 'WINDOW',
          wallId: 'w-ext',
          roomId: `rm-${Date.now()}`,
          width: 1.2,
          height: 1.35,
          sillHeight: 0.9,
          positionAlongWall: 0.5,
          tag: 'W1'
        }
      ],
      provenance: 'USER_DEFINED'
    };

    const updatedFloors = currentVariant.floors.map(fl => {
      if (fl.floorIndex !== activeFloorIndex) return fl;
      return { ...fl, rooms: [...fl.rooms, newRoom] };
    });

    onUpdateVariant({
      ...currentVariant,
      floors: updatedFloors
    });
    setSelectedRoomId(newRoom.id);
  };

  const handleDeleteSelectedRoom = () => {
    if (!selectedRoomId || !currentVariant || !currentFloor) return;
    const updatedFloors = currentVariant.floors.map(fl => {
      if (fl.floorIndex !== activeFloorIndex) return fl;
      return { ...fl, rooms: fl.rooms.filter(r => r.id !== selectedRoomId) };
    });
    onUpdateVariant({
      ...currentVariant,
      floors: updatedFloors
    });
    setSelectedRoomId(null);
  };

  const handleSnapToCodeMin = (room: RoomSpace) => {
    const isHabitable = room.isHabitable;
    const minW = room.category === 'KITCHEN' ? 1.8 : room.category.includes('TOILET') ? 1.2 : isHabitable ? 2.4 : 1.5;
    const minArea = room.category === 'KITCHEN' ? 5.0 : room.category.includes('TOILET') ? 2.8 : isHabitable ? 9.5 : 2.0;

    const newW = Math.max(room.width, minW);
    const newL = Math.max(room.length, Math.ceil((minArea / newW) * 10) / 10);
    updateRoomProperty(room.id, { width: newW, length: newL });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-stone-900 text-white overflow-hidden">
      {/* Top CAD Control Bar */}
      <div className="h-12 bg-stone-900 border-b border-stone-800 px-3 flex items-center justify-between gap-2 shrink-0">
        {/* Floor Tabs */}
        <div className="flex items-center gap-1 bg-stone-800/80 p-1 rounded-lg border border-stone-700">
          {currentVariant?.floors.map((fl, idx) => (
            <button
              key={idx}
              onClick={() => setActiveFloorIndex(idx)}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                activeFloorIndex === idx
                  ? 'bg-amber-400 text-stone-950 shadow-xs'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              {fl.floorName.split(' ')[0]} (L{idx})
            </button>
          ))}
        </div>

        {/* Visibility Toggles */}
        <div className="hidden md:flex items-center gap-1 bg-stone-800/60 px-2 py-1 rounded-lg border border-stone-700 text-xs">
          <button
            onClick={() => setSnapToGrid(!snapToGrid)}
            className={`px-2 py-0.5 rounded ${snapToGrid ? 'bg-stone-700 text-amber-400' : 'text-stone-400'}`}
            title="Snap to 0.25m Grid"
          >
            Snap {snapToGrid ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`px-2 py-0.5 rounded ${showGrid ? 'bg-stone-700 text-amber-400' : 'text-stone-400'}`}
          >
            Grid
          </button>
          <button
            onClick={() => setShowDimensions(!showDimensions)}
            className={`px-2 py-0.5 rounded ${showDimensions ? 'bg-stone-700 text-amber-400' : 'text-stone-400'}`}
          >
            Dims
          </button>
          <button
            onClick={() => setShowStructuralGrid(!showStructuralGrid)}
            className={`px-2 py-0.5 rounded ${showStructuralGrid ? 'bg-stone-700 text-amber-400' : 'text-stone-400'}`}
          >
            Columns
          </button>
        </div>

        {/* Zoom & Reset Tools */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom(prev => Math.min(prev + 0.2, 2.5))}
            className="p-1.5 hover:bg-stone-800 text-stone-300 hover:text-white rounded-md"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(prev => Math.max(prev - 0.2, 0.4))}
            className="p-1.5 hover:bg-stone-800 text-stone-300 hover:text-white rounded-md"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => { setZoom(1.0); setPan({ x: 40, y: 40 }); }}
            className="p-1.5 hover:bg-stone-800 text-stone-300 hover:text-white rounded-md"
            title="Fit to Screen"
          >
            <Maximize className="w-4 h-4" />
          </button>

          <button
            onClick={onNext}
            className="ml-2 flex items-center gap-1.5 px-3 py-1 bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs rounded-lg transition-colors"
          >
            <span>Elevations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Drafting Area (Canvas + Left Toolbar + Right Inspector) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* On-Canvas Issue Navigation Floating Bar if floor has issues */}
        {floorFindings.length > 0 && (
          <div className="absolute top-3 left-16 z-20 bg-stone-900/95 border border-amber-500/40 rounded-2xl px-3 py-2 shadow-xl flex items-center gap-3 backdrop-blur-md animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
              </span>
              <span className="text-xs font-bold text-amber-300">
                {floorFindings.length} Statutory Issue{floorFindings.length > 1 ? 's' : ''} on {currentFloor?.floorName}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  const roomIdsWithIssues = Array.from(new Set(floorFindings.map(f => f.elementId).filter(Boolean)));
                  if (roomIdsWithIssues.length === 0) return;
                  const currentIdx = roomIdsWithIssues.indexOf(selectedRoomId || '');
                  const prevIdx = (currentIdx - 1 + roomIdsWithIssues.length) % roomIdsWithIssues.length;
                  const targetId = roomIdsWithIssues[prevIdx] as string;
                  setSelectedRoomId(targetId);
                  const r = currentFloor?.rooms.find(rm => rm.id === targetId);
                  if (r) {
                    setPan({ x: 200 - (r.x + r.width / 2) * scale, y: 180 - (r.y + r.length / 2) * scale });
                  }
                }}
                className="px-2 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-[11px] font-semibold border border-stone-700"
                title="Previous Issue"
              >
                ◀ Prev
              </button>
              <button
                onClick={() => {
                  const roomIdsWithIssues = Array.from(new Set(floorFindings.map(f => f.elementId).filter(Boolean)));
                  if (roomIdsWithIssues.length === 0) return;
                  const currentIdx = roomIdsWithIssues.indexOf(selectedRoomId || '');
                  const nextIdx = (currentIdx + 1) % roomIdsWithIssues.length;
                  const targetId = roomIdsWithIssues[nextIdx] as string;
                  setSelectedRoomId(targetId);
                  const r = currentFloor?.rooms.find(rm => rm.id === targetId);
                  if (r) {
                    setPan({ x: 200 - (r.x + r.width / 2) * scale, y: 180 - (r.y + r.length / 2) * scale });
                  }
                }}
                className="px-2 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-[11px] font-semibold border border-stone-700"
                title="Next Issue"
              >
                Next ▶
              </button>
            </div>

            <div className="h-4 w-px bg-stone-700" />

            <button
              onClick={() => {
                const res = issueResolutionEngine.fixAllIssues(project);
                if (res.fixedCount > 0 && onUpdateProject) {
                  onUpdateProject(res.updatedProject);
                }
              }}
              className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1 shadow-xs"
            >
              <Zap className="w-3 h-3" />
              <span>1-Click Auto-Fix</span>
            </button>

            {onOpenIssuesModal && (
              <button
                onClick={onOpenIssuesModal}
                className="px-2 py-1 text-[11px] text-stone-400 hover:text-white hover:underline font-medium"
              >
                All Issues ({project.validationFindings?.length || 0})
              </button>
            )}
          </div>
        )}

        {/* Left Floating / Sticky Tool Rail */}
        <div className="w-12 sm:w-14 bg-stone-950 border-r border-stone-800 flex flex-col items-center py-3 gap-2 shrink-0 z-10">
          <button
            onClick={() => setActiveTool('SELECT')}
            className={`p-2.5 rounded-xl transition-colors ${
              activeTool === 'SELECT' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white hover:bg-stone-800'
            }`}
            title="Select & Move Room"
          >
            <MousePointer className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveTool('PAN')}
            className={`p-2.5 rounded-xl transition-colors ${
              activeTool === 'PAN' ? 'bg-amber-400 text-stone-950' : 'text-stone-400 hover:text-white hover:bg-stone-800'
            }`}
            title="Pan Canvas View"
          >
            <Move className="w-4 h-4" />
          </button>

          <div className="w-6 h-px bg-stone-800 my-1" />

          <button
            onClick={handleAddNewRoomAtCenter}
            className="p-2.5 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
            title="Add Room"
          >
            <Plus className="w-4 h-4" />
          </button>

          {selectedRoomId && (
            <button
              onClick={handleDeleteSelectedRoom}
              className="p-2.5 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors"
              title="Delete Selected Space"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* 2D Interactive Vector SVG Canvas */}
        <div 
          className="flex-1 bg-stone-950 relative overflow-hidden cursor-crosshair cad-dark-grid-pattern"
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
        >
          {/* Coordinates HUD */}
          <div className="absolute bottom-3 left-3 bg-stone-900/90 border border-stone-800 px-2.5 py-1 rounded text-[11px] font-mono text-stone-400 z-10">
            Scale: {(zoom * 100).toFixed(0)}% • Plot: {plotW}m x {plotD}m
          </div>

          <svg
            ref={svgRef}
            className="w-full h-full select-none"
            style={{ touchAction: 'none' }}
          >
            <g transform={`translate(${pan.x}, ${pan.y}) scale(${scale})`}>
              {/* Site Boundary */}
              <rect
                x="0"
                y="0"
                width={plotW}
                height={plotD}
                fill="#1c1917"
                stroke="#57534e"
                strokeWidth="0.12"
              />

              {/* Setback Lines (Red dashed) */}
              {showSetbacks && (
                <g>
                  <rect
                    x={plot.setbacks.left}
                    y={plot.setbacks.rear}
                    width={plotW - plot.setbacks.left - plot.setbacks.right}
                    height={plotD - plot.setbacks.front - plot.setbacks.rear}
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="0.08"
                    strokeDasharray="0.3,0.3"
                  />
                  <text
                    x={plot.setbacks.left + 0.2}
                    y={plot.setbacks.rear + 0.4}
                    fontSize="0.25"
                    fill="#ef4444"
                    fontFamily="monospace"
                  >
                    BUILDABLE SETBACK ENVELOPE
                  </text>
                </g>
              )}

              {/* Road Indicator */}
              <g transform={`translate(0, ${plotD})`}>
                <rect x="-1" y="0.1" width={plotW + 2} height="2.5" fill="#292524" />
                <text x={plotW / 2} y="1.5" fontSize="0.45" fill="#a8a29e" textAnchor="middle" fontWeight="bold">
                  {plot.roadSide} ROAD ({plot.roadWidth}m WIDE)
                </text>
              </g>

              {/* Grid Lines if active */}
              {showGrid && (
                <g opacity="0.15">
                  {Array.from({ length: Math.ceil(plotW) + 1 }).map((_, i) => (
                    <line key={`gx-${i}`} x1={i} y1="0" x2={i} y2={plotD} stroke="#ffffff" strokeWidth="0.02" />
                  ))}
                  {Array.from({ length: Math.ceil(plotD) + 1 }).map((_, j) => (
                    <line key={`gy-${j}`} x1="0" y1={j} x2={plotW} y2={j} stroke="#ffffff" strokeWidth="0.02" />
                  ))}
                </g>
              )}

              {/* Floor Rooms */}
              {currentFloor?.rooms.map(room => {
                const isSelected = room.id === selectedRoomId;
                const isHabitable = room.isHabitable;
                const isToilet = room.category.includes('TOILET');
                const isCourt = room.category === 'COURTYARD';

                const roomFindings = (project.validationFindings || []).filter(f => f.elementId === room.id);
                const hasCritical = roomFindings.some(f => f.severity === 'CRITICAL');
                const hasError = roomFindings.some(f => f.severity === 'ERROR');
                const hasWarning = roomFindings.some(f => f.severity === 'WARNING');
                const hasIssues = roomFindings.length > 0;

                let fillCol = '#292524';
                if (isCourt) fillCol = '#064e3b';
                else if (isToilet) fillCol = '#1e293b';
                else if (isHabitable) fillCol = '#1c1917';

                return (
                  <g
                    key={room.id}
                    onMouseDown={(e) => handleStartDragRoom(e, room)}
                    onClick={(e) => handleRoomClick(e, room.id)}
                    className="cursor-move"
                  >
                    {/* Room Wall Boundary */}
                    <rect
                      x={room.x}
                      y={room.y}
                      width={room.width}
                      height={room.length}
                      fill={fillCol}
                      stroke={
                        isSelected
                          ? hasCritical
                            ? '#f43f5e'
                            : '#fbbf24'
                          : hasCritical
                          ? '#f43f5e'
                          : hasError
                          ? '#fb923c'
                          : '#78716c'
                      }
                      strokeWidth={isSelected ? '0.15' : hasIssues ? '0.12' : '0.08'}
                      rx="0.05"
                    />

                    {/* Animated Neon Pulsing Border if room has critical/error issues */}
                    {hasIssues && (
                      <rect
                        x={room.x - 0.04}
                        y={room.y - 0.04}
                        width={room.width + 0.08}
                        height={room.length + 0.08}
                        fill="none"
                        stroke={hasCritical ? '#f43f5e' : '#f59e0b'}
                        strokeWidth="0.06"
                        strokeDasharray="0.3,0.15"
                        rx="0.08"
                        opacity={isSelected ? 1 : 0.85}
                      />
                    )}

                    {/* Issue Alert Badge in room corner */}
                    {hasIssues && (
                      <g transform={`translate(${room.x + room.width - 0.45}, ${room.y + 0.15})`}>
                        <rect
                          x="-0.15"
                          y="-0.15"
                          width="0.5"
                          height="0.4"
                          rx="0.08"
                          fill={hasCritical ? '#9f1239' : '#78350f'}
                          stroke={hasCritical ? '#f43f5e' : '#fbbf24'}
                          strokeWidth="0.02"
                        />
                        <text
                          x="0.1"
                          y="0.12"
                          fontSize="0.22"
                          fill="#ffffff"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          !
                        </text>
                      </g>
                    )}

                    {/* Room Text Label */}
                    <text
                      x={room.x + room.width / 2}
                      y={room.y + room.length / 2 - 0.2}
                      fontSize="0.35"
                      fill={isSelected ? '#fbbf24' : '#f5f5f4'}
                      textAnchor="middle"
                      fontWeight="bold"
                    >
                      {room.name}
                    </text>

                    {/* Dimensions & Area */}
                    <text
                      x={room.x + room.width / 2}
                      y={room.y + room.length / 2 + 0.25}
                      fontSize="0.26"
                      fill={hasIssues ? '#fca5a5' : '#a8a29e'}
                      textAnchor="middle"
                      fontFamily="monospace"
                      fontWeight={hasIssues ? 'bold' : 'normal'}
                    >
                      {formatDim(room.width)} x {formatDim(room.length)} ({room.area.toFixed(1)} m²)
                    </text>

                    {/* Doors & Openings */}
                    {room.openings.map(op => {
                      if (op.type === 'DOOR') {
                        const dx = room.x + op.positionAlongWall;
                        const dy = room.y + room.length;
                        return (
                          <g key={op.id}>
                            {/* Door opening line */}
                            <line x1={dx} y1={dy} x2={dx + op.width} y2={dy} stroke="#38bdf8" strokeWidth="0.12" />
                            {/* Door swing arc */}
                            <path
                              d={`M ${dx} ${dy} A ${op.width} ${op.width} 0 0 0 ${dx + op.width} ${dy - op.width}`}
                              fill="none"
                              stroke="#38bdf8"
                              strokeWidth="0.04"
                              strokeDasharray="0.1,0.1"
                            />
                            <text x={dx + op.width / 2} y={dy - 0.1} fontSize="0.22" fill="#38bdf8" textAnchor="middle" fontWeight="bold">
                              {op.tag}
                            </text>
                          </g>
                        );
                      } else if (op.type === 'WINDOW' || op.type === 'VENTILATOR') {
                        const wx = room.x + op.positionAlongWall;
                        const wy = room.y;
                        return (
                          <g key={op.id}>
                            <line x1={wx} y1={wy} x2={wx + op.width} y2={wy} stroke="#fb923c" strokeWidth="0.12" />
                            <text x={wx + op.width / 2} y={wy + 0.25} fontSize="0.22" fill="#fb923c" textAnchor="middle" fontWeight="bold">
                              {op.tag}
                            </text>
                          </g>
                        );
                      }
                      return null;
                    })}

                    {/* Dimension Strings on Outer Edges */}
                    {showDimensions && (
                      <g opacity="0.6">
                        <line x1={room.x} y1={room.y - 0.15} x2={room.x + room.width} y2={room.y - 0.15} stroke="#a8a29e" strokeWidth="0.02" />
                        <line x1={room.x - 0.15} y1={room.y} x2={room.x - 0.15} y2={room.y + room.length} stroke="#a8a29e" strokeWidth="0.02" />
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Staircase Steps */}
              {currentFloor?.staircases.map(stair => (
                <g key={stair.id}>
                  <rect
                    x={stair.x}
                    y={stair.y}
                    width={stair.width}
                    height={stair.length}
                    fill="#1c1917"
                    stroke="#c084fc"
                    strokeWidth="0.08"
                  />
                  {Array.from({ length: 9 }).map((_, i) => (
                    <line
                      key={i}
                      x1={stair.x}
                      y1={stair.y + (i + 1) * (stair.length / 10)}
                      x2={stair.x + stair.width}
                      y2={stair.y + (i + 1) * (stair.length / 10)}
                      stroke="#c084fc"
                      strokeWidth="0.03"
                    />
                  ))}
                  <text x={stair.x + stair.width / 2} y={stair.y + stair.length / 2} fontSize="0.3" fill="#c084fc" textAnchor="middle" fontWeight="bold">
                    UP 18R @175mm
                  </text>
                </g>
              ))}

              {/* Structural Columns */}
              {showStructuralGrid && currentFloor?.columns?.map(col => (
                <g key={col.id} transform={`translate(${col.x}, ${col.y})`}>
                  <rect
                    x={-col.width / 2}
                    y={-col.depth / 2}
                    width={col.width}
                    height={col.depth}
                    fill="#ef4444"
                    stroke="#ffffff"
                    strokeWidth="0.03"
                  />
                  <text x="0" y="0.5" fontSize="0.2" fill="#ef4444" textAnchor="middle" fontWeight="bold">
                    {col.gridRef}
                  </text>
                </g>
              ))}

              {/* North Arrow */}
              <g transform={`translate(${plotW + 1.2}, 1.5)`}>
                <line x1="0" y1="1.2" x2="0" y2="-1.2" stroke="#ef4444" strokeWidth="0.08" />
                <polygon points="0,-1.2 -0.3,-0.5 0.3,-0.5" fill="#ef4444" />
                <text x="0" y="-1.5" fontSize="0.45" fill="#ef4444" textAnchor="middle" fontWeight="bold">N</text>
              </g>
            </g>
          </svg>
        </div>

        {/* Right Property Inspector Panel */}
        <div className="w-72 sm:w-80 bg-stone-900 border-l border-stone-800 p-4 flex flex-col justify-between overflow-y-auto shrink-0 z-10 text-xs">
          {selectedRoom ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                <div>
                  <span className="text-[10px] font-mono text-amber-400 font-bold block">SELECTED SPACE</span>
                  <input
                    type="text"
                    value={selectedRoom.name}
                    onChange={e => updateRoomProperty(selectedRoom.id, { name: e.target.value })}
                    className="font-bold text-sm text-white bg-transparent border-b border-stone-700 focus:border-amber-400 focus:outline-none w-full"
                  />
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 bg-stone-800 text-stone-300 rounded border border-stone-700">
                  {selectedRoom.provenance}
                </span>
              </div>

              {/* Selected Room Compliance Findings / Violations */}
              {selectedRoomFindings.length > 0 && (
                <div className="p-3 bg-rose-950/40 rounded-xl border border-rose-500/50 space-y-2 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-rose-400 font-bold text-xs">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{selectedRoomFindings.length} Compliance Violation{selectedRoomFindings.length > 1 ? 's' : ''}</span>
                    </div>
                    <span className="text-[9px] font-mono bg-rose-900/60 text-rose-200 px-1.5 py-0.5 rounded border border-rose-700">
                      NBC 2016
                    </span>
                  </div>

                  <div className="space-y-2">
                    {selectedRoomFindings.map(f => (
                      <div key={f.id} className="p-2 bg-stone-900/90 rounded-lg border border-rose-900/50 space-y-1.5">
                        <p className="text-[11px] text-stone-200 leading-tight">
                          {f.reason}
                        </p>
                        <div className="flex items-center justify-between text-[10px] font-mono text-stone-400">
                          <span>Req: <strong className="text-emerald-400">{f.requiredCondition}</strong></span>
                          <span>Act: <strong className="text-rose-400">{f.actualValue}</strong></span>
                        </div>
                        <button
                          onClick={() => {
                            const res = issueResolutionEngine.resolveFinding(f, project);
                            if (res.success && onUpdateProject) {
                              onUpdateProject(res.updatedProject);
                            }
                          }}
                          className="w-full py-1 bg-amber-400 hover:bg-amber-300 text-stone-950 rounded text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow-xs mt-1"
                        >
                          <Zap className="w-3 h-3" />
                          <span>1-Click Auto-Fix</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* NBC Compliance Mini Check */}
              <div className="p-3 bg-stone-800/80 rounded-xl border border-stone-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-stone-400 text-[11px]">Room Category</span>
                  <select
                    value={selectedRoom.category}
                    onChange={e => updateRoomProperty(selectedRoom.id, { category: e.target.value as RoomCategory })}
                    className="bg-stone-900 border border-stone-700 text-white rounded px-2 py-0.5 text-xs"
                  >
                    <option value="LIVING">Living Room</option>
                    <option value="MASTER_BEDROOM">Master Bedroom</option>
                    <option value="BEDROOM">Bedroom</option>
                    <option value="KITCHEN">Kitchen</option>
                    <option value="DINING">Dining</option>
                    <option value="POOJA">Pooja Room</option>
                    <option value="ATTACHED_TOILET">Attached Bath</option>
                    <option value="COMMON_TOILET">Common Toilet</option>
                    <option value="VERANDAH_SITOUT">Verandah / Sitout</option>
                    <option value="COURTYARD">Courtyard</option>
                  </select>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-stone-400">Current Area:</span>
                  <span className="font-bold text-amber-400 font-mono">{selectedRoom.area.toFixed(2)} m²</span>
                </div>

                <button
                  onClick={() => handleSnapToCodeMin(selectedRoom)}
                  className="w-full py-1.5 bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 rounded-lg text-xs font-semibold border border-amber-400/30 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Snap to NBC Minimum</span>
                </button>
              </div>

              {/* Parametric Dimension Adjusters */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-stone-400 text-[11px] mb-1">
                    <span>Width (X-Span)</span>
                    <span className="font-mono text-white font-bold">{selectedRoom.width.toFixed(2)} m</span>
                  </div>
                  <input
                    type="range"
                    min="1.2"
                    max="10.0"
                    step="0.1"
                    value={selectedRoom.width}
                    onChange={e => updateRoomProperty(selectedRoom.id, { width: parseFloat(e.target.value) })}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-stone-400 text-[11px] mb-1">
                    <span>Length (Y-Span)</span>
                    <span className="font-mono text-white font-bold">{selectedRoom.length.toFixed(2)} m</span>
                  </div>
                  <input
                    type="range"
                    min="1.2"
                    max="12.0"
                    step="0.1"
                    value={selectedRoom.length}
                    onChange={e => updateRoomProperty(selectedRoom.id, { length: parseFloat(e.target.value) })}
                    className="w-full accent-amber-400"
                  />
                </div>
              </div>

              {/* Openings (Doors & Windows) Management */}
              <div className="pt-2 border-t border-stone-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-stone-300 text-xs">Openings ({selectedRoom.openings.length})</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleAddOpeningToRoom(selectedRoom.id, 'DOOR')}
                      className="px-2 py-0.5 bg-stone-800 hover:bg-stone-700 text-sky-400 text-[11px] font-bold rounded border border-stone-700"
                    >
                      + Door
                    </button>
                    <button
                      onClick={() => handleAddOpeningToRoom(selectedRoom.id, 'WINDOW')}
                      className="px-2 py-0.5 bg-stone-800 hover:bg-stone-700 text-amber-400 text-[11px] font-bold rounded border border-stone-700"
                    >
                      + Window
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {selectedRoom.openings.map(op => (
                    <div key={op.id} className="p-2 bg-stone-800/60 rounded-lg flex items-center justify-between text-[11px]">
                      <div>
                        <span className="font-bold text-white mr-1.5">{op.tag}</span>
                        <span className="text-stone-400">({op.width}m x {op.height}m)</span>
                      </div>
                      <button
                        onClick={() => handleRemoveOpening(selectedRoom.id, op.id)}
                        className="text-stone-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-stone-500 space-y-2">
              <Sliders className="w-8 h-8 text-stone-600" />
              <p className="text-xs">Click or tap any room space on the canvas to inspect & edit dimensions, NBC clearances and openings.</p>
            </div>
          )}

          {/* Bottom Floor Stats */}
          <div className="pt-3 border-t border-stone-800 text-[11px] text-stone-400 space-y-1">
            <div className="flex justify-between">
              <span>Floor Carpet:</span>
              <span className="font-mono text-white font-bold">{currentFloor?.carpetArea} m²</span>
            </div>
            <div className="flex justify-between">
              <span>Ground Coverage:</span>
              <span className="font-mono text-emerald-400 font-bold">{currentVariant?.groundCoveragePercent}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
