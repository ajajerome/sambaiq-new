# 🔌 SambaIQ Engine - B2B Integration Examples
## Hur företag integrerar motorn i sina websystem

**Inspiration från:** Stripe, Twilio, Auth0, Google Maps, OpenAI

---

## 🏗️ INTEGRATION MODELS

### Model 1: REST API (Som Stripe)
Enklast - företaget anropar vårt API

### Model 2: JavaScript SDK (Som Google Maps)
Drop-in widget i deras webb-app

### Model 3: Backend SDK (Som Twilio)
Server-side integration för full kontroll

### Model 4: Embedded Widget (Som Calendly)
iframe/webcomponent i deras sida

### Model 5: White-Label Platform (Som Shopify)
Hela plattformen med deras branding

---

## 📱 USE CASE 1: EA Sports / FIFA Web App

### Scenario
EA Sports vill lägga till "Intelligent Training Mode" i FIFA Web App

### Integration: JavaScript SDK + API

#### Step 1: Include SDK
```html
<!-- FIFA Web App -->
<!DOCTYPE html>
<html>
<head>
    <title>FIFA Training</title>
    <script src="https://cdn.sambaiq.com/engine/v1/sambaiq.js"></script>
</head>
<body>
    <div id="training-container"></div>
</body>
</html>
```

#### Step 2: Initialize Engine
```javascript
// Initialize with API key
const sambaiq = new SambaIQEngine({
    apiKey: 'ea_sports_prod_key_xxxxx',
    language: 'en',
    theme: 'ea-sports-blue'  // Custom branding
});

// Configure for their game
await sambaiq.configure({
    formation: '11v11',
    playerData: {
        name: currentUser.name,
        position: currentUser.preferredPosition,
        skill_level: currentUser.rating
    }
});
```

#### Step 3: Generate Scenario
```javascript
// Generate intelligent scenario
const scenario = await sambaiq.generateScenario({
    gameState: 'corner_kick',
    playerRole: 'center_back',
    difficulty: 'intermediate',
    context: {
        possession: 'opponent',
        ball_zone: 'corner_left'
    }
});

console.log(scenario);
// {
//   question: "The opponent has a corner from the left...",
//   targetZones: [...],
//   correctSolutions: [...],
//   coaching: "As a center back, cover the near post..."
// }
```

#### Step 4: Render Training Scene
```javascript
// Mount interactive training
sambaiq.render('#training-container', {
    scenario: scenario,
    onComplete: (result) => {
        // Player drew their solution
        console.log('User score:', result.score);
        console.log('Feedback:', result.feedback);
        
        // Award in-game rewards
        awardCoins(result.score * 10);
        unlockAchievement('tactical_genius');
    },
    customization: {
        colors: {
            primary: '#00A8FF',  // EA blue
            accent: '#FFD700'
        },
        branding: {
            logo: 'https://ea.com/logo.png',
            hideWatermark: true  // Premium feature
        }
    }
});
```

#### Step 5: Track Analytics
```javascript
// Built-in analytics
sambaiq.on('scenarioComplete', (data) => {
    // Send to EA's analytics
    EAAnalytics.track('training_completed', {
        scenario_id: data.scenario.id,
        score: data.score,
        time_spent: data.duration
    });
});
```

**Result:** EA adds intelligent training in 1 week, not 6 months.

---

## 🏋️ USE CASE 2: Coaching Platform (CoachNow)

### Scenario
Coaching platform wants coaches to create custom training scenarios

### Integration: React SDK + API

#### Step 1: Install Package
```bash
npm install @sambaiq/react-engine
```

#### Step 2: Import Component
```tsx
// CoachNow Training Creator
import React from 'react';
import { SambaIQCreator, SambaIQPlayer } from '@sambaiq/react-engine';

function TrainingCreator() {
    const [scenario, setScenario] = useState(null);
    
    return (
        <div className="training-creator">
            {/* Step 1: Coach configures scenario */}
            <SambaIQCreator
                apiKey={process.env.SAMBAIQ_API_KEY}
                onScenarioCreated={(newScenario) => {
                    setScenario(newScenario);
                    // Save to CoachNow database
                    saveToCoachNow(newScenario);
                }}
                config={{
                    formation: '9v9',
                    allowedRoles: ['all'],
                    allowedGameStates: ['all']
                }}
            />
            
            {/* Step 2: Players interact with scenario */}
            {scenario && (
                <SambaIQPlayer
                    scenario={scenario}
                    onComplete={(result) => {
                        // Send result to coach
                        sendToCoach(result);
                    }}
                />
            )}
        </div>
    );
}
```

#### Step 3: Backend Validation
```typescript
// CoachNow Backend (Node.js)
import { SambaIQEngine } from '@sambaiq/node-engine';

const engine = new SambaIQEngine({
    apiKey: process.env.SAMBAIQ_SECRET_KEY
});

app.post('/api/validate-drawing', async (req, res) => {
    const { drawing, scenarioId, playerId } = req.body;
    
    // Use SambaIQ to validate
    const result = await engine.validate({
        drawing: drawing,
        scenarioId: scenarioId,
        playerContext: {
            id: playerId,
            skill_level: await getPlayerSkillLevel(playerId)
        }
    });
    
    // Store in CoachNow database
    await savePlayerResult(playerId, result);
    
    res.json(result);
});
```

**Result:** CoachNow adds intelligent scenarios without building AI themselves.

---

## 🎮 USE CASE 3: Mobile Football Game

### Scenario
Mobile game developer wants to add "Career Mode Training"

### Integration: Unity SDK (C#)

#### Step 1: Import Unity Package
```bash
# Download from SambaIQ dashboard
sambaiq-unity-sdk-v1.0.unitypackage
```

#### Step 2: Initialize in Unity
```csharp
// Unity C# Script
using SambaIQ;

public class TrainingManager : MonoBehaviour
{
    private SambaIQEngine engine;
    
    void Start()
    {
        // Initialize engine
        engine = new SambaIQEngine(
            apiKey: "your_api_key",
            environment: SambaIQEnvironment.Production
        );
        
        // Configure
        engine.Configure(new EngineConfig
        {
            Formation = Formation.NineVsNine,
            Language = "en",
            Theme = "dark"
        });
    }
    
    async void StartTraining()
    {
        // Generate scenario
        var scenario = await engine.GenerateScenario(new ScenarioRequest
        {
            GameState = GameState.CornerKick,
            PlayerRole = PlayerRole.CenterBack,
            Difficulty = DifficultyLevel.U13
        });
        
        // Show in Unity UI
        ShowTrainingUI(scenario);
    }
    
    async void OnPlayerDrawing(List<Vector2> drawingPoints)
    {
        // Validate with SambaIQ
        var result = await engine.ValidateDrawing(new ValidationRequest
        {
            Drawing = drawingPoints,
            ScenarioId = currentScenario.Id
        });
        
        // Show feedback in game
        ShowFeedback(result.Feedback);
        
        // Award in-game currency
        PlayerInventory.AddCoins(result.Score * 10);
    }
}
```

**Result:** Mobile game adds training mode in 2 weeks.

---

## 📊 USE CASE 4: Performance Analytics Platform

### Scenario
JOHAN Sports wants to add tactical training recommendations

### Integration: REST API Only

#### Example: Get Personalized Scenarios
```bash
# API Call
curl -X POST https://api.sambaiq.com/v1/scenarios/generate \
  -H "Authorization: Bearer johan_sports_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "player_id": "12345",
    "player_context": {
      "position": "midfielder",
      "formation": "9v9",
      "weak_areas": ["defensive_positioning", "pressing"]
    },
    "difficulty": "auto",
    "quantity": 5
  }'
```

#### Response
```json
{
  "scenarios": [
    {
      "id": "scenario_abc123",
      "question": "Opponent has the ball in midfield. Where should you position?",
      "type": "positioning",
      "difficulty": "U13",
      "focus_area": "defensive_positioning",
      "target_zones": [
        {"x": 45, "y": 60},
        {"x": 50, "y": 62}
      ],
      "coaching_tips": [
        "Block passing lane to striker",
        "Be ready to press if ball comes your way"
      ],
      "estimated_duration": "2min"
    },
    // ... 4 more scenarios
  ],
  "personalization": {
    "based_on": "player weak areas + recent performance data",
    "progression_path": "defensive_positioning → pressing → transition"
  }
}
```

#### Validate Player Response
```bash
curl -X POST https://api.sambaiq.com/v1/scenarios/validate \
  -H "Authorization: Bearer johan_sports_api_key" \
  -d '{
    "scenario_id": "scenario_abc123",
    "player_drawing": {
      "type": "circle",
      "center": {"x": 47, "y": 61},
      "radius": 5
    }
  }'
```

#### Response
```json
{
  "valid": true,
  "score": 92,
  "feedback": "Excellent! You've blocked the key passing lane...",
  "tactical_iq_gain": 3,
  "xp_earned": 50,
  "detailed_analysis": {
    "position_accuracy": 95,
    "tactical_understanding": 90,
    "timing": 88
  },
  "next_recommendation": "Try a harder pressing scenario"
}
```

**Result:** JOHAN Sports adds intelligent training recommendations without AI team.

---

## 🌐 USE CASE 5: Federation Website (Swedish FA)

### Scenario
SvFF wants "Official Training Portal" on their website

### Integration: Embedded Widget

#### Step 1: SvFF Dashboard
```
1. Login to sambaiq.com/dashboard
2. Go to "White Label" settings
3. Configure:
   - Branding: SvFF logo, colors
   - Language: Swedish
   - Age groups: U7-U17
   - Custom content: SvFF training philosophy
4. Generate embed code
```

#### Step 2: Add to Website
```html
<!-- svenskfotboll.se/training -->
<div id="svff-training"></div>

<script src="https://embed.sambaiq.com/widget.js"></script>
<script>
  SambaIQ.embed({
    container: '#svff-training',
    accountId: 'svff_prod_12345',
    settings: {
      whiteLabel: true,  // Hide SambaIQ branding
      theme: 'svff-blue',
      language: 'sv',
      customization: {
        welcomeText: 'Välkommen till SvFF:s träningsportal',
        coaching_source: 'SvFF Träningsmanual 2024'
      }
    },
    tracking: {
      // Send events to SvFF analytics
      onScenarioComplete: (data) => {
        SvFFAnalytics.track('training_complete', data);
      }
    }
  });
</script>
```

#### Result
Players see:
```
┌─────────────────────────────────────┐
│  [SvFF Logo]  TRÄNINGSPORTAL        │
├─────────────────────────────────────┤
│                                     │
│  Välj din position:                 │
│  ○ Försvarare  ○ Mittfältare       │
│  ○ Anfallare   ○ Målvakt           │
│                                     │
│  Välj åldersgrupp: [U13 ▼]         │
│                                     │
│  [STARTA TRÄNING]                   │
│                                     │
└─────────────────────────────────────┘
```

**Integration time:** 30 minutes  
**Maintenance:** 0 (SambaIQ handles updates)

---

## 💼 USE CASE 6: Corporate Wellness Platform

### Scenario
Sports-focused wellness company for employees

### Integration: SSO + White-Label

#### Step 1: Enterprise Setup
```javascript
// Company wellness portal
const sambaiq = new SambaIQEngine({
    apiKey: 'acme_corp_key',
    sso: {
        provider: 'okta',
        domain: 'acme.okta.com',
        callback: 'https://wellness.acme.com/auth/callback'
    },
    branding: {
        companyName: 'ACME Wellness',
        logo: 'https://acme.com/logo.png',
        primaryColor: '#FF6B6B',
        completionRewards: {
            enabled: true,
            currency: 'wellness_points',
            conversionRate: 1  // 1 XP = 1 wellness point
        }
    }
});
```

#### Step 2: Employee Dashboard
```tsx
// Employee sees integrated experience
function WellnessDashboard() {
    return (
        <div>
            <h1>ACME Wellness - Football Training</h1>
            
            {/* Seamlessly integrated */}
            <SambaIQWidget
                userId={employee.id}
                onComplete={(result) => {
                    // Award wellness points
                    addWellnessPoints(result.xp);
                    
                    // Company leaderboard
                    updateCompanyLeaderboard(employee.id, result.score);
                }}
            />
            
            {/* Company stats */}
            <CompanyStats>
                Team Training Minutes: 1,234
                Top Department: Engineering
            </CompanyStats>
        </div>
    );
}
```

**Result:** Corporate wellness with zero development effort.

---

## 🔧 TECHNICAL DELIVERY OPTIONS

### Option 1: Cloud SaaS (Recommended)
**What:** Hosted på våra servrar
**Integration:** API + SDK
**Pricing:** Per API call eller flat fee
**Benefits:** 
- Zero infrastructure for customer
- Always updated
- Instant scaling

**Example Pricing:**
```
Starter: 5,000 API calls/månad - 2,000 kr
Professional: 50,000 API calls/månad - 15,000 kr
Enterprise: Unlimited - 50,000 kr + custom
```

---

### Option 2: On-Premise Deployment
**What:** Installeras på kundens servrar
**Integration:** Docker container eller Kubernetes
**Pricing:** One-time fee + annual support
**Benefits:**
- Full data control
- Custom compliance
- No external dependencies

**Example:**
```bash
# Customer runs on their infrastructure
docker pull sambaiq/engine:latest

docker run -d \
  -p 8080:8080 \
  -e LICENSE_KEY=customer_license_key \
  -e DB_HOST=customer.db.internal \
  sambaiq/engine:latest
```

**Pricing:**
```
Initial License: 500,000 kr
Annual Support: 100,000 kr/år
Updates included
```

---

### Option 3: Hybrid Model
**What:** Engine on-premise, AI calls cloud
**Integration:** Hybrid SDK
**Benefits:**
- Data privacy (drawings stay on-premise)
- AI updates (cloud-based)
- Best of both worlds

---

## 📈 CUSTOMER SUCCESS METRICS

### For Gaming Companies
```javascript
// Metrics exposed via dashboard
{
  "integration_health": {
    "api_uptime": "99.99%",
    "avg_response_time": "120ms",
    "error_rate": "0.01%"
  },
  "usage_metrics": {
    "daily_active_users": 125000,
    "scenarios_generated": 450000,
    "avg_session_duration": "8.5min"
  },
  "business_impact": {
    "training_feature_adoption": "67%",
    "player_retention_increase": "+23%",
    "in_app_purchases": "+15% from training rewards"
  }
}
```

---

## 🛠️ DEVELOPER EXPERIENCE

### Beautiful Documentation
```
docs.sambaiq.com
├── Getting Started (5 min quickstart)
├── API Reference (Complete REST API)
├── SDKs
│   ├── JavaScript/TypeScript
│   ├── React
│   ├── React Native
│   ├── Unity (C#)
│   ├── Python
│   └── Node.js
├── Examples
│   ├── Web Integration
│   ├── Mobile Game
│   ├── Backend Validation
│   └── White-Label Setup
├── Webhooks
├── Testing (Sandbox environment)
└── Support (24/7 chat)
```

### Interactive Playground
```
playground.sambaiq.com

- Try API calls in browser
- See live examples
- Generate code snippets
- Test scenarios
- No signup required
```

---

## 💳 PRICING TIERS (B2B)

### Development (Free)
- 1,000 API calls/månad
- Sandbox environment
- All features available
- Perfect för testing

### Startup (10,000 kr/månad)
- 50,000 API calls/månad
- Production environment
- Email support
- Basic analytics

### Professional (50,000 kr/månad)
- 500,000 API calls/månad
- Priority support
- Advanced analytics
- Custom branding
- Webhook support

### Enterprise (Custom)
- Unlimited API calls
- Dedicated support team
- On-premise option
- Custom features
- SLA guarantee
- Revenue sharing option

---

## 🎯 COMPETITIVE ADVANTAGE

### vs Building In-House
| Feature | Build In-House | Use SambaIQ Engine |
|---------|---------------|-------------------|
| Time to market | 6-12 months | 1-2 weeks |
| Development cost | 2-5M kr | 50-500k kr/år |
| Maintenance | Ongoing team | Zero |
| AI expertise | Need to hire | Included |
| Updates | Manual | Automatic |
| Scaling | Complex | Handled |

### vs Other APIs
**No competitor has this.**
- Stripe: payments
- Twilio: messaging
- Auth0: authentication
- **SambaIQ: football intelligence** ⚽

---

## 🚀 GO-TO-MARKET

### Phase 1: Prove It Works (Month 1-6)
- Build working API
- Create SDKs
- Perfect documentation
- Get first B2C users (proof)

### Phase 2: First B2B Customer (Month 6-12)
- Demo to 10 companies
- Free pilot for 1 company
- Case study
- Refine based on feedback

### Phase 3: Scale Sales (Month 12-24)
- Hire sales team
- Partner ecosystem
- Industry conferences
- Published case studies

---

## 📞 SALES PROCESS

### Inbound Lead
```
1. Developer finds us → tries playground
2. Sees value → signs up for dev account
3. Integrates in sandbox → loves it
4. Contacts sales → "We want production"
5. Demo to decision makers
6. Close deal → $$$
```

### Outbound Sales
```
1. Identify target (EA Sports, Konami, etc.)
2. Research their product
3. Create custom demo for THEIR use case
4. Cold email → Demo meeting
5. Pilot proposal
6. Success → Full contract
```

---

## ✅ NEXT STEPS TO ENABLE B2B

### Technical (8 weeks)
- [ ] Build REST API
- [ ] Create JavaScript SDK
- [ ] Create React SDK
- [ ] Create Unity SDK
- [ ] Write documentation
- [ ] Build playground
- [ ] Set up billing system

### Business (4 weeks)
- [ ] Create pricing tiers
- [ ] Write sales materials
- [ ] Build customer dashboard
- [ ] Set up support system
- [ ] Create case study template

---

## 💎 THE VISION

**Stripe för payments.**
**Twilio för messaging.**
**SambaIQ för football intelligence.**

Every football app/game will use SambaIQ Engine, because:
1. **Too complex to build yourself**
2. **We do it better** (data + AI)
3. **Faster to market** (weeks vs months)
4. **Always improving** (network effects)

**This is a platform play.**  
**This is a 100M+ kr business.** 🚀

---

Redo att börja bygga? 💪

