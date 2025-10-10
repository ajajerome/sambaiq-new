# 🎯 ValidationAI & Question Generation Guide

## 📘 Översikt

**ValidationAI** och **Question Generation Service** är nu integrerade i SambaIQ! Detta system tolkar spelarens ritning i kontext av frågan som ställs och ger pedagogisk, åldersanpassad feedback.

---

## 🏗️ Arkitektur

```
┌─────────────────────────────────────────────────────────────┐
│                     SambaIQ Flow                             │
└─────────────────────────────────────────────────────────────┘

1. SCENARIO LADDAS
   ↓
2. QuestionGenerationService genererar QuestionContext
   {
     question_text: "Du ser att Marcus är fri..."
     expected_action: "passning"
     target_zone: [[70, 25]]
     player_names: { target: "Marcus" }
   }
   ↓
3. SPELARE RITAR
   {
     type: "arrow"
     from: {x: 40, y: 40}
     to: {x: 70, y: 25}
     path: [...]
   }
   ↓
4. ValidationAI VALIDERAR
   ✅ Rätt handling? (passning)
   ✅ Rätt destination? (till Marcus)
   ✅ Blockerad väg? (försvarare)
   ✅ Inom plan?
   ✅ Rätt avstånd?
   ↓
5. PERSONALISERAD FEEDBACK
   Success: "🎯 Brilliant pass! Du såg att Marcus var fri!"
   Failure: "Du ska passa till Marcus, inte dit."
   Hint: "Marcus är den gröna spelaren på högerkanten"
```

---

## 📂 Nya Filer

### 1. **Types: `src/types/questionContext.ts`**

Definierar alla types för systemet:

```typescript
export interface QuestionContext {
  question_text: string;
  expected_action: ExpectedAction; // 'passning', 'skott', etc
  learning_goal: string;
  source: KnowledgeSource;
  difficulty_level: DifficultyLevel; // U7, U9, U11, etc
  target_zone: ZoneDefinition;
  target_name?: string; // "Marcus"
  blocked_by?: ZoneDefinition;
  player_names?: {
    target?: string;
    blockers?: string[];
  };
  // ... och mer
}

export interface ValidationResult {
  valid: boolean;
  score: number; // 0-100
  feedback: string; // Personaliserad feedback
  hint?: string;
  suggestion?: string;
  learning_achieved?: string;
  source_reference?: string;
  xp_earned?: number;
}
```

### 2. **ValidationAI: `src/services/validationAI.ts`**

Huvudmotorn som validerar ritningar:

```typescript
export class ValidationAI {
  validate(drawing: RawDrawing, context: QuestionContext): ValidationResult {
    // 1. Rätt handling?
    // 2. Inom planen?
    // 3. Rätt destination?
    // 4. Blockerad väg?
    // 5. Rätt avstånd?
    // → Genererar personaliserad feedback
  }
}
```

**Viktningsystem:**
- ❌ **Fel handling** → Score: 0 (du måste passa, inte röra dig)
- ❌ **Fel destination** → Score: 30 (nära men fel spelare)
- ❌ **Blockerad väg** → Score: 40 (rätt idé men blockerad)
- ❌ **För kort/lång** → Score: 50 (rätt riktning men fel avstånd)
- ✅ **Success!** → Score: 100

**Åldersanpassad feedback:**

| Ålder | Success | Failure | Tactical Insight |
|-------|---------|---------|------------------|
| U7-U9 | "🌟 Perfekt! Du hittade Marcus!" | "Marcus är den gröna spelaren" | ❌ Ingen |
| U10-U12 | "⚽ Bra jobbat! Du såg att Marcus var bästa valet!" | "Leta efter fria ytor runt försvararen" | ✅ Enkel |
| U13+ | "🎯 Utmärkt taktiskt val! Passningen var optimal." | "Överväg tredjemansrörelse eller rörelse för att öppna passningslinje" | ✅ Avancerad |

### 3. **Question Generation: `src/services/questionGenerationService.ts`**

Genererar QuestionContext från befintliga scenarios:

```typescript
export class QuestionGenerationService {
  generateQuestionContext(scenario: ScenarioType): QuestionContext {
    // Välj rätt template baserat på scenario
    // Extrahera spelarnamn (Marcus, Sarah, etc)
    // Bygg QuestionContext med all info
  }
}
```

**Templates:**
- `shooting_basic` - Enkel skottsituation
- `shooting_goalkeeper` - Målvakt på fel sida
- `passing_basic` - Passa till fri spelare
- `passing_blocked` - Passa runt försvarare
- `passing_numerical_superiority` - Överspel (3v2)
- `counter_attack` - Kontraanfall
- `positioning_defensive` - Defensiv positionering

### 4. **Integration: `src/components/common/DrawingGameScreen.tsx`**

Uppdaterad för att använda ValidationAI:

```typescript
// Generera context när scenario laddas
useEffect(() => {
  const context = questionGenerationService.generateQuestionContext(scenario);
  setQuestionContext(context);
}, [scenario.id]);

// Validera med ValidationAI
const runValidationAI = async (path, type) => {
  const drawing = convertToRawDrawing(path);
  const result = validationAI.validate(drawing, questionContext);
  setValidationResult(result);
  setGameState(result.valid ? 'success' : 'fail');
};

// Visa personaliserad feedback
{validationResult && (
  <Text>{validationResult.feedback}</Text>
  {validationResult.hint && <Text>💡 {validationResult.hint}</Text>}
  {validationResult.learning_achieved && <Text>📚 {validationResult.learning_achieved}</Text>}
)}
```

---

## 🎮 Hur Det Fungerar (Exempel)

### **Scenario 2: "Hjälp din Kompis"**

#### 1. Question Context Genereras:

```javascript
{
  question_text: "Din lagkamrat Marcus är fri! Passa bollen till Marcus.",
  expected_action: "passning",
  learning_goal: "Identifiera fri spelare och passa enkelt",
  source: "SVFF Spelarutveckling",
  difficulty_level: "U9",
  target_zone: [[70, 25]],  // Marcus position
  blocked_by: [[55, 30]],    // Försvarare
  player_names: {
    target: "Marcus",
    blockers: ["försvararen"]
  }
}
```

#### 2. Spelare Ritar:

```javascript
{
  type: "arrow",
  from: {x: 40, y: 40},  // Start från spelaren
  to: {x: 70, y: 25},    // Slutar vid Marcus
  path: [[40,40], [55,30], [70,25]]  // Går genom försvarare!
}
```

#### 3. ValidationAI Validerar:

```javascript
// ✅ Rätt handling (passning)
// ✅ Rätt destination (Marcus)
// ❌ BLOCKERAD VÄG! (går genom försvarare)

Result: {
  valid: false,
  score: 40,
  issue: "blockerad_väg",
  feedback: "försvararen täcker vägen – försök en annan väg!",
  hint: "Rita runt den röda spelaren",
  show_optimal_path: true
}
```

#### 4. Feedback Visas:

```
😅 Inte riktigt!
Score: 40/100

försvararen täcker vägen – försök en annan väg!

💡 Hint:
Rita runt den röda spelaren
```

---

## 🆚 Jämförelse: Före vs Efter

### **FÖRE (Geometrisk validering):**

```javascript
// Generisk feedback
const isCorrect = endZone === targetZone;
Alert.alert(isCorrect ? "Success" : "Fail");
```

**Feedback:**
- ✅ Success
- ❌ Fail

### **EFTER (ValidationAI):**

```javascript
// Kontextbaserad validering
const result = validationAI.validate(drawing, questionContext);
```

**Feedback:**
- ✅ "🎯 Brilliant pass! Du såg att Marcus var fri!"
- ❌ "Du ska passa till Marcus, inte dit. Marcus är den gröna spelaren."
- 💡 "Hint: försvararen täcker vägen – rita runt!"
- 📚 "Learning: Identifiera fri spelare och passa enkelt"
- 📖 "SVFF rekommenderar: Leta alltid efter fria medspelare"

---

## 🔧 Konfiguration

### **Enable/Disable ValidationAI**

I `DrawingGameScreen.tsx`:

```typescript
const [useValidationAI, setUseValidationAI] = useState<boolean>(true); // ✅ ENABLED by default
```

### **Fallback System**

Systemet har 3 lager:

1. **ValidationAI** (Nya systemet) ✅ **DEFAULT**
2. **SmartDrawingEngine** (Fallback)
3. **Old Geometric Validation** (Fallback)

Om ValidationAI failar → SmartEngine  
Om SmartEngine failar → Old System

---

## 📊 Metrics & Tracking

ValidationAI loggar allt i konsolen:

```
✅ Question context generated: Din lagkamrat Marcus är fri!
🎯 Running ValidationAI...
📊 ValidationAI Result:
  Valid: false
  Score: 40
  Feedback: försvararen täcker vägen – försök en annan väg!
```

---

## 🚀 Nästa Steg

### **TODO 5: Migrera Scenarios**

Alla befintliga scenarios fungerar automatiskt med templates. För bättre kontroll, kan du skapa custom contexts:

```typescript
// I scenarios.ts
'scenario_2': {
  // ... existing data
  customQuestionContext: {
    success_message: "Custom success message!",
    failure_hints: {
      blocked_path: "Custom hint för blockerad väg"
    }
  }
}
```

### **TODO 6: Testing**

Testa följande scenarios:
1. ✅ Scenario 1 (Skott) - Basic shooting
2. ✅ Scenario 2 (Passning) - Blocked pass
3. ✅ Scenario 3 (Positionering) - Defensive positioning
4. ✅ Scenario 4 (Överspel) - Numerical superiority

---

## 🎯 Future: AI-Generated Questions

När AI-service är klar:

```typescript
// AI genererar dynamiska frågor
const aiQuestion = await openai.generateQuestion({
  playerLevel: 5,
  weakness: "positionering",
  source: "Malmö FF U12"
});

// ValidationAI validerar automatiskt!
const result = validationAI.validate(drawing, aiQuestion.context);
```

---

## 📚 Sammanfattning

**ValidationAI** har förvandlat SambaIQ från:
- ❌ Generisk geometrisk validering
- ✅ Kontextbaserad, personaliserad, pedagogisk validering

**Fördelar:**
- 🎯 Personaliserad feedback med spelarnamn
- 📚 Åldersanpassad pedagogik (U7-U17)
- 🧠 Taktisk insikt från fotbollskällor
- 🎮 Bättre användarupplevelse
- 🚀 Redo för AI-genererade frågor

**Status:**
- ✅ Types definierade
- ✅ ValidationAI byggd
- ✅ Question Generation Service byggd
- ✅ Integration med DrawingGameScreen klar
- ⏳ Scenario migration (optional)
- ⏳ Testing

---

**Built with ❤️ for SambaIQ by AI + Jerome**


