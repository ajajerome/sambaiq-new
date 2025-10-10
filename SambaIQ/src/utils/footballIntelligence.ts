/**
 * ⚽ FOOTBALL INTELLIGENCE - AUTO-GENERATE GAME CONTEXT
 * 
 * Denna modul analyserar scenario-data och förstår automatiskt:
 * - Spelläge (attack/försvar/kontring/pressing)
 * - Vem har bollen
 * - Vilken formation passar
 * - Vilket pitch-typ (5v5, 7v7, 11v11)
 * 
 * ALLA scenarios blir automatiskt intelligenta! 🧠
 */

import { PercentCoordinate } from '../types/questionContext';
import { Formation, FORMATIONS, getFormationByPlayerCount } from '../types/formations';

/**
 * Game Context som genereras automatiskt
 */
export interface AutoGameContext {
  phase: 'build_up' | 'attack' | 'transition_attack' | 'transition_defense' | 'set_piece' | 'pressing' | 'defending';
  ballPosition: PercentCoordinate;
  possession: 'own' | 'opponent';
  formation?: Formation;
  pitchType?: '5v5' | '7v7' | '9v9' | '11v11';
  ballHolder?: {
    position: PercentCoordinate;
    role: string;
    team: 'own' | 'opponent';
  };
}

/**
 * FOOTBALL INTELLIGENCE SERVICE
 */
export class FootballIntelligence {
  
  /**
   * 🧠 AUTO-GENERATE GAME CONTEXT FROM SCENARIO
   * 
   * Analyserar scenario och förstår automatiskt vad som händer!
   */
  autoGenerateGameContext(scenario: any): AutoGameContext {
    console.log(`⚽ Auto-generating game context for: ${scenario.id}`);
    
    // 1. Hitta bollposition
    const ballPosition = scenario.setup?.ballPosition || { x: 50, y: 50 };
    
    // 2. Bestäm vem som har bollen
    const possession = this.determinePossession(scenario);
    
    // 3. Identifiera spelläge
    const phase = this.identifyGamePhase(scenario, ballPosition, possession);
    
    // 4. Bestäm formation och pitch-typ
    const { formation, pitchType } = this.determineFormationAndPitch(scenario);
    
    // 5. Hitta bollhållare (om angiven)
    const ballHolder = this.findBallHolder(scenario, ballPosition);
    
    const context: AutoGameContext = {
      phase,
      ballPosition,
      possession,
      formation,
      pitchType,
      ballHolder
    };
    
    console.log('✅ Generated context:', {
      phase: context.phase,
      possession: context.possession,
      pitchType: context.pitchType
    });
    
    return context;
  }
  
  /**
   * Bestäm vem som har bollen baserat på scenario-data
   */
  private determinePossession(scenario: any): 'own' | 'opponent' {
    // Kolla scenario-typ
    if (scenario.type === 'shooting' || scenario.type === 'passing') {
      return 'own';  // Vi har bollen
    }
    
    // Kolla scenario-titel för ledtrådar
    const title = scenario.title?.toLowerCase() || '';
    if (title.includes('försvar') || title.includes('täck') || title.includes('press')) {
      // Om det handlar om försvar, kan motståndaren ha bollen
      const description = scenario.description?.toLowerCase() || '';
      if (description.includes('motståndaren') || description.includes('anfallare')) {
        return 'opponent';
      }
    }
    
    // Kolla om bollposition är nära en motståndare
    const ballPos = scenario.setup?.ballPosition;
    if (ballPos && scenario.setup?.opponents) {
      for (const opponent of scenario.setup.opponents) {
        const distance = this.calculateDistance(ballPos, opponent.position);
        if (distance < 5) {
          return 'opponent';  // Motståndaren har bollen
        }
      }
    }
    
    // Default: Vi har bollen
    return 'own';
  }
  
  /**
   * Identifiera spelläge automatiskt
   */
  private identifyGamePhase(
    scenario: any, 
    ballPosition: PercentCoordinate,
    possession: 'own' | 'opponent'
  ): AutoGameContext['phase'] {
    const y = ballPosition.y;
    const title = scenario.title?.toLowerCase() || '';
    const description = scenario.description?.toLowerCase() || '';
    
    // Kolla scenario-typ först
    if (scenario.type === 'theory_practice') {
      // Teori/positionering
      if (title.includes('hörna') || title.includes('frispark')) {
        return 'set_piece';
      }
      if (title.includes('press')) {
        return 'pressing';
      }
      if (title.includes('försvar')) {
        return 'defending';
      }
    }
    
    // Död boll (hörna, frispark, inkast)
    if (title.includes('hörna') || title.includes('frispark') || title.includes('inkast')) {
      return 'set_piece';
    }
    
    // Pressing
    if (title.includes('press') || description.includes('högt tryck')) {
      return 'pressing';
    }
    
    // Kontring
    if (title.includes('kontring') || title.includes('snabb') || title.includes('övergång')) {
      return 'transition_attack';
    }
    
    // Baserat på bollposition och possession
    if (possession === 'opponent') {
      // De har bollen
      if (y > 67) {
        return 'defending';  // I vår tredjedel - FARLIGT!
      }
      if (y < 34) {
        return 'transition_defense';  // Vi förlorade bollen i deras tredjedel
      }
      return 'defending';
    }
    
    // Vi har bollen
    if (y > 67) {
      // I vår tredjedel
      return 'build_up';
    }
    
    if (y < 34) {
      // I deras tredjedel
      return 'attack';
    }
    
    // Mittfältet - övergång
    return 'transition_attack';
  }
  
  /**
   * Bestäm formation och pitch-typ
   */
  private determineFormationAndPitch(scenario: any): { 
    formation: Formation; 
    pitchType: '5v5' | '7v7' | '9v9' | '11v11' 
  } {
    // Räkna antal spelare
    const teammates = scenario.setup?.teammates?.length || 0;
    const opponents = scenario.setup?.opponents?.length || 0;
    const totalPlayers = teammates + opponents + 2; // +2 för spelaren och målvakten
    
    // Kolla ageGroup
    const ageGroup = scenario.ageGroup || '';
    
    // Bestäm pitch-typ
    let pitchType: '5v5' | '7v7' | '9v9' | '11v11';
    if (ageGroup === '7-9' || totalPlayers <= 7) {
      pitchType = '7v7';
    } else if (ageGroup === '10-12' || totalPlayers <= 9) {
      pitchType = '9v9';
    } else {
      pitchType = '11v11';
    }
    
    // Hämta lämplig formation
    let formation: Formation;
    if (pitchType === '7v7') {
      formation = FORMATIONS['7_231'];
    } else {
      formation = FORMATIONS['442'];  // Default för 11v11
    }
    
    return { formation, pitchType };
  }
  
  /**
   * Hitta vem som har bollen
   */
  private findBallHolder(scenario: any, ballPosition: PercentCoordinate): AutoGameContext['ballHolder'] | undefined {
    const threshold = 3; // 3% avstånd = har bollen
    
    // Kolla spelaren själv
    if (scenario.setup?.playerPosition) {
      const distance = this.calculateDistance(ballPosition, scenario.setup.playerPosition);
      if (distance < threshold) {
        return {
          position: scenario.setup.playerPosition,
          role: 'player',
          team: 'own'
        };
      }
    }
    
    // Kolla lagkamrater
    if (scenario.setup?.teammates) {
      for (const teammate of scenario.setup.teammates) {
        const distance = this.calculateDistance(ballPosition, teammate.position);
        if (distance < threshold) {
          return {
            position: teammate.position,
            role: 'teammate',
            team: 'own'
          };
        }
      }
    }
    
    // Kolla motståndare
    if (scenario.setup?.opponents) {
      for (const opponent of scenario.setup.opponents) {
        const distance = this.calculateDistance(ballPosition, opponent.position);
        if (distance < threshold) {
          return {
            position: opponent.position,
            role: 'opponent',
            team: 'opponent'
          };
        }
      }
    }
    
    return undefined; // Lös boll
  }
  
  /**
   * Beräkna avstånd mellan två punkter
   */
  private calculateDistance(p1: PercentCoordinate, p2: PercentCoordinate): number {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
  
  /**
   * Verifiera att gameContext är logisk
   */
  validateGameContext(context: AutoGameContext): boolean {
    // Kolla att bollposition är inom planen
    if (context.ballPosition.x < 0 || context.ballPosition.x > 100 ||
        context.ballPosition.y < 0 || context.ballPosition.y > 100) {
      console.warn('⚠️ Ball position outside pitch bounds');
      return false;
    }
    
    // Kolla att phase matchar possession
    if (context.possession === 'opponent' && context.phase === 'attack') {
      console.warn('⚠️ Logical error: opponent has ball but phase is attack');
      return false;
    }
    
    if (context.possession === 'own' && context.phase === 'defending') {
      console.warn('⚠️ Logical error: we have ball but phase is defending');
      return false;
    }
    
    return true;
  }
  
  /**
   * Beskriv gameContext på svenska (för debugging)
   */
  describeGameContext(context: AutoGameContext): string {
    const phaseDescriptions = {
      'build_up': 'Uppbyggnadsfas från eget försvar',
      'attack': 'Attackfas i motståndarens halva',
      'transition_attack': 'Övergång från försvar till anfall (KONTRING!)',
      'transition_defense': 'Övergång från anfall till försvar',
      'set_piece': 'Död boll (hörna, frispark, inkast)',
      'pressing': 'Högt tryck på motståndaren',
      'defending': 'Defensiv organisation'
    };
    
    const possessionText = context.possession === 'own' ? 'Vi har bollen' : 'Motståndaren har bollen';
    const phaseText = phaseDescriptions[context.phase];
    
    return `${possessionText} - ${phaseText}`;
  }
}

// Export singleton instance
export const footballIntelligence = new FootballIntelligence();

/**
 * Helper: Lägg till gameContext till scenario automatiskt
 */
export function enrichScenarioWithGameContext(scenario: any): any {
  // Om scenario redan har gameContext, använd det
  if (scenario.gameContext) {
    console.log(`✅ Scenario ${scenario.id} already has gameContext`);
    return scenario;
  }
  
  // Auto-generera gameContext
  const gameContext = footballIntelligence.autoGenerateGameContext(scenario);
  
  // Validera
  if (!footballIntelligence.validateGameContext(gameContext)) {
    console.warn(`⚠️ Invalid gameContext for ${scenario.id}, skipping`);
    return scenario;
  }
  
  // Beskriv för debugging
  const description = footballIntelligence.describeGameContext(gameContext);
  console.log(`🧠 ${scenario.id}: ${description}`);
  
  // Returnera scenario med gameContext
  return {
    ...scenario,
    gameContext
  };
}

