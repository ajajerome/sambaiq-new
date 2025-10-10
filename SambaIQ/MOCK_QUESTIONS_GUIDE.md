# 🧪 Mock Questions Testing Guide

## 📘 Översikt

Vi har skapat **mock AI questions** för att testa ValidationAI systemet innan vi kopplar GPT-4. Detta ger oss:
- ✅ Testdata för alla åldersgrupper (U7-U17)
- ✅ Ingen API-kostnad under utveckling
- ✅ Konsistenta test-scenarios
- ✅ Snabb iteration utan API-latens

---

## 📊 Tillgängliga Mock Questions

| Nivå | Antal Frågor | Källa | Fokus |
|------|--------------|-------|-------|
| **U7** | 10 frågor | FIFA Grassroots | Enkelt skott & passning |
| **U9** | 10 frågor | SVFF | Kanter, timing, blockerade vägar |
| **U11** | 2 frågor ⚠️ | Barcelona La Masia | Trianglar, numerärt överläge |
| **U13** | 1 fråga ⚠️ | Ajax TIPS | Timing, genombrott |
| **U15** | 1 fråga ⚠️ | UEFA Pro | Kontraanfall, transitions |
| **U17** | 1 fråga ⚠️ | Man City | Positionell överlägsenhet |

**⚠️ OBS:** U11-U17 har bara exempel-frågor. Lägg till fler i `mockAIQuestions.ts`

---

## 🚀 Snabbstart

### **1. Aktivera Mock Mode**

```typescript
import { questionGenerationService } from './services/questionGenerationService';

// Sätt till mock mode (default)
questionGenerationService.setMode('mock');
questionGenerationService.setUseMockData(true);
```

### **2. Generera Mock Question**

```typescript
const request = {
  playerLevel: 3,
  playerAge: 9,
  difficulty: 'U9',
  focusArea: 'passing'
};

const mockResponse = await questionGenerationService.generateAIQuestion(request);

// Use in DrawingGameScreen
setQuestionContext(mockResponse.questionContext);
setVisualSetup(mockResponse.visualSetup);
```

### **3. Testa med ValidationAI**

```typescript
// Player draws
const drawing = {
  type: 'arrow',
  from: {x: 40, y: 50},
  to: {x: 70, y: 35},
  path: [...]
};

// Validate
const result = await validationAI.validate(
  drawing,
  mockResponse.questionContext,
  'mock_question_u9_1'
);

console.log('✅', result.feedback);
// "⚽ Bra! Du såg att Marcus var fri på kanten!"
```

---

## 📂 Fil-struktur

```
SambaIQ/src/
├── data/
│   └── mockAIQuestions.ts          # Mock question data (U7-U17)
│
├── services/
│   ├── mockQuestionService.ts      # Service för mock questions
│   ├── questionGenerationService.ts # Integrerad med mock support
│   └── validationAI.ts             # Validerar mock questions
```

---

## 🎮 Använda Mock Questions

### **Method 1: Via Question Generation Service (Rekommenderat)**

```typescript
// Automatisk rotation genom frågor
const question = await questionGenerationService.generateAIQuestion({
  difficulty: 'U7',
  playerLevel: 1,
  playerAge: 7
});

// Första gången: Fråga 1
// Andra gången: Fråga 2
// etc... roterar igenom alla 10
```

### **Method 2: Direkt från Mock Service**

```typescript
import { mockQuestionService } from './services/mockQuestionService';

// Get next question (rotates)
const question = mockQuestionService.getNextQuestion('U9');

// Get random question
const randomQ = mockQuestionService.getRandomQuestion('U11');

// Get specific question by index
const question5 = mockQuestionService.getQuestionByIndex('U7', 4);

// Get all questions for level
const allU7 = mockQuestionService.getAllQuestions('U7');
```

### **Method 3: Direkt från Data**

```typescript
import { allMockQuestions, getRandomMockQuestion } from './data/mockAIQuestions';

// Get all U7 questions
const u7Questions = allMockQuestions.U7;

// Get random U9 question
const randomU9 = getRandomMockQuestion('U9');
```

---

## 🧪 Test Scenarios

### **Test 1: U7 Beginner - Enkelt Skott**

```typescript
const question = mockQuestionService.getQuestionByIndex('U7', 0);

// Question: "Du har bollen. Skjut mot det gula målet!"
// Expected: Skott från (50, 25) till (50, 5)
// Difficulty: 1/10
```

### **Test 2: U9 - Passa Runt Försvarare**

```typescript
const question = mockQuestionService.getQuestionByIndex('U9', 3);

// Question: "En försvarare blockerar. Passa runt honom till Alex!"
// Expected: Pass som INTE går genom (50, 32)
// Difficulty: 4/10
```

### **Test 3: U11 - Numerärt Överläge**

```typescript
const question = mockQuestionService.getQuestionByIndex('U11', 0);

// Question: "Ni är 3 mot 2! Sarah på kanten är mest fri!"
// Expected: Pass till (70, 30) - inte till Alex (50, 40)
// Difficulty: 5/10
// Tactical Principle: "Numerärt överläge"
```

### **Test 4: U15 - Kontraanfall**

```typescript
const question = mockQuestionService.getQuestionByIndex('U15', 0);

// Question: "Kontraanfall! Lucas springer mot mål. Spela djupled DIREKT!"
// Expected: Snabb pass till (65, 22)
// Difficulty: 8/10
// Tactical Principle: "Transitions"
```

---

## 📊 Statistics & Monitoring

```typescript
// Get stats
const stats = mockQuestionService.getStats();

console.log(stats);
// {
//   totalQuestions: 24,
//   byDifficulty: {
//     U7: 10,
//     U9: 10,
//     U11: 2,
//     U13: 1,
//     U15: 1,
//     U17: 1
//   },
//   usedQuestions: 5
// }

// Check if questions available
if (mockQuestionService.hasQuestionsFor('U11')) {
  console.log('U11 questions ready for testing!');
}

// Reset used questions
mockQuestionService.reset();
```

---

## 🔄 Modes Comparison

| Mode | Use Case | Pros | Cons |
|------|----------|------|------|
| **mock** | Testing, Development | Free, Fast, Consistent | Limited questions |
| **ai** | Production | Unlimited, Dynamic | Costs money, Requires API key |
| **template** | Fallback | Always works, Free | Only 6-7 scenarios |

### **Switching Modes:**

```typescript
// Mock mode (testing)
questionGenerationService.setMode('mock');
questionGenerationService.setUseMockData(true);

// AI mode (production)
questionGenerationService.setMode('ai');
questionGenerationService.setAIEnabled(true);
questionGenerationService.setUseMockData(false);

// Template mode (fallback)
questionGenerationService.setMode('template');
```

---

## ✅ Test Checklist

### **För varje nivå (U7-U17):**

- [ ] Load mock question
- [ ] Render på DrawingGameScreen
- [ ] Draw correct answer → Förvänta SUCCESS
- [ ] Draw wrong target → Förvänta feedback med hint
- [ ] Draw blocked path → Förvänta blockerad_väg error
- [ ] Check XP calculation
- [ ] Check Tactical IQ update
- [ ] Verify progression saving
- [ ] Test all 10 questions för nivån

### **U7 Tests (10 questions):**
- [ ] Question 1: Basic shoot
- [ ] Question 2: Pass to Emma
- [ ] Question 3: Corner shoot
- [ ] Question 4: Pass to Lucas
- [ ] Question 5: Free shot
- [ ] Question 6: Pass to Mia
- [ ] Question 7: Left side shot
- [ ] Question 8: Pass to Oliver
- [ ] Question 9: Direct shot
- [ ] Question 10: Pass to Sophia

### **U9 Tests (10 questions):**
- [ ] Question 1: Pass to Marcus (free on wing)
- [ ] Question 2: Goalkeeper positioning
- [ ] Question 3: Pass in running direction
- [ ] Question 4: Pass around defender
- [ ] Question 5: Corner precision
- [ ] Question 6: Choose freest player
- [ ] Question 7: Through ball
- [ ] Question 8: Position for better shot
- [ ] Question 9: Central pass
- [ ] Question 10: Wide pass to wing

---

## 🐛 Troubleshooting

### **Problem: No mock questions for U15**

```
⚠️ Warning: Only 1 mock question for U15
```

**Solution:** Add more questions in `mockAIQuestions.ts`:

```typescript
export const mockQuestionsU15: AIQuestionResponse[] = [
  // Existing question...
  
  // Add 9 more like this:
  {
    questionContext: {
      question_text: "...",
      expected_action: "passning",
      // ... etc
    },
    visualSetup: { ... },
    // ...
  }
];
```

### **Problem: Mock questions repeat too quickly**

```typescript
// Reset to start from beginning
mockQuestionService.reset();

// Or use random mode
const question = mockQuestionService.getRandomQuestion('U9');
```

### **Problem: Wrong difficulty level**

```typescript
// Mock service auto-fallback to U7 if level not found
const question = mockQuestionService.getNextQuestion('U99'); // Falls back to U7
```

---

## 📝 Adding New Mock Questions

**Template:**

```typescript
{
  questionContext: {
    question_text: "Describe the scenario and what to do",
    expected_action: "passning" | "skott" | "rörelse" | "positionering",
    learning_goal: "What the player should learn",
    tactical_principle: "Tactical concept (optional)",
    source: "Barcelona La Masia", // or other source
    scenario_type: "passningsspel",
    player_role: "mittfältare",
    difficulty_level: "U11",
    target_zone: [{x: 70, y: 30}],
    target_name: "Sarah",
    player_names: {
      target: "Sarah",
      blockers: ["försvararen"],
      teammates: ["Sarah", "Alex"]
    },
    blocked_by: [{x: 50, y: 35}], // Optional
    success_message: "Success feedback with player name",
    failure_hints: {
      wrong_target: "Hint about correct target",
      blocked_path: "Hint about blocked path",
      wrong_action: "Hint about correct action"
    }
  },
  visualSetup: {
    playerPosition: {x: 30, y: 50},
    teammates: [
      {name: "Sarah", position: {x: 70, y: 30}, isFree: true},
      {name: "Alex", position: {x: 50, y: 40}, isFree: false}
    ],
    opponents: [
      {position: {x: 45, y: 35}, isBlocking: false}
    ],
    goalkeeperPosition: {x: 50, y: 5}
  },
  scenarioDescription: "Short description",
  expectedDifficulty: 5, // 1-10
  aiConfidence: 0.85 // 0-1
}
```

---

## 🎯 Next Steps

1. **Test Current Questions**
   - Run through all U7 questions (10)
   - Run through all U9 questions (10)
   - Verify ValidationAI works correctly

2. **Add More Questions**
   - Complete U11 (need 8 more)
   - Complete U13 (need 9 more)
   - Complete U15 (need 9 more)
   - Complete U17 (need 9 more)

3. **Integration Testing**
   - Test with real DrawingGameScreen
   - Verify XP calculation
   - Test progression updates
   - Check feedback quality

4. **Ready for GPT-4**
   - Once mock tests pass, switch to AI mode
   - Add API key
   - Compare AI vs mock quality

---

## 📚 Summary

**Mock Questions ger oss:**
- ✅ 24 testfrågor (20 komplett för U7 & U9)
- ✅ Fri testing utan API-kostnader
- ✅ Snabb iteration
- ✅ Konsistenta test-scenarios
- ✅ Full ValidationAI testning

**Status:**
- ✅ Mock system byggt
- ✅ Integration klar
- ⏳ Behöver fler frågor för U11-U17
- ⏳ Behöver testing på device

**Next:** Testa alla mock questions och verifiera att ValidationAI fungerar perfekt!


