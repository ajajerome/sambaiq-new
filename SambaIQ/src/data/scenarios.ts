// Mock scenarios data - kommer från AI/Supabase senare
export const scenarios = {
  'scenario_1': {
    id: 'scenario_1',
    title: 'Ditt Första Mål',
    description: 'Du har bollen framför målet. Målvakten är på fel sida. Styr nära bollen och skjut mot det tomma hörnet!',
    ageGroup: '7-9',
    difficulty: 1,
    xp: 50,
    type: 'shooting',
    setup: {
      playerPosition: { x: 50, y: 20 },  // Spelaren framför motståndarens mål
      ballPosition: { x: 50, y: 20 },
      goalkeeperPosition: { x: 40, y: 5 },  // Målvakten på vänster sida av målet
      targetArea: { x: 60, y: 5, radius: 8 },  // Höger hörn av målet (målet är 35-65%, center 50%)
      teammates: [],
      opponents: []
    },
    correctSolution: {
      action: 'shoot',
      targetX: 60,
      targetY: 5,
      explanation: 'Perfekt! Du såg att målvakten var på fel sida och sköt mot det tomma hörnet. Det här är smart fotboll!'
    },
    coaching: {
      quote: "Som Messi sa: 'Det handlar om att fatta rätt beslut på rätt tid.'",
      tip: 'Titta alltid var målvakten är innan du skjuter!'
    }
  },

  'scenario_2': {
    id: 'scenario_2', 
    title: 'Hjälp din Kompis',
    description: 'Din lagkamrat Marcus är helt fri framför mål! Försvararen blockerar dig. Passa bollen till Marcus så han kan göra mål!',
    ageGroup: '7-9',
    difficulty: 2,
    xp: 75,
    type: 'passing',
    setup: {
      playerPosition: { x: 40, y: 60 },
      ballPosition: { x: 40, y: 60 },
      goalkeeperPosition: { x: 50, y: 95 },
      targetArea: { x: 70, y: 75, radius: 12 }, // Where teammate is
      teammates: [
        { id: 'marcus', name: 'Marcus', position: { x: 70, y: 75 }, isFree: true }
      ],
      opponents: [
        { id: 'defender1', position: { x: 55, y: 70 }, isBlocking: true }
      ]
    },
    correctSolution: {
      action: 'pass',
      targetX: 70,
      targetY: 75,
      explanation: 'Briliant pass! Du såg att Marcus var fri och passade perfekt. Nu kan han göra mål! Det här är lagarbete när det är som bäst!'
    },
    coaching: {
      quote: "Som Xavi sa: 'Fotboll handlar om att hitta den fria spelaren.'",
      tip: 'Kolla alltid runt dig efter fria lagkamrater innan du bestämmer dig!'
    }
  },

  'scenario_3': {
    id: 'scenario_3',
    title: 'Smart Försvar',
    description: 'Motståndaren anfaller med bollen. Du är back. Var ska du positionera dig?',
    ageGroup: '10-12',
    difficulty: 3,
    xp: 100,
    type: 'theory_practice', // Ny typ!
    question: {
      text: 'Du är back och anfallaren springer mot dig med bollen. Var ska du stå för bäst försvar?',
      context: 'Försvarsprincipen - Grundläggande positionering',
      options: [
        {
          id: 'A',
          text: '🏃‍♂️ Springa rakt mot bollen',
          isCorrect: false,
          explanation: 'Nej, då blir du lätt att passera med en körning eller pass.'
        },
        {
          id: 'B', 
          text: '🛡️ Stå mellan boll och mål',
          isCorrect: true,
          explanation: 'Rätt! Du täcker den farligaste vägen och tvingar anfallaren till svårare alternativ.'
        },
        {
          id: 'C',
          text: '👀 Backa mot mållinjen',
          isCorrect: false,
          explanation: 'Nej, då ger du anfallaren för mycket utrymme att accelerera.'
        }
      ]
    },
    setup: {
      playerPosition: { x: 30, y: 60 }, // Start position (fel position)
      ballPosition: { x: 15, y: 45 }, 
      goalkeeperPosition: { x: 50, y: 95 },
      targetArea: { x: 35, y: 70, radius: 12 }, // Rätt defensive position
      teammates: [],
      opponents: [
        { id: 'attacker1', position: { x: 15, y: 45 }, hasBall: true }
      ],
      markings: [
        { type: 'zone', x: 35, y: 70, width: 20, height: 15, color: '#FFD700' },
        { type: 'arrow', x: 30, y: 60, direction: 135, color: '#00B04F' }
      ]
    },
    correctSolution: {
      action: 'position',
      targetX: 35,
      targetY: 70,
      explanation: 'Perfekt defensiv positionering! Du täcker vägen till mål och tvingar anfallaren att välja sämre alternativ. Det här är proaktivt försvarsspel!'
    },
    coaching: {
      quote: "Som Paolo Maldini sa: 'Det bästa försvaret är att läsa spelet innan det händer.'",
      tip: 'Täck alltid den farligaste linjen - vägen till mål!'
    }
  },

  'scenario_4': {
    id: 'scenario_4',
    title: 'Överspel 3v2',
    description: 'Ni är 3 anfallare mot 2 försvarare! Passa till den fria lagkamraten för att skapa målchans.',
    ageGroup: '10-12',
    difficulty: 4,
    xp: 125,
    type: 'passing',
    setup: {
      playerPosition: { x: 30, y: 50 },
      ballPosition: { x: 30, y: 50 },
      goalkeeperPosition: { x: 50, y: 95 },
      targetArea: { x: 70, y: 50, radius: 12 }, // Sarah är fri på högerkanten
      teammates: [
        { id: 'sarah', name: 'Sarah', position: { x: 70, y: 50 }, isFree: true }, // FRI!
        { id: 'alex', name: 'Alex', position: { x: 50, y: 40 }, isFree: false } // Täckt
      ],
      opponents: [
        { id: 'defender1', position: { x: 45, y: 45 }, isBlocking: false },
        { id: 'defender2', position: { x: 55, y: 38 }, isBlocking: false }
      ]
    },
    correctSolution: {
      action: 'pass',
      targetX: 70,
      targetY: 50,
      explanation: 'Utmärkt överspel! Du såg att Sarah var helt fri på kanten medan Alex var täckt. Nu kan Sarah skjuta eller centra in mot mål. Det här är numerärt överläge i praktiken!'
    },
    coaching: {
      quote: "Som Guardiola sa: 'I överspel ska vi alltid hitta den fria mannen.'",
      tip: 'Räkna spelare! 3v2 = alltid en fri spelare. Leta efter den!'
    }
  },

  'scenario_5': {
    id: 'scenario_5',
    title: 'Välj Rätt Pass',
    description: 'Du har 3 alternativ! Bara EN är rätt. Motståndaren täcker 2 passningslinjer. Hitta det rätta passet!',
    ageGroup: '10-12',
    difficulty: 5,
    xp: 150,
    type: 'passing',
    setup: {
      playerPosition: { x: 50, y: 60 },
      ballPosition: { x: 50, y: 60 },
      goalkeeperPosition: { x: 50, y: 95 },
      targetArea: { x: 30, y: 75, radius: 10 }, // Lisa på vänster - FRI
      teammates: [
        { id: 'lisa', name: 'Lisa', position: { x: 30, y: 75 }, isFree: true }, // FRI VÄGEN!
        { id: 'emma', name: 'Emma', position: { x: 70, y: 70 }, isFree: false }, // Täckt
        { id: 'noah', name: 'Noah', position: { x: 50, y: 80 }, isFree: false } // Täckt
      ],
      opponents: [
        { id: 'defender1', position: { x: 60, y: 75 }, isBlocking: true }, // Täcker Emma & Noah
        { id: 'defender2', position: { x: 55, y: 65 }, isBlocking: false },
        { id: 'defender3', position: { x: 45, y: 85 }, isBlocking: false }
      ]
    },
    correctSolution: {
      action: 'pass',
      targetX: 30,
      targetY: 75,
      explanation: 'Genialt! Lisa på vänsterkanten var helt fri medan Emma och Noah var täckta. Du läste försvarets positionering perfekt. Det här är avancerad spelförståelse!'
    },
    coaching: {
      quote: "Som Xavi sa: 'Den svåraste passningen är ofta den enklaste - till den fria spelaren.'",
      tip: 'Följ försvarnas blickar och kroppsriktning. De visar vem de täcker!'
    }
  },

  'scenario_6': {
    id: 'scenario_6',
    title: 'Kontraanfall!',
    description: 'Ditt lag vann bollen! Motståndarna är oorganiserade. Snabbt, passa framåt och utnyttja ytan!',
    ageGroup: '13-16',
    difficulty: 6,
    xp: 175,
    type: 'passing',
    setup: {
      playerPosition: { x: 30, y: 40 },
      ballPosition: { x: 30, y: 40 },
      goalkeeperPosition: { x: 50, y: 95 },
      targetArea: { x: 65, y: 65, radius: 15 }, // Kasper springer framåt
      teammates: [
        { id: 'kasper', name: 'Kasper', position: { x: 65, y: 65 }, isFree: true }, // Springer mot mål!
        { id: 'mia', name: 'Mia', position: { x: 45, y: 50 }, isFree: false },
        { id: 'oliver', name: 'Oliver', position: { x: 25, y: 55 }, isFree: false }
      ],
      opponents: [
        { id: 'defender1', position: { x: 40, y: 80 }, isBlocking: false }, // Långt bak
        { id: 'defender2', position: { x: 60, y: 75 }, isBlocking: false }, // Långt bak
        { id: 'defender3', position: { x: 35, y: 45 }, isBlocking: false } // Nära men vränd
      ]
    },
    correctSolution: {
      action: 'pass',
      targetX: 65,
      targetY: 65,
      explanation: 'Blixtrande kontra! Du såg Kasper springa framåt och spelade djupledpasset direkt. Nu är han fri mot mål. Det här är snabb omställning i praktiken - motståndarna hann inte organisera!'
    },
    coaching: {
      quote: "Som Mourinho sa: 'Kontraanfall är konsten att straffa motståndaren när de är mest sårbara.'",
      tip: 'Efter bollvinst: kolla DIREKT framåt. Har vi löpare? Passa snabbt!'
    }
  },

  'scenario_7': {
    id: 'scenario_7',
    title: 'Pressing & Täckning',
    description: 'Motståndaren har bollen. Du är mittfältare. Var ska du positionera dig för att täcka passningar?',
    ageGroup: '13-16',
    difficulty: 7,
    xp: 200,
    type: 'theory_practice',
    question: {
      text: 'Motståndaren har bollen centralt. Ditt lag pressar. Var ska DU stå för att täcka flest passningslinjer?',
      context: 'Pressing & Passningslinjer - Avancerad defensiv',
      options: [
        {
          id: 'A',
          text: '⚡ Rusa mot bollinnehavaren',
          isCorrect: false,
          explanation: 'Nej, då öppnar du passningslinjer bakom dig och försvaret blir osäkert.'
        },
        {
          id: 'B',
          text: '🧠 Mellan boll och farligaste mottagare',
          isCorrect: true,
          explanation: 'Rätt! Du täcker den farligaste passningslinjen och tvingar motståndaren att spela bakåt eller i sidled.'
        },
        {
          id: 'C',
          text: '🏃 Backa mot eget mål',
          isCorrect: false,
          explanation: 'Nej, då ger du för mycket tid och utrymme för motståndaren att bygga.'
        }
      ]
    },
    setup: {
      playerPosition: { x: 45, y: 55 },
      ballPosition: { x: 35, y: 45 },
      goalkeeperPosition: { x: 50, y: 5 }, // Vårt mål
      targetArea: { x: 48, y: 60, radius: 10 }, // Rätt pressposition
      teammates: [
        { id: 'forward1', name: 'Anfallare', position: { x: 40, y: 40 }, isFree: false },
        { id: 'midfielder1', name: 'Mittfältare', position: { x: 55, y: 50 }, isFree: false }
      ],
      opponents: [
        { id: 'attacker1', position: { x: 35, y: 45 }, hasBall: true }, // Har bollen
        { id: 'attacker2', position: { x: 55, y: 70 }, isFree: true }, // FARLIG mottagare
        { id: 'attacker3', position: { x: 25, y: 65 }, isFree: false }
      ],
      markings: [
        { type: 'zone', x: 48, y: 60, width: 15, height: 12, color: '#FF6B35' },
      ]
    },
    correctSolution: {
      action: 'position',
      targetX: 48,
      targetY: 60,
      explanation: 'Perfekt pressposition! Du täcker passningen till den farligaste anfallaren samtidigt som du är nära bollinnehavaren. Det här är smart kollektivt försvarsspel - du tvingar motståndaren till dåliga val!'
    },
    coaching: {
      quote: "Som Klopp sa: 'Pressing är inte bara att springa - det är att stänga rum och tvinga misstag.'",
      tip: 'Täck alltid passningslinjen till farligaste spelaren, inte bollen!'
    }
  },

  'scenario_8': {
    id: 'scenario_8',
    title: 'Diagonalt Djupledpass',
    description: 'Avancerad passning! Motståndarna står kompakt. Din anfallare springer diagonalt. Tajma passet perfekt!',
    ageGroup: '13-16',
    difficulty: 8,
    xp: 200,
    type: 'passing',
    setup: {
      playerPosition: { x: 45, y: 55 },
      ballPosition: { x: 45, y: 55 },
      goalkeeperPosition: { x: 50, y: 95 },
      targetArea: { x: 65, y: 78, radius: 12 }, // Diagonal löpning
      teammates: [
        { id: 'william', name: 'William', position: { x: 65, y: 78 }, isFree: true }, // Springer diagonalt!
        { id: 'ella', name: 'Ella', position: { x: 35, y: 70 }, isFree: false },
        { id: 'lucas', name: 'Lucas', position: { x: 55, y: 62 }, isFree: false }
      ],
      opponents: [
        { id: 'defender1', position: { x: 50, y: 72 }, isBlocking: false },
        { id: 'defender2', position: { x: 45, y: 78 }, isBlocking: false },
        { id: 'defender3', position: { x: 60, y: 68 }, isBlocking: false },
        { id: 'defender4', position: { x: 40, y: 85 }, isBlocking: false }
      ]
    },
    correctSolution: {
      action: 'pass',
      targetX: 65,
      targetY: 78,
      explanation: 'Mästerpass! Du såg Williams diagonala löpning bakom försvarsledet och tajmade passet perfekt. Han är nu fri mot mål! Det här är typ av pass som bryter kompakta försvar - timing och precision!'
    },
    coaching: {
      quote: "Som De Bruyne sa: 'Det bästa passet är det som kommer när löparen är i full fart mellan försvararna.'",
      tip: 'Diagonal löpning > Rakt framåt. Svårare för försvarare att täcka!'
    }
  }
};

export type ScenarioType = typeof scenarios[keyof typeof scenarios];