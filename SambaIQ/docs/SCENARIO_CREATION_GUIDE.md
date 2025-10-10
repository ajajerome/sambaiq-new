# 📝 Scenario Creation Guide

## ✅ Best Practices för Hållbara Scenarios

Detta dokument beskriver hur man skapar scenarios som fungerar perfekt med hela SambaIQ-systemet (ValidationAI, Intelligent Pitch, Progression, etc.)

---

## 🏗️ Scenario Structure Template

```typescript
export const scenario_example: ScenarioType = {
  id: 'scenario_example',
  type: 'shooting' | 'passing' | 'theory_practice',
  title: '⚽ Beskrivande Titel!',
  description: 'Kort beskrivning som förklarar situationen',
  ageGroup: 'U9' | 'U11' | 'U13' | 'U15' | 'U17',
  difficulty: 1-5,
  xp: 50-200,
  
  // 🧠 REQUIRED: Intelligent pitch context
  gameContext: {
    phase: 'attack' | 'build_up' | 'transition_attack' | 'defending' | 'pressing',
    ballPosition: { x: 50, y: 50 },
    possession: 'own' | 'opponent',
    pitchType: '5v5' | '7v7' | '9v9' | '11v11',
    formation?: FORMATION_442 // Optional
  },
  
  setup: {
    // ✅ ALWAYS: Pitch orientation - goal at y=5 (top)
    playerPosition: { x: 50, y: 50 },
    ballPosition: { x: 50, y: 50 },
    goalkeeperPosition: { x: 50, y: 5 }, // ⚠️ MUST BE y=5!
    
    // ✅ REQUIRED: Target area with radius
    targetArea: { 
      x: 50, 
      y: 20, 
      radius: 15 // ⚠️ MUST INCLUDE RADIUS!
    },
    
    teammates: [],
    opponents: []
  },
  
  // ✅ REQUIRED: Learning objective (pedagogical purpose)
  learning_objective: '🎯 Förklara VARFÖR denna övning är viktig för spelarens utveckling',
  
  // Optional but recommended
  question?: {
    text: 'Fråga till spelaren?',
    context: 'Extra kontext',
    options: [
      { text: 'Alternativ 1', correct: false, explanation: 'Varför fel' },
      { text: 'Alternativ 2', correct: true, explanation: 'Varför rätt' }
    ]
  },
  
  coaching: {
    success: 'Feedback vid lyckat försök',
    tip: 'Kort tränarens tips',
    coachingQuote?: 'Inspirerande citat från kändis'
  }
};
```

---

## ⚠️ CRITICAL RULES (Auto-Validated)

### 1. **Pitch Orientation**
```typescript
// ✅ CORRECT - Goal at top
goalkeeperPosition: { x: 50, y: 5 }

// ❌ WRONG - Goal at bottom (will throw error!)
goalkeeperPosition: { x: 50, y: 95 }
```

**Why?** All scenarios must have consistent orientation for validation logic to work correctly.

---

### 2. **Target Area MUST Have Radius**
```typescript
// ✅ CORRECT
targetArea: { x: 50, y: 20, radius: 15 }

// ❌ WRONG - Missing radius!
targetArea: { x: 50, y: 20 }
```

**Why?** 
- ValidationAI uses radius to validate circle size
- Prevents users from drawing sloppy, oversized circles
- Ensures precision in positioning exercises

**Recommended Radius:**
- **Shooting**: 12-18 (larger target, easier for younger players)
- **Passing**: 10-15 (medium precision required)
- **Positioning (theory_practice)**: 15-25 (generous but not too large)

---

### 3. **GameContext Required for Intelligent Validation**
```typescript
// ✅ CORRECT - Intelligent validation
gameContext: {
  phase: 'attack',
  ballPosition: { x: 50, y: 50 },
  possession: 'own',
  pitchType: '11v11'
}

// ⚠️ WARNING - No intelligent validation
// (scenario will still work but won't use smart features)
gameContext: undefined
```

---

### 4. **Learning Objective for Pedagogy**
```typescript
// ✅ CORRECT - Explains WHY
learning_objective: '🎯 Skjutteknik: Målvakten täcker mitten - sikta i hörnen där det är svårare att rädda!'

// ⚠️ WARNING - Missing pedagogical context
learning_objective: undefined
```

**Why?** Players learn better when they understand the PURPOSE of each exercise.

---

## 📏 Validation System

### Automatic Validation at App Startup

All scenarios are automatically validated when the app starts (in development mode):

```typescript
// Runs in App.tsx
validateScenariosAtStartup(NEW_INTELLIGENT_SCENARIOS, { 
  verbose: false,  // Set to true to see all warnings
  throwOnError: false // Don't crash, just log
});
```

### Validation Checks:

1. ✅ **Pitch Orientation** - Goal at y=5
2. ✅ **Target Area** - Has radius defined
3. ✅ **Radius Range** - 5-30 (reasonable values)
4. ⚠️ **GameContext** - Present for intelligent features
5. ⚠️ **Learning Objective** - Present for pedagogy
6. ✅ **Positions** - Within bounds (0-100)
7. ✅ **Theory Practice** - Has question field

### Error Severity:

- 🔴 **ERROR**: Scenario won't work correctly - MUST FIX
- ⚠️ **WARNING**: Scenario works but missing best practices - SHOULD FIX

---

## 🎯 Radius Guidelines by Scenario Type

### Shooting Scenarios
```typescript
targetArea: { x: 50, y: 5, radius: 15 }
```
- **Recommended**: 12-18
- **Larger = Easier** (good for younger players)
- Goal area is naturally large

### Passing Scenarios
```typescript
targetArea: { x: 60, y: 40, radius: 12 }
```
- **Recommended**: 10-15
- **Medium precision** required
- Players need to be somewhat accurate

### Positioning (Theory Practice)
```typescript
targetArea: { x: 50, y: 50, radius: 20 }
```
- **Recommended**: 15-25
- **Generous but not sloppy**
- Max allowed circle: 2.5x radius
- Example: radius=20 → max circle radius=50

---

## 🧠 How Circle Size Validation Works

When a user draws a circle in a `theory_practice` scenario:

1. **Calculate drawn circle radius** from path points
2. **Compare to target radius** from scenario
3. **Max allowed**: `targetRadius × 2.5`
4. **If too large**: Show age-appropriate error

**Example:**
```typescript
// Scenario definition
targetArea: { x: 50, y: 50, radius: 20 }

// Validation logic
maxAllowedRadius = 20 × 2.5 = 50

// User draws circle with radius 60
→ ❌ "Din cirkel är för stor! Var mer precis!"

// User draws circle with radius 40
→ ✅ Accepted! (within tolerance)
```

---

## 📦 Complete Example: "Falsk 9:a"

```typescript
export const scenario_false_nine: ScenarioType = {
  id: 'scenario_false_nine',
  type: 'theory_practice',
  title: '🧠 Falsk 9:a - Dra djup!',
  description: 'Du är anfallare. Backarna täcker dig tätt. Hur skapar du utrymme?',
  ageGroup: 'U15',
  difficulty: 5,
  xp: 150,
  
  // 🧠 Intelligent context
  gameContext: {
    phase: 'build_up',
    ballPosition: { x: 50, y: 70 },
    possession: 'own',
    pitchType: '11v11',
    formation: FORMATION_433
  },
  
  setup: {
    playerPosition: { x: 50, y: 22 },      // Start framme
    ballPosition: { x: 50, y: 70 },        // Boll långt bak
    goalkeeperPosition: { x: 50, y: 5 },   // ✅ y=5 (correct!)
    
    // ✅ Large radius for positioning exercise
    targetArea: { x: 50, y: 50, radius: 20 },
    
    teammates: [
      { id: 'winger_l', name: 'Vänsterytter', position: { x: 25, y: 35 } },
      { id: 'winger_r', name: 'Högerytter', position: { x: 75, y: 35 } }
    ],
    opponents: [
      { id: 'cb1', position: { x: 45, y: 18 } },
      { id: 'cb2', position: { x: 55, y: 18 } }
    ]
  },
  
  question: {
    text: 'Du är anfallare. Backarna täcker dig. Hur skapar du utrymme?',
    context: 'Falsk 9:a taktik - Efter rätt svar: RITA EN CIRKEL!',
    options: [
      {
        text: 'Stanna framme',
        correct: false,
        explanation: 'Då täcker backarna både dig och yttrarna.'
      },
      {
        text: '✅ Dra djupt mot mittfältet',
        correct: true,
        explanation: 'Rätt! Rita nu en cirkel där du springer!'
      }
    ]
  },
  
  // ✅ Pedagogical explanation
  learning_objective: '🧠 "Falsk 9:a" skapar dilemman. Om du drar djupt måste försvaret välja: Följa dig (utrymme bakom) eller stanna (du får bollen)!',
  
  coaching: {
    success: 'Brilliant! Messi-stil falsk 9:a!',
    tip: 'Falsk 9:a = Skapa utrymme genom RÖRELSE!',
    coachingQuote: 'Guardiola: "Messi revolutionerade med falsk 9:a!"'
  }
};
```

---

## 🚀 Testing New Scenarios

### 1. Add to Collection
```typescript
// In newIntelligentScenarios.ts
export const NEW_INTELLIGENT_SCENARIOS = {
  scenario_first_goal,
  scenario_simple_pass,
  scenario_your_new_one, // ← Add here
  // ...
};
```

### 2. Run App in Dev Mode
```bash
npx expo start
```

### 3. Check Console for Validation
```
========================================
🏗️  SCENARIO STRUCTURE VALIDATION
========================================

✅ All 12 scenarios valid! (3 warnings)
========================================
```

### 4. Test In-Game
- Select your scenario
- Try drawing correct answer
- Try drawing TOO LARGE circle
- Verify feedback is correct

---

## 🐛 Common Mistakes & Fixes

### ❌ Error: "Goal must be at y=5"
```typescript
// BEFORE
goalkeeperPosition: { x: 50, y: 95 }

// AFTER
goalkeeperPosition: { x: 50, y: 5 }
```

### ❌ Error: "Missing radius in targetArea"
```typescript
// BEFORE
targetArea: { x: 50, y: 20 }

// AFTER
targetArea: { x: 50, y: 20, radius: 15 }
```

### ⚠️ Warning: "Radius outside recommended range"
```typescript
// BEFORE (too small!)
targetArea: { x: 50, y: 50, radius: 3 }

// AFTER
targetArea: { x: 50, y: 50, radius: 15 }
```

### ⚠️ Warning: "Missing gameContext"
```typescript
// BEFORE
gameContext: undefined

// AFTER
gameContext: {
  phase: 'attack',
  ballPosition: { x: 50, y: 20 },
  possession: 'own',
  pitchType: '7v7'
}
```

---

## 📚 Further Reading

- **Intelligent Pitch System**: `INTELLIGENT_PITCH_SYSTEM.md`
- **Validation AI**: `docs/AI_SERVICE_INTEGRATION.md`
- **Formations**: `src/types/formations.ts`
- **Example Scenarios**: `src/data/newIntelligentScenarios.ts`

---

## ✅ Checklist for New Scenarios

- [ ] Unique `id`
- [ ] Appropriate `type` (shooting/passing/theory_practice)
- [ ] `goalkeeperPosition.y = 5` (correct orientation)
- [ ] `targetArea` has `radius` defined
- [ ] `radius` is reasonable (5-30)
- [ ] `gameContext` present
- [ ] `learning_objective` explains WHY
- [ ] `question` field if `theory_practice`
- [ ] All positions within 0-100
- [ ] Tested in-game
- [ ] Validated without errors

---

**Version**: 1.0  
**Last Updated**: 2025-10-10  
**Author**: SambaIQ Development Team

