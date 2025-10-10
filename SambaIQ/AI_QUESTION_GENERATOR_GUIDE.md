# 🤖 AI Question Generator - Complete Guide

## 📘 Översikt

**AI Question Generator** använder GPT-4 för att generera dynamiska, personaliserade fotbollsscenarier baserat på:
- Spelarens nivå och ålder
- Taktiska svagheter
- Fokusområden
- Fotbollskunskap från världsledande akademier

---

## 🏗️ Arkitektur

```
┌────────────────────────────────────────────────────────────────────┐
│                  AI Question Generator Flow                         │
└────────────────────────────────────────────────────────────────────┘

1. PLAYER CONTEXT
   {
     playerLevel: 5,
     playerAge: 11,
     tacticalIQ: { passing: 65, attacking: 72 },
     weakness: "numerical_superiority",
     focusArea: "passing"
   }
   ↓
2. KNOWLEDGE SOURCE SELECTION
   → Barcelona La Masia (for passing focus, age 11)
   ↓
3. PROMPT GENERATION
   "Du är expert tränare... Skapa scenario för 11-åring...
    Focus på passning och numerical superiority...
    Använd La Masia principer: trianglar, positionsspel..."
   ↓
4. GPT-4 API CALL
   → Returns structured JSON with question, positions, feedback
   ↓
5. VALIDATION & ENRICHMENT
   → Validates positions are within bounds
   → Adds ValidationAI compatibility
   → Enriches with source references
   ↓
6. QUESTION CONTEXT READY
   {
     question_text: "Ni är 3 anfallare mot 2 försvarare...",
     expected_action: "passning",
     target_zone: [[70, 30]],
     player_names: { target: "Sarah" },
     ...
   }
   ↓
7. PLAYER DRAWS
   ↓
8. VALIDATION AI VALIDATES
   ↓
9. FEEDBACK LOOP RECORDS
   → Learns from player performance
   → Improves future generations
```

---

## 🚀 Quick Start

### **1. Setup API Key**

Lägg till din OpenAI API-nyckel:

```bash
# .env
OPENAI_API_KEY=sk-...your-key-here
```

### **2. Enable AI Mode**

```typescript
import { questionGenerationService } from './services/questionGenerationService';

// Enable AI generation
questionGenerationService.setAIEnabled(true);
questionGenerationService.setMode('ai');
```

### **3. Generate First AI Question**

```typescript
import { aiQuestionGenerator } from './services/aiQuestionGenerator';

const request = {
  playerLevel: 5,
  playerAge: 11,
  difficulty: 'U11',
  focusArea: 'passing',
  weakness: 'numerical_superiority',
  preferredSource: 'Barcelona La Masia'
};

const aiResponse = await aiQuestionGenerator.generateQuestion(request);

console.log('Question:', aiResponse.questionContext.question_text);
// "Ni är 3 anfallare mot 2 försvarare! Hitta den mest fria spelaren."

console.log('Target:', aiResponse.questionContext.target_name);
// "Sarah"

console.log('Learning Goal:', aiResponse.questionContext.learning_goal);
// "Utnyttja numerärt överläge"
```

### **4. Validate Player's Drawing**

```typescript
import { validationAI } from './services/validationAI';

const drawing = {
  type: 'arrow',
  from: {x: 30, y: 50},
  to: {x: 70, y: 30},
  path: [...]
};

const result = validationAI.validate(drawing, aiResponse.questionContext);

if (result.valid) {
  console.log('✅', result.feedback);
  // "⚽ Utmärkt! Du såg att Sarah var den mest fria spelaren!"
} else {
  console.log('❌', result.feedback);
  console.log('💡 Hint:', result.hint);
}
```

### **5. Record Feedback**

```typescript
import { aiFeedbackLoop } from './services/aiFeedbackLoop';

aiFeedbackLoop.recordFromValidation(
  'ai_question_123',
  aiResponse.questionContext,
  result,
  {
    level: 5,
    age: 11,
    attemptNumber: 2,
    timeSpent: 45
  }
);

// Analyze after 10+ questions
const summary = aiFeedbackLoop.analyzeFeedback();
console.log('Success Rate:', summary.averageSuccessRate);
console.log('Recommendations:', summary.recommendedAdjustments);
```

---

## 📚 Knowledge Sources

AI Question Generator har djup kunskap från 7 världsledande källor:

### **1. FIFA Grassroots Programme** (U7-U9)
```
Focus: Fun, basic skills, simple concepts
Principer:
  - Enkelt passningsspel
  - Grundläggande skott
  - Positionering nära bollen
Undvik: Taktik, Formationer, Komplexa rörelser
```

**Exempel-fråga:**
> "Du har bollen. Din kompis Marcus står framför målet. Passa till honom!"

### **2. SVFF Spelarutveckling** (U7-U12)
```
Focus: Nordic approach, player development, learning through play
Principer:
  - Lek och glädje
  - Utveckling före resultat
  - Alla ska spela
  - Gradvis progression
```

**Exempel-fråga:**
> "Sarah är fri! Kan du passa bollen till henne så hon får chansen att skjuta?"

### **3. Barcelona La Masia** (U10-U16)
```
Focus: Possession, positional play, triangles, pass-and-move
Principer:
  - Behåll bollen
  - Trianglar och tremansspel
  - Rondos och passningsspel
  - Utnyttja ytor
Keywords: Positionsspel, Tiki-taka
```

**Exempel-fråga:**
> "Ni är 3 mot 2! Skapa en triangel genom att passa till Sarah på kanten eller Alex i mitten. Vem är mer fri?"

### **4. Ajax TIPS Method** (U10-U16)
```
Focus: Technique, Insight, Personality, Speed
Principer:
  - Timing (rätt tidpunkt)
  - Insight (spelförståelse)
  - Positioning (rätt placering)
  - Space (ytor och rum)
```

**Exempel-fråga:**
> "Kasper springer mot ytan bakom försvararen. Tajma din passning perfekt - inte för tidigt, inte för sent!"

### **5. UEFA Pro License** (U13+)
```
Focus: Advanced tactics, transitions, game management
Principer:
  - Övergångsspel (transitions)
  - Zonförsvar
  - Pressing och counter-pressing
  - Etablerad anfallsspel
Keywords: Taktisk disciplin, Formationsspel
```

**Exempel-fråga:**
> "Kontraanfall! Ni vann bollen i defensiv zon. Kasper springer mot mål. Spela djupled direkt innan försvararna hinner organisera sig!"

### **6. Man City Academy** (U12-U16)
```
Focus: Guardiola philosophy, numerical superiority, space
Principer:
  - Numerärt överläge
  - Positionell överlägsenhet
  - Snabb omställning
  - Hög press
Keywords: Överspel, Tredjemansrörelse, Halvrummen
```

**Exempel-fråga:**
> "4 mot 3 i överspel! De har täckt Alex och Marcus. Men Sarah är helt fri i halvrummet - utnyttja ytan!"

### **7. General** (Alla nivåer)
```
Allmän fotbollskunskap för situationer utan specifik källa
```

---

## 🎯 Request Parameters

### **AIQuestionRequest**

```typescript
interface AIQuestionRequest {
  // REQUIRED
  playerLevel: number;      // 1-20 (current player level)
  playerAge: number;        // 7-17
  difficulty: DifficultyLevel; // 'U7' | 'U9' | 'U11' | 'U13' | 'U15' | 'U17' | 'Senior'
  
  // OPTIONAL - Focus Areas
  focusArea?: 'passing' | 'shooting' | 'positioning' | 'defending';
  weakness?: string;        // e.g., "numerical_superiority", "through_balls"
  recentScenarios?: string[]; // IDs of recently played scenarios to avoid
  
  // OPTIONAL - Tactical Context
  tacticalIQ?: {
    passing?: number;       // 0-100
    attacking?: number;     // 0-100
    defending?: number;     // 0-100
    positioning?: number;   // 0-100
  };
  
  // OPTIONAL - Source
  preferredSource?: KnowledgeSource;
  
  // OPTIONAL - Formation
  formation?: '7v7' | '9v9' | '11v11';
}
```

### **Example Requests**

**Beginner (7-year-old):**
```typescript
{
  playerLevel: 1,
  playerAge: 7,
  difficulty: 'U7',
  focusArea: 'shooting'
}
// → Simple shooting scenario with clear target
```

**Intermediate (11-year-old struggling with passing):**
```typescript
{
  playerLevel: 5,
  playerAge: 11,
  difficulty: 'U11',
  focusArea: 'passing',
  weakness: 'blocked_paths',
  tacticalIQ: {
    passing: 45,  // Low!
    attacking: 72
  },
  preferredSource: 'Barcelona La Masia'
}
// → Passing scenario teaching how to pass around defenders
```

**Advanced (15-year-old):**
```typescript
{
  playerLevel: 15,
  playerAge: 15,
  difficulty: 'U15',
  focusArea: 'positioning',
  weakness: 'numerical_superiority',
  tacticalIQ: {
    passing: 85,
    attacking: 82,
    positioning: 68  // Needs work
  },
  preferredSource: 'Man City Academy',
  recentScenarios: ['scenario_1', 'scenario_2']
}
// → Advanced överspel scenario (3v2 or 4v3)
```

---

## 🔧 Configuration

### **Enable/Disable AI**

```typescript
// Enable AI generation
questionGenerationService.setAIEnabled(true);

// Disable AI (fallback to templates)
questionGenerationService.setAIEnabled(false);

// Check current config
const config = questionGenerationService.getConfig();
console.log('AI Enabled:', config.aiEnabled);
console.log('Mode:', config.mode);
```

### **Switch Modes**

```typescript
// Use AI for all questions
questionGenerationService.setMode('ai');

// Use templates (hardcoded scenarios)
questionGenerationService.setMode('template');
```

### **Fallback Behavior**

```typescript
// In questionGenerationService.ts
const CONFIG = {
  mode: 'ai',
  aiEnabled: true,
  fallbackToTemplate: true  // If AI fails, use templates
};
```

---

## 📊 Feedback Loop

### **Why Feedback Loop?**

AI får bättre genom att lära sig från:
1. **Player performance** - Lyckas spelare? Hur många försök behövs?
2. **Validation issues** - Vilka fel gör spelarna mest?
3. **Difficulty accuracy** - Matchar AI:ns svårighetsbedömning verkligheten?
4. **Engagement** - Spenderar spelarna tid på frågan?

### **Recording Feedback**

```typescript
// Automatically after each question
aiFeedbackLoop.recordFromValidation(
  questionId,
  questionContext,
  validationResult,
  {
    level: playerLevel,
    age: playerAge,
    attemptNumber: attempts,
    timeSpent: secondsSpent
  }
);
```

### **Analyzing Feedback**

```typescript
// Get summary
const summary = aiFeedbackLoop.analyzeFeedback();

console.log('Total Questions:', summary.totalQuestions);
console.log('Success Rate:', summary.averageSuccessRate);
console.log('Average Score:', summary.averageScore);
console.log('Common Issues:', summary.mostCommonIssues);
console.log('Difficulty Accuracy:', summary.averageDifficultyAccuracy);
console.log('Recommendations:', summary.recommendedAdjustments);
```

**Example Output:**
```javascript
{
  totalQuestions: 45,
  averageSuccessRate: 0.67,  // 67% success
  averageScore: 72,
  mostCommonIssues: [
    'blocked_path',
    'wrong_target',
    'fel_handling'
  ],
  averageDifficultyAccuracy: 0.82,  // 82% accuracy
  recommendedAdjustments: [
    'Många ritar genom blockerade zoner - förtydliga hinderpositioner',
    'Förvirring om handling - förtydliga om spelaren ska passa eller skjuta'
  ]
}
```

### **Exporting Data for Training**

```typescript
// Export all feedback as JSON
const feedbackData = aiFeedbackLoop.exportFeedbackData();

// Send to AI training pipeline
await fetch('https://api.sambaiq.com/ai/training', {
  method: 'POST',
  body: feedbackData
});

// Or save locally
fs.writeFileSync('feedback_data.json', feedbackData);
```

---

## 🎮 Integration Example

### **Complete Flow in GameScreen**

```typescript
import { aiQuestionGenerator } from '../services/aiQuestionGenerator';
import { validationAI } from '../services/validationAI';
import { aiFeedbackLoop } from '../services/aiFeedbackLoop';

// 1. Generate AI Question
const handleGenerateNewQuestion = async () => {
  const request = {
    playerLevel: userProfile.level,
    playerAge: userProfile.age,
    difficulty: getDifficultyLevel(userProfile.age),
    focusArea: userProfile.weakestSkill,
    tacticalIQ: userProfile.tacticalIQ,
    recentScenarios: getRecentScenarioIds()
  };
  
  try {
    const aiResponse = await aiQuestionGenerator.generateQuestion(request);
    setQuestionContext(aiResponse.questionContext);
    setVisualSetup(aiResponse.visualSetup);
    setQuestionId(`ai_${Date.now()}`);
    
    console.log('✅ AI Question generated!');
  } catch (error) {
    console.error('❌ AI generation failed, using template');
    // Fallback to template
  }
};

// 2. Validate Drawing
const handleDrawingComplete = async (path, type) => {
  const drawing = convertToRawDrawing(path, type);
  const result = validationAI.validate(drawing, questionContext);
  
  setValidationResult(result);
  setGameState(result.valid ? 'success' : 'fail');
  
  // 3. Record Feedback
  aiFeedbackLoop.recordFromValidation(
    questionId,
    questionContext,
    result,
    {
      level: userProfile.level,
      age: userProfile.age,
      attemptNumber: attempts,
      timeSpent: getTimeSpent()
    }
  );
};

// 4. Show Results
{validationResult && (
  <Text>{validationResult.feedback}</Text>
)}
```

---

## 💰 Cost Estimation

### **GPT-4 Pricing (2024)**

| Model | Input | Output | Est. per Question |
|-------|-------|--------|-------------------|
| GPT-4 | $0.03/1K tokens | $0.06/1K tokens | ~$0.05 |
| GPT-4-Turbo | $0.01/1K tokens | $0.03/1K tokens | ~$0.02 |
| GPT-4o | $0.005/1K tokens | $0.015/1K tokens | ~$0.01 |

**Recommendation:** Use GPT-4o för bästa balans mellan kostnad och kvalitet.

### **Monthly Cost Estimate**

```
100 active users × 10 questions/day × 30 days = 30,000 questions/month
30,000 × $0.01 = $300/month

With caching & optimization: ~$150-200/month
```

### **Cost Optimization Strategies**

1. **Cache Common Questions** - Spara populära frågor
2. **Template Fallback** - Använd templates för basic scenarios
3. **Batch Generation** - Generera 10-20 frågor samtidigt
4. **Smart Triggering** - AI endast för advanced players eller nya scenarios

---

## 🔒 Security & Best Practices

### **API Key Management**

```typescript
// ❌ NEVER commit API key to git
const apiKey = 'sk-...'

// ✅ Use environment variables
const apiKey = process.env.OPENAI_API_KEY

// ✅ Use secure backend
const response = await fetch('https://api.sambaiq.com/generate-question', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${userToken}` },
  body: JSON.stringify(request)
});
```

### **Rate Limiting**

```typescript
// Limit AI generations per user
const AI_LIMITS = {
  free: 3,    // 3 AI questions per day
  premium: 50 // 50 AI questions per day
};

if (userGenerationsToday >= AI_LIMITS[userTier]) {
  // Fallback to templates
  useTemplate();
}
```

### **Content Moderation**

```typescript
// Always validate AI output
private validateQuestionContext(context: QuestionContext): void {
  // Check positions
  // Check language appropriateness
  // Check tactical validity
  if (!isValid) throw new Error('Invalid AI output');
}
```

---

## 🐛 Troubleshooting

### **Problem: API Key Error**

```
Error: GPT-4 API error: 401 - Invalid authentication
```

**Solution:**
```bash
# Check .env file
cat .env | grep OPENAI_API_KEY

# Verify key is loaded
console.log(process.env.OPENAI_API_KEY); // Should NOT be empty
```

### **Problem: Slow Response**

```
Timeout after 30 seconds
```

**Solution:**
```typescript
// Increase timeout
const AI_CONFIG = {
  timeout: 60000  // 60 seconds
};

// Or use streaming
const response = await openai.chat.completions.create({
  model: 'gpt-4o',
  stream: true
});
```

### **Problem: Poor Quality Questions**

**Solution:**
```typescript
// 1. Improve prompt specificity
// 2. Add more examples to knowledge base
// 3. Use feedback loop recommendations
const summary = aiFeedbackLoop.analyzeFeedback();
console.log('Recommendations:', summary.recommendedAdjustments);

// 4. Adjust temperature
const AI_CONFIG = {
  temperature: 0.5  // Lower = more consistent
};
```

---

## 📈 Future Improvements

1. **Fine-tuning** - Train custom model on SambaIQ data
2. **Multi-language** - Generate questions in English, German, Spanish
3. **Image Generation** - Generate custom pitch diagrams
4. **Voice Narration** - Text-to-speech for questions
5. **Video Integration** - Link to real match examples

---

## 📚 Summary

**AI Question Generator har förvandlat SambaIQ till:**
- 🤖 Dynamisk fråge-generering med GPT-4
- 🧠 7 världsledande fotbollskällor
- 📊 Kontinuerlig förbättring genom feedback
- 🎯 Personaliserad träning per spelare
- ♾️ Oändligt antal unika scenarios

**Status:**
- ✅ AI Generator byggd
- ✅ Knowledge Sources implementerade
- ✅ Feedback Loop aktiv
- ✅ Integration klar
- ⏳ Production testing

**Next Steps:**
1. Add OpenAI API key
2. Enable AI mode: `questionGenerationService.setAIEnabled(true)`
3. Generate first question
4. Monitor feedback and iterate

---

**Built with ❤️ and 🤖 for SambaIQ**


