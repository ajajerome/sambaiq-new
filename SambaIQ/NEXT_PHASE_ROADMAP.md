# 🚀 Next Phase Roadmap: AI + Supabase + Single User Testing

## 📋 Översikt
Implementera AI-genererade scenarios och Supabase-integration för att möjliggöra testning med 1 aktiv användare.

---

## 🎯 Slutmål (Fas 1)
✅ **1 användare kan:**
- Registrera sig i appen
- Få personliga AI-genererade scenarios
- Få sin progress sparad i databasen
- Se sina stats och achievements
- Använda appen helt funktionellt

---

## 📊 Nuläge (Vad vi har)

### ✅ Fungerar:
- DrawingGameScreen med validering
- Hårdkodade scenarios (8 st i `scenarios.ts`)
- Smart Drawing Engine (lokalt)
- Onboarding flow
- Progression system (UI)
- AsyncStorage för lokal data

### ❌ Saknas:
- Supabase-konfiguration
- User authentication
- AI scenario generation
- Cloud data persistence
- Real-time progress tracking

---

## 🗓️ Implementation Plan

### **STEG 1: Supabase Setup (Dag 1-2)**

#### 1.1 Skapa Supabase Project
```bash
# På supabase.com:
1. Skapa nytt projekt: "sambaiq-dev"
2. Kopiera URL och anon key
3. Skapa .env fil lokalt
```

#### 1.2 Database Schema
```sql
-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP DEFAULT NOW(),
  name TEXT,
  age INTEGER,
  jersey_number INTEGER,
  team_color TEXT,
  position TEXT,
  region TEXT,
  total_xp INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_activity TIMESTAMP
);

-- Scenarios Table (AI-generated)
CREATE TABLE scenarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP DEFAULT NOW(),
  title TEXT NOT NULL,
  description TEXT,
  type TEXT, -- 'shooting', 'passing', 'dribbling', 'theory_practice'
  difficulty INTEGER, -- 1-10
  age_group TEXT, -- '7-9', '10-12', '13-16'
  setup JSONB NOT NULL, -- Scenario configuration
  expected_solution JSONB,
  learning_objective TEXT,
  ai_generated BOOLEAN DEFAULT false,
  ai_prompt TEXT,
  usage_count INTEGER DEFAULT 0
);

-- User Progress Table
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  completed BOOLEAN DEFAULT false,
  score INTEGER, -- 0-100
  time_spent INTEGER, -- seconds
  attempts INTEGER DEFAULT 1,
  drawing_path JSONB, -- User's actual drawing
  validation_result JSONB -- Details about validation
);

-- Achievements Table
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL,
  earned_at TIMESTAMP DEFAULT NOW(),
  badge_data JSONB -- Badge details
);

-- Daily Challenges Table
CREATE TABLE daily_challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE UNIQUE NOT NULL DEFAULT CURRENT_DATE,
  scenario_id UUID REFERENCES scenarios(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 1.3 Row Level Security (RLS)
```sql
-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

-- Policies (users can only see their own data)
CREATE POLICY "Users can view own data" 
  ON users FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own data" 
  ON users FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can view own progress" 
  ON user_progress FOR SELECT 
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own progress" 
  ON user_progress FOR INSERT 
  WITH CHECK (user_id = auth.uid());
```

#### 1.4 Konfigurera App
```typescript
// .env (SKAPA DENNA FIL)
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

// src/services/supabase.ts (UPPDATERA)
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

---

### **STEG 2: User Authentication (Dag 2-3)**

#### 2.1 Simple Auth (Email/Password för test)
```typescript
// src/services/auth.ts (NY FIL)
import { supabase } from './supabase';

export async function signUp(email: string, password: string, userData: any) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: userData // name, age, etc from onboarding
    }
  });
  return { data, error };
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  return { data, error };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

export function getCurrentUser() {
  return supabase.auth.getUser();
}
```

#### 2.2 Uppdatera Onboarding
- Lägg till email/password steg ELLER
- Använd "anonym användare" för snabb testning
- Spara profil till Supabase users table

---

### **STEG 3: AI Scenario Generation (Dag 3-5)**

#### 3.1 Välj AI Service
**Alternativ:**

**A) OpenAI GPT-4** (Rekommenderad för start)
- Bäst för strukturerad output
- Bra "reasoning" för pedagogiska scenarios
- ~$0.01-0.03 per scenario

**B) Claude (Anthropic)**
- Bra för längre context
- Säkrare guardrails för barn
- ~$0.02-0.04 per scenario

**C) Supabase Edge Functions + OpenAI**
- Serverless approach
- Kan cacha scenarios
- Billigare i längden

#### 3.2 AI Prompt Template
```typescript
// src/services/aiScenarioGenerator.ts (NY FIL)
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY
});

export async function generateScenario(params: {
  age: number;
  level: number;
  learningObjective?: string;
  type: 'shooting' | 'passing' | 'dribbling' | 'theory_practice';
}) {
  const prompt = `
Du är en erfaren fotbollstränare som skapar pedagogiska scenarios för barn.

ANVÄNDARINFO:
- Ålder: ${params.age} år
- Nivå: ${params.level} (1-10)
- Fokus: ${params.type}
- Lärandemål: ${params.learningObjective || 'Generell utveckling'}

UPPGIFT:
Skapa ett interaktivt fotbollsscenario som:
1. Är lämpligt för ålder och nivå
2. Har tydlig pedagogisk vinkel
3. Kan ritas av användaren på en fotbollsplan
4. Har ett korrekt svar som kan valideras

OUTPUT FORMAT (JSON):
{
  "title": "Kort beskrivande titel",
  "description": "Vad användaren ska göra (2-3 meningar)",
  "type": "${params.type}",
  "difficulty": 1-10,
  "setup": {
    "playerPosition": { "x": 50, "y": 80 },
    "targetArea": { "x": 50, "y": 10, "radius": 15 },
    "obstacles": [],
    "teammates": [],
    "opponents": []
  },
  "expectedSolution": {
    "startZone": "C4",
    "endZone": "B1",
    "direction": "upward",
    "pathType": "straight"
  },
  "learningObjective": "Vad spelaren lär sig",
  "hint": "Tips om spelaren kör fast",
  "feedbackMessages": {
    "success": "Bra jobbat meddelande",
    "fail": "Uppmuntrande feedback"
  }
}

Använd svenska. Var pedagogisk och uppmuntrande. Fokusera på lärande, inte bara "rätt svar".
`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'Du är en expert på fotbollspedagogik och skapar scenarios för barn 7-16 år. Följ UEFA och FIFA:s utvecklingsriktlinjer.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    response_format: { type: 'json_object' },
    temperature: 0.8 // Kreativitet vs konsekvens
  });

  const scenario = JSON.parse(response.choices[0].message.content!);
  return scenario;
}
```

#### 3.3 Scenario Service (Uppdatera befintlig)
```typescript
// src/services/scenarioService.ts (UPPDATERA)
import { generateScenario } from './aiScenarioGenerator';
import { supabase } from './supabase';
import { hardcodedScenarios } from '../data/scenarios';

export async function getNextScenario(userId: string) {
  // 1. Check user progress
  const { data: progress } = await supabase
    .from('user_progress')
    .select('scenario_id')
    .eq('user_id', userId)
    .eq('completed', true);
  
  const completedIds = progress?.map(p => p.scenario_id) || [];
  
  // 2. Try to get unused scenario from DB
  const { data: dbScenario } = await supabase
    .from('scenarios')
    .select('*')
    .not('id', 'in', `(${completedIds.join(',')})`)
    .limit(1)
    .single();
  
  if (dbScenario) {
    return dbScenario;
  }
  
  // 3. Generate new AI scenario
  const { data: user } = await supabase
    .from('users')
    .select('age, current_level')
    .eq('id', userId)
    .single();
  
  const aiScenario = await generateScenario({
    age: user.age,
    level: user.current_level,
    type: determineNextType(progress)
  });
  
  // 4. Save to DB
  const { data: saved } = await supabase
    .from('scenarios')
    .insert({
      ...aiScenario,
      ai_generated: true
    })
    .select()
    .single();
  
  return saved;
}

function determineNextType(progress: any[]) {
  // Logic to balance different scenario types
  // Could be: least practiced type, or follow curriculum
  return 'shooting'; // Placeholder
}
```

---

### **STEG 4: Data Persistence (Dag 5-6)**

#### 4.1 Save Progress After Each Scenario
```typescript
// src/services/progressService.ts (NY FIL)
import { supabase } from './supabase';

export async function saveScenarioProgress(data: {
  userId: string;
  scenarioId: string;
  completed: boolean;
  score: number;
  timeSpent: number;
  attempts: number;
  drawingPath: any;
  validationResult: any;
}) {
  const { error } = await supabase
    .from('user_progress')
    .insert({
      user_id: data.userId,
      scenario_id: data.scenarioId,
      completed: data.completed,
      score: data.score,
      time_spent: data.timeSpent,
      attempts: data.attempts,
      drawing_path: data.drawingPath,
      validation_result: data.validationResult
    });
  
  if (error) throw error;
  
  // Update user XP and level
  await updateUserXP(data.userId, data.score);
}

async function updateUserXP(userId: string, xpGained: number) {
  const { data: user } = await supabase
    .from('users')
    .select('total_xp, current_level')
    .eq('id', userId)
    .single();
  
  const newXP = user.total_xp + xpGained;
  const newLevel = calculateLevel(newXP);
  
  await supabase
    .from('users')
    .update({
      total_xp: newXP,
      current_level: newLevel,
      last_activity: new Date().toISOString()
    })
    .eq('id', userId);
}
```

#### 4.2 Integrate with DrawingGameScreen
```typescript
// I DrawingGameScreen.tsx (UPPDATERA)
import { saveScenarioProgress } from '../../services/progressService';
import { getCurrentUser } from '../../services/auth';

// Efter validering:
const handleScenarioComplete = async (isCorrect: boolean) => {
  const user = await getCurrentUser();
  
  await saveScenarioProgress({
    userId: user.data.user.id,
    scenarioId: currentScenario.id,
    completed: isCorrect,
    score: isCorrect ? 100 : 0,
    timeSpent: elapsedTime,
    attempts: attemptCount,
    drawingPath: currentDrawing,
    validationResult: validationDetails
  });
  
  // Show result modal...
};
```

---

### **STEG 5: Testing & Polish (Dag 6-7)**

#### 5.1 Test Checklist
- [ ] Registrera ny användare
- [ ] Onboarding sparar till Supabase
- [ ] AI genererar första scenario
- [ ] Drawing validation fungerar
- [ ] Progress sparas korrekt
- [ ] XP och level uppdateras
- [ ] Nästa scenario är personligt
- [ ] User kan se sin stats
- [ ] Offline fallback fungerar

#### 5.2 Error Handling
- [ ] API rate limits
- [ ] Network errors
- [ ] Invalid AI responses
- [ ] Database constraints
- [ ] Auth session expiry

#### 5.3 Performance
- [ ] Cache scenarios lokalt
- [ ] Pre-generate scenarios i bakgrunden
- [ ] Optimistic UI updates
- [ ] Loading states

---

## 📦 Dependencies to Add

```bash
cd SambaIQ
npm install openai
npm install @supabase/supabase-js
npm install react-native-dotenv  # För .env support
```

Update `package.json`:
```json
{
  "dependencies": {
    "openai": "^4.x.x",
    "@supabase/supabase-js": "^2.x.x",
    "react-native-dotenv": "^3.x.x"
  }
}
```

---

## 💰 Kostnadskalkyl (1 testanvändare)

### OpenAI API:
- GPT-4 Turbo: ~$0.01-0.03 per scenario
- 100 scenarios/månad: ~$1-3/månad
- Helt acceptabelt för testning!

### Supabase:
- Free tier: 500MB database, 50k API requests
- Mer än nog för 1 testanvändare!
- Upgrade vid behov: ~$25/månad för Pro

### Total kostnad för testning: $0-5/månad 🎉

---

## 🎯 Definition of Done (Fas 1)

✅ **1 testanvändare kan:**
1. Registrera sig via appen
2. Genomföra onboarding (sparas i Supabase)
3. Få 10 AI-genererade scenarios baserat på ålder/nivå
4. Rita svar och få validering
5. Se sin progress och XP uppdateras
6. Få nya scenarios anpassade efter prestation
7. Se achievements och badges
8. Använda appen offline med cachade scenarios

---

## 🚦 Next Steps Tomorrow

1. **Skapa Supabase projekt** (15 min)
2. **Konfigurera database schema** (30 min)
3. **Uppdatera supabase.ts med credentials** (10 min)
4. **Testa basic connection** (15 min)
5. **Implementera user registration** (1-2 timmar)

**Total tid estimation:** 5-7 dagar för full implementation

---

## 📝 Notes

- **Namn-feature:** Kan enkelt läggas till senare när Supabase är klart (sparas där istället för AsyncStorage)
- **Offline-first:** Använd AsyncStorage som cache, synka med Supabase när online
- **AI Safety:** Implementera content filtering för barn (OpenAI har inbyggt)
- **Skalning:** Detta setup fungerar för 100+ användare direkt

---

**Status:** REDO ATT STARTA! 🚀  
**Nästa session:** Supabase Setup + Database Schema

