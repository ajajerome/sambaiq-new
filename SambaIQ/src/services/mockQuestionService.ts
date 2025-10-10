/**
 * 🧪 Mock Question Service
 * 
 * Service för att testa ValidationAI med mock-data
 * innan GPT-4 integration.
 */

import { allMockQuestions, getRandomMockQuestion, getMockQuestion } from '../data/mockAIQuestions';
import { AIQuestionResponse } from './aiQuestionGenerator';
import { DifficultyLevel } from '../types/questionContext';

// ============================================================================
// MOCK QUESTION SERVICE
// ============================================================================

export class MockQuestionService {
  private usedQuestions: Set<string> = new Set();
  private questionIndex: Map<DifficultyLevel, number> = new Map();
  
  /**
   * Get next mock question for difficulty
   * Rotates through questions to avoid repetition
   */
  getNextQuestion(difficulty: DifficultyLevel): AIQuestionResponse {
    // Get current index for this difficulty
    const currentIndex = this.questionIndex.get(difficulty) || 0;
    
    // Get questions for difficulty
    const questions = allMockQuestions[difficulty as keyof typeof allMockQuestions];
    
    if (!questions || questions.length === 0) {
      console.warn(`No mock questions for ${difficulty}, falling back to U7`);
      return this.getNextQuestion('U7');
    }
    
    // Get question at index
    const question = questions[currentIndex];
    
    // Increment index (wrap around)
    this.questionIndex.set(difficulty, (currentIndex + 1) % questions.length);
    
    // Mark as used
    const questionId = `${difficulty}_${currentIndex}`;
    this.usedQuestions.add(questionId);
    
    console.log(`🧪 Mock Question [${difficulty}] ${currentIndex + 1}/${questions.length}:`, question.questionContext.question_text);
    
    return question;
  }
  
  /**
   * Get random mock question
   */
  getRandomQuestion(difficulty: DifficultyLevel): AIQuestionResponse {
    return getRandomMockQuestion(difficulty as any);
  }
  
  /**
   * Get specific mock question by index
   */
  getQuestionByIndex(difficulty: DifficultyLevel, index: number): AIQuestionResponse {
    const questions = allMockQuestions[difficulty as keyof typeof allMockQuestions];
    
    if (!questions || questions.length === 0) {
      console.warn(`No mock questions for ${difficulty}`);
      return getRandomMockQuestion('U7');
    }
    
    return questions[index % questions.length];
  }
  
  /**
   * Get all questions for difficulty
   */
  getAllQuestions(difficulty: DifficultyLevel): AIQuestionResponse[] {
    return allMockQuestions[difficulty as keyof typeof allMockQuestions] || [];
  }
  
  /**
   * Get statistics
   */
  getStats() {
    const stats: Record<string, number> = {};
    
    Object.keys(allMockQuestions).forEach(difficulty => {
      const questions = allMockQuestions[difficulty as keyof typeof allMockQuestions];
      stats[difficulty] = questions?.length || 0;
    });
    
    return {
      totalQuestions: Object.values(stats).reduce((sum, count) => sum + count, 0),
      byDifficulty: stats,
      usedQuestions: this.usedQuestions.size
    };
  }
  
  /**
   * Reset used questions
   */
  reset(): void {
    this.usedQuestions.clear();
    this.questionIndex.clear();
    console.log('🔄 Mock questions reset');
  }
  
  /**
   * Check if mock questions available for difficulty
   */
  hasQuestionsFor(difficulty: DifficultyLevel): boolean {
    const questions = allMockQuestions[difficulty as keyof typeof allMockQuestions];
    return questions && questions.length > 0;
  }
}

// ============================================================================
// EXPORT SINGLETON
// ============================================================================

export const mockQuestionService = new MockQuestionService();

// ============================================================================
// USAGE EXAMPLE
// ============================================================================

/*

// Get next question for U11
const question = mockQuestionService.getNextQuestion('U11');

// Use with DrawingGameScreen
setQuestionContext(question.questionContext);
setVisualSetup(question.visualSetup);

// Get random question
const randomQuestion = mockQuestionService.getRandomQuestion('U9');

// Get specific question
const question5 = mockQuestionService.getQuestionByIndex('U7', 4);

// Get stats
const stats = mockQuestionService.getStats();
console.log('Mock Questions:', stats);
// {
//   totalQuestions: 24,
//   byDifficulty: { U7: 10, U9: 10, U11: 2, U13: 1, U15: 1, U17: 1 },
//   usedQuestions: 5
// }

// Reset
mockQuestionService.reset();

*/

