/**
 * ========================================
 * 🏗️ SCENARIO STRUCTURE VALIDATOR
 * ========================================
 * 
 * Validates that all scenarios follow best practices:
 * - Correct pitch orientation (goal at y=5)
 * - targetArea has radius defined
 * - gameContext is present
 * - Positions are within valid ranges
 * 
 * Run this at app startup to catch issues early!
 */

import { ScenarioType } from '../data/scenarios';

export interface ValidationError {
  scenarioId: string;
  field: string;
  issue: string;
  severity: 'error' | 'warning';
  suggestion: string;
}

export class ScenarioStructureValidator {
  
  /**
   * Validate a single scenario structure
   */
  static validateScenario(scenario: ScenarioType): ValidationError[] {
    const errors: ValidationError[] = [];
    
    // 1. CHECK PITCH ORIENTATION
    const goalY = scenario.setup.goalkeeperPosition?.y;
    if (goalY && (goalY < 0 || goalY > 10)) {
      errors.push({
        scenarioId: scenario.id,
        field: 'setup.goalkeeperPosition.y',
        issue: `Goal at y=${goalY}. Should be at y=5 (top of pitch).`,
        severity: 'error',
        suggestion: 'Set goalkeeperPosition: { x: 50, y: 5 }'
      });
    }
    
    // 2. CHECK TARGET AREA HAS RADIUS
    if (!scenario.setup.targetArea) {
      errors.push({
        scenarioId: scenario.id,
        field: 'setup.targetArea',
        issue: 'Missing targetArea',
        severity: 'error',
        suggestion: 'Add targetArea: { x: number, y: number, radius: number }'
      });
    } else {
      if (!scenario.setup.targetArea.radius) {
        errors.push({
          scenarioId: scenario.id,
          field: 'setup.targetArea.radius',
          issue: 'Missing radius in targetArea',
          severity: 'error',
          suggestion: `Add radius: 10-20 (${scenario.type === 'shooting' ? '15 recommended for shooting' : scenario.type === 'passing' ? '12 recommended for passing' : '20 recommended for positioning'})`
        });
      } else {
        // Validate radius is reasonable
        const radius = scenario.setup.targetArea.radius;
        if (radius < 5 || radius > 30) {
          errors.push({
            scenarioId: scenario.id,
            field: 'setup.targetArea.radius',
            issue: `Radius ${radius} is outside recommended range (5-30)`,
            severity: 'warning',
            suggestion: 'Use 10-15 for shooting, 12-15 for passing, 15-25 for positioning'
          });
        }
      }
    }
    
    // 3. CHECK GAME CONTEXT (recommended but not required)
    if (!scenario.gameContext) {
      errors.push({
        scenarioId: scenario.id,
        field: 'gameContext',
        issue: 'Missing gameContext - scenario will not use intelligent validation',
        severity: 'warning',
        suggestion: 'Add gameContext: { phase, ballPosition, possession, pitchType }'
      });
    }
    
    // 4. CHECK LEARNING OBJECTIVE (pedagogical best practice)
    if (!scenario.learning_objective) {
      errors.push({
        scenarioId: scenario.id,
        field: 'learning_objective',
        issue: 'Missing learning_objective - players won\'t understand WHY',
        severity: 'warning',
        suggestion: 'Add learning_objective explaining the pedagogical purpose'
      });
    }
    
    // 5. CHECK POSITIONS ARE WITHIN BOUNDS (0-100)
    const positions = [
      { name: 'playerPosition', pos: scenario.setup.playerPosition },
      { name: 'ballPosition', pos: scenario.setup.ballPosition },
      { name: 'goalkeeperPosition', pos: scenario.setup.goalkeeperPosition },
      { name: 'targetArea', pos: scenario.setup.targetArea }
    ];
    
    positions.forEach(({ name, pos }) => {
      if (pos) {
        if (pos.x < 0 || pos.x > 100 || pos.y < 0 || pos.y > 100) {
          errors.push({
            scenarioId: scenario.id,
            field: `setup.${name}`,
            issue: `Position out of bounds: x=${pos.x}, y=${pos.y}`,
            severity: 'error',
            suggestion: 'Positions must be 0-100 (percentage coordinates)'
          });
        }
      }
    });
    
    // 6. CHECK THEORY_PRACTICE TYPE REQUIREMENTS
    if (scenario.type === 'theory_practice') {
      if (!scenario.question) {
        errors.push({
          scenarioId: scenario.id,
          field: 'question',
          issue: 'theory_practice scenarios must have a question field',
          severity: 'error',
          suggestion: 'Add question: { text, context, options[] }'
        });
      }
      
      // Theory practice should have reasonable target radius (not too small)
      if (scenario.setup.targetArea?.radius && scenario.setup.targetArea.radius < 10) {
        errors.push({
          scenarioId: scenario.id,
          field: 'setup.targetArea.radius',
          issue: `Radius ${scenario.setup.targetArea.radius} is too small for positioning`,
          severity: 'warning',
          suggestion: 'Use 15-25 for theory_practice (positioning) scenarios'
        });
      }
    }
    
    return errors;
  }
  
  /**
   * Validate all scenarios in a collection
   */
  static validateAllScenarios(scenarios: Record<string, ScenarioType>): {
    isValid: boolean;
    errors: ValidationError[];
    warnings: ValidationError[];
    summary: string;
  } {
    const allErrors: ValidationError[] = [];
    
    Object.values(scenarios).forEach(scenario => {
      const errors = this.validateScenario(scenario);
      allErrors.push(...errors);
    });
    
    const errors = allErrors.filter(e => e.severity === 'error');
    const warnings = allErrors.filter(e => e.severity === 'warning');
    
    const isValid = errors.length === 0;
    
    const summary = isValid
      ? `✅ All ${Object.keys(scenarios).length} scenarios valid! (${warnings.length} warnings)`
      : `❌ ${errors.length} errors found in ${Object.keys(scenarios).length} scenarios`;
    
    return {
      isValid,
      errors,
      warnings,
      summary
    };
  }
  
  /**
   * Print validation report to console
   */
  static printValidationReport(
    scenarios: Record<string, ScenarioType>,
    verbose: boolean = false
  ): void {
    console.log('\n========================================');
    console.log('🏗️  SCENARIO STRUCTURE VALIDATION');
    console.log('========================================\n');
    
    const result = this.validateAllScenarios(scenarios);
    
    console.log(result.summary);
    
    if (result.errors.length > 0) {
      console.log('\n🔴 ERRORS:');
      result.errors.forEach(error => {
        console.log(`\n  Scenario: ${error.scenarioId}`);
        console.log(`  Field: ${error.field}`);
        console.log(`  Issue: ${error.issue}`);
        console.log(`  Fix: ${error.suggestion}`);
      });
    }
    
    if (verbose && result.warnings.length > 0) {
      console.log('\n⚠️  WARNINGS:');
      result.warnings.forEach(warning => {
        console.log(`\n  Scenario: ${warning.scenarioId}`);
        console.log(`  Field: ${warning.field}`);
        console.log(`  Issue: ${warning.issue}`);
        console.log(`  Suggestion: ${warning.suggestion}`);
      });
    }
    
    console.log('\n========================================\n');
    
    // Throw error if validation failed (to catch in development)
    if (!result.isValid) {
      throw new Error(
        `❌ Scenario validation failed! Fix ${result.errors.length} errors before continuing.`
      );
    }
  }
}

/**
 * CONVENIENCE FUNCTION - Validate scenarios at app startup
 */
export function validateScenariosAtStartup(
  scenarios: Record<string, ScenarioType>,
  options: { verbose?: boolean; throwOnError?: boolean } = {}
): boolean {
  const { verbose = false, throwOnError = true } = options;
  
  try {
    ScenarioStructureValidator.printValidationReport(scenarios, verbose);
    return true;
  } catch (error) {
    if (throwOnError) {
      throw error;
    }
    console.error('Scenario validation failed:', error);
    return false;
  }
}

