/**
 * Fotbollsplan uppdelad i zoner (som schack)
 * 
 * Planen är uppdelad i 3 kolonner (Vänster, Center, Höger) och 5 rader:
 * 
 *    VÄN  CENT  HÖG
 * 5  [A5] [B5] [C5]  Motståndare målområde
 * 4  [A4] [B4] [C4]  Motståndare mittfält
 * 3  [A3] [B3] [C3]  Mittzon
 * 2  [A2] [B2] [C2]  Eget mittfält
 * 1  [A1] [B1] [C1]  Eget målområde
 * 
 */

export type PitchZone = 
  | 'A1' | 'B1' | 'C1'  // Eget målområde
  | 'A2' | 'B2' | 'C2'  // Eget mittfält
  | 'A3' | 'B3' | 'C3'  // Mittzon
  | 'A4' | 'B4' | 'C4'  // Motståndare mittfält
  | 'A5' | 'B5' | 'C5'; // Motståndare målområde

export interface ZoneCoordinates {
  zone: PitchZone;
  centerX: number; // Procent (0-100)
  centerY: number; // Procent (0-100)
  width: number;   // Procent
  height: number;  // Procent
  minX: number;    // Procent
  maxX: number;    // Procent
  minY: number;    // Procent
  maxY: number;    // Procent
}

/**
 * Zon-definitioner med centrum och gränser
 * Y-axeln: 0 = topp (motståndare mål), 100 = botten (vårt mål)
 */
export const PITCH_ZONES: Record<PitchZone, ZoneCoordinates> = {
  // Rad 5: Motståndare målområde (0-20%)
  'A5': { zone: 'A5', centerX: 16.67, centerY: 10, width: 33.33, height: 20, minX: 0, maxX: 33.33, minY: 0, maxY: 20 },
  'B5': { zone: 'B5', centerX: 50, centerY: 10, width: 33.33, height: 20, minX: 33.33, maxX: 66.67, minY: 0, maxY: 20 },
  'C5': { zone: 'C5', centerX: 83.33, centerY: 10, width: 33.33, height: 20, minX: 66.67, maxX: 100, minY: 0, maxY: 20 },
  
  // Rad 4: Motståndare mittfält (20-40%)
  'A4': { zone: 'A4', centerX: 16.67, centerY: 30, width: 33.33, height: 20, minX: 0, maxX: 33.33, minY: 20, maxY: 40 },
  'B4': { zone: 'B4', centerX: 50, centerY: 30, width: 33.33, height: 20, minX: 33.33, maxX: 66.67, minY: 20, maxY: 40 },
  'C4': { zone: 'C4', centerX: 83.33, centerY: 30, width: 33.33, height: 20, minX: 66.67, maxX: 100, minY: 20, maxY: 40 },
  
  // Rad 3: Mittzon (40-60%)
  'A3': { zone: 'A3', centerX: 16.67, centerY: 50, width: 33.33, height: 20, minX: 0, maxX: 33.33, minY: 40, maxY: 60 },
  'B3': { zone: 'B3', centerX: 50, centerY: 50, width: 33.33, height: 20, minX: 33.33, maxX: 66.67, minY: 40, maxY: 60 },
  'C3': { zone: 'C3', centerX: 83.33, centerY: 50, width: 33.33, height: 20, minX: 66.67, maxX: 100, minY: 40, maxY: 60 },
  
  // Rad 2: Eget mittfält (60-80%)
  'A2': { zone: 'A2', centerX: 16.67, centerY: 70, width: 33.33, height: 20, minX: 0, maxX: 33.33, minY: 60, maxY: 80 },
  'B2': { zone: 'B2', centerX: 50, centerY: 70, width: 33.33, height: 20, minX: 33.33, maxX: 66.67, minY: 60, maxY: 80 },
  'C2': { zone: 'C2', centerX: 83.33, centerY: 70, width: 33.33, height: 20, minX: 66.67, maxX: 100, minY: 60, maxY: 80 },
  
  // Rad 1: Eget målområde (80-100%)
  'A1': { zone: 'A1', centerX: 16.67, centerY: 90, width: 33.33, height: 20, minX: 0, maxX: 33.33, minY: 80, maxY: 100 },
  'B1': { zone: 'B1', centerX: 50, centerY: 90, width: 33.33, height: 20, minX: 33.33, maxX: 66.67, minY: 80, maxY: 100 },
  'C1': { zone: 'C1', centerX: 83.33, centerY: 90, width: 33.33, height: 20, minX: 66.67, maxX: 100, minY: 80, maxY: 100 },
};

/**
 * Hitta vilken zon en koordinat tillhör
 * @param x X-koordinat (0-100%)
 * @param y Y-koordinat (0-100%)
 * @returns PitchZone som koordinaten tillhör
 */
export const getZoneFromCoordinates = (x: number, y: number): PitchZone => {
  for (const [zone, coords] of Object.entries(PITCH_ZONES)) {
    if (
      x >= coords.minX && x <= coords.maxX &&
      y >= coords.minY && y <= coords.maxY
    ) {
      return zone as PitchZone;
    }
  }
  
  // Fallback: hitta närmaste zon
  return findNearestZone(x, y);
};

/**
 * Hitta närmaste zon baserat på centrum
 */
const findNearestZone = (x: number, y: number): PitchZone => {
  let minDistance = Infinity;
  let nearestZone: PitchZone = 'B3';
  
  for (const [zone, coords] of Object.entries(PITCH_ZONES)) {
    const distance = Math.sqrt(
      Math.pow(x - coords.centerX, 2) + 
      Math.pow(y - coords.centerY, 2)
    );
    
    if (distance < minDistance) {
      minDistance = distance;
      nearestZone = zone as PitchZone;
    }
  }
  
  return nearestZone;
};

/**
 * Få koordinater för en zon
 */
export const getZoneCoordinates = (zone: PitchZone): ZoneCoordinates => {
  return PITCH_ZONES[zone];
};

/**
 * Kontrollera om två zoner är intill varandra (grannzoner)
 */
export const areZonesAdjacent = (zone1: PitchZone, zone2: PitchZone): boolean => {
  const coords1 = PITCH_ZONES[zone1];
  const coords2 = PITCH_ZONES[zone2];
  
  // Kolla om de är intill varandra horisontellt eller vertikalt
  const horizontalAdjacent = Math.abs(coords1.centerX - coords2.centerX) <= 35;
  const verticalAdjacent = Math.abs(coords1.centerY - coords2.centerY) <= 25;
  
  return (horizontalAdjacent && verticalAdjacent) && (zone1 !== zone2);
};

/**
 * Beräkna avstånd mellan två zoner
 */
export const getZoneDistance = (zone1: PitchZone, zone2: PitchZone): number => {
  const coords1 = PITCH_ZONES[zone1];
  const coords2 = PITCH_ZONES[zone2];
  
  return Math.sqrt(
    Math.pow(coords2.centerX - coords1.centerX, 2) + 
    Math.pow(coords2.centerY - coords1.centerY, 2)
  );
};

/**
 * Readable namn för zoner (på svenska)
 */
export const getZoneName = (zone: PitchZone): string => {
  const names: Record<PitchZone, string> = {
    'A5': 'Vänster anfallszon',
    'B5': 'Centralt framför mål',
    'C5': 'Höger anfallszon',
    'A4': 'Vänster offensiv mittfält',
    'B4': 'Centralt offensiv mittfält',
    'C4': 'Höger offensiv mittfält',
    'A3': 'Vänster mittzon',
    'B3': 'Centralt mittzon',
    'C3': 'Höger mittzon',
    'A2': 'Vänster defensiv mittfält',
    'B2': 'Centralt defensiv mittfält',
    'C2': 'Höger defensiv mittfält',
    'A1': 'Vänster försvar',
    'B1': 'Centralt försvar',
    'C1': 'Höger försvar',
  };
  
  return names[zone];
};

