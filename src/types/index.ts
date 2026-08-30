/**
 * Indian Building Design System (IBDS) - Core Types & Definitions
 * Strict adherence to NBC 2016 (SP 7:2016) & Indian Standards (IS 456, IS 1893, IS 875, IS 1905)
 */

export type ProvenanceBadge =
  | 'NORMATIVE'         // Directly supported by an applicable Indian code or bylaw
  | 'DERIVED'           // Mathematically / calculationally derived from normative inputs
  | 'TYPICAL'           // Industry convention, never presented as mandatory
  | 'USER_DEFINED'      // Configured or customized by user
  | 'ENGINEER_VERIFIED' // Requires professional structural / civil engineering calculation
  | 'LOCAL_RULE';       // Local municipal / development authority bylaw

export type SeverityLevel =
  | 'CRITICAL'                // Blocks final export
  | 'ERROR'                   // Non-compliant with code
  | 'WARNING'                 // Sub-optimal or variance requiring acknowledgment
  | 'INFO'                    // Helpful planning recommendation
  | 'REQUIRES_INPUT'          // Engineering or site data missing
  | 'CONFLICT_REQUIRES_REVIEW';// Conflict between state bylaw and national model code

export type BuildingOccupancy =
  | 'RESIDENTIAL_A1' // Single-family detached / villa
  | 'RESIDENTIAL_A2' // Row houses / semi-detached
  | 'RESIDENTIAL_A3' // Multi-family / low-rise apartments
  | 'COMMERCIAL'     // Shops / Offices / Clinics
  | 'MIXED_USE';     // Commercial Ground + Residential Upper

export type StructuralSystem =
  | 'RCC_FRAMED'              // Reinforced Concrete Column-Beam Frame (IS 456:2000)
  | 'LOAD_BEARING_MASONRY'    // Unreinforced / Reinforced Masonry (IS 1905:1987)
  | 'CONFINED_MASONRY'        // Confined Masonry System
  | 'STEEL_CONCRETE_COMPOSITE';// Structural Steel Frame with Deck

export type WallMaterial =
  | 'AAC_BLOCKS'        // Autoclaved Aerated Concrete blocks (200mm ext, 100mm int)
  | 'FLY_ASH_BRICK'     // Fly ash lime bricks (230mm ext, 115mm int)
  | 'BURNT_CLAY_BRICK'  // Traditional red clay bricks (230mm ext, 115mm int)
  | 'SOLID_CONCRETE_BLOCK'; // Concrete masonry units (200mm ext, 100mm int)

export type SeismicZone = 'ZONE_II' | 'ZONE_III' | 'ZONE_IV' | 'ZONE_V'; // IS 1893:2016
export type WindZone = 'ZONE_33' | 'ZONE_39' | 'ZONE_44' | 'ZONE_47' | 'ZONE_50' | 'ZONE_55'; // Basic wind speed Vb (m/s) IS 875 (Part 3)
export type ClimateZone = 'HOT_AND_DRY' | 'WARM_AND_HUMID' | 'COMPOSITE' | 'TEMPERATE' | 'COLD';
export type SoilType = 'ROCK_HARD' | 'MEDIUM_STIFF_CLAY' | 'SOFT_CLAY' | 'COARSE_SAND' | 'FINE_SAND_SILT';

export type RoadOrientation = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST' | 'NORTH_EAST' | 'NORTH_WEST' | 'SOUTH_EAST' | 'SOUTH_WEST';

export interface Setbacks {
  front: number; // in meters
  rear: number;
  left: number;
  right: number;
}

export interface SitePlot {
  width: number;       // in meters
  depth: number;       // in meters
  roadWidth: number;   // in meters (affects permissible height & setbacks under bylaws)
  roadSide: RoadOrientation;
  northAngle?: number;  // degrees from vertical (0 = North up)
  northAngleDegrees?: number;
  setbacks: Setbacks;
  shape?: 'RECTANGULAR' | 'TRAPEZOIDAL' | 'CORNER_PLOT';
  soilType: SoilType;
  sbc: number;         // Safe Bearing Capacity in kN/m2 (e.g. 150-250)
  groundwaterDepth: number; // in meters below ground level
  floodProne?: boolean;
  hasSoilReport: boolean;
}

export interface LocationAuthority {
  state: string;
  district: string;
  authorityName: string; // e.g. "BBMP (Bangalore)", "DDA (Delhi)", "MCGM (Mumbai)", "KMBR (Kerala)", "DTCP (Tamil Nadu)"
  isUrban: boolean;
  bylawVersion: string;
  permissibleFAR: number;
  maxGroundCoveragePercent: number;
  maxHeight: number; // meters
}

export type RoomCategory =
  | 'LIVING'
  | 'MASTER_BEDROOM'
  | 'BEDROOM'
  | 'KITCHEN'
  | 'DINING'
  | 'POOJA'
  | 'ATTACHED_TOILET'
  | 'COMMON_TOILET'
  | 'BATHROOM'
  | 'WATER_CLOSET'
  | 'UTILITY_WASH'
  | 'VERANDAH_SITOUT'
  | 'BALCONY'
  | 'STAIRCASE'
  | 'PARKING_PORCH'
  | 'CORRIDOR'
  | 'COURTYARD'
  | 'STUDY_OFFICE'
  | 'STORE_ROOM'
  | 'SERVICE_SHAFT';

export interface RoomRequirement {
  id: string;
  name: string;
  category: RoomCategory;
  floor: number; // 0 = Ground, 1 = First, etc.
  targetArea: number; // m2
  minWidth: number; // meters
  minHeight: number; // meters (NBC 2016 min 2.75m habitable, 2.4m for bath/kitchen)
  hasAttachedToilet: boolean;
  preferredOrientation?: RoadOrientation;
  requiresVentilation: boolean;
  count: number;
}

export interface Opening {
  id: string;
  type: 'DOOR' | 'WINDOW' | 'VENTILATOR' | 'ARCH_OPENING';
  wallId: string;
  roomId: string;
  width: number;  // meters (e.g. 0.9m main door, 1.2m window)
  height: number; // meters (e.g. 2.1m door, 1.2m window, 0.6m vent)
  sillHeight: number; // meters from floor (0 for door, 0.9m for window, 1.5m for vent)
  positionAlongWall: number; // offset in meters from start of wall
  tag: string; // 'D1', 'D2', 'W1', 'W2', 'V1'
}

export interface RoomSpace {
  id: string;
  name: string;
  category: RoomCategory;
  floor: number;
  x: number; // meters from plot origin
  y: number; // meters
  width: number; // meters
  length: number; // meters
  height: number; // ceiling height in meters
  area: number; // width * length
  isHabitable: boolean;
  openings: Opening[];
  furnitureType?: 'SOFA_TV' | 'DOUBLE_BED' | 'SINGLE_BED' | 'DINING_TABLE' | 'KITCHEN_COUNTER' | 'WC_SHOWER' | 'POOJA_MANDIR' | 'CAR';
  provenance: ProvenanceBadge;
  userOverridden?: boolean;
}

export interface WallSegment {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness: number; // meters (0.20m, 0.23m, 0.115m)
  isExternal: boolean;
  floor: number;
}

export interface ColumnNode {
  id: string;
  x: number;
  y: number;
  width: number;  // meters (e.g. 0.23 x 0.45m)
  depth: number;
  gridRef: string; // e.g. "A-1", "B-2"
}

export interface StaircaseData {
  id: string;
  floor: number;
  x: number;
  y: number;
  width: number; // total width of stairwell (e.g. 2.1m)
  length: number; // total length (e.g. 3.2m)
  flightWidth: number; // width of flight (min 1.0m per NBC Part 4)
  tread: number; // mm (min 250mm residential, NBC Part 4 Cl 4.4.2.4.3.4)
  riser: number; // mm (max 190mm residential, NBC Part 4)
  numRisers: number;
  landingWidth: number; // min equal to flight width
  type: 'DOG_LEGGED' | 'OPEN_WELL' | 'STRAIGHT';
  headroom: number; // min 2.2m per NBC
}

export interface FloorPlan {
  floorIndex: number;
  floorName: string; // "Ground Floor Plan", "First Floor Plan", "Roof / Terrace Plan"
  level: number; // 0.00, +3.15m, +6.30m
  rooms: RoomSpace[];
  walls: WallSegment[];
  columns: ColumnNode[];
  staircases: StaircaseData[];
  builtUpArea: number; // m2
  carpetArea: number;  // m2
}

export type ConceptStrategy =
  | 'COMPACT_RECTANGULAR'      // 1. Compact rectangular / core-efficient plan
  | 'LINEAR_ZONING'            // 2. Linear zoning plan
  | 'L_SHAPED_COURTYARD'       // 3. L-shaped courtyard / side-court plan
  | 'CENTRAL_COURTYARD'        // 4. Central courtyard plan (Brahmastana / traditional)
  | 'PUBLIC_PRIVATE_ZONING'    // 5. Front-public / private-rear zoning plan
  | 'CROSS_VENTILATION'        // 6. Cross-ventilation / orientation-optimised plan
  | 'MODULAR_EXPANSION';       // 7. Future-expansion / modular-grid plan

export interface ConceptScore {
  overall: number;             // 0 - 100
  complianceScore: number;     // NBC & local bylaw adherence
  areaEfficiency: number;      // Carpet-to-built-up ratio
  circulationEfficiency: number;// Low corridor wastage
  daylightVentilation: number; // Window area & cross flow
  structuralRegularity: number;// Grid alignment & simplicity
  futureFlexibility: number;   // Expansion ease
  vastuOrientation: number;    // Traditional Indian sun/wind orientation
}

export interface DesignVariant {
  id: string;
  strategy: ConceptStrategy;
  title: string;
  shortTagline: string;
  planningLogic: string;
  strengths: string[];
  tradeOffs: string[];
  floors: FloorPlan[];
  scores: ConceptScore;
  groundCoveragePercent: number;
  totalBuiltUpArea: number;
  totalCarpetArea: number;
  efficiencyPercent: number;
  estimatedCostMinLakhs: number;
  estimatedCostMaxLakhs: number;
}

export interface RuleReference {
  codeId: string; // e.g. "NBC 2016", "IS 456:2000", "IS 1893:2016", "BBMP Bylaws 2020"
  edition: string;
  partOrSection: string;
  clause: string;
  tableOrFigure?: string;
  sourceTextExcerpt: string;
  jurisdiction: string;
  verificationStatus: 'AUTHORITATIVE_BIS' | 'STATUTORY_BYLAW' | 'DERIVED_FORMULA';
}

export interface ValidationFinding {
  id: string;
  severity: SeverityLevel;
  category: 'GEOMETRY' | 'NBC_PLANNING' | 'FIRE_SAFETY' | 'STRUCTURAL_INPUT' | 'LIGHT_VENT' | 'LOCAL_BYLAW' | 'SERVICES';
  elementId?: string;
  elementName?: string;
  parameter: string;
  actualValue: string | number;
  requiredCondition: string;
  ruleReference: RuleReference;
  reason: string;
  suggestedAction: string;
  userOverrideAllowed: boolean;
  acknowledged?: boolean;
  professionalReviewRequired: boolean;
}

export interface ProjectAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  fieldChanged: string;
  oldValue: string;
  newValue: string;
  reason: string;
}

export interface ProjectRevisionEntry {
  id: string;
  version: string;
  timestamp: string;
  author: string;
  description: string;
}

export interface ProjectData {
  id: string;
  name: string;
  clientName: string;
  architectName?: string;
  customFilePrefix: string;
  revision: string | number;
  date?: string;
  status?: 'PRELIMINARY' | 'FOR_REVIEW' | 'ENGINEER_VERIFIED' | 'APPROVAL_SUBMISSION';
  createdAt?: string;
  updatedAt?: string;
  occupancy: BuildingOccupancy;
  structuralSystem: StructuralSystem;
  wallMaterial: WallMaterial;
  numFloors: number;
  floorToFloorHeight: number; // meters (e.g. 3.05m or 3.15m)
  site: SitePlot;
  location: LocationAuthority;
  seismicZone: SeismicZone;
  windZone?: WindZone;
  climateZone: ClimateZone;
  roomRequirements: RoomRequirement[];
  variants: DesignVariant[];
  selectedVariantId: string;
  activeFloorIndex?: number;
  customizedVariant?: DesignVariant;
  validationFindings: ValidationFinding[];
  revisions?: ProjectRevisionEntry[];
  auditHistory?: ProjectAuditEntry[];
}
