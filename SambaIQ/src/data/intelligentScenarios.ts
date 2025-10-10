/**
 * ⚽ INTELLIGENT SCENARIOS
 * 
 * Avancerade scenarier som använder det intelligenta pitch-systemet
 * för kontextmedveten validering och feedback.
 * 
 * Dessa scenarios testar:
 * - Taktisk förståelse i olika spellägen
 * - Positionering baserat på roll
 * - Spelförståelse i specifika situationer (hörnor, kontring, etc)
 * 
 * @module intelligentScenarios
 */

import { ScenarioType } from './scenarios';
import { FORMATION_442, FORMATION_433, FORMATION_7_231 } from '../types/formations';

/**
 * ========================================
 * SITUATION 1: HÖRNA - DÖD BOLL ATTACK
 * ========================================
 * 
 * LÄGE: Du har hörna från höger. Var ska du positionera dig?
 * ROLL: Mittback (CB)
 * SVAR: I straffområdet, nära första eller andra stolpen
 */
export const scenario_corner_attack: ScenarioType = {
  id: 'scenario_corner_attack',
  type: 'theory_practice',
  title: '⚽ Hörna - Var ska du vara?',
  description: 'Lär dig var du ska positionera dig vid hörnspark för att utnyttja numerärt överläge.',
  level: 3,
  xp: 35,
  difficulty: 'advanced',
  ageGroup: 'U13',
  
  // Intelligent context
  gameContext: {
    phase: 'set_piece',
    ballPosition: { x: 95, y: 10 },
    possession: 'own',
    formation: FORMATION_442,
    pitchType: '11v11'
  },
  
  setup: {
    playerPosition: { x: 50, y: 70 },  // Startar i mitten av planen
    goalkeeperPosition: { x: 50, y: 95 },
    ballPosition: { x: 95, y: 10 },     // Hörna höger
    
    teammates: [
      { id: 'tm_1', position: { x: 95, y: 12 }, name: 'Oscar' },  // Hörntagare
      { id: 'tm_2', position: { x: 45, y: 15 }, name: 'Emil' },   // I boxen
      { id: 'tm_3', position: { x: 55, y: 18 }, name: 'Lucas' },  // I boxen
    ],
    
    opponents: [
      { id: 'op_1', position: { x: 50, y: 5 }, name: 'Målvakt' },
      { id: 'op_2', position: { x: 40, y: 12 }, name: 'Försvarare' },
      { id: 'op_3', position: { x: 60, y: 12 }, name: 'Försvarare' },
    ],
    
    targetArea: { x: 50, y: 15, radius: 12 },  // Straffområdet
  },
  
  question: {
    text: 'Du har hörna från höger. Var ska du som mittback positionera dig?',
    context: 'Vid hörnspark ska backar ofta gå upp i straffområdet för att vara hotfulla i luftduellerna.',
    options: [
      {
        text: 'Stanna kvar i mitten av planen för att täcka kontringar',
        correct: false,
        explanation: 'Vid hörna kan en back gå upp. En annan back kan täcka kontringen.'
      },
      {
        text: 'Gå upp i straffområdet nära stolpen',
        correct: true,
        explanation: 'Rätt! Som lång spelare är du farlig i luften och ska attackera inlägget.'
      },
      {
        text: 'Stå utanför straffområdet och vänta på returer',
        correct: false,
        explanation: 'Det kan vara en strategi, men oftast vill du utnyttja din längd inne i boxen.'
      }
    ]
  },
  
  coaching: {
    success: 'Perfekt! Du förstår hur man utnyttjar numerärt överläge vid död boll.',
    tip: 'Vid hörna: Tänk på att attackera bollen och timing på hoppet!',
    coachingQuote: 'Död boll är matchavgörande. Var organiserad och modig.'
  }
};

/**
 * ========================================
 * SITUATION 2: KONTRING - SNABB ÖVERGÅNG
 * ========================================
 * 
 * LÄGE: Du vinner bollen i eget försvar. Motståndaren är uppflyttad.
 * ROLL: Mittfältare (CM)
 * SVAR: Spela snabbt framåt till anfallare i djupled
 */
export const scenario_counter_attack: ScenarioType = {
  id: 'scenario_counter_attack',
  type: 'passing',
  title: '⚡ Kontring - Snabbt framåt!',
  description: 'Vinn bollen och spela snabbt framåt i djupled innan försvaret hinner tillbaka!',
  level: 4,
  xp: 40,
  difficulty: 'advanced',
  ageGroup: 'U15',
  
  gameContext: {
    phase: 'transition_attack',
    ballPosition: { x: 50, y: 75 },
    possession: 'own',
    formation: FORMATION_433,
    pitchType: '11v11'
  },
  
  setup: {
    playerPosition: { x: 50, y: 75 },      // Du har just vunnit bollen
    goalkeeperPosition: { x: 50, y: 95 },
    ballPosition: { x: 50, y: 75 },
    
    teammates: [
      { id: 'tm_1', position: { x: 50, y: 22 }, name: 'Marcus' },  // Anfallare i djupled!
      { id: 'tm_2', position: { x: 25, y: 45 }, name: 'Simon' },   // Yttermittfältare
      { id: 'tm_3', position: { x: 45, y: 82 }, name: 'Erik' },    // Back bakom dig
    ],
    
    opponents: [
      { id: 'op_1', position: { x: 50, y: 5 }, name: 'Målvakt' },
      { id: 'op_2', position: { x: 50, y: 40 }, name: 'Back' },    // Inte hunnit tillbaka
      { id: 'op_3', position: { x: 35, y: 55 }, name: 'Mittfältare' },
    ],
    
    targetArea: { x: 50, y: 22, radius: 8 },  // Marcus i djupled!
  },
  
  coaching: {
    success: 'Raketstart! Du såg djupleden och spelade snabbt. Klassisk kontring!',
    tip: 'Vid kontring: Se vem som är fri och spela framåt SNABBT innan försvaret hinner tillbaka.',
    coachingQuote: 'Kontringen börjar när du vinner bollen. Tänk framåt!'
  }
};

/**
 * ========================================
 * SITUATION 3: PRESSING - HÖGT TRYCK
 * ========================================
 * 
 * LÄGE: Motståndaren har boll i eget försvar under tryck.
 * ROLL: Anfallare (ST)
 * SVAR: Täck passningslinjen till mittfältaren
 */
export const scenario_pressing: ScenarioType = {
  id: 'scenario_pressing',
  type: 'theory_practice',
  title: '🔥 Pressing - Täck passningslinjen!',
  description: 'Pressa motståndaren och stäng farliga passningslinjer för att tvinga fram fel.',
  level: 4,
  xp: 40,
  difficulty: 'advanced',
  ageGroup: 'U15',
  
  gameContext: {
    phase: 'pressing',
    ballPosition: { x: 60, y: 85 },
    possession: 'opponent',
    formation: FORMATION_433,
    pitchType: '11v11'
  },
  
  setup: {
    playerPosition: { x: 50, y: 75 },      // Du pressar
    goalkeeperPosition: { x: 50, y: 95 },
    ballPosition: { x: 60, y: 85 },        // Motståndaren har bollen
    
    teammates: [
      { id: 'tm_1', position: { x: 20, y: 75 }, name: 'Noel' },    // Vänster forward
      { id: 'tm_2', position: { x: 50, y: 60 }, name: 'Adam' },    // Mittfältare
      { id: 'tm_3', position: { x: 45, y: 55 }, name: 'Oliver' },  // Mittfältare
    ],
    
    opponents: [
      { id: 'op_1', position: { x: 50, y: 95 }, name: 'Målvakt' },
      { id: 'op_2', position: { x: 60, y: 85 }, name: 'Back (boll)' }, // HAR BOLLEN
      { id: 'op_3', position: { x: 50, y: 70 }, name: 'Mittfältare' }, // Fri passning!
    ],
    
    targetArea: { x: 55, y: 78, radius: 10 },  // Blockera linjen till mittfältaren
  },
  
  question: {
    text: 'Motståndaren har bollen nära sitt eget mål. Var ska du positionera dig för att stänga farliga passningar?',
    context: 'Vid pressing är målet att begränsa motståndarens alternativ genom att täcka passningslinjer.',
    options: [
      {
        text: 'Springa rakt mot bollen',
        correct: false,
        explanation: 'Nej, då kan motståndaren enkelt passa förbi dig.'
      },
      {
        text: 'Stå mellan bollen och den fria mittfältaren',
        correct: true,
        explanation: 'Rätt! Du stänger den farligaste passningslinjen och tvingar motståndaren till sämre alternativ.'
      },
      {
        text: 'Stanna kvar vid mittlinjen',
        correct: false,
        explanation: 'Nej, då pressar du inte alls och motståndaren får för mycket tid.'
      }
    ]
  },
  
  coaching: {
    success: 'Grymt! Du stängde passningslinjen och tvingade motståndaren till ett fel.',
    tip: 'Vid pressing: Styr motståndaren mot sidan och stäng farliga passningar.',
    coachingQuote: 'Pressing handlar om att ta bort alternativ, inte bara springa.'
  }
};

/**
 * ========================================
 * SITUATION 4: 2v1 - NUMERÄRT ÖVERLÄGE
 * ========================================
 * 
 * LÄGE: Du och en lagkamrat mot en försvarare.
 * ROLL: Yttermittfältare (W)
 * SVAR: Dra försvararen och passa till lagkamraten i fri position
 */
export const scenario_2v1_overload: ScenarioType = {
  id: 'scenario_2v1_overload',
  type: 'passing',
  title: '👥 2 mot 1 - Utnyttja överläget!',
  description: 'Du och en lagkamrat mot en försvarare. Dra försvararen och passa till den fria!',
  level: 3,
  xp: 35,
  difficulty: 'medium',
  ageGroup: 'U13',
  
  gameContext: {
    phase: 'attack',
    ballPosition: { x: 25, y: 35 },
    possession: 'own',
    formation: FORMATION_433,
    pitchType: '11v11'
  },
  
  setup: {
    playerPosition: { x: 25, y: 35 },      // Du har bollen på kanten
    goalkeeperPosition: { x: 50, y: 95 },
    ballPosition: { x: 25, y: 35 },
    
    teammates: [
      { id: 'tm_1', position: { x: 45, y: 25 }, name: 'Viktor' },  // Anfallare FRI!
      { id: 'tm_2', position: { x: 50, y: 55 }, name: 'Filip' },   // Mittfältare bakom
      { id: 'tm_3', position: { x: 30, y: 80 }, name: 'Linus' },   // Back
    ],
    
    opponents: [
      { id: 'op_1', position: { x: 50, y: 5 }, name: 'Målvakt' },
      { id: 'op_2', position: { x: 35, y: 30 }, name: 'Back' },    // Ensam försvarare
      { id: 'op_3', position: { x: 60, y: 45 }, name: 'Mittfältare' }, // Långt bort
    ],
    
    targetArea: { x: 45, y: 25, radius: 8 },  // Passa till Viktor!
  },
  
  coaching: {
    success: 'Snyggt! Du drog försvararen och hittade lagkamraten. Klassisk 2 mot 1!',
    tip: 'Vid numerärt överläge: Dra försvararen mot dig och passa till den fria spelaren.',
    coachingQuote: 'Fotboll är enkelt när man spelar ihop. Utnyttja överlägen!'
  }
};

/**
 * ========================================
 * SITUATION 5: DEFENSIV 1v1 - TÄCK DJUPLED
 * ========================================
 * 
 * LÄGE: Anfallare får bollen och vänder. Täck djupleden!
 * ROLL: Mittback (CB)
 * SVAR: Backa och täck utrymmet bakom dig
 */
export const scenario_defensive_1v1: ScenarioType = {
  id: 'scenario_defensive_1v1',
  type: 'theory_practice',
  title: '🛡️ Defensiv 1v1 - Täck djupled',
  description: 'Anfallaren får bollen och vänder. Backa och täck utrymmet bakom dig!',
  level: 4,
  xp: 40,
  difficulty: 'advanced',
  ageGroup: 'U15',
  
  gameContext: {
    phase: 'defending',
    ballPosition: { x: 50, y: 40 },
    possession: 'opponent',
    formation: FORMATION_442,
    pitchType: '11v11'
  },
  
  setup: {
    playerPosition: { x: 50, y: 55 },      // Mittback
    goalkeeperPosition: { x: 50, y: 95 },
    ballPosition: { x: 50, y: 40 },        // Motståndaren har bollen
    
    teammates: [
      { id: 'tm_1', position: { x: 35, y: 60 }, name: 'David' },   // Andra backen
      { id: 'tm_2', position: { x: 50, y: 70 }, name: 'Elias' },   // Mittfältare
      { id: 'tm_3', position: { x: 30, y: 80 }, name: 'Gustav' },  // Ytterback
    ],
    
    opponents: [
      { id: 'op_1', position: { x: 50, y: 5 }, name: 'Målvakt' },
      { id: 'op_2', position: { x: 50, y: 40 }, name: 'Anfallare (boll)' }, // HAR BOLLEN
      { id: 'op_3', position: { x: 70, y: 45 }, name: 'Yttermittfältare' },
    ],
    
    targetArea: { x: 50, y: 72, radius: 10 },  // Backa och täck utrymmet
  },
  
  question: {
    text: 'Anfallaren får bollen och vänder mot dig. Vad ska du göra som mittback?',
    context: 'I defensiv 1v1 är det viktigaste att täcka djupleden bakom dig och inte låta anfallaren komma fri mot mål.',
    options: [
      {
        text: 'Anfalla direkt och försöka ta bollen',
        correct: false,
        explanation: 'Nej, då riskerar du att anfallaren dribblarcoundar dig och får fri väg mot mål.'
      },
      {
        text: 'Backa och täck utrymmet bakom dig',
        correct: true,
        explanation: 'Rätt! Du stänger djupleden och tvingar anfallaren att spela framför dig eller ut mot sidan.'
      },
      {
        text: 'Stå still och vänta',
        correct: false,
        explanation: 'Nej, då ger du anfallaren för mycket tid att accelerera mot dig.'
      }
    ]
  },
  
  coaching: {
    success: 'Rätt tänkt! Du täckte djupleden och tvingade anfallaren att spela framför dig.',
    tip: 'I defensiv 1v1: Backa och håll avståndet. Tvinga motståndaren ut mot sidan.',
    coachingQuote: 'Försvara rummet bakom dig först. Sen kan du utmana bollen.'
  }
};

/**
 * ========================================
 * SITUATION 6: BYTESSPEL - BYT SPELSIDE
 * ========================================
 * 
 * LÄGE: Trångt på vänsterkanten. Byt till högerkanten!
 * ROLL: Mittfältare (CM)
 * SVAR: Lång passning till högerkanten
 */
export const scenario_switch_play: ScenarioType = {
  id: 'scenario_switch_play',
  type: 'passing',
  title: '🔄 Bytesspel - Byt spelside',
  description: 'Det är trångt på vänsterkanten. Byt spel till den fria högerkanten!',
  level: 4,
  xp: 40,
  difficulty: 'advanced',
  ageGroup: 'U15',
  
  gameContext: {
    phase: 'build_up',
    ballPosition: { x: 20, y: 60 },
    possession: 'own',
    formation: FORMATION_433,
    pitchType: '11v11'
  },
  
  setup: {
    playerPosition: { x: 35, y: 60 },      // Central mittfältare
    goalkeeperPosition: { x: 50, y: 95 },
    ballPosition: { x: 35, y: 60 },
    
    teammates: [
      { id: 'tm_1', position: { x: 85, y: 55 }, name: 'William' }, // FRI på högerkanten!
      { id: 'tm_2', position: { x: 15, y: 65 }, name: 'Hugo' },    // Trångt på vänster
      { id: 'tm_3', position: { x: 50, y: 70 }, name: 'Theo' },    // Mittfältare
    ],
    
    opponents: [
      { id: 'op_1', position: { x: 50, y: 5 }, name: 'Målvakt' },
      { id: 'op_2', position: { x: 20, y: 55 }, name: 'Mittfältare' }, // Täcker vänster
      { id: 'op_3', position: { x: 25, y: 65 }, name: 'Back' },        // Täcker vänster
      { id: 'op_4', position: { x: 50, y: 50 }, name: 'Mittfältare' },
    ],
    
    targetArea: { x: 85, y: 55, radius: 8 },  // Byt till William på höger!
  },
  
  coaching: {
    success: 'Snyggt bytesspel! Du såg att högersidan var fri och bytte spelside.',
    tip: 'Bytesspel: När det är trångt på en sida, byt till den fria sidan.',
    coachingQuote: 'Fotboll spelas där utrymmet är. Hitta de fria ytorna!'
  }
};

/**
 * ========================================
 * SITUATION 7: FRISPARK - DÖD BOLL 25M
 * ========================================
 * 
 * LÄGE: Frispark 25 meter från mål, centralt.
 * ROLL: Frisparkstagare
 * SVAR: Skjut på mål eller passa kort till lagkamrat
 */
export const scenario_free_kick: ScenarioType = {
  id: 'scenario_free_kick',
  type: 'shooting',
  title: '⚽ Frispark - 25 meter',
  description: 'Frispark 25 meter från mål, centralt. Skjut på mål eller passa kort!',
  level: 4,
  xp: 45,
  difficulty: 'advanced',
  ageGroup: 'U15',
  
  gameContext: {
    phase: 'set_piece',
    ballPosition: { x: 50, y: 30 },
    possession: 'own',
    formation: FORMATION_433,
    pitchType: '11v11'
  },
  
  setup: {
    playerPosition: { x: 50, y: 30 },      // Vid bollen
    goalkeeperPosition: { x: 50, y: 95 },
    ballPosition: { x: 50, y: 30 },
    
    teammates: [
      { id: 'tm_1', position: { x: 45, y: 20 }, name: 'Isak' },    // I muren/boxen
      { id: 'tm_2', position: { x: 55, y: 18 }, name: 'Noah' },    // I boxen
      { id: 'tm_3', position: { x: 45, y: 35 }, name: 'Leo' },     // Kort passning?
    ],
    
    opponents: [
      { id: 'op_1', position: { x: 50, y: 5 }, name: 'Målvakt' },
      { id: 'op_2', position: { x: 45, y: 22 }, name: 'Mur' },
      { id: 'op_3', position: { x: 50, y: 22 }, name: 'Mur' },
      { id: 'op_4', position: { x: 55, y: 22 }, name: 'Mur' },
    ],
    
    targetArea: { x: 50, y: 5, radius: 15 },  // Mål!
  },
  
  coaching: {
    success: 'Snyggt skott eller smart passning! Du visste vad du skulle göra.',
    tip: 'Frisparkar: Träna på teknik och bestäm i förväg vad du ska göra.',
    coachingQuote: 'Död boll kräver teknik och mod. Var beslutsam!'
  }
};

/**
 * ========================================
 * 7-MANNA: UNGDOMSSITUATION - GRÄNSÖVERSKRIDANDE
 * ========================================
 */
export const scenario_7v7_through_ball: ScenarioType = {
  id: 'scenario_7v7_through_ball',
  type: 'passing',
  title: '⚽ Genombrott (7-manna)',
  description: 'Spela genombrott till anfallaren bakom försvaret! Perfekt för 7-manna.',
  level: 2,
  xp: 25,
  difficulty: 'medium',
  ageGroup: 'U9',
  
  gameContext: {
    phase: 'attack',
    ballPosition: { x: 50, y: 50 },
    possession: 'own',
    formation: FORMATION_7_231,
    pitchType: '7v7'
  },
  
  setup: {
    playerPosition: { x: 50, y: 50 },      // Mittfältare med boll
    goalkeeperPosition: { x: 50, y: 92 },
    ballPosition: { x: 50, y: 50 },
    
    teammates: [
      { id: 'tm_1', position: { x: 50, y: 25 }, name: 'Axel' },    // Anfallare i djupled!
      { id: 'tm_2', position: { x: 30, y: 55 }, name: 'Emil' },    // Vänster
      { id: 'tm_3', position: { x: 40, y: 75 }, name: 'Liam' },    // Back
    ],
    
    opponents: [
      { id: 'op_1', position: { x: 50, y: 8 }, name: 'Målvakt' },
      { id: 'op_2', position: { x: 50, y: 35 }, name: 'Back' },
      { id: 'op_3', position: { x: 35, y: 45 }, name: 'Mittfältare' },
    ],
    
    targetArea: { x: 50, y: 25, radius: 8 },  // Genombrott till Axel!
  },
  
  coaching: {
    success: 'Toppen! Du såg genombrott och spelade snabbt. Bra ögon!',
    tip: 'Sök alltid spelaren bakom försvaret. Genombrott är farligast!',
    coachingQuote: 'Spela framåt när du kan. Det skapar målchanser!'
  }
};

/**
 * ========================================
 * EXPORT ALL INTELLIGENT SCENARIOS
 * ========================================
 */
export const INTELLIGENT_SCENARIOS: Record<string, ScenarioType> = {
  scenario_corner_attack,
  scenario_counter_attack,
  scenario_pressing,
  scenario_2v1_overload,
  scenario_defensive_1v1,
  scenario_switch_play,
  scenario_free_kick,
  scenario_7v7_through_ball
};

/**
 * Lägg till intelligenta scenarios till huvudlistan
 */
export function getAllScenariosWithIntelligence(): Record<string, ScenarioType> {
  // Import scenarios från huvudfilen
  const { scenarios } = require('./scenarios');
  
  return {
    ...scenarios,
    ...INTELLIGENT_SCENARIOS
  };
}

