/**
 * 🔄 AI Feedback Loop
 * 
 * Collects feedback on AI-generated questions to improve future generations.
 * Implements a learning system that tracks:
 * - Player success rates
 * - Question quality ratings
 * - Validation issues
 * - Player engagement metrics
 */

import { QuestionContext, ValidationResult } from '../types/questionContext';
import { AIQuestionResponse } from './aiQuestionGenerator';

// ============================================================================
// TYPES
// ============================================================================

export interface QuestionFeedback {
  questionId: string;
  questionText: string;
  timestamp: Date;
  
  // Player performance
  playerLevel: number;
  playerAge: number;
  playerAttempted: boolean;
  playerSuccess: boolean;
  playerScore: number; // 0-100
  attemptsNeeded: number;
  
  // Validation feedback
  validationIssues: string[]; // e.g., ["wrong_target", "blocked_path"]
  validationScore: number; // How well did ValidationAI work?
  
  // Question quality
  wasQuestionClear: boolean;
  wasDifficultyAppropriate: boolean;
  wasEngaging: boolean;
  
  // Technical issues
  hadTechnicalIssues: boolean;
  technicalIssueDescription?: string;
  
  // AI metadata
  aiConfidence: number; // From original generation
  expectedDifficulty: number;
  actualDifficulty: number; // Calculated from player performance
  
  // Learning insights
  playerLearningAchieved: boolean;
  timeSpent: number; // seconds
}

export interface FeedbackSummary {
  totalQuestions: number;
  averageSuccessRate: number;
  averageScore: number;
  mostCommonIssues: string[];
  averageDifficultyAccuracy: number; // How well AI predicts difficulty
  recommendedAdjustments: string[];
}

// ============================================================================
// AI FEEDBACK LOOP SERVICE
// ============================================================================

export class AIFeedbackLoop {
  private feedbackStorage: QuestionFeedback[] = [];
  private maxStorageSize = 1000; // Keep last 1000 feedbacks
  
  /**
   * Record feedback for an AI-generated question
   */
  recordFeedback(feedback: QuestionFeedback): void {
    // Add to storage
    this.feedbackStorage.push(feedback);
    
    // Trim if too large
    if (this.feedbackStorage.length > this.maxStorageSize) {
      this.feedbackStorage.shift(); // Remove oldest
    }
    
    console.log('📊 Feedback recorded:', {
      questionId: feedback.questionId,
      success: feedback.playerSuccess,
      score: feedback.playerScore,
      attempts: feedback.attemptsNeeded
    });
    
    // Auto-analyze if we have enough data
    if (this.feedbackStorage.length % 10 === 0) {
      this.analyzeFeedback();
    }
  }
  
  /**
   * Record feedback from validation result
   */
  recordFromValidation(
    questionId: string,
    questionContext: QuestionContext,
    validationResult: ValidationResult,
    playerContext: {
      level: number;
      age: number;
      attemptNumber: number;
      timeSpent: number;
    }
  ): void {
    const feedback: QuestionFeedback = {
      questionId,
      questionText: questionContext.question_text,
      timestamp: new Date(),
      
      // Player
      playerLevel: playerContext.level,
      playerAge: playerContext.age,
      playerAttempted: true,
      playerSuccess: validationResult.valid,
      playerScore: validationResult.score,
      attemptsNeeded: playerContext.attemptNumber,
      
      // Validation
      validationIssues: validationResult.issue ? [validationResult.issue] : [],
      validationScore: validationResult.score,
      
      // Quality (inferred from performance)
      wasQuestionClear: playerContext.attemptNumber <= 2,
      wasDifficultyAppropriate: this.isDifficultyAppropriate(validationResult.score, playerContext.attemptNumber),
      wasEngaging: playerContext.timeSpent >= 30, // At least 30 seconds
      
      // Technical
      hadTechnicalIssues: false,
      
      // AI metadata (would come from original generation)
      aiConfidence: 0.8, // Default
      expectedDifficulty: 5,
      actualDifficulty: this.calculateActualDifficulty(validationResult.score, playerContext.attemptNumber),
      
      // Learning
      playerLearningAchieved: validationResult.valid,
      timeSpent: playerContext.timeSpent
    };
    
    this.recordFeedback(feedback);
  }
  
  /**
   * Analyze all feedback and generate insights
   */
  analyzeFeedback(): FeedbackSummary {
    if (this.feedbackStorage.length === 0) {
      return {
        totalQuestions: 0,
        averageSuccessRate: 0,
        averageScore: 0,
        mostCommonIssues: [],
        averageDifficultyAccuracy: 0,
        recommendedAdjustments: []
      };
    }
    
    const total = this.feedbackStorage.length;
    
    // Calculate metrics
    const successRate = this.feedbackStorage.filter(f => f.playerSuccess).length / total;
    const avgScore = this.feedbackStorage.reduce((sum, f) => sum + f.playerScore, 0) / total;
    
    // Find most common issues
    const issueCount: Record<string, number> = {};
    this.feedbackStorage.forEach(f => {
      f.validationIssues.forEach(issue => {
        issueCount[issue] = (issueCount[issue] || 0) + 1;
      });
    });
    
    const mostCommonIssues = Object.entries(issueCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([issue]) => issue);
    
    // Difficulty accuracy
    const difficultyAccuracy = this.feedbackStorage.reduce((sum, f) => {
      const diff = Math.abs(f.expectedDifficulty - f.actualDifficulty);
      return sum + (1 - diff / 10); // Normalize to 0-1
    }, 0) / total;
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(successRate, avgScore, mostCommonIssues);
    
    const summary: FeedbackSummary = {
      totalQuestions: total,
      averageSuccessRate: successRate,
      averageScore: avgScore,
      mostCommonIssues,
      averageDifficultyAccuracy: difficultyAccuracy,
      recommendedAdjustments: recommendations
    };
    
    console.log('📊 Feedback Summary:', summary);
    
    return summary;
  }
  
  /**
   * Get feedback for specific time period
   */
  getFeedbackForPeriod(hours: number): QuestionFeedback[] {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.feedbackStorage.filter(f => f.timestamp >= cutoff);
  }
  
  /**
   * Get feedback for specific player level
   */
  getFeedbackForLevel(level: number, tolerance: number = 2): QuestionFeedback[] {
    return this.feedbackStorage.filter(f => 
      Math.abs(f.playerLevel - level) <= tolerance
    );
  }
  
  /**
   * Export feedback data (for analysis or training)
   */
  exportFeedbackData(): string {
    return JSON.stringify(this.feedbackStorage, null, 2);
  }
  
  /**
   * Import feedback data
   */
  importFeedbackData(jsonData: string): void {
    try {
      const data = JSON.parse(jsonData);
      if (Array.isArray(data)) {
        this.feedbackStorage = data.map(item => ({
          ...item,
          timestamp: new Date(item.timestamp)
        }));
        console.log(`✅ Imported ${this.feedbackStorage.length} feedback items`);
      }
    } catch (error) {
      console.error('❌ Failed to import feedback data:', error);
    }
  }
  
  /**
   * Clear all feedback
   */
  clearFeedback(): void {
    this.feedbackStorage = [];
    console.log('🗑️ Feedback storage cleared');
  }
  
  // ==========================================================================
  // HELPER METHODS
  // ==========================================================================
  
  /**
   * Check if difficulty was appropriate
   */
  private isDifficultyAppropriate(score: number, attempts: number): boolean {
    // Good difficulty: Player succeeds in 1-3 attempts with reasonable score
    if (attempts === 1 && score >= 80) return true; // Too easy
    if (attempts > 5) return false; // Too hard
    if (score >= 60 && attempts <= 3) return true; // Just right
    return false;
  }
  
  /**
   * Calculate actual difficulty from performance
   */
  private calculateActualDifficulty(score: number, attempts: number): number {
    // Score-based difficulty (inverted - low score = high difficulty)
    const scoreDifficulty = (100 - score) / 10; // 0-10 scale
    
    // Attempt-based difficulty
    const attemptDifficulty = Math.min(attempts, 10);
    
    // Combine (weighted average)
    return (scoreDifficulty * 0.6 + attemptDifficulty * 0.4);
  }
  
  /**
   * Generate recommendations based on feedback
   */
  private generateRecommendations(
    successRate: number,
    avgScore: number,
    commonIssues: string[]
  ): string[] {
    const recommendations: string[] = [];
    
    // Success rate recommendations
    if (successRate < 0.3) {
      recommendations.push('Frågor är för svåra - sänk svårighetsgraden eller ge fler hints');
    } else if (successRate > 0.8) {
      recommendations.push('Frågor är för lätta - öka svårighetsgraden eller komplexiteten');
    }
    
    // Score recommendations
    if (avgScore < 50) {
      recommendations.push('Låg genomsnittlig score - förbättra feedback och vägledning');
    }
    
    // Issue-specific recommendations
    if (commonIssues.includes('fel_destination')) {
      recommendations.push('Många väljer fel mål - förtydliga målspelare med namn och visuella markeringar');
    }
    
    if (commonIssues.includes('blockerad_väg')) {
      recommendations.push('Många ritar genom blockerade zoner - förtydliga hinderpositioner');
    }
    
    if (commonIssues.includes('fel_handling')) {
      recommendations.push('Förvirring om handling - förtydliga om spelaren ska passa, skjuta eller röra sig');
    }
    
    return recommendations;
  }
}

// ============================================================================
// EXPORT SINGLETON
// ============================================================================

export const aiFeedbackLoop = new AIFeedbackLoop();

// ============================================================================
// USAGE EXAMPLE
// ============================================================================

/*

// After player attempts a question:
aiFeedbackLoop.recordFromValidation(
  'ai_question_123',
  questionContext,
  validationResult,
  {
    level: 5,
    age: 11,
    attemptNumber: 2,
    timeSpent: 45
  }
);

// Analyze feedback periodically:
const summary = aiFeedbackLoop.analyzeFeedback();
console.log('Success Rate:', summary.averageSuccessRate);
console.log('Recommendations:', summary.recommendedAdjustments);

// Get recent feedback:
const last24h = aiFeedbackLoop.getFeedbackForPeriod(24);

// Export for training:
const data = aiFeedbackLoop.exportFeedbackData();
// Send to AI training pipeline...

*/

