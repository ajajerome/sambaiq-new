/**
 * Smart Drawing Engine - The Brain of SambaIQ
 * Intelligent validation and feedback system for drawing-based football scenarios
 */

import { PitchZone, getZoneFromCoordinates, getZoneName } from './pitchZones';
import {
  SmartDrawingScenario,
  DrawingPath,
  PathPoint,
  DetailedResult,
  PlayerProgressionContext,
  SolutionOption,
  CoachingQuote,
  TacticalIQGain,
  ZoneTolerance,
} from '../types/smartDrawing';

export class SmartDrawingEngine {
  
  /**
   * Main validation method - validates a drawing against a scenario
   */
  validate(
    userDrawing: DrawingPath,
    scenario: SmartDrawingScenario,
    playerContext: PlayerProgressionContext
  ): DetailedResult {
    try {
      console.log('🧠 Smart Drawing Engine - Starting Validation');
      console.log('📊 Scenario:', scenario.id, scenario.title);
      console.log('👤 Player Level:', playerContext.player.currentLevel);
      
      // 1. Analyze the drawing
      const drawingAnalysis = this.analyzeDrawing(userDrawing);
      console.log('🎨 Drawing Analysis:', drawingAnalysis);
      
      // 2. Calculate base score
      const baseScore = this.calculateBaseScore(
        userDrawing,
        scenario,
        drawingAnalysis
      );
      console.log('📈 Base Score:', baseScore);
      
      // 3. Apply level-based adjustments
      const adjustedScore = this.applyLevelAdjustment(
        baseScore,
        playerContext.player.currentLevel,
        scenario.difficulty
      );
      console.log('✨ Adjusted Score:', adjustedScore);
      
      // 4. Calculate XP rewards
      const xpEarned = this.calculateXP(
        adjustedScore,
        scenario,
        playerContext,
        !playerContext.collections.scenariosMastered.includes(scenario.id)
      );
      console.log('💎 XP Earned:', xpEarned);
      
      // 5. Calculate tactical IQ updates
      const tacticalIQUpdates = this.calculateTacticalIQUpdates(
        adjustedScore,
        scenario
      );
      console.log('🧠 Tactical IQ Updates:', tacticalIQUpdates);
      
      // 6. Generate personalized feedback
      const feedback = this.generateFeedback(
        adjustedScore,
        scenario,
        playerContext,
        drawingAnalysis
      );
      console.log('💬 Feedback:', feedback);
      
      // 7. Select coaching quote
      const coachingQuote = this.selectCoachingQuote(
        adjustedScore,
        scenario
      );
      
      // 8. Calculate progression impact
      const progressionImpact = this.calculateProgressionImpact(
        xpEarned,
        tacticalIQUpdates,
        playerContext
      );
      
      // 9. Prepare result
      const result: DetailedResult = {
        isCorrect: adjustedScore >= 60,
        score: adjustedScore,
        xpEarned: Math.round(xpEarned),
        tacticalIQUpdates,
        feedback,
        coachingQuote,
        progressionImpact,
        showHints: adjustedScore < 40,
        visualFeedback: {
          showOptimalPath: adjustedScore < 60,
          alternativeSolutions: adjustedScore >= 60 && adjustedScore < 95 
            ? scenario.validationRules.multipleSolutions.alternatives
            : undefined
        }
      };
      
      console.log('✅ Validation Complete:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Smart Drawing Engine Error:', error);
      // Fallback to safe result
      return this.createFallbackResult(playerContext);
    }
  }
  
  /**
   * Analyze the drawing path to extract key metrics
   */
  private analyzeDrawing(drawing: DrawingPath): {
    startZone: PitchZone;
    endZone: PitchZone;
    direction: 'forward' | 'backward' | 'lateral';
    distance: number;
    pathZones: PitchZone[];
  } {
    const startZone = drawing.startZone;
    const endZone = drawing.endZone;
    
    // Determine direction based on Y coordinate change
    const startRow = startZone.charAt(1);
    const endRow = endZone.charAt(1);
    let direction: 'forward' | 'backward' | 'lateral';
    
    if (parseInt(endRow) > parseInt(startRow)) {
      direction = 'forward';
    } else if (parseInt(endRow) < parseInt(startRow)) {
      direction = 'backward';
    } else {
      direction = 'lateral';
    }
    
    // Calculate path zones (simplified - would be more complex in full implementation)
    const pathZones: PitchZone[] = [startZone, endZone];
    
    return {
      startZone,
      endZone,
      direction,
      distance: drawing.distance,
      pathZones
    };
  }
  
  /**
   * Calculate base score (0-100) based on validation rules
   */
  private calculateBaseScore(
    drawing: DrawingPath,
    scenario: SmartDrawingScenario,
    analysis: ReturnType<typeof this.analyzeDrawing>
  ): number {
    let score = 0;
    const rules = scenario.validationRules;
    
    // 1. START ZONE VALIDATION (20 points)
    const startZoneScore = this.validateZone(
      analysis.startZone,
      rules.zoneValidation.startZone.required,
      rules.zoneValidation.startZone.tolerance
    );
    score += startZoneScore * 20;
    
    // 2. END ZONE VALIDATION (40 points) - Most important!
    const endZoneScore = this.validateZone(
      analysis.endZone,
      rules.zoneValidation.endZone.required,
      rules.zoneValidation.endZone.tolerance
    );
    score += endZoneScore * 40;
    
    // 3. DIRECTION VALIDATION (20 points)
    if (rules.directionValidation) {
      const directionScore = this.validateDirection(
        analysis.direction,
        rules.directionValidation.required
      );
      score += directionScore * 20;
    } else {
      score += 20; // No direction requirement = full points
    }
    
    // 4. DISTANCE VALIDATION (10 points)
    if (rules.distanceValidation) {
      const distanceScore = this.validateDistance(
        analysis.distance,
        rules.distanceValidation
      );
      score += distanceScore * 10;
    } else {
      score += 10; // No distance requirement = full points
    }
    
    // 5. PATH VALIDATION (10 points)
    if (rules.zoneValidation.pathRequirements) {
      const pathScore = this.validatePath(
        analysis.pathZones,
        rules.zoneValidation.pathRequirements
      );
      score += pathScore * 10;
    } else {
      score += 10; // No path requirement = full points
    }
    
    return Math.min(Math.max(score, 0), 100);
  }
  
  /**
   * Validate if a zone matches the required zone(s) with tolerance
   */
  private validateZone(
    actualZone: PitchZone,
    requiredZone: PitchZone | PitchZone[],
    tolerance: ZoneTolerance
  ): number {
    const required = Array.isArray(requiredZone) ? requiredZone : [requiredZone];
    
    // Exact match
    if (required.includes(actualZone)) {
      return 1.0;
    }
    
    // Adjacent tolerance
    if (tolerance === 'adjacent') {
      const adjacentZones = this.getAdjacentZones(actualZone);
      if (required.some(z => adjacentZones.includes(z))) {
        return 0.8; // 80% for adjacent
      }
    }
    
    // Same third tolerance
    if (tolerance === 'same_third') {
      const actualThird = this.getThird(actualZone);
      if (required.some(z => this.getThird(z) === actualThird)) {
        return 0.6; // 60% for same third
      }
    }
    
    return 0; // No match
  }
  
  /**
   * Get adjacent zones for a given zone
   */
  private getAdjacentZones(zone: PitchZone): PitchZone[] {
    const col = zone.charAt(0);
    const row = parseInt(zone.charAt(1));
    const adjacent: PitchZone[] = [];
    
    // Same row
    if (col !== 'A') adjacent.push(`${String.fromCharCode(col.charCodeAt(0) - 1)}${row}` as PitchZone);
    if (col !== 'C') adjacent.push(`${String.fromCharCode(col.charCodeAt(0) + 1)}${row}` as PitchZone);
    
    // Above/below
    if (row > 1) adjacent.push(`${col}${row - 1}` as PitchZone);
    if (row < 5) adjacent.push(`${col}${row + 1}` as PitchZone);
    
    return adjacent;
  }
  
  /**
   * Get the third of the pitch for a zone
   */
  private getThird(zone: PitchZone): 'defensive' | 'middle' | 'attacking' {
    const row = parseInt(zone.charAt(1));
    if (row <= 2) return 'defensive';
    if (row === 3) return 'middle';
    return 'attacking';
  }
  
  /**
   * Validate direction
   */
  private validateDirection(
    actualDirection: 'forward' | 'backward' | 'lateral',
    requiredDirection: 'forward' | 'backward' | 'lateral' | 'any'
  ): number {
    if (requiredDirection === 'any') return 1.0;
    return actualDirection === requiredDirection ? 1.0 : 0.3;
  }
  
  /**
   * Validate distance
   */
  private validateDistance(
    actualDistance: number,
    validation: { minDistance: number; maxDistance: number; optimalDistance: number }
  ): number {
    if (actualDistance < validation.minDistance) return 0.5;
    if (actualDistance > validation.maxDistance) return 0.5;
    
    // Calculate how close to optimal
    const deviation = Math.abs(actualDistance - validation.optimalDistance);
    const maxDeviation = Math.max(
      validation.optimalDistance - validation.minDistance,
      validation.maxDistance - validation.optimalDistance
    );
    
    return 1.0 - (deviation / maxDeviation) * 0.5; // 0.5 to 1.0
  }
  
  /**
   * Validate path (simplified)
   */
  private validatePath(
    pathZones: PitchZone[],
    requirements: {
      mustPassThrough?: PitchZone[];
      cannotPassThrough?: PitchZone[];
      preferredPath?: PitchZone[];
    }
  ): number {
    let score = 1.0;
    
    // Check forbidden zones
    if (requirements.cannotPassThrough) {
      const passedThroughForbidden = pathZones.some(z => 
        requirements.cannotPassThrough!.includes(z)
      );
      if (passedThroughForbidden) score *= 0.3;
    }
    
    // Check required zones
    if (requirements.mustPassThrough) {
      const passedThroughRequired = requirements.mustPassThrough.every(reqZ =>
        pathZones.includes(reqZ)
      );
      if (!passedThroughRequired) score *= 0.5;
    }
    
    return score;
  }
  
  /**
   * Apply level-based score adjustment
   */
  private applyLevelAdjustment(
    baseScore: number,
    playerLevel: number,
    scenarioDifficulty: number
  ): number {
    // Beginners get a boost
    if (playerLevel < 5) {
      return Math.min(baseScore + 5, 100);
    }
    
    // Advanced players get tougher standards
    if (playerLevel > 15 && scenarioDifficulty < 7) {
      return Math.max(baseScore - 5, 0);
    }
    
    return baseScore;
  }
  
  /**
   * Calculate XP earned with all bonuses
   */
  private calculateXP(
    score: number,
    scenario: SmartDrawingScenario,
    playerContext: PlayerProgressionContext,
    isFirstTime: boolean
  ): number {
    let xp = scenario.xpRewards.baseXP;
    
    // Perfect bonus
    if (score >= 95) {
      xp += scenario.xpRewards.perfectBonus;
    }
    
    // First time bonus
    if (isFirstTime) {
      xp += scenario.xpRewards.firstTimeBonus;
    }
    
    // Streak multiplier
    if (scenario.xpRewards.streakMultiplier) {
      xp *= playerContext.engagement.streakMultiplier;
    }
    
    // Difficulty multiplier
    xp *= (1 + (scenario.difficulty - 1) * 0.1); // +10% per difficulty level
    
    return xp;
  }
  
  /**
   * Calculate tactical IQ updates
   */
  private calculateTacticalIQUpdates(
    score: number,
    scenario: SmartDrawingScenario
  ): TacticalIQGain {
    const updates: TacticalIQGain = {};
    
    if (score >= 60) {
      // Success - gain IQ
      Object.entries(scenario.xpRewards.tacticalIQGain).forEach(([skill, gain]) => {
        updates[skill] = gain;
      });
    } else {
      // Failure - slight decrease
      Object.keys(scenario.xpRewards.tacticalIQGain).forEach(skill => {
        updates[skill] = -1;
      });
    }
    
    return updates;
  }
  
  /**
   * Generate personalized feedback based on score and player level
   */
  private generateFeedback(
    score: number,
    scenario: SmartDrawingScenario,
    playerContext: PlayerProgressionContext,
    analysis: ReturnType<typeof this.analyzeDrawing>
  ): string {
    const level = playerContext.player.currentLevel;
    
    // Perfect score
    if (score >= 95) {
      if (level <= 5) return "Perfekt! 🌟 Du hittade den bästa lösningen!";
      if (level <= 15) return `Utmärkt! Du förstår ${scenario.tacticalSituation.tacticalPrinciple} perfekt!`;
      return `Mästerligt! Professionell läsning av situationen. ${scenario.tacticalSituation.coachingSource?.academy} kvalitet!`;
    }
    
    // Great score
    if (score >= 80) {
      if (level <= 5) return `Bra jobbat! ⚽ Du passade till ${getZoneName(analysis.endZone)}.`;
      if (level <= 15) return `Bra val! Det var en smart lösning för situationen.`;
      return `Solidt beslut! Det finns en ännu bättre lösning - se den gula pricken.`;
    }
    
    // Good score
    if (score >= 60) {
      if (level <= 5) return "Det funkar! Kan du hitta en ännu bättre lösning?";
      if (level <= 15) return "OK val, men titta på de fria spelarna igen.";
      return `Acceptabelt, men ${scenario.tacticalSituation.tacticalPrinciple} kräver mer precision.`;
    }
    
    // Failed
    if (level <= 5) return "Försök igen! Titta på den gröna spelaren.";
    if (level <= 15) return `Inte helt rätt. Tänk på ${scenario.tacticalSituation.category} principer.`;
    return `Fel analys av situationen. Överväg ${scenario.tacticalSituation.tacticalPrinciple}.`;
  }
  
  /**
   * Select appropriate coaching quote
   */
  private selectCoachingQuote(
    score: number,
    scenario: SmartDrawingScenario
  ): CoachingQuote | undefined {
    const quotes = scenario.feedbackSystem.coachingQuotes;
    
    if (score >= 80 && quotes.success.length > 0) {
      return quotes.success[Math.floor(Math.random() * quotes.success.length)];
    }
    
    if (score >= 60 && quotes.partial.length > 0) {
      return quotes.partial[Math.floor(Math.random() * quotes.partial.length)];
    }
    
    if (score < 60 && quotes.incorrect.length > 0) {
      return quotes.incorrect[Math.floor(Math.random() * quotes.incorrect.length)];
    }
    
    return undefined;
  }
  
  /**
   * Calculate progression impact
   */
  private calculateProgressionImpact(
    xpEarned: number,
    tacticalIQUpdates: TacticalIQGain,
    playerContext: PlayerProgressionContext
  ): {
    newTotalXP: number;
    willLevelUp: boolean;
    badgesUnlocked: string[];
    streakMaintained: boolean;
  } {
    const newTotalXP = playerContext.player.totalXP + xpEarned;
    const willLevelUp = newTotalXP >= playerContext.player.xpToNextLevel + playerContext.player.totalXP;
    
    return {
      newTotalXP,
      willLevelUp,
      badgesUnlocked: [], // Would check badge conditions
      streakMaintained: true
    };
  }
  
  /**
   * Create a safe fallback result if validation fails
   */
  private createFallbackResult(
    playerContext: PlayerProgressionContext
  ): DetailedResult {
    return {
      isCorrect: false,
      score: 0,
      xpEarned: 10, // Consolation XP
      tacticalIQUpdates: {},
      feedback: "Något gick fel. Försök igen!",
      progressionImpact: {
        newTotalXP: playerContext.player.totalXP + 10,
        willLevelUp: false,
        badgesUnlocked: [],
        streakMaintained: true
      },
      showHints: true
    };
  }
}

// Export singleton instance
export const smartDrawingEngine = new SmartDrawingEngine();


