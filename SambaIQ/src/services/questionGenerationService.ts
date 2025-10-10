/**
 * 🎯 Question Generation Service
 * 
 * Generates question contexts for scenarios.
 * Links questions to validation through QuestionContext.
 * 
 * NOW: Can use AI (GPT-4) or Templates based on mode
 * 
 * ⚽ IMPORTANT RULE - PITCH ORIENTATION:
 * ALL scenarios MUST have player attacking UPWARD (toward y=0-10)
 * - Our goal: y=5 (top of screen)
 * - Opponent goal: y=95 (bottom of screen)
 * - Players move: FROM bottom TO top
 * - Opponents attacking: FROM top TO bottom
 * 
 * This ensures consistent drawing validation and user experience!
 */

import {
  QuestionContext,
  ScenarioWithContext,
  DifficultyLevel,
  ExpectedAction,
  KnowledgeSource,
  PlayerRole,
  ScenarioType,
  PitchOrientationConfig
} from '../types/questionContext';
import { scenarios, ScenarioType as OldScenarioType } from '../data/scenarios';
import { aiQuestionGenerator, AIQuestionRequest, AIQuestionResponse } from './aiQuestionGenerator';
import { mockQuestionService } from './mockQuestionService';
// 🧠 FOOTBALL INTELLIGENCE - Auto-generate game context
import { footballIntelligence, enrichScenarioWithGameContext } from '../utils/footballIntelligence';

// ============================================================================
// QUESTION TEMPLATES
// ============================================================================

interface QuestionTemplate {
  question_text: string;
  expected_action: ExpectedAction;
  learning_goal: string;
  tactical_principle?: string;
  success_message: string;
  failure_hints: {
    wrong_target?: string;
    blocked_path?: string;
    wrong_action?: string;
  };
}

/**
 * Template bank for different scenario types
 */
const QUESTION_TEMPLATES: Record<string, QuestionTemplate> = {
  // Shooting scenarios
  'shooting_basic': {
    question_text: 'Du har bollen framför målet. Skjut rakt in i målet!',
    expected_action: 'skott',
    learning_goal: 'Träffa målet med ett skott',
    success_message: '🌟 Perfekt! Du sköt rakt in i målet. Bra skott!',
    failure_hints: {
      wrong_target: 'Sikta på det gula målet!',
      wrong_action: 'Du ska skjuta, inte passa!'
    }
  },
  
  'shooting_goalkeeper': {
    question_text: 'Målvakten är på fel sida. Skjut mot det tomma hörnet!',
    expected_action: 'skott',
    learning_goal: 'Identifiera tomma ytor i målet',
    tactical_principle: 'Utnyttja tomma ytor',
    success_message: '⚽ Otroligt! Du såg var målvakten var och sköt mot det tomma hörnet!',
    failure_hints: {
      wrong_target: 'Titta var målvakten står - skjut på andra sidan!',
      wrong_action: 'Du ska skjuta mot målet'
    }
  },
  
  // Passing scenarios
  'passing_basic': {
    question_text: 'Din lagkamrat {TARGET} är fri! Passa bollen till {TARGET}.',
    expected_action: 'passning',
    learning_goal: 'Identifiera fri spelare och passa enkelt',
    success_message: '🎯 Brilliant pass! Du såg att {TARGET} var fri!',
    failure_hints: {
      wrong_target: 'Du ska passa till {TARGET}, inte dit!',
      blocked_path: '{BLOCKER} täcker vägen – försök en annan vinkel!',
      wrong_action: 'Du ska passa till {TARGET}'
    }
  },
  
  'passing_blocked': {
    question_text: '{TARGET} är fri men {BLOCKER} blockerar! Rita en smart passning runt försvararen.',
    expected_action: 'passning',
    learning_goal: 'Passa runt motståndare till fri spelare',
    tactical_principle: 'Passningsvinkel och timing',
    success_message: '⚽ Perfekt! Du hittade passningsvägen förbi {BLOCKER} till {TARGET}!',
    failure_hints: {
      wrong_target: '{TARGET} är den fria spelaren!',
      blocked_path: '{BLOCKER} står i vägen - passa runt!',
      wrong_action: 'Rita en passning med pil'
    }
  },
  
  'passing_numerical_superiority': {
    question_text: 'Ni är {NUM_ATTACKERS} mot {NUM_DEFENDERS}! Hitta den mest fria spelaren.',
    expected_action: 'passning',
    learning_goal: 'Utnyttja numerärt överläge',
    tactical_principle: 'Numerärt överläge',
    success_message: '🌟 Utmärkt! Du förstod numerärt överläge och hittade den fria spelaren!',
    failure_hints: {
      wrong_target: 'Titta efter den MEST fria spelaren',
      blocked_path: 'Den spelaren är täckt - leta vidare!',
      wrong_action: 'Passa till fri spelare'
    }
  },
  
  // Positioning scenarios
  'positioning_defensive': {
    question_text: 'Du är back och {OPPONENT} anfaller. Var ska du stå för bäst försvar?',
    expected_action: 'positionering',
    learning_goal: 'Försvarsprincipen - täck vägen till mål',
    tactical_principle: 'Defensiv positionering mellan boll och mål',
    success_message: '🛡️ Perfekt defensiv position! Du täcker vägen till mål!',
    failure_hints: {
      wrong_target: 'Stå mellan boll och mål!',
      wrong_action: 'Rita en cirkel där du ska stå'
    }
  },
  
  // Counter-attack scenarios
  'counter_attack': {
    question_text: 'Ni vann bollen! {TARGET} springer mot mål. Snabb passning framåt!',
    expected_action: 'passning',
    learning_goal: 'Snabb omställning och djupled',
    tactical_principle: 'Kontraanfall - djupledpass',
    success_message: '⚡ Blixtrande kontra! Perfekt djupledpass till {TARGET}!',
    failure_hints: {
      wrong_target: '{TARGET} springer mot mål - passa dit!',
      blocked_path: 'Passa snabbt innan försvararna hinner tillbaka!',
      wrong_action: 'Passa framåt till löparen'
    }
  }
};

// ============================================================================
// AGE GROUP MAPPING
// ============================================================================

function mapAgeGroupToDifficulty(ageGroup: string): DifficultyLevel {
  if (ageGroup === '7-9') return 'U9';
  if (ageGroup === '10-12') return 'U11';
  if (ageGroup === '13-16') return 'U15';
  return 'U11';
}

// ============================================================================
// SCENARIO TYPE MAPPING
// ============================================================================

function mapScenarioType(type: string): ScenarioType {
  const typeMap: Record<string, ScenarioType> = {
    'shooting': 'avslutssituation',
    'passing': 'passningsspel',
    'theory_practice': 'positionering i försvar',
    'counter_attack': 'kontraanfall',
    'buildup': 'uppspelsfas från back'
  };
  
  return typeMap[type] || 'allmän';
}

// ============================================================================
// CONFIGURATION
// ============================================================================

const CONFIG = {
  mode: 'mock' as 'template' | 'ai' | 'mock', // 'mock' for testing, 'ai' for GPT-4, 'template' for hardcoded
  aiEnabled: false, // Master switch for AI
  useMockData: true, // Use mock questions for testing (disable for production)
  fallbackToTemplate: true, // If AI fails, use templates
};

// ============================================================================
// QUESTION GENERATION SERVICE
// ============================================================================

export class QuestionGenerationService {
  
  /**
   * Generate NEW AI question (fully dynamic!)
   * With MOCK mode for testing
   */
  async generateAIQuestion(request: AIQuestionRequest): Promise<AIQuestionResponse> {
    // 🧪 MOCK MODE - Use test data
    if (CONFIG.useMockData && CONFIG.mode === 'mock') {
      console.log('🧪 Using MOCK question data for testing');
      return mockQuestionService.getNextQuestion(request.difficulty);
    }
    
    // 🤖 AI MODE - Use GPT-4
    if (!CONFIG.aiEnabled) {
      throw new Error('AI generation is disabled. Enable in CONFIG or use MOCK mode.');
    }
    
    try {
      console.log('🤖 Generating AI question with GPT-4...');
      const aiResponse = await aiQuestionGenerator.generateQuestion(request);
      console.log('✅ AI question generated:', aiResponse.questionContext.question_text);
      return aiResponse;
    } catch (error) {
      console.error('❌ AI generation failed:', error);
      
      if (CONFIG.fallbackToTemplate) {
        console.log('🔄 Falling back to mock data...');
        return mockQuestionService.getNextQuestion(request.difficulty);
      }
      
      throw error;
    }
  }
  
  /**
   * Generate question context from scenario
   * 🧠 NOW WITH AUTO-GENERATED GAME CONTEXT - ALLA SCENARIOS ÄR INTELLIGENTA!
   */
  generateQuestionContext(scenario: OldScenarioType): QuestionContext {
    // 🧠 STEP 1: Auto-generate gameContext if missing
    const enrichedScenario = enrichScenarioWithGameContext(scenario);
    
    // Determine template based on scenario
    const templateKey = this.selectTemplate(enrichedScenario);
    const template = QUESTION_TEMPLATES[templateKey];
    
    if (!template) {
      throw new Error(`No template found for scenario: ${enrichedScenario.id}`);
    }
    
    // Extract player names
    const playerNames = this.extractPlayerNames(enrichedScenario);
    
    // Replace placeholders in template
    const questionText = this.replacePlaceholders(
      template.question_text, 
      playerNames,
      enrichedScenario
    );
    
    const successMessage = this.replacePlaceholders(
      template.success_message,
      playerNames,
      enrichedScenario
    );
    
    const failureHints = {
      wrong_target: this.replacePlaceholders(
        template.failure_hints.wrong_target || '',
        playerNames,
        enrichedScenario
      ),
      blocked_path: this.replacePlaceholders(
        template.failure_hints.blocked_path || '',
        playerNames,
        enrichedScenario
      ),
      wrong_action: this.replacePlaceholders(
        template.failure_hints.wrong_action || '',
        playerNames,
        enrichedScenario
      )
    };
    
    // Build question context
    const context: QuestionContext = {
      question_text: questionText,
      expected_action: template.expected_action,
      learning_goal: template.learning_goal,
      tactical_principle: template.tactical_principle,
      source: this.determineSource(enrichedScenario),
      scenario_type: mapScenarioType(enrichedScenario.type),
      player_role: this.determinePlayerRole(enrichedScenario),
      difficulty_level: mapAgeGroupToDifficulty(enrichedScenario.ageGroup),
      target_zone: this.extractTargetZone(enrichedScenario),
      target_name: playerNames.target || this.getTargetName(enrichedScenario),
      blocked_by: this.extractBlockedZones(enrichedScenario),
      blocker_names: playerNames.blockers,
      player_names: playerNames,
      // 🧠 AUTO-GENERATED GAME CONTEXT - THE MAGIC!
      gameContext: enrichedScenario.gameContext,
      success_message: successMessage,
      failure_hints: failureHints,
      allow_multiple_solutions: false,
      require_exact_path: enrichedScenario.type === 'shooting' ? false : true
    };
    
    console.log(`✅ Generated QuestionContext with intelligent gameContext for ${enrichedScenario.id}`);
    if (context.gameContext) {
      console.log(`   → Phase: ${context.gameContext.phase}, Possession: ${context.gameContext.possession}`);
    }
    
    return context;
  }
  
  /**
   * ⚽ VALIDATE PITCH ORIENTATION
   * 
   * Ensures ALL scenarios follow the rule:
   * - Our goal at y=5 (top)
   * - Player attacking upward
   * - Consistent drawing validation
   */
  private validateScenarioOrientation(scenario: OldScenarioType): void {
    const goalY = scenario.setup.goalkeeperPosition?.y;
    
    if (!goalY) {
      console.warn(`⚠️ Scenario ${scenario.id}: No goalkeeper position defined`);
      return;
    }
    
    // Check if goal is at top (y=5) - CORRECT orientation
    if (goalY >= 0 && goalY <= 10) {
      console.log(`✅ Scenario ${scenario.id}: Correct orientation (goal at y=${goalY})`);
      return;
    }
    
    // Check if goal is at bottom (y=95) - WRONG orientation!
    if (goalY >= 90 && goalY <= 100) {
      console.error(`❌ SCENARIO ORIENTATION ERROR!`);
      console.error(`   Scenario: ${scenario.id} - "${scenario.title}"`);
      console.error(`   Goal at: y=${goalY} (bottom) - SHOULD BE y=5 (top)!`);
      console.error(`   FIX: Update scenario in scenarios.ts to have goalkeeperPosition: { y: 5 }`);
      console.error(`   Players must ALWAYS attack UPWARD toward y=5!`);
      
      throw new Error(
        `Scenario ${scenario.id} has WRONG pitch orientation! ` +
        `Goal must be at y=5 (top), not y=${goalY} (bottom). ` +
        `Fix in scenarios.ts`
      );
    }
    
    // Middle of pitch - ambiguous
    console.warn(
      `⚠️ Scenario ${scenario.id}: Goalkeeper at y=${goalY} (middle?) - ` +
      `Should be at y=5 (top) for consistency`
    );
  }
  
  /**
   * Select appropriate template for scenario
   */
  private selectTemplate(scenario: OldScenarioType): string {
    // Shooting scenarios
    if (scenario.type === 'shooting') {
      if (scenario.setup.goalkeeperPosition) {
        return 'shooting_goalkeeper';
      }
      return 'shooting_basic';
    }
    
    // Passing scenarios
    if (scenario.type === 'passing') {
      const hasBlockers = scenario.setup.opponents && scenario.setup.opponents.length > 0;
      const numTeammates = scenario.setup.teammates?.length || 0;
      const numOpponents = scenario.setup.opponents?.length || 0;
      
      // Numerical superiority
      if (numTeammates > numOpponents && numTeammates >= 2) {
        return 'passing_numerical_superiority';
      }
      
      // Blocked path
      if (hasBlockers) {
        return 'passing_blocked';
      }
      
      return 'passing_basic';
    }
    
    // Positioning scenarios
    if (scenario.type === 'theory_practice') {
      return 'positioning_defensive';
    }
    
    // Counter-attack (detect from title/description)
    if (scenario.title.toLowerCase().includes('kontra')) {
      return 'counter_attack';
    }
    
    return 'passing_basic'; // Fallback
  }
  
  /**
   * Extract player names from scenario
   */
  private extractPlayerNames(scenario: OldScenarioType): {
    target?: string;
    blockers?: string[];
    teammates?: string[];
  } {
    const names: {
      target?: string;
      blockers?: string[];
      teammates?: string[];
    } = {};
    
    // Extract target (free teammate)
    if (scenario.setup.teammates && scenario.setup.teammates.length > 0) {
      const freeTeammate = scenario.setup.teammates.find(t => t.isFree);
      if (freeTeammate) {
        names.target = freeTeammate.name;
      } else {
        names.target = scenario.setup.teammates[0].name;
      }
      
      names.teammates = scenario.setup.teammates.map(t => t.name);
    }
    
    // Extract blockers
    if (scenario.setup.opponents && scenario.setup.opponents.length > 0) {
      const blockingOpponent = scenario.setup.opponents.find(o => o.isBlocking);
      if (blockingOpponent) {
        names.blockers = ['försvararen'];
      }
    }
    
    return names;
  }
  
  /**
   * Replace placeholders in text
   */
  private replacePlaceholders(
    text: string, 
    playerNames: { target?: string; blockers?: string[]; teammates?: string[] },
    scenario: OldScenarioType
  ): string {
    let result = text;
    
    // Replace {TARGET}
    if (playerNames.target) {
      result = result.replace(/{TARGET}/g, playerNames.target);
    }
    
    // Replace {BLOCKER}
    if (playerNames.blockers && playerNames.blockers.length > 0) {
      result = result.replace(/{BLOCKER}/g, playerNames.blockers[0]);
    }
    
    // Replace {OPPONENT}
    if (scenario.setup.opponents && scenario.setup.opponents.length > 0) {
      result = result.replace(/{OPPONENT}/g, 'anfallaren');
    }
    
    // Replace {NUM_ATTACKERS} and {NUM_DEFENDERS}
    const numAttackers = (scenario.setup.teammates?.length || 0) + 1; // +1 for player
    const numDefenders = scenario.setup.opponents?.length || 0;
    result = result.replace(/{NUM_ATTACKERS}/g, numAttackers.toString());
    result = result.replace(/{NUM_DEFENDERS}/g, numDefenders.toString());
    
    return result;
  }
  
  /**
   * Extract target zone from scenario
   * 🎯 NOW INCLUDES RADIUS for circle size validation!
   */
  private extractTargetZone(scenario: OldScenarioType): Array<{x: number; y: number; radius?: number}> {
    const target = scenario.setup.targetArea;
    if (!target) return [];
    
    // Include radius if defined (important for positioning scenarios!)
    return [{ 
      x: target.x, 
      y: target.y,
      radius: target.radius // ✅ Pass radius to ValidationAI!
    }];
  }
  
  /**
   * Extract blocked zones from scenario
   */
  private extractBlockedZones(scenario: OldScenarioType): Array<{x: number; y: number}> | undefined {
    if (!scenario.setup.opponents || scenario.setup.opponents.length === 0) {
      return undefined;
    }
    
    return scenario.setup.opponents
      .filter(o => o.isBlocking)
      .map(o => o.position);
  }
  
  /**
   * Determine knowledge source based on scenario
   */
  private determineSource(scenario: OldScenarioType): KnowledgeSource {
    // Map based on difficulty and type
    if (scenario.ageGroup === '7-9') {
      return 'FIFA Grassroots Programme';
    }
    
    if (scenario.ageGroup === '10-12') {
      if (scenario.difficulty >= 4) {
        return 'Barcelona La Masia';
      }
      return 'SVFF Spelarutveckling';
    }
    
    if (scenario.ageGroup === '13-16') {
      if (scenario.title.includes('Kontra')) {
        return 'UEFA Pro License';
      }
      if (scenario.difficulty >= 5) {
        return 'Man City Academy';
      }
      return 'UEFA Pro License';
    }
    
    return 'General';
  }
  
  /**
   * Determine player role from scenario
   */
  private determinePlayerRole(scenario: OldScenarioType): PlayerRole {
    // Try to infer from description or type
    const desc = scenario.description.toLowerCase();
    
    if (desc.includes('back') || desc.includes('försvar')) {
      return 'back';
    }
    if (desc.includes('mitt')) {
      return 'mittfältare';
    }
    if (desc.includes('anfall')) {
      return 'anfallare';
    }
    
    return 'spelare'; // Generic
  }
  
  /**
   * Get target name based on scenario type
   */
  private getTargetName(scenario: OldScenarioType): string {
    if (scenario.type === 'shooting') {
      return 'målet';
    }
    if (scenario.type === 'passing') {
      return 'lagkamraten';
    }
    if (scenario.type === 'theory_practice') {
      return 'rätt position';
    }
    return 'målet';
  }
  
  /**
   * Convert old scenario to new ScenarioWithContext format
   */
  convertScenarioWithContext(scenarioId: string): ScenarioWithContext {
    const oldScenario = scenarios[scenarioId as keyof typeof scenarios];
    if (!oldScenario) {
      throw new Error(`Scenario not found: ${scenarioId}`);
    }
    
    const questionContext = this.generateQuestionContext(oldScenario);
    
    // Convert to new format
    const scenarioWithContext: ScenarioWithContext = {
      id: oldScenario.id,
      title: oldScenario.title,
      description: oldScenario.description,
      ageGroup: oldScenario.ageGroup,
      difficulty: oldScenario.difficulty,
      xp: oldScenario.xp,
      
      questionContext,
      
      // Keep visual setup
      setup: {
        playerPosition: oldScenario.setup.playerPosition,
        ballPosition: oldScenario.setup.ballPosition,
        goalkeeperPosition: oldScenario.setup.goalkeeperPosition,
        teammates: (oldScenario.setup.teammates || []).map(t => ({
          name: t.name,
          zone: [t.position],
          isFree: t.isFree,
          role: 'anfallare'
        })),
        opponents: (oldScenario.setup.opponents || []).map(o => ({
          name: 'Försvarare',
          zone: [o.position],
          isBlocking: o.isBlocking,
          role: 'back'
        }))
      },
      
      // Add multiple choice question if exists
      multipleChoiceQuestion: oldScenario.question ? {
        text: oldScenario.question.text,
        options: oldScenario.question.options
      } : undefined,
      
      coaching: oldScenario.coaching
    };
    
      return scenarioWithContext;
  }
  
  /**
   * Enable/disable AI generation
   */
  setAIEnabled(enabled: boolean): void {
    CONFIG.aiEnabled = enabled;
    console.log(`🤖 AI Question Generation: ${enabled ? 'ENABLED' : 'DISABLED'}`);
  }
  
  /**
   * Set mode (template, ai, or mock)
   */
  setMode(mode: 'template' | 'ai' | 'mock'): void {
    CONFIG.mode = mode;
    console.log(`🔄 Question Generation Mode: ${mode.toUpperCase()}`);
  }
  
  /**
   * Enable/disable mock data
   */
  setUseMockData(enabled: boolean): void {
    CONFIG.useMockData = enabled;
    console.log(`🧪 Mock Data: ${enabled ? 'ENABLED' : 'DISABLED'}`);
  }
  
  /**
   * Get current configuration
   */
  getConfig(): typeof CONFIG {
    return { ...CONFIG };
  }
}

// ============================================================================
// EXPORT SINGLETON
// ============================================================================

export const questionGenerationService = new QuestionGenerationService();

// ============================================================================
// USAGE EXAMPLE
// ============================================================================

/*

// Generate question context for a scenario
const context = questionGenerationService.generateQuestionContext(scenarios.scenario_2);

console.log(context.question_text);
// "Din lagkamrat Marcus är fri! Passa bollen till Marcus."

console.log(context.expected_action);
// "passning"

console.log(context.target_name);
// "Marcus"

// Or convert entire scenario
const fullScenario = questionGenerationService.convertScenarioWithContext('scenario_2');

// Use with ValidationAI
const drawing = { type: 'arrow', from: {x: 40, y: 40}, to: {x: 70, y: 25}, path: [...] };
const result = validationAI.validate(drawing, fullScenario.questionContext);

*/

