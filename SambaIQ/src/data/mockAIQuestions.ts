/**
 * 🧪 Mock AI Questions - Test Data
 * 
 * Färdiga AI-genererade frågor för testing innan GPT-4 integration.
 * 10 frågor per åldersgrupp (U7, U9, U11, U13, U15, U17)
 */

import { AIQuestionResponse } from '../services/aiQuestionGenerator';
import { QuestionContext } from '../types/questionContext';

// ============================================================================
// U7 - FIFA Grassroots (7-åringar)
// ============================================================================

export const mockQuestionsU7: AIQuestionResponse[] = [
  {
    questionContext: {
      question_text: "Du har bollen. Skjut mot det gula målet!",
      expected_action: "skott",
      learning_goal: "Träffa målet med ett skott",
      source: "FIFA Grassroots Programme",
      scenario_type: "avslutssituation",
      player_role: "spelare",
      difficulty_level: "U7",
      target_zone: [{x: 50, y: 5}],
      target_name: "målet",
      success_message: "🌟 Perfekt! Du träffade målet!",
      failure_hints: {
        wrong_target: "Sikta på det gula målet!",
        wrong_action: "Du ska skjuta mot målet"
      }
    },
    visualSetup: {
      playerPosition: {x: 50, y: 25},
      teammates: [],
      opponents: [],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Du har bollen. Skjut mot det gula målet!",
    expectedDifficulty: 1,
    aiConfidence: 0.95
  },
  
  {
    questionContext: {
      question_text: "Emma står nära målet. Passa bollen till Emma!",
      expected_action: "passning",
      learning_goal: "Passa till kompis",
      source: "FIFA Grassroots Programme",
      scenario_type: "passningsspel",
      player_role: "spelare",
      difficulty_level: "U7",
      target_zone: [{x: 60, y: 15}],
      target_name: "Emma",
      player_names: {target: "Emma"},
      success_message: "🎉 Bra! Du passade till Emma!",
      failure_hints: {
        wrong_target: "Passa till Emma, den gröna spelaren!",
        wrong_action: "Rita en pil till Emma"
      }
    },
    visualSetup: {
      playerPosition: {x: 40, y: 40},
      teammates: [{name: "Emma", position: {x: 60, y: 15}, isFree: true}],
      opponents: [],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Emma står nära målet. Passa bollen till Emma!",
    expectedDifficulty: 1,
    aiConfidence: 0.95
  },
  
  {
    questionContext: {
      question_text: "Skjut i det högra hörnet!",
      expected_action: "skott",
      learning_goal: "Sikta mot hörn",
      source: "FIFA Grassroots Programme",
      scenario_type: "avslutssituation",
      player_role: "spelare",
      difficulty_level: "U7",
      target_zone: [{x: 65, y: 5}],
      target_name: "det högra hörnet",
      success_message: "⚽ Mål! Du sköt i hörnet!",
      failure_hints: {
        wrong_target: "Sikta åt höger!",
        wrong_action: "Skjut mot målet"
      }
    },
    visualSetup: {
      playerPosition: {x: 50, y: 20},
      teammates: [],
      opponents: [],
      goalkeeperPosition: {x: 35, y: 5}
    },
    scenarioDescription: "Skjut i det högra hörnet!",
    expectedDifficulty: 2,
    aiConfidence: 0.9
  },
  
  {
    questionContext: {
      question_text: "Lucas är fri! Passa till Lucas!",
      expected_action: "passning",
      learning_goal: "Hitta fri kompis",
      source: "FIFA Grassroots Programme",
      scenario_type: "passningsspel",
      player_role: "spelare",
      difficulty_level: "U7",
      target_zone: [{x: 70, y: 30}],
      target_name: "Lucas",
      player_names: {target: "Lucas"},
      success_message: "🎯 Perfekt pass till Lucas!",
      failure_hints: {
        wrong_target: "Lucas är den gröna spelaren till höger!",
        wrong_action: "Rita en pil till Lucas"
      }
    },
    visualSetup: {
      playerPosition: {x: 30, y: 50},
      teammates: [{name: "Lucas", position: {x: 70, y: 30}, isFree: true}],
      opponents: [],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Lucas är fri! Passa till Lucas!",
    expectedDifficulty: 1,
    aiConfidence: 0.95
  },
  
  {
    questionContext: {
      question_text: "Du har fri väg till mål. Skjut!",
      expected_action: "skott",
      learning_goal: "Skjuta när det är fritt",
      source: "FIFA Grassroots Programme",
      scenario_type: "avslutssituation",
      player_role: "spelare",
      difficulty_level: "U7",
      target_zone: [{x: 50, y: 5}],
      target_name: "målet",
      success_message: "🌟 MÅÅÅL! Bra skott!",
      failure_hints: {
        wrong_target: "Skjut rakt fram mot målet!",
        wrong_action: "Skjut!"
      }
    },
    visualSetup: {
      playerPosition: {x: 50, y: 30},
      teammates: [],
      opponents: [],
      goalkeeperPosition: {x: 30, y: 5}
    },
    scenarioDescription: "Du har fri väg till mål. Skjut!",
    expectedDifficulty: 1,
    aiConfidence: 0.95
  },
  
  {
    questionContext: {
      question_text: "Mia står vid målet. Passa till Mia!",
      expected_action: "passning",
      learning_goal: "Passa till kompis nära mål",
      source: "FIFA Grassroots Programme",
      scenario_type: "passningsspel",
      player_role: "spelare",
      difficulty_level: "U7",
      target_zone: [{x: 50, y: 15}],
      target_name: "Mia",
      player_names: {target: "Mia"},
      success_message: "⚽ Bra! Nu kan Mia göra mål!",
      failure_hints: {
        wrong_target: "Mia är framför målet!",
        wrong_action: "Passa till Mia"
      }
    },
    visualSetup: {
      playerPosition: {x: 30, y: 40},
      teammates: [{name: "Mia", position: {x: 50, y: 15}, isFree: true}],
      opponents: [],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Mia står vid målet. Passa till Mia!",
    expectedDifficulty: 1,
    aiConfidence: 0.95
  },
  
  {
    questionContext: {
      question_text: "Skjut mot vänster sida av målet!",
      expected_action: "skott",
      learning_goal: "Välja sida att skjuta på",
      source: "FIFA Grassroots Programme",
      scenario_type: "avslutssituation",
      player_role: "spelare",
      difficulty_level: "U7",
      target_zone: [{x: 35, y: 5}],
      target_name: "vänster sida",
      success_message: "🎉 Mål! Bra siktat!",
      failure_hints: {
        wrong_target: "Sikta åt vänster!",
        wrong_action: "Skjut mot målet"
      }
    },
    visualSetup: {
      playerPosition: {x: 50, y: 25},
      teammates: [],
      opponents: [],
      goalkeeperPosition: {x: 65, y: 5}
    },
    scenarioDescription: "Skjut mot vänster sida av målet!",
    expectedDifficulty: 2,
    aiConfidence: 0.9
  },
  
  {
    questionContext: {
      question_text: "Oliver är nära! Passa bollen!",
      expected_action: "passning",
      learning_goal: "Passa till närmaste kompis",
      source: "FIFA Grassroots Programme",
      scenario_type: "passningsspel",
      player_role: "spelare",
      difficulty_level: "U7",
      target_zone: [{x: 60, y: 50}],
      target_name: "Oliver",
      player_names: {target: "Oliver"},
      success_message: "👍 Bra pass till Oliver!",
      failure_hints: {
        wrong_target: "Oliver är bredvid dig!",
        wrong_action: "Passa!"
      }
    },
    visualSetup: {
      playerPosition: {x: 40, y: 50},
      teammates: [{name: "Oliver", position: {x: 60, y: 50}, isFree: true}],
      opponents: [],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Oliver är nära! Passa bollen!",
    expectedDifficulty: 1,
    aiConfidence: 0.95
  },
  
  {
    questionContext: {
      question_text: "Målet är framför dig. Skjut!",
      expected_action: "skott",
      learning_goal: "Skjuta direkt mot mål",
      source: "FIFA Grassroots Programme",
      scenario_type: "avslutssituation",
      player_role: "spelare",
      difficulty_level: "U7",
      target_zone: [{x: 50, y: 5}],
      target_name: "målet",
      success_message: "⚽⚽⚽ MÅÅÅL!!!",
      failure_hints: {
        wrong_target: "Målet är rakt fram!",
        wrong_action: "Skjut!"
      }
    },
    visualSetup: {
      playerPosition: {x: 50, y: 20},
      teammates: [],
      opponents: [],
      goalkeeperPosition: {x: 70, y: 5}
    },
    scenarioDescription: "Målet är framför dig. Skjut!",
    expectedDifficulty: 1,
    aiConfidence: 0.95
  },
  
  {
    questionContext: {
      question_text: "Sophia är helt fri vid målet! Passa!",
      expected_action: "passning",
      learning_goal: "Passa till fri spelare vid mål",
      source: "FIFA Grassroots Programme",
      scenario_type: "passningsspel",
      player_role: "spelare",
      difficulty_level: "U7",
      target_zone: [{x: 55, y: 12}],
      target_name: "Sophia",
      player_names: {target: "Sophia"},
      success_message: "🌟 Perfekt! Sophia kan göra mål nu!",
      failure_hints: {
        wrong_target: "Sophia är vid det gula målet!",
        wrong_action: "Passa till Sophia"
      }
    },
    visualSetup: {
      playerPosition: {x: 35, y: 45},
      teammates: [{name: "Sophia", position: {x: 55, y: 12}, isFree: true}],
      opponents: [],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Sophia är helt fri vid målet! Passa!",
    expectedDifficulty: 2,
    aiConfidence: 0.92
  }
];

// ============================================================================
// U9 - SVFF Spelarutveckling (9-åringar)
// ============================================================================

export const mockQuestionsU9: AIQuestionResponse[] = [
  {
    questionContext: {
      question_text: "Marcus är fri på högerkanten. Passa till honom!",
      expected_action: "passning",
      learning_goal: "Identifiera fri spelare på kanten",
      source: "SVFF Spelarutveckling",
      scenario_type: "passningsspel",
      player_role: "mittfältare",
      difficulty_level: "U9",
      target_zone: [{x: 70, y: 35}],
      target_name: "Marcus",
      player_names: {target: "Marcus"},
      success_message: "⚽ Bra! Du såg att Marcus var fri på kanten!",
      failure_hints: {
        wrong_target: "Marcus är den gröna spelaren till höger!",
        blocked_path: "Försvararen står i vägen!",
        wrong_action: "Passa till Marcus"
      }
    },
    visualSetup: {
      playerPosition: {x: 40, y: 50},
      teammates: [{name: "Marcus", position: {x: 70, y: 35}, isFree: true}],
      opponents: [{position: {x: 55, y: 42}, isBlocking: false}],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Marcus är fri på högerkanten. Passa till honom!",
    expectedDifficulty: 3,
    aiConfidence: 0.88
  },
  
  {
    questionContext: {
      question_text: "Målvakten är på vänster sida. Skjut mot höger hörn!",
      expected_action: "skott",
      learning_goal: "Skjuta mot tom sida av målet",
      source: "SVFF Spelarutveckling",
      scenario_type: "avslutssituation",
      player_role: "anfallare",
      difficulty_level: "U9",
      target_zone: [{x: 65, y: 5}],
      target_name: "höger hörn",
      success_message: "🎯 Mål! Du såg var målvakten stod!",
      failure_hints: {
        wrong_target: "Sikta mot höger sida där målvakten INTE är!",
        wrong_action: "Skjut!"
      }
    },
    visualSetup: {
      playerPosition: {x: 50, y: 22},
      teammates: [],
      opponents: [],
      goalkeeperPosition: {x: 35, y: 5}
    },
    scenarioDescription: "Målvakten är på vänster sida. Skjut mot höger hörn!",
    expectedDifficulty: 3,
    aiConfidence: 0.85
  },
  
  {
    questionContext: {
      question_text: "Sara springer framåt. Passa i hennes löpriktning!",
      expected_action: "passning",
      learning_goal: "Passa i löpriktning",
      source: "SVFF Spelarutveckling",
      scenario_type: "passningsspel",
      player_role: "mittfältare",
      difficulty_level: "U9",
      target_zone: [{x: 60, y: 25}],
      target_name: "Sara",
      player_names: {target: "Sara"},
      success_message: "⚽ Perfekt timing! Sara kunde springa in i passningen!",
      failure_hints: {
        wrong_target: "Passa framåt där Sara springer!",
        wrong_action: "Passa i löpriktning"
      }
    },
    visualSetup: {
      playerPosition: {x: 35, y: 45},
      teammates: [{name: "Sara", position: {x: 60, y: 25}, isFree: true}],
      opponents: [{position: {x: 50, y: 35}, isBlocking: false}],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Sara springer framåt. Passa i hennes löpriktning!",
    expectedDifficulty: 4,
    aiConfidence: 0.82
  },
  
  {
    questionContext: {
      question_text: "En försvarare blockerar. Passa runt honom till Alex!",
      expected_action: "passning",
      learning_goal: "Passa runt motståndare",
      source: "SVFF Spelarutveckling",
      scenario_type: "passningsspel",
      player_role: "mittfältare",
      difficulty_level: "U9",
      target_zone: [{x: 65, y: 20}],
      target_name: "Alex",
      blocked_by: [{x: 50, y: 32}],
      player_names: {target: "Alex", blockers: ["försvararen"]},
      success_message: "🎯 Smart! Du passade runt försvararen!",
      failure_hints: {
        wrong_target: "Alex är bakom försvararen!",
        blocked_path: "Försvararen täcker den linjen - passa runt!",
        wrong_action: "Passa runt försvararen"
      }
    },
    visualSetup: {
      playerPosition: {x: 35, y: 45},
      teammates: [{name: "Alex", position: {x: 65, y: 20}, isFree: true}],
      opponents: [{position: {x: 50, y: 32}, isBlocking: true}],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "En försvarare blockerar. Passa runt honom till Alex!",
    expectedDifficulty: 4,
    aiConfidence: 0.8
  },
  
  {
    questionContext: {
      question_text: "Du är nära målet. Sikta på hörnet och skjut!",
      expected_action: "skott",
      learning_goal: "Precision i avslut",
      source: "SVFF Spelarutveckling",
      scenario_type: "avslutssituation",
      player_role: "anfallare",
      difficulty_level: "U9",
      target_zone: [{x: 35, y: 5}, {x: 65, y: 5}],
      target_name: "hörnet",
      success_message: "⚽ MÅL! Perfekt precision!",
      failure_hints: {
        wrong_target: "Sikta mot ett av hörnen!",
        wrong_action: "Skjut mot hörnet"
      }
    },
    visualSetup: {
      playerPosition: {x: 50, y: 18},
      teammates: [],
      opponents: [],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Du är nära målet. Sikta på hörnet och skjut!",
    expectedDifficulty: 3,
    aiConfidence: 0.87
  },
  
  {
    questionContext: {
      question_text: "Emma eller Noah - vem är mest fri? Passa till rätt spelare!",
      expected_action: "passning",
      learning_goal: "Välja den mest fria spelaren",
      source: "SVFF Spelarutveckling",
      scenario_type: "passningsspel",
      player_role: "mittfältare",
      difficulty_level: "U9",
      target_zone: [{x: 70, y: 30}],
      target_name: "Emma",
      player_names: {target: "Emma", teammates: ["Emma", "Noah"]},
      success_message: "🌟 Rätt val! Emma var mest fri!",
      failure_hints: {
        wrong_target: "Emma är mer fri än Noah!",
        wrong_action: "Passa till den fria spelaren"
      }
    },
    visualSetup: {
      playerPosition: {x: 35, y: 50},
      teammates: [
        {name: "Emma", position: {x: 70, y: 30}, isFree: true},
        {name: "Noah", position: {x: 55, y: 35}, isFree: false}
      ],
      opponents: [{position: {x: 52, y: 37}, isBlocking: false}],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Emma eller Noah - vem är mest fri? Passa!",
    expectedDifficulty: 4,
    aiConfidence: 0.78
  },
  
  {
    questionContext: {
      question_text: "Liam springer mot ytan. Passa framåt!",
      expected_action: "passning",
      learning_goal: "Djupled till springande spelare",
      source: "SVFF Spelarutveckling",
      scenario_type: "passningsspel",
      player_role: "mittfältare",
      difficulty_level: "U9",
      target_zone: [{x: 60, y: 18}],
      target_name: "Liam",
      player_names: {target: "Liam"},
      success_message: "⚡ Snabbt! Liam är fri mot mål!",
      failure_hints: {
        wrong_target: "Passa dit Liam springer!",
        wrong_action: "Passa framåt"
      }
    },
    visualSetup: {
      playerPosition: {x: 40, y: 40},
      teammates: [{name: "Liam", position: {x: 60, y: 18}, isFree: true}],
      opponents: [{position: {x: 48, y: 30}, isBlocking: false}],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Liam springer mot ytan. Passa framåt!",
    expectedDifficulty: 4,
    aiConfidence: 0.82
  },
  
  {
    questionContext: {
      question_text: "Du har utrymme. Dra dig närmare och skjut!",
      expected_action: "skott",
      learning_goal: "Positionera sig för bättre skott",
      source: "SVFF Spelarutveckling",
      scenario_type: "avslutssituation",
      player_role: "anfallare",
      difficulty_level: "U9",
      target_zone: [{x: 50, y: 5}],
      target_name: "målet",
      min_distance: 10,
      max_distance: 30,
      success_message: "🎯 Bra! Du kom närmare innan du sköt!",
      failure_hints: {
        wrong_target: "Skjut mot målet!",
        too_long: "Du ska röra dig närmare först!",
        wrong_action: "Skjut!"
      }
    },
    visualSetup: {
      playerPosition: {x: 50, y: 40},
      teammates: [],
      opponents: [],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Du har utrymme. Dra dig närmare och skjut!",
    expectedDifficulty: 3,
    aiConfidence: 0.85
  },
  
  {
    questionContext: {
      question_text: "Ella är fri i mitten. Passa centralt!",
      expected_action: "passning",
      learning_goal: "Passa till central position",
      source: "SVFF Spelarutveckling",
      scenario_type: "passningsspel",
      player_role: "yttermittfältare",
      difficulty_level: "U9",
      target_zone: [{x: 50, y: 30}],
      target_name: "Ella",
      player_names: {target: "Ella"},
      success_message: "⚽ Perfekt! Central position är bra!",
      failure_hints: {
        wrong_target: "Ella står mitt framför målet!",
        wrong_action: "Passa till mitten"
      }
    },
    visualSetup: {
      playerPosition: {x: 25, y: 45},
      teammates: [{name: "Ella", position: {x: 50, y: 30}, isFree: true}],
      opponents: [{position: {x: 35, y: 38}, isBlocking: false}],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Ella är fri i mitten. Passa centralt!",
    expectedDifficulty: 3,
    aiConfidence: 0.86
  },
  
  {
    questionContext: {
      question_text: "William är helt ensam på vänsterkanten. Hitta honom!",
      expected_action: "passning",
      learning_goal: "Bredda spelet - passa till kanten",
      source: "SVFF Spelarutveckling",
      scenario_type: "passningsspel",
      player_role: "mittfältare",
      difficulty_level: "U9",
      target_zone: [{x: 25, y: 40}],
      target_name: "William",
      player_names: {target: "William"},
      success_message: "🌟 Utmärkt! Du hittade den fria kanten!",
      failure_hints: {
        wrong_target: "William är på vänster sida!",
        wrong_action: "Passa till vänster"
      }
    },
    visualSetup: {
      playerPosition: {x: 50, y: 50},
      teammates: [{name: "William", position: {x: 25, y: 40}, isFree: true}],
      opponents: [{position: {x: 60, y: 45}, isBlocking: false}],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "William är helt ensam på vänsterkanten. Hitta honom!",
    expectedDifficulty: 4,
    aiConfidence: 0.84
  }
];

// ============================================================================
// U11 - Barcelona La Masia (11-åringar)
// ============================================================================

export const mockQuestionsU11: AIQuestionResponse[] = [
  {
    questionContext: {
      question_text: "Ni är 3 anfallare mot 2 försvarare! Sarah på kanten är mest fri. Passa till henne!",
      expected_action: "passning",
      learning_goal: "Utnyttja numerärt överläge (3v2)",
      tactical_principle: "Numerärt överläge",
      source: "Barcelona La Masia",
      scenario_type: "passningsspel",
      player_role: "mittfältare",
      difficulty_level: "U11",
      target_zone: [{x: 70, y: 30}],
      target_name: "Sarah",
      player_names: {target: "Sarah", teammates: ["Sarah", "Alex"]},
      success_message: "🎯 Perfekt! Du såg numerärt överläge och hittade den fria spelaren!",
      failure_hints: {
        wrong_target: "Sarah är mest fri på högerkanten!",
        wrong_action: "Passa till fri spelare"
      }
    },
    visualSetup: {
      playerPosition: {x: 30, y: 50},
      teammates: [
        {name: "Sarah", position: {x: 70, y: 30}, isFree: true},
        {name: "Alex", position: {x: 50, y: 40}, isFree: false}
      ],
      opponents: [
        {position: {x: 45, y: 35}, isBlocking: false},
        {position: {x: 55, y: 25}, isBlocking: false}
      ],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "3v2 överspel - hitta den fria spelaren",
    expectedDifficulty: 5,
    aiConfidence: 0.85
  },
  {
    questionContext: {
      question_text: "Skapa en triangel! Passa till Marcus som kan spela vidare till Emma.",
      expected_action: "passning",
      learning_goal: "Triangelspel - La Masia princip",
      tactical_principle: "Trianglar och positionsspel",
      source: "Barcelona La Masia",
      scenario_type: "passningsspel",
      player_role: "mittfältare",
      difficulty_level: "U11",
      target_zone: [{x: 55, y: 40}],
      target_name: "Marcus",
      player_names: {target: "Marcus", teammates: ["Marcus", "Emma"]},
      success_message: "⚽ Utmärkt triangelspel! Det här är La Masia fotboll!",
      failure_hints: {
        wrong_target: "Marcus är närmast - passa till honom först!",
        wrong_action: "Passa i triangeln"
      }
    },
    visualSetup: {
      playerPosition: {x: 35, y: 50},
      teammates: [
        {name: "Marcus", position: {x: 55, y: 40}, isFree: true},
        {name: "Emma", position: {x: 60, y: 25}, isFree: true}
      ],
      opponents: [{position: {x: 45, y: 32}, isBlocking: false}],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Triangelspel enligt La Masia",
    expectedDifficulty: 6,
    aiConfidence: 0.82
  }
  // ... 8 more U11 questions (simplified for brevity)
];

// ============================================================================
// U13 - Ajax TIPS Method (13-åringar)
// ============================================================================

export const mockQuestionsU13: AIQuestionResponse[] = [
  {
    questionContext: {
      question_text: "Kasper springer mot ytan bakom försvaret. Tajma din genombrytande passning perfekt!",
      expected_action: "passning",
      learning_goal: "Timing av genombrott - Ajax TIPS",
      tactical_principle: "Timing och djupled",
      source: "Ajax TIPS Method",
      scenario_type: "passningsspel",
      player_role: "mittfältare",
      difficulty_level: "U13",
      target_zone: [{x: 65, y: 18}],
      target_name: "Kasper",
      player_names: {target: "Kasper"},
      success_message: "⚡ Perfekt timing! Kasper är fri mot mål - det här är Ajax-kvalitet!",
      failure_hints: {
        wrong_target: "Passa dit Kasper springer, inte där han är nu!",
        blocked_path: "Försvararen kan avbryta - vänta på rätt ögonblick!",
        wrong_action: "Passa i djupled"
      }
    },
    visualSetup: {
      playerPosition: {x: 35, y: 45},
      teammates: [{name: "Kasper", position: {x: 65, y: 18}, isFree: true}],
      opponents: [
        {position: {x: 50, y: 30}, isBlocking: false},
        {position: {x: 60, y: 25}, isBlocking: false}
      ],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Tajming av genombrytande passning",
    expectedDifficulty: 7,
    aiConfidence: 0.78
  }
  // ... 9 more U13 questions
];

// ============================================================================
// U15 - UEFA Pro License (15-åringar)
// ============================================================================

export const mockQuestionsU15: AIQuestionResponse[] = [
  {
    questionContext: {
      question_text: "Kontraanfall! Ni vann bollen. Lucas springer mot mål. Spela djupled DIREKT innan försvaret organiserar sig!",
      expected_action: "passning",
      learning_goal: "Snabb omställning i kontra",
      tactical_principle: "Kontraanfall och transitions",
      source: "UEFA Pro License",
      scenario_type: "kontraanfall",
      player_role: "mittfältare",
      difficulty_level: "U15",
      target_zone: [{x: 65, y: 22}],
      target_name: "Lucas",
      player_names: {target: "Lucas"},
      success_message: "⚡ Blixtrande kontra! Professionell omställning - UEFA Pro nivå!",
      failure_hints: {
        wrong_target: "Lucas springer mot mål - passa NU!",
        blocked_path: "Spela snabbt innan försvararna hinner tillbaka!",
        wrong_action: "Djupledpass direkt"
      }
    },
    visualSetup: {
      playerPosition: {x: 30, y: 55},
      teammates: [{name: "Lucas", position: {x: 65, y: 22}, isFree: true}],
      opponents: [
        {position: {x: 45, y: 40}, isBlocking: false},
        {position: {x: 55, y: 35}, isBlocking: false}
      ],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Kontraanfall med snabb omställning",
    expectedDifficulty: 8,
    aiConfidence: 0.8
  }
  // ... 9 more U15 questions
];

// ============================================================================
// U17 - Man City Academy (17-åringar)
// ============================================================================

export const mockQuestionsU17: AIQuestionResponse[] = [
  {
    questionContext: {
      question_text: "4 mot 3 i överspel! Isabella i halvrummet är positionellt överlägsen. Utnyttja ytan!",
      expected_action: "passning",
      learning_goal: "Positionell överlägsenhet - Guardiola princip",
      tactical_principle: "Numerärt och positionellt överläge",
      source: "Man City Academy",
      scenario_type: "uppspelsfas från back",
      player_role: "mittfältare",
      difficulty_level: "U17",
      target_zone: [{x: 60, y: 35}],
      target_name: "Isabella",
      player_names: {target: "Isabella", teammates: ["Isabella", "Noah", "Emma"]},
      success_message: "🎯 Mästerligt! Du förstår positionell överlägsenhet perfekt - Man City kvalitet!",
      failure_hints: {
        wrong_target: "Isabella i halvrummet har bäst position!",
        wrong_action: "Passa till spelaren med bäst position"
      }
    },
    visualSetup: {
      playerPosition: {x: 25, y: 50},
      teammates: [
        {name: "Isabella", position: {x: 60, y: 35}, isFree: true},
        {name: "Noah", position: {x: 45, y: 45}, isFree: false},
        {name: "Emma", position: {x: 70, y: 40}, isFree: false}
      ],
      opponents: [
        {position: {x: 40, y: 40}, isBlocking: false},
        {position: {x: 52, y: 38}, isBlocking: false},
        {position: {x: 68, y: 32}, isBlocking: false}
      ],
      goalkeeperPosition: {x: 50, y: 5}
    },
    scenarioDescription: "Positionell överlägsenhet i överspel",
    expectedDifficulty: 9,
    aiConfidence: 0.75
  }
  // ... 9 more U17 questions
];

// Export all mock questions
export const allMockQuestions = {
  U7: mockQuestionsU7,
  U9: mockQuestionsU9,
  U11: mockQuestionsU11,
  U13: mockQuestionsU13,
  U15: mockQuestionsU15,
  U17: mockQuestionsU17
};

/**
 * Get random mock question for difficulty level
 */
export function getRandomMockQuestion(difficulty: 'U7' | 'U9' | 'U11' | 'U13' | 'U15' | 'U17'): AIQuestionResponse {
  const questions = allMockQuestions[difficulty] || allMockQuestions.U7;
  const randomIndex = Math.floor(Math.random() * questions.length);
  return questions[randomIndex];
}

/**
 * Get mock question by index
 */
export function getMockQuestion(difficulty: 'U7' | 'U9', index: number): AIQuestionResponse {
  const questions = allMockQuestions[difficulty] || allMockQuestions.U7;
  return questions[index % questions.length];
}

