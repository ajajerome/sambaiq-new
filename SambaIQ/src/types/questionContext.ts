/**
 * 📘 Question Context Types
 * 
 * Defines the context that connects questions to drawing validation.
 * This is the bridge between what we ASK and what we VALIDATE.
 */

import { PitchZone } from '../utils/pitchZones';

// ============================================================================
// CORE QUESTION CONTEXT
// ============================================================================

/**
 * Expected action types that the player should perform
 */
export type ExpectedAction = 
  | 'passning'           // Pass to a player
  | 'skott'              // Shoot at goal
  | 'rörelse'            // Player movement
  | 'dribling'           // Dribble with ball
  | 'positionering'      // Position yourself
  | 'genombrott'         // Through ball
  | 'center'             // Cross
  | 'försvarsrörelse';   // Defensive movement

// ============================================================================
// 🧭 PITCH ORIENTATION SYSTEM
// ============================================================================

/**
 * Pitch orientation based on who has possession
 * RULE: The team with possession/initiative ALWAYS attacks UPWARD (toward y=5)
 */
export type PitchOrientation = 'offensive' | 'defensive';

/**
 * Complete pitch orientation configuration
 * Determines how the pitch is rendered and how actions are interpreted
 */
export interface PitchOrientationConfig {
  orientation: PitchOrientation;
  attacking_direction: 'upward' | 'downward';  // Which direction the ball carrier attacks
  player_goal_y: 5 | 95;  // Where the player's goal is located
  opponent_goal_y: 5 | 95;  // Where the opponent's goal is located
  description: string;
}

/**
 * Difficulty levels for age-appropriate feedback
 */
export type DifficultyLevel = 
  | 'U7'
  | 'U9' 
  | 'U11'
  | 'U13'
  | 'U15'
  | 'U17'
  | 'Senior';

/**
 * Source of football knowledge (for tactical validation)
 */
export type KnowledgeSource =
  | 'Malmö FF U12 träningsmanual'
  | 'Barcelona La Masia'
  | 'Ajax TIPS Method'
  | 'FIFA Grassroots Programme'
  | 'UEFA Pro License'
  | 'SVFF Spelarutveckling'
  | 'Man City Academy'
  | 'Bayern Munich Methodology'
  | 'General';

/**
 * Player role context
 */
export type PlayerRole =
  | 'målvakt'
  | 'back'
  | 'ytterback'
  | 'mittback'
  | 'mittfältare'
  | 'yttermittfältare'
  | 'anfallare'
  | 'ytteranfallare'
  | 'spelare';  // Generic

/**
 * Scenario type for tactical context
 */
export type ScenarioType =
  | 'uppspelsfas från back'
  | 'kontraanfall'
  | 'överspel'
  | 'positionering i försvar'
  | 'avslutssituation'
  | 'passningsspel'
  | 'pressing'
  | 'omställning'
  | 'hörnor och frisparkar'
  | 'allmän';

// ============================================================================
// GRID & POSITION TYPES
// ============================================================================

/**
 * Grid coordinate (0-based index in grid system)
 */
export interface GridCoordinate {
  x: number;  // Column (0-29)
  y: number;  // Row (0-19)
}

/**
 * Percentage coordinate (0-100)
 */
export interface PercentCoordinate {
  x: number;  // 0-100%
  y: number;  // 0-100%
}

/**
 * Zone definition - multiple grid coordinates
 */
export type ZoneDefinition = GridCoordinate[] | PitchZone[];

/**
 * Named entity on the pitch (player, target, etc.)
 */
export interface NamedEntity {
  name: string;
  zone: ZoneDefinition;
  isFree?: boolean;
  isBlocking?: boolean;
  role?: PlayerRole;
}

// ============================================================================
// QUESTION CONTEXT
// ============================================================================

/**
 * Complete question context that defines what the player should do
 * and how to validate their drawing
 */
export interface QuestionContext {
  // Basic question information
  question_text: string;
  question_subtitle?: string;
  
  // Expected action
  expected_action: ExpectedAction;
  
  // Learning objectives
  learning_goal: string;
  tactical_principle?: string;
  focusArea?: 'passing' | 'shooting' | 'positioning' | 'defending';
  
  // Source context
  source: KnowledgeSource;
  scenario_type: ScenarioType;
  player_role: PlayerRole;
  difficulty_level: DifficultyLevel;
  
  // Target validation
  target_zone: ZoneDefinition;
  target_name?: string;  // e.g., "Marcus", "målet", "den fria zonen"
  
  // Blocking/forbidden zones
  blocked_by?: ZoneDefinition;
  blocker_names?: string[];  // e.g., ["Johan", "försvararen"]
  
  // Free zones (alternative solutions)
  free_zones?: ZoneDefinition[];
  
  // Named entities (for personalized feedback)
  player_names?: {
    target?: string;        // "Marcus"
    blockers?: string[];    // ["Johan", "Lisa"]
    teammates?: string[];   // ["Sarah", "Alex"]
  };
  
  // 🧠 INTELLIGENT PITCH CONTEXT (optional)
  gameContext?: {
    phase: 'build_up' | 'attack' | 'transition_attack' | 'transition_defense' | 'set_piece' | 'pressing' | 'defending';
    ballPosition: PercentCoordinate;
    possession: 'own' | 'opponent';
    formation?: any;  // Formation type from formations.ts
    pitchType?: '5v5' | '7v7' | '9v9' | '11v11';
    ballHolder?: {
      position: PercentCoordinate;
      role: string;
      team: 'own' | 'opponent';
    };
  };
  
  // Validation parameters
  allow_multiple_solutions?: boolean;
  require_exact_path?: boolean;  // false = only endpoints matter
  min_distance?: number;
  max_distance?: number;
  
  // Feedback customization
  success_message?: string;
  failure_hints?: {
    wrong_target?: string;
    blocked_path?: string;
    wrong_action?: string;
    too_short?: string;
    too_long?: string;
  };
}

// ============================================================================
// VALIDATION INPUT/OUTPUT
// ============================================================================

/**
 * Raw drawing input from canvas
 */
export interface RawDrawing {
  type: 'line' | 'arrow' | 'circle' | 'freehand';
  from: PercentCoordinate;
  to: PercentCoordinate;
  path: PercentCoordinate[];  // Full path for complex drawings
}

/**
 * Issue types that can occur during validation
 */
export type ValidationIssue =
  | 'fel_handling'          // Wrong action type
  | 'fel_destination'       // Wrong target
  | 'blockerad_väg'         // Path blocked
  | 'utanför_plan'          // Outside pitch
  | 'för_kort'              // Too short
  | 'för_lång'              // Too long
  | 'för_stor_cirkel'       // Circle too large (sloppy positioning)
  | 'otydlig_ritning'       // Unclear drawing
  | 'fel_riktning';         // Wrong direction

/**
 * Validation result from ValidationAI
 */
export interface ValidationResult {
  // Basic result
  valid: boolean;
  score: number;  // 0-100
  
  // Issue details
  issue?: ValidationIssue;
  issue_description?: string;
  
  // Feedback
  feedback: string;
  hint?: string;
  suggestion?: string;
  
  // Pedagogical content
  learning_achieved?: string;
  tactical_insight?: string;
  source_reference?: string;
  
  // Visual aids
  show_optimal_path?: boolean;
  show_alternative_solutions?: boolean;
  highlight_mistakes?: boolean;
  
  // Progression (integrated with existing system!)
  xp_earned?: number;
  difficulty_adjustment?: 'easier' | 'same' | 'harder';
  tacticalIQUpdates?: { [key: string]: number };
}

// ============================================================================
// HELPER TYPES
// ============================================================================

/**
 * Feedback template for different age groups
 */
export interface FeedbackTemplate {
  U7_U9: {
    success: string;
    failure: string;
    hint: string;
  };
  U10_U12: {
    success: string;
    failure: string;
    hint: string;
  };
  U13_Plus: {
    success: string;
    failure: string;
    hint: string;
    tactical_insight: string;
  };
}

/**
 * Tactical knowledge from source
 */
export interface TacticalKnowledge {
  source: KnowledgeSource;
  principle: string;
  recommendation: string;
  when_to_use: string;
  common_mistakes: string[];
}

// ============================================================================
// SCENARIO WITH QUESTION CONTEXT
// ============================================================================

/**
 * Extended scenario type that includes question context
 */
export interface ScenarioWithContext {
  // Original scenario data
  id: string;
  title: string;
  description: string;
  ageGroup: string;
  difficulty: number;
  xp: number;
  
  // NEW: Question context for validation
  questionContext: QuestionContext;
  
  // Optional: Pre-question (theory)
  multipleChoiceQuestion?: {
    text: string;
    options: Array<{
      id: string;
      text: string;
      isCorrect: boolean;
      explanation: string;
    }>;
  };
  
  // Visual setup (for rendering)
  setup: {
    playerPosition: PercentCoordinate;
    ballPosition: PercentCoordinate;
    goalkeeperPosition?: PercentCoordinate;
    teammates: NamedEntity[];
    opponents: NamedEntity[];
  };
  
  // Coaching
  coaching: {
    quote: string;
    tip: string;
  };
}

// ============================================================================
// EXPORTS
// ============================================================================

export type {
  ExpectedAction,
  DifficultyLevel,
  KnowledgeSource,
  PlayerRole,
  ScenarioType,
  GridCoordinate,
  PercentCoordinate,
  ZoneDefinition,
  NamedEntity,
  QuestionContext,
  RawDrawing,
  ValidationIssue,
  ValidationResult,
  FeedbackTemplate,
  TacticalKnowledge,
  ScenarioWithContext
};

