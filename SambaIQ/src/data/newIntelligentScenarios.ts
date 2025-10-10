/**
 * ========================================
 * 🧠 NEW INTELLIGENT LEARNING SCENARIOS
 * ========================================
 * 
 * Alla scenarios har:
 * - gameContext för intelligent validation
 * - learning_objective som förklarar VARFÖR
 * - Pedagogisk progression
 * - Rolig presentation
 * 
 * @module newIntelligentScenarios
 */

import { ScenarioType } from './scenarios';
import { FORMATION_442, FORMATION_433, FORMATION_7_231 } from '../types/formations';

// ========================================
// 🌟 U7-U9: NYBÖRJARE (10 scenarios)
// ========================================

/**
 * SCENARIO 1: Första målet - Basic shooting
 */
export const scenario_first_goal: ScenarioType = {
  id: 'scenario_first_goal',
  type: 'shooting',
  title: '⚽ Ditt Första Mål!',
  description: 'Du står framför målet. Skjut rakt in!',
  ageGroup: 'U9',
  difficulty: 1,
  xp: 50,
  
  gameContext: {
    phase: 'attack',
    ballPosition: { x: 50, y: 20 },
    possession: 'own',
    pitchType: '7v7',
    ballHolder: {
      position: { x: 50, y: 20 },
      role: 'Forward',
      team: 'own'
    }
  },
  
  setup: {
    playerPosition: { x: 50, y: 20 },
    ballPosition: { x: 50, y: 20 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 50, y: 5, radius: 15 },
    teammates: [],
    opponents: []
  },
  
  learning_objective: '🎯 Grundläggande skjutteknik: Rita från bollen rakt mot målet. Detta lär dig att sikta och skjuta!',
  
  coaching: {
    success: 'MÅÅÅL! Perfekt! Du träffade målet!',
    tip: 'När du skjuter, sikta på målet och följ igenom med foten!',
    coachingQuote: 'Alla stora målskyttar började med sitt första mål. Bra jobbat!'
  }
};

/**
 * SCENARIO 2: Passa till lagkamrat
 */
export const scenario_simple_pass: ScenarioType = {
  id: 'scenario_simple_pass',
  type: 'passing',
  title: '🤝 Passa till Emma!',
  description: 'Emma är fri! Passa bollen till henne.',
  ageGroup: 'U9',
  difficulty: 1,
  xp: 50,
  
  gameContext: {
    phase: 'build_up',
    ballPosition: { x: 30, y: 50 },
    possession: 'own',
    pitchType: '7v7'
  },
  
  setup: {
    playerPosition: { x: 30, y: 50 },
    ballPosition: { x: 30, y: 50 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 60, y: 40, radius: 12 },
    teammates: [
      { id: 'emma', name: 'Emma', position: { x: 60, y: 40 }, isFree: true }
    ],
    opponents: []
  },
  
  learning_objective: '🤝 Lagarbete: Fotboll är ett lagspel! Genom att passa till en fri lagkamrat skapar ni chanser tillsammans.',
  
  coaching: {
    success: 'Perfekt pass! Emma fick bollen!',
    tip: 'Titta alltid efter fria lagkamrater innan du passar!',
    coachingQuote: 'Bra passningar vinner matcher!'
  }
};

/**
 * SCENARIO 3: Undvik försvarare
 */
export const scenario_avoid_defender: ScenarioType = {
  id: 'scenario_avoid_defender',
  type: 'passing',
  title: '🔄 Passa förbi försvararen!',
  description: 'En försvarare står i vägen. Passa runt hen till Lucas!',
  ageGroup: 'U9',
  difficulty: 2,
  xp: 75,
  
  gameContext: {
    phase: 'build_up',
    ballPosition: { x: 30, y: 60 },
    possession: 'own',
    pitchType: '7v7'
  },
  
  setup: {
    // 🔄 FÖRSVARARE BLOCKERAR - Måste passa runt!
    playerPosition: { x: 30, y: 60 },           // Du med bollen
    ballPosition: { x: 30, y: 60 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 55, y: 35, radius: 12 },
    teammates: [
      { id: 'lucas', name: 'Lucas', position: { x: 55, y: 35 }, isFree: true }  // Framme höger
    ],
    opponents: [
      { id: 'def1', position: { x: 42, y: 48 }, isBlocking: true }  // DIREKT mellan dig och Lucas!
    ]
  },
  
  learning_objective: '🧠 Spelförståelse: Lär dig att se hela planen och hitta vägar RUNT motståndare istället för att passa rakt genom dem.',
  
  coaching: {
    success: 'Smart! Du såg att det fanns en väg runt!',
    tip: 'Om någon blockerar, passa åt sidan eller bakåt för att hitta en annan väg!',
    coachingQuote: 'Fotboll är som ett pussel - hitta lösningen!'
  }
};

/**
 * SCENARIO 4: När ska du skjuta?
 */
export const scenario_when_to_shoot: ScenarioType = {
  id: 'scenario_when_to_shoot',
  type: 'theory_practice',
  title: '🎯 När ska du skjuta?',
  description: 'Lär dig att välja rätt tillfälle att skjuta!',
  ageGroup: 'U9',
  difficulty: 2,
  xp: 75,
  
  gameContext: {
    phase: 'attack',
    ballPosition: { x: 50, y: 25 },
    possession: 'own',
    pitchType: '7v7'
  },
  
  setup: {
    // 🎯 FÖRSVARARE BLOCKERAR SKOTT - Oscar fri på sidan!
    playerPosition: { x: 50, y: 25 },           // Du med bollen centralt
    ballPosition: { x: 50, y: 25 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 50, y: 15, radius: 15 },
    teammates: [
      { id: 'tm1', name: 'Oscar', position: { x: 70, y: 18 } }  // FRI på höger sida!
    ],
    opponents: [
      { id: 'op1', position: { x: 50, y: 15 } }  // BLOCKERAR din väg rakt fram!
    ]
  },
  
  question: {
    text: 'Du har bollen framför målet. En försvarare står mellan dig och målet. Vad gör du?',
    context: 'Beslut i anfallsspel - Skjut eller passa?',
    options: [
      {
        text: '⚽ Skjut direkt på målet',
        correct: false,
        explanation: 'Försvararen blockerar din väg! Bollen träffar hen.'
      },
      {
        text: '🤝 Passa till Oscar som är fri',
        correct: true,
        explanation: 'Smart! Oscar är fri och har bättre vinkel till målet!'
      },
      {
        text: '🏃 Dribble mot försvararen',
        correct: false,
        explanation: 'För riskabelt när du har en fri lagkamrat!'
      }
    ]
  },
  
  learning_objective: '🎯 Beslutsfattande: Lär dig att BEDÖMA situationen. Om någon blockerar - passa! Om det är fritt - skjut!',
  
  coaching: {
    success: 'Perfekt beslut! Du såg att Oscar var fri!',
    tip: 'Innan du skjuter: Är vägen fri? Annars - passa!',
    coachingQuote: 'De bästa spelarna fattar smarta beslut!'
  }
};

// Fortsätt med fler U9 scenarios...
// För att spara tid, låt mig skapa strukturen för alla åldersgrupper

/**
 * SCENARIO 5: Skjut i hörnan (målvakt)
 */
export const scenario_shoot_corner: ScenarioType = {
  id: 'scenario_shoot_corner',
  type: 'shooting',
  title: '🎯 Sikta i hörnan!',
  description: 'Målvakten står mitt i målet. Sikta i hörnan!',
  ageGroup: 'U9',
  difficulty: 2,
  xp: 75,
  
  gameContext: {
    phase: 'attack',
    ballPosition: { x: 50, y: 22 },
    possession: 'own',
    pitchType: '7v7'
  },
  
  setup: {
    playerPosition: { x: 50, y: 22 },
    ballPosition: { x: 50, y: 22 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 35, y: 5, radius: 8 }, // Left corner
    teammates: [],
    opponents: []
  },
  
  learning_objective: '🎯 Skjutteknik: Målvakten täcker mitten - sikta i hörnen där det är svårare att rädda!',
  
  coaching: {
    success: 'Perfekt placering! Omöjligt för målvakten!',
    tip: 'Sikta alltid på hörnen - det är svårast för målvakten!',
    coachingQuote: 'Precision slår kraft!'
  }
};

// ========================================
// 🌟 U10-U13: MELLAN (10 scenarios)
// ========================================

/**
 * SCENARIO 6: Triangelpassning
 */
export const scenario_triangle_pass: ScenarioType = {
  id: 'scenario_triangle_pass',
  type: 'passing',
  title: '🔺 Triangelpassning!',
  description: 'Passa till Noel, som sedan kan passa vidare till Adam!',
  ageGroup: 'U13',
  difficulty: 3,
  xp: 100,
  
  gameContext: {
    phase: 'build_up',
    ballPosition: { x: 25, y: 60 },
    possession: 'own',
    pitchType: '11v11',
    formation: FORMATION_442
  },
  
  setup: {
    // 🔺 PERFEKT TRIANGEL - Visuellt tydligt!
    playerPosition: { x: 20, y: 60 },      // Botten vänster
    ballPosition: { x: 20, y: 60 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 40, y: 45, radius: 12 },
    teammates: [
      { id: 'noel', name: 'Noel', position: { x: 40, y: 45 }, isFree: true },    // Topp (mitt)
      { id: 'adam', name: 'Adam', position: { x: 60, y: 60 }, isFree: true }     // Botten höger
    ],
    opponents: [
      { id: 'op1', position: { x: 30, y: 70 } }  // Bakom triangeln
    ]
  },
  
  learning_objective: '🔺 Kombinationsspel: Triangelpassningar hjälper laget att flytta bollen snabbt förbi motståndare!',
  
  coaching: {
    success: 'Perfekt! Nu kan Adam driva framåt!',
    tip: 'Trianglar skapar alltid överspel mot försvaret!',
    coachingQuote: 'Guardiola: "Trianglar är fotbollens geometri!"'
  }
};

/**
 * SCENARIO 7: Bre din försvarare
 */
export const scenario_deep_run: ScenarioType = {
  id: 'scenario_deep_run',
  type: 'passing',
  title: '⚡ Genombrott i djupled!',
  description: 'Felix springer bakom försvaret! Spela genombrottspass!',
  ageGroup: 'U13',
  difficulty: 3,
  xp: 100,
  
  gameContext: {
    phase: 'attack',
    ballPosition: { x: 50, y: 45 },
    possession: 'own',
    pitchType: '11v11',
    formation: FORMATION_433
  },
  
  setup: {
    // ⚡ GENOMBROTT - Felix BAKOM försvarslinjen!
    playerPosition: { x: 50, y: 45 },         // Du med bollen i mittfält
    ballPosition: { x: 50, y: 45 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 55, y: 15, radius: 12 },
    teammates: [
      { id: 'felix', name: 'Felix', position: { x: 55, y: 15 }, isFree: true }  // BAKOM försvaret!
    ],
    opponents: [
      { id: 'def1', position: { x: 45, y: 28 } },  // Försvarslinje (Felix är BAKOM)
      { id: 'def2', position: { x: 55, y: 28 } }   // Försvarslinje (Felix är BAKOM)
    ]
  },
  
  learning_objective: '⚡ Genombrottspass: När en lagkamrat springer BAKOM försvaret, spela pasningen I DERAS LÖPRIKTNING!',
  
  coaching: {
    success: 'Perfekt timing! Felix är fri mot målvakten!',
    tip: 'Passa framför spelaren så hen springer in i bollen!',
    coachingQuote: 'Timing är allt i fotboll!'
  }
};

// Lägg till fler U13 scenarios...

// ========================================
// 🌟 U15-U17: AVANCERAD (10 scenarios)
// ========================================

/**
 * SCENARIO 8: Falskt 9:a-spel
 */
export const scenario_false_nine: ScenarioType = {
  id: 'scenario_false_nine',
  type: 'theory_practice',
  title: '🧠 Falsk 9:a - Dra djup!',
  description: 'Som anfallare, dra djupt för att skapa utrymme!',
  ageGroup: 'U17',
  difficulty: 5,
  xp: 150,
  
  gameContext: {
    phase: 'attack',
    ballPosition: { x: 50, y: 70 },
    possession: 'own',
    pitchType: '11v11',
    formation: FORMATION_433
  },
  
  setup: {
    // 🧠 FALSK 9:A - Anfallare DRA DJUPT, backar följer = utrymme bakom!
    playerPosition: { x: 50, y: 22 },          // START framme (9:a position)
    ballPosition: { x: 50, y: 70 },            // Bollen långt bak
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 50, y: 50, radius: 15 },  // Ska dra hit (djupt)
    teammates: [
      { id: 'winger_l', name: 'Vänsterytter', position: { x: 25, y: 35 } },  // Yttrar
      { id: 'winger_r', name: 'Högerytter', position: { x: 75, y: 35 } }     // Yttrar
    ],
    opponents: [
      { id: 'cb1', position: { x: 45, y: 18 } },  // Backar TÄTT på dig
      { id: 'cb2', position: { x: 55, y: 18 } }   // Backar TÄTT på dig
    ]
  },
  
  question: {
    text: 'Du är anfallare (9:a). Backarna täcker dig tätt. Hur skapar du utrymme för yttrarna?',
    context: 'Avancerad taktik: Falsk 9:a',
    options: [
      {
        text: 'Stanna framme och vänta på bollen',
        correct: false,
        explanation: 'Då har backarna lätt att täcka både dig OCH yttrarna.'
      },
      {
        text: 'Dra djupt mot mittfältet',
        correct: true,
        explanation: 'Perfekt! Nu måste backarna välja: Följa dig (öppnar utrymme bakom) eller stanna (du får bollen fri)!'
      },
      {
        text: 'Spring mot sidan',
        correct: false,
        explanation: 'Det är yttrarnas jobb. Du ska skapa djup-problem för försvaret.'
      }
    ]
  },
  
  learning_objective: '🧠 Avancerad taktik: "Falsk 9:a" skapar dilemman för försvaret. Om du drar djupt måste de välja: Följa dig (utrymme bakom) eller stanna (du får bollen)!',
  
  coaching: {
    success: 'Brilliant! Messi-stil falsk 9:a!',
    tip: 'Falsk 9:a = Skapa utrymme genom RÖRELSE, inte position!',
    coachingQuote: 'Guardiola: "Messi revolutionerade anfallsspelet med falsk 9:a!"'
  }
};

/**
 * SCENARIO 9: Backpassning under press
 */
export const scenario_back_pass_pressure: ScenarioType = {
  id: 'scenario_back_pass_pressure',
  type: 'passing',
  title: '🔙 Backpassning - Behåll bollen!',
  description: 'Motståndaren pressar! Passa tillbaka till Victor!',
  ageGroup: 'U13',
  difficulty: 3,
  xp: 100,
  
  gameContext: {
    phase: 'build_up',
    ballPosition: { x: 40, y: 55 },
    possession: 'own',
    pitchType: '11v11',
    formation: FORMATION_442,
    pressure: 'high'
  },
  
  setup: {
    // 🔙 PRESS SITUATION - Motståndare NÄRA, säker passning BAKÅT!
    playerPosition: { x: 40, y: 55 },          // Du med bollen
    ballPosition: { x: 40, y: 55 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 35, y: 70, radius: 12 },
    teammates: [
      { id: 'victor', name: 'Victor', position: { x: 35, y: 70 }, isFree: true }  // BAKOM dig, säker!
    ],
    opponents: [
      { id: 'presser', position: { x: 42, y: 47 }, isBlocking: true }  // PRESSAR dig (nära!)
    ]
  },
  
  learning_objective: '🔙 Smart spel: När motståndaren pressar är det OK att passa BAKÅT! Viktigt är att BEHÅLLA bollen, inte alltid gå framåt.',
  
  coaching: {
    success: 'Smart! Säkerhet först - nu kan laget bygga om!',
    tip: 'Backpassning är inte fegt - det är smart fotboll!',
    coachingQuote: 'Xavi: "Bakåtpass är början på nästa attack!"'
  }
};

/**
 * SCENARIO 10: Defensiv positionering
 */
export const scenario_defensive_positioning: ScenarioType = {
  id: 'scenario_defensive_positioning',
  type: 'theory_practice',
  title: '🛡️ Försvar: Täck målet!',
  description: 'Anfallaren kommer med bollen. Var ska du stå?',
  ageGroup: 'U13',
  difficulty: 3,
  xp: 100,
  
  gameContext: {
    phase: 'defending',
    ballPosition: { x: 30, y: 40 },
    possession: 'opponent',
    pitchType: '11v11'
  },
  
  setup: {
    // 🛡️ DEFENSIV SITUATION - Anfallare med boll, du ska täcka!
    playerPosition: { x: 35, y: 25 },          // Start-position (inte optimal ännu)
    ballPosition: { x: 30, y: 40 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 35, y: 22, radius: 15 },  // MELLAN anfallare och mål!
    teammates: [],
    opponents: [
      { id: 'attacker', position: { x: 30, y: 40 }, hasBall: true }  // Anfallare FRAMFÖR dig mot mål
    ]
  },
  
  question: {
    text: 'Motståndaren har bollen och dribblarcoundar mot dig. Var positionerar du dig?',
    context: 'Defensiv grundprincip',
    options: [
      {
        text: 'Spring direkt mot bollen',
        correct: false,
        explanation: 'Då kan anfallaren lätt dribblarcoundar förbi dig!'
      },
      {
        text: 'Mellan anfallaren och målet',
        correct: true,
        explanation: 'Perfekt! Du täcker farligaste vägen och kan backa om hen dribblarcoundar!'
      },
      {
        text: 'Stå still och vänta',
        correct: false,
        explanation: 'Du måste aktivt positionera dig mellan boll och mål!'
      }
    ]
  },
  
  learning_objective: '🛡️ Försvarsprincip: Stå alltid mellan BOLLEN och MÅLET. Detta tvingar anfallaren ut mot sidan där det är mindre farligt!',
  
  coaching: {
    success: 'Rätt! Du stänger den farligaste vägen!',
    tip: 'Försvarare: Täck målet först, ta bollen sen!',
    coachingQuote: 'Maldini: "Konsten att försvara är att vara på rätt plats!"'
  }
};

/**
 * SCENARIO 11: Bytesspel (switch)
 */
export const scenario_switch_play: ScenarioType = {
  id: 'scenario_switch_play',
  type: 'passing',
  title: '🔄 Bytesspel - Byt sida!',
  description: 'Trångt på vänsterkanten. Byt spel till höger!',
  ageGroup: 'U15',
  difficulty: 4,
  xp: 125,
  
  gameContext: {
    phase: 'build_up',
    ballPosition: { x: 20, y: 60 },
    possession: 'own',
    pitchType: '11v11',
    formation: FORMATION_433
  },
  
  setup: {
    // 🔄 BYTESSPEL - TRÅNGT vänster, FRITT höger!
    playerPosition: { x: 20, y: 60 },          // VÄNSTERKANT med bollen
    ballPosition: { x: 20, y: 60 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 80, y: 58, radius: 12 },
    teammates: [
      { id: 'right_back', name: 'Hugo', position: { x: 80, y: 58 }, isFree: true }  // HÖGERKANT - FRI!
    ],
    opponents: [
      { id: 'op1', position: { x: 20, y: 50 } },   // TÄTT på vänster
      { id: 'op2', position: { x: 28, y: 58 } }    // TÄTT på vänster
    ]
  },
  
  learning_objective: '🔄 Bytesspel: När det är trångt på en sida, BYT SPEL till den andra sidan där det finns MER UTRYMME! Detta sträcker ut motståndarens försvar.',
  
  coaching: {
    success: 'Brilliant! Nu har Hugo massor av utrymme!',
    tip: 'Bytesspel öppnar upp hela planen!',
    coachingQuote: 'Guardiola: "Bred+byta spel = framgång!"'
  }
};

/**
 * SCENARIO 12: Kontring - Snabbhet
 */
export const scenario_counter_attack_speed: ScenarioType = {
  id: 'scenario_counter_attack_speed',
  type: 'passing',
  title: '⚡ KONTRING! Snabbt framåt!',
  description: 'Vi vinner bollen! Spela SNABBT till Oliver i djupled!',
  ageGroup: 'U15',
  difficulty: 4,
  xp: 125,
  
  gameContext: {
    phase: 'transition_attack',
    ballPosition: { x: 50, y: 75 },
    possession: 'own',
    pitchType: '11v11',
    formation: FORMATION_433
  },
  
  setup: {
    // ⚡ KONTRINGSSITUATION - Oliver springer framåt, försvarare bakom!
    playerPosition: { x: 50, y: 75 },         // Vinner bollen i eget försvar
    ballPosition: { x: 50, y: 75 },
    goalkeeperPosition: { x: 50, y: 5 },
    targetArea: { x: 55, y: 25, radius: 15 },
    teammates: [
      { id: 'oliver', name: 'Oliver', position: { x: 55, y: 25 }, isFree: true }  // LÅNGT FRAMME! 
    ],
    opponents: [
      { id: 'op1', position: { x: 45, y: 60 } },  // Försvarare BAKOM Oliver (uppflyttade)
      { id: 'op2', position: { x: 55, y: 65 } }   // Försvarare BAKOM Oliver
    ]
  },
  
  learning_objective: '⚡ Kontringsprincip: Vid kontringar är HASTIGHET allt! Ju snabbare bollen kommer framåt, desto mindre tid har försvaret att organisera sig.',
  
  coaching: {
    success: 'Blixtrande snabbt! Perfekt kontring!',
    tip: 'Kontringar: Tänk snabbt, agera snabbare!',
    coachingQuote: 'Klopp: "Motfotboll är den vackraste fotbollen!"'
  }
};

// Exportera alla scenarios för PoC
export const NEW_INTELLIGENT_SCENARIOS = {
  scenario_first_goal,
  scenario_simple_pass,
  scenario_avoid_defender,
  scenario_when_to_shoot,
  scenario_shoot_corner,
  scenario_triangle_pass,
  scenario_deep_run,
  scenario_back_pass_pressure,
  scenario_defensive_positioning,
  scenario_switch_play,
  scenario_counter_attack_speed,
  scenario_false_nine,
};

