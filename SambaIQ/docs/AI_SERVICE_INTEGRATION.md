# 🤖 AI Scenario Service - Integration Guide

## TL;DR

**NU:** Simple rotation genom 8 hårdkodade scenarios med validering  
**SENARE:** AI genererar personaliserade scenarios från fotbollsakademiers metodologi

## Arkitektur

```
┌─────────────────────────────────────────────────────────┐
│  APP (React Native)                                      │
│  └─ scenarioService.getNextScenario(playerContext)     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│  SCENARIO SERVICE (src/services/scenarioService.ts)     │
│  ├─ Mode: 'simple' | 'ai'                              │
│  ├─ Validation: Always                                 │
│  └─ Fallback: AI → Simple if fail                     │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        ↓                         ↓
┌──────────────────┐    ┌────────────────────────┐
│  SIMPLE MODE     │    │  AI MODE (Future)      │
│  (Active Now)    │    │  (To Be Built)         │
│                  │    │                        │
│  • Rotate 8      │    │  • Call AI API         │
│  • Validate      │    │  • Use coaching sources│
│  • Skip invalid  │    │  • Personalize         │
└──────────────────┘    └────────────────────────┘
```

## Nuvarande Implementation (Simple Mode)

### Vad Den Gör:
1. **Roterar** genom 8 hårdkodade scenarios i ordning
2. **Validerar** varje scenario innan det returneras
3. **Hoppar över** scenarios som:
   - Spelats nyligen
   - Har valideringsfel (target utanför mål, etc.)
4. **Returnerar** nästa giltiga scenario

### Kod:
```typescript
import { scenarioService } from './services/scenarioService';

// Get next scenario
const response = await scenarioService.getNextScenario({
  playerLevel: 3,
  playerAge: 10,
  recentScenarios: ['scenario_1']
});

// Check if valid
if (response.validated && response.validationReport?.isValid) {
  showScenario(response.scenario);
} else {
  console.warn('Issues:', response.validationReport?.errors);
}
```

## Framtida AI-Tjänst

### Coaching Källor (Mappade i Projektet)

#### Officiella Manualer:
- **UEFA Pro License Manual** - Avancerad taktik
- **FIFA Grassroots Programme** - 7-9 år
- **SVFF Spelarutveckling** - Svenska standarden

#### Akademi-Metodologi:
- **Barcelona La Masia** - Bollinnehav, positionsspel
- **Ajax TIPS** - Teknik, Intelligens, Personlighet, Fart
- **Manchester City** - Guardiola's positionsspel
- **DFB Talentförderung** - Systematisk utveckling

#### Tactical Libraries:
- **1000+ game situations** - Från professionell match-analys
- **50+ attacking variations** - Olika anfallssituationer
- **50+ defensive scenarios** - Olika försvarssituationer
- **30+ transition moments** - Omställningsspel

### AI Request Format

```typescript
POST https://api.sambaiq.com/ai/scenarios

{
  // Player context
  "player": {
    "level": 5,
    "age": 12,
    "tacticalIQ": {
      "passing": 65,
      "attacking": 72,
      "defending": 58
    }
  },
  
  // Learning objectives from UEFA/SVFF
  "learningObjectives": [
    {
      "id": "passing_under_pressure",
      "source": "La_Masia",
      "ageGroup": "10-12",
      "category": "tactical"
    }
  ],
  
  // Coaching sources to use
  "sources": [
    "La Masia Training Manual",
    "Ajax TIPS Method",
    "UEFA Foundation Phase"
  ],
  
  // History (don't repeat)
  "recentScenarios": ["scenario_1", "scenario_2"],
  
  // Focus area
  "focus": "passing"
}
```

### AI Response Format

AI måste returnera **EXAKT samma format** som hårdkodade scenarios:

```typescript
{
  "id": "ai_generated_xyz",
  "title": "Passa Under Press",
  "description": "Två motståndare pressar. Hitta den fria lagkamraten!",
  "ageGroup": "10-12",
  "difficulty": 5,
  "xp": 125,
  "type": "passing",
  
  "setup": {
    // VIKTIGT: Koordinater måste matcha pitch layout!
    "playerPosition": { "x": 40, "y": 60 },
    "ballPosition": { "x": 40, "y": 60 },
    "goalkeeperPosition": { "x": 50, "y": 5 },
    
    // För shooting: target MÅSTE vara i mål (35-65%, 3-7% eller 93-97%)
    // För passing: target MÅSTE vara på plan (5-95%, 7-93%)
    "targetArea": { 
      "x": 70,  // ✅ På plan
      "y": 75,  // ✅ På plan
      "radius": 12 
    },
    
    "teammates": [
      { "id": "marcus", "name": "Marcus", "position": { "x": 70, "y": 75 }, "isFree": true }
    ],
    "opponents": [
      { "id": "defender1", "position": { "x": 55, "y": 70 }, "isBlocking": true }
    ]
  },
  
  "correctSolution": {
    "action": "pass",
    "targetX": 70,  // ✅ Matchar targetArea.x
    "targetY": 75,  // ✅ Matchar targetArea.y
    "explanation": "Perfekt pass! Marcus var fri och du undvek pressen."
  },
  
  "coaching": {
    "quote": "Som Xavi sa: 'Hitta den fria spelaren.'",
    "tip": "Kolla alltid runt dig innan du bestämmer dig!"
  }
}
```

### Kritiska Valideringsregler (AI MÅSTE Följa)

#### 1. Pitch Layout (Hårdkodat i App)
```typescript
const PITCH_LAYOUT = {
  // Playable area
  playableArea: {
    x: { min: 5, max: 95 },
    y: { min: 7, max: 93 }
  },
  
  // Goals (OUTSIDE playable area)
  topGoal: {
    x: { min: 35, max: 65 },  // Center: 50%
    y: { min: 3, max: 7 }     // Center: 5%
  },
  bottomGoal: {
    x: { min: 35, max: 65 },
    y: { min: 93, max: 97 }   // Center: 95%
  }
};
```

#### 2. Target Placement Rules
```typescript
// For SHOOTING scenarios
if (scenario.type === 'shooting') {
  // Target MUST be in goal
  const inGoal = (
    (targetArea.x >= 35 && targetArea.x <= 65 && 
     targetArea.y >= 3 && targetArea.y <= 7) ||
    (targetArea.x >= 35 && targetArea.x <= 65 && 
     targetArea.y >= 93 && targetArea.y <= 97)
  );
  
  if (!inGoal) {
    return ERROR: "Target not in goal for shooting scenario";
  }
}

// For PASSING scenarios
if (scenario.type === 'passing') {
  // Target MUST be on playable pitch
  const onPitch = (
    targetArea.x >= 5 && targetArea.x <= 95 &&
    targetArea.y >= 7 && targetArea.y <= 93
  );
  
  if (!onPitch) {
    return ERROR: "Target outside pitch for passing scenario";
  }
}
```

#### 3. Solution Must Match Target
```typescript
// correctSolution coordinates must be within targetArea radius
const deltaX = Math.abs(correctSolution.targetX - targetArea.x);
const deltaY = Math.abs(correctSolution.targetY - targetArea.y);

if (deltaX > targetArea.radius || deltaY > targetArea.radius) {
  return ERROR: "correctSolution doesn't match targetArea";
}
```

### AI Prompt Suggestions

```
SYSTEM PROMPT:
Du är en expertfotbollstränare från {source_academy} som specialiserar 
dig på barn {age_range} år.

VIKTIGA REGLER:
1. För shooting scenarios: target MÅSTE vara i mål (x: 35-65%, y: 3-7% eller 93-97%)
2. För passing scenarios: target MÅSTE vara på plan (x: 5-95%, y: 7-93%)
3. correctSolution måste matcha targetArea
4. playerPosition måste vara på plan (x: 5-95%, y: 7-93%)

SOURCES ATT ANVÄNDA:
- UEFA Pro License Manual (avancerad taktik)
- La Masia Training Manual (bollinnehav, positionsspel)
- Ajax TIPS Method (kreativitet inom struktur)
- SVFF Spelarutveckling (svenska metoder)

EXEMPEL:
[Ge AI flera korrekt validerade exempel att lära från]

USER PROMPT:
Skapa scenario för barn {age} år, level {level}.
Focus: {learning_objective}
Style: {coaching_source}
Tidigare scenarios: {recent_scenarios} (välj annat ämne)

OUTPUT FORMAT:
[JSON schema här]
```

## Implementationssteg

### Fas 1: Preparation (Innan AI Byggs)
1. ✅ **Scenario Validator** - Färdig (`scenarioValidator.ts`)
2. ✅ **Simple Service** - Färdig (`scenarioService.ts`)
3. ✅ **Pitch Layout Contract** - Dokumenterad ovan
4. ✅ **Validation Rules** - Dokumenterade ovan

### Fas 2: AI Integration (När AI Är Klar)
1. **Uppdatera endpoint** i `scenarioService.ts`:
   ```typescript
   const CONFIG = {
     mode: 'ai',  // ← Ändra från 'simple' till 'ai'
     aiEndpoint: 'https://your-ai-service.com/scenarios'
   };
   ```

2. **Testa AI scenarios**:
   ```typescript
   const response = await scenarioService.getNextScenario(playerContext);
   
   if (!response.validationReport?.isValid) {
     // Send feedback to AI
     await scenarioService.reportFeedback(scenario.id, {
       wasValid: false,
       validationErrors: response.validationReport.errors,
       ...
     });
   }
   ```

3. **Monitor and improve**:
   - Logga alla valideringsfel
   - Skicka feedback till AI
   - AI lär sig och förbättras över tid

### Fas 3: Hybrid Mode (Bästa av Båda)
```typescript
// Start with AI, fallback to simple
const CONFIG = {
  mode: 'ai',
  fallbackToSimple: true  // ✅ Safety net
};

// AI generates most scenarios
// Simple mode fills gaps if AI fails
```

## Testing

### Test Simple Mode:
```bash
cd SambaIQ
npm test scenarioService.simple.test.ts
```

### Test AI Mode (Later):
```bash
npm test scenarioService.ai.test.ts
```

### Manual Validation:
```typescript
import { validateAllScenarios, printAllScenariosReport } from './utils/scenarioValidator';

// Validate all hardcoded scenarios
printAllScenariosReport();

// Validate AI-generated scenario
const aiScenario = await aiService.generate(...);
const report = validateScenario(aiScenario);
console.log(report);
```

## Feedback Loop

### App → AI Feedback
```typescript
// After each scenario completion
await scenarioService.reportFeedback(scenarioId, {
  wasValid: true,           // Did scenario pass validation?
  playerSuccess: true,      // Did player complete it?
  playerScore: 95,          // How well? (0-100)
  validationErrors: [],     // Any errors found?
  playerLevel: 5            // Player's current level
});
```

### AI Learning
AI använder feedback för att:
1. **Förbättra koordinat-precision** (färre target-outside-goal errors)
2. **Anpassa svårighet** (tracking playerSuccess rate)
3. **Välja bättre sources** (vilka coaching methods fungerar bäst?)
4. **Personalisera** (vad gillar denna spelare?)

## Summary

### Nu (Simple Mode):
- ✅ 8 hårdkodade scenarios
- ✅ Rotation med validering
- ✅ Hoppar över invalid/recent
- ✅ Samma interface som AI

### Senare (AI Mode):
- 🔜 AI genererar från coaching sources
- 🔜 Personaliserad för varje spelare
- 🔜 Oändligt med scenarios
- 🔜 Lär sig från feedback
- ✅ Drop-in replacement (bara ändra mode)

**Ingen kod i appen behöver ändras!** 🎉

## Questions?

Se också:
- `scenarioValidator.ts` - Hur validering fungerar
- `learningObjectives.ts` - Alla coaching sources mappade
- `AI_CONTENT_SOURCES.md` - Alla akademi-metodologier

