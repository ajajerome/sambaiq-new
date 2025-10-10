# 🎨 SambaIQ Design System 2025

## Premium Black & Gold • Y2K • Pixel Art • Isometric

Version: 1.0  
Status: Production Ready  
Last Updated: 2025-10-10

---

## 📚 Table of Contents

1. [Overview](#overview)
2. [Design Philosophy](#design-philosophy)
3. [Color System](#color-system)
4. [Typography](#typography)
5. [Icon Library](#icon-library)
6. [Components](#components)
7. [Animations](#animations)
8. [Accessibility](#accessibility)

---

## 🎯 Overview

**SambaIQ's design system combines:**
- **Premium Black & Gold** (luxury sports aesthetic)
- **Y2K Aesthetics** (metallic gradients, early 2000s digital culture)
- **Pixel Art** (retro gaming nostalgia, 8-bit charm)
- **Isometric 3D** (tactical depth, Football Manager inspired)

### Inspiration
- **Football Manager** (tactical premium feel)
- **Retro Gaming** (NES, SNES pixel perfection)
- **Modern Flat Design** (iOS, Material Design clarity)
- **Y2K Design Trends** ([2025 Icon Trends](https://designshack.net/articles/trends/icon-design/))

---

## 🌈 Color System

### Primary Palette (Black & Gold)

```typescript
// PremiumTheme.ts
const PremiumColors = {
  // Gold Accents - Signature
  gold: {
    bright: '#FFD700',  // ⭐ Primary actions, highlights
    warm:   '#FFA500',  // Secondary elements
    deep:   '#B8860B',  // Tertiary, shadows
    subtle: '#F4E98A'   // Backgrounds, glows
  },
  
  // Premium Black
  primary: {
    black:      '#000000',  // Primary background
    charcoal:   '#1C1C1E',  // Secondary surfaces
    darkGray:   '#2C2C2E',  // Tertiary surfaces
    mediumGray: '#48484A',  // Dividers
    lightGray:  '#8E8E93'   // Disabled states
  },
  
  // Functional
  success: '#FFD700',  // Same as gold (consistency)
  warning: '#FF9500',  // Orange
  error:   '#FF3B30',  // Red
  info:    '#007AFF'   // Blue (minimal use)
}
```

### Usage Guidelines

**✅ DO:**
- Use gold for all primary actions
- Black backgrounds for premium feel
- Gradients for depth and Y2K aesthetic

**❌ DON'T:**
- Never use green, blue, or purple
- Avoid pure white (#FFF) - use gold instead
- Don't use more than 3 colors per screen

---

## 📝 Typography

```typescript
const typography = {
  h1: { 
    fontSize: 32, 
    fontWeight: '700', 
    color: '#FFFFFF',
    letterSpacing: -0.5
  },
  h2: { 
    fontSize: 24, 
    fontWeight: '600', 
    color: '#FFFFFF' 
  },
  h3: { 
    fontSize: 20, 
    fontWeight: '600', 
    color: '#FFFFFF' 
  },
  body: { 
    fontSize: 16, 
    fontWeight: '400', 
    color: '#8E8E93'  // Light gray for readability
  },
  caption: { 
    fontSize: 12, 
    fontWeight: '500', 
    color: '#48484A' 
  }
}
```

**Font Stack:**
- iOS: SF Pro Display
- Android: Roboto
- Web: System font stack

---

## 🎨 Icon Library

**Location:** `assets/icons/` & `src/components/common/`

### Three Icon Styles

#### 1. Flat Design Icons
**File:** `FlatIcons.tsx`  
**Style:** Clean, modern, 2.5px stroke  
**Use:** General UI, navigation

**20 Icons Available:**
⚽ Football • 🏆 Trophy • ⚡ Battle • 👥 Team • 📊 Stats • 🎯 Target • 🏠 Home • 🎮 Play • 👤 Profile • 🏅 Rank • 💬 Message • ⚙️ Settings • 🔥 Streak • ⭐ Star • 🎓 Coach • 📅 Calendar • 🔔 Notification • ✓ Check • ✗ Close • 🔄 Refresh

#### 2. Pixel Art Elements
**File:** `PixelArtElements.tsx`  
**Style:** 8-bit, 4px grid, retro gaming  
**Use:** Arrows, effects, animations

**Elements:**
🎮 Pixel Arrow • ⚽ Pixel Ball • 🎯 Pixel Target • ⚡ Y2K Lightning

#### 3. Isometric 3D
**File:** `PixelArtElements.tsx`  
**Style:** 30° isometric projection  
**Use:** Tactical elements, spatial depth

**Elements:**
📐 Isometric Cube • 🎯 Isometric Player • ⚡ Speed Lines

**📖 Full Documentation:** [Icon Library README](./assets/icons/README.md)

---

## 🧩 Components

### Core UI Components

#### Premium Pitch
**File:** `PremiumPitch.tsx`  
**Style:** Black background, gold lines, subtle glow

```tsx
<PremiumPitch width={300} height={500}>
  {/* Pitch content */}
</PremiumPitch>
```

**Features:**
- Black gradient background (Football Manager inspired)
- Gold pitch markings with glow effect
- Responsive to pitch size (7v7, 11v11)

#### Drawing Canvas
**File:** `DrawingCanvas.tsx`  
**Style:** Gold gradient path, premium glow

```tsx
<DrawingCanvas
  width={300}
  height={500}
  onDrawingComplete={(path, type, speed) => {}}
/>
```

**Features:**
- Triple-layer gold gradient path
- Y2K metallic shine effect
- Speed-based feedback
- Haptic feedback

---

## ✨ Animations

### Drawing Path Animation

```tsx
// Triple layer gold effect
{currentPath && (
  <>
    {/* Outer glow */}
    <Path stroke="#FFD700" strokeWidth={8} opacity={0.3} />
    
    {/* Main gold gradient */}
    <Path stroke="url(#goldGrad)" strokeWidth={5} opacity={0.95} />
    
    {/* Inner highlight */}
    <Path stroke="#FFF" strokeWidth={2} opacity={0.6} />
  </>
)}
```

### Ball Animation

```tsx
// Smooth interpolation along path
Animated.parallel([
  Animated.timing(ballAnimPosition.x, {
    toValue: end.x,
    duration: adjustedTime,
    easing: Easing.inOut(Easing.ease)
  }),
  Animated.timing(ballAnimPosition.y, {
    toValue: end.y,
    duration: adjustedTime,
    easing: Easing.inOut(Easing.ease)
  })
]);

// Spin rotation (inverted for logical movement)
ballRotation.interpolate({
  inputRange: [0, 1],
  outputRange: ['0deg', '-360deg']
});
```

### Player Fade-in

```tsx
// Smooth opacity transition
requestAnimationFrame(() => {
  Animated.timing(playerRenderOpacity, {
    toValue: 1,
    duration: 800,
    easing: Easing.out(Easing.ease),
    useNativeDriver: true
  }).start();
});
```

---

## ♿ Accessibility

### Color Contrast

**Gold on Black:**
- #FFD700 on #000000: **11.7:1** ✅ (AAA)
- #FFA500 on #000000: **8.9:1** ✅ (AAA)

### Touch Targets

**Minimum Sizes:**
- Buttons: 44×44 pt (iOS), 48×48 dp (Android)
- Icons: 24×24 pt minimum
- Interactive areas: 8pt padding minimum

### Haptic Feedback

```tsx
import { Vibration } from 'react-native';

// Success
Vibration.vibrate(50);

// Error
Vibration.vibrate([0, 50, 50, 50]);
```

---

## 🎯 Design Principles

### 1. Premium First
Every element should feel **expensive** and **polished**

### 2. Football Manager Aesthetic
**Tactical**, **professional**, **data-driven**

### 3. Y2K Charm
**Metallic gradients**, **vibrant energy**, **nostalgic**

### 4. Pixel Perfect
**4px grid discipline**, **crisp edges**, **retro precision**

### 5. Accessibility Always
**High contrast**, **clear hierarchy**, **inclusive design**

---

## 📂 File Structure

```
SambaIQ/
├─ assets/
│  └─ icons/
│     ├─ README.md                    ← Icon library docs
│     └─ [SVG exports coming]
│
├─ src/
│  ├─ styles/
│  │  └─ PremiumTheme.ts              ← Color system
│  │
│  └─ components/
│     ├─ common/
│     │  ├─ FlatIcons.tsx             ← 20 flat icons
│     │  ├─ PixelArtElements.tsx      ← Pixel & isometric
│     │  ├─ DrawingCanvas.tsx         ← Premium gold drawing
│     │  └─ DrawingGameScreen.tsx     ← Main game screen
│     │
│     └─ football/
│        ├─ PremiumPitch.tsx          ← Black/gold pitch
│        ├─ Player.tsx                ← Player rendering
│        └─ TacticalOverlay.tsx       ← Game state UI
│
└─ DESIGN_SYSTEM_2025.md              ← This file
```

---

## 🚀 Quick Start

### Using the Design System

```tsx
import { PremiumTheme } from '@/styles/PremiumTheme';
import { FootballIcon, BattleIcon } from '@/components/common/FlatIcons';
import { PixelArrow } from '@/components/common/PixelArtElements';

// Apply theme colors
<View style={{ backgroundColor: PremiumTheme.background }}>
  <Text style={{ color: PremiumTheme.colors.gold.bright }}>
    Gold Text
  </Text>
</View>

// Use flat icons
<FootballIcon size={32} color={PremiumTheme.primary} />

// Use pixel art
<PixelArrow direction="right" size={32} />
```

---

## 🎨 Design Tools

### Figma (Recommended)
- Create icons at 24×24 frame
- Export as SVG
- Use PremiumTheme colors

### Adobe Illustrator
- Artboard: 24×24 px
- Pixel grid enabled (View → Pixel Preview)
- Export: SVG 1.1, Styling: Inline CSS

### Inkscape (Free)
- Document: 24×24 px
- Snap to pixel grid
- Export: Plain SVG

---

## 📊 Performance Targets

### Bundle Size
```
Component Library:  < 100KB
Icon Library:       < 50KB
Total Theme:        < 150KB
```

### Render Performance
```
Icon render:        < 16ms (60fps)
Animation:          60fps sustained
Touch response:     < 100ms
```

---

## 🔄 Updates & Maintenance

### Version Control
- **Major (1.0):** Breaking changes, new paradigms
- **Minor (1.1):** New components, non-breaking
- **Patch (1.0.1):** Bug fixes, optimizations

### Changelog
See [CHANGELOG.md](./CHANGELOG.md)

---

## 🤝 Contributing

### Adding Components
1. Follow design principles
2. Use PremiumTheme colors
3. Test on black background
4. Document props & usage
5. Add to this guide

### Design Review
All visual changes require design review:
- Color palette adherence
- Accessibility check
- Performance impact
- Documentation update

---

## 📞 Resources

**Design Guidelines:**
- [Icon Library README](./assets/icons/README.md)
- [Scenario Creation Guide](./docs/SCENARIO_CREATION_GUIDE.md)
- [Product Strategy](./PRODUCT_STRATEGY_2025.md)

**External References:**
- [Icon Design Trends 2025](https://designshack.net/articles/trends/icon-design/)
- [Material Design Icons](https://material.io/design/iconography)
- [Apple SF Symbols](https://developer.apple.com/sf-symbols/)

**Tools:**
- Figma (design)
- SVGO (SVG optimization)
- React Native SVG (implementation)

---

**🎨 Design System maintained by SambaIQ Team**

*Last updated: 2025-10-10 • v1.0 • Production Ready*

