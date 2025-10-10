/**
 * ⚽ PITCH INTELLIGENCE SERVICE
 * 
 * Det intelligenta pitch-systemet som förstår:
 * - Spelläge (attack/försvar/övergång)
 * - Zoner och områden på planen
 * - Målidentifiering (vilket mål är vilket)
 * - Spelartypigenkänning
 * - Taktiska krav baserat på situation
 * 
 * Detta är HJÄRNAN som gör validationen smart och kontextmedveten.
 * 
 * @module pitchIntelligence
 */

import { Formation, PlayerRole, PositionDefinition, findNearestPlayerRole } from '../types/formations';
import { PercentCoordinate } from '../types/questionContext';

/**
 * SPELLÄGE - Vad händer just nu?
 */
export type GamePhase = 
  | 'build_up'          // Uppbyggnadsfas (från eget försvar)
  | 'attack'            // Attackfas (i motståndarens halva)
  | 'transition_attack' // Övergång från försvar till anfall
  | 'transition_defense'// Övergång från anfall till försvar
  | 'set_piece'         // Död boll (frispark, hörna, inkast)
  | 'pressing'          // Högt tryck på motståndaren
  | 'defending';        // Defensiv organisation

/**
 * PLANTYP - Hur många spelare?
 */
export type PitchType = '5v5' | '7v7' | '9v9' | '11v11';

/**
 * ZON-DEFINITION - Alla viktiga områden på planen
 * 
 * VIKTIGT: Alla koordinater antar att spelaren attacking UPWARD (mot y=5)
 */
export interface PitchZone {
  id: string;
  name: string;
  description: string;
  bounds: {
    x: [number, number]; // Min-max X (0-100%)
    y: [number, number]; // Min-max Y (0-100%)
  };
  tacticalImportance: 'low' | 'medium' | 'high' | 'critical';
  phase: GamePhase[];   // Vilka faser är denna zon relevant för?
}

/**
 * MÅL-INFORMATION - Vilket mål är vilket?
 */
export interface GoalInfo {
  position: PercentCoordinate;
  width: number;        // Bredden på målet (meter)
  height: number;       // Höjden på målet (meter)
  zoneId: string;       // Zon där målet finns
}

/**
 * PITCH CONTEXT - Komplett information om planen just nu
 */
export interface PitchContext {
  // Grundläggande info
  pitchType: PitchType;
  formation: Formation;
  
  // Mål
  ownGoal: GoalInfo;
  opponentGoal: GoalInfo;
  
  // Spelläge
  phase: GamePhase;
  ballPosition: PercentCoordinate;
  ballHolder?: {
    position: PercentCoordinate;
    role: PlayerRole;
    team: 'own' | 'opponent';
  };
  
  // Zoner
  zones: PitchZone[];
  
  // Taktiska faktorer
  pressure: 'low' | 'medium' | 'high';
  tempo: 'slow' | 'medium' | 'fast';
}

/**
 * ========================================
 * PITCH ZONES - ALLA OMRÅDEN PÅ PLANEN
 * ========================================
 * 
 * VIKTIGT: Y-koordinater antar att spelaren attacking UPWARD
 * - Eget mål: y ≈ 95 (botten)
 * - Motståndarens mål: y ≈ 5 (topp)
 */

export const PITCH_ZONES: PitchZone[] = [
  // ========== EGNA ZONER (DEFENSIVA) ==========
  {
    id: 'goal_area_own',
    name: 'Eget målområde',
    description: 'Målområdet framför eget mål (5,5-meterområdet)',
    bounds: { x: [35, 65], y: [90, 98] },
    tacticalImportance: 'critical',
    phase: ['defending', 'build_up']
  },
  {
    id: 'penalty_area_own',
    name: 'Egen straffarea',
    description: 'Straffområdet framför eget mål (16,5-meterområdet)',
    bounds: { x: [25, 75], y: [82, 98] },
    tacticalImportance: 'critical',
    phase: ['defending', 'build_up']
  },
  {
    id: 'defensive_third_center',
    name: 'Defensiv tredjedel (center)',
    description: 'Central zon i egen tredjedel',
    bounds: { x: [30, 70], y: [67, 82] },
    tacticalImportance: 'high',
    phase: ['defending', 'build_up', 'transition_attack']
  },
  {
    id: 'defensive_third_left',
    name: 'Defensiv tredjedel (vänster)',
    description: 'Vänster zon i egen tredjedel',
    bounds: { x: [0, 30], y: [67, 98] },
    tacticalImportance: 'high',
    phase: ['defending', 'build_up']
  },
  {
    id: 'defensive_third_right',
    name: 'Defensiv tredjedel (höger)',
    description: 'Höger zon i egen tredjedel',
    bounds: { x: [70, 100], y: [67, 98] },
    tacticalImportance: 'high',
    phase: ['defending', 'build_up']
  },
  
  // ========== MITTENZONER ==========
  {
    id: 'center_circle',
    name: 'Mittcirkeln',
    description: 'Central zon runt mittlinjen',
    bounds: { x: [30, 70], y: [40, 60] },
    tacticalImportance: 'high',
    phase: ['build_up', 'attack', 'transition_attack', 'transition_defense']
  },
  {
    id: 'middle_third_center',
    name: 'Mittentredjedel (center)',
    description: 'Central zon i mittentredjedel',
    bounds: { x: [30, 70], y: [34, 67] },
    tacticalImportance: 'medium',
    phase: ['build_up', 'attack', 'transition_attack']
  },
  {
    id: 'wing_left',
    name: 'Vänsterkant',
    description: 'Vänster ytterzon (hela planen)',
    bounds: { x: [0, 20], y: [10, 90] },
    tacticalImportance: 'medium',
    phase: ['attack', 'build_up']
  },
  {
    id: 'wing_right',
    name: 'Högerkant',
    description: 'Höger ytterzon (hela planen)',
    bounds: { x: [80, 100], y: [10, 90] },
    tacticalImportance: 'medium',
    phase: ['attack', 'build_up']
  },
  
  // ========== OFFENSIVA ZONER ==========
  {
    id: 'attacking_third_center',
    name: 'Attackerande tredjedel (center)',
    description: 'Central zon i motståndarens tredjedel',
    bounds: { x: [30, 70], y: [7, 34] },
    tacticalImportance: 'high',
    phase: ['attack', 'pressing']
  },
  {
    id: 'attacking_third_left',
    name: 'Attackerande tredjedel (vänster)',
    description: 'Vänster zon i motståndarens tredjedel',
    bounds: { x: [0, 30], y: [7, 34] },
    tacticalImportance: 'high',
    phase: ['attack']
  },
  {
    id: 'attacking_third_right',
    name: 'Attackerande tredjedel (höger)',
    description: 'Höger zon i motståndarens tredjedel',
    bounds: { x: [70, 100], y: [7, 34] },
    tacticalImportance: 'high',
    phase: ['attack']
  },
  {
    id: 'penalty_area_opponent',
    name: 'Motståndarens straffarea',
    description: 'Straffområdet framför motståndarens mål',
    bounds: { x: [25, 75], y: [2, 18] },
    tacticalImportance: 'critical',
    phase: ['attack']
  },
  {
    id: 'goal_area_opponent',
    name: 'Motståndarens målområde',
    description: 'Målområdet framför motståndarens mål',
    bounds: { x: [35, 65], y: [2, 10] },
    tacticalImportance: 'critical',
    phase: ['attack']
  },
  
  // ========== SPECIELLA ZONER ==========
  {
    id: 'half_space_left',
    name: 'Halvrum (vänster)',
    description: 'Zonen mellan center och vänsterkanten (mycket viktig för passningar)',
    bounds: { x: [20, 35], y: [20, 80] },
    tacticalImportance: 'high',
    phase: ['attack', 'build_up']
  },
  {
    id: 'half_space_right',
    name: 'Halvrum (höger)',
    description: 'Zonen mellan center och högerkanten',
    bounds: { x: [65, 80], y: [20, 80] },
    tacticalImportance: 'high',
    phase: ['attack', 'build_up']
  }
];

/**
 * ========================================
 * PITCH INTELLIGENCE CLASS
 * ========================================
 */

export class PitchIntelligenceService {
  /**
   * Skapa en PitchContext från scenariodata
   */
  createContext(
    pitchType: PitchType,
    formation: Formation,
    ballPosition: PercentCoordinate,
    ballHolder?: {
      position: PercentCoordinate;
      role: PlayerRole;
      team: 'own' | 'opponent';
    }
  ): PitchContext {
    // Identifiera spelläge baserat på bollposition
    const phase = this.identifyGamePhase(ballPosition, ballHolder);
    
    // Bestäm pressure baserat på bollhållare och position
    const pressure = this.calculatePressure(ballPosition, ballHolder);
    
    return {
      pitchType,
      formation,
      ownGoal: {
        position: { x: 50, y: 95 },
        width: pitchType === '7v7' ? 5 : 7.32,
        height: 2.44,
        zoneId: 'goal_area_own'
      },
      opponentGoal: {
        position: { x: 50, y: 5 },
        width: pitchType === '7v7' ? 5 : 7.32,
        height: 2.44,
        zoneId: 'goal_area_opponent'
      },
      phase,
      ballPosition,
      ballHolder,
      zones: PITCH_ZONES,
      pressure,
      tempo: 'medium' // Kan utvecklas senare
    };
  }
  
  /**
   * Identifiera vilket spelläge vi är i baserat på bollposition
   */
  private identifyGamePhase(
    ballPosition: PercentCoordinate,
    ballHolder?: { team: 'own' | 'opponent' }
  ): GamePhase {
    const y = ballPosition.y;
    
    // Om motståndaren har bollen
    if (ballHolder?.team === 'opponent') {
      if (y > 67) return 'defending';  // Egen tredjedel
      if (y < 34) return 'transition_defense'; // Deras tredjedel (vi förlorar bollen)
      return 'defending'; // Mittfältet
    }
    
    // Vi har bollen
    if (y > 67) return 'build_up';           // Egen tredjedel - byggfas
    if (y < 34) return 'attack';             // Deras tredjedel - attack
    return 'transition_attack';              // Mittfältet - övergång
  }
  
  /**
   * Beräkna pressure-nivå
   */
  private calculatePressure(
    ballPosition: PercentCoordinate,
    ballHolder?: { team: 'own' | 'opponent' }
  ): 'low' | 'medium' | 'high' {
    const y = ballPosition.y;
    
    if (ballHolder?.team === 'opponent') {
      // De har bollen - hur högt trycker vi?
      if (y > 67) return 'high';   // I vår tredjedel - farligt!
      if (y < 34) return 'low';    // I deras tredjedel - lågt tryck
      return 'medium';
    }
    
    // Vi har bollen - hur högt är motståndarnas tryck?
    if (y > 67) return 'high';   // Vi har boll i egen tredjedel - de pressar
    if (y < 34) return 'low';    // Vi har boll i deras tredjedel - lågt tryck
    return 'medium';
  }
  
  /**
   * Hitta vilken zon en koordinat är i
   */
  findZone(coord: PercentCoordinate): PitchZone | null {
    for (const zone of PITCH_ZONES) {
      if (
        coord.x >= zone.bounds.x[0] && coord.x <= zone.bounds.x[1] &&
        coord.y >= zone.bounds.y[0] && coord.y <= zone.bounds.y[1]
      ) {
        return zone;
      }
    }
    return null;
  }
  
  /**
   * Hitta alla zoner en koordinat är i (kan vara flera)
   */
  findAllZones(coord: PercentCoordinate): PitchZone[] {
    const zones: PitchZone[] = [];
    
    for (const zone of PITCH_ZONES) {
      if (
        coord.x >= zone.bounds.x[0] && coord.x <= zone.bounds.x[1] &&
        coord.y >= zone.bounds.y[0] && coord.y <= zone.bounds.y[1]
      ) {
        zones.push(zone);
      }
    }
    
    return zones;
  }
  
  /**
   * Är denna koordinat i ett farligt område? (nära eget mål)
   */
  isDangerousZone(coord: PercentCoordinate): boolean {
    const zone = this.findZone(coord);
    return zone?.id === 'penalty_area_own' || zone?.id === 'goal_area_own';
  }
  
  /**
   * Är denna koordinat i ett scoring-område? (nära motståndarens mål)
   */
  isScoringZone(coord: PercentCoordinate): boolean {
    const zone = this.findZone(coord);
    return zone?.id === 'penalty_area_opponent' || zone?.id === 'goal_area_opponent';
  }
  
  /**
   * Beräkna avstånd till mål
   */
  distanceToGoal(coord: PercentCoordinate, goal: GoalInfo): number {
    const dx = coord.x - goal.position.x;
    const dy = coord.y - goal.position.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
  
  /**
   * Är spelaren i rätt zon för sin roll?
   */
  isPlayerInExpectedZone(
    playerPosition: PercentCoordinate,
    playerRole: PlayerRole,
    phase: GamePhase
  ): boolean {
    const zone = this.findZone(playerPosition);
    if (!zone) return false;
    
    // Kontrollera om zonen är relevant för spelläget
    if (!zone.phase.includes(phase)) return false;
    
    // Kontrollera om spelaren borde vara i denna zon
    switch (playerRole) {
      case 'goalkeeper':
        return zone.id === 'goal_area_own' || zone.id === 'penalty_area_own';
      
      case 'center_back':
        return zone.id.includes('defensive_third') || zone.id === 'penalty_area_own';
      
      case 'full_back':
      case 'wing_back':
        return (
          zone.id.includes('defensive_third') ||
          zone.id.includes('wing') ||
          zone.id.includes('half_space')
        );
      
      case 'defensive_mid':
        return (
          zone.id === 'center_circle' ||
          zone.id === 'defensive_third_center' ||
          zone.id === 'middle_third_center'
        );
      
      case 'center_mid':
        return (
          zone.id === 'center_circle' ||
          zone.id === 'middle_third_center' ||
          zone.id.includes('half_space')
        );
      
      case 'attacking_mid':
        return (
          zone.id === 'middle_third_center' ||
          zone.id === 'attacking_third_center' ||
          zone.id.includes('half_space')
        );
      
      case 'winger':
        return (
          zone.id.includes('wing') ||
          zone.id.includes('attacking_third') ||
          zone.id.includes('half_space')
        );
      
      case 'striker':
      case 'second_striker':
        return (
          zone.id.includes('attacking_third') ||
          zone.id === 'penalty_area_opponent'
        );
      
      default:
        return true;
    }
  }
  
  /**
   * Föreslå bästa action baserat på kontext
   */
  suggestBestAction(context: PitchContext): {
    primaryAction: string;
    alternatives: string[];
    reasoning: string;
  } {
    const { phase, ballPosition, ballHolder, pressure } = context;
    
    // Om vi har bollen
    if (ballHolder?.team === 'own') {
      // I farlig zon (eget försvar)
      if (this.isDangerousZone(ballPosition)) {
        if (pressure === 'high') {
          return {
            primaryAction: 'clearance',
            alternatives: ['safe_pass', 'keeper'],
            reasoning: 'Under högt tryck i farlig zon - säkra bollen eller slå undan'
          };
        }
        return {
          primaryAction: 'build_up_pass',
          alternatives: ['safe_pass', 'long_ball'],
          reasoning: 'I eget försvar - bygg upp eller säkra bollen'
        };
      }
      
      // I mittfältet
      if (ballPosition.y >= 34 && ballPosition.y <= 67) {
        return {
          primaryAction: 'progressive_pass',
          alternatives: ['dribble', 'switch_play'],
          reasoning: 'I mittfältet - framåtpassning eller bytesspel'
        };
      }
      
      // I anfallszon
      if (this.isScoringZone(ballPosition)) {
        return {
          primaryAction: 'shoot',
          alternatives: ['key_pass', 'dribble'],
          reasoning: 'I scoring-position - skjut eller passa till målchans!'
        };
      }
      
      // Anfallande tredjedel
      if (ballPosition.y < 34) {
        return {
          primaryAction: 'key_pass',
          alternatives: ['shoot', 'cross'],
          reasoning: 'I attackerande tredjedel - skapa målchans'
        };
      }
    }
    
    // Om motståndaren har bollen
    if (ballHolder?.team === 'opponent') {
      if (ballPosition.y < 34) {
        return {
          primaryAction: 'recover_defensive_position',
          alternatives: ['press', 'cover_space'],
          reasoning: 'Motståndaren har bollen i vår tredjedel - återta position!'
        };
      }
      
      return {
        primaryAction: 'press',
        alternatives: ['block_passing_lane', 'cover'],
        reasoning: 'Motståndaren har bollen - pressa eller blockera passningslinjer'
      };
    }
    
    // Fallback
    return {
      primaryAction: 'assess_situation',
      alternatives: ['reposition', 'communicate'],
      reasoning: 'Oklar situation - bedöm och kommunicera'
    };
  }
  
  /**
   * Validera om ett drag är taktiskt smart
   */
  validateTacticalDecision(
    from: PercentCoordinate,
    to: PercentCoordinate,
    action: string,
    context: PitchContext
  ): {
    valid: boolean;
    score: number;
    feedback: string;
  } {
    // Hitta zoner
    const fromZone = this.findZone(from);
    const toZone = this.findZone(to);
    
    let score = 50; // Start på 50%
    let feedback = '';
    
    // REGEL 1: Passa inte bakåt mot eget mål under högt tryck
    if (action === 'passning' && context.pressure === 'high') {
      if (to.y > from.y) { // Bakåtpassning
        score -= 30;
        feedback = 'Farligt att passa bakåt under högt tryck! ';
      }
    }
    
    // REGEL 2: Skjut inte från för långt håll
    if (action === 'skott') {
      const distToGoal = this.distanceToGoal(from, context.opponentGoal);
      if (distToGoal > 40) {
        score -= 25;
        feedback = 'För långt avstånd för skott. Överväg passning eller dribling. ';
      } else if (distToGoal < 20) {
        score += 20;
        feedback = 'Bra skottposition! ';
      }
    }
    
    // REGEL 3: Undvik att spela genom farliga zoner
    if (action === 'passning' && fromZone?.id === 'penalty_area_own') {
      if (toZone?.id === 'defensive_third_center') {
        score += 15;
        feedback += 'Bra att spela ut från straffområdet. ';
      }
    }
    
    // REGEL 4: Försvara närmare eget mål än bollen
    if (action === 'försvarsrörelse') {
      if (to.y < from.y) { // Rör sig uppåt (bort från eget mål)
        score -= 20;
        feedback = 'Försvarare ska vara mellan boll och eget mål! ';
      } else {
        score += 15;
        feedback = 'Bra defensiv positionering! ';
      }
    }
    
    // REGEL 5: Använd kanterna i attack
    if (context.phase === 'attack' && action === 'passning') {
      if ((to.x < 20 || to.x > 80) && to.y < 34) {
        score += 15;
        feedback += 'Smart att använda kanterna! ';
      }
    }
    
    return {
      valid: score >= 40, // Minst 40% för att vara valid
      score: Math.max(0, Math.min(100, score)),
      feedback: feedback || 'OK drag'
    };
  }
}

// Export singleton instance
export const pitchIntelligence = new PitchIntelligenceService();

