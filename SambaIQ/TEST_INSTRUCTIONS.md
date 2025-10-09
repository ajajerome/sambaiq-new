# Test Instructions - Validering & Rotation

## 🎯 Vad som ska testas

### Problem 1: Validering
**Beskrivning:** När du ritar från spelare till mål säger appen fel även om det ser rätt ut.

### Problem 2: Rotation  
**Beskrivning:** När du roterar telefonen händer ingenting visuellt (även om röd streckad linje syns runt hela planen).

## 📱 Steg-för-Steg Test

### 1. Starta Appen
```bash
cd SambaIQ
npx expo start --tunnel
```

### 2. Öppna "Ditt Första Mål" Scenariot

### 3. KRITISKT: Öppna Developer Console
- Skaka telefonen
- Välj "Remote JS Debugging" eller öppna Expo Dev Tools
- Du MÅSTE se konsolloggar för att vi ska förstå problemet

### 4. Test Validering

**A. Rita från spelare till mål:**
1. Rita en linje från spelaren (mitt på planen) uppåt till målet (toppen)
2. Kolla konsollen efter:

```
🎯 ======= VALIDERING STARTAR =======
📊 Path points extracted: [antal]
📍 Positions: {
  player: { x: 50, y: 20 },
  target: { x: 50, y: 5 },
  drawStart: { x: "XX", y: "YY" },
  drawEnd: { x: "XX", y: "YY" }
}
🎯 Validation Result: {
  drewTowardsTarget: true/false,
  startDist: "XX",
  startedNearPlayer: true/false,
  endDist: "XX",
  endedNearTarget: true/false,
  ⭐ RESULT: '✅ CORRECT!' eller '❌ Try again'
}
```

**B. Kopiera exakt output från konsollen och skicka till mig**

**Specifikt behöver jag veta:**
- Vad är `drawStart` koordinaterna?
- Vad är `drawEnd` koordinaterna?
- Vad är `startDist` och `endDist`?
- Vilka checks är `true` och vilka är `false`?
- Vad är slutresultatet (✅ eller ❌)?

### 5. Test Rotation

**A. Håll telefonen i portrait (stående):**
1. Kolla konsollen - du ska se:
```
📐 Screen dimensions updated: {
  mode: 'drawing',
  screen: 'XXXxYYY',
  orientation: 'portrait',
  pitch: 'XXxYY',
  ...
}
```

**B. Rotera till landscape (liggande):**
1. Kolla konsollen - du ska se:
```
🔄 ROTATION DETECTED! { newSize: 'XXXxYYY', orientation: 'landscape' }
📐 Screen dimensions updated: {
  mode: 'drawing',
  screen: 'XXXxYYY',
  orientation: 'landscape',
  pitch: 'XXxYY',
  ...
}
```

2. **Vad ser du visuellt?**
   - Ändras planen storlek? JA/NEJ
   - Ändras den röda streckade linjen? JA/NEJ
   - Uppdateras texten "Canvas: XXX x YYY" i hörnet? JA/NEJ
   - Uppdateras texten "PITCH_WIDTH/HEIGHT" i debug-rutan? JA/NEJ

**C. Rotera tillbaka till portrait:**
1. Samma frågor som ovan

### 6. Skicka Mig

**För Validering:**
```
Ritade från koordinat (X, Y) till (X, Y)
Console visade:
  startDist: XX
  endDist: XX
  drewTowardsTarget: true/false
  RESULT: ✅/❌

Förväntat: ✅
Faktiskt: ❌ (eller vice versa)
```

**För Rotation:**
```
Portrait mode: 
  Console log: [kopiera]
  Visuell förändring: JA/NEJ

Landscape mode:
  Console log: [kopiera]  
  Visuell förändring: JA/NEJ
```

## 🔍 Vad jag letar efter

### Validering:
- Är koordinaterna i konsollen rätt? (player 50,20 target 50,5)
- Är avstånden (startDist/endDist) rimliga?
- Vilken check failar? (drewTowardsTarget, startedNearPlayer, eller endedNearTarget?)

### Rotation:
- Triggas hooken? (ser du "🔄 ROTATION DETECTED!"?)
- Uppdateras dimensionerna? (ser du nya värden i "📐 Screen dimensions updated"?)
- Men visuellt händer inget? → Då är problemet i rendering-lagret
- Eller visuellt ändras det? → Då funkar det egentligen!

## ⏱️ Nästa Steg

Baserat på vad konsollen visar kan jag:
1. Fixa valideringens exakta check som är fel
2. Fixa varför rendering inte uppdateras vid rotation
3. Eller inse att det faktiskt fungerar men ser annorlunda ut än förväntat

**Viktigt:** Jag behöver EXAKTA konsolloggar för att felsöka rätt!

