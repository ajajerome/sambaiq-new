# 📐 UX Research: Positionering i Planvy

## 🔴 PROBLEM
**Scenario:** "Falsk 9:a - Dra djup!"
**User Journey:**
1. ✅ Användaren svarar rätt på frågan (teori)
2. ❓ Användaren blir förvirrad: "Vart är jag?"
3. ❌ Användaren ritar stor cirkel → FEL

**Root Cause:** Otydlig visuell kommunikation i top-down planvy för positioneringsfrågor.

---

## 🎯 ALTERNATIVA LÖSNINGAR

### 1. **NUVARANDE METOD: Rita Cirkel → Spelare Fadas In**
```
User -> Ritar cirkel -> Spelare fadas in på position
```

**Pros:**
- Tränar ritmotoriken
- Flexibel - funkar för zoner OCH exakta positioner
- Konsekvent med övriga rituppgifter

**Cons:**
- ❌ Otydligt vad cirkeln betyder (zon? position?)
- ❌ User ser inte sin egen spelare först
- ❌ "Vart är jag?" - identitetsproblem
- ❌ För abstrakt för yngre spelare

**Current Score: 4/10**

---

### 2. **DRAG & DROP: Flytta Spelaren**
```
User -> Ser sin spelare -> Drar/flyttar den -> Validering
```

**Pros:**
- ✅ TYDLIGT: "Det här är JAG, jag flyttar MIG"
- ✅ Intuitivt (liknande riktiga taktiktavlor)
- ✅ Direkt visuell feedback
- ✅ Fungerar bra för barn (Physical interaction)

**Cons:**
- ⚠️ Kräver ny interaktionsmodell (touch drag)
- ⚠️ Svårare att rita komplexa rörelser (ex. kurvor)
- ⚠️ Inte lika bra för passningar/skott

**Use Cases:**
- 🎯 Positioneringsfrågor (försvar, falsk 9:a, markering)
- 🎯 "Var ska du stå?"

**Score: 8/10 för positionering**

---

### 3. **SYMBOL/MARKÖR: Placera "X" eller Target**
```
User -> Ser sin spelare -> Placerar target-symbol → Spelare flyttas dit
```

**Exempel:**
- 🎯 Target-ikon (som i kartappar)
- ❌ X-markör
- 📍 Pin/flagga
- 👟 Fotavtryck

**Pros:**
- ✅ Tydlig skillnad mellan "jag" och "där jag ska"
- ✅ Funkar bra för barn (klicka på symbol)
- ✅ Enkel validering
- ✅ Visuellt tydlig

**Cons:**
- ⚠️ Extra steg (välj symbol → placera)
- ⚠️ Mindre träning av ritmotorik
- ⚠️ Kan bli "klick-spam" istället för tänkande

**Score: 7/10 för positionering**

---

### 4. **HYBRID: Ghostspelare + Rita Pil**
```
User -> Ser sin spelare (blå) -> Ser ghost/mål (grå) -> Ritar pil från spelare till ghost
```

**Visuellt:**
```
[DIN SPELARE 🔵]  
       ↓ (användaren ritar pil)
[GHOST SPELARE 👻] (där du SKA vara)
```

**Pros:**
- ✅ Kombinerar ritmotorik MED tydlig målposition
- ✅ Visar både start OCH mål
- ✅ Fungerar för både positionering OCH rörelse
- ✅ Pedagogiskt - visar "från-till"

**Cons:**
- ⚠️ Risk för att ghost spoilar svaret
- ⚠️ Mer komplext att implementera

**Score: 9/10 för lärande**

---

### 5. **ANIMERAD GUIDE: Show → Hide → Draw**
```
1. Visa korrekt position i 2 sekunder (animerad spelare)
2. Dölj spelare
3. User ritar/placerar där de tror spelaren var
```

**Pros:**
- ✅ Tränar minne OCH positionering
- ✅ Gamification-element
- ✅ Svårare = mer engagemang

**Cons:**
- ❌ För svårt för yngre (U7-U11)
- ❌ Frustrerande om man missar
- ❌ Inte pedagogiskt för att LÄRA position

**Score: 5/10 - För avancerat för SambaIQ**

---

## 🧠 FOTBOLLSTAKTIK: Best Practices

### Hur RIKTIGA tränare använder taktiktavlor:
1. **Fysisk taktiktavla**: Magneter som FLYTTAS
2. **iPad-appar (TacticalPad, CoachNow)**: 
   - Drag & Drop för positioner
   - Rita pilar för rörelser/passningar
3. **Videogenomgångar**: Pausa → Rita på skärmen

### Pedagogisk princip:
> **"Different tools for different actions"**
> - Positionering = Flytta objekt
> - Rörelse/Passningar = Rita linjer
> - Zoner/Områden = Rita cirklar/polygoner

---

## ✅ REKOMMENDATION FÖR SAMBAIQ

### 🎯 **Implementera Kontextuell Interaktion**

**Regelset:**
```typescript
if (scenario.type === 'positioning' || scenario.type === 'theory_practice') {
  → USER FLYTTAR SIN SPELARE (Drag & Drop eller Tap)
}

if (scenario.type === 'passing' || scenario.type === 'shooting') {
  → USER RITAR LINJE/KURVA
}

if (scenario.type === 'defensive_zone' || scenario.type === 'marking_area') {
  → USER RITAR CIRKEL/POLYGON (nuvarande)
}
```

### 🔧 **Implementationsstrategi:**

#### **FASE 1: Quick Fix (30 min)**
```typescript
// I DrawingGameScreen.tsx för theory_practice:
// Visa spelare MED ghost overlay
<Player position={playerPosition} opacity={1} number={10} color="blue" />
<GhostPlayer position={targetArea} opacity={0.3} /> // ← NYA
// Text: "Flytta den blåa spelaren till den grå positionen"
```

#### **FASE 2: Drag Interaction (2-3h)**
```typescript
// Ny komponent: DraggablePlayer.tsx
const DraggablePlayer = ({ onPositionChange }) => {
  const pan = useRef(new Animated.ValueXY()).current;
  
  const panResponder = PanResponder.create({
    onPanResponderMove: Animated.event([null, {
      dx: pan.x,
      dy: pan.y
    }]),
    onPanResponderRelease: () => {
      onPositionChange(pan.x, pan.y);
    }
  });
  
  return (
    <Animated.View {...panResponder.panHandlers}>
      <Player />
    </Animated.View>
  );
};
```

#### **FASE 3: Smart Mode Detection (1h)**
```typescript
// I questionGenerationService.ts
function determineInteractionMode(scenario: ScenarioType): InteractionMode {
  if (scenario.type === 'positioning') return 'DRAG_PLAYER';
  if (scenario.expected_action === 'move_to_zone') return 'DRAG_PLAYER';
  if (scenario.expected_action === 'pass') return 'DRAW_LINE';
  if (scenario.expected_action === 'shoot') return 'DRAW_CURVE';
  return 'DRAW_CIRCLE'; // fallback
}
```

---

## 📊 A/B TEST PLAN

### Test med riktiga användare:
1. **Grupp A (10 barn):** Nuvarande (rita cirkel)
2. **Grupp B (10 barn):** Drag & Drop
3. **Grupp C (10 barn):** Ghost + Rita pil

### Mätvärden:
- ⏱️ Tid till första försök
- ✅ Success rate på första försöket
- 😊 Självrapporterad frustration (1-5)
- 🗣️ "Vart är jag?"-kommentarer

---

## 🚀 NÄSTA STEG

1. **Beslut:** Välj implementation (rekommenderar Drag & Drop för positioning)
2. **Prototype:** Skapa quick fix med ghost player
3. **Test:** Validera med 5 användare
4. **Iterate:** Finjustera baserat på feedback
5. **Scale:** Applicera på alla positioneringsscenarier

---

## 💡 BONUS: Symboler för olika actions

```
📍 Positionering    → Drag player
➡️  Passning        → Draw line
🎯 Skott           → Draw curve  
🔄 Rörelse         → Draw arrow
⭕ Zon/Område      → Draw circle
👥 Markering       → Tap opponent
```

---

**Slutsats:** Rita cirkel fungerar för ZONER, men inte för "var ska JAG stå". Vi behöver **Drag & Drop för positionering** + **Rita för rörelser/passningar**.

