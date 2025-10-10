/**
 * Multi-Step Validation AI
 * 
 * Validates creative multi-layer drawings and scores creativity
 */

import { 
  DrawingLayer,
  DrawingToolType,
  MultiStepValidationResult,
  CreativityScore,
  TacticalIQGain
} from '../types/smartDrawing';

// ============================================================================
// LAYER VALIDATION
// ============================================================================

interface LayerValidationCriteria {
  expectedTool: DrawingToolType;
  minDistance?: number; // Minimum drawing length in pixels
  maxDistance?: number; // Maximum for positioning circles
  requiredDirection?: 'forward' | 'backward' | 'lateral' | 'any';
  mustBeCircular?: boolean;
}

/**
 * Validates a single layer against expected criteria
 */
export const validateLayer = (
  layer: DrawingLayer,
  criteria: LayerValidationCriteria
): { score: number; feedback: string; isCorrect: boolean } => {
  let score = 0;
  const issues: string[] = [];
  
  // 1. Tool Type Check (40 points)
  if (layer.tool === criteria.expectedTool) {
    score += 40;
  } else {
    issues.push(`Fel verktyg! Förväntade ${getToolName(criteria.expectedTool)}, fick ${getToolName(layer.tool)}`);
  }
  
  // 2. Distance Check (30 points)
  if (criteria.minDistance && layer.metadata?.distance) {
    if (layer.metadata.distance >= criteria.minDistance) {
      score += 30;
    } else {
      issues.push(`För kort! Rita längre.`);
    }
  } else if (criteria.maxDistance && layer.metadata?.distance) {
    if (layer.metadata.distance <= criteria.maxDistance) {
      score += 30;
    } else {
      issues.push(`För långt! Rita kortare.`);
    }
  } else {
    score += 30; // No distance requirement
  }
  
  // 3. Direction Check (20 points)
  if (criteria.requiredDirection && criteria.requiredDirection !== 'any' && layer.metadata?.direction !== undefined) {
    const direction = layer.metadata.direction;
    const isCorrectDirection = checkDirection(direction, criteria.requiredDirection);
    if (isCorrectDirection) {
      score += 20;
    } else {
      issues.push(`Fel riktning! Rita ${getDirectionName(criteria.requiredDirection)}.`);
    }
  } else {
    score += 20; // No direction requirement
  }
  
  // 4. Shape Check (10 points) - for positioning tool
  if (criteria.mustBeCircular !== undefined) {
    if (layer.metadata?.isCircular === criteria.mustBeCircular) {
      score += 10;
    } else {
      if (criteria.mustBeCircular) {
        issues.push('Rita en cirkel!');
      } else {
        issues.push('Rita en linje, inte en cirkel!');
      }
    }
  } else {
    score += 10; // No shape requirement
  }
  
  const isCorrect = score >= 70;
  const feedback = isCorrect 
    ? `✅ ${getToolName(layer.tool)} - Perfekt!` 
    : `❌ ${getToolName(layer.tool)} - ${issues.join(' ')}`;
  
  return { score, feedback, isCorrect };
};

/**
 * Check if direction matches required direction
 */
const checkDirection = (degrees: number, required: 'forward' | 'backward' | 'lateral' | 'any'): boolean => {
  // Normalize degrees to 0-360
  const normalized = ((degrees % 360) + 360) % 360;
  
  switch (required) {
    case 'forward':
      // Forward = 45° to 135° (upward on pitch)
      return normalized >= 45 && normalized <= 135;
    case 'backward':
      // Backward = 225° to 315° (downward on pitch)
      return normalized >= 225 && normalized <= 315;
    case 'lateral':
      // Lateral = left (135-225) or right (315-45)
      return (normalized >= 135 && normalized <= 225) || (normalized >= 315 || normalized <= 45);
    case 'any':
      return true;
    default:
      return true;
  }
};

const getToolName = (tool: DrawingToolType): string => {
  const names: Record<DrawingToolType, string> = {
    running: 'Spring 🏃',
    passing: 'Passa ⚽',
    shooting: 'Skjut 🎯',
    positioning: 'Position ⭕',
    defending: 'Försvara 🛡️',
    awareness: 'Kolla 👀'
  };
  return names[tool] || tool;
};

const getDirectionName = (direction: string): string => {
  const names: Record<string, string> = {
    forward: 'framåt',
    backward: 'bakåt',
    lateral: 'i sidled'
  };
  return names[direction] || direction;
};

// ============================================================================
// CREATIVITY SCORING
// ============================================================================

/**
 * Evaluates creativity in a multi-step drawing
 */
export const evaluateCreativity = (
  layers: DrawingLayer[],
  expectedSequence: DrawingToolType[]
): CreativityScore => {
  let baseScore = 0;
  let creativityBonus = 0;
  let sequenceBonus = 0;
  let executionBonus = 0;
  
  // 1. Base Score: Did they use the right tools? (50 points)
  const userSequence = layers.map(l => l.tool);
  const correctTools = expectedSequence.filter((tool, index) => userSequence[index] === tool).length;
  baseScore = (correctTools / expectedSequence.length) * 50;
  
  // 2. Sequence Bonus: Did they use them in the right order? (20 points)
  if (arraysEqual(userSequence, expectedSequence)) {
    sequenceBonus = 20;
  } else if (containsAllTools(userSequence, expectedSequence)) {
    sequenceBonus = 10; // All tools used but wrong order
  }
  
  // 3. Execution Bonus: Quality of each drawing (20 points)
  const avgDistance = layers.reduce((sum, l) => sum + (l.metadata?.distance || 0), 0) / layers.length;
  if (avgDistance > 50) {
    executionBonus = 20; // Good drawing quality
  } else if (avgDistance > 30) {
    executionBonus = 10; // OK quality
  }
  
  // 4. Creativity Bonus: Extra steps beyond expected (10 points)
  if (layers.length > expectedSequence.length) {
    creativityBonus = Math.min(10, (layers.length - expectedSequence.length) * 3);
  }
  
  // Additional creativity: Did they use awareness (scanning)?
  const usedAwareness = userSequence.includes('awareness');
  const expectedAwareness = expectedSequence.includes('awareness');
  if (usedAwareness && !expectedAwareness) {
    creativityBonus += 5; // Bonus for scanning even when not required
  }
  
  const totalScore = Math.min(100, baseScore + creativityBonus + sequenceBonus + executionBonus);
  
  const feedback = getFeedbackForScore(totalScore, layers.length, expectedSequence.length);
  
  return {
    baseScore,
    creativityBonus,
    sequenceBonus,
    executionBonus,
    totalScore,
    feedback
  };
};

const arraysEqual = (a: any[], b: any[]): boolean => {
  return a.length === b.length && a.every((val, index) => val === b[index]);
};

const containsAllTools = (userSeq: DrawingToolType[], expectedSeq: DrawingToolType[]): boolean => {
  return expectedSeq.every(tool => userSeq.includes(tool));
};

const getFeedbackForScore = (score: number, userSteps: number, expectedSteps: number): string => {
  if (score >= 90) {
    return '🌟 FANTASTISK! Du tänker som en proffs-spelare!';
  } else if (score >= 75) {
    return '⚽ Riktigt bra! Du förstår taktiken!';
  } else if (score >= 60) {
    return '👍 Bra försök! Öva lite mer på ordningen.';
  } else if (score >= 40) {
    return '🤔 OK start! Titta på instruktionerna igen.';
  } else {
    return `❌ Försök igen! Använd alla ${expectedSteps} steg: se beskrivningen.`;
  }
};

// ============================================================================
// FULL MULTI-STEP VALIDATION
// ============================================================================

/**
 * Validates a complete multi-step drawing
 */
export const validateMultiStepDrawing = (
  layers: DrawingLayer[],
  expectedSequence: DrawingToolType[],
  scenarioId: string,
  ageGroup: '7-9' | '10-12' | '13-16'
): MultiStepValidationResult => {
  // 1. Validate each layer
  const layerResults = layers.map((layer, index) => {
    const expectedTool = expectedSequence[index];
    const criteria: LayerValidationCriteria = {
      expectedTool: expectedTool || layer.tool, // If more layers than expected, accept any
      minDistance: getMinDistanceForTool(layer.tool, ageGroup),
      mustBeCircular: layer.tool === 'positioning'
    };
    
    const result = validateLayer(layer, criteria);
    
    return {
      layerIndex: index,
      tool: layer.tool,
      score: result.score,
      feedback: result.feedback,
      isCorrect: result.isCorrect
    };
  });
  
  // 2. Evaluate creativity
  const creativity = evaluateCreativity(layers, expectedSequence);
  
  // 3. Determine if overall drawing is correct
  const avgLayerScore = layerResults.reduce((sum, r) => sum + r.score, 0) / layerResults.length;
  const isCorrect = creativity.totalScore >= 60 && avgLayerScore >= 60;
  
  // 4. Calculate XP based on performance
  const baseXP = 100;
  const bonusXP = Math.floor(creativity.totalScore / 10) * 20;
  const xpEarned = baseXP + bonusXP;
  
  // 5. Tactical IQ updates
  const tacticalIQUpdates = calculateTacticalIQGain(layers, creativity.totalScore);
  
  // 6. Overall feedback
  const overallFeedback = generateOverallFeedback(layerResults, creativity, ageGroup);
  
  return {
    isCorrect,
    creativity,
    layerResults,
    overallFeedback,
    xpEarned,
    tacticalIQUpdates
  };
};

/**
 * Get minimum distance for a tool based on age group
 */
const getMinDistanceForTool = (tool: DrawingToolType, ageGroup: '7-9' | '10-12' | '13-16'): number => {
  const baseDistances: Record<DrawingToolType, number> = {
    running: 40,
    passing: 50,
    shooting: 30,
    positioning: 20,
    defending: 35,
    awareness: 15
  };
  
  const ageMultiplier = ageGroup === '7-9' ? 0.7 : ageGroup === '10-12' ? 0.85 : 1.0;
  
  return baseDistances[tool] * ageMultiplier;
};

/**
 * Calculate Tactical IQ gain based on layers used
 */
const calculateTacticalIQGain = (layers: DrawingLayer[], score: number): TacticalIQGain => {
  const gain: TacticalIQGain = {};
  
  const multiplier = score >= 90 ? 1.5 : score >= 75 ? 1.2 : score >= 60 ? 1.0 : 0.5;
  
  layers.forEach(layer => {
    switch (layer.tool) {
      case 'running':
        gain.positioning = (gain.positioning || 0) + Math.round(2 * multiplier);
        break;
      case 'passing':
        gain.passing = (gain.passing || 0) + Math.round(3 * multiplier);
        break;
      case 'shooting':
        gain.attacking = (gain.attacking || 0) + Math.round(4 * multiplier);
        break;
      case 'defending':
        gain.defending = (gain.defending || 0) + Math.round(3 * multiplier);
        break;
      case 'awareness':
        gain.overall = (gain.overall || 0) + Math.round(2 * multiplier);
        break;
      case 'positioning':
        gain.positioning = (gain.positioning || 0) + Math.round(3 * multiplier);
        break;
    }
  });
  
  return gain;
};

/**
 * Generate overall feedback message
 */
const generateOverallFeedback = (
  layerResults: Array<{ layerIndex: number; tool: DrawingToolType; score: number; feedback: string; isCorrect: boolean }>,
  creativity: CreativityScore,
  ageGroup: '7-9' | '10-12' | '13-16'
): string => {
  const correctLayers = layerResults.filter(r => r.isCorrect).length;
  const totalLayers = layerResults.length;
  
  let feedback = '';
  
  // Age-appropriate tone
  const tone = ageGroup === '7-9' ? '✨ ' : ageGroup === '10-12' ? '⚽ ' : '🎯 ';
  
  if (creativity.totalScore >= 90) {
    feedback = `${tone}OTROLIGT BRA! Du gjorde ${correctLayers}/${totalLayers} steg perfekt! ${creativity.feedback}`;
  } else if (creativity.totalScore >= 75) {
    feedback = `${tone}Bra jobbat! ${correctLayers}/${totalLayers} steg rätt. ${creativity.feedback}`;
  } else if (creativity.totalScore >= 60) {
    feedback = `${tone}Bra försök! ${correctLayers}/${totalLayers} steg rätt. Titta på de fel stegen:`;
    const wrongLayers = layerResults.filter(r => !r.isCorrect);
    wrongLayers.forEach(layer => {
      feedback += `\n${layer.feedback}`;
    });
  } else {
    feedback = `${tone}Försök igen! Endast ${correctLayers}/${totalLayers} steg rätt. Läs instruktionerna igen och prova!`;
  }
  
  return feedback;
};

// ============================================================================
// HELPER: Quick Validation for Simple Scenarios
// ============================================================================

/**
 * Quick validation for scenarios with 2-3 expected steps
 */
export const quickValidate = (
  layers: DrawingLayer[],
  expectedTools: DrawingToolType[]
): { score: number; feedback: string } => {
  if (layers.length < expectedTools.length) {
    return {
      score: 0,
      feedback: `Du ritade bara ${layers.length} steg, men behöver ${expectedTools.length} steg!`
    };
  }
  
  const creativity = evaluateCreativity(layers, expectedTools);
  
  return {
    score: creativity.totalScore,
    feedback: creativity.feedback
  };
};

