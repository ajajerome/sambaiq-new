/**
 * 🤖 AI Question Generator
 * 
 * Generates dynamic football scenarios and questions using GPT-4.
 * Integrates with football knowledge sources and ValidationAI.
 */

import {
  QuestionContext,
  ExpectedAction,
  DifficultyLevel,
  KnowledgeSource,
  PlayerRole,
  ScenarioType as ContextScenarioType,
  PercentCoordinate
} from '../types/questionContext';

// ============================================================================
// CONFIGURATION
// ============================================================================

const AI_CONFIG = {
  apiKey: process.env.OPENAI_API_KEY || '',
  model: 'gpt-4o', // or 'gpt-4-turbo'
  endpoint: 'https://api.openai.com/v1/chat/completions',
  maxTokens: 1500,
  temperature: 0.7, // Balanced creativity
  timeout: 30000 // 30 seconds
};

// ============================================================================
// TYPES
// ============================================================================

export interface AIQuestionRequest {
  // Player context
  playerLevel: number;
  playerAge: number;
  tacticalIQ?: {
    passing?: number;
    attacking?: number;
    defending?: number;
    positioning?: number;
  };
  
  // Learning focus
  focusArea?: 'passing' | 'shooting' | 'positioning' | 'defending';
  weakness?: string; // e.g., "numerical_superiority"
  recentScenarios?: string[]; // Avoid repetition
  
  // Difficulty control
  difficulty: DifficultyLevel;
  
  // Knowledge source preference
  preferredSource?: KnowledgeSource;
  
  // Formation context
  formation?: '7v7' | '9v9' | '11v11';
}

export interface AIQuestionResponse {
  questionContext: QuestionContext;
  visualSetup: {
    playerPosition: PercentCoordinate;
    teammates: Array<{
      name: string;
      position: PercentCoordinate;
      isFree: boolean;
    }>;
    opponents: Array<{
      position: PercentCoordinate;
      isBlocking: boolean;
    }>;
    goalkeeperPosition?: PercentCoordinate;
  };
  scenarioDescription: string;
  expectedDifficulty: number; // 1-10
  aiConfidence: number; // 0-1
}

interface GPTMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// ============================================================================
// FOOTBALL KNOWLEDGE BASE
// ============================================================================

const KNOWLEDGE_SOURCES = {
  'FIFA Grassroots Programme': {
    focus: 'Fun, basic skills, simple concepts',
    ageRange: '7-9',
    principles: ['Enkelt passningsspel', 'Grundläggande skott', 'Positionering nära bollen'],
    avoidTerms: ['Taktik', 'Formationer', 'Komplexa rörelser']
  },
  'SVFF Spelarutveckling': {
    focus: 'Nordic approach, player development, learning through play',
    ageRange: '7-12',
    principles: ['Lek och glädje', 'Utveckling före resultat', 'Alla ska spela', 'Gradvis progression'],
    avoidTerms: ['Extrem press', 'Vinn till varje pris']
  },
  'Barcelona La Masia': {
    focus: 'Possession, positional play, triangles, pass-and-move',
    ageRange: '10-16',
    principles: ['Behåll bollen', 'Trianglar', 'Rondos', 'Utnyttja ytor', 'Spela enkelt'],
    keywords: ['Positionsspel', 'Tiki-taka', 'Tremansspel']
  },
  'Ajax TIPS Method': {
    focus: 'Technique, Insight, Personality, Speed (TIPS)',
    ageRange: '10-16',
    principles: ['Timing', 'Insight (spelförståelse)', 'Positioning', 'Space creation'],
    keywords: ['Smart rörelse', 'Timing', 'Ytor']
  },
  'UEFA Pro License': {
    focus: 'Advanced tactics, transitions, game management',
    ageRange: '13+',
    principles: ['Övergångsspel', 'Zonförsvar', 'Pressing', 'Kontraanfall', 'Etablerad anfallsspel'],
    keywords: ['Taktisk disciplin', 'Formationsspel', 'Spelöppningar']
  },
  'Man City Academy': {
    focus: 'Guardiola philosophy, numerical superiority, exploiting space',
    ageRange: '12-16',
    principles: ['Numerärt överläge', 'Positionell överlägsenhet', 'Omställning', 'Hög press'],
    keywords: ['Överspel', 'Tredjemansrörelse', 'Halvrummen']
  }
};

// ============================================================================
// AI QUESTION GENERATOR
// ============================================================================

export class AIQuestionGenerator {
  
  /**
   * Main method: Generate a new question using GPT-4
   */
  async generateQuestion(request: AIQuestionRequest): Promise<AIQuestionResponse> {
    try {
      // 1. Build context-rich prompt
      const prompt = this.buildPrompt(request);
      
      // 2. Call GPT-4 API
      const gptResponse = await this.callGPT4(prompt);
      
      // 3. Parse and validate response
      const parsedResponse = this.parseGPTResponse(gptResponse);
      
      // 4. Enrich with additional context
      const enrichedResponse = this.enrichResponse(parsedResponse, request);
      
      // 5. Validate question context
      this.validateQuestionContext(enrichedResponse.questionContext);
      
      return enrichedResponse;
      
    } catch (error) {
      console.error('❌ AI Question Generator Error:', error);
      throw new Error(`Failed to generate question: ${error}`);
    }
  }
  
  // ==========================================================================
  // PROMPT BUILDING
  // ==========================================================================
  
  /**
   * Build comprehensive prompt for GPT-4
   */
  private buildPrompt(request: AIQuestionRequest): string {
    const source = request.preferredSource || this.selectSource(request);
    const knowledgeBase = KNOWLEDGE_SOURCES[source] || KNOWLEDGE_SOURCES['SVFF Spelarutveckling'];
    
    const systemPrompt = `Du är en expert fotbollstränare och pedagogisk specialist som skapar träningsscenarier för unga fotbollsspelare.

## Din uppgift:
Skapa ett realistiskt fotbollsscenario med en tydlig fråga som spelaren ska lösa genom att rita på planen.

## Kunskapskälla: ${source}
Focus: ${knowledgeBase.focus}
Åldersgrupp: ${knowledgeBase.ageRange}
Principer: ${knowledgeBase.principles.join(', ')}

## Spelarinformation:
- Ålder: ${this.getAgeFromLevel(request.difficulty)} år
- Nivå: ${request.playerLevel}/20
- Svaghet: ${request.weakness || 'Ingen specifik'}
- Fokusområde: ${request.focusArea || 'Allmän utveckling'}

## Krav:
1. Frågan måste vara KONKRET och ÅLDERSANPASSAD
2. Använd SPELARNAMN (Marcus, Sarah, Alex, etc.) för personalisering
3. Ange EXAKTA POSITIONER på planen (0-100% koordinater)
4. Definiera vad som är RÄTT och FEL svar
5. Inkludera pedagogiska tips och coachinginsikter
6. Svårighetsgrad ska matcha spelarens nivå

## Undvik:
${knowledgeBase.avoidTerms ? `- ${knowledgeBase.avoidTerms.join('\n- ')}` : '- För komplexa begrepp'}

## Output Format (JSON):
{
  "question_text": "Din lagkamrat Marcus är fri framför mål...",
  "expected_action": "passning" | "skott" | "rörelse" | "positionering",
  "learning_goal": "Vad spelaren ska lära sig",
  "tactical_principle": "T.ex. 'numerärt överläge'",
  "scenario_type": "passningsspel" | "avslutssituation" | etc,
  
  "positions": {
    "player": {"x": 40, "y": 50},
    "target": {"x": 70, "y": 30, "name": "Marcus"},
    "teammates": [{"x": 50, "y": 40, "name": "Sarah", "isFree": false}],
    "opponents": [{"x": 60, "y": 35, "isBlocking": true}],
    "goalkeeper": {"x": 50, "y": 5}
  },
  
  "validation": {
    "target_zone": [{"x": 70, "y": 30}],
    "blocked_zones": [{"x": 60, "y": 35}],
    "min_distance": 20,
    "max_distance": 80
  },
  
  "feedback": {
    "success_message": "Brilliant! Du såg att Marcus...",
    "failure_wrong_target": "Du ska passa till Marcus...",
    "failure_blocked_path": "Försvararen täcker vägen...",
    "hint": "Titta på Marcus position..."
  },
  
  "difficulty_estimate": 4,
  "confidence": 0.9
}`;

    const userPrompt = this.buildUserPrompt(request);
    
    return systemPrompt + '\n\n' + userPrompt;
  }
  
  /**
   * Build user-specific prompt
   */
  private buildUserPrompt(request: AIQuestionRequest): string {
    let prompt = `Generera nu ett ${request.focusArea || 'allmänt'} scenario för:`;
    
    // Add tactical IQ context
    if (request.tacticalIQ) {
      prompt += `\n\nSpelarens Tactical IQ:`;
      if (request.tacticalIQ.passing) prompt += `\n- Passning: ${request.tacticalIQ.passing}/100`;
      if (request.tacticalIQ.attacking) prompt += `\n- Anfall: ${request.tacticalIQ.attacking}/100`;
      if (request.tacticalIQ.defending) prompt += `\n- Försvar: ${request.tacticalIQ.defending}/100`;
    }
    
    // Add weakness focus
    if (request.weakness) {
      prompt += `\n\nFokusera på att träna: ${request.weakness}`;
    }
    
    // Add recent scenarios to avoid repetition
    if (request.recentScenarios && request.recentScenarios.length > 0) {
      prompt += `\n\nUndvik att upprepa dessa senaste scenarier: ${request.recentScenarios.join(', ')}`;
    }
    
    prompt += `\n\nSkapa ett NYTT, UNIKT scenario som matchar spelarens nivå och utvecklingsområde.`;
    
    return prompt;
  }
  
  /**
   * Select appropriate knowledge source based on request
   */
  private selectSource(request: AIQuestionRequest): KnowledgeSource {
    const age = this.getAgeFromLevel(request.difficulty);
    
    if (age <= 9) return 'FIFA Grassroots Programme';
    if (age <= 12) {
      if (request.focusArea === 'passing') return 'Barcelona La Masia';
      return 'SVFF Spelarutveckling';
    }
    if (age <= 15) {
      if (request.focusArea === 'positioning') return 'Man City Academy';
      return 'Ajax TIPS Method';
    }
    return 'UEFA Pro License';
  }
  
  /**
   * Get age from difficulty level
   */
  private getAgeFromLevel(level: DifficultyLevel): number {
    const ageMap: Record<DifficultyLevel, number> = {
      'U7': 7,
      'U9': 9,
      'U11': 11,
      'U13': 13,
      'U15': 15,
      'U17': 17,
      'Senior': 20
    };
    return ageMap[level] || 11;
  }
  
  // ==========================================================================
  // GPT-4 API CALL
  // ==========================================================================
  
  /**
   * Call GPT-4 API
   */
  private async callGPT4(prompt: string): Promise<string> {
    const messages: GPTMessage[] = [
      {
        role: 'user',
        content: prompt
      }
    ];
    
    const response = await fetch(AI_CONFIG.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AI_CONFIG.apiKey}`
      },
      body: JSON.stringify({
        model: AI_CONFIG.model,
        messages: messages,
        max_tokens: AI_CONFIG.maxTokens,
        temperature: AI_CONFIG.temperature,
        response_format: { type: 'json_object' } // Force JSON response
      }),
      signal: AbortSignal.timeout(AI_CONFIG.timeout)
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`GPT-4 API error: ${response.status} - ${error}`);
    }
    
    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in GPT-4 response');
    }
    
    return content;
  }
  
  // ==========================================================================
  // RESPONSE PARSING & VALIDATION
  // ==========================================================================
  
  /**
   * Parse GPT-4 response
   */
  private parseGPTResponse(gptResponse: string): any {
    try {
      const parsed = JSON.parse(gptResponse);
      
      // Validate required fields
      if (!parsed.question_text) throw new Error('Missing question_text');
      if (!parsed.expected_action) throw new Error('Missing expected_action');
      if (!parsed.positions) throw new Error('Missing positions');
      
      return parsed;
      
    } catch (error) {
      console.error('Failed to parse GPT response:', gptResponse);
      throw new Error(`Invalid GPT response format: ${error}`);
    }
  }
  
  /**
   * Enrich response with additional context
   */
  private enrichResponse(parsed: any, request: AIQuestionRequest): AIQuestionResponse {
    const source = request.preferredSource || this.selectSource(request);
    
    // Build QuestionContext
    const questionContext: QuestionContext = {
      question_text: parsed.question_text,
      expected_action: parsed.expected_action as ExpectedAction,
      learning_goal: parsed.learning_goal,
      tactical_principle: parsed.tactical_principle,
      source: source,
      scenario_type: parsed.scenario_type as ContextScenarioType,
      player_role: this.inferPlayerRole(parsed),
      difficulty_level: request.difficulty,
      
      // Target zones
      target_zone: parsed.validation.target_zone,
      target_name: parsed.positions.target?.name,
      blocked_by: parsed.validation.blocked_zones,
      
      // Player names
      player_names: {
        target: parsed.positions.target?.name,
        blockers: parsed.positions.opponents?.map(() => 'försvararen'),
        teammates: parsed.positions.teammates?.map((t: any) => t.name)
      },
      
      // Validation parameters
      allow_multiple_solutions: false,
      require_exact_path: parsed.expected_action === 'passning',
      min_distance: parsed.validation.min_distance,
      max_distance: parsed.validation.max_distance,
      
      // Feedback
      success_message: parsed.feedback.success_message,
      failure_hints: {
        wrong_target: parsed.feedback.failure_wrong_target,
        blocked_path: parsed.feedback.failure_blocked_path,
        wrong_action: `Du ska ${this.getActionName(parsed.expected_action)}`
      }
    };
    
    // Build visual setup
    const visualSetup = {
      playerPosition: parsed.positions.player,
      teammates: parsed.positions.teammates || [],
      opponents: parsed.positions.opponents || [],
      goalkeeperPosition: parsed.positions.goalkeeper
    };
    
    return {
      questionContext,
      visualSetup,
      scenarioDescription: parsed.question_text,
      expectedDifficulty: parsed.difficulty_estimate || 5,
      aiConfidence: parsed.confidence || 0.8
    };
  }
  
  /**
   * Validate question context
   */
  private validateQuestionContext(context: QuestionContext): void {
    // Check positions are within bounds
    if (context.target_zone) {
      context.target_zone.forEach((coord: any) => {
        if (coord.x < 0 || coord.x > 100 || coord.y < 0 || coord.y > 100) {
          throw new Error(`Invalid target zone coordinates: ${JSON.stringify(coord)}`);
        }
      });
    }
    
    // Check required fields
    if (!context.question_text || context.question_text.length < 10) {
      throw new Error('Question text too short');
    }
    
    if (!context.learning_goal) {
      throw new Error('Missing learning goal');
    }
  }
  
  // ==========================================================================
  // HELPER METHODS
  // ==========================================================================
  
  /**
   * Infer player role from scenario
   */
  private inferPlayerRole(parsed: any): PlayerRole {
    const text = parsed.question_text.toLowerCase();
    
    if (text.includes('back') || text.includes('försvar')) return 'back';
    if (text.includes('mitt')) return 'mittfältare';
    if (text.includes('anfall')) return 'anfallare';
    if (text.includes('ytter')) return 'ytteranfallare';
    
    return 'spelare';
  }
  
  /**
   * Get action name in Swedish
   */
  private getActionName(action: string): string {
    const actionMap: Record<string, string> = {
      'passning': 'passa',
      'skott': 'skjuta',
      'rörelse': 'röra dig',
      'positionering': 'positionera dig',
      'dribling': 'dribla'
    };
    return actionMap[action] || 'göra rätt';
  }
}

// ============================================================================
// EXPORT SINGLETON
// ============================================================================

export const aiQuestionGenerator = new AIQuestionGenerator();

// ============================================================================
// USAGE EXAMPLE
// ============================================================================

/*

// Generate AI question
const request: AIQuestionRequest = {
  playerLevel: 5,
  playerAge: 11,
  difficulty: 'U11',
  focusArea: 'passing',
  weakness: 'numerical_superiority',
  tacticalIQ: {
    passing: 65,
    attacking: 72,
    defending: 58
  },
  preferredSource: 'Barcelona La Masia'
};

const aiResponse = await aiQuestionGenerator.generateQuestion(request);

console.log('Question:', aiResponse.questionContext.question_text);
console.log('Learning Goal:', aiResponse.questionContext.learning_goal);
console.log('Difficulty:', aiResponse.expectedDifficulty);

// Use with ValidationAI
const drawing = { type: 'arrow', from: {...}, to: {...}, path: [...] };
const result = validationAI.validate(drawing, aiResponse.questionContext);

*/

