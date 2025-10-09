/**
 * Drawing Helpers - Konvertera mellan olika format för Smart Drawing Engine
 */

import { DrawingPath, PlayerProgressionContext } from '../types/smartDrawing';
import { getZoneFromCoordinates } from './pitchZones';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { calculateLevel, getXPToNextLevel, progressionLevels } from '../data/progression';

/**
 * Konverterar SVG path string till DrawingPath objekt
 */
export function convertPathToDrawingPath(
  svgPath: string,
  pitchWidth: number,
  pitchHeight: number
): DrawingPath {
  // Extract points from SVG path
  const points = extractPathPoints(svgPath);
  
  if (points.length === 0) {
    throw new Error('No points found in path');
  }
  
  const startPoint = points[0];
  const endPoint = points[points.length - 1];
  
  // Konvertera till procent-koordinater
  const startPercent = {
    x: (startPoint.x / pitchWidth) * 100,
    y: (startPoint.y / pitchHeight) * 100
  };
  
  const endPercent = {
    x: (endPoint.x / pitchWidth) * 100,
    y: (endPoint.y / pitchHeight) * 100
  };
  
  // Hitta zoner
  const startZone = getZoneFromCoordinates(startPercent.x, startPercent.y);
  const endZone = getZoneFromCoordinates(endPercent.x, endPercent.y);
  
  // Beräkna riktning (grader)
  const direction = calculateAngle(startPoint, endPoint);
  
  // Beräkna avstånd (procent av plan)
  const distance = calculateDistance(startPercent, endPercent);
  
  return {
    points: points.map(p => ({
      x: (p.x / pitchWidth) * 100,
      y: (p.y / pitchHeight) * 100
    })),
    startZone,
    endZone,
    direction,
    distance
  };
}

/**
 * Extraherar punkter från SVG path string
 */
function extractPathPoints(pathString: string): Array<{x: number, y: number}> {
  const points: Array<{x: number, y: number}> = [];
  const matches = pathString.matchAll(/[ML]\s*(-?\d+\.?\d*)\s+(-?\d+\.?\d*)/g);
  
  for (const match of matches) {
    points.push({
      x: parseFloat(match[1]),
      y: parseFloat(match[2])
    });
  }
  
  return points;
}

/**
 * Beräknar vinkel mellan två punkter (i grader)
 */
function calculateAngle(
  start: {x: number, y: number},
  end: {x: number, y: number}
): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const radians = Math.atan2(dy, dx);
  const degrees = radians * (180 / Math.PI);
  return degrees;
}

/**
 * Beräknar avstånd mellan två punkter (pythagoras)
 */
function calculateDistance(
  start: {x: number, y: number},
  end: {x: number, y: number}
): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Hämtar spelarens progression context från AsyncStorage
 */
export async function getPlayerContext(): Promise<PlayerProgressionContext> {
  try {
    // Hämta grundläggande progression
    const totalXPStr = await AsyncStorage.getItem('total_xp');
    const totalXP = totalXPStr ? parseInt(totalXPStr, 10) : 0;
    const currentLevel = calculateLevel(totalXP);
    const xpToNextLevel = getXPToNextLevel(totalXP);
    const levelData = progressionLevels.find(l => l.level === currentLevel);
    
    // Hämta Tactical IQ
    const positioning = parseInt(await AsyncStorage.getItem('tactical_iq_positioning') || '50', 10);
    const passing = parseInt(await AsyncStorage.getItem('tactical_iq_passing') || '50', 10);
    const defending = parseInt(await AsyncStorage.getItem('tactical_iq_defending') || '50', 10);
    const attacking = parseInt(await AsyncStorage.getItem('tactical_iq_attacking') || '50', 10);
    const overall = Math.round((positioning + passing + defending + attacking) / 4);
    
    // Hämta streak
    const currentStreak = parseInt(await AsyncStorage.getItem('current_streak') || '0', 10);
    const longestStreak = parseInt(await AsyncStorage.getItem('longest_streak') || '0', 10);
    const lastActivityStr = await AsyncStorage.getItem('last_activity');
    const lastActivity = lastActivityStr ? new Date(lastActivityStr) : new Date();
    const streakMultiplier = calculateStreakMultiplier(currentStreak);
    
    // Hämta collections
    const scenariosMasteredStr = await AsyncStorage.getItem('scenarios_mastered');
    const scenariosMastered = scenariosMasteredStr ? JSON.parse(scenariosMasteredStr) : [];
    
    const badgesEarnedStr = await AsyncStorage.getItem('badges_earned');
    const badgesEarned = badgesEarnedStr ? JSON.parse(badgesEarnedStr) : [];
    
    const quotesCollectedStr = await AsyncStorage.getItem('quotes_collected');
    const quotesCollected = quotesCollectedStr ? JSON.parse(quotesCollectedStr) : [];
    
    const weaknessesStr = await AsyncStorage.getItem('weaknesses');
    const weaknesses = weaknessesStr ? JSON.parse(weaknessesStr) : [];
    
    const strengthsStr = await AsyncStorage.getItem('strengths');
    const strengths = strengthsStr ? JSON.parse(strengthsStr) : [];
    
    // Hämta scenario history
    const totalCompleted = parseInt(await AsyncStorage.getItem('total_scenarios_completed') || '0', 10);
    const averageScore = parseInt(await AsyncStorage.getItem('average_score') || '0', 10);
    const recentPerformanceStr = await AsyncStorage.getItem('recent_performance');
    const recentPerformance = recentPerformanceStr ? JSON.parse(recentPerformanceStr) : [];
    
    const strugglingWithStr = await AsyncStorage.getItem('struggling_with');
    const strugglingWith = strugglingWithStr ? JSON.parse(strugglingWithStr) : [];
    
    const masteringAtStr = await AsyncStorage.getItem('mastering_at');
    const masteringAt = masteringAtStr ? JSON.parse(masteringAtStr) : [];
    
    return {
      player: {
        totalXP,
        currentLevel,
        xpToNextLevel,
        levelTitle: levelData?.title || 'Rookie Player'
      },
      tacticalIQ: {
        positioning,
        passing,
        defending,
        attacking,
        overall
      },
      engagement: {
        currentStreak,
        longestStreak,
        streakMultiplier,
        lastActivity
      },
      collections: {
        badgesEarned,
        scenariosMastered,
        quotesCollected,
        weaknesses,
        strengths
      },
      scenarioHistory: {
        totalCompleted,
        averageScore,
        recentPerformance,
        strugglingWith,
        masteringAt
      }
    };
  } catch (error) {
    console.error('Error loading player context:', error);
    
    // Return safe defaults if error
    return {
      player: {
        totalXP: 0,
        currentLevel: 1,
        xpToNextLevel: 100,
        levelTitle: 'Rookie Player'
      },
      tacticalIQ: {
        positioning: 50,
        passing: 50,
        defending: 50,
        attacking: 50,
        overall: 50
      },
      engagement: {
        currentStreak: 0,
        longestStreak: 0,
        streakMultiplier: 1.0,
        lastActivity: new Date()
      },
      collections: {
        badgesEarned: [],
        scenariosMastered: [],
        quotesCollected: [],
        weaknesses: [],
        strengths: []
      },
      scenarioHistory: {
        totalCompleted: 0,
        averageScore: 0,
        recentPerformance: [],
        strugglingWith: [],
        masteringAt: []
      }
    };
  }
}

/**
 * Beräknar streak multiplier baserat på streak days
 */
function calculateStreakMultiplier(streakDays: number): number {
  if (streakDays >= 30) return 2.0;
  if (streakDays >= 14) return 1.5;
  if (streakDays >= 7) return 1.25;
  if (streakDays >= 3) return 1.1;
  return 1.0;
}

/**
 * Uppdaterar spelarens progression baserat på resultat
 */
export async function updatePlayerProgress(
  xpEarned: number,
  tacticalIQUpdates: { [key: string]: number },
  scenarioId: string,
  score: number,
  tacticalPrinciple: string
): Promise<void> {
  try {
    // Uppdatera XP
    const currentXPStr = await AsyncStorage.getItem('total_xp');
    const currentXP = currentXPStr ? parseInt(currentXPStr, 10) : 0;
    const newXP = currentXP + xpEarned;
    await AsyncStorage.setItem('total_xp', newXP.toString());
    
    console.log(`💎 XP Updated: ${currentXP} → ${newXP} (+${xpEarned})`);
    
    // Uppdatera Tactical IQ
    for (const [skill, change] of Object.entries(tacticalIQUpdates)) {
      const key = `tactical_iq_${skill}`;
      const currentStr = await AsyncStorage.getItem(key);
      const current = currentStr ? parseInt(currentStr, 10) : 50;
      const newValue = Math.max(0, Math.min(100, current + change)); // Clamp 0-100
      await AsyncStorage.setItem(key, newValue.toString());
      
      console.log(`🧠 Tactical IQ (${skill}): ${current} → ${newValue} (${change >= 0 ? '+' : ''}${change})`);
    }
    
    // Uppdatera scenarios mastered (om score >= 80)
    if (score >= 80) {
      const masteredStr = await AsyncStorage.getItem('scenarios_mastered');
      const mastered = masteredStr ? JSON.parse(masteredStr) : [];
      
      if (!mastered.includes(scenarioId)) {
        mastered.push(scenarioId);
        await AsyncStorage.setItem('scenarios_mastered', JSON.stringify(mastered));
        console.log(`✅ Scenario Mastered: ${scenarioId}`);
      }
    }
    
    // Uppdatera scenario history
    const totalCompletedStr = await AsyncStorage.getItem('total_scenarios_completed');
    const totalCompleted = totalCompletedStr ? parseInt(totalCompletedStr, 10) : 0;
    await AsyncStorage.setItem('total_scenarios_completed', (totalCompleted + 1).toString());
    
    // Uppdatera average score
    const avgScoreStr = await AsyncStorage.getItem('average_score');
    const avgScore = avgScoreStr ? parseInt(avgScoreStr, 10) : 0;
    const newAvgScore = Math.round((avgScore * totalCompleted + score) / (totalCompleted + 1));
    await AsyncStorage.setItem('average_score', newAvgScore.toString());
    
    // Uppdatera recent performance
    const recentPerformanceStr = await AsyncStorage.getItem('recent_performance');
    const recentPerformance = recentPerformanceStr ? JSON.parse(recentPerformanceStr) : [];
    recentPerformance.unshift({
      scenarioId,
      score,
      timestamp: new Date().toISOString(),
      tacticalPrinciple
    });
    // Keep only last 10
    const updatedRecent = recentPerformance.slice(0, 10);
    await AsyncStorage.setItem('recent_performance', JSON.stringify(updatedRecent));
    
    // Uppdatera struggling_with / mastering_at
    if (score < 60) {
      // Add to struggling
      const strugglingStr = await AsyncStorage.getItem('struggling_with');
      const struggling = strugglingStr ? JSON.parse(strugglingStr) : [];
      if (!struggling.includes(tacticalPrinciple)) {
        struggling.push(tacticalPrinciple);
        await AsyncStorage.setItem('struggling_with', JSON.stringify(struggling));
      }
    } else if (score >= 90) {
      // Add to mastering
      const masteringStr = await AsyncStorage.getItem('mastering_at');
      const mastering = masteringStr ? JSON.parse(masteringStr) : [];
      if (!mastering.includes(tacticalPrinciple)) {
        mastering.push(tacticalPrinciple);
        await AsyncStorage.setItem('mastering_at', JSON.stringify(mastering));
      }
      
      // Remove from struggling if present
      const strugglingStr = await AsyncStorage.getItem('struggling_with');
      const struggling = strugglingStr ? JSON.parse(strugglingStr) : [];
      const filtered = struggling.filter((p: string) => p !== tacticalPrinciple);
      await AsyncStorage.setItem('struggling_with', JSON.stringify(filtered));
    }
    
    // Uppdatera last activity
    await AsyncStorage.setItem('last_activity', new Date().toISOString());
    
    console.log('✅ Player progress updated successfully');
  } catch (error) {
    console.error('Error updating player progress:', error);
  }
}




