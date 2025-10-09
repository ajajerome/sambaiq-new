/**
 * 🎯 Scenario Service
 * 
 * SIMPLE MODE (Now): Rotates through hardcoded scenarios with validation
 * AI MODE (Later): Calls AI service to generate personalized scenarios
 * 
 * Sources for future AI integration:
 * - UEFA Pro License Manual
 * - FIFA Grassroots Programme
 * - SVFF Spelarutveckling
 * - Barcelona La Masia Training Manual
 * - Ajax TIPS Method
 * - DFB Talentförderung
 */

import { scenarios, ScenarioType } from '../data/scenarios';
import { validateScenario, ValidationReport } from '../utils/scenarioValidator';
import { learningObjectives, questionTemplates, academyScenarios } from '../data/learningObjectives';

// ============================================================================
// CONFIGURATION
// ============================================================================

const CONFIG = {
  mode: 'simple' as 'simple' | 'ai', // Switch to 'ai' when AI service is ready
  aiEndpoint: process.env.AI_SCENARIO_ENDPOINT || 'https://api.sambaiq.com/ai/scenarios',
  fallbackToSimple: true, // If AI fails, use simple mode
  validateAll: true, // Always validate scenarios before returning
  skipInvalid: true // Skip invalid scenarios and get next one
};

// ============================================================================
// TYPES
// ============================================================================

export interface ScenarioRequest {
  playerLevel: number;
  playerAge: number;
  tacticalIQ?: {
    passing?: number;
    attacking?: number;
    defending?: number;
  };
  recentScenarios?: string[]; // Don't repeat these
  learningFocus?: string; // What skill to focus on
}

export interface ScenarioResponse {
  scenario: ScenarioType;
  source: 'simple' | 'ai';
  validated: boolean;
  validationReport?: ValidationReport;
  nextScenarioHint?: string; // What scenario comes next
}

// ============================================================================
// SCENARIO SERVICE
// ============================================================================

class ScenarioService {
  private currentIndex = 0;
  private scenarioQueue: string[];
  
  constructor() {
    // Initialize queue with all scenario IDs
    this.scenarioQueue = Object.keys(scenarios);
  }
  
  /**
   * Get next scenario for player
   */
  async getNextScenario(request: ScenarioRequest): Promise<ScenarioResponse> {
    if (CONFIG.mode === 'ai') {
      try {
        return await this.getAIScenario(request);
      } catch (error) {
        console.error('❌ AI scenario generation failed:', error);
        
        if (CONFIG.fallbackToSimple) {
          console.log('🔄 Falling back to simple mode...');
          return await this.getSimpleScenario(request);
        }
        
        throw error;
      }
    }
    
    return await this.getSimpleScenario(request);
  }
  
  /**
   * SIMPLE MODE: Rotate through hardcoded scenarios
   */
  private async getSimpleScenario(request: ScenarioRequest): Promise<ScenarioResponse> {
    let attempts = 0;
    const maxAttempts = this.scenarioQueue.length;
    
    while (attempts < maxAttempts) {
      // Get next scenario ID
      const scenarioId = this.scenarioQueue[this.currentIndex];
      const scenario = scenarios[scenarioId as keyof typeof scenarios];
      
      // Move to next index
      this.currentIndex = (this.currentIndex + 1) % this.scenarioQueue.length;
      attempts++;
      
      // Check if we've seen this recently
      if (request.recentScenarios?.includes(scenarioId) && attempts < maxAttempts) {
        console.log(`⏭️  Skipping recently played scenario: ${scenarioId}`);
        continue;
      }
      
      // Validate scenario
      if (CONFIG.validateAll) {
        const validation = validateScenario(scenario);
        
        if (!validation.isValid) {
          console.warn(`⚠️  Invalid scenario detected: ${scenarioId}`);
          console.warn('Errors:', validation.errors);
          
          if (CONFIG.skipInvalid) {
            console.log('⏭️  Skipping invalid scenario...');
            continue;
          }
        }
        
        // Return validated scenario
        return {
          scenario,
          source: 'simple',
          validated: true,
          validationReport: validation,
          nextScenarioHint: this.scenarioQueue[this.currentIndex]
        };
      }
      
      // Return without validation
      return {
        scenario,
        source: 'simple',
        validated: false
      };
    }
    
    // All scenarios failed validation, return first one anyway
    console.error('❌ All scenarios failed validation!');
    const fallbackId = this.scenarioQueue[0];
    const fallbackScenario = scenarios[fallbackId as keyof typeof scenarios];
    
    return {
      scenario: fallbackScenario,
      source: 'simple',
      validated: false,
      validationReport: validateScenario(fallbackScenario)
    };
  }
  
  /**
   * AI MODE: Call AI service to generate personalized scenario
   * 
   * Future implementation will use:
   * - UEFA Pro License Manual for tactical concepts
   * - FIFA Grassroots Programme for age-appropriate content
   * - SVFF Spelarutveckling for Swedish coaching standards
   * - La Masia, Ajax, DFB methods for advanced tactics
   */
  private async getAIScenario(request: ScenarioRequest): Promise<ScenarioResponse> {
    console.log('🤖 Calling AI scenario generation service...');
    
    // Prepare AI request with all context
    const aiRequest = {
      // Player context
      player: {
        level: request.playerLevel,
        age: request.playerAge,
        tacticalIQ: request.tacticalIQ || {}
      },
      
      // Learning objectives (from mapped sources)
      learningObjectives: this.getRelevantLearningObjectives(request),
      
      // Coaching sources to use
      sources: this.getCoachingSources(request.playerAge),
      
      // History
      recentScenarios: request.recentScenarios || [],
      
      // Focus area
      focus: request.learningFocus || 'general'
    };
    
    // Call AI API
    const response = await fetch(CONFIG.aiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(aiRequest)
    });
    
    if (!response.ok) {
      throw new Error(`AI API returned ${response.status}`);
    }
    
    const aiScenario = await response.json();
    
    // Validate AI-generated scenario
    if (CONFIG.validateAll) {
      const validation = validateScenario(aiScenario);
      
      if (!validation.isValid) {
        console.error('❌ AI generated invalid scenario!');
        console.error('Errors:', validation.errors);
        
        if (CONFIG.skipInvalid && CONFIG.fallbackToSimple) {
          console.log('🔄 Falling back to simple mode...');
          return await this.getSimpleScenario(request);
        }
      }
      
      return {
        scenario: aiScenario,
        source: 'ai',
        validated: true,
        validationReport: validation
      };
    }
    
    return {
      scenario: aiScenario,
      source: 'ai',
      validated: false
    };
  }
  
  /**
   * Get relevant learning objectives based on player's age and level
   */
  private getRelevantLearningObjectives(request: ScenarioRequest) {
    const ageGroup = this.getAgeGroup(request.playerAge);
    
    return learningObjectives.filter(obj => 
      obj.ageGroup === ageGroup &&
      this.matchesSkillLevel(obj.skillLevel, request.playerLevel)
    );
  }
  
  /**
   * Get coaching sources appropriate for age
   */
  private getCoachingSources(age: number): string[] {
    const ageGroup = this.getAgeGroup(age);
    
    const sources = {
      '7-9': [
        'FIFA Grassroots Programme',
        'SVFF Spelarutveckling',
        'Fun and engagement focus'
      ],
      '10-12': [
        'UEFA Foundation Phase',
        'La Masia Training Manual',
        'Ajax TIPS Method',
        'Tactical understanding development'
      ],
      '13-16': [
        'UEFA Pro License Manual',
        'DFB Talentförderung',
        'Manchester City Academy',
        'Advanced tactical concepts'
      ]
    };
    
    return sources[ageGroup] || sources['10-12'];
  }
  
  /**
   * Helper: Convert age to age group
   */
  private getAgeGroup(age: number): '7-9' | '10-12' | '13-16' {
    if (age <= 9) return '7-9';
    if (age <= 12) return '10-12';
    return '13-16';
  }
  
  /**
   * Helper: Check if skill level matches player level
   */
  private matchesSkillLevel(skillLevel: string, playerLevel: number): boolean {
    if (playerLevel <= 3) return skillLevel === 'beginner';
    if (playerLevel <= 7) return skillLevel === 'intermediate';
    return skillLevel === 'advanced';
  }
  
  /**
   * Get specific scenario by ID (useful for replaying)
   */
  async getScenarioById(scenarioId: string): Promise<ScenarioResponse | null> {
    const scenario = scenarios[scenarioId as keyof typeof scenarios];
    
    if (!scenario) {
      return null;
    }
    
    const validation = CONFIG.validateAll ? validateScenario(scenario) : undefined;
    
    return {
      scenario,
      source: 'simple',
      validated: CONFIG.validateAll,
      validationReport: validation
    };
  }
  
  /**
   * Report scenario feedback (will be used by AI to improve)
   */
  async reportFeedback(scenarioId: string, feedback: {
    wasValid: boolean;
    playerSuccess: boolean;
    playerScore: number;
    validationErrors: string[];
    playerLevel: number;
  }): Promise<void> {
    console.log('📊 Scenario feedback:', {
      scenarioId,
      ...feedback
    });
    
    // In AI mode, send feedback to AI service for learning
    if (CONFIG.mode === 'ai') {
      try {
        await fetch(`${CONFIG.aiEndpoint}/feedback`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scenarioId,
            feedback
          })
        });
      } catch (error) {
        console.error('❌ Failed to send feedback to AI:', error);
      }
    }
  }
  
  /**
   * Switch between modes (for testing/development)
   */
  setMode(mode: 'simple' | 'ai'): void {
    CONFIG.mode = mode;
    console.log(`🔄 Scenario service mode: ${mode}`);
  }
}

// ============================================================================
// EXPORT SINGLETON
// ============================================================================

export const scenarioService = new ScenarioService();

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/*

// BASIC USAGE:
const response = await scenarioService.getNextScenario({
  playerLevel: 3,
  playerAge: 10
});

if (response.validated && response.validationReport?.isValid) {
  // Scenario is good, show it to player
  showScenario(response.scenario);
} else {
  // Scenario has issues
  console.warn('Scenario warnings:', response.validationReport?.warnings);
}

// WITH PLAYER CONTEXT:
const response = await scenarioService.getNextScenario({
  playerLevel: 5,
  playerAge: 12,
  tacticalIQ: {
    passing: 65,
    attacking: 72,
    defending: 58
  },
  recentScenarios: ['scenario_1', 'scenario_2'],
  learningFocus: 'passing'
});

// REPLAY SPECIFIC SCENARIO:
const response = await scenarioService.getScenarioById('scenario_1');

// SEND FEEDBACK:
await scenarioService.reportFeedback('scenario_1', {
  wasValid: true,
  playerSuccess: true,
  playerScore: 95,
  validationErrors: [],
  playerLevel: 3
});

// SWITCH TO AI MODE (when ready):
scenarioService.setMode('ai');

*/

