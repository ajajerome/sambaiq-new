/**
 * 🔍 Scenario Validator
 * Validates that AI-generated scenarios are correctly configured
 * and will work with the Smart Drawing Engine
 */

import { scenarios, ScenarioType } from '../data/scenarios';
import { getZoneFromCoordinates } from './pitchZones';

export interface ValidationReport {
  scenarioId: string;
  isValid: boolean;
  errors: string[];
  warnings: string[];
  details: {
    targetInGoal: boolean;
    playerInBounds: boolean;
    zonesValid: boolean;
    solutionMatches: boolean;
  };
}

/**
 * Constants for pitch layout (must match DrawingGameScreen)
 */
const PITCH_LAYOUT = {
  // Outer boundaries
  outerBounds: {
    x: { min: 5, max: 95 },
    y: { min: 7, max: 93 }
  },
  
  // Goals (outside pitch)
  topGoal: {
    x: { min: 35, max: 65 },
    y: { min: 3, max: 7 }
  },
  bottomGoal: {
    x: { min: 35, max: 65 },
    y: { min: 93, max: 97 }
  },
  
  // Penalty areas
  topPenaltyArea: {
    x: { min: 30, max: 70 },
    y: { min: 7, max: 22 }
  },
  bottomPenaltyArea: {
    x: { min: 30, max: 70 },
    y: { min: 78, max: 93 }
  }
};

/**
 * Validate a single scenario
 */
export function validateScenario(scenario: ScenarioType): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  const report: ValidationReport = {
    scenarioId: scenario.id,
    isValid: true,
    errors,
    warnings,
    details: {
      targetInGoal: false,
      playerInBounds: false,
      zonesValid: false,
      solutionMatches: false
    }
  };
  
  // 1. VALIDATE TARGET AREA
  const targetValidation = validateTargetArea(scenario);
  report.details.targetInGoal = targetValidation.valid;
  if (!targetValidation.valid) {
    errors.push(...targetValidation.errors);
  }
  warnings.push(...targetValidation.warnings);
  
  // 2. VALIDATE PLAYER POSITIONS
  const playerValidation = validatePlayerPositions(scenario);
  report.details.playerInBounds = playerValidation.valid;
  if (!playerValidation.valid) {
    errors.push(...playerValidation.errors);
  }
  warnings.push(...playerValidation.warnings);
  
  // 3. VALIDATE ZONES
  const zoneValidation = validateZones(scenario);
  report.details.zonesValid = zoneValidation.valid;
  if (!zoneValidation.valid) {
    errors.push(...zoneValidation.errors);
  }
  
  // 4. VALIDATE SOLUTION MATCHES TARGET
  const solutionValidation = validateSolution(scenario);
  report.details.solutionMatches = solutionValidation.valid;
  if (!solutionValidation.valid) {
    errors.push(...solutionValidation.errors);
  }
  
  // Final verdict
  report.isValid = errors.length === 0;
  
  return report;
}

/**
 * Validate that target area is in the correct location
 */
function validateTargetArea(scenario: ScenarioType): { 
  valid: boolean; 
  errors: string[]; 
  warnings: string[] 
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  const target = scenario.setup.targetArea;
  
  // Check if target is defined
  if (!target || target.x === undefined || target.y === undefined) {
    errors.push('Target area is not defined');
    return { valid: false, errors, warnings };
  }
  
  // For shooting scenarios, target should be in goal
  if (scenario.type === 'shooting') {
    const inTopGoal = isPointInArea(target, PITCH_LAYOUT.topGoal);
    const inBottomGoal = isPointInArea(target, PITCH_LAYOUT.bottomGoal);
    
    if (!inTopGoal && !inBottomGoal) {
      errors.push(
        `Target area (x:${target.x}%, y:${target.y}%) is NOT in goal! ` +
        `Top goal: x:${PITCH_LAYOUT.topGoal.x.min}-${PITCH_LAYOUT.topGoal.x.max}%, y:${PITCH_LAYOUT.topGoal.y.min}-${PITCH_LAYOUT.topGoal.y.max}%. ` +
        `Bottom goal: x:${PITCH_LAYOUT.bottomGoal.x.min}-${PITCH_LAYOUT.bottomGoal.x.max}%, y:${PITCH_LAYOUT.bottomGoal.y.min}-${PITCH_LAYOUT.bottomGoal.y.max}%`
      );
      return { valid: false, errors, warnings };
    }
    
    // Check if radius is reasonable
    if (target.radius > 20) {
      warnings.push(`Target radius (${target.radius}) is quite large for a shooting scenario`);
    }
    if (target.radius < 5) {
      warnings.push(`Target radius (${target.radius}) is quite small - might be too hard`);
    }
    
    return { valid: true, errors, warnings };
  }
  
  // For passing scenarios, target should be on pitch
  if (scenario.type === 'passing') {
    const inBounds = isPointInArea(target, PITCH_LAYOUT.outerBounds);
    
    if (!inBounds) {
      errors.push(
        `Target area (x:${target.x}%, y:${target.y}%) is outside pitch bounds! ` +
        `Pitch: x:${PITCH_LAYOUT.outerBounds.x.min}-${PITCH_LAYOUT.outerBounds.x.max}%, y:${PITCH_LAYOUT.outerBounds.y.min}-${PITCH_LAYOUT.outerBounds.y.max}%`
      );
      return { valid: false, errors, warnings };
    }
    
    return { valid: true, errors, warnings };
  }
  
  // For positioning scenarios
  if (scenario.type === 'theory_practice') {
    const inBounds = isPointInArea(target, PITCH_LAYOUT.outerBounds);
    
    if (!inBounds) {
      warnings.push(`Target area is outside pitch - is this intentional?`);
    }
    
    return { valid: true, errors, warnings };
  }
  
  return { valid: true, errors, warnings };
}

/**
 * Validate player positions are reasonable
 */
function validatePlayerPositions(scenario: ScenarioType): { 
  valid: boolean; 
  errors: string[]; 
  warnings: string[] 
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  const player = scenario.setup.playerPosition;
  
  // Check if player position is defined
  if (!player || player.x === undefined || player.y === undefined) {
    errors.push('Player position is not defined');
    return { valid: false, errors, warnings };
  }
  
  // Player should be on pitch
  const inBounds = isPointInArea(player, PITCH_LAYOUT.outerBounds);
  
  if (!inBounds) {
    errors.push(
      `Player (x:${player.x}%, y:${player.y}%) is outside pitch bounds! ` +
      `Pitch: x:${PITCH_LAYOUT.outerBounds.x.min}-${PITCH_LAYOUT.outerBounds.x.max}%, y:${PITCH_LAYOUT.outerBounds.y.min}-${PITCH_LAYOUT.outerBounds.y.max}%`
    );
    return { valid: false, errors, warnings };
  }
  
  // Check if player is too close to target (for shooting)
  if (scenario.type === 'shooting') {
    const distance = Math.sqrt(
      Math.pow(player.x - scenario.setup.targetArea.x, 2) + 
      Math.pow(player.y - scenario.setup.targetArea.y, 2)
    );
    
    if (distance < 10) {
      warnings.push(`Player is very close to target (distance: ${distance.toFixed(1)}%) - might be too easy`);
    }
    if (distance > 80) {
      warnings.push(`Player is very far from target (distance: ${distance.toFixed(1)}%) - might be too hard`);
    }
  }
  
  return { valid: true, errors, warnings };
}

/**
 * Validate zones are correct
 */
function validateZones(scenario: ScenarioType): { 
  valid: boolean; 
  errors: string[] 
} {
  const errors: string[] = [];
  
  try {
    // Try to get zones - this will fail if coordinates are invalid
    const playerZone = getZoneFromCoordinates(
      scenario.setup.playerPosition.x,
      scenario.setup.playerPosition.y
    );
    
    const targetZone = getZoneFromCoordinates(
      scenario.setup.targetArea.x,
      scenario.setup.targetArea.y
    );
    
    // Check if zones are valid (not undefined)
    if (!playerZone) {
      errors.push('Could not determine player zone');
    }
    if (!targetZone) {
      errors.push('Could not determine target zone');
    }
    
  } catch (error) {
    errors.push(`Zone validation failed: ${error}`);
  }
  
  return { valid: errors.length === 0, errors };
}

/**
 * Validate that correctSolution matches targetArea
 */
function validateSolution(scenario: ScenarioType): { 
  valid: boolean; 
  errors: string[] 
} {
  const errors: string[] = [];
  
  if (!scenario.correctSolution) {
    errors.push('No correctSolution defined');
    return { valid: false, errors };
  }
  
  const solution = scenario.correctSolution;
  const target = scenario.setup.targetArea;
  
  // Check if solution coordinates match target
  const deltaX = Math.abs(solution.targetX - target.x);
  const deltaY = Math.abs(solution.targetY - target.y);
  
  if (deltaX > target.radius || deltaY > target.radius) {
    errors.push(
      `correctSolution (x:${solution.targetX}%, y:${solution.targetY}%) ` +
      `does not match targetArea (x:${target.x}%, y:${target.y}%, radius:${target.radius})`
    );
  }
  
  return { valid: errors.length === 0, errors };
}

/**
 * Helper: Check if point is within area
 */
function isPointInArea(
  point: { x: number; y: number },
  area: { x: { min: number; max: number }; y: { min: number; max: number } }
): boolean {
  return (
    point.x >= area.x.min &&
    point.x <= area.x.max &&
    point.y >= area.y.min &&
    point.y <= area.y.max
  );
}

/**
 * Validate all scenarios in the system
 */
export function validateAllScenarios(): {
  totalScenarios: number;
  validScenarios: number;
  invalidScenarios: number;
  reports: ValidationReport[];
} {
  const reports: ValidationReport[] = [];
  
  for (const scenarioId in scenarios) {
    const scenario = scenarios[scenarioId as keyof typeof scenarios];
    const report = validateScenario(scenario);
    reports.push(report);
  }
  
  const validCount = reports.filter(r => r.isValid).length;
  
  return {
    totalScenarios: reports.length,
    validScenarios: validCount,
    invalidScenarios: reports.length - validCount,
    reports
  };
}

/**
 * Print validation report to console
 */
export function printValidationReport(report: ValidationReport): void {
  console.log('\n' + '='.repeat(60));
  console.log(`📋 Scenario: ${report.scenarioId}`);
  console.log('='.repeat(60));
  
  if (report.isValid) {
    console.log('✅ VALID - Scenario is correctly configured!');
  } else {
    console.log('❌ INVALID - Scenario has errors!');
  }
  
  console.log('\n📊 Details:');
  console.log(`  Target in goal: ${report.details.targetInGoal ? '✅' : '❌'}`);
  console.log(`  Player in bounds: ${report.details.playerInBounds ? '✅' : '❌'}`);
  console.log(`  Zones valid: ${report.details.zonesValid ? '✅' : '❌'}`);
  console.log(`  Solution matches: ${report.details.solutionMatches ? '✅' : '❌'}`);
  
  if (report.errors.length > 0) {
    console.log('\n🚨 Errors:');
    report.errors.forEach((error, i) => {
      console.log(`  ${i + 1}. ${error}`);
    });
  }
  
  if (report.warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    report.warnings.forEach((warning, i) => {
      console.log(`  ${i + 1}. ${warning}`);
    });
  }
  
  console.log('='.repeat(60) + '\n');
}

/**
 * Print summary of all scenarios
 */
export function printAllScenariosReport(): void {
  const result = validateAllScenarios();
  
  console.log('\n' + '='.repeat(60));
  console.log('📊 SCENARIO VALIDATION SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total scenarios: ${result.totalScenarios}`);
  console.log(`✅ Valid: ${result.validScenarios}`);
  console.log(`❌ Invalid: ${result.invalidScenarios}`);
  console.log('='.repeat(60));
  
  // Print each report
  result.reports.forEach(report => {
    printValidationReport(report);
  });
  
  // Final summary
  if (result.invalidScenarios === 0) {
    console.log('🎉 All scenarios are valid!');
  } else {
    console.log(`⚠️  ${result.invalidScenarios} scenario(s) need fixing!`);
  }
}

