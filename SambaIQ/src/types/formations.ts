/**
 * ⚽ FORMATIONS & TACTICAL ROLES
 * 
 * Definierar fotbollsformationer, spelarroller och positioner
 * för det intelligenta pitch-systemet.
 * 
 * @module formations
 */

/**
 * SPELARROLLER - Vad gör spelaren på planen?
 */
export type PlayerRole = 
  | 'goalkeeper'          // Målvakt
  | 'center_back'         // Mittback (CB)
  | 'full_back'           // Ytterback (LB/RB)
  | 'wing_back'           // Wingback (attackerande ytterback)
  | 'defensive_mid'       // Defensiv mittfältare (CDM)
  | 'center_mid'          // Central mittfältare (CM)
  | 'attacking_mid'       // Anfallande mittfältare (CAM)
  | 'winger'              // Yttermittfältare/Wing (LW/RW)
  | 'striker'             // Anfallare (ST)
  | 'second_striker';     // Hängande forward (SS)

/**
 * SPELARTENDENSER - Hur spelar de?
 */
export interface PlayerTendency {
  attacking: number;      // 0-100: Hur offensiv (högre = mer attack)
  defensive: number;      // 0-100: Hur defensiv (högre = mer försvar)
  wide: number;           // 0-100: Hur bred (högre = mer på kanten)
  creative: number;       // 0-100: Passningsförmåga och kreativitet
  physical: number;       // 0-100: Fysisk närvaro och dueller
}

/**
 * POSITIONSDEFINITION - Var en spelare står på planen
 */
export interface PositionDefinition {
  role: PlayerRole;
  x: number;              // 0-100% (vänster till höger)
  y: number;              // 0-100% (nerifrån och upp, spelar attacking UPWARD)
  defaultNumber?: number; // Standard tröjnummer för positionen
  tendency: PlayerTendency;
}

/**
 * FORMATION - Komplett lagsformation
 */
export interface Formation {
  id: string;
  name: string;
  displayName: string;    // "4-4-2", "4-3-3", etc.
  description: string;    // Kort beskrivning av formationen
  positions: PositionDefinition[];
  
  // Taktiska egenskaper
  tactics: {
    style: 'attacking' | 'balanced' | 'defensive';
    width: 'narrow' | 'balanced' | 'wide';
    pressure: 'high' | 'medium' | 'low';
  };
  
  // Ålderskategori
  ageGroup: 'U7' | 'U9' | 'U11' | 'U13' | 'U15' | 'U17' | 'Senior';
  numPlayers: 5 | 7 | 9 | 11; // Antal spelare (5-manna, 7-manna, 9-manna, 11-manna)
}

/**
 * ========================================
 * FORMATIONER - POPULÄRA FOTBOLLSUPPSTÄLLNINGAR
 * ========================================
 */

/**
 * 4-4-2 - KLASSISK BALANSERAD FORMATION
 * Två forwards, fyra mittfältare, fyra backar
 */
export const FORMATION_442: Formation = {
  id: 'formation_442',
  name: '4-4-2',
  displayName: '4-4-2',
  description: 'Klassisk balanserad formation med två forwards och platt mittfält',
  numPlayers: 11,
  ageGroup: 'U13',
  
  tactics: {
    style: 'balanced',
    width: 'balanced',
    pressure: 'medium'
  },
  
  positions: [
    // MÅLVAKT
    {
      role: 'goalkeeper',
      x: 50, y: 95,
      defaultNumber: 1,
      tendency: { attacking: 10, defensive: 100, wide: 0, creative: 30, physical: 50 }
    },
    
    // BACKLINJE (4)
    {
      role: 'full_back',
      x: 20, y: 80,
      defaultNumber: 2,
      tendency: { attacking: 30, defensive: 80, wide: 70, creative: 40, physical: 60 }
    },
    {
      role: 'center_back',
      x: 38, y: 82,
      defaultNumber: 5,
      tendency: { attacking: 20, defensive: 90, wide: 30, creative: 30, physical: 80 }
    },
    {
      role: 'center_back',
      x: 62, y: 82,
      defaultNumber: 4,
      tendency: { attacking: 20, defensive: 90, wide: 30, creative: 30, physical: 80 }
    },
    {
      role: 'full_back',
      x: 80, y: 80,
      defaultNumber: 3,
      tendency: { attacking: 30, defensive: 80, wide: 70, creative: 40, physical: 60 }
    },
    
    // MITTFÄLT (4)
    {
      role: 'winger',
      x: 20, y: 55,
      defaultNumber: 7,
      tendency: { attacking: 70, defensive: 40, wide: 90, creative: 70, physical: 40 }
    },
    {
      role: 'center_mid',
      x: 38, y: 58,
      defaultNumber: 8,
      tendency: { attacking: 50, defensive: 60, wide: 30, creative: 70, physical: 60 }
    },
    {
      role: 'center_mid',
      x: 62, y: 58,
      defaultNumber: 6,
      tendency: { attacking: 50, defensive: 60, wide: 30, creative: 70, physical: 60 }
    },
    {
      role: 'winger',
      x: 80, y: 55,
      defaultNumber: 11,
      tendency: { attacking: 70, defensive: 40, wide: 90, creative: 70, physical: 40 }
    },
    
    // ANFALL (2)
    {
      role: 'striker',
      x: 40, y: 25,
      defaultNumber: 9,
      tendency: { attacking: 95, defensive: 20, wide: 40, creative: 60, physical: 70 }
    },
    {
      role: 'striker',
      x: 60, y: 25,
      defaultNumber: 10,
      tendency: { attacking: 95, defensive: 20, wide: 40, creative: 80, physical: 60 }
    }
  ]
};

/**
 * 4-3-3 - MODERN ATTACKFORMATION
 * Tre forwards, tre centrala mittfältare, fyra backar
 */
export const FORMATION_433: Formation = {
  id: 'formation_433',
  name: '4-3-3',
  displayName: '4-3-3',
  description: 'Modern attackformation med breda forwards och kontrollerat mittfält',
  numPlayers: 11,
  ageGroup: 'U15',
  
  tactics: {
    style: 'attacking',
    width: 'wide',
    pressure: 'high'
  },
  
  positions: [
    // MÅLVAKT
    {
      role: 'goalkeeper',
      x: 50, y: 95,
      defaultNumber: 1,
      tendency: { attacking: 10, defensive: 100, wide: 0, creative: 30, physical: 50 }
    },
    
    // BACKLINJE (4)
    {
      role: 'full_back',
      x: 18, y: 78,
      defaultNumber: 2,
      tendency: { attacking: 40, defensive: 75, wide: 80, creative: 50, physical: 60 }
    },
    {
      role: 'center_back',
      x: 38, y: 82,
      defaultNumber: 5,
      tendency: { attacking: 20, defensive: 90, wide: 30, creative: 40, physical: 80 }
    },
    {
      role: 'center_back',
      x: 62, y: 82,
      defaultNumber: 4,
      tendency: { attacking: 20, defensive: 90, wide: 30, creative: 40, physical: 80 }
    },
    {
      role: 'full_back',
      x: 82, y: 78,
      defaultNumber: 3,
      tendency: { attacking: 40, defensive: 75, wide: 80, creative: 50, physical: 60 }
    },
    
    // MITTFÄLT (3)
    {
      role: 'defensive_mid',
      x: 50, y: 65,
      defaultNumber: 6,
      tendency: { attacking: 40, defensive: 80, wide: 30, creative: 60, physical: 75 }
    },
    {
      role: 'center_mid',
      x: 35, y: 55,
      defaultNumber: 8,
      tendency: { attacking: 60, defensive: 50, wide: 40, creative: 80, physical: 55 }
    },
    {
      role: 'center_mid',
      x: 65, y: 55,
      defaultNumber: 10,
      tendency: { attacking: 60, defensive: 50, wide: 40, creative: 80, physical: 55 }
    },
    
    // ANFALL (3)
    {
      role: 'winger',
      x: 15, y: 25,
      defaultNumber: 11,
      tendency: { attacking: 90, defensive: 30, wide: 95, creative: 75, physical: 50 }
    },
    {
      role: 'striker',
      x: 50, y: 20,
      defaultNumber: 9,
      tendency: { attacking: 98, defensive: 20, wide: 30, creative: 60, physical: 75 }
    },
    {
      role: 'winger',
      x: 85, y: 25,
      defaultNumber: 7,
      tendency: { attacking: 90, defensive: 30, wide: 95, creative: 75, physical: 50 }
    }
  ]
};

/**
 * 3-5-2 - DEFENSIV MED WING-BACKS
 * Två forwards, fem mittfältare (inkl wing-backs), tre backar
 */
export const FORMATION_352: Formation = {
  id: 'formation_352',
  name: '3-5-2',
  displayName: '3-5-2',
  description: 'Defensiv formation med wing-backs som täcker kanterna',
  numPlayers: 11,
  ageGroup: 'U17',
  
  tactics: {
    style: 'defensive',
    width: 'wide',
    pressure: 'medium'
  },
  
  positions: [
    // MÅLVAKT
    {
      role: 'goalkeeper',
      x: 50, y: 95,
      defaultNumber: 1,
      tendency: { attacking: 10, defensive: 100, wide: 0, creative: 30, physical: 50 }
    },
    
    // BACKLINJE (3)
    {
      role: 'center_back',
      x: 30, y: 80,
      defaultNumber: 5,
      tendency: { attacking: 20, defensive: 90, wide: 40, creative: 35, physical: 80 }
    },
    {
      role: 'center_back',
      x: 50, y: 82,
      defaultNumber: 4,
      tendency: { attacking: 20, defensive: 95, wide: 20, creative: 40, physical: 85 }
    },
    {
      role: 'center_back',
      x: 70, y: 80,
      defaultNumber: 3,
      tendency: { attacking: 20, defensive: 90, wide: 40, creative: 35, physical: 80 }
    },
    
    // MITTFÄLT (5)
    {
      role: 'wing_back',
      x: 12, y: 62,
      defaultNumber: 2,
      tendency: { attacking: 60, defensive: 70, wide: 95, creative: 55, physical: 70 }
    },
    {
      role: 'defensive_mid',
      x: 35, y: 60,
      defaultNumber: 6,
      tendency: { attacking: 35, defensive: 80, wide: 30, creative: 60, physical: 75 }
    },
    {
      role: 'center_mid',
      x: 50, y: 55,
      defaultNumber: 8,
      tendency: { attacking: 55, defensive: 55, wide: 25, creative: 80, physical: 60 }
    },
    {
      role: 'defensive_mid',
      x: 65, y: 60,
      defaultNumber: 7,
      tendency: { attacking: 35, defensive: 80, wide: 30, creative: 60, physical: 75 }
    },
    {
      role: 'wing_back',
      x: 88, y: 62,
      defaultNumber: 3,
      tendency: { attacking: 60, defensive: 70, wide: 95, creative: 55, physical: 70 }
    },
    
    // ANFALL (2)
    {
      role: 'striker',
      x: 40, y: 28,
      defaultNumber: 9,
      tendency: { attacking: 95, defensive: 25, wide: 45, creative: 65, physical: 75 }
    },
    {
      role: 'second_striker',
      x: 60, y: 25,
      defaultNumber: 10,
      tendency: { attacking: 90, defensive: 30, wide: 50, creative: 85, physical: 60 }
    }
  ]
};

/**
 * 7-MANNA: 2-3-1 - UNGDOMSFORMATION
 * En forward, tre mittfältare, två backar, en målvakt
 */
export const FORMATION_7_231: Formation = {
  id: 'formation_7_231',
  name: '2-3-1',
  displayName: '2-3-1',
  description: 'Balanserad ungdomsformation för 7-manna',
  numPlayers: 7,
  ageGroup: 'U9',
  
  tactics: {
    style: 'balanced',
    width: 'balanced',
    pressure: 'medium'
  },
  
  positions: [
    // MÅLVAKT
    {
      role: 'goalkeeper',
      x: 50, y: 92,
      defaultNumber: 1,
      tendency: { attacking: 10, defensive: 100, wide: 0, creative: 30, physical: 40 }
    },
    
    // BACKAR (2)
    {
      role: 'full_back',
      x: 35, y: 75,
      defaultNumber: 2,
      tendency: { attacking: 35, defensive: 80, wide: 60, creative: 40, physical: 55 }
    },
    {
      role: 'full_back',
      x: 65, y: 75,
      defaultNumber: 3,
      tendency: { attacking: 35, defensive: 80, wide: 60, creative: 40, physical: 55 }
    },
    
    // MITTFÄLT (3)
    {
      role: 'winger',
      x: 25, y: 50,
      defaultNumber: 7,
      tendency: { attacking: 65, defensive: 45, wide: 85, creative: 65, physical: 45 }
    },
    {
      role: 'center_mid',
      x: 50, y: 55,
      defaultNumber: 8,
      tendency: { attacking: 55, defensive: 55, wide: 30, creative: 70, physical: 55 }
    },
    {
      role: 'winger',
      x: 75, y: 50,
      defaultNumber: 11,
      tendency: { attacking: 65, defensive: 45, wide: 85, creative: 65, physical: 45 }
    },
    
    // ANFALL (1)
    {
      role: 'striker',
      x: 50, y: 25,
      defaultNumber: 9,
      tendency: { attacking: 90, defensive: 25, wide: 40, creative: 60, physical: 60 }
    }
  ]
};

/**
 * FORMATION REGISTRY - Alla tillgängliga formationer
 */
export const FORMATIONS: Record<string, Formation> = {
  '442': FORMATION_442,
  '433': FORMATION_433,
  '352': FORMATION_352,
  '7_231': FORMATION_7_231
};

/**
 * HELPER: Hämta formation baserat på antal spelare
 */
export function getFormationByPlayerCount(count: 5 | 7 | 9 | 11): Formation {
  if (count === 7) return FORMATION_7_231;
  if (count === 11) return FORMATION_442; // Default 11-manna
  
  // Fallback
  return FORMATION_442;
}

/**
 * HELPER: Hitta närmaste spelare till en position
 */
export function findNearestPlayerRole(
  x: number, 
  y: number, 
  formation: Formation
): PositionDefinition | null {
  if (!formation.positions.length) return null;
  
  let nearest = formation.positions[0];
  let minDistance = Infinity;
  
  for (const pos of formation.positions) {
    const dx = pos.x - x;
    const dy = pos.y - y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < minDistance) {
      minDistance = distance;
      nearest = pos;
    }
  }
  
  return nearest;
}

/**
 * HELPER: Få spelarens förväntade zon baserat på roll
 */
export function getExpectedZoneForRole(role: PlayerRole): string[] {
  switch (role) {
    case 'goalkeeper':
      return ['goal_area_own'];
    
    case 'center_back':
      return ['defensive_third_center', 'penalty_area_own'];
    
    case 'full_back':
      return ['defensive_third_left', 'defensive_third_right', 'wing_left', 'wing_right'];
    
    case 'wing_back':
      return ['wing_left', 'wing_right', 'defensive_third_left', 'defensive_third_right'];
    
    case 'defensive_mid':
      return ['center_circle', 'defensive_third_center'];
    
    case 'center_mid':
      return ['center_circle', 'middle_third_center'];
    
    case 'attacking_mid':
      return ['middle_third_center', 'attacking_third_center'];
    
    case 'winger':
      return ['wing_left', 'wing_right', 'attacking_third_left', 'attacking_third_right'];
    
    case 'striker':
      return ['attacking_third_center', 'penalty_area_opponent'];
    
    case 'second_striker':
      return ['attacking_third_center', 'middle_third_center'];
    
    default:
      return ['center_circle'];
  }
}

