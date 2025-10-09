/**
 * Smart Drawing Scenarios - Full AI-powered scenario definitions
 * These scenarios use the Smart Drawing Engine for validation
 */

import { SmartDrawingScenario } from '../types/smartDrawing';
import { getZoneFromCoordinates } from '../utils/pitchZones';

// Helper function to create zones from coordinates
const coordToZone = (x: number, y: number) => getZoneFromCoordinates(x, y);

// ============================================================================
// SCENARIO 1: Ditt Första Mål (Beginner Shooting)
// ============================================================================

export const scenario_1_smart: SmartDrawingScenario = {
  id: 'scenario_1',
  title: 'Ditt Första Mål',
  description: 'Du har bollen framför målet. Målvakten är på fel sida. Styr nära bollen och skjut mot det tomma hörnet!',
  
  ageGroup: '7-9',
  formation: '7v7',
  difficulty: 1,
  requiredLevel: 1,
  targetTacticalIQ: 'attacking',
  
  tacticalSituation: {
    category: 'attacking',
    tacticalPrinciple: 'exploiting_space',
    coachingSource: {
      academy: 'fifa',
      methodology: 'FIFA Grassroots - Basic shooting'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(50, 20), // B4 - framför motståndarens mål
      targetZone: coordToZone(70, 5),  // C5 - höger hörn av motståndarens mål
      forbiddenZones: []
    },
    fieldArea: 'attacking_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(50, 20), role: 'forward' },
      teammates: [],
      opponents: []
    }
  },
  
  validationRules: {
    strictness: 'flexible',
    zoneValidation: {
      startZone: {
        required: coordToZone(50, 20),
        tolerance: 'same_third'  // More forgiving!
      },
      endZone: {
        required: [coordToZone(70, 5), coordToZone(50, 5), coordToZone(30, 5)],  // Vilket hörn som helst i motståndarens mål!
        tolerance: 'same_third'  // More forgiving!
      }
    },
    directionValidation: {
      required: 'any',  // Accept any direction for beginners
      angleToleranceDegrees: 90
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(50, 20), to: coordToZone(70, 5) },
        score: 100,
        reasoning: 'Perfekt! Du såg det tomma hörnet och sköt dit!'
      },
      alternatives: [
        {
          zones: { from: coordToZone(50, 20), to: coordToZone(50, 5) },
          score: 95,
          reasoning: 'Bra skott! Rakt på mål!'
        },
        {
          zones: { from: coordToZone(50, 20), to: coordToZone(30, 5) },
          score: 85,
          reasoning: 'Bra skott! Målvakten skulle kunnat rädda, men det var nära!'
        }
      ],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 80,  // Lowered from 95
        feedback: 'Perfekt! 🌟 Du hittade det tomma hörnet!', 
        xp: 50 
      },
      great: { 
        min: 60,  // Lowered from 80
        feedback: 'Bra skott! ⚽ Du träffade målet!', 
        xp: 40 
      },
      good: { 
        min: 40,  // Lowered from 60
        feedback: 'Det funkar! Försök sikta mer mot hörnet nästa gång.', 
        xp: 30 
      },
      tryAgain: { 
        max: 39,  // Lowered from 59
        feedback: 'Försök igen! Titta på var målvakten är.', 
        xp: 10,
        hint: 'Rita från spelaren mot det gula målet!'
      }
    },
    coachingQuotes: {
      success: [
        {
          text: 'Det handlar om att fatta rätt beslut på rätt tid.',
          author: 'Lionel Messi',
          context: 'Om att se ytor i straffområdet'
        }
      ],
      partial: [
        {
          text: 'Varje skott är ett steg närmare målet.',
          author: 'Coach',
          improvement: 'Sikta mer mot hörnen nästa gång!'
        }
      ],
      incorrect: [
        {
          text: 'Titta alltid var målvakten är innan du skjuter!',
          author: 'Coach',
          hint: 'Skjut mot den tomma sidan av målet'
        }
      ]
    },
    visualHints: {
      showOptimalPath: true,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['shooting', 'attacking']
    }
  },
  
  xpRewards: {
    baseXP: 50,
    perfectBonus: 25,
    streakMultiplier: true,
    firstTimeBonus: 10,
    tacticalIQGain: {
      attacking: 3,
      positioning: 1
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
      trigger: 'mastered_5_similar',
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
  }
};

// ============================================================================
// SCENARIO 2: Hjälp din Kompis (Beginner Passing)
// ============================================================================

export const scenario_2_smart: SmartDrawingScenario = {
  id: 'scenario_2',
  title: 'Hjälp din Kompis',
  description: 'Din lagkamrat Marcus är helt fri framför mål! Försvararen blockerar dig. Passa bollen till Marcus så han kan göra mål!',
  
  ageGroup: '7-9',
  formation: '7v7',
  difficulty: 2,
  requiredLevel: 1,
  targetTacticalIQ: 'passing',
  
  tacticalSituation: {
    category: 'attacking',
    tacticalPrinciple: 'space_creation',
    coachingSource: {
      academy: 'barcelona',
      methodology: 'La Masia - Pass to free player'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(40, 60),
      targetZone: coordToZone(70, 75),
      forbiddenZones: [coordToZone(55, 70)] // Defender blocks this path
    },
    fieldArea: 'attacking_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(40, 60), role: 'midfielder' },
      teammates: [
        { zone: coordToZone(70, 75), role: 'forward', isFree: true }
      ],
      opponents: [
        { zone: coordToZone(55, 70), role: 'defender', isBlocking: true }
      ]
    }
  },
  
  validationRules: {
    strictness: 'flexible',  // Changed from moderate
    zoneValidation: {
      startZone: {
        required: coordToZone(40, 60),
        tolerance: 'same_third'  // More forgiving!
      },
      endZone: {
        required: coordToZone(70, 75),
        tolerance: 'same_third'  // More forgiving!
      },
      pathRequirements: {
        cannotPassThrough: []  // Remove blocking for now
      }
    },
    directionValidation: {
      required: 'any',  // Accept any direction
      angleToleranceDegrees: 90
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(40, 60), to: coordToZone(70, 75) },
        score: 100,
        reasoning: 'Brilliant pass! Marcus är fri och kan göra mål!'
      },
      alternatives: [],
      unacceptable: []  // Don't block any solutions for beginners
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 95, 
        feedback: 'Brilliant pass! 🎯 Marcus kan göra mål nu!', 
        xp: 75 
      },
      great: { 
        min: 80, 
        feedback: 'Bra pass! ⚽ Du hittade den fria spelaren!', 
        xp: 60 
      },
      good: { 
        min: 60, 
        feedback: 'Det funkar! Försök undvika försvararen mer nästa gång.', 
        xp: 45 
      },
      tryAgain: { 
        max: 59, 
        feedback: 'Försök igen! Marcus är den gröna spelaren.', 
        xp: 10,
        hint: 'Passa runt försvararen till Marcus (höger sida)'
      }
    },
    coachingQuotes: {
      success: [
        {
          text: 'Fotboll handlar om att hitta den fria spelaren.',
          author: 'Xavi Hernandez',
          context: 'Barcelona passningsprincipen'
        }
      ],
      partial: [],
      incorrect: [
        {
          text: 'Kolla alltid runt dig efter fria lagkamrater!',
          author: 'Coach',
          hint: 'Marcus är fri på högerkanten'
        }
      ]
    },
    visualHints: {
      showOptimalPath: true,
      showAlternatives: false,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['passing']
    }
  },
  
  xpRewards: {
    baseXP: 75,
    perfectBonus: 35,
    streakMultiplier: true,
    firstTimeBonus: 20,
    tacticalIQGain: {
      passing: 4,
      attacking: 2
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
      trigger: 'mastered_3_similar',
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
  }
};

// ============================================================================
// SCENARIO 4: Överspel 3v2 (Intermediate Tactical)
// ============================================================================

export const scenario_4_smart: SmartDrawingScenario = {
  id: 'scenario_4',
  title: 'Överspel 3v2',
  description: 'Ni är 3 anfallare mot 2 försvarare! Passa till den fria lagkamraten för att skapa målchans.',
  
  ageGroup: '10-12',
  formation: '9v9',
  difficulty: 4,
  requiredLevel: 3,
  targetTacticalIQ: 'passing',
  
  tacticalSituation: {
    category: 'attacking',
    tacticalPrinciple: 'numerical_superiority',
    coachingSource: {
      academy: 'man_city',
      methodology: 'Guardiola - Exploiting numerical superiority'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(30, 50),
      targetZone: [coordToZone(70, 50), coordToZone(50, 40)], // 2 options!
      forbiddenZones: []
    },
    fieldArea: 'middle_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(30, 50), role: 'midfielder' },
      teammates: [
        { zone: coordToZone(70, 50), role: 'winger', isFree: true }, // Sarah - FREE
        { zone: coordToZone(50, 40), role: 'forward', isFree: false } // Alex - Covered
      ],
      opponents: [
        { zone: coordToZone(45, 45), role: 'defender', isBlocking: false },
        { zone: coordToZone(55, 38), role: 'defender', isBlocking: false }
      ]
    }
  },
  
  validationRules: {
    strictness: 'moderate',
    zoneValidation: {
      startZone: {
        required: coordToZone(30, 50),
        tolerance: 'adjacent'
      },
      endZone: {
        required: [coordToZone(70, 50), coordToZone(50, 40)],
        tolerance: 'adjacent'
      }
    },
    directionValidation: {
      required: 'forward',
      angleToleranceDegrees: 50
    },
    tacticalValidation: {
      principle: 'Exploatera numerärt överläge',
      correctPrinciples: [
        'Pass till fri spelare i yta',
        'Undvik täckta zoner',
        'Utnyttja bredden'
      ],
      incorrectPrinciples: [
        'Passa till täckt spelare',
        'Ignorera fria ytor'
      ]
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(30, 50), to: coordToZone(70, 50) },
        score: 100,
        reasoning: 'Perfekt! Sarah var helt fri på kanten - numerärt överläge utnyttjat!'
      },
      alternatives: [
        {
          zones: { from: coordToZone(30, 50), to: coordToZone(50, 40) },
          score: 70,
          reasoning: 'Funkar, men Alex var täckt. Sarah på kanten var bättre!'
        }
      ],
      unacceptable: []
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 95, 
        feedback: 'Utmärkt överspel! 🎯 Du förstår numerärt överläge perfekt!', 
        xp: 125 
      },
      great: { 
        min: 80, 
        feedback: 'Bra läsning! ⚽ Du hittade ytan.', 
        xp: 100 
      },
      good: { 
        min: 60, 
        feedback: 'OK val, men det fanns bättre alternativ.', 
        xp: 75 
      },
      tryAgain: { 
        max: 59, 
        feedback: 'Titta igen! 3v2 = alltid en fri spelare.', 
        xp: 25,
        hint: 'Sarah på högerkanten är helt fri!'
      }
    },
    coachingQuotes: {
      success: [
        {
          text: 'I överspel ska vi alltid hitta den fria mannen.',
          author: 'Pep Guardiola',
          context: 'Man City träningsfilosofi'
        }
      ],
      partial: [
        {
          text: 'Bra försök, men leta efter den mest fria spelaren.',
          author: 'Pep Guardiola',
          improvement: 'Kanten var mer fri än mitten'
        }
      ],
      incorrect: [
        {
          text: 'Räkna spelare! 3v2 betyder alltid en fri.',
          author: 'Coach',
          hint: 'Leta efter den omarkerade spelaren'
        }
      ]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: true,
      highlightMistakes: true,
      animateCorrectSolution: false
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['numerical_superiority', 'passing']
    }
  },
  
  xpRewards: {
    baseXP: 125,
    perfectBonus: 60,
    streakMultiplier: true,
    firstTimeBonus: 30,
    tacticalIQGain: {
      passing: 3,
      attacking: 3,
      positioning: 2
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
    feedbackComplexity: 'intermediate',
    focusArea: 'passing',
    avoidRepetition: true,
    buildOnStrengths: true,
    motivationalStyle: 'challenging'
  }
};

// ============================================================================
// SCENARIO 6: Kontraanfall! (Advanced Counter Attack)
// ============================================================================

export const scenario_6_smart: SmartDrawingScenario = {
  id: 'scenario_6',
  title: 'Kontraanfall!',
  description: 'Ditt lag vann bollen! Motståndarna är oorganiserade. Snabbt, passa framåt och utnyttja ytan!',
  
  ageGroup: '13-16',
  formation: '11v11',
  difficulty: 6,
  requiredLevel: 8,
  targetTacticalIQ: 'attacking',
  
  tacticalSituation: {
    category: 'transition',
    tacticalPrinciple: 'exploiting_space',
    coachingSource: {
      academy: 'uefa',
      methodology: 'UEFA Pro License - Counter attacking principles'
    }
  },
  
  pitchContext: {
    zones: {
      playerZone: coordToZone(30, 40),
      targetZone: coordToZone(65, 65),
      forbiddenZones: []
    },
    fieldArea: 'middle_third',
    playerConfiguration: {
      userPlayer: { zone: coordToZone(30, 40), role: 'midfielder' },
      teammates: [
        { zone: coordToZone(65, 65), role: 'forward', isFree: true }, // Kasper running!
        { zone: coordToZone(45, 50), role: 'midfielder', isFree: false },
        { zone: coordToZone(25, 55), role: 'midfielder', isFree: false }
      ],
      opponents: [
        { zone: coordToZone(40, 80), role: 'defender', isBlocking: false },
        { zone: coordToZone(60, 75), role: 'defender', isBlocking: false },
        { zone: coordToZone(35, 45), role: 'midfielder', isBlocking: false }
      ]
    }
  },
  
  validationRules: {
    strictness: 'moderate',
    zoneValidation: {
      startZone: {
        required: coordToZone(30, 40),
        tolerance: 'adjacent'
      },
      endZone: {
        required: coordToZone(65, 65),
        tolerance: 'same_third'
      }
    },
    directionValidation: {
      required: 'forward',
      angleToleranceDegrees: 45
    },
    tacticalValidation: {
      principle: 'Snabb omställning - exploatera djupled',
      correctPrinciples: [
        'Passa direkt framåt till löpare',
        'Utnyttja oorganiserat försvar',
        'Skapa 1v1 situationer'
      ],
      incorrectPrinciples: [
        'Passa bakåt eller i sidled',
        'Vänta för länge',
        'Ignorera djupledslöpningar'
      ]
    },
    multipleSolutions: {
      primary: {
        zones: { from: coordToZone(30, 40), to: coordToZone(65, 65) },
        score: 100,
        reasoning: 'Blixtrande kontra! Kasper är fri mot mål - perfekt tajming!'
      },
      alternatives: [
        {
          zones: { from: coordToZone(30, 40), to: coordToZone(45, 50) },
          score: 60,
          reasoning: 'För säkert! Djupledpasset till Kasper var mycket bättre.'
        }
      ],
      unacceptable: [
        {
          zones: { from: coordToZone(30, 40), to: coordToZone(25, 30) },
          score: 20,
          reasoning: 'Bakåtpass i kontra? Aldrig! Spela framåt direkt!'
        }
      ]
    }
  },
  
  feedbackSystem: {
    scoreThresholds: {
      perfect: { 
        min: 95, 
        feedback: 'Blixtrande kontra! ⚡ Professionell omställning!', 
        xp: 175 
      },
      great: { 
        min: 80, 
        feedback: 'Bra djupledpass! 🎯 Du såg löparen.', 
        xp: 140 
      },
      good: { 
        min: 60, 
        feedback: 'Funkar, men var modigare framåt!', 
        xp: 105 
      },
      tryAgain: { 
        max: 59, 
        feedback: 'För långsamt! Spela framåt direkt i kontra.', 
        xp: 35,
        hint: 'Kasper springer mot mål - passa till honom!'
      }
    },
    coachingQuotes: {
      success: [
        {
          text: 'Kontraanfall är konsten att straffa motståndaren när de är mest sårbara.',
          author: 'Jose Mourinho',
          context: 'Om timing i kontraattacker'
        }
      ],
      partial: [
        {
          text: 'Bra försök, men våga mer i omställningar.',
          author: 'Jose Mourinho',
          improvement: 'Leta djupledslöpningar först'
        }
      ],
      incorrect: [
        {
          text: 'Efter bollvinst: kolla DIREKT framåt!',
          author: 'Coach',
          hint: 'Har vi löpare? Passa snabbt!'
        }
      ]
    },
    visualHints: {
      showOptimalPath: false,
      showAlternatives: true,
      highlightMistakes: true,
      animateCorrectSolution: true
    },
    adaptiveLearning: {
      repeatSimilarIfFailed: true,
      increaseDifficultyIfMastered: true,
      trackWeaknesses: ['counter_attacking', 'through_ball']
    }
  },
  
  xpRewards: {
    baseXP: 175,
    perfectBonus: 85,
    streakMultiplier: true,
    firstTimeBonus: 45,
    tacticalIQGain: {
      passing: 3,
      attacking: 4,
      positioning: 3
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
        reduceTime: 5,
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
  }
};

// ============================================================================
// EXPORT ALL SMART SCENARIOS
// ============================================================================

export const smartScenarios: Record<string, SmartDrawingScenario> = {
  'scenario_1': scenario_1_smart,
  'scenario_2': scenario_2_smart,
  'scenario_4': scenario_4_smart,
  'scenario_6': scenario_6_smart
};

// Export helper to get smart scenario by ID
export const getSmartScenario = (scenarioId: string): SmartDrawingScenario | null => {
  return smartScenarios[scenarioId] || null;
};

// Export helper to check if scenario has smart version
export const hasSmartVersion = (scenarioId: string): boolean => {
  return scenarioId in smartScenarios;
};

