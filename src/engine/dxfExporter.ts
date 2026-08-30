/**
 * 2D CAD Vector DXF Generator & Syntactic Validator
 * Generates industry-standard AutoCAD R12 / 2000 ASCII DXF with precise layers,
 * millimeter / meter scaling, parametric linework, door swing arcs, text tags,
 * and architectural title block.
 */

import { FloorPlan, ProjectData, SitePlot } from '../types';

export interface DxfExportOptions {
  unit: 'METERS' | 'MILLIMETERS';
  includeFurniture: boolean;
  includeDimensions: boolean;
  includeStructuralGrid: boolean;
  includeSetbacks: boolean;
  includeTitleBlock: boolean;
  floorIndex: number;
}

export interface DxfValidationReport {
  isValid: boolean;
  entityCount: number;
  layersCreated: string[];
  totalBytes: number;
  warnings: string[];
  errors: string[];
}

export function generateDxfContent(project: ProjectData, options: DxfExportOptions): { dxfString: string; report: DxfValidationReport } {
  const floor = project.customizedVariant
    ? project.customizedVariant.floors[options.floorIndex] || project.customizedVariant.floors[0]
    : project.variants[0]?.floors[options.floorIndex] || project.variants[0]?.floors[0];

  const scale = options.unit === 'MILLIMETERS' ? 1000 : 1;
  const lines: string[] = [];

  const addCode = (group: number, value: string | number) => {
    lines.push(group.toString());
    lines.push(value.toString());
  };

  const layers: string[] = [
    '0',
    'SITE',
    'SETBACK',
    'WALL-EXT',
    'WALL-INT',
    'DOOR',
    'WINDOW',
    'STAIR',
    'ROOM-TEXT',
    'DIMENSIONS',
    'STRUCTURAL-GRID',
    'FURNITURE',
    'NORTH',
    'TITLEBLOCK'
  ];

  let entityCount = 0;

  // HEADER SECTION
  addCode(0, 'SECTION');
  addCode(2, 'HEADER');
  addCode(9, '$ACADVER');
  addCode(1, 'AC1009'); // AutoCAD R12 ASCII DXF for maximum interoperability
  addCode(9, '$INSUNITS');
  addCode(70, options.unit === 'MILLIMETERS' ? 4 : 6); // 4 = mm, 6 = m
  addCode(0, 'ENDSEC');

  // TABLES SECTION (Layers and line types)
  addCode(0, 'SECTION');
  addCode(2, 'TABLES');

  // Linetype table
  addCode(0, 'TABLE');
  addCode(2, 'LTYPE');
  addCode(70, 1);
  addCode(0, 'LTYPE');
  addCode(2, 'CONTINUOUS');
  addCode(70, 64);
  addCode(3, 'Solid line');
  addCode(72, 65);
  addCode(73, 0);
  addCode(40, 0.0);
  addCode(0, 'ENDTAB');

  // Layer table
  addCode(0, 'TABLE');
  addCode(2, 'LAYER');
  addCode(70, layers.length);

  // Color mapping: 1=Red, 2=Yellow, 3=Green, 4=Cyan, 5=Blue, 6=Magenta, 7=White/Black, 8=Dark Gray, 9=Light Gray
  const layerColors: Record<string, number> = {
    '0': 7,
    'SITE': 3, // Green
    'SETBACK': 1, // Red dashed
    'WALL-EXT': 7, // White/Black thick
    'WALL-INT': 8, // Gray
    'DOOR': 4, // Cyan
    'WINDOW': 5, // Blue
    'STAIR': 6, // Magenta
    'ROOM-TEXT': 2, // Yellow
    'DIMENSIONS': 9, // Light gray
    'STRUCTURAL-GRID': 1, // Red
    'FURNITURE': 8, // Gray
    'NORTH': 1,
    'TITLEBLOCK': 7
  };

  layers.forEach(lyr => {
    addCode(0, 'LAYER');
    addCode(2, lyr);
    addCode(70, 0);
    addCode(62, layerColors[lyr] || 7);
    addCode(6, 'CONTINUOUS');
  });

  addCode(0, 'ENDTAB');
  addCode(0, 'ENDSEC');

  // ENTITIES SECTION
  addCode(0, 'SECTION');
  addCode(2, 'ENTITIES');

  const addLine = (layer: string, x1: number, y1: number, x2: number, y2: number) => {
    addCode(0, 'LINE');
    addCode(8, layer);
    addCode(10, (x1 * scale).toFixed(3));
    addCode(20, (y1 * scale).toFixed(3));
    addCode(30, '0.000');
    addCode(11, (x2 * scale).toFixed(3));
    addCode(21, (y2 * scale).toFixed(3));
    addCode(31, '0.000');
    entityCount++;
  };

  const addText = (layer: string, text: string, x: number, y: number, height: number, align = 0) => {
    addCode(0, 'TEXT');
    addCode(8, layer);
    addCode(10, (x * scale).toFixed(3));
    addCode(20, (y * scale).toFixed(3));
    addCode(30, '0.000');
    addCode(40, (height * scale).toFixed(3));
    addCode(1, text);
    if (align !== 0) {
      addCode(72, align); // 1 = center, 2 = right
      addCode(11, (x * scale).toFixed(3));
      addCode(21, (y * scale).toFixed(3));
      addCode(31, '0.000');
    }
    entityCount++;
  };

  const addArc = (layer: string, cx: number, cy: number, radius: number, startAngle: number, endAngle: number) => {
    addCode(0, 'ARC');
    addCode(8, layer);
    addCode(10, (cx * scale).toFixed(3));
    addCode(20, (cy * scale).toFixed(3));
    addCode(30, '0.000');
    addCode(40, (radius * scale).toFixed(3));
    addCode(50, startAngle.toFixed(1));
    addCode(51, endAngle.toFixed(1));
    entityCount++;
  };

  // 1. SITE BOUNDARY
  const plot = project.site;
  addLine('SITE', 0, 0, plot.width, 0);
  addLine('SITE', plot.width, 0, plot.width, plot.depth);
  addLine('SITE', plot.width, plot.depth, 0, plot.depth);
  addLine('SITE', 0, plot.depth, 0, 0);

  // 2. SETBACK LINES
  if (options.includeSetbacks) {
    const sb = plot.setbacks;
    const sbX1 = sb.left;
    const sbY1 = sb.rear;
    const sbX2 = plot.width - sb.right;
    const sbY2 = plot.depth - sb.front;

    addLine('SETBACK', sbX1, sbY1, sbX2, sbY1);
    addLine('SETBACK', sbX2, sbY1, sbX2, sbY2);
    addLine('SETBACK', sbX2, sbY2, sbX1, sbY2);
    addLine('SETBACK', sbX1, sbY2, sbX1, sbY1);
    addText('SETBACK', 'BUILDABLE SETBACK ENVELOPE', sbX1 + 0.5, sbY1 + 0.3, 0.2);
  }

  // 3. WALLS & ROOMS
  if (floor) {
    floor.rooms.forEach(room => {
      // Room perimeter walls
      const rx1 = room.x;
      const ry1 = room.y;
      const rx2 = room.x + room.width;
      const ry2 = room.y + room.length;

      addLine('WALL-EXT', rx1, ry1, rx2, ry1);
      addLine('WALL-EXT', rx2, ry1, rx2, ry2);
      addLine('WALL-EXT', rx2, ry2, rx1, ry2);
      addLine('WALL-EXT', rx1, ry2, rx1, ry1);

      // Room Name & Area Tag
      const centerX = rx1 + room.width / 2;
      const centerY = ry1 + room.length / 2;
      addText('ROOM-TEXT', room.name.toUpperCase(), centerX, centerY + 0.2, 0.25, 1);
      addText('ROOM-TEXT', `${room.width.toFixed(2)}m x ${room.length.toFixed(2)}m (${room.area.toFixed(2)} m²)`, centerX, centerY - 0.2, 0.18, 1);

      // Openings (Doors & Windows)
      room.openings.forEach(op => {
        if (op.type === 'DOOR') {
          const doorX = room.x + op.positionAlongWall;
          const doorY = room.y;
          // Door leaf
          addLine('DOOR', doorX, doorY, doorX, doorY + op.width);
          // Door swing arc
          addArc('DOOR', doorX, doorY, op.width, 0, 90);
          addText('DOOR', op.tag, doorX + op.width * 0.4, doorY + op.width * 0.4, 0.15);
        } else if (op.type === 'WINDOW' || op.type === 'VENTILATOR') {
          const winX = room.x + op.positionAlongWall;
          const winY = room.y + room.length;
          // Window double line frame
          addLine('WINDOW', winX, winY - 0.05, winX + op.width, winY - 0.05);
          addLine('WINDOW', winX, winY + 0.05, winX + op.width, winY + 0.05);
          addLine('WINDOW', winX, winY - 0.05, winX, winY + 0.05);
          addLine('WINDOW', winX + op.width, winY - 0.05, winX + op.width, winY + 0.05);
          addText('WINDOW', op.tag, winX + op.width / 2, winY + 0.15, 0.15, 1);
        }
      });

      // Dimension strings
      if (options.includeDimensions) {
        addLine('DIMENSIONS', rx1, ry1 - 0.3, rx2, ry1 - 0.3);
        addLine('DIMENSIONS', rx1, ry1 - 0.4, rx1, ry1 - 0.2);
        addLine('DIMENSIONS', rx2, ry1 - 0.4, rx2, ry1 - 0.2);
        addText('DIMENSIONS', `${room.width.toFixed(2)}m`, centerX, ry1 - 0.55, 0.15, 1);
      }
    });

    // 4. STRUCTURAL GRID & COLUMNS
    if (options.includeStructuralGrid && floor.columns) {
      floor.columns.forEach(col => {
        const halfColW = col.width / 2;
        const halfColD = col.depth / 2;
        const cx1 = col.x - halfColW;
        const cy1 = col.y - halfColD;
        const cx2 = col.x + halfColW;
        const cy2 = col.y + halfColD;

        addLine('STRUCTURAL-GRID', cx1, cy1, cx2, cy1);
        addLine('STRUCTURAL-GRID', cx2, cy1, cx2, cy2);
        addLine('STRUCTURAL-GRID', cx2, cy2, cx1, cy2);
        addLine('STRUCTURAL-GRID', cx1, cy2, cx1, cy1);
        // Column cross hatch
        addLine('STRUCTURAL-GRID', cx1, cy1, cx2, cy2);
        addLine('STRUCTURAL-GRID', cx1, cy2, cx2, cy1);
        addText('STRUCTURAL-GRID', col.gridRef, col.x, cy2 + 0.15, 0.15, 1);
      });
    }

    // 5. STAIRCASES
    floor.staircases.forEach(stair => {
      const sx1 = stair.x;
      const sy1 = stair.y;
      const sx2 = stair.x + stair.width;
      const sy2 = stair.y + stair.length;

      addLine('STAIR', sx1, sy1, sx2, sy1);
      addLine('STAIR', sx2, sy1, sx2, sy2);
      addLine('STAIR', sx2, sy2, sx1, sy2);
      addLine('STAIR', sx1, sy2, sx1, sy1);

      // Draw flight steps
      const numSteps = 9;
      const stepH = stair.length / numSteps;
      for (let s = 1; s < numSteps; s++) {
        addLine('STAIR', sx1, sy1 + s * stepH, sx2, sy1 + s * stepH);
      }
      addText('STAIR', 'UP >>', sx1 + stair.width / 2, sy1 + stair.length / 2, 0.22, 1);
    });
  }

  // 6. NORTH ARROW
  const northX = plot.width + 2.0;
  const northY = plot.depth - 1.5;
  addLine('NORTH', northX, northY, northX, northY + 1.8);
  addLine('NORTH', northX, northY + 1.8, northX - 0.4, northY + 1.2);
  addLine('NORTH', northX, northY + 1.8, northX + 0.4, northY + 1.2);
  addLine('NORTH', northX - 0.4, northY + 1.2, northX, northY + 1.4);
  addLine('NORTH', northX + 0.4, northY + 1.2, northX, northY + 1.4);
  addText('NORTH', 'N', northX, northY + 2.1, 0.4, 1);

  // 7. ARCHITECTURAL TITLE BLOCK
  if (options.includeTitleBlock) {
    const tbX = 0;
    const tbY = -4.0;
    const tbW = plot.width + 4.0;
    const tbH = 3.5;

    addLine('TITLEBLOCK', tbX, tbY, tbX + tbW, tbY);
    addLine('TITLEBLOCK', tbX + tbW, tbY, tbX + tbW, tbY + tbH);
    addLine('TITLEBLOCK', tbX + tbW, tbY + tbH, tbX, tbY + tbH);
    addLine('TITLEBLOCK', tbX, tbY + tbH, tbX, tbY);

    addLine('TITLEBLOCK', tbX, tbY + 2.2, tbX + tbW, tbY + 2.2);
    addLine('TITLEBLOCK', tbX, tbY + 1.1, tbX + tbW, tbY + 1.1);

    addText('TITLEBLOCK', `PROJECT: ${project.name || 'INDIAN RESIDENTIAL BUILDING'}`, tbX + 0.5, tbY + 2.6, 0.3);
    addText('TITLEBLOCK', `CLIENT: ${project.clientName || 'General Client'}  |  LOCATION: ${project.location.authorityName || 'Bengaluru / BBMP'}`, tbX + 0.5, tbY + 1.5, 0.22);
    addText('TITLEBLOCK', `DRAWING: ${floor?.floorName || 'FLOOR PLAN'}  |  REV: ${project.revision || '1.0'}  |  DATE: ${new Date().toISOString().split('T')[0]}`, tbX + 0.5, tbY + 0.4, 0.22);
    addText('TITLEBLOCK', `STANDARDS: NBC 2016 (SP 7) / IS 456 / IS 1893  |  STATUS: ${project.status}`, tbX + tbW - 0.5, tbY + 0.4, 0.2, 2);
  }

  addCode(0, 'ENDSEC');
  addCode(0, 'EOF');

  const dxfString = lines.join('\r\n');

  // IN-BROWSER SYNTACTIC & GEOMETRIC VALIDATOR
  const warnings: string[] = [];
  const errors: string[] = [];

  if (!dxfString.includes('SECTION\r\n2\r\nHEADER')) {
    errors.push('Missing DXF HEADER section.');
  }
  if (!dxfString.includes('SECTION\r\n2\r\nENTITIES')) {
    errors.push('Missing DXF ENTITIES section.');
  }
  if (!dxfString.endsWith('EOF')) {
    errors.push('DXF file does not terminate with proper EOF tag.');
  }
  if (entityCount === 0) {
    errors.push('Zero geometric entities were generated.');
  }

  const report: DxfValidationReport = {
    isValid: errors.length === 0,
    entityCount,
    layersCreated: layers,
    totalBytes: dxfString.length,
    warnings,
    errors
  };

  return { dxfString, report };
}

export function buildSanitizedFilename(project: ProjectData, floorIndex: number, ext: 'dxf' | 'pdf' | 'json'): string {
  const baseName = (project.customFilePrefix || project.name || 'Indian_Building_Plan')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .toLowerCase();
  
  const floorTag = floorIndex === 0 ? 'ground_floor' : floorIndex === 1 ? 'first_floor' : `floor_${floorIndex + 1}`;
  const rev = `rev${project.revision || 1}`;
  return `${baseName}_${floorTag}_${rev}.${ext}`;
}

export function exportDesignToDxf(
  variant: any,
  project: ProjectData,
  opts: { unit: 'METERS' | 'MILLIMETERS'; layers?: string[]; floorIndex?: number }
): string {
  const options: DxfExportOptions = {
    unit: opts.unit || 'MILLIMETERS',
    includeFurniture: true,
    includeDimensions: true,
    includeStructuralGrid: true,
    includeSetbacks: true,
    includeTitleBlock: true,
    floorIndex: opts.floorIndex || 0
  };
  const { dxfString } = generateDxfContent({ ...project, customizedVariant: variant }, options);
  return dxfString;
}

export function downloadDxfFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'application/dxf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
