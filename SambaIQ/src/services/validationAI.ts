/**
 * 🧠 ValidationAI - Kontextbaserad Ritningstolkning
 * 
 * Tolkar spelarens ritning i kontext av den fråga som ställts.
 * Ger pedagogisk, åldersanpassad feedback baserad på:
 * - Frågetext och intention
 * - Spelarens ritning
 * - Fotbollskunskap från källor
 * - Spelarens ålder och nivå
 */

import {
  QuestionContext,
  RawDrawing,
  ValidationResult,
  ValidationIssue,
  DifficultyLevel,
  ExpectedAction,
  PercentCoordinate,
  ZoneDefinition,
  GridCoordinate
} from '../types/questionContext';
import { PitchZone, getZoneFromCoordinates } from '../utils/pitchZones';
import { getPlayerContext, updatePlayerProgress } from '../utils/drawingHelpers';
import { PlayerProgressionContext } from '../types/smartDrawing';
import AsyncStorage from '@react-native-async-storage/async-storage';
// 🧠 INTELLIGENT PITCH SYSTEM INTEGRATION
import { pitchIntelligence, PitchContext } from './pitchIntelligence';
import { GameStateManager, createGameStateFromScenario } from './gameStateManager';
import { FORMATIONS, Formation, getFormationByPlayerCount } from '../types/formations';

// ============================================================================
// VALIDATION AI ENGINE
// ============================================================================

export class ValidationAI {
  
  /**
   * Main validation method - validates drawing against question context
   * WITH FULL PROGRESSION INTEGRATION
   */
  async validate(
    drawing: RawDrawing,
    context: QuestionContext,
    scenarioId: string = 'ai_generated',
    playerContext?: PlayerProgressionContext
  ): Promise<ValidationResult> {
    try {
      // 1. ACTION VALIDATION: Rätt typ av handling?
      const actionValidation = this.validateAction(drawing, context);
      if (!actionValidation.valid) {
        return actionValidation;
      }
      
      // 2. BOUNDS VALIDATION: Inom planen?
      const boundsValidation = this.validateBounds(drawing);
      if (!boundsValidation.valid) {
        return boundsValidation;
      }
      
      // 3. TARGET VALIDATION: Rätt destination?
      const targetValidation = this.validateTarget(drawing, context);
      if (!targetValidation.valid) {
        return targetValidation;
      }
      
      // 3.5. CIRCLE SIZE VALIDATION: För stor/slarvig cirkel? (för theory_practice)
      if (drawing.type === 'circle') {
        const circleSizeValidation = this.validateCircleSize(drawing, context);
        if (!circleSizeValidation.valid) {
          return circleSizeValidation;
        }
      }
      
      // 4. PATH VALIDATION: Blockerad väg?
      const pathValidation = this.validatePath(drawing, context);
      if (!pathValidation.valid) {
        return pathValidation;
      }
      
      // 5. DISTANCE VALIDATION: Rätt avstånd?
      const distanceValidation = this.validateDistance(drawing, context);
      if (!distanceValidation.valid) {
        return distanceValidation;
      }
      
      // 🧠 6. INTELLIGENT TACTICAL VALIDATION (if context available)
      let tacticalBonus = 0;
      let tacticalFeedback = '';
      
      if (context.gameContext) {
        const tacticalResult = this.validateTacticalDecision(drawing, context);
        if (tacticalResult.score > 60) {
          tacticalBonus = Math.round((tacticalResult.score - 50) / 2); // 0-25 bonus
          tacticalFeedback = tacticalResult.feedback;
        }
      }
      
      // 7. SUCCESS - Generate positive feedback AND UPDATE PROGRESSION
      return await this.generateSuccessFeedback(
        drawing, 
        context, 
        scenarioId, 
        playerContext,
        tacticalBonus,
        tacticalFeedback
      );
      
    } catch (error) {
      console.error('❌ ValidationAI Error:', error);
      return this.createFallbackResult(context);
    }
  }
  
  // ==========================================================================
  // VALIDATION METHODS
  // ==========================================================================
  
  /**
   * 🧠 INTELLIGENT TACTICAL VALIDATION
   * Uses pitch intelligence to validate if the decision is tactically sound
   */
  private validateTacticalDecision(
    drawing: RawDrawing,
    context: QuestionContext
  ): { valid: boolean; score: number; feedback: string } {
    // Return default if no game context
    if (!context.gameContext) {
      return { valid: true, score: 50, feedback: '' };
    }
    
    const { gameContext } = context;
    
    // Create pitch context
    const formation = gameContext.formation || FORMATIONS['442'];
    const pitchType = gameContext.pitchType || '11v11';
    
    const pitchContext = pitchIntelligence.createContext(
      pitchType,
      formation,
      gameContext.ballPosition,
      gameContext.ballHolder
    );
    
    // Validate the tactical decision
    const result = pitchIntelligence.validateTacticalDecision(
      drawing.from,
      drawing.to,
      this.mapExpectedActionToTactical(context.expected_action),
      pitchContext
    );
    
    console.log('🧠 Tactical validation:', result);
    
    return result;
  }
  
  /**
   * Map expected action to tactical action name
   */
  private mapExpectedActionToTactical(action: ExpectedAction): string {
    const mapping: Record<ExpectedAction, string> = {
      'passning': 'passning',
      'skott': 'skott',
      'rörelse': 'rörelse',
      'dribling': 'dribling',
      'positionering': 'positionering',
      'genombrott': 'passning',
      'center': 'passning',
      'försvarsrörelse': 'försvarsrörelse'
    };
    
    return mapping[action] || 'passning';
  }
  
  /**
   * Validate that the action type matches expected action
   */
  private validateAction(
    drawing: RawDrawing,
    context: QuestionContext
  ): ValidationResult {
    // Map drawing types to expected actions
    const actionMap: Record<string, ExpectedAction[]> = {
      'line': ['passning', 'skott', 'genombrott'],
      'arrow': ['passning', 'skott', 'genombrott', 'center'],
      'circle': ['positionering', 'dribling'],
      'freehand': ['rörelse', 'dribling', 'positionering']
    };
    
    const validActions = actionMap[drawing.type] || [];
    
    if (!validActions.includes(context.expected_action)) {
      return {
        valid: false,
        score: 0,
        issue: 'fel_handling',
        feedback: this.getFeedback('fel_handling', context),
        hint: this.getHint('fel_handling', context),
        show_optimal_path: true
      };
    }
    
    return { valid: true, score: 100, feedback: '' };
  }
  
  /**
   * Validate that drawing is within pitch bounds
   */
  private validateBounds(drawing: RawDrawing): ValidationResult {
    const isOutOfBounds = (point: PercentCoordinate) => {
      return point.x < 0 || point.x > 100 || point.y < 0 || point.y > 100;
    };
    
    if (isOutOfBounds(drawing.from) || isOutOfBounds(drawing.to)) {
      return {
        valid: false,
        score: 0,
        issue: 'utanför_plan',
        feedback: 'Din ritning går utanför planen – försök igen!',
        hint: 'Rita inom de vita linjerna',
        show_optimal_path: false
      };
    }
    
    return { valid: true, score: 100, feedback: '' };
  }
  
  /**
   * Validate that drawing ends in correct target zone
   */
  private validateTarget(
    drawing: RawDrawing,
    context: QuestionContext
  ): ValidationResult {
    const endZone = this.getZoneFromPercent(drawing.to);
    const targetZones = this.normalizeZoneDefinition(context.target_zone);
    
    // Check if end point is in any of the target zones
    const isInTarget = this.isPointInZones(drawing.to, targetZones);
    
    if (!isInTarget) {
      return {
        valid: false,
        score: 30, // Partial credit for trying
        issue: 'fel_destination',
        feedback: this.getFeedback('fel_destination', context),
        hint: this.getHint('fel_destination', context),
        show_optimal_path: true,
        highlight_mistakes: true
      };
    }
    
    return { valid: true, score: 100, feedback: '' };
  }
  
  /**
   * Validate that path doesn't cross blocked zones
   */
  private validatePath(
    drawing: RawDrawing,
    context: QuestionContext
  ): ValidationResult {
    if (!context.blocked_by || context.blocked_by.length === 0) {
      return { valid: true, score: 100, feedback: '' };
    }
    
    const blockedZones = this.normalizeZoneDefinition(context.blocked_by);
    
    // Check if path crosses any blocked zone (with SMALLER tolerance than target)
    const pathCrossesBlocker = drawing.path.some(point => 
      this.isPointInZones(point, blockedZones, 10) // 10% tolerance for blockers (vs 20% for targets)
    );
    
    if (pathCrossesBlocker) {
      // Age-appropriate feedback
      const feedback = this.getDifficultyAdjustedFeedback(
        'blockerad_väg',
        context.difficulty_level,
        context
      );
      
      return {
        valid: false,
        score: 40, // Partial credit
        issue: 'blockerad_väg',
        feedback: feedback.message,
        hint: feedback.hint,
        suggestion: feedback.suggestion,
        show_optimal_path: context.difficulty_level <= 'U11',
        highlight_mistakes: true
      };
    }
    
    return { valid: true, score: 100, feedback: '' };
  }
  
  /**
   * Validate distance is within acceptable range
   */
  private validateDistance(
    drawing: RawDrawing,
    context: QuestionContext
  ): ValidationResult {
    if (!context.min_distance && !context.max_distance) {
      return { valid: true, score: 100, feedback: '' };
    }
    
    const distance = this.calculateDistance(drawing.from, drawing.to);
    
    if (context.min_distance && distance < context.min_distance) {
      return {
        valid: false,
        score: 50,
        issue: 'för_kort',
        feedback: this.getFeedback('för_kort', context),
        hint: 'Rita en längre linje',
        show_optimal_path: true
      };
    }
    
    if (context.max_distance && distance > context.max_distance) {
      return {
        valid: false,
        score: 50,
        issue: 'för_lång',
        feedback: this.getFeedback('för_lång', context),
        hint: 'Rita en kortare linje',
        show_optimal_path: true
      };
    }
    
    return { valid: true, score: 100, feedback: '' };
  }
  
  /**
   * 🎯 Validate circle size (för positioneringsscenarier)
   * För stor cirkel = slarvig, för liten = okej
   */
  private validateCircleSize(
    drawing: RawDrawing,
    context: QuestionContext
  ): ValidationResult {
    // Bara för theory_practice scenarios
    if (context.expected_action !== 'positionering' && context.expected_action !== 'move_to_zone') {
      return { valid: true, score: 100, feedback: '' };
    }
    
    // Beräkna cirkelns radie från path-punkterna
    const circleRadius = this.calculateCircleRadius(drawing.path);
    
    // Hämta target area radius (default 15% om inte specificerad)
    const targetRadius = context.target_zone && typeof context.target_zone[0] === 'object' && 'radius' in context.target_zone[0]
      ? (context.target_zone[0] as any).radius
      : 15; // Default
    
    // Max tillåten radie: 2.5x target radius (generös tolerans)
    const maxAllowedRadius = targetRadius * 2.5;
    
    console.log(`🎯 Circle validation: drawn=${circleRadius.toFixed(1)}%, target=${targetRadius}%, max=${maxAllowedRadius.toFixed(1)}%`);
    
    if (circleRadius > maxAllowedRadius) {
      // För stor cirkel - användaren ritar för slarvigt!
      const feedback = this.getDifficultyAdjustedFeedback(
        'för_stor_cirkel',
        context.difficulty_level,
        context
      );
      
      return {
        valid: false,
        score: 40, // Partial credit - de förstod idén
        issue: 'för_stor_cirkel',
        feedback: feedback.message,
        hint: feedback.hint,
        suggestion: 'Rita en mindre, tightare cirkel där du ska positionera dig. Var mer precis!',
        show_optimal_path: false,
        highlight_mistakes: true
      };
    }
    
    return { valid: true, score: 100, feedback: '' };
  }
  
  /**
   * Beräkna en cirkels radie från path-punkter
   */
  private calculateCircleRadius(path: PercentCoordinate[]): number {
    if (path.length < 3) {
      return 0;
    }
    
    // Hitta centrum (medelvärde av alla punkter)
    const centerX = path.reduce((sum, p) => sum + p.x, 0) / path.length;
    const centerY = path.reduce((sum, p) => sum + p.y, 0) / path.length;
    
    // Beräkna medeldistans från centrum till alla punkter (= radie)
    const distances = path.map(p => {
      const dx = p.x - centerX;
      const dy = p.y - centerY;
      return Math.sqrt(dx * dx + dy * dy);
    });
    
    const averageRadius = distances.reduce((sum, d) => sum + d, 0) / distances.length;
    
    return averageRadius;
  }
  
  // ==========================================================================
  // FEEDBACK GENERATION
  // ==========================================================================
  
  /**
   * Generate success feedback with personalization
   * AND UPDATE PROGRESSION SYSTEM
   */
  private async generateSuccessFeedback(
    drawing: RawDrawing,
    context: QuestionContext,
    scenarioId: string,
    playerContext?: PlayerProgressionContext,
    tacticalBonus: number = 0,
    tacticalFeedback: string = ''
  ): Promise<ValidationResult> {
    const baseScore = 100;
    const score = Math.min(100, baseScore + tacticalBonus);
    
    // Calculate XP with all bonuses (including tactical bonus)
    const xpEarned = await this.calculateXP(score, context, scenarioId, playerContext);
    
    // Calculate Tactical IQ updates
    const tacticalIQUpdates = this.calculateTacticalIQUpdates(score, context);
    
    // ✅ UPDATE PROGRESSION SYSTEM
    if (xpEarned > 0) {
      await updatePlayerProgress(
        xpEarned,
        tacticalIQUpdates,
        scenarioId,
        score,
        context.tactical_principle || context.learning_goal
      );
      console.log('✅ Progression updated:', {
        xp: xpEarned,
        tacticalIQ: tacticalIQUpdates,
        scenario: scenarioId,
        tacticalBonus
      });
    }
    
    // Use custom success message if provided
    const targetName = context.target_name || context.player_names?.target || 'målet';
    const baseFeedback = context.success_message || 
      this.getSuccessFeedbackByAge(context.difficulty_level, targetName);
    
    // Add tactical insight for older players
    const tacticalInsight = (context.difficulty_level >= 'U13' && context.tactical_principle)
      ? ` ${context.tactical_principle} är nyckeln här!`
      : '';
    
    // Add intelligent tactical feedback if available
    const intelligentFeedback = tacticalFeedback 
      ? ` 🧠 ${tacticalFeedback}` 
      : '';
    
    return {
      valid: true,
      score,
      feedback: baseFeedback + tacticalInsight + intelligentFeedback,
      learning_achieved: context.learning_goal,
      tactical_insight: context.tactical_principle,
      source_reference: this.getSourceReference(context),
      xp_earned: xpEarned,
      difficulty_adjustment: 'harder', // Progress to harder scenarios
      tacticalIQUpdates: tacticalIQUpdates
    };
  }
  
  /**
   * Get age-appropriate success feedback
   */
  private getSuccessFeedbackByAge(level: DifficultyLevel, targetName: string): string {
    if (level <= 'U9') {
      return `🌟 Perfekt! Du hittade ${targetName}!`;
    }
    if (level <= 'U12') {
      return `⚽ Bra jobbat! Du såg att ${targetName} var bästa valet!`;
    }
    return `🎯 Utmärkt taktiskt val! Passningen till ${targetName} var optimal.`;
  }
  
  /**
   * Get difficulty-adjusted feedback for errors
   */
  private getDifficultyAdjustedFeedback(
    issue: ValidationIssue,
    level: DifficultyLevel,
    context: QuestionContext
  ): { message: string; hint: string; suggestion?: string } {
    const blockerName = context.blocker_names?.[0] || 'motståndaren';
    
    if (issue === 'blockerad_väg') {
      if (level <= 'U9') {
        return {
          message: `${blockerName} står i vägen – försök igen!`,
          hint: 'Rita runt den röda spelaren'
        };
      }
      if (level <= 'U12') {
        return {
          message: `${blockerName} täcker passningsvägen. Hitta en annan vinkel!`,
          hint: 'Leta efter fri yta runt försvararen',
          suggestion: 'Passa till sidan eller framåt'
        };
      }
      return {
        message: `${blockerName} blockerar den direkta passningslinjen.`,
        hint: 'Tänk: Kan du flytta dig för att skapa bättre passningsvinkel?',
        suggestion: 'Överväg att först röra dig för att öppna passningslinje, eller leta efter en tredjemansrörelse'
      };
    }
    
    if (issue === 'för_stor_cirkel') {
      if (level <= 'U9') {
        return {
          message: '🎯 Din cirkel är för stor! Rita en mindre cirkel.',
          hint: 'Gör en tight liten cirkel där du ska stå'
        };
      }
      if (level <= 'U12') {
        return {
          message: '📐 För stor cirkel – var mer precis!',
          hint: 'Rita en tightare cirkel runt positionen du vill ha',
          suggestion: 'Tänk på att vara exakt i din positionering – fotboll handlar om precision!'
        };
      }
      return {
        message: '⚠️ Cirkelns radie är för stor – positionering kräver precision.',
        hint: 'Rita en kompakt cirkel som visar exakt var du vill placera dig',
        suggestion: 'I matchsituationer är exakt positionering avgörande. Var specifik med var du ska stå.'
      };
    }
    
    return { message: 'Försök igen!', hint: '' };
  }
  
  /**
   * Get generic feedback for issue type
   */
  private getFeedback(issue: ValidationIssue, context: QuestionContext): string {
    // Use custom feedback if provided
    const customFeedback = context.failure_hints;
    
    if (issue === 'fel_handling' && customFeedback?.wrong_action) {
      return customFeedback.wrong_action;
    }
    if (issue === 'fel_destination' && customFeedback?.wrong_target) {
      return customFeedback.wrong_target;
    }
    if (issue === 'blockerad_väg' && customFeedback?.blocked_path) {
      return customFeedback.blocked_path;
    }
    
    // Default feedback
    const actionName = this.getActionName(context.expected_action);
    const targetName = context.target_name || context.player_names?.target || 'rätt ställe';
    
    switch (issue) {
      case 'fel_handling':
        return `Du ska ${actionName}, inte något annat.`;
      case 'fel_destination':
        return `Du ska ${actionName} till ${targetName}, inte dit.`;
      case 'blockerad_väg':
        return 'Motståndaren täcker vägen – försök en annan väg!';
      case 'för_kort':
        return 'För kort! Rita längre.';
      case 'för_lång':
        return 'För långt! Rita kortare.';
      case 'för_stor_cirkel':
        return '🎯 Din cirkel är för stor! Rita en mindre, tightare cirkel.';
      default:
        return 'Försök igen!';
    }
  }
  
  /**
   * Get hint for issue type
   */
  private getHint(issue: ValidationIssue, context: QuestionContext): string {
    const targetName = context.target_name || context.player_names?.target;
    
    switch (issue) {
      case 'fel_handling':
        return `Rita ${this.getActionDescription(context.expected_action)}`;
      case 'fel_destination':
        return targetName ? `${targetName} är målet` : 'Titta på den gröna spelaren';
      case 'blockerad_väg':
        return 'Rita runt den röda spelaren';
      default:
        return '';
    }
  }
  
  /**
   * Get source reference text
   */
  private getSourceReference(context: QuestionContext): string {
    const sourceMap: Record<string, string> = {
      'Malmö FF U12 träningsmanual': 'Enligt Malmö FF U12: Identifiera alltid fria medspelare först',
      'Barcelona La Masia': 'La Masia-princip: Behåll alltid bollkontrollen och spela enkelt',
      'Ajax TIPS Method': 'Ajax TIPS: Timing, Insight, Positioning, Space',
      'FIFA Grassroots Programme': 'FIFA rekommenderar: Utveckla spelförståelse genom praktiska situationer',
      'UEFA Pro License': 'UEFA Pro: Taktisk medvetenhet är grunden för framgång',
      'SVFF Spelarutveckling': 'SVFF: Lär genom lek och glädje i fotbollen',
      'Man City Academy': 'Man City-metod: Utnyttja numerärt överläge genom smart positionering',
      'General': ''
    };
    
    return sourceMap[context.source] || '';
  }
  
  // ==========================================================================
  // HELPER METHODS
  // ==========================================================================
  
  /**
   * Calculate XP earned WITH ALL BONUSES (integrated with progression system)
   */
  private async calculateXP(
    score: number, 
    context: QuestionContext,
    scenarioId: string,
    playerContext?: PlayerProgressionContext
  ): Promise<number> {
    // Base XP from difficulty
    const difficultyXP: Record<string, number> = {
      'U7': 25,
      'U9': 50,
      'U11': 75,
      'U13': 100,
      'U15': 125,
      'U17': 150,
      'Senior': 200
    };
    
    let xp = difficultyXP[context.difficulty_level] || 50;
    
    // Multiply by score percentage
    xp = xp * (score / 100);
    
    // ✅ PERFECT BONUS (95+)
    if (score >= 95) {
      xp += difficultyXP[context.difficulty_level] * 0.5; // 50% bonus
      console.log('🌟 Perfect Bonus: +50%');
    }
    
    // ✅ FIRST TIME BONUS
    const masteredStr = await AsyncStorage.getItem('scenarios_mastered');
    const mastered = masteredStr ? JSON.parse(masteredStr) : [];
    const isFirstTime = !mastered.includes(scenarioId);
    
    if (isFirstTime && score >= 60) {
      xp += difficultyXP[context.difficulty_level] * 0.25; // 25% bonus
      console.log('🎊 First Time Bonus: +25%');
    }
    
    // ✅ STREAK MULTIPLIER
    if (playerContext?.engagement.streakMultiplier) {
      xp *= playerContext.engagement.streakMultiplier;
      console.log(`🔥 Streak Multiplier: x${playerContext.engagement.streakMultiplier}`);
    } else {
      // Load from storage if not provided
      const streakStr = await AsyncStorage.getItem('current_streak');
      const streak = streakStr ? parseInt(streakStr, 10) : 0;
      const multiplier = this.calculateStreakMultiplier(streak);
      xp *= multiplier;
      if (multiplier > 1.0) {
        console.log(`🔥 Streak Multiplier (${streak} days): x${multiplier}`);
      }
    }
    
    return Math.round(xp);
  }
  
  /**
   * Calculate streak multiplier (same as drawingHelpers)
   */
  private calculateStreakMultiplier(streakDays: number): number {
    if (streakDays >= 30) return 2.0;
    if (streakDays >= 14) return 1.5;
    if (streakDays >= 7) return 1.25;
    if (streakDays >= 3) return 1.1;
    return 1.0;
  }
  
  /**
   * Calculate Tactical IQ updates (same as SmartDrawingEngine)
   */
  private calculateTacticalIQUpdates(
    score: number,
    context: QuestionContext
  ): { [key: string]: number } {
    const updates: { [key: string]: number } = {};
    
    // Map focus area to tactical IQ skill
    const focusToSkill: Record<string, string> = {
      'passing': 'passing',
      'shooting': 'attacking',
      'positioning': 'positioning',
      'defending': 'defending'
    };
    
    const skill = context.focusArea ? focusToSkill[context.focusArea] : 'overall';
    
    if (score >= 60) {
      // Success - gain IQ points
      if (score >= 95) {
        updates[skill] = 5; // Perfect = +5
      } else if (score >= 80) {
        updates[skill] = 3; // Great = +3
      } else {
        updates[skill] = 2; // Good = +2
      }
      
      // Also update 'attacking' for passing scenarios
      if (context.expected_action === 'passning') {
        updates['attacking'] = Math.floor((updates[skill] || 0) / 2);
      }
    } else {
      // Failure - slight decrease
      updates[skill] = -1;
    }
    
    return updates;
  }
  
  /**
   * Get action name in Swedish
   */
  private getActionName(action: ExpectedAction): string {
    const actionNames: Record<ExpectedAction, string> = {
      'passning': 'passa',
      'skott': 'skjuta',
      'rörelse': 'röra dig',
      'dribling': 'dribla',
      'positionering': 'positionera dig',
      'genombrott': 'passa genombrott',
      'center': 'centra',
      'försvarsrörelse': 'försvara'
    };
    
    return actionNames[action] || 'göra rätt';
  }
  
  /**
   * Get action description for hints
   */
  private getActionDescription(action: ExpectedAction): string {
    const descriptions: Record<ExpectedAction, string> = {
      'passning': 'en pil från spelaren till målet',
      'skott': 'en pil mot målet',
      'rörelse': 'en kurva där spelaren ska springa',
      'dribling': 'en slingrande väg med bollen',
      'positionering': 'en cirkel där spelaren ska stå',
      'genombrott': 'en genombrytande pil',
      'center': 'en center in mot mål',
      'försvarsrörelse': 'en försvarsrörelse'
    };
    
    return descriptions[action] || 'rätt';
  }
  
  /**
   * Calculate distance between two points
   */
  private calculateDistance(from: PercentCoordinate, to: PercentCoordinate): number {
    return Math.sqrt(
      Math.pow(to.x - from.x, 2) + Math.pow(to.y - from.y, 2)
    );
  }
  
  /**
   * Get zone from percentage coordinates
   */
  private getZoneFromPercent(point: PercentCoordinate): PitchZone {
    return getZoneFromCoordinates(point.x, point.y);
  }
  
  /**
   * Normalize zone definition to array of percent coordinates
   */
  private normalizeZoneDefinition(zones: ZoneDefinition): PercentCoordinate[] {
    if (!zones || zones.length === 0) return [];
    
    // Check if it's GridCoordinate[]
    const firstItem = zones[0];
    if (typeof firstItem === 'object' && 'x' in firstItem && 'y' in firstItem) {
      return zones as PercentCoordinate[];
    }
    
    // It's PitchZone[] - convert to coordinates
    return (zones as PitchZone[]).map(zone => {
      // Extract row and column from zone (e.g., "B3")
      const col = zone.charCodeAt(0) - 65; // A=0, B=1, C=2
      const row = parseInt(zone.charAt(1)) - 1; // 1=0, 2=1, etc
      
      // Convert to percentage (assuming 3 columns and 5 rows)
      return {
        x: (col + 0.5) * (100 / 3),
        y: (row + 0.5) * (100 / 5)
      };
    });
  }
  
  /**
   * Check if point is within any of the given zones
   * @param customTolerance - Override default tolerance (for blocked zones)
   */
  private isPointInZones(
    point: PercentCoordinate, 
    zones: PercentCoordinate[], 
    customTolerance?: number
  ): boolean {
    const tolerance = customTolerance ?? 20; // 20% default for targets, 10% for blockers
    
    return zones.some(zone => {
      const distance = this.calculateDistance(point, zone);
      const isInZone = distance <= tolerance;
      console.log(`🎯 Distance check: point(${point.x.toFixed(1)}, ${point.y.toFixed(1)}) → zone(${zone.x}, ${zone.y}) = ${distance.toFixed(1)} (tolerance: ${tolerance}, match: ${isInZone})`);
      return isInZone;
    });
  }
  
  /**
   * Create fallback result on error
   */
  private createFallbackResult(context: QuestionContext): ValidationResult {
    return {
      valid: false,
      score: 0,
      issue: 'otydlig_ritning',
      feedback: 'Vi kunde inte tolka din ritning – försök igen!',
      hint: 'Rita tydligare',
      xp_earned: 0
    };
  }
}

// ============================================================================
// EXPORT SINGLETON
// ============================================================================

export const validationAI = new ValidationAI();

// ============================================================================
// USAGE EXAMPLE
// ============================================================================

/*

// Example usage:

const context: QuestionContext = {
  question_text: "Du ser att Marcus är fri. Rita en passning till honom.",
  expected_action: "passning",
  learning_goal: "identifiera fri spelare och spela enkelt",
  source: "Malmö FF U12 träningsmanual",
  scenario_type: "uppspelsfas från back",
  player_role: "ytterback",
  difficulty_level: "U11",
  target_zone: [[70, 25]],
  blocked_by: [[55, 30]],
  player_names: {
    target: "Marcus",
    blockers: ["Johan"]
  }
};

const drawing: RawDrawing = {
  type: "arrow",
  from: { x: 40, y: 40 },
  to: { x: 70, y: 25 },
  path: [[40, 40], [55, 32], [70, 25]]
};

const result = validationAI.validate(drawing, context);

if (result.valid) {
  console.log("✅", result.feedback);
  console.log("XP:", result.xp_earned);
} else {
  console.log("❌", result.feedback);
  console.log("Hint:", result.hint);
}

*/

