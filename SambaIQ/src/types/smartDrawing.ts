/**
 * Smart Drawing Engine - Type Definitions
 * Complete parameter system for AI-powered football scenario validation
 */

import { PitchZone } from '../utils/pitchZones';

// ============================================================================
// CORE SCENARIO TYPES
// ============================================================================

export type AgeGroup = '7-9' | '10-12' | '13-16';
export type Formation = '7v7' | '9v9' | '11v11';
export type FootballRegion = 'nordic' | 'latin' | 'systematic' | 'competitive' | 'traditional' | 'global';

export interface CulturalContext {
  region: FootballRegion;
  philosophy: string;
}

// ============================================================================
// TACTICAL SITUATION TYPES
// ============================================================================

export type TacticalCategory = 
  | 'attacking' 
  | 'defending' 
  | 'transition' 
  | 'set_piece' 
  | 'game_management' 
  | 'positional_play' 
  | 'build_up';

export type TacticalPrinciple =
  | 'numerical_superiority'
  | 'positional_superiority'
  | 'third_man_running'
  | 'overlapping'
  | 'underlapping'
  | 'switch_of_play'
  | 'through_ball'
  | 'pressing'
  | 'counter_pressing'
  | 'triangles'
  | 'rotations'
  | 'width_and_depth'
  | 'space_creation'
  | 'exploiting_space';

export type CoachingAcademy = 
  | 'barcelona' 
  | 'ajax' 
  | 'man_city' 
  | 'bayern' 
  | 'fifa' 
  | 'uefa' 
  | 'svff';

export interface CoachingSource {
  academy: CoachingAcademy;
  methodology: string;
}

export interface TacticalSituation {
  category: TacticalCategory;
  tacticalPrinciple: TacticalPrinciple;
  coachingSource?: CoachingSource;
}

// ============================================================================
// PITCH CONTEXT TYPES
// ============================================================================

export type FieldArea = 
  | 'defensive_third'
  | 'middle_third'
  | 'attacking_third'
  | 'wide_left'
  | 'central'
  | 'wide_right'
  | 'penalty_area'
  | 'half_spaces';

export type PlayerRole = 
  | 'goalkeeper'
  | 'defender'
  | 'midfielder'
  | 'winger'
  | 'striker'
  | 'forward';

export interface PlayerConfiguration {
  zone: PitchZone;
  role: PlayerRole;
  isFree?: boolean;
  isBlocking?: boolean;
}

export interface PitchContext {
  zones: {
    playerZone: PitchZone;
    targetZone: PitchZone | PitchZone[];
    forbiddenZones?: PitchZone[];
  };
  fieldArea: FieldArea;
  playerConfiguration: {
    userPlayer: PlayerConfiguration;
    teammates: PlayerConfiguration[];
    opponents: PlayerConfiguration[];
  };
}

// ============================================================================
// ACTION TYPES
// ============================================================================

export type ActionType = 
  | 'pass'
  | 'through_ball'
  | 'cross'
  | 'shot'
  | 'movement'
  | 'dribble'
  | 'overlap'
  | 'support'
  | 'defensive_cover';

export interface PassAttributes {
  distance: 'short' | 'medium' | 'long';
  height: 'ground' | 'lofted' | 'chip';
  timing: 'immediate' | 'delayed' | 'when_ready';
  risk: 'safe' | 'moderate' | 'risky';
}

export interface MovementAttributes {
  speed: 'walk' | 'jog' | 'sprint';
  direction: 'forward' | 'lateral' | 'backward' | 'diagonal';
  purpose: 'create_space' | 'receive_pass' | 'support' | 'press';
}

export interface DrawingAction {
  type: ActionType;
  passAttributes?: PassAttributes;
  movementAttributes?: MovementAttributes;
}

// ============================================================================
// VALIDATION TYPES
// ============================================================================

export type StrictnessLevel = 'strict' | 'moderate' | 'flexible' | 'creative';
export type ZoneTolerance = 'exact' | 'adjacent' | 'same_third';
export type DirectionRequirement = 'forward' | 'backward' | 'lateral' | 'any';

export interface ZoneValidation {
  startZone: {
    required: PitchZone | PitchZone[];
    tolerance: ZoneTolerance;
  };
  endZone: {
    required: PitchZone | PitchZone[];
    tolerance: ZoneTolerance;
  };
  pathRequirements?: {
    mustPassThrough?: PitchZone[];
    cannotPassThrough?: PitchZone[];
    preferredPath?: PitchZone[];
  };
}

export interface DirectionValidation {
  required: DirectionRequirement;
  angleToleranceDegrees: number;
}

export interface DistanceValidation {
  minDistance: number;
  maxDistance: number;
  optimalDistance: number;
}

export interface TacticalValidation {
  principle: string;
  correctPrinciples: string[];
  incorrectPrinciples: string[];
}

export interface SolutionOption {
  zones: { from: PitchZone; to: PitchZone };
  score: number;
  reasoning: string;
}

export interface MultipleSolutions {
  primary: SolutionOption;
  alternatives: SolutionOption[];
  unacceptable: SolutionOption[];
}

export interface ValidationRules {
  strictness: StrictnessLevel;
  zoneValidation: ZoneValidation;
  directionValidation?: DirectionValidation;
  distanceValidation?: DistanceValidation;
  tacticalValidation?: TacticalValidation;
  multipleSolutions: MultipleSolutions;
}

// ============================================================================
// FEEDBACK TYPES
// ============================================================================

export interface ScoreThreshold {
  min?: number;
  max?: number;
  feedback: string;
  xp: number;
  hint?: string;
}

export interface CoachingQuote {
  text: string;
  author: string;
  context?: string;
  improvement?: string;
  hint?: string;
}

export interface VisualHints {
  showOptimalPath: boolean;
  showAlternatives: boolean;
  highlightMistakes: boolean;
  animateCorrectSolution: boolean;
}

export interface AdaptiveLearning {
  repeatSimilarIfFailed: boolean;
  increaseDifficultyIfMastered: boolean;
  trackWeaknesses: string[];
}

export interface FeedbackSystem {
  scoreThresholds: {
    perfect: ScoreThreshold;
    great: ScoreThreshold;
    good: ScoreThreshold;
    tryAgain: ScoreThreshold;
  };
  coachingQuotes: {
    success: CoachingQuote[];
    partial: CoachingQuote[];
    incorrect: CoachingQuote[];
  };
  visualHints: VisualHints;
  adaptiveLearning: AdaptiveLearning;
}

// ============================================================================
// PLAYER PROGRESSION TYPES
// ============================================================================

export interface TacticalIQ {
  positioning: number;
  passing: number;
  defending: number;
  attacking: number;
  overall: number;
}

export interface PlayerProgress {
  totalXP: number;
  currentLevel: number;
  xpToNextLevel: number;
  levelTitle: string;
}

export interface Engagement {
  currentStreak: number;
  longestStreak: number;
  streakMultiplier: number;
  lastActivity: Date;
}

export interface Collections {
  badgesEarned: string[];
  scenariosMastered: string[];
  quotesCollected: string[];
  weaknesses: string[];
  strengths: string[];
}

export interface RecentPerformance {
  scenarioId: string;
  score: number;
  timestamp: Date;
  tacticalPrinciple: string;
}

export interface ScenarioHistory {
  totalCompleted: number;
  averageScore: number;
  recentPerformance: RecentPerformance[];
  strugglingWith: string[];
  masteringAt: string[];
}

export interface PlayerProgressionContext {
  player: PlayerProgress;
  tacticalIQ: TacticalIQ;
  engagement: Engagement;
  collections: Collections;
  scenarioHistory: ScenarioHistory;
}

// ============================================================================
// REWARDS & XP TYPES
// ============================================================================

export interface TacticalIQGain {
  [key: string]: number;
}

export interface XPRewards {
  baseXP: number;
  perfectBonus: number;
  streakMultiplier: boolean;
  firstTimeBonus: number;
  tacticalIQGain: TacticalIQGain;
}

export interface DifficultyChanges {
  showHints?: boolean;
  highlightCorrectZone?: boolean;
  reduceOpponents?: number;
  addOpponent?: number;
  reduceTime?: number;
  requirePerfectExecution?: boolean;
}

export interface DifficultyMode {
  trigger: string;
  changes: DifficultyChanges;
}

export interface DifficultyAdaptation {
  easyMode: DifficultyMode;
  hardMode: DifficultyMode;
}

export interface Personalization {
  feedbackComplexity: 'beginner' | 'intermediate' | 'advanced';
  focusArea: 'positioning' | 'passing' | 'defending' | 'attacking';
  avoidRepetition: boolean;
  buildOnStrengths: boolean;
  motivationalStyle: string;
}

// ============================================================================
// SMART DRAWING SCENARIO (COMPLETE)
// ============================================================================

export interface SmartDrawingScenario {
  // Basic info
  id: string;
  title: string;
  description: string;
  
  // Age & difficulty
  ageGroup: AgeGroup;
  formation: Formation;
  difficulty: number;
  requiredLevel: number;
  targetTacticalIQ: string;
  
  // Context
  culturalContext?: CulturalContext;
  tacticalSituation: TacticalSituation;
  pitchContext: PitchContext;
  
  // Validation
  validationRules: ValidationRules;
  
  // Feedback
  feedbackSystem: FeedbackSystem;
  
  // Rewards
  xpRewards: XPRewards;
  difficultyAdaptation: DifficultyAdaptation;
  personalization: Personalization;
}

// ============================================================================
// VALIDATION RESULT TYPES
// ============================================================================

export interface ProgressionImpact {
  newTotalXP: number;
  willLevelUp: boolean;
  badgesUnlocked: string[];
  streakMaintained: boolean;
}

export interface DetailedResult {
  isCorrect: boolean;
  score: number;
  xpEarned: number;
  tacticalIQUpdates: TacticalIQGain;
  feedback: string;
  coachingQuote?: CoachingQuote;
  nextRecommendation?: string;
  progressionImpact: ProgressionImpact;
  showHints?: boolean;
  visualFeedback?: {
    showOptimalPath: boolean;
    alternativeSolutions?: SolutionOption[];
  };
}

// ============================================================================
// DRAWING PATH TYPES
// ============================================================================

export interface PathPoint {
  x: number;
  y: number;
}

export interface DrawingPath {
  points: PathPoint[];
  startZone: PitchZone;
  endZone: PitchZone;
  direction: number; // degrees
  distance: number; // percentage of pitch
}

// ============================================================================
// MULTI-STEP CREATIVE DRAWING TYPES
// ============================================================================

export type DrawingToolType = 
  | 'running'      // 🏃 Player movement
  | 'passing'      // ⚽ Pass/Through ball
  | 'shooting'     // 🎯 Shot on goal
  | 'positioning'  // ⭕ Circle positioning
  | 'defending'    // 🛡️ Defensive action
  | 'awareness';   // 👀 Visual awareness/scanning

export interface DrawingTool {
  type: DrawingToolType;
  icon: string;
  label: string;
  color: string;
  strokeWidth: number;
  strokeStyle: 'solid' | 'dashed' | 'dotted';
  description: string;
}

export interface DrawingLayer {
  id: string;
  tool: DrawingToolType;
  path: string;
  points: PathPoint[];
  timestamp: number;
  startZone: PitchZone;
  endZone: PitchZone;
  metadata?: {
    speed?: number; // pixels per second
    distance?: number;
    direction?: number;
    isCircular?: boolean;
    radius?: number;
  };
}

export interface MultiStepDrawing {
  layers: DrawingLayer[];
  totalSteps: number;
  expectedSequence: DrawingToolType[];
  userSequence: DrawingToolType[];
  isComplete: boolean;
}

export interface CreativityScore {
  baseScore: number;
  creativityBonus: number;
  sequenceBonus: number;
  executionBonus: number;
  totalScore: number;
  feedback: string;
}

export interface MultiStepValidationResult {
  isCorrect: boolean;
  creativity: CreativityScore;
  layerResults: {
    layerIndex: number;
    tool: DrawingToolType;
    score: number;
    feedback: string;
    isCorrect: boolean;
  }[];
  overallFeedback: string;
  xpEarned: number;
  tacticalIQUpdates: TacticalIQGain;
}




