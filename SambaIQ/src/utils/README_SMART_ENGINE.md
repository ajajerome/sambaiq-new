# 🧠 Smart Drawing Engine - Quick Start

## TL;DR

Smart Drawing Engine är hjärnan i SambaIQ som validerar spelarens ritade lösningar på fotbollsscenarier.

### 3-stegs användning:

```typescript
import { smartDrawingEngine } from './smartDrawingEngine';

// 1. Validera ritning
const result = smartDrawingEngine.validate(
  userDrawing,      // DrawingPath
  scenario,         // SmartDrawingScenario  
  playerContext     // PlayerProgressionContext
);

// 2. Använd resultat
console.log(result.score);        // 0-100
console.log(result.feedback);     // Personaliserad text
console.log(result.xpEarned);     // XP med bonusar

// 3. Uppdatera UI
if (result.isCorrect) {
  showSuccess(result);
} else {
  showHints(result);
}
```

---

## 📦 Files

```
src/
├── types/
│   └── smartDrawing.ts           # 🔷 TypeScript interfaces (9 kategorier)
├── utils/
│   ├── smartDrawingEngine.ts     # 🧠 Själva engine-klassen
│   └── scenarioConverter.ts      # 🔄 Konvertera gamla scenarios (TODO)
└── data/
    └── smartScenarios.ts         # 📊 Scenario-exempel (TODO)
```

---

## 🎯 Nyckel-funktioner

### Score Calculation (0-100)
```
20p - Start Zone    ✓ Startade från rätt spelare?
40p - End Zone      ✓ Slutade på rätt mål? (VIKTIGAST!)
20p - Direction     ✓ Rätt riktning (framåt/bakåt)?
10p - Distance      ✓ Lagom avstånd?
10p - Path          ✓ Ingen blockerad väg?
```

### Multi-Solution Support
```typescript
primary: 100p       // Optimal lösning
alternatives: 60-95p // Andra bra lösningar
unacceptable: 0-40p // Dåliga val
```

### Level-Based Feedback
```typescript
Level 1-5:   "Bra! ⚽"
Level 6-15:  "Du förstår taktiken!"
Level 16+:   "Professionell analys!"
```

---

## 🔧 Integration Checklist

### Step 1: Import
```typescript
import { smartDrawingEngine } from '../utils/smartDrawingEngine';
import { SmartDrawingScenario, DrawingPath } from '../types/smartDrawing';
```

### Step 2: Convert Drawing
```typescript
const drawingPath: DrawingPath = {
  points: extractPathPoints(svgPath),
  startZone: getZoneFromCoordinates(start.x, start.y),
  endZone: getZoneFromCoordinates(end.x, end.y),
  direction: calculateAngle(start, end),
  distance: calculateDistance(start, end)
};
```

### Step 3: Get Player Context
```typescript
const playerContext = {
  player: { 
    totalXP: await AsyncStorage.getItem('total_xp'),
    currentLevel: calculateLevel(totalXP),
    // ...
  },
  tacticalIQ: { /* ... */ },
  engagement: { /* ... */ },
  collections: { /* ... */ },
  scenarioHistory: { /* ... */ }
};
```

### Step 4: Validate
```typescript
const result = smartDrawingEngine.validate(
  drawingPath,
  scenario,
  playerContext
);
```

### Step 5: Handle Result
```typescript
// Update UI
setScore(result.score);
setFeedback(result.feedback);
if (result.coachingQuote) {
  showCoachingQuote(result.coachingQuote);
}

// Update player progress
const newXP = playerContext.player.totalXP + result.xpEarned;
await AsyncStorage.setItem('total_xp', newXP.toString());

// Check level up
if (result.progressionImpact.willLevelUp) {
  showLevelUpAnimation();
}

// Show hints if needed
if (result.showHints && result.visualFeedback) {
  if (result.visualFeedback.showOptimalPath) {
    displayOptimalSolution();
  }
}
```

---

## 📊 Scenario Structure (Simplified)

```typescript
const scenario: SmartDrawingScenario = {
  // Basic
  id: 'my_scenario',
  title: 'Överspel 3v2',
  difficulty: 5,
  requiredLevel: 5,
  
  // Tactical
  tacticalSituation: {
    category: 'attacking',
    tacticalPrinciple: 'numerical_superiority'
  },
  
  // Zones
  pitchContext: {
    zones: {
      playerZone: 'B3',
      targetZone: ['C4', 'A4'],  // Flera OK!
      forbiddenZones: ['B1']
    }
  },
  
  // Validation
  validationRules: {
    strictness: 'moderate',
    multipleSolutions: {
      primary: { 
        zones: { from: 'B3', to: 'C4' }, 
        score: 100,
        reasoning: 'Perfekt!' 
      },
      alternatives: [
        { zones: { from: 'B3', to: 'A4' }, score: 85, reasoning: 'Också bra!' }
      ]
    }
  },
  
  // Rewards
  xpRewards: {
    baseXP: 100,
    perfectBonus: 50,
    tacticalIQGain: { passing: 2 }
  }
};
```

---

## 🐛 Debugging

### Enable detailed logging:
```typescript
// Engine har redan console.log för debug
// Kolla konsolen för:
console.log('🧠 Smart Drawing Engine - Starting Validation');
console.log('🎨 Drawing Analysis:', { startZone, endZone, ... });
console.log('📈 Base Score:', baseScore);
console.log('✨ Adjusted Score:', adjustedScore);
console.log('💎 XP Earned:', xpEarned);
console.log('✅ Validation Complete:', result);
```

### Common Issues:

**Problem:** Score alltid 0
```typescript
// Check: Är zonerna rätt?
console.log('Player zone:', playerZone);
console.log('Target zone:', targetZone);
console.log('Start zone:', startZone);
console.log('End zone:', endZone);
```

**Problem:** Feedback samma för alla
```typescript
// Check: Skickas playerContext med rätt level?
console.log('Player level:', playerContext.player.currentLevel);
```

**Problem:** XP för lågt
```typescript
// Check: Har spelaren streak?
console.log('Streak multiplier:', playerContext.engagement.streakMultiplier);
console.log('Base XP:', scenario.xpRewards.baseXP);
console.log('Total XP:', result.xpEarned);
```

---

## 📚 Full Documentation

Se **SMART_DRAWING_ENGINE.md** för:
- Detaljerad arkitektur
- Alla 9 parameter-kategorier
- Kompletta exempel (nybörjare & expert)
- Best practices
- AI-integration roadmap

---

## 🚀 Next Steps

1. ✅ Types definierade (`smartDrawing.ts`)
2. ✅ Engine implementerad (`smartDrawingEngine.ts`)
3. ⏳ Integrera med `DrawingGameScreen.tsx`
4. ⏳ Konvertera gamla scenarios
5. ⏳ Testa med scenarios 1-8
6. ⏳ Skapa debug-interface

---

**Version:** 1.0.0  
**Last Updated:** 2025-10-09  
**Status:** ✅ Core Complete - Ready for integration




