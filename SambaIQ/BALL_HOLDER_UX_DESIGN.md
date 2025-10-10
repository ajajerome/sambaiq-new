# ⚽ Ball Holder UX Design

## 🎯 Problem
När det finns flera spelare på planen är det oklart **vem som har bollen**.

## 💡 Lösning
Visa bollen **bredvid den spelare som har den** med tydlig visuell koppling.

---

## 🎨 Design Options

### **Option A: Boll Bredvid Spelaren (REKOMMENDERAT)**
```
     Spelare
       ( 10 )  ⚽
```
- Boll renderas 15-20 pixels till höger om spelaren
- Behåller spelarens design ren
- Tydlig koppling genom närhet

**Pros:**
- ✅ Enkel implementation
- ✅ Tydlig visuell separation
- ✅ Fungerar för alla spelarstorlekar
- ✅ Inga överlappningsproblem

**Cons:**
- ⚠️ Bollen kan hamna utanför planen om spelaren är vid kanten

---

### **Option B: Boll Under Spelaren med Line**
```
     Spelare
       ( 10 )
         |
         ⚽
```
- Boll 25 pixels under spelaren
- Linje kopplar spelaren till bollen
- Tydlig "ägandeskap"

**Pros:**
- ✅ Fungerar även vid kanter
- ✅ Tydlig koppling
- ✅ Ser professionell ut

**Cons:**
- ⚠️ Mer komplex rendering
- ⚠️ Kan blockera annat innehåll under

---

### **Option C: Glow + Boll Bredvid**
```
     Spelare
   ✨ ( 10 ) ✨  ⚽
```
- Spelaren får en glow/ring runt sig
- Bollen bredvid
- Extra visuell highlight

**Pros:**
- ✅ Mest tydlig indikation
- ✅ Ser premium ut
- ✅ Fungerar bra i kompakta situationer

**Cons:**
- ⚠️ Kan bli för "busy" visuellt
- ⚠️ Mer kod

---

## 🏆 Rekommenderad Lösning: **HYBRID (A + Mini C)**

### **Design:**
```typescript
// Spelaren med bollen:
<Player 
  x={x}
  y={y}
  number={10}
  color="#00B04F"
  hasBall={true}  // ← NY PROP!
/>

// Render bollen bredvid:
<Circle cx={x + 18} cy={y} r={6} fill="#fff" stroke="#000" />

// PLUS: Subtle ring runt spelaren
<Circle cx={x} cy={y} r={14} fill="none" stroke="#FFD700" opacity={0.5} strokeWidth={2} />
```

### **Visual:**
```
        ⭕ Ring (guld, subtil)
       ( 10 )  ⚽ Boll
```

---

## 🛠️ Implementation Plan

### **1. Update Type Definitions**

```typescript
// types/index.ts
export interface PlayerEntity {
  id: string;
  position: { x: number; y: number };
  hasBall?: boolean;  // ← NY!
  isFree?: boolean;
  isBlocking?: boolean;
}

export interface ScenarioSetup {
  playerPosition: { x: number; y: number };
  ballPosition: { x: number; y: number };  // ← KAN DEPRECERAS senare
  ballHolder?: 'player' | string;  // 'player' eller teammate/opponent id
  teammates: PlayerEntity[];
  opponents: PlayerEntity[];
}
```

### **2. Add Ball Holder Detection**

```typescript
// DrawingGameScreen.tsx
const getBallHolder = (): { type: 'player' | 'teammate' | 'opponent'; entity: any; position: {x: number, y: number} } | null => {
  // Check if user player has ball (ballPosition matches playerPosition)
  if (
    Math.abs(scenario.setup.ballPosition.x - scenario.setup.playerPosition.x) < 2 &&
    Math.abs(scenario.setup.ballPosition.y - scenario.setup.playerPosition.y) < 2
  ) {
    return { 
      type: 'player', 
      entity: { number: userNumber, color: userColor },
      position: scenario.setup.playerPosition 
    };
  }
  
  // Check teammates
  for (const teammate of scenario.setup.teammates || []) {
    if (teammate.hasBall || 
        (Math.abs(scenario.setup.ballPosition.x - teammate.position.x) < 2 &&
         Math.abs(scenario.setup.ballPosition.y - teammate.position.y) < 2)) {
      return { type: 'teammate', entity: teammate, position: teammate.position };
    }
  }
  
  // Check opponents
  for (const opponent of scenario.setup.opponents || []) {
    if (opponent.hasBall || 
        (Math.abs(scenario.setup.ballPosition.x - opponent.position.x) < 2 &&
         Math.abs(scenario.setup.ballPosition.y - opponent.position.y) < 2)) {
      return { type: 'opponent', entity: opponent, position: opponent.position };
    }
  }
  
  // Ball is loose (no holder)
  return null;
};
```

### **3. Update Player Component**

```typescript
// components/football/Player.tsx
export interface PlayerProps {
  x: number;
  y: number;
  number?: number;
  color?: string;
  size?: number;
  isUser?: boolean;
  isOpponent?: boolean;
  hasBall?: boolean;  // ← NY PROP!
}

const Player: React.FC<PlayerProps> = ({ 
  x, y, number = 10, color = '#00B04F', size = 12, 
  isUser = false, isOpponent = false, hasBall = false 
}) => {
  const playerColor = isOpponent ? '#FF3B30' : color;
  const ballOffset = 18;  // Pixels to the right
  
  return (
    <G pointerEvents="none">
      {/* Ball holder ring (subtle gold) */}
      {hasBall && (
        <Circle
          cx={x}
          cy={y}
          r={size + 6}
          fill="none"
          stroke="#FFD700"
          strokeWidth={2.5}
          opacity={0.6}
          strokeDasharray="4,4"
        />
      )}
      
      {/* Player circle */}
      <Circle cx={x} cy={y} r={size} fill={playerColor} stroke="#fff" strokeWidth={2} />
      
      {/* Player number */}
      <SvgText x={x} y={y} fill="#fff" fontSize={size * 1.2} fontWeight="bold" textAnchor="middle">
        {number}
      </SvgText>
      
      {/* Ball next to player */}
      {hasBall && (
        <>
          {/* Subtle connection line */}
          <Line 
            x1={x + size} 
            y1={y} 
            x2={x + ballOffset - 6} 
            y2={y}
            stroke="#FFD700"
            strokeWidth={1.5}
            opacity={0.4}
            strokeDasharray="2,2"
          />
          
          {/* Ball */}
          <Circle
            cx={x + ballOffset}
            cy={y}
            r={6}
            fill="#fff"
            stroke="#000"
            strokeWidth={1.5}
          />
          
          {/* Ball pattern (pentagon) */}
          <Circle cx={x + ballOffset - 1} cy={y - 1} r={1.5} fill="#000" />
          <Circle cx={x + ballOffset + 1} cy={y - 1} r={1.5} fill="#000" />
        </>
      )}
    </G>
  );
};
```

### **4. Update DrawingGameScreen Rendering**

```typescript
// DrawingGameScreen.tsx
const ballHolder = getBallHolder();

// Render user player
<Player
  x={PITCH_WIDTH * scenario.setup.playerPosition.x / 100}
  y={PITCH_HEIGHT * scenario.setup.playerPosition.y / 100}
  number={userNumber}
  color={userColor}
  size={12}
  isUser={true}
  hasBall={ballHolder?.type === 'player'}  // ← NY!
/>

// Render teammates
{scenario.setup.teammates?.map((teammate, index) => (
  <Player
    key={teammate.id}
    x={PITCH_WIDTH * teammate.position.x / 100}
    y={PITCH_HEIGHT * teammate.position.y / 100}
    number={index + 11}
    color="#00B04F"
    size={12}
    hasBall={ballHolder?.type === 'teammate' && ballHolder.entity.id === teammate.id}  // ← NY!
  />
))}

// Render opponents
{scenario.setup.opponents?.map((opponent, index) => (
  <Player
    key={opponent.id}
    x={PITCH_WIDTH * opponent.position.x / 100}
    y={PITCH_HEIGHT * opponent.position.y / 100}
    number={index + 2}
    color="#FF3B30"
    size={12}
    isOpponent={true}
    hasBall={ballHolder?.type === 'opponent' && ballHolder.entity.id === opponent.id}  // ← NY!
  />
))}

// REMOVE old standalone ball rendering!
// (Bollen renderas nu VID spelaren som har den)
```

---

## 🎯 Benefits

### **Before:**
```
Spelare 1: (40, 40)
Spelare 2: (70, 25)
Boll: (40, 40)
```
❓ Användaren: "Vem har bollen?"

### **After:**
```
   ⭕
  ( 10 )  ⚽  ← DU HAR BOLLEN!
  
  ( 11 )  ← Marcus (ingen boll)
```
✅ Användaren: "Jag har bollen, Marcus är fri!"

---

## 📱 Responsive & Edge Cases

### **Edge Case 1: Spelare vid kant**
```typescript
// Justera ball offset om spelaren är nära höger kant
const ballOffsetX = (position.x > 85) ? -18 : 18;  // Boll till vänster om nära kant
```

### **Edge Case 2: Lös boll (ingen holder)**
```typescript
if (!ballHolder) {
  // Render ball standalone på ballPosition
  <Circle cx={...ballPosition...} r={8} fill="#fff" />
}
```

### **Edge Case 3: Flera spelare på samma position**
```typescript
// Z-index: Ballhållare renderas sist (framför andra)
```

---

## 🧪 Testing Scenarios

- [ ] User player har bollen (scenario_1, scenario_2)
- [ ] Teammate har bollen
- [ ] Opponent har bollen (scenario_3 - defensiv situation)
- [ ] Lös boll (ingen har den)
- [ ] Spelare vid planens högerkant
- [ ] Spelare vid planens vänsterkant
- [ ] Flera spelare nära varandra

---

## 📊 Implementation Effort

**Estimated Time:** 1-2 hours

**Files to Change:**
1. `src/components/football/Player.tsx` (add `hasBall` prop + rendering)
2. `src/components/common/DrawingGameScreen.tsx` (add `getBallHolder()` + update rendering)
3. `src/screens/game/GameScreen.tsx` (samma ändringar om joystick-mode)
4. `src/types/index.ts` (add `hasBall?: boolean` to PlayerEntity)

**Lines of Code:** ~80 lines

**Testing:** 30 min

---

## 🚀 Ready to Implement?

Vill du att jag implementerar detta nu? 🎮


