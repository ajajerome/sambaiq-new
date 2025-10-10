/**
 * Multi-Step Creative Drawing Scenarios
 * 
 * These scenarios require multiple drawing layers to solve.
 * Based on:
 * - FIFA Grassroots
 * - SVFF (Svenska Fotbollsförbundet)
 * - La Masia (Barcelona)
 * - Ajax TIPS (Technique, Intelligence, Personality, Speed)
 * - DFB Systematic (German FA)
 */

import { SmartDrawingScenario, DrawingToolType } from '../types/smartDrawing';
import { getZoneFromCoordinates } from '../utils/pitchZones';

const coordToZone = (x: number, y: number) => getZoneFromCoordinates(x, y);

// ============================================================================
// SCENARIO 1: Triangelpass och Skott (La Masia - Positional Play)
// ============================================================================

export const multiStep_1: SmartDrawingScenario & { expectedSequence: DrawingToolType[] } = {
  id: 'multi_step_1',
  title: 'Triangelpass och Skott',
  description: 'Du har bollen på kanten. STEG 1: Spring inåt (🏃). STEG 2: Passa till Marcus (⚽). STEG 3: Spring vidare mot mål (🏃). STEG 4: Ta emot och skjut (🎯)!',
  
  ageGroup: '7-9',
  formation: '7v7',
  difficulty: 3,
  requiredLevel: 2,
  targetTacticalIQ: 'passing',
  
  tacticalSituation: {
    category: 'positional_play',
    tacticalPrinciple: 'triangles',
    coachingSource: {
      academy: 'barcelona',
      methodology: 'La Masia - Triangular passing and movement'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(20, 60),
      targetZone: coordToZone(60, 50),
      forbiddenZones: []
    },
    fieldArea: 'attacking_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(20, 60), role: 'winger' },
      teammates: [
        { zone: coordToZone(35, 50), role: 'midfielder', isFree: true } // Marcus
      ],
      opponents: [
        { zone: coordToZone(25, 55), role: 'defender', isBlocking: false }
      ]
    }
  },
  
  validationRules: {
    strictness: 'moderate',
    zoneValidation: {
      startZone: {
        required: coordToZone(20, 60),
        tolerance: 'same_third'
      },
      endZone: {
        required: coordToZone(60, 50),
        tolerance: 'same_third'
      }
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(20, 60), to: coordToZone(60, 50) },
        score: 100,
        reasoning: 'Perfekt triangel! Du passade, sprang och fick tillbaka bollen!'
      },
      alternatives: [],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 90, 
        feedback: 'Otroligt! 🌟 Du spelade precis som La Masia-spelarna!', 
        xp: 150 
      },
      great: { 
        min: 75, 
        feedback: 'Riktigt bra triangelspel! ⚽', 
        xp: 120 
      },
      good: { 
        min: 60, 
        feedback: 'Bra försök! Kom ihåg: passa, spring, ta emot!', 
        xp: 90 
      },
      tryAgain: { 
        max: 59, 
        feedback: 'Använd alla verktyg: 🏃 ⚽ 🏃 🎯', 
        xp: 40,
        hint: 'Rita 4 steg: Spring inåt, passa till Marcus, spring mot mål, skjut!'
      }
    },
    coachingQuotes: {
      success: [{
        text: 'Fotboll handlar om rörelse efter passningen. Du passade och sprang - perfekt!',
        author: 'Johan Cruyff',
        context: 'La Masia filosofi'
      }],
      partial: [],
      incorrect: [{
        text: 'Kom ihåg: Passa och spring! Stå aldrig still efter en passning.',
        author: 'Coach',
        hint: 'Använd 🏃 efter du passat med ⚽'
      }]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['passing', 'movement']
    }
  },
  
  xpRewards: {
    baseXP: 150,
    perfectBonus: 75,
    streakMultiplier: true,
    firstTimeBonus: 40,
    tacticalIQGain: {
      passing: 5,
      attacking: 4,
      positioning: 4
    }
  },
  
  difficultyAdaptation: {
    easyMode: {
      trigger: 'failed_2_times',
      changes: {
        showHints: true,
        highlightCorrectZone: true
      }
    },
    hardMode: {
      trigger: 'perfect_score_2_times',
      changes: {
        addOpponent: 1,
        requirePerfectExecution: true
      }
    }
  },
  
  personalization: {
    feedbackComplexity: 'beginner',
    focusArea: 'passing',
    avoidRepetition: true,
    buildOnStrengths: false,
    motivationalStyle: 'encouraging'
  },
  
  expectedSequence: ['running', 'passing', 'running', 'shooting']
};

// ============================================================================
// SCENARIO 2: Falsk 9 Rörelse (Ajax TIPS - Intelligence & Movement)
// ============================================================================

export const multiStep_2: SmartDrawingScenario & { expectedSequence: DrawingToolType[] } = {
  id: 'multi_step_2',
  title: 'Falsk 9 Rörelse',
  description: 'Du är anfallare men försvararen täcker dig. STEG 1: Kolla runt dig (👀). STEG 2: Dra djupt mot mittfält (🏃). STEG 3: Ta emot passningen (⭕). Din lagkamrat springer i djupled!',
  
  ageGroup: '10-12',
  formation: '9v9',
  difficulty: 5,
  requiredLevel: 4,
  targetTacticalIQ: 'positioning',
  
  tacticalSituation: {
    category: 'positional_play',
    tacticalPrinciple: 'space_creation',
    coachingSource: {
      academy: 'ajax',
      methodology: 'Ajax TIPS - False 9 movement to create space'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(50, 70),
      targetZone: coordToZone(50, 50),
      forbiddenZones: []
    },
    fieldArea: 'attacking_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(50, 70), role: 'striker' },
      teammates: [
        { zone: coordToZone(40, 60), role: 'midfielder', isFree: true },
        { zone: coordToZone(70, 60), role: 'winger', isFree: true }
      ],
      opponents: [
        { zone: coordToZone(50, 65), role: 'defender', isBlocking: true }
      ]
    }
  },
  
  validationRules: {
    strictness: 'moderate',
    zoneValidation: {
      startZone: {
        required: coordToZone(50, 70),
        tolerance: 'adjacent'
      },
      endZone: {
        required: coordToZone(50, 50),
        tolerance: 'same_third'
      }
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(50, 70), to: coordToZone(50, 50) },
        score: 100,
        reasoning: 'Genialt! Du drog djupt och skapade yta för lagkamraterna!'
      },
      alternatives: [],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 90, 
        feedback: 'Lysande Falsk 9! 🌟 Precis som Messi!', 
        xp: 175 
      },
      great: { 
        min: 75, 
        feedback: 'Fantastisk rörelse! Du skapade yta! ⚽', 
        xp: 140 
      },
      good: { 
        min: 60, 
        feedback: 'Bra! Kom ihåg att alltid kolla först (👀).', 
        xp: 105 
      },
      tryAgain: { 
        max: 59, 
        feedback: 'Tänk: Kolla, spring bakåt, ta position!', 
        xp: 45,
        hint: '👀 först, sedan 🏃 bakåt mot mittfältet, sedan ⭕ där du ska ta emot'
      }
    },
    coachingQuotes: {
      success: [{
        text: 'En riktig 9:a vet när man ska dra sig djupt för att skapa kaos i försvaret.',
        author: 'Johan Cruyff',
        context: 'Ajax Total Football'
      }],
      partial: [],
      incorrect: [{
        text: 'Scanning är nyckeln! Kolla alltid runt dig innan du rör dig.',
        author: 'Coach',
        hint: 'Börja med att titta runt dig (👀)'
      }]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: false
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['positioning', 'awareness']
    }
  },
  
  xpRewards: {
    baseXP: 175,
    perfectBonus: 85,
    streakMultiplier: true,
    firstTimeBonus: 50,
    tacticalIQGain: {
      positioning: 6,
      attacking: 4,
      overall: 3
    }
  },
  
  difficultyAdaptation: {
    easyMode: {
      trigger: 'failed_2_times',
      changes: {
        showHints: true
      }
    },
    hardMode: {
      trigger: 'perfect_score_2_times',
      changes: {
        addOpponent: 1,
        requirePerfectExecution: true
      }
    }
  },
  
  personalization: {
    feedbackComplexity: 'intermediate',
    focusArea: 'positioning',
    avoidRepetition: true,
    buildOnStrengths: true,
    motivationalStyle: 'challenging'
  },
  
  expectedSequence: ['awareness', 'running', 'positioning']
};

// ============================================================================
// SCENARIO 3: Kontrapressning (DFB - Transition Defense)
// ============================================================================

export const multiStep_3: SmartDrawingScenario & { expectedSequence: DrawingToolType[] } = {
  id: 'multi_step_3',
  title: 'Kontrapressning - Vinn Tillbaka Direkt!',
  description: 'Du förlorade bollen! STEG 1: Spring DIREKT mot bollen (🏃). STEG 2: Blockera passningslinjen (🛡️). STEG 3: Vinn tillbaka och passa framåt (⚽)!',
  
  ageGroup: '10-12',
  formation: '9v9',
  difficulty: 6,
  requiredLevel: 5,
  targetTacticalIQ: 'defending',
  
  tacticalSituation: {
    category: 'transition',
    tacticalPrinciple: 'counter_pressing',
    coachingSource: {
      academy: 'bayern',
      methodology: 'DFB Systematic - Immediate counter-pressing'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(40, 50),
      targetZone: coordToZone(45, 55),
      forbiddenZones: []
    },
    fieldArea: 'middle_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(40, 50), role: 'midfielder' },
      teammates: [
        { zone: coordToZone(60, 55), role: 'forward', isFree: true }
      ],
      opponents: [
        { zone: coordToZone(45, 55), role: 'midfielder', isBlocking: false }
      ]
    }
  },
  
  validationRules: {
    strictness: 'strict',
    zoneValidation: {
      startZone: {
        required: coordToZone(40, 50),
        tolerance: 'adjacent'
      },
      endZone: {
        required: coordToZone(45, 55),
        tolerance: 'adjacent'
      }
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(40, 50), to: coordToZone(60, 55) },
        score: 100,
        reasoning: 'Perfekt kontrapressning! Du vann tillbaka och spelade framåt direkt!'
      },
      alternatives: [],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 90, 
        feedback: 'Klopp skulle vara stolt! 🔥 Perfekt gegenpressing!', 
        xp: 200 
      },
      great: { 
        min: 75, 
        feedback: 'Snabb reaktion! Bra försvar! 🛡️', 
        xp: 160 
      },
      good: { 
        min: 60, 
        feedback: 'Bra försök! Var ännu snabbare nästa gång!', 
        xp: 120 
      },
      tryAgain: { 
        max: 59, 
        feedback: 'För långsamt! Spring direkt, blockera, vinn, passa!', 
        xp: 50,
        hint: '🏃 mot motståndaren, 🛡️ blockera, sedan ⚽ framåt'
      }
    },
    coachingQuotes: {
      success: [{
        text: 'De första 5-6 sekunderna efter att vi förlorar bollen är nyckeln.',
        author: 'Jürgen Klopp',
        context: 'Gegenpressing filosofi'
      }],
      partial: [],
      incorrect: [{
        text: 'Kontrapressning handlar om HASTIGHET! Spring direkt!',
        author: 'Coach',
        hint: 'Agera inom 3 sekunder efter bollförlust'
      }]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['defending', 'pressing']
    }
  },
  
  xpRewards: {
    baseXP: 200,
    perfectBonus: 100,
    streakMultiplier: true,
    firstTimeBonus: 60,
    tacticalIQGain: {
      defending: 6,
      positioning: 4,
      overall: 5
    }
  },
  
  difficultyAdaptation: {
    easyMode: {
      trigger: 'failed_3_times',
      changes: {
        showHints: true,
        reduceOpponents: 1
      }
    },
    hardMode: {
      trigger: 'perfect_score_2_times',
      changes: {
        addOpponent: 2,
        reduceTime: 3,
        requirePerfectExecution: true
      }
    }
  },
  
  personalization: {
    feedbackComplexity: 'intermediate',
    focusArea: 'defending',
    avoidRepetition: true,
    buildOnStrengths: true,
    motivationalStyle: 'intense'
  },
  
  expectedSequence: ['running', 'defending', 'passing']
};

// ============================================================================
// SCENARIO 4: Överlappning på Kanten (FIFA Grassroots - Width Play)
// ============================================================================

export const multiStep_4: SmartDrawingScenario & { expectedSequence: DrawingToolType[] } = {
  id: 'multi_step_4',
  title: 'Överlappning på Kanten',
  description: 'Du är kant back och din vinge har bollen. STEG 1: Kolla läget (👀). STEG 2: Spring utanför vingbacken (🏃). STEG 3: Ta emot i djupled (⭕). STEG 4: Slå inlägg (⚽)!',
  
  ageGroup: '7-9',
  formation: '7v7',
  difficulty: 4,
  requiredLevel: 3,
  targetTacticalIQ: 'attacking',
  
  tacticalSituation: {
    category: 'attacking',
    tacticalPrinciple: 'overlapping',
    coachingSource: {
      academy: 'fifa',
      methodology: 'FIFA Grassroots - Creating width through overlaps'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(15, 45),
      targetZone: coordToZone(20, 70),
      forbiddenZones: []
    },
    fieldArea: 'wide_left',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(15, 45), role: 'defender' },
      teammates: [
        { zone: coordToZone(20, 55), role: 'winger', isFree: true }
      ],
      opponents: [
        { zone: coordToZone(25, 60), role: 'defender', isBlocking: false }
      ]
    }
  },
  
  validationRules: {
    strictness: 'flexible',
    zoneValidation: {
      startZone: {
        required: coordToZone(15, 45),
        tolerance: 'same_third'
      },
      endZone: {
        required: coordToZone(20, 70),
        tolerance: 'same_third'
      }
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(15, 45), to: coordToZone(20, 70) },
        score: 100,
        reasoning: 'Perfekt överlappning! Du skapade bredd och farlighet!'
      },
      alternatives: [],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 85, 
        feedback: 'Fantastisk överlappning! 🏃💨 Du spelar som en proffs-back!', 
        xp: 140 
      },
      great: { 
        min: 70, 
        feedback: 'Bra löpning! Du skapar bredd! ⚽', 
        xp: 110 
      },
      good: { 
        min: 55, 
        feedback: 'Bra! Spring ännu högre nästa gång!', 
        xp: 80 
      },
      tryAgain: { 
        max: 54, 
        feedback: 'Kom ihåg: Kolla, spring UTANFÖR, ta emot, slå inlägg!', 
        xp: 35,
        hint: '👀 → 🏃 (utanför vingbacken) → ⭕ → ⚽'
      }
    },
    coachingQuotes: {
      success: [{
        text: 'Moderna backar måste kunna attackera! Bra löpning!',
        author: 'Coach',
        context: 'FIFA Grassroots - Modern defenders'
      }],
      partial: [],
      incorrect: [{
        text: 'Överlappning = spring UTANFÖR din lagkamrat för att skapa bredd!',
        author: 'Coach',
        hint: 'Spring längs sidelinjen, FÖRBI din lagkamrat'
      }]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['overlapping', 'width']
    }
  },
  
  xpRewards: {
    baseXP: 140,
    perfectBonus: 70,
    streakMultiplier: true,
    firstTimeBonus: 35,
    tacticalIQGain: {
      attacking: 5,
      positioning: 5,
      passing: 3
    }
  },
  
  difficultyAdaptation: {
    easyMode: {
      trigger: 'failed_2_times',
      changes: {
        showHints: true
      }
    },
    hardMode: {
      trigger: 'perfect_score_2_times',
      changes: {
        addOpponent: 1
      }
    }
  },
  
  personalization: {
    feedbackComplexity: 'beginner',
    focusArea: 'attacking',
    avoidRepetition: true,
    buildOnStrengths: false,
    motivationalStyle: 'encouraging'
  },
  
  expectedSequence: ['awareness', 'running', 'positioning', 'passing']
};

// ============================================================================
// SCENARIO 5: Diagonal Genombrott (SVFF - Swedish Tactical Play)
// ============================================================================

export const multiStep_5: SmartDrawingScenario & { expectedSequence: DrawingToolType[] } = {
  id: 'multi_step_5',
  title: 'Diagonal Genombrott',
  description: 'Motståndaren är fyrkantig! STEG 1: Dribbla diagonalt inåt (🏃). STEG 2: Dra försvararen (⭕). STEG 3: Passa till fri lagkamrat (⚽). STEG 4: Spring i djupled (🏃)!',
  
  ageGroup: '13-16',
  formation: '11v11',
  difficulty: 7,
  requiredLevel: 7,
  targetTacticalIQ: 'attacking',
  
  tacticalSituation: {
    category: 'attacking',
    tacticalPrinciple: 'exploiting_space',
    coachingSource: {
      academy: 'svff',
      methodology: 'SVFF - Diagonal runs to break lines'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(25, 70),
      targetZone: coordToZone(65, 60),
      forbiddenZones: []
    },
    fieldArea: 'wide_left',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(25, 70), role: 'winger' },
      teammates: [
        { zone: coordToZone(45, 55), role: 'midfielder', isFree: true }
      ],
      opponents: [
        { zone: coordToZone(35, 65), role: 'defender', isBlocking: false },
        { zone: coordToZone(50, 70), role: 'defender', isBlocking: false }
      ]
    }
  },
  
  validationRules: {
    strictness: 'moderate',
    zoneValidation: {
      startZone: {
        required: coordToZone(25, 70),
        tolerance: 'adjacent'
      },
      endZone: {
        required: coordToZone(65, 60),
        tolerance: 'same_third'
      }
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(25, 70), to: coordToZone(65, 60) },
        score: 100,
        reasoning: 'Genialt! Du bröt försvarslinjerna med diagonal rörelse!'
      },
      alternatives: [],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 90, 
        feedback: 'Mästerklass! 🌟 Svenskt taktiskt spel på hög nivå!', 
        xp: 225 
      },
      great: { 
        min: 75, 
        feedback: 'Fantastisk diagonal löpning! ⚽', 
        xp: 180 
      },
      good: { 
        min: 60, 
        feedback: 'Bra! Diagonala löpningar är svåra att försvara!', 
        xp: 135 
      },
      tryAgain: { 
        max: 59, 
        feedback: 'Tänk: Dribbla IN, dra försvarare, passa, spring!', 
        xp: 55,
        hint: '🏃 diagonalt inåt → ⭕ → ⚽ → 🏃 i djupled'
      }
    },
    coachingQuotes: {
      success: [{
        text: 'Diagonala löpningar bryter försvarslinjerna och skapar kaos.',
        author: 'Janne Andersson',
        context: 'SVFF taktisk filosofi'
      }],
      partial: [],
      incorrect: [{
        text: 'Spring diagonalt INÅT från kanten - inte rakt fram!',
        author: 'Coach',
        hint: 'Diagonalt = snett inåt mot målet'
      }]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['diagonal_runs', 'dribbling']
    }
  },
  
  xpRewards: {
    baseXP: 225,
    perfectBonus: 110,
    streakMultiplier: true,
    firstTimeBonus: 70,
    tacticalIQGain: {
      attacking: 6,
      positioning: 5,
      passing: 4
    }
  },
  
  difficultyAdaptation: {
    easyMode: {
      trigger: 'failed_3_times',
      changes: {
        showHints: true,
        reduceOpponents: 1
      }
    },
    hardMode: {
      trigger: 'perfect_score_2_times',
      changes: {
        addOpponent: 1,
        requirePerfectExecution: true
      }
    }
  },
  
  personalization: {
    feedbackComplexity: 'advanced',
    focusArea: 'attacking',
    avoidRepetition: true,
    buildOnStrengths: true,
    motivationalStyle: 'challenging'
  },
  
  expectedSequence: ['running', 'positioning', 'passing', 'running']
};

// ============================================================================
// SCENARIO 6: Försvarslinje Kompakt (DFB - Defensive Shape)
// ============================================================================

export const multiStep_6: SmartDrawingScenario & { expectedSequence: DrawingToolType[] } = {
  id: 'multi_step_6',
  title: 'Försvarslinje - Håll Ihop!',
  description: 'Motståndarna anfaller! STEG 1: Kolla var dina lagkamrater är (👀). STEG 2: Spring till rätt position (🏃). STEG 3: Bilda försvarslinje (🛡️). STEG 4: Skanna för farliga löpare (👀)!',
  
  ageGroup: '10-12',
  formation: '9v9',
  difficulty: 6,
  requiredLevel: 5,
  targetTacticalIQ: 'defending',
  
  tacticalSituation: {
    category: 'defending',
    tacticalPrinciple: 'defensive_cover',
    coachingSource: {
      academy: 'bayern',
      methodology: 'DFB Systematic - Defensive line organization'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(35, 40),
      targetZone: coordToZone(45, 40),
      forbiddenZones: []
    },
    fieldArea: 'defensive_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(35, 40), role: 'defender' },
      teammates: [
        { zone: coordToZone(55, 40), role: 'defender', isFree: false },
        { zone: coordToZone(25, 40), role: 'defender', isFree: false }
      ],
      opponents: [
        { zone: coordToZone(50, 55), role: 'forward', isBlocking: false },
        { zone: coordToZone(40, 60), role: 'midfielder', isBlocking: false }
      ]
    }
  },
  
  validationRules: {
    strictness: 'strict',
    zoneValidation: {
      startZone: {
        required: coordToZone(35, 40),
        tolerance: 'exact'
      },
      endZone: {
        required: coordToZone(45, 40),
        tolerance: 'adjacent'
      }
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(35, 40), to: coordToZone(45, 40) },
        score: 100,
        reasoning: 'Perfekt! Du håller linjen kompakt och scannar faror!'
      },
      alternatives: [],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 90, 
        feedback: 'Tyskt försvarsspel! 🛡️ Kompakt och organiserat!', 
        xp: 190 
      },
      great: { 
        min: 75, 
        feedback: 'Bra positionering! Du håller ihop laget! 💪', 
        xp: 150 
      },
      good: { 
        min: 60, 
        feedback: 'OK! Tänk på att scanna oftare!', 
        xp: 110 
      },
      tryAgain: { 
        max: 59, 
        feedback: 'Försvar handlar om kommunikation och position!', 
        xp: 45,
        hint: '👀 Kolla lagkamrater → 🏃 Justera position → 🛡️ Blockera → 👀 Scanna igen'
      }
    },
    coachingQuotes: {
      success: [{
        text: 'Ett bra försvar handlar om organisation, inte individuell talang.',
        author: 'Franz Beckenbauer',
        context: 'DFB defensiv filosofi'
      }],
      partial: [],
      incorrect: [{
        text: 'Försvarare måste alltid prata och hålla linjen!',
        author: 'Coach',
        hint: 'Håll samma höjd som dina lagkamrater'
      }]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['defending', 'positioning']
    }
  },
  
  xpRewards: {
    baseXP: 190,
    perfectBonus: 95,
    streakMultiplier: true,
    firstTimeBonus: 55,
    tacticalIQGain: {
      defending: 7,
      positioning: 6,
      overall: 4
    }
  },
  
  difficultyAdaptation: {
    easyMode: {
      trigger: 'failed_3_times',
      changes: {
        showHints: true
      }
    },
    hardMode: {
      trigger: 'perfect_score_2_times',
      changes: {
        addOpponent: 2,
        requirePerfectExecution: true
      }
    }
  },
  
  personalization: {
    feedbackComplexity: 'intermediate',
    focusArea: 'defending',
    avoidRepetition: true,
    buildOnStrengths: true,
    motivationalStyle: 'disciplined'
  },
  
  expectedSequence: ['awareness', 'running', 'defending', 'awareness']
};

// ============================================================================
// SCENARIO 7: Tredje Mans Löpning (Ajax - Total Football)
// ============================================================================

export const multiStep_7: SmartDrawingScenario & { expectedSequence: DrawingToolType[] } = {
  id: 'multi_step_7',
  title: 'Tredje Mans Löpning',
  description: 'Lisa har bollen, Marcus är nära. STEG 1: Kolla läget (👀). STEG 2: Lisa passar till Marcus (⚽). STEG 3: DU springer FÖRBI båda (🏃). STEG 4: Ta emot från Marcus (⭕)!',
  
  ageGroup: '13-16',
  formation: '11v11',
  difficulty: 8,
  requiredLevel: 8,
  targetTacticalIQ: 'passing',
  
  tacticalSituation: {
    category: 'attacking',
    tacticalPrinciple: 'third_man_running',
    coachingSource: {
      academy: 'ajax',
      methodology: 'Ajax TIPS - Third man runs to break defensive lines'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(30, 50),
      targetZone: coordToZone(60, 65),
      forbiddenZones: []
    },
    fieldArea: 'middle_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(30, 50), role: 'midfielder' },
      teammates: [
        { zone: coordToZone(35, 55), role: 'midfielder', isFree: true }, // Lisa
        { zone: coordToZone(45, 58), role: 'midfielder', isFree: true }  // Marcus
      ],
      opponents: [
        { zone: coordToZone(40, 62), role: 'midfielder', isBlocking: false },
        { zone: coordToZone(55, 60), role: 'defender', isBlocking: false }
      ]
    }
  },
  
  validationRules: {
    strictness: 'strict',
    zoneValidation: {
      startZone: {
        required: coordToZone(30, 50),
        tolerance: 'adjacent'
      },
      endZone: {
        required: coordToZone(60, 65),
        tolerance: 'adjacent'
      }
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(30, 50), to: coordToZone(60, 65) },
        score: 100,
        reasoning: 'PERFEKT tredje mans löpning! Du bröt hela deras försvar!'
      },
      alternatives: [],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 92, 
        feedback: 'Cruyff-klass! 🌟 Tredje mans löpning perfekt!', 
        xp: 250 
      },
      great: { 
        min: 78, 
        feedback: 'Fantastisk tajming! ⚽ Du förstår Ajax-fotboll!', 
        xp: 200 
      },
      good: { 
        min: 65, 
        feedback: 'Bra försök! Spring FÖRBI när Lisa passar!', 
        xp: 150 
      },
      tryAgain: { 
        max: 64, 
        feedback: 'Tajming är allt! Spring när Lisa passar till Marcus!', 
        xp: 60,
        hint: '👀 → Vänta på Lisas passning → 🏃 FÖRBI båda → ⭕ Ta emot från Marcus'
      }
    },
    coachingQuotes: {
      success: [{
        text: 'Den tredje mannens löpning är det vackraste i fotboll - osynlig men avgörande.',
        author: 'Johan Cruyff',
        context: 'Ajax Total Football'
      }],
      partial: [],
      incorrect: [{
        text: 'Tredje mans löpning = spring FÖRBI både passaren och mottagaren!',
        author: 'Coach',
        hint: 'DU är tredje man - spring djupt!'
      }]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['third_man_running', 'timing']
    }
  },
  
  xpRewards: {
    baseXP: 250,
    perfectBonus: 125,
    streakMultiplier: true,
    firstTimeBonus: 80,
    tacticalIQGain: {
      passing: 7,
      positioning: 7,
      attacking: 6
    }
  },
  
  difficultyAdaptation: {
    easyMode: {
      trigger: 'failed_3_times',
      changes: {
        showHints: true,
        highlightCorrectZone: true
      }
    },
    hardMode: {
      trigger: 'perfect_score_2_times',
      changes: {
        addOpponent: 2,
        requirePerfectExecution: true,
        reduceTime: 5
      }
    }
  },
  
  personalization: {
    feedbackComplexity: 'advanced',
    focusArea: 'passing',
    avoidRepetition: true,
    buildOnStrengths: true,
    motivationalStyle: 'challenging'
  },
  
  expectedSequence: ['awareness', 'running', 'positioning']
};

// ============================================================================
// SCENARIO 8: Byte av Spelsida (Barcelona - Positional Play)
// ============================================================================

export const multiStep_8: SmartDrawingScenario & { expectedSequence: DrawingToolType[] } = {
  id: 'multi_step_8',
  title: 'Byte av Spelsida',
  description: 'Vänsterkanten är full av motståndare! STEG 1: Scanna höger sida (👀). STEG 2: Passa till mittfältaren (⚽). STEG 3: Mittfältaren vänder (⭕). STEG 4: Lång passning till fri höger kant (⚽)!',
  
  ageGroup: '10-12',
  formation: '9v9',
  difficulty: 7,
  requiredLevel: 6,
  targetTacticalIQ: 'passing',
  
  tacticalSituation: {
    category: 'build_up',
    tacticalPrinciple: 'switch_of_play',
    coachingSource: {
      academy: 'barcelona',
      methodology: 'La Masia - Switching play to exploit space'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(20, 40),
      targetZone: coordToZone(75, 60),
      forbiddenZones: []
    },
    fieldArea: 'wide_left',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(20, 40), role: 'winger' },
      teammates: [
        { zone: coordToZone(50, 50), role: 'midfielder', isFree: true },
        { zone: coordToZone(75, 60), role: 'winger', isFree: true }
      ],
      opponents: [
        { zone: coordToZone(25, 45), role: 'defender', isBlocking: true },
        { zone: coordToZone(30, 50), role: 'midfielder', isBlocking: true }
      ]
    }
  },
  
  validationRules: {
    strictness: 'moderate',
    zoneValidation: {
      startZone: {
        required: coordToZone(20, 40),
        tolerance: 'same_third'
      },
      endZone: {
        required: coordToZone(75, 60),
        tolerance: 'same_third'
      }
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(20, 40), to: coordToZone(75, 60) },
        score: 100,
        reasoning: 'Fantastiskt! Du bytte spelsida och hittade den fria spelaren!'
      },
      alternatives: [],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 88, 
        feedback: 'Xavi-klass! 🌟 Perfekt byte av spelsida!', 
        xp: 210 
      },
      great: { 
        min: 73, 
        feedback: 'Utmärkt! Du såg den fria sidan! ⚽', 
        xp: 170 
      },
      good: { 
        min: 60, 
        feedback: 'Bra! Scanna båda sidorna innan du bestämmer!', 
        xp: 130 
      },
      tryAgain: { 
        max: 59, 
        feedback: 'Kolla höger sida - den är helt fri!', 
        xp: 50,
        hint: '👀 Scanna → ⚽ Till mitten → ⭕ Vända → ⚽ Lång passning till höger'
      }
    },
    coachingQuotes: {
      success: [{
        text: 'Om det är trångt på en sida, byt spelsida. Där hittar du ytan.',
        author: 'Xavi Hernandez',
        context: 'Barcelona spelfil filosofi'
      }],
      partial: [],
      incorrect: [{
        text: 'Byte av spelsida öppnar upp spelet när det är trångt!',
        author: 'Coach',
        hint: 'Passa via mitten till motsatt kant'
      }]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['switch_of_play', 'awareness']
    }
  },
  
  xpRewards: {
    baseXP: 210,
    perfectBonus: 105,
    streakMultiplier: true,
    firstTimeBonus: 65,
    tacticalIQGain: {
      passing: 6,
      positioning: 5,
      overall: 5
    }
  },
  
  difficultyAdaptation: {
    easyMode: {
      trigger: 'failed_3_times',
      changes: {
        showHints: true,
        highlightCorrectZone: true
      }
    },
    hardMode: {
      trigger: 'perfect_score_2_times',
      changes: {
        addOpponent: 1,
        requirePerfectExecution: true
      }
    }
  },
  
  personalization: {
    feedbackComplexity: 'intermediate',
    focusArea: 'passing',
    avoidRepetition: true,
    buildOnStrengths: true,
    motivationalStyle: 'challenging'
  },
  
  expectedSequence: ['awareness', 'passing', 'positioning', 'passing']
};

// ============================================================================
// SCENARIO 9: Snabb Omställning Försvar → Anfall (FIFA - Transitions)
// ============================================================================

export const multiStep_9: SmartDrawingScenario & { expectedSequence: DrawingToolType[] } = {
  id: 'multi_step_9',
  title: 'Snabb Omställning',
  description: 'Du vann bollen som försvarare! STEG 1: Kolla framåt DIREKT (👀). STEG 2: Spring med bollen (🏃). STEG 3: Passa till anfallare i djupled (⚽). STEG 4: Spring och supporta (🏃)!',
  
  ageGroup: '7-9',
  formation: '7v7',
  difficulty: 4,
  requiredLevel: 3,
  targetTacticalIQ: 'attacking',
  
  tacticalSituation: {
    category: 'transition',
    tacticalPrinciple: 'exploiting_space',
    coachingSource: {
      academy: 'fifa',
      methodology: 'FIFA Grassroots - Quick transitions defense to attack'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(30, 30),
      targetZone: coordToZone(65, 60),
      forbiddenZones: []
    },
    fieldArea: 'defensive_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(30, 30), role: 'defender' },
      teammates: [
        { zone: coordToZone(55, 65), role: 'forward', isFree: true }
      ],
      opponents: [
        { zone: coordToZone(45, 50), role: 'midfielder', isBlocking: false }
      ]
    }
  },
  
  validationRules: {
    strictness: 'flexible',
    zoneValidation: {
      startZone: {
        required: coordToZone(30, 30),
        tolerance: 'same_third'
      },
      endZone: {
        required: coordToZone(65, 60),
        tolerance: 'same_third'
      }
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(30, 30), to: coordToZone(65, 60) },
        score: 100,
        reasoning: 'Blixtrande omställning! Från försvar till anfall på sekunder!'
      },
      alternatives: [],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 85, 
        feedback: 'Blixtsnabbt! ⚡ Perfekt omställning!', 
        xp: 160 
      },
      great: { 
        min: 70, 
        feedback: 'Bra tempo! Du tänker framåt! ⚽', 
        xp: 125 
      },
      good: { 
        min: 55, 
        feedback: 'Bra! Var modigare framåt nästa gång!', 
        xp: 90 
      },
      tryAgain: { 
        max: 54, 
        feedback: 'Efter bollvinst: tänk FRAMÅT direkt!', 
        xp: 40,
        hint: '👀 Kolla framåt → 🏃 Spring med bollen → ⚽ Passa djupt → 🏃 Supporta'
      }
    },
    coachingQuotes: {
      success: [{
        text: 'De bästa försvararna är de som kan starta anfall!',
        author: 'Coach',
        context: 'FIFA Grassroots - Modern defenders'
      }],
      partial: [],
      incorrect: [{
        text: 'Efter bollvinst: FRAMÅT! Tänk anfall direkt!',
        author: 'Coach',
        hint: 'Spring med bollen eller passa snabbt framåt'
      }]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['transitions', 'forward_thinking']
    }
  },
  
  xpRewards: {
    baseXP: 160,
    perfectBonus: 80,
    streakMultiplier: true,
    firstTimeBonus: 40,
    tacticalIQGain: {
      attacking: 5,
      passing: 4,
      defending: 3
    }
  },
  
  difficultyAdaptation: {
    easyMode: {
      trigger: 'failed_2_times',
      changes: {
        showHints: true
      }
    },
    hardMode: {
      trigger: 'perfect_score_2_times',
      changes: {
        addOpponent: 1
      }
    }
  },
  
  personalization: {
    feedbackComplexity: 'beginner',
    focusArea: 'attacking',
    avoidRepetition: true,
    buildOnStrengths: false,
    motivationalStyle: 'encouraging'
  },
  
  expectedSequence: ['awareness', 'running', 'passing', 'running']
};

// ============================================================================
// SCENARIO 10: Avsluta Anfallet (La Masia - Finishing)
// ============================================================================

export const multiStep_10: SmartDrawingScenario & { expectedSequence: DrawingToolType[] } = {
  id: 'multi_step_10',
  title: 'Avsluta Anfallet!',
  description: 'Du är utanför straffområdet! STEG 1: Kolla målvaktens position (👀). STEG 2: Ta några steg närmare (🏃). STEG 3: Sikta mot hörnet (⭕). STEG 4: SKJUT! (🎯)',
  
  ageGroup: '10-12',
  formation: '9v9',
  difficulty: 5,
  requiredLevel: 4,
  targetTacticalIQ: 'attacking',
  
  tacticalSituation: {
    category: 'attacking',
    tacticalPrinciple: 'exploiting_space',
    coachingSource: {
      academy: 'barcelona',
      methodology: 'La Masia - Clinical finishing with preparation'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(50, 75),
      targetZone: coordToZone(70, 85),
      forbiddenZones: []
    },
    fieldArea: 'attacking_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(50, 75), role: 'forward' },
      teammates: [],
      opponents: [
        { zone: coordToZone(55, 80), role: 'defender', isBlocking: false }
      ]
    }
  },
  
  validationRules: {
    strictness: 'moderate',
    zoneValidation: {
      startZone: {
        required: coordToZone(50, 75),
        tolerance: 'same_third'
      },
      endZone: {
        required: coordToZone(70, 85),
        tolerance: 'adjacent'
      }
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(50, 75), to: coordToZone(70, 85) },
        score: 100,
        reasoning: 'MÅÅÅÅL! Perfekt förberedelse och avslut!'
      },
      alternatives: [],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 88, 
        feedback: 'GOLAZO! ⚽🔥 Som Messi!', 
        xp: 180 
      },
      great: { 
        min: 73, 
        feedback: 'Fantastiskt avslut! Bra förberedelse! 🎯', 
        xp: 145 
      },
      good: { 
        min: 60, 
        feedback: 'Bra skott! Tänk på att kolla målvakten först!', 
        xp: 110 
      },
      tryAgain: { 
        max: 59, 
        feedback: 'Förbered skottet: Kolla, närma dig, sikta, skjut!', 
        xp: 45,
        hint: '👀 Målvakt → 🏃 Närma dig → ⭕ Sikta → 🎯 SKJUT!'
      }
    },
    coachingQuotes: {
      success: [{
        text: 'Avslut handlar om förberedelse. Kolla, sikta, skjut.',
        author: 'Lionel Messi',
        context: 'La Masia målskytte-teknik'
      }],
      partial: [],
      incorrect: [{
        text: 'Stora målvakter kollar alltid målvakten innan skott!',
        author: 'Coach',
        hint: 'Börja med att titta på målvakten (👀)'
      }]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['shooting', 'finishing']
    }
  },
  
  xpRewards: {
    baseXP: 180,
    perfectBonus: 90,
    streakMultiplier: true,
    firstTimeBonus: 50,
    tacticalIQGain: {
      attacking: 6,
      positioning: 4,
      overall: 4
    }
  },
  
  difficultyAdaptation: {
    easyMode: {
      trigger: 'failed_2_times',
      changes: {
        showHints: true,
        highlightCorrectZone: true
      }
    },
    hardMode: {
      trigger: 'perfect_score_2_times',
      changes: {
        addOpponent: 1,
        requirePerfectExecution: true
      }
    }
  },
  
  personalization: {
    feedbackComplexity: 'intermediate',
    focusArea: 'attacking',
    avoidRepetition: true,
    buildOnStrengths: true,
    motivationalStyle: 'encouraging'
  },
  
  expectedSequence: ['awareness', 'running', 'positioning', 'shooting']
};

// ============================================================================
// Export all multi-step scenarios
// ============================================================================

export const multiStepScenarios = [
  multiStep_1,
  multiStep_2,
  multiStep_3,
  multiStep_4,
  multiStep_5,
  multiStep_6,
  multiStep_7,
  multiStep_8,
  multiStep_9,
  multiStep_10
];

export const getMultiStepScenario = (id: string) => {
  return multiStepScenarios.find(scenario => scenario.id === id);
};

