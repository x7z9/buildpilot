/**
 * Indian Building Codes & Rules Registry
 * Authoritative Indian Standards (NBC 2016 / SP 7:2016, IS 456, IS 1893, IS 875, IS 1905)
 * and State Municipal Bylaws (BBMP, DDA, MCGM, KMBR, DTCP, HMDA).
 */

import { LocationAuthority, ProvenanceBadge, RuleReference, SeverityLevel } from '../types';

export interface CodeRuleDefinition {
  codeId: string;
  codeTitle: string;
  edition: string;
  part: string;
  clause: string;
  table?: string;
  figure?: string;
  category: 'DEVELOPMENT_CONTROL' | 'GENERAL_BUILDING' | 'FIRE_SAFETY' | 'STRUCTURAL' | 'LIGHT_VENT' | 'PLUMBING_SERVICES';
  parameter: string;
  minValue?: number;
  maxValue?: number;
  unit: string;
  description: string;
  provenance: ProvenanceBadge;
  severity: SeverityLevel;
  statutorySource: string;
  notes: string;
}

export const AUTHORITATIVE_INDIAN_CODES: CodeRuleDefinition[] = [
  // NBC 2016 Part 3 Clause 12: General Building Requirements - Habitable Rooms
  {
    codeId: 'NBC-2016-P3-12.2',
    codeTitle: 'National Building Code of India 2016 - Part 3: Development Control & General Building Requirements',
    edition: '2016 (Third Revision)',
    part: 'Part 3',
    clause: '12.2.1',
    category: 'GENERAL_BUILDING',
    parameter: 'HABITABLE_ROOM_MIN_AREA',
    minValue: 9.5,
    unit: 'm²',
    description: 'No habitable room shall have a floor area of less than 9.5 m² in case of single room occupancy.',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'Bureau of Indian Standards (BIS) SP 7:2016 Part 3 Cl 12.2.1',
    notes: 'In multi-room dwellings, secondary bedroom min area is 7.5 m² (with width min 2.1m).'
  },
  {
    codeId: 'NBC-2016-P3-12.2.2',
    codeTitle: 'National Building Code of India 2016 - Part 3',
    edition: '2016',
    part: 'Part 3',
    clause: '12.2.2',
    category: 'GENERAL_BUILDING',
    parameter: 'HABITABLE_ROOM_MIN_WIDTH',
    minValue: 2.4,
    unit: 'm',
    description: 'The minimum clear width of any habitable room shall be not less than 2.4 m.',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 3 Cl 12.2.2',
    notes: 'For single room tenements in special housing schemes, 2.1m minimum is permitted.'
  },
  {
    codeId: 'NBC-2016-P3-12.2.3',
    codeTitle: 'National Building Code of India 2016 - Part 3',
    edition: '2016',
    part: 'Part 3',
    clause: '12.2.3',
    category: 'GENERAL_BUILDING',
    parameter: 'HABITABLE_ROOM_MIN_HEIGHT',
    minValue: 2.75,
    unit: 'm',
    description: 'The minimum clear ceiling height of all habitable rooms shall be 2.75 m measured from finished floor to underside of slab/beam.',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 3 Cl 12.2.3',
    notes: 'For air-conditioned rooms, clear height may be reduced to 2.4 m.'
  },

  // Kitchens - NBC 2016 Part 3 Cl 12.3
  {
    codeId: 'NBC-2016-P3-12.3.1',
    codeTitle: 'National Building Code of India 2016 - Part 3',
    edition: '2016',
    part: 'Part 3',
    clause: '12.3.1',
    category: 'GENERAL_BUILDING',
    parameter: 'KITCHEN_MIN_AREA',
    minValue: 5.0,
    unit: 'm²',
    description: 'The floor area of a kitchen where separate dining is provided shall not be less than 5.0 m².',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 3 Cl 12.3.1',
    notes: 'Where dining space is combined with kitchen, minimum kitchen area shall be 7.5 m².'
  },
  {
    codeId: 'NBC-2016-P3-12.3.2',
    codeTitle: 'National Building Code of India 2016 - Part 3',
    edition: '2016',
    part: 'Part 3',
    clause: '12.3.2',
    category: 'GENERAL_BUILDING',
    parameter: 'KITCHEN_MIN_WIDTH',
    minValue: 1.8,
    unit: 'm',
    description: 'The minimum clear width of a kitchen shall be not less than 1.8 m.',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 3 Cl 12.3.2',
    notes: 'Counter width typical 0.6m leaving clear passage of >= 1.2m.'
  },
  {
    codeId: 'NBC-2016-P3-12.3.3',
    codeTitle: 'National Building Code of India 2016 - Part 3',
    edition: '2016',
    part: 'Part 3',
    clause: '12.3.3',
    category: 'GENERAL_BUILDING',
    parameter: 'KITCHEN_MIN_HEIGHT',
    minValue: 2.75,
    unit: 'm',
    description: 'The minimum clear height of a kitchen shall be 2.75 m.',
    provenance: 'NORMATIVE',
    severity: 'WARNING',
    statutorySource: 'BIS NBC 2016 Part 3 Cl 12.3.3',
    notes: 'May be 2.6m where mechanical exhaust is provided.'
  },

  // Bathrooms & Water Closets - NBC 2016 Part 3 Cl 12.4
  {
    codeId: 'NBC-2016-P3-12.4.1A',
    codeTitle: 'National Building Code of India 2016 - Part 3',
    edition: '2016',
    part: 'Part 3',
    clause: '12.4.1 (a)',
    category: 'GENERAL_BUILDING',
    parameter: 'BATHROOM_ONLY_MIN_AREA',
    minValue: 1.8,
    unit: 'm²',
    description: 'Independent bathroom (without WC) shall have a minimum floor area of 1.8 m² with width >= 1.2 m.',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 3 Cl 12.4.1',
    notes: 'Minimum width 1.2 m.'
  },
  {
    codeId: 'NBC-2016-P3-12.4.1B',
    codeTitle: 'National Building Code of India 2016 - Part 3',
    edition: '2016',
    part: 'Part 3',
    clause: '12.4.1 (b)',
    category: 'GENERAL_BUILDING',
    parameter: 'WC_ONLY_MIN_AREA',
    minValue: 1.1,
    unit: 'm²',
    description: 'Independent water closet (WC) shall have a minimum floor area of 1.1 m² with width >= 0.9 m.',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 3 Cl 12.4.1',
    notes: 'Minimum width 0.9 m.'
  },
  {
    codeId: 'NBC-2016-P3-12.4.1C',
    codeTitle: 'National Building Code of India 2016 - Part 3',
    edition: '2016',
    part: 'Part 3',
    clause: '12.4.1 (c)',
    category: 'GENERAL_BUILDING',
    parameter: 'COMBINED_TOILET_MIN_AREA',
    minValue: 2.8,
    unit: 'm²',
    description: 'Combined bath and water closet (attached/common toilet) shall have minimum area of 2.8 m² with width >= 1.2 m.',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 3 Cl 12.4.1',
    notes: 'Minimum width 1.2 m.'
  },
  {
    codeId: 'NBC-2016-P3-12.4.2',
    codeTitle: 'National Building Code of India 2016 - Part 3',
    edition: '2016',
    part: 'Part 3',
    clause: '12.4.2',
    category: 'GENERAL_BUILDING',
    parameter: 'BATHROOM_MIN_HEIGHT',
    minValue: 2.1,
    unit: 'm',
    description: 'The clear height of bathroom or water closet shall not be less than 2.1 m.',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 3 Cl 12.4.2',
    notes: 'False ceiling / sunken slab pipe encasement must maintain 2.1m clear.'
  },

  // Ventilation & Daylight - NBC 2016 Part 8 Section 1
  {
    codeId: 'NBC-2016-P8-S1-4.2',
    codeTitle: 'National Building Code of India 2016 - Part 8: Building Services, Section 1: Lighting and Natural Ventilation',
    edition: '2016',
    part: 'Part 8 Sec 1',
    clause: '4.2.1',
    category: 'LIGHT_VENT',
    parameter: 'NATURAL_VENTILATION_WINDOW_RATIO',
    minValue: 10.0,
    unit: '%',
    description: 'Every habitable room shall have opening area (windows/doors/ventilators) to external air not less than 1/10th (10%) of floor area in composite/dry zones and 1/8th (12.5%) in hot-humid zones.',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 8 Sec 1 Cl 4.2.1 & Part 3 Cl 12.16',
    notes: 'Openings directly facing interior courtyards or open-to-sky verandas count.'
  },

  // Stairs & Egress - NBC 2016 Part 4 & Part 3 Cl 12.18
  {
    codeId: 'NBC-2016-P4-4.4.2.4',
    codeTitle: 'National Building Code of India 2016 - Part 4: Fire and Life Safety',
    edition: '2016',
    part: 'Part 4',
    clause: '4.4.2.4.3.1',
    category: 'FIRE_SAFETY',
    parameter: 'STAIRCASE_MIN_FLIGHT_WIDTH',
    minValue: 1.0,
    unit: 'm',
    description: 'Minimum clear flight width for residential buildings (Group A) shall be 1.0 m (1.25m for Group A3/A4 apartments).',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 4 Table 5 & Part 3 Cl 12.18',
    notes: 'Handrails projecting up to 90mm are permitted without reducing clear width.'
  },
  {
    codeId: 'NBC-2016-P4-TREAD_MIN',
    codeTitle: 'National Building Code of India 2016 - Part 4',
    edition: '2016',
    part: 'Part 4',
    clause: '4.4.2.4.3.4',
    category: 'FIRE_SAFETY',
    parameter: 'STAIR_TREAD_MIN',
    minValue: 250,
    unit: 'mm',
    description: 'Minimum clear tread without nosing shall be 250 mm for residential buildings (300 mm for other occupancies).',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 4 Table 6',
    notes: '2R + T formula ideally between 550mm and 650mm.'
  },
  {
    codeId: 'NBC-2016-P4-RISER_MAX',
    codeTitle: 'National Building Code of India 2016 - Part 4',
    edition: '2016',
    part: 'Part 4',
    clause: '4.4.2.4.3.4',
    category: 'FIRE_SAFETY',
    parameter: 'STAIR_RISER_MAX',
    maxValue: 190,
    unit: 'mm',
    description: 'Maximum height of riser shall be 190 mm for residential buildings (150 mm for public/assembly buildings).',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 4 Table 6',
    notes: '150mm - 175mm recommended for elder accessibility.'
  },
  {
    codeId: 'NBC-2016-P4-HEADROOM',
    codeTitle: 'National Building Code of India 2016 - Part 4',
    edition: '2016',
    part: 'Part 4',
    clause: '4.4.2.4.3.5',
    category: 'FIRE_SAFETY',
    parameter: 'STAIR_HEADROOM_MIN',
    minValue: 2.2,
    unit: 'm',
    description: 'The minimum clear headroom in any staircase flight or landing shall be not less than 2.2 m.',
    provenance: 'NORMATIVE',
    severity: 'ERROR',
    statutorySource: 'BIS NBC 2016 Part 4 Cl 4.4.2.4.3.5',
    notes: 'Measured vertically from the pitch line to any overhead obstruction.'
  },

  // Structural Codes & Professional Safety Bounds
  {
    codeId: 'IS-456-2000-CL5',
    codeTitle: 'IS 456:2000 - Plain and Reinforced Concrete - Code of Practice',
    edition: '2000 (Fourth Revision, Reaffirmed 2021)',
    part: 'Section 2',
    clause: '5.1 & Table 2',
    category: 'STRUCTURAL',
    parameter: 'MIN_CONCRETE_GRADE',
    minValue: 20, // M20
    unit: 'MPa',
    description: 'Minimum grade of reinforced concrete for structural members shall be M20 for mild exposure, M25 for moderate.',
    provenance: 'ENGINEER_VERIFIED',
    severity: 'WARNING',
    statutorySource: 'Bureau of Indian Standards IS 456:2000 Table 2',
    notes: 'Structural member sizes, rebar percentage and footing sizes depend on structural calculations and site soil SBC.'
  },
  {
    codeId: 'IS-1893-2016-SEISMIC',
    codeTitle: 'IS 1893 (Part 1): 2016 - Criteria for Earthquake Resistant Design of Structures',
    edition: '2016 (Sixth Revision)',
    part: 'Part 1',
    clause: '7.1',
    category: 'STRUCTURAL',
    parameter: 'SEISMIC_PLAN_REGULARITY',
    unit: 'ratio',
    description: 'Structures should have regular shapes in plan and elevation without extreme re-entrant corners or torsional irregularity.',
    provenance: 'ENGINEER_VERIFIED',
    severity: 'WARNING',
    statutorySource: 'BIS IS 1893 (Part 1):2016 Clause 7.1',
    notes: 'Re-entrant corners with projection > 15% require structural modeling of diaphragm stress.'
  }
];

export interface AuthorityPreset {
  authorityName: string;
  state: string;
  district: string;
  bylawVersion: string;
  defaultFAR: number;
  maxGroundCoveragePercent: number;
  setbackFormula: (plotAreaM2: number, roadWidthM: number) => { front: number; rear: number; left: number; right: number };
}

export const STATE_AUTHORITY_PRESETS: Record<string, AuthorityPreset> = {
  'BBMP_BANGALORE': {
    authorityName: 'Bruhat Bengaluru Mahanagara Palike (BBMP)',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    bylawVersion: 'BBMP Revised Master Plan & Zonal Regulations',
    defaultFAR: 1.75,
    maxGroundCoveragePercent: 65,
    setbackFormula: (plotArea, roadWidth) => {
      if (plotArea <= 120) return { front: 1.0, rear: 1.0, left: 1.0, right: 1.0 };
      if (plotArea <= 240) return { front: 2.0, rear: 1.5, left: 1.0, right: 1.0 };
      return { front: 3.0, rear: 2.0, left: 1.5, right: 1.5 };
    }
  },
  'DDA_DELHI': {
    authorityName: 'Delhi Development Authority (DDA)',
    state: 'Delhi (NCT)',
    district: 'Delhi',
    bylawVersion: 'Unified Building Bye-Laws for Delhi (UBBL 2016)',
    defaultFAR: 2.0,
    maxGroundCoveragePercent: 66,
    setbackFormula: (plotArea, roadWidth) => {
      if (plotArea <= 100) return { front: 1.5, rear: 1.0, left: 0.0, right: 0.0 };
      if (plotArea <= 250) return { front: 3.0, rear: 1.5, left: 1.0, right: 0.0 };
      return { front: 3.5, rear: 2.0, left: 2.0, right: 2.0 };
    }
  },
  'MCGM_MUMBAI': {
    authorityName: 'Municipal Corporation of Greater Mumbai (MCGM / BMC)',
    state: 'Maharashtra',
    district: 'Mumbai Suburban',
    bylawVersion: 'DCPR-2034',
    defaultFAR: 1.5,
    maxGroundCoveragePercent: 50,
    setbackFormula: (plotArea, roadWidth) => {
      return { front: 3.0, rear: 2.25, left: 1.5, right: 1.5 };
    }
  },
  'DTCP_TAMILNADU': {
    authorityName: 'Directorate of Town and Country Planning (DTCP / CMDA)',
    state: 'Tamil Nadu',
    district: 'Chennai',
    bylawVersion: 'Tamil Nadu Combined Development and Building Rules 2019',
    defaultFAR: 2.0,
    maxGroundCoveragePercent: 65,
    setbackFormula: (plotArea, roadWidth) => {
      if (plotArea <= 150) return { front: 1.5, rear: 1.0, left: 1.0, right: 1.0 };
      return { front: 2.5, rear: 1.5, left: 1.5, right: 1.5 };
    }
  },
  'KMBR_KERALA': {
    authorityName: 'Kerala Municipality Building Rules (KMBR)',
    state: 'Kerala',
    district: 'Ernakulam / Thiruvananthapuram',
    bylawVersion: 'KMBR 2019 Amendments',
    defaultFAR: 2.75,
    maxGroundCoveragePercent: 60,
    setbackFormula: (plotArea, roadWidth) => {
      return { front: 3.0, rear: 1.5, left: 1.2, right: 1.2 };
    }
  },
  'HMDA_HYDERABAD': {
    authorityName: 'Hyderabad Metropolitan Development Authority (HMDA / GHMC)',
    state: 'Telangana',
    district: 'Hyderabad',
    bylawVersion: 'Telangana Building Rules (GO 168)',
    defaultFAR: 2.0,
    maxGroundCoveragePercent: 60,
    setbackFormula: (plotArea, roadWidth) => {
      if (plotArea <= 100) return { front: 1.0, rear: 0.5, left: 0.5, right: 0.5 };
      if (plotArea <= 200) return { front: 1.5, rear: 1.0, left: 1.0, right: 1.0 };
      return { front: 3.0, rear: 1.5, left: 1.5, right: 1.5 };
    }
  }
};

export function getCodeRuleByParameter(param: string): CodeRuleDefinition | undefined {
  return AUTHORITATIVE_INDIAN_CODES.find(r => r.parameter === param);
}

export function buildRuleReference(def: CodeRuleDefinition): RuleReference {
  return {
    codeId: def.codeId,
    edition: def.edition,
    partOrSection: def.part,
    clause: def.clause,
    tableOrFigure: def.table || def.figure,
    sourceTextExcerpt: def.description,
    jurisdiction: 'National (BIS / NBC 2016)',
    verificationStatus: 'AUTHORITATIVE_BIS'
  };
}

export type CodeRule = CodeRuleDefinition;
export const CODE_RULES_DATABASE = AUTHORITATIVE_INDIAN_CODES;
