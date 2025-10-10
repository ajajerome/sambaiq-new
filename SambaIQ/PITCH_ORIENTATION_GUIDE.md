# 🧭 Pitch Orientation Guide

## The Intelligent Orientation System

### Core Principle
**The team with possession/initiative ALWAYS attacks UPWARD (toward y=5)**

This creates a consistent mental model where:
- Attacking = Moving upward on screen
- Defending = Protecting the goal you're facing

---

## Orientation Modes

### 1️⃣ OFFENSIVE (Player has ball)
```
y=0  ┌─────────────────┐
     │   ⚽ OPPONENT    │  ← Opponent's goal (target)
     │      GOAL        │
y=5  ├─────────────────┤
     │                 │
     │    ↑ ↑ ↑ ↑ ↑    │  ← Player attacks UPWARD
     │                 │
     │     🧍 YOU      │
y=95 ├─────────────────┤
     │    YOUR GOAL    │  ← Player's goal (defend)
y=100└─────────────────┘
```

**Configuration:**
- `orientation: 'offensive'`
- `attacking_direction: 'upward'`
- `player_goal_y: 95` (bottom)
- `opponent_goal_y: 5` (top)

**Scenario Types:**
- Shooting
- Passing
- Dribbling
- Build-up play

---

### 2️⃣ DEFENSIVE (Opponent has ball)
```
y=0  ┌─────────────────┐
     │   YOUR GOAL     │  ← Player's goal (defend)
y=5  ├─────────────────┤
     │                 │
     │    ↑ ↑ ↑ ↑ ↑    │  ← Opponent attacks UPWARD
     │                 │
     │     🧍 YOU      │
     │                 │
y=95 ├─────────────────┤
     │   ⚽ OPPONENT    │  ← Opponent's goal
     │      GOAL        │
y=100└─────────────────┘
```

**Configuration:**
- `orientation: 'defensive'`
- `attacking_direction: 'upward'`
- `player_goal_y: 5` (top)
- `opponent_goal_y: 95` (bottom)

**Scenario Types:**
- Pressing
- Marking
- Covering
- Defending 1v1

---

## How It Works

### 1. Automatic Detection
```typescript
determinePitchOrientation(scenario):
  1. Check ball position vs player position
  2. Check ball position vs opponent positions
  3. Determine who has possession
  4. Return appropriate orientation config
```

### 2. Validation
```typescript
validateScenarioOrientation(scenario, expectedOrientation):
  - Checks goalkeeper position matches orientation
  - Logs warnings if mismatch detected
  - Helps developers fix scenario data
```

### 3. Usage in ValidationAI
```typescript
// ValidationAI uses pitch_orientation to understand context
const { pitch_orientation } = questionContext;

if (pitch_orientation.orientation === 'defensive') {
  // Player is defending - different validation logic
  // "Press the ball carrier" → move toward opponent
} else {
  // Player is attacking - normal validation
  // "Pass to teammate" → move toward goal
}
```

---

## Benefits

### ✅ Consistent Mental Model
Players always see:
- Attack = Upward
- Defense = Protect what's in front

### ✅ Context-Aware Validation
AI understands:
- "Move forward" means different things in offensive vs defensive scenarios
- Target zones are relative to attacking direction

### ✅ Better Feedback
- "Du pressar uppåt mot bollföraren - bra!" (Defensive)
- "Du anfaller uppåt mot målet - fortsätt!" (Offensive)

### ✅ Automatic Scenario Detection
No manual configuration needed - system detects:
- Who has the ball
- Scenario type
- Appropriate orientation

---

## Developer Notes

### Creating New Scenarios

**Offensive scenarios (player has ball):**
```typescript
{
  type: 'shooting',
  setup: {
    playerPosition: { x: 50, y: 80 },    // Player low
    ballPosition: { x: 50, y: 80 },      // Ball with player
    goalkeeperPosition: { x: 50, y: 5 }, // Goal at top
    // ...
  }
}
```

**Defensive scenarios (opponent has ball):**
```typescript
{
  type: 'defending',
  setup: {
    playerPosition: { x: 50, y: 20 },    // Player protecting goal
    ballPosition: { x: 50, y: 60 },      // Ball with opponent
    goalkeeperPosition: { x: 50, y: 5 }, // Player's goal at top
    opponents: [{
      id: 'opp1',
      position: { x: 50, y: 60 }         // Opponent has ball
    }]
  }
}
```

### System will automatically:
1. Detect ball possession
2. Set appropriate orientation
3. Validate scenario configuration
4. Provide context-aware feedback

---

## Migration Notes

### Old System (Fixed Orientation)
- ❌ Always assumed player attacks upward
- ❌ Confusing for defensive scenarios
- ❌ "Press opponent" meant moving away from your goal

### New System (Intelligent Orientation)
- ✅ Dynamic orientation based on possession
- ✅ Natural mental model for all scenarios
- ✅ "Press opponent" always means moving toward the ball

---

## Examples

### Example 1: "Ditt Första Mål" (Offensive)
```typescript
pitch_orientation: {
  orientation: 'offensive',
  attacking_direction: 'upward',
  player_goal_y: 95,
  opponent_goal_y: 5,
  description: 'Player has possession - attacks upward toward y=5'
}
```
**Result:** Player shoots upward toward goal at top

### Example 2: "Pressing & Täckning" (Defensive)
```typescript
pitch_orientation: {
  orientation: 'defensive',
  attacking_direction: 'upward',
  player_goal_y: 5,
  opponent_goal_y: 95,
  description: 'Opponent has possession - they attack upward toward y=5'
}
```
**Result:** Player presses upward toward ball carrier, defending goal at top

---

## Testing

```typescript
// Test offensive detection
const offensiveScenario = {
  type: 'shooting',
  setup: {
    playerPosition: { x: 50, y: 70 },
    ballPosition: { x: 50, y: 70 },     // Ball with player
  }
};
// Expected: orientation = 'offensive'

// Test defensive detection
const defensiveScenario = {
  type: 'defending',
  setup: {
    playerPosition: { x: 50, y: 30 },
    ballPosition: { x: 60, y: 60 },     // Ball NOT with player
    opponents: [{ position: { x: 60, y: 60 } }]  // Opponent has ball
  }
};
// Expected: orientation = 'defensive'
```

---

## Future Enhancements

1. **Transition Scenarios**
   - Detect counter-attacks
   - Ball wins / losses
   - Dynamic orientation changes

2. **Visual Indicators**
   - Arrow showing attacking direction
   - Goal indicators
   - Possession indicator

3. **AI Feedback Integration**
   - "Du försvarar ditt mål uppe till vänster"
   - "Motståndaren anfaller uppåt - stoppa dem!"

---

**Last Updated:** 2025-10-10
**Version:** 1.0

