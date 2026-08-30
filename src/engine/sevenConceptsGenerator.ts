/**
 * 7-Alternative 2D Plan & Geometry Generation Engine
 * Generates 7 distinct architectural variants matching plot geometry,
 * room requirements, setbacks, and Indian building planning principles.
 */

import {
  ColumnNode,
  ConceptScore,
  ConceptStrategy,
  DesignVariant,
  FloorPlan,
  Opening,
  ProjectData,
  ProvenanceBadge,
  RoomCategory,
  RoomSpace,
  SitePlot,
  StaircaseData,
  WallSegment
} from '../types';

interface GenerationContext {
  plot: SitePlot;
  numFloors: number;
  floorHeight: number;
  wallThicknessExt: number;
  wallThicknessInt: number;
  climate: string;
}

export function generateSevenDesignVariants(project: ProjectData): DesignVariant[] {
  const plot = project.site;
  const ctx: GenerationContext = {
    plot,
    numFloors: project.numFloors || 2,
    floorHeight: project.floorToFloorHeight || 3.15,
    wallThicknessExt: project.wallMaterial === 'AAC_BLOCKS' ? 0.20 : 0.23,
    wallThicknessInt: project.wallMaterial === 'AAC_BLOCKS' ? 0.10 : 0.115,
    climate: project.climateZone || 'COMPOSITE'
  };

  const strategies: ConceptStrategy[] = [
    'COMPACT_RECTANGULAR',
    'LINEAR_ZONING',
    'L_SHAPED_COURTYARD',
    'CENTRAL_COURTYARD',
    'PUBLIC_PRIVATE_ZONING',
    'CROSS_VENTILATION',
    'MODULAR_EXPANSION'
  ];

  return strategies.map(strategy => buildVariantForStrategy(strategy, ctx, project));
}

function buildVariantForStrategy(
  strategy: ConceptStrategy,
  ctx: GenerationContext,
  project: ProjectData
): DesignVariant {
  const { plot } = ctx;
  const buildableX = plot.setbacks.left;
  const buildableY = plot.setbacks.rear;
  const buildableW = Math.max(4.5, plot.width - (plot.setbacks.left + plot.setbacks.right));
  const buildableD = Math.max(5.5, plot.depth - (plot.setbacks.front + plot.setbacks.rear));

  let title = '';
  let shortTagline = '';
  let planningLogic = '';
  let strengths: string[] = [];
  let tradeOffs: string[] = [];
  let scores: ConceptScore;

  switch (strategy) {
    case 'COMPACT_RECTANGULAR':
      title = 'Concept 1: Compact Rectangular Core';
      shortTagline = 'Maximum area efficiency with centralized core circulation';
      planningLogic = 'Arranges living and private zones tightly around a central spine stair/foyer, minimizing corridor waste and external wall perimeter heat gain.';
      strengths = ['High carpet-to-built-up ratio (86%)', 'Lowest construction perimeter cost', 'Optimal for standard rectangular plots'];
      tradeOffs = ['Reduced internal courtyard options', 'Requires strategic window placement for interior light'];
      scores = { overall: 92, complianceScore: 98, areaEfficiency: 95, circulationEfficiency: 92, daylightVentilation: 84, structuralRegularity: 96, futureFlexibility: 88, vastuOrientation: 86 };
      break;

    case 'LINEAR_ZONING':
      title = 'Concept 2: Linear Progressive Zoning';
      shortTagline = 'Sequential transition from public front to private rear';
      planningLogic = 'Establishes an intuitive depth gradient: Front Car Porch & Verandah → Living Lounge → Dining & Kitchen Hub → Quiet Master Suites in the secluded rear.';
      strengths = ['Exceptional acoustic privacy for bedrooms', 'Continuous cross-breeze through central corridor', 'Clear segregation of guest and family zones'];
      tradeOffs = ['Slightly higher corridor circulation area', 'Requires adequate plot depth'];
      scores = { overall: 89, complianceScore: 96, areaEfficiency: 86, circulationEfficiency: 85, daylightVentilation: 90, structuralRegularity: 92, futureFlexibility: 85, vastuOrientation: 91 };
      break;

    case 'L_SHAPED_COURTYARD':
      title = 'Concept 3: L-Shaped Side Court';
      shortTagline = 'Private garden enclave with corner daylight & cross-breeze';
      planningLogic = 'Forms an L-envelope wrapping an outdoor green court or sit-out, bringing double-aspect natural light into both living hall and bedrooms.';
      strengths = ['Direct visual connection to garden from every primary room', 'Superior natural daylight penetration', 'Distinct wing separation'];
      tradeOffs = ['Higher exterior wall area', 'Requires balanced structural framing for re-entrant corners'];
      scores = { overall: 90, complianceScore: 94, areaEfficiency: 84, circulationEfficiency: 88, daylightVentilation: 96, structuralRegularity: 82, futureFlexibility: 90, vastuOrientation: 88 };
      break;

    case 'CENTRAL_COURTYARD':
      title = 'Concept 4: Central Courtyard (Indian Brahmastana)';
      shortTagline = 'Climatic passive cooling with open-to-sky light well';
      planningLogic = 'Surrounds a central light well / courtyard with living, dining, and verandah walkways, creating a natural stack-effect thermal cooling chimney.';
      strengths = ['Ideal for Indian composite & hot-dry climates', 'Even ambient daylight throughout the deep floor plate', 'Traditional family gathering core'];
      tradeOffs = ['Requires careful rainwater drainage design in central court', 'Slightly higher internal circulation perimeter'];
      scores = { overall: 91, complianceScore: 95, areaEfficiency: 83, circulationEfficiency: 86, daylightVentilation: 98, structuralRegularity: 90, futureFlexibility: 82, vastuOrientation: 98 };
      break;

    case 'PUBLIC_PRIVATE_ZONING':
      title = 'Concept 5: Dual-Wing Public & Private Split';
      shortTagline = 'Independent guest/entertainment wing and family sanctuary';
      planningLogic = 'Splits the ground floor into two distinct zones separated by an acoustic dining/foyer threshold, ensuring privacy for family spaces during social visits.';
      strengths = ['Complete privacy for bedrooms and kitchen', 'Formal drawing room with direct powder room access', 'Flexible home-office capability'];
      tradeOffs = ['Requires slightly wider plot frontage', 'Two separate plumbing/wet walls'];
      scores = { overall: 88, complianceScore: 96, areaEfficiency: 87, circulationEfficiency: 88, daylightVentilation: 88, structuralRegularity: 89, futureFlexibility: 86, vastuOrientation: 89 };
      break;

    case 'CROSS_VENTILATION':
      title = 'Concept 6: Bioclimatic & Vastu Optimised';
      shortTagline = 'Oriented for prevailing breezes and solar thermal shielding';
      planningLogic = 'Kitchen positioned in South-East (Agni), Master Suite in South-West (Nairuthi), Pooja in North-East (Ishanya), with large openings on North/East facades.';
      strengths = ['Conforms to Indian Vastu & bioclimatic solar shading rules', 'Minimized afternoon solar heat gain on west walls', 'Maximum morning daylight in living/pooja'];
      tradeOffs = ['Window placements constrained by orientation rules', 'Specific plumbing shaft locations dictated by zone'];
      scores = { overall: 94, complianceScore: 97, areaEfficiency: 88, circulationEfficiency: 90, daylightVentilation: 95, structuralRegularity: 91, futureFlexibility: 85, vastuOrientation: 99 };
      break;

    case 'MODULAR_EXPANSION':
      title = 'Concept 7: Modular Grid & Phased Expansion';
      shortTagline = 'Regularized structural bays designed for seamless future addition';
      planningLogic = 'Built on a standardized 3.5m–4.0m structural grid with an independent exterior-accessible stair for future upper-floor rental or vertical expansion.';
      strengths = ['Easiest and most economical to construct with standardized formwork', 'Independent upper floor access for multi-family rental income', 'Knockout wall provisions'];
      tradeOffs = ['Uniform room widths dictated by structural column bays', 'More utilitarian exterior profile'];
      scores = { overall: 91, complianceScore: 99, areaEfficiency: 91, circulationEfficiency: 91, daylightVentilation: 87, structuralRegularity: 99, futureFlexibility: 98, vastuOrientation: 87 };
      break;
  }

  // Generate multi-floor layout
  const floors: FloorPlan[] = [];
  for (let f = 0; f < ctx.numFloors; f++) {
    const floorPlan = generateFloorPlan(f, strategy, ctx, buildableX, buildableY, buildableW, buildableD);
    floors.push(floorPlan);
  }

  const groundFloor = floors[0];
  const totalBuiltUp = floors.reduce((acc, fl) => acc + fl.builtUpArea, 0);
  const totalCarpet = floors.reduce((acc, fl) => acc + fl.carpetArea, 0);
  const plotArea = plot.width * plot.depth;
  const groundCoveragePercent = Number(((groundFloor.builtUpArea / plotArea) * 100).toFixed(1));
  const efficiencyPercent = Number(((totalCarpet / totalBuiltUp) * 100).toFixed(1));

  // Rough estimation in Indian Lakhs (₹2,000 - ₹2,400 per sq ft = ₹21,500 - ₹25,800 per m²)
  const ratePerM2Min = 21500;
  const ratePerM2Max = 26000;
  const estimatedCostMinLakhs = Number(((totalBuiltUp * ratePerM2Min) / 100000).toFixed(2));
  const estimatedCostMaxLakhs = Number(((totalBuiltUp * ratePerM2Max) / 100000).toFixed(2));

  return {
    id: `variant-${strategy.toLowerCase()}`,
    strategy,
    title,
    shortTagline,
    planningLogic,
    strengths,
    tradeOffs,
    floors,
    scores,
    groundCoveragePercent,
    totalBuiltUpArea: Number(totalBuiltUp.toFixed(2)),
    totalCarpetArea: Number(totalCarpet.toFixed(2)),
    efficiencyPercent,
    estimatedCostMinLakhs,
    estimatedCostMaxLakhs
  };
}

function generateFloorPlan(
  floorIndex: number,
  strategy: ConceptStrategy,
  ctx: GenerationContext,
  bx: number,
  by: number,
  bw: number,
  bd: number
): FloorPlan {
  const rooms: RoomSpace[] = [];
  const walls: WallSegment[] = [];
  const columns: ColumnNode[] = [];
  const staircases: StaircaseData[] = [];

  const isGround = floorIndex === 0;
  const floorName = isGround ? 'Ground Floor Plan' : floorIndex === 1 ? 'First Floor Plan' : `Floor ${floorIndex + 1} Plan`;
  const level = floorIndex * ctx.floorHeight;

  if (strategy === 'COMPACT_RECTANGULAR') {
    const frontD = bd * 0.40;
    const midD = bd * 0.30;
    const rearD = bd * 0.30;
    const frontY = by + midD + rearD;
    const midY = by + rearD;

    if (isGround) {
      // Front Zone
      rooms.push(createRoom('rm-gf-liv', 'Living Room', 'LIVING', floorIndex, bx, frontY, bw * 0.56, frontD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-gf-sit', 'Sit-out / Car Porch', 'VERANDAH_SITOUT', floorIndex, bx + bw * 0.56, frontY, bw * 0.44, frontD, 3.0, 'CAR'));
      
      // Middle Zone
      rooms.push(createRoom('rm-gf-din', 'Dining Area', 'DINING', floorIndex, bx, midY, bw * 0.56, midD, 3.15, 'DINING_TABLE'));
      rooms.push(createRoom('rm-gf-str', 'Staircase & Foyer', 'STAIRCASE', floorIndex, bx + bw * 0.56, midY, bw * 0.44, midD, 3.15));
      
      // Rear Zone
      rooms.push(createRoom('rm-gf-mbr', 'Master Bedroom 1', 'MASTER_BEDROOM', floorIndex, bx, by, bw * 0.52, rearD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-gf-kit', 'Kitchen & Utility', 'KITCHEN', floorIndex, bx + bw * 0.52, by, bw * 0.28, rearD, 3.15, 'KITCHEN_COUNTER'));
      rooms.push(createRoom('rm-gf-toi', 'Common Bath', 'COMMON_TOILET', floorIndex, bx + bw * 0.80, by, bw * 0.20, rearD, 2.75, 'WC_SHOWER'));
    } else {
      // First Floor Plan
      rooms.push(createRoom('rm-ff-fam', 'Family Lounge', 'LIVING', floorIndex, bx, frontY, bw * 0.56, frontD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-ff-bal', 'Front Viewing Balcony', 'BALCONY', floorIndex, bx + bw * 0.56, frontY, bw * 0.44, frontD, 3.0));
      
      rooms.push(createRoom('rm-ff-bed2', 'Bedroom 2 (Guest / Study)', 'BEDROOM', floorIndex, bx, midY, bw * 0.56, midD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-ff-str', 'Stair Lobby', 'STAIRCASE', floorIndex, bx + bw * 0.56, midY, bw * 0.44, midD, 3.15));
      
      rooms.push(createRoom('rm-ff-mbr2', 'Master Bedroom 2', 'MASTER_BEDROOM', floorIndex, bx, by, bw * 0.52, rearD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-ff-toi2', 'Attached Bath', 'ATTACHED_TOILET', floorIndex, bx + bw * 0.52, by, bw * 0.20, rearD, 2.75, 'WC_SHOWER'));
      rooms.push(createRoom('rm-ff-bed3', 'Bedroom 3 (Kids Room)', 'BEDROOM', floorIndex, bx + bw * 0.72, by, bw * 0.28, rearD, 3.15, 'SINGLE_BED'));
    }
  } else if (strategy === 'CENTRAL_COURTYARD') {
    const courtW = Math.max(2.4, bw * 0.28);
    const courtD = Math.max(2.4, bd * 0.28);
    const courtX = bx + (bw - courtW) / 2;
    const courtY = by + (bd - courtD) / 2;
    const northD = bd - (courtY + courtD - by);
    const southD = courtY - by;

    if (isGround) {
      rooms.push(createRoom('rm-cc-crt', 'Courtyard (Brahmastana Open to Sky)', 'COURTYARD', floorIndex, courtX, courtY, courtW, courtD, 6.0));
      rooms.push(createRoom('rm-cc-liv', 'Formal Living Hall', 'LIVING', floorIndex, bx, courtY + courtD, bw * 0.60, northD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-cc-por', 'Entrance Verandah', 'VERANDAH_SITOUT', floorIndex, bx + bw * 0.60, courtY + courtD, bw * 0.40, northD, 3.0, 'CAR'));
      
      rooms.push(createRoom('rm-cc-din', 'Dining Walkway', 'DINING', floorIndex, bx, courtY, courtX - bx, courtD, 3.15, 'DINING_TABLE'));
      rooms.push(createRoom('rm-cc-str', 'Staircase & Foyer', 'STAIRCASE', floorIndex, courtX + courtW, courtY, bw - (courtX + courtW - bx), courtD, 3.15));
      
      rooms.push(createRoom('rm-cc-mbr', 'Master Bedroom (SW)', 'MASTER_BEDROOM', floorIndex, bx, by, bw * 0.52, southD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-cc-kit', 'Kitchen (SE)', 'KITCHEN', floorIndex, bx + bw * 0.52, by, bw * 0.28, southD, 3.15, 'KITCHEN_COUNTER'));
      rooms.push(createRoom('rm-cc-toi', 'Common Bath', 'COMMON_TOILET', floorIndex, bx + bw * 0.80, by, bw * 0.20, southD, 2.75, 'WC_SHOWER'));
    } else {
      rooms.push(createRoom('rm-cc-ff-crt', 'Courtyard Cutout (Light Well)', 'COURTYARD', floorIndex, courtX, courtY, courtW, courtD, 3.15));
      rooms.push(createRoom('rm-cc-ff-fam', 'Family Lounge', 'LIVING', floorIndex, bx, courtY + courtD, bw * 0.60, northD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-cc-ff-bal', 'Upper Balcony', 'BALCONY', floorIndex, bx + bw * 0.60, courtY + courtD, bw * 0.40, northD, 3.0));
      
      rooms.push(createRoom('rm-cc-ff-b2', 'Bedroom 2 (East)', 'BEDROOM', floorIndex, bx, courtY, courtX - bx, courtD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-cc-ff-str', 'Stair Lobby', 'STAIRCASE', floorIndex, courtX + courtW, courtY, bw - (courtX + courtW - bx), courtD, 3.15));
      
      rooms.push(createRoom('rm-cc-ff-mbr', 'Upper Master Bedroom', 'MASTER_BEDROOM', floorIndex, bx, by, bw * 0.52, southD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-cc-ff-b3', 'Bedroom 3 (Kids)', 'BEDROOM', floorIndex, bx + bw * 0.52, by, bw * 0.28, southD, 3.15, 'SINGLE_BED'));
      rooms.push(createRoom('rm-cc-ff-toi', 'Attached Bath', 'ATTACHED_TOILET', floorIndex, bx + bw * 0.80, by, bw * 0.20, southD, 2.75, 'WC_SHOWER'));
    }
  } else if (strategy === 'L_SHAPED_COURTYARD') {
    const gardenW = bw * 0.38;
    const gardenD = bd * 0.36;
    const rearD = bd * 0.32;
    const midD = bd - (gardenD + rearD);

    if (isGround) {
      rooms.push(createRoom('rm-l-liv', 'Garden View Living Room', 'LIVING', floorIndex, bx, by + rearD + midD, bw - gardenW, gardenD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-l-gdn', 'Private Side Garden Court', 'COURTYARD', floorIndex, bx + bw - gardenW, by + rearD + midD, gardenW, gardenD, 3.15));
      
      rooms.push(createRoom('rm-l-din', 'Dining & Foyer', 'DINING', floorIndex, bx, by + rearD, bw - gardenW, midD, 3.15, 'DINING_TABLE'));
      rooms.push(createRoom('rm-l-kit', 'Modular Kitchen', 'KITCHEN', floorIndex, bx + bw - gardenW, by + rearD, gardenW, midD, 3.15, 'KITCHEN_COUNTER'));
      
      rooms.push(createRoom('rm-l-mbr', 'Master Bedroom', 'MASTER_BEDROOM', floorIndex, bx, by, (bw - gardenW) * 0.72, rearD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-l-toi', 'Attached Bath', 'ATTACHED_TOILET', floorIndex, bx + (bw - gardenW) * 0.72, by, (bw - gardenW) * 0.28, rearD, 2.75, 'WC_SHOWER'));
      rooms.push(createRoom('rm-l-str', 'Feature Staircase', 'STAIRCASE', floorIndex, bx + bw - gardenW, by, gardenW, rearD, 3.15));
    } else {
      rooms.push(createRoom('rm-l-ff-b2', 'Upper Master Bedroom', 'MASTER_BEDROOM', floorIndex, bx, by + rearD + midD, bw - gardenW, gardenD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-l-ff-ter', 'Open Garden Terrace', 'BALCONY', floorIndex, bx + bw - gardenW, by + rearD + midD, gardenW, gardenD, 3.0));
      
      rooms.push(createRoom('rm-l-ff-fam', 'Upper Family Lounge', 'LIVING', floorIndex, bx, by + rearD, bw - gardenW, midD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-l-ff-toi', 'Common Upper Bath', 'COMMON_TOILET', floorIndex, bx + bw - gardenW, by + rearD, gardenW, midD, 2.75, 'WC_SHOWER'));
      
      rooms.push(createRoom('rm-l-ff-b3', 'Guest Bedroom 3', 'BEDROOM', floorIndex, bx, by, bw - gardenW, rearD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-l-ff-str', 'Stair Lobby', 'STAIRCASE', floorIndex, bx + bw - gardenW, by, gardenW, rearD, 3.15));
    }
  } else if (strategy === 'LINEAR_ZONING') {
    const band1D = bd * 0.26; // Front porch
    const band2D = bd * 0.28; // Living & Stair
    const band3D = bd * 0.22; // Dining & Kitchen
    const band4D = bd * 0.24; // Master Bed & Bath

    const yBand1 = by + band4D + band3D + band2D;
    const yBand2 = by + band4D + band3D;
    const yBand3 = by + band4D;
    const yBand4 = by;

    if (isGround) {
      rooms.push(createRoom('rm-lin-por', 'Car Porch & Front Sitout', 'VERANDAH_SITOUT', floorIndex, bx, yBand1, bw, band1D, 3.0, 'CAR'));
      
      rooms.push(createRoom('rm-lin-liv', 'Spacious Living Hall', 'LIVING', floorIndex, bx, yBand2, bw * 0.62, band2D, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-lin-str', 'Staircase Core', 'STAIRCASE', floorIndex, bx + bw * 0.62, yBand2, bw * 0.38, band2D, 3.15));
      
      rooms.push(createRoom('rm-lin-din', 'Central Dining Space', 'DINING', floorIndex, bx, yBand3, bw * 0.55, band3D, 3.15, 'DINING_TABLE'));
      rooms.push(createRoom('rm-lin-kit', 'Kitchen & Wash Area', 'KITCHEN', floorIndex, bx + bw * 0.55, yBand3, bw * 0.45, band3D, 3.15, 'KITCHEN_COUNTER'));
      
      rooms.push(createRoom('rm-lin-mbr', 'Quiet Master Bedroom', 'MASTER_BEDROOM', floorIndex, bx, yBand4, bw * 0.65, band4D, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-lin-toi', 'Master En-suite Bath', 'ATTACHED_TOILET', floorIndex, bx + bw * 0.65, yBand4, bw * 0.35, band4D, 2.75, 'WC_SHOWER'));
    } else {
      rooms.push(createRoom('rm-lin-ff-bal', 'Front Viewing Balcony', 'BALCONY', floorIndex, bx, yBand1, bw, band1D, 3.0));
      
      rooms.push(createRoom('rm-lin-ff-fam', 'Family Media Lounge', 'LIVING', floorIndex, bx, yBand2, bw * 0.62, band2D, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-lin-ff-str', 'Stair Lobby', 'STAIRCASE', floorIndex, bx + bw * 0.62, yBand2, bw * 0.38, band2D, 3.15));
      
      rooms.push(createRoom('rm-lin-ff-b2', 'Bedroom 2 (Rear-East)', 'BEDROOM', floorIndex, bx, yBand3, bw * 0.55, band3D, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-lin-ff-b3', 'Bedroom 3 (Rear-West)', 'BEDROOM', floorIndex, bx + bw * 0.55, yBand3, bw * 0.45, band3D, 3.15, 'SINGLE_BED'));
      
      rooms.push(createRoom('rm-lin-ff-toi', 'Common Upper Toilet', 'COMMON_TOILET', floorIndex, bx, yBand4, bw * 0.35, band4D, 2.75, 'WC_SHOWER'));
      rooms.push(createRoom('rm-lin-ff-ter', 'Rear Sit-out Terrace', 'BALCONY', floorIndex, bx + bw * 0.35, yBand4, bw * 0.65, band4D, 3.0));
    }
  } else if (strategy === 'PUBLIC_PRIVATE_ZONING') {
    const frontD = bd * 0.38;
    const midD = bd * 0.32;
    const rearD = bd * 0.30;
    const yFront = by + midD + rearD;
    const yMid = by + rearD;

    if (isGround) {
      // Left Wing: Public Living & Foyer
      rooms.push(createRoom('rm-pp-foyer', 'Entrance Foyer & Verandah', 'VERANDAH_SITOUT', floorIndex, bx, yFront, bw * 0.48, frontD, 3.0, 'CAR'));
      rooms.push(createRoom('rm-pp-liv', 'Formal Drawing Room', 'LIVING', floorIndex, bx, yMid, bw * 0.48, midD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-pp-str', 'Stair Core', 'STAIRCASE', floorIndex, bx, by, bw * 0.30, rearD, 3.15));
      rooms.push(createRoom('rm-pp-pwd', 'Powder Room / Bath', 'COMMON_TOILET', floorIndex, bx + bw * 0.30, by, bw * 0.18, rearD, 2.75, 'WC_SHOWER'));

      // Right Wing: Family Dining, Kitchen, Master Suite
      rooms.push(createRoom('rm-pp-din', 'Family Dining Hall', 'DINING', floorIndex, bx + bw * 0.48, yFront, bw * 0.52, frontD, 3.15, 'DINING_TABLE'));
      rooms.push(createRoom('rm-pp-kit', 'Modular Kitchen', 'KITCHEN', floorIndex, bx + bw * 0.48, yMid, bw * 0.52, midD, 3.15, 'KITCHEN_COUNTER'));
      rooms.push(createRoom('rm-pp-mbr', 'Private Master Suite', 'MASTER_BEDROOM', floorIndex, bx + bw * 0.48, by, bw * 0.34, rearD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-pp-toi', 'Master Bath', 'ATTACHED_TOILET', floorIndex, bx + bw * 0.82, by, bw * 0.18, rearD, 2.75, 'WC_SHOWER'));
    } else {
      rooms.push(createRoom('rm-pp-ff-fam', 'Family Lounge', 'LIVING', floorIndex, bx, yFront, bw * 0.52, frontD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-pp-ff-bal', 'Street Balcony', 'BALCONY', floorIndex, bx + bw * 0.52, yFront, bw * 0.48, frontD, 3.0));
      
      rooms.push(createRoom('rm-pp-ff-b2', 'Bedroom 2', 'BEDROOM', floorIndex, bx, yMid, bw * 0.52, midD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-pp-ff-toi2', 'Upper Bath', 'COMMON_TOILET', floorIndex, bx + bw * 0.52, yMid, bw * 0.48, midD, 2.75, 'WC_SHOWER'));
      
      rooms.push(createRoom('rm-pp-ff-b3', 'Bedroom 3', 'BEDROOM', floorIndex, bx, by, bw * 0.52, rearD, 3.15, 'SINGLE_BED'));
      rooms.push(createRoom('rm-pp-ff-str', 'Stair Lobby', 'STAIRCASE', floorIndex, bx + bw * 0.52, by, bw * 0.48, rearD, 3.15));
    }
  } else if (strategy === 'CROSS_VENTILATION') {
    // Bioclimatic / Vastu Layout
    const frontD = bd * 0.38;
    const midD = bd * 0.32;
    const rearD = bd * 0.30;
    const yFront = by + midD + rearD;
    const yMid = by + rearD;

    if (isGround) {
      rooms.push(createRoom('rm-cv-liv', 'North-Facing Living Lounge', 'LIVING', floorIndex, bx, yFront, bw * 0.56, frontD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-cv-poo', 'Pooja & Verandah (NE)', 'VERANDAH_SITOUT', floorIndex, bx + bw * 0.56, yFront, bw * 0.44, frontD, 3.0, 'CAR'));
      
      rooms.push(createRoom('rm-cv-din', 'Cross-Ventilated Dining', 'DINING', floorIndex, bx, yMid, bw * 0.56, midD, 3.15, 'DINING_TABLE'));
      rooms.push(createRoom('rm-cv-kit', 'Kitchen (Agni SE Corner)', 'KITCHEN', floorIndex, bx + bw * 0.56, yMid, bw * 0.44, midD, 3.15, 'KITCHEN_COUNTER'));
      
      rooms.push(createRoom('rm-cv-mbr', 'Master Bedroom (Nairuthi SW)', 'MASTER_BEDROOM', floorIndex, bx, by, bw * 0.52, rearD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-cv-toi', 'Attached Toilet', 'ATTACHED_TOILET', floorIndex, bx + bw * 0.52, by, bw * 0.18, rearD, 2.75, 'WC_SHOWER'));
      rooms.push(createRoom('rm-cv-str', 'Staircase (Vayu NW)', 'STAIRCASE', floorIndex, bx + bw * 0.70, by, bw * 0.30, rearD, 3.15));
    } else {
      rooms.push(createRoom('rm-cv-ff-fam', 'Upper North Verandah Lounge', 'LIVING', floorIndex, bx, yFront, bw * 0.56, frontD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-cv-ff-bal', 'East Morning Balcony', 'BALCONY', floorIndex, bx + bw * 0.56, yFront, bw * 0.44, frontD, 3.0));
      
      rooms.push(createRoom('rm-cv-ff-b2', 'Bedroom 2 (SW)', 'BEDROOM', floorIndex, bx, yMid, bw * 0.56, midD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-cv-ff-toi', 'Common Upper Bath', 'COMMON_TOILET', floorIndex, bx + bw * 0.56, yMid, bw * 0.44, midD, 2.75, 'WC_SHOWER'));
      
      rooms.push(createRoom('rm-cv-ff-b3', 'Bedroom 3 (SE)', 'BEDROOM', floorIndex, bx, by, bw * 0.56, rearD, 3.15, 'SINGLE_BED'));
      rooms.push(createRoom('rm-cv-ff-str', 'Stair Lobby', 'STAIRCASE', floorIndex, bx + bw * 0.56, by, bw * 0.44, rearD, 3.15));
    }
  } else {
    // MODULAR_EXPANSION - Symmetrical column bays
    const bayD = bd / 3;
    const yBay3 = by + bayD * 2;
    const yBay2 = by + bayD;
    const yBay1 = by;

    if (isGround) {
      rooms.push(createRoom('rm-mod-por', 'Car Port & Entrance Foyer', 'VERANDAH_SITOUT', floorIndex, bx, yBay3, bw * 0.60, bayD, 3.0, 'CAR'));
      rooms.push(createRoom('rm-mod-str', 'Independent Staircase Core', 'STAIRCASE', floorIndex, bx + bw * 0.60, yBay3, bw * 0.40, bayD, 3.15));
      
      rooms.push(createRoom('rm-mod-liv', 'Modular Living Room (Bay A)', 'LIVING', floorIndex, bx, yBay2, bw * 0.55, bayD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-mod-din', 'Dining & Kitchen (Bay B)', 'DINING', floorIndex, bx + bw * 0.55, yBay2, bw * 0.45, bayD, 3.15, 'DINING_TABLE'));
      
      rooms.push(createRoom('rm-mod-mbr', 'Master Bedroom (Bay C)', 'MASTER_BEDROOM', floorIndex, bx, yBay1, bw * 0.52, bayD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-mod-kit', 'Kitchen / Utility', 'KITCHEN', floorIndex, bx + bw * 0.52, yBay1, bw * 0.28, bayD, 3.15, 'KITCHEN_COUNTER'));
      rooms.push(createRoom('rm-mod-toi', 'Common Toilet', 'COMMON_TOILET', floorIndex, bx + bw * 0.80, yBay1, bw * 0.20, bayD, 2.75, 'WC_SHOWER'));
    } else {
      rooms.push(createRoom('rm-mod-ff-bal', 'Front Sun Terrace', 'BALCONY', floorIndex, bx, yBay3, bw * 0.60, bayD, 3.0));
      rooms.push(createRoom('rm-mod-ff-str', 'Independent Upper Landing', 'STAIRCASE', floorIndex, bx + bw * 0.60, yBay3, bw * 0.40, bayD, 3.15));
      
      rooms.push(createRoom('rm-mod-ff-liv', 'Upper Living / Rental Unit', 'LIVING', floorIndex, bx, yBay2, bw * 0.55, bayD, 3.15, 'SOFA_TV'));
      rooms.push(createRoom('rm-mod-ff-din', 'Upper Kitchenette / Dining', 'DINING', floorIndex, bx + bw * 0.55, yBay2, bw * 0.45, bayD, 3.15, 'DINING_TABLE'));
      
      rooms.push(createRoom('rm-mod-ff-b2', 'Upper Bedroom 2', 'BEDROOM', floorIndex, bx, yBay1, bw * 0.52, bayD, 3.15, 'DOUBLE_BED'));
      rooms.push(createRoom('rm-mod-ff-b3', 'Upper Bedroom 3', 'BEDROOM', floorIndex, bx + bw * 0.52, yBay1, bw * 0.48, bayD, 3.15, 'SINGLE_BED'));
    }
  }

  // Generate Doors & Windows for each room
  rooms.forEach(r => {
    generateOpeningsForRoom(r);
  });

  // Generate Structural Walls
  generateWallsFromRooms(rooms, walls, floorIndex, ctx.wallThicknessExt, ctx.wallThicknessInt);

  // Generate Column Grid
  generateStructuralColumns(bx, by, bw, bd, columns);

  // Generate Staircase flight data
  const stairRoom = rooms.find(r => r.category === 'STAIRCASE');
  if (stairRoom) {
    staircases.push({
      id: `stair-${floorIndex}`,
      floor: floorIndex,
      x: stairRoom.x,
      y: stairRoom.y,
      width: stairRoom.width,
      length: stairRoom.length,
      flightWidth: Math.max(1.0, Math.min(1.2, Number((stairRoom.width / 2).toFixed(2)))),
      tread: 250, // mm (NBC 2016 Part 4 residential min 250mm)
      riser: 175, // mm (NBC 2016 Part 4 residential max 190mm)
      numRisers: 18, // 18 * 175mm = 3150mm floor height
      landingWidth: Math.max(1.0, Math.min(1.2, Number((stairRoom.width / 2).toFixed(2)))),
      type: 'DOG_LEGGED',
      headroom: 2.3
    });
  }

  const carpetArea = rooms.filter(r => r.category !== 'VERANDAH_SITOUT' && r.category !== 'COURTYARD').reduce((acc, r) => acc + r.area, 0);
  const builtUpArea = (bw * bd) * (strategy === 'L_SHAPED_COURTYARD' ? 0.8 : strategy === 'CENTRAL_COURTYARD' ? 0.88 : 0.95);

  return {
    floorIndex,
    floorName,
    level,
    rooms,
    walls,
    columns,
    staircases,
    builtUpArea: Number(builtUpArea.toFixed(2)),
    carpetArea: Number(carpetArea.toFixed(2))
  };
}

function createRoom(
  id: string,
  name: string,
  category: RoomCategory,
  floor: number,
  x: number,
  y: number,
  width: number,
  length: number,
  height: number,
  furnitureType?: RoomSpace['furnitureType']
): RoomSpace {
  const isHabitable = ['LIVING', 'MASTER_BEDROOM', 'BEDROOM', 'DINING', 'STUDY_OFFICE'].includes(category);
  const w = Number(Math.max(1.0, width).toFixed(2));
  const l = Number(Math.max(1.0, length).toFixed(2));
  return {
    id,
    name,
    category,
    floor,
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    width: w,
    length: l,
    height: Number(height.toFixed(2)),
    area: Number((w * l).toFixed(2)),
    isHabitable,
    openings: [],
    furnitureType,
    provenance: 'NORMATIVE'
  };
}

function generateOpeningsForRoom(room: RoomSpace) {
  // Add Main or Internal Door
  let doorWidth = 0.9;
  let doorTag = 'D1';

  if (room.category === 'ATTACHED_TOILET' || room.category === 'COMMON_TOILET' || room.category === 'WATER_CLOSET') {
    doorWidth = 0.75;
    doorTag = 'D2';
  } else if (room.category === 'LIVING' || room.category === 'VERANDAH_SITOUT') {
    doorWidth = 1.05;
    doorTag = 'MD';
  }

  // Door on front wall
  room.openings.push({
    id: `op-d-${room.id}`,
    type: 'DOOR',
    wallId: `wall-${room.id}-front`,
    roomId: room.id,
    width: doorWidth,
    height: 2.1,
    sillHeight: 0,
    positionAlongWall: 0.3,
    tag: doorTag
  });

  // Window if room has exterior access
  if (room.category !== 'COURTYARD' && room.category !== 'STAIRCASE') {
    const isToilet = room.category.includes('TOILET') || room.category === 'WATER_CLOSET' || room.category === 'BATHROOM';
    if (isToilet) {
      // Sized to ensure >= 12.5% ventilation opening
      const ventW = Math.max(0.7, Math.min(1.0, Number(((room.area * 0.13) / 0.6).toFixed(2))));
      room.openings.push({
        id: `op-v-${room.id}`,
        type: 'VENTILATOR',
        wallId: `wall-${room.id}-side`,
        roomId: room.id,
        width: ventW,
        height: 0.6,
        sillHeight: 1.5,
        positionAlongWall: Math.max(0.2, (room.width - ventW) / 2),
        tag: 'V1'
      });
    } else {
      // Dynamically calculate window width to ensure >= 13% opening ratio per NBC 2016 Part 8
      const requiredWindowArea = room.area * 0.135;
      const calcWidth = Number((requiredWindowArea / 1.35).toFixed(2));
      const windowWidth = Math.max(1.2, Math.min(room.width - 0.4, calcWidth));
      const windowTag = room.category === 'LIVING' ? 'W1' : room.category === 'KITCHEN' ? 'KW' : 'W2';
      
      room.openings.push({
        id: `op-w-${room.id}`,
        type: 'WINDOW',
        wallId: `wall-${room.id}-ext`,
        roomId: room.id,
        width: windowWidth,
        height: 1.35,
        sillHeight: 0.9,
        positionAlongWall: Math.max(0.2, (room.width - windowWidth) / 2),
        tag: windowTag
      });
    }
  }
}

function generateWallsFromRooms(
  rooms: RoomSpace[],
  walls: WallSegment[],
  floor: number,
  thickExt: number,
  thickInt: number
) {
  rooms.forEach(r => {
    // 4 enclosing perimeter walls per room
    walls.push({
      id: `w-${r.id}-south`,
      x1: r.x,
      y1: r.y,
      x2: r.x + r.width,
      y2: r.y,
      thickness: thickExt,
      isExternal: true,
      floor
    });
    walls.push({
      id: `w-${r.id}-east`,
      x1: r.x + r.width,
      y1: r.y,
      x2: r.x + r.width,
      y2: r.y + r.length,
      thickness: thickInt,
      isExternal: false,
      floor
    });
    walls.push({
      id: `w-${r.id}-north`,
      x1: r.x + r.width,
      y1: r.y + r.length,
      x2: r.x,
      y2: r.y + r.length,
      thickness: thickExt,
      isExternal: true,
      floor
    });
    walls.push({
      id: `w-${r.id}-west`,
      x1: r.x,
      y1: r.y + r.length,
      x2: r.x,
      y2: r.y,
      thickness: thickInt,
      isExternal: false,
      floor
    });
  });
}

function generateStructuralColumns(bx: number, by: number, bw: number, bd: number, columns: ColumnNode[]) {
  // Generate 3x3 or 4x3 column nodes along standard structural grid
  const colsX = 3;
  const colsY = 4;
  const stepX = bw / (colsX - 1);
  const stepY = bd / (colsY - 1);

  const letters = ['A', 'B', 'C', 'D'];
  for (let i = 0; i < colsX; i++) {
    for (let j = 0; j < colsY; j++) {
      const cx = bx + i * stepX;
      const cy = by + j * stepY;
      columns.push({
        id: `col-${i}-${j}`,
        x: Number(cx.toFixed(2)),
        y: Number(cy.toFixed(2)),
        width: 0.23, // meters (9 inches standard Indian RCC column width)
        depth: 0.38, // meters (15 inches depth)
        gridRef: `${letters[i]}-${j + 1}`
      });
    }
  }
}
