/**
 * ⚽ GAME STATE MANAGER
 * 
 * Hanterar dynamiskt spelläge, bollposition, tryck och övergångar.
 * Detta ger ValidationAI kontext om VAD SOM HÄNDER JUST NU på planen.
 * 
 * @module gameStateManager
 */

import { Formation } from '../types/formations';
import { PercentCoordinate } from '../types/questionContext';
import { 
  PitchContext, 
  PitchType, 
  GamePhase, 
  pitchIntelligence 
} from './pitchIntelligence';

/**
 * GAME STATE - Fullständigt läge
 */
export interface GameState {
  // Grundläggande state
  phase: GamePhase;
  ballPosition: PercentCoordinate;
  lastBallPosition: PercentCoordinate | null;
  
  // Bollinnehav
  possession: 'own' | 'opponent' | 'loose';
  ballHolder?: {
    id: string;
    position: PercentCoordinate;
    role: string;
    team: 'own' | 'opponent';
  };
  
  // Taktiska faktorer
  pressure: 'low' | 'medium' | 'high';
  tempo: 'slow' | 'medium' | 'fast';
  
  // Timing
  lastTransition?: {
    from: GamePhase;
    to: GamePhase;
    timestamp: number;
  };
  
  // Formation & setup
  formation: Formation;
  pitchType: PitchType;
}

/**
 * GAME EVENT - Händelser som påverkar spelläget
 */
export type GameEvent =
  | { type: 'pass'; from: PercentCoordinate; to: PercentCoordinate; success: boolean }
  | { type: 'shot'; from: PercentCoordinate; onTarget: boolean }
  | { type: 'dribble'; from: PercentCoordinate; to: PercentCoordinate }
  | { type: 'tackle'; at: PercentCoordinate; success: boolean }
  | { type: 'clearance'; from: PercentCoordinate }
  | { type: 'interception'; at: PercentCoordinate }
  | { type: 'turnover'; at: PercentCoordinate }
  | { type: 'set_piece'; position: PercentCoordinate; pieceType: 'corner' | 'free_kick' | 'throw_in' };

/**
 * GAME STATE MANAGER CLASS
 */
export class GameStateManager {
  private currentState: GameState;
  private eventHistory: GameEvent[] = [];
  
  constructor(
    formation: Formation,
    pitchType: PitchType,
    initialBallPosition: PercentCoordinate,
    possession: 'own' | 'opponent' = 'own'
  ) {
    this.currentState = {
      phase: this.calculateInitialPhase(initialBallPosition, possession),
      ballPosition: initialBallPosition,
      lastBallPosition: null,
      possession,
      pressure: 'medium',
      tempo: 'medium',
      formation,
      pitchType
    };
  }
  
  /**
   * Hämta nuvarande state
   */
  getState(): GameState {
    return { ...this.currentState };
  }
  
  /**
   * Uppdatera bollposition (triggar automatiska state-ändringar)
   */
  updateBallPosition(newPosition: PercentCoordinate, newPossession?: 'own' | 'opponent' | 'loose') {
    const oldPosition = this.currentState.ballPosition;
    const oldPhase = this.currentState.phase;
    
    // Uppdatera position
    this.currentState.lastBallPosition = oldPosition;
    this.currentState.ballPosition = newPosition;
    
    // Uppdatera possession om angiven
    if (newPossession) {
      this.currentState.possession = newPossession;
    }
    
    // Räkna ut ny fas
    const newPhase = this.calculatePhase(newPosition, this.currentState.possession);
    
    // Har vi övergång?
    if (newPhase !== oldPhase) {
      this.currentState.lastTransition = {
        from: oldPhase,
        to: newPhase,
        timestamp: Date.now()
      };
      console.log(`⚽ ÖVERGÅNG: ${oldPhase} → ${newPhase}`);
    }
    
    this.currentState.phase = newPhase;
    
    // Uppdatera pressure baserat på ny position
    this.currentState.pressure = this.calculatePressure(newPosition, this.currentState.possession);
    
    // Uppdatera tempo baserat på övergång
    this.currentState.tempo = this.calculateTempo();
  }
  
  /**
   * Registrera en game event
   */
  registerEvent(event: GameEvent) {
    this.eventHistory.push(event);
    
    // Uppdatera state baserat på event
    switch (event.type) {
      case 'pass':
        this.updateBallPosition(event.to, 'own');
        break;
      
      case 'shot':
        // Bollen stannar kvar efter skott (förenkling)
        break;
      
      case 'dribble':
        this.updateBallPosition(event.to, 'own');
        break;
      
      case 'tackle':
      case 'interception':
        if (event.success) {
          this.updateBallPosition(event.at, 'opponent');
        }
        break;
      
      case 'turnover':
        this.updateBallPosition(event.at, 'opponent');
        break;
      
      case 'set_piece':
        this.updateBallPosition(event.position, 'own');
        this.currentState.phase = 'set_piece';
        this.currentState.tempo = 'slow';
        break;
    }
  }
  
  /**
   * Skapa PitchContext för intelligens-systemet
   */
  createPitchContext(): PitchContext {
    return pitchIntelligence.createContext(
      this.currentState.pitchType,
      this.currentState.formation,
      this.currentState.ballPosition,
      this.currentState.ballHolder
    );
  }
  
  /**
   * Beräkna initial fas baserat på position
   */
  private calculateInitialPhase(position: PercentCoordinate, possession: 'own' | 'opponent'): GamePhase {
    return this.calculatePhase(position, possession);
  }
  
  /**
   * Beräkna spelläge baserat på bollposition och innehavare
   */
  private calculatePhase(position: PercentCoordinate, possession: 'own' | 'opponent' | 'loose'): GamePhase {
    const y = position.y;
    
    // Lös boll
    if (possession === 'loose') {
      return 'transition_defense'; // Default till defensiv övergång
    }
    
    // Motståndaren har bollen
    if (possession === 'opponent') {
      if (y > 67) return 'defending';           // Egen tredjedel - försvara!
      if (y > 34) return 'defending';           // Mittfältet - försvara
      return 'transition_defense';              // Deras tredjedel - övergång
    }
    
    // Vi har bollen
    if (y > 67) return 'build_up';              // Egen tredjedel - bygg upp
    if (y > 34) return 'transition_attack';     // Mittfältet - övergång attack
    return 'attack';                            // Deras tredjedel - attack!
  }
  
  /**
   * Beräkna pressure-nivå
   */
  private calculatePressure(position: PercentCoordinate, possession: 'own' | 'opponent' | 'loose'): 'low' | 'medium' | 'high' {
    const y = position.y;
    
    if (possession === 'opponent') {
      // De har bollen - hur farligt är det?
      if (y > 67) return 'high';   // I vår tredjedel - FARLIGT!
      if (y < 34) return 'low';    // I deras tredjedel - lugnt
      return 'medium';
    }
    
    // Vi har bollen - hur högt pressar de?
    if (y > 67) return 'high';     // Vi har boll i egen tredjedel - de pressar hårt
    if (y < 34) return 'low';      // Vi har boll i deras tredjedel - de är defensiva
    return 'medium';
  }
  
  /**
   * Beräkna tempo baserat på övergångar och events
   */
  private calculateTempo(): 'slow' | 'medium' | 'fast' {
    // Kolla senaste övergången
    if (this.currentState.lastTransition) {
      const timeSinceTransition = Date.now() - this.currentState.lastTransition.timestamp;
      
      // Snabb övergång = högt tempo
      if (timeSinceTransition < 3000) {
        if (
          this.currentState.lastTransition.from === 'defending' &&
          this.currentState.lastTransition.to === 'transition_attack'
        ) {
          return 'fast'; // Snabb kontring!
        }
      }
    }
    
    // Död boll = långsamt tempo
    if (this.currentState.phase === 'set_piece') {
      return 'slow';
    }
    
    // Kolla senaste events för tempobedömning
    const recentEvents = this.eventHistory.slice(-3);
    const hasQuickPasses = recentEvents.filter(e => e.type === 'pass').length >= 2;
    
    if (hasQuickPasses) return 'fast';
    
    return 'medium';
  }
  
  /**
   * Få taktiska rekommendationer baserat på nuvarande state
   */
  getTacticalAdvice(): {
    phase: GamePhase;
    suggestion: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
  } {
    const { phase, pressure, ballPosition } = this.currentState;
    
    // KRITISKA SITUATIONER
    if (phase === 'defending' && pressure === 'high') {
      if (ballPosition.y > 82) {
        return {
          phase,
          suggestion: 'FARLIGT! Motståndaren är i vår straffarea. Täck passningsmål och blockera skottlinjer.',
          priority: 'critical'
        };
      }
      return {
        phase,
        suggestion: 'Högt tryck i defensiven. Kompaktera laget och täck farliga ytor.',
        priority: 'high'
      };
    }
    
    // ATTACKSITUATIONER
    if (phase === 'attack') {
      const zone = pitchIntelligence.findZone(ballPosition);
      if (zone?.id === 'penalty_area_opponent') {
        return {
          phase,
          suggestion: 'I straffområdet! Sök skott eller djupledpassning.',
          priority: 'high'
        };
      }
      return {
        phase,
        suggestion: 'I attackerande tredjedel. Skapa numerärt överläge eller använd kanterna.',
        priority: 'medium'
      };
    }
    
    // ÖVERGÅNGAR
    if (phase === 'transition_attack') {
      return {
        phase,
        suggestion: 'Kontringssituation! Spela framåt snabbt innan försvaret organiserar sig.',
        priority: 'high'
      };
    }
    
    if (phase === 'transition_defense') {
      return {
        phase,
        suggestion: 'Defensiv övergång. Återta positioner och försök vinna tillbaka bollen högt.',
        priority: 'medium'
      };
    }
    
    // UPPBYGGNAD
    if (phase === 'build_up') {
      if (pressure === 'high') {
        return {
          phase,
          suggestion: 'Högt tryck i uppbyggnad. Spela enkelt eller gå långt.',
          priority: 'medium'
        };
      }
      return {
        phase,
        suggestion: 'Bygg upp lugnt. Sök progressiv passning eller bytesspel.',
        priority: 'low'
      };
    }
    
    // DÖD BOLL
    if (phase === 'set_piece') {
      return {
        phase,
        suggestion: 'Död boll. Använd tränad spelplan och skapa numerärt överläge.',
        priority: 'medium'
      };
    }
    
    // DEFAULT
    return {
      phase,
      suggestion: 'Analysera situationen och kommunicera med laget.',
      priority: 'low'
    };
  }
  
  /**
   * Reset state (för nytt scenario)
   */
  reset(
    formation: Formation,
    pitchType: PitchType,
    initialBallPosition: PercentCoordinate,
    possession: 'own' | 'opponent' = 'own'
  ) {
    this.currentState = {
      phase: this.calculateInitialPhase(initialBallPosition, possession),
      ballPosition: initialBallPosition,
      lastBallPosition: null,
      possession,
      pressure: 'medium',
      tempo: 'medium',
      formation,
      pitchType
    };
    this.eventHistory = [];
  }
  
  /**
   * Få event-historik
   */
  getEventHistory(): GameEvent[] {
    return [...this.eventHistory];
  }
  
  /**
   * Analysera senaste händelserna för mönster
   */
  analyzeRecentPattern(): {
    dominantPattern: 'pressing' | 'possession' | 'counter_attack' | 'defensive' | 'unknown';
    confidence: number;
  } {
    const recentEvents = this.eventHistory.slice(-10);
    
    if (recentEvents.length < 3) {
      return { dominantPattern: 'unknown', confidence: 0 };
    }
    
    // Räkna event-typer
    const passes = recentEvents.filter(e => e.type === 'pass').length;
    const tackles = recentEvents.filter(e => e.type === 'tackle').length;
    const shots = recentEvents.filter(e => e.type === 'shot').length;
    
    // Identifiera mönster
    if (tackles >= 3) {
      return { dominantPattern: 'pressing', confidence: 0.7 };
    }
    
    if (passes >= 5 && shots === 0) {
      return { dominantPattern: 'possession', confidence: 0.8 };
    }
    
    if (this.currentState.tempo === 'fast' && this.currentState.phase === 'transition_attack') {
      return { dominantPattern: 'counter_attack', confidence: 0.75 };
    }
    
    if (this.currentState.phase === 'defending' && this.currentState.pressure === 'high') {
      return { dominantPattern: 'defensive', confidence: 0.7 };
    }
    
    return { dominantPattern: 'unknown', confidence: 0.3 };
  }
}

/**
 * HELPER: Skapa GameStateManager från scenario
 */
export function createGameStateFromScenario(
  scenarioSetup: {
    formation?: Formation;
    pitchType?: PitchType;
    ballPosition: PercentCoordinate;
    ballHolder?: {
      id: string;
      position: PercentCoordinate;
      role: string;
      team: 'own' | 'opponent';
    };
  },
  defaultFormation: Formation,
  defaultPitchType: PitchType = '11v11'
): GameStateManager {
  const formation = scenarioSetup.formation || defaultFormation;
  const pitchType = scenarioSetup.pitchType || defaultPitchType;
  const possession = scenarioSetup.ballHolder?.team || 'own';
  
  const manager = new GameStateManager(
    formation,
    pitchType,
    scenarioSetup.ballPosition,
    possession
  );
  
  // Sätt ballHolder om angiven
  if (scenarioSetup.ballHolder) {
    const state = manager.getState();
    state.ballHolder = scenarioSetup.ballHolder;
  }
  
  return manager;
}

