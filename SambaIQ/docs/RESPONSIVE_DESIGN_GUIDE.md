# Responsive Design Guide for SambaIQ

## 📱 Overview

SambaIQ must work flawlessly on all devices and screen sizes:
- Small phones (iPhone SE, older Androids: 320-375px width)
- Standard phones (iPhone 8-14: 375-430px width)
- Large phones (iPhone Pro Max, Galaxy: 414-480px width)
- Tablets (iPad, Android tablets: 768px+ width)
- Both portrait AND landscape orientations

## 🎯 Core Principles

### 1. Single Source of Truth
**ALWAYS use `responsiveLayout.ts` utilities** - NEVER calculate dimensions inline.

❌ **WRONG:**
```tsx
const PITCH_WIDTH = width - 40;
const PITCH_HEIGHT = PITCH_WIDTH * 1.6;
```

✅ **CORRECT:**
```tsx
import { useResponsivePitch } from '../hooks/useResponsivePitch';

const pitch = useResponsivePitch('drawing');
const PITCH_WIDTH = pitch.width;
const PITCH_HEIGHT = pitch.height;
```

### 2. React to Orientation Changes
Use hooks that listen to `Dimensions.addEventListener('change')` so layout updates when user rotates device.

### 3. Appropriate Aspect Ratios
- **Drawing mode (portrait)**: 1:1.6 - Taller to show both goals
- **Gameplay mode (landscape)**: 1:0.7 - Wider like real pitch view

### 4. Safe Areas
Always account for notches, status bars, and navigation bars using `SafeAreaView` or `getSafeAreaInsets()`.

## 🛠️ Available Tools

### 1. `useResponsivePitch` Hook
Auto-updating pitch dimensions.

```tsx
import useResponsivePitch from '../hooks/useResponsivePitch';

function MyGameScreen() {
  const pitch = useResponsivePitch('drawing'); // or 'gameplay'
  
  return (
    <View style={{ width: pitch.width, height: pitch.height }}>
      <Svg width={pitch.width} height={pitch.height}>
        {/* Your pitch rendering */}
      </Svg>
    </View>
  );
}
```

**Returns:**
```ts
{
  width: number;          // Calculated pitch width
  height: number;         // Calculated pitch height
  aspectRatio: number;    // Width:Height ratio
  marginHorizontal: number;
  marginVertical: number;
  screen: {               // Screen info
    width, height, isPortrait, isLandscape, isSmallDevice, isTablet
  }
}
```

### 2. Responsive Layout Utils

```tsx
import { 
  getScreenDimensions,
  scaleFont,
  scaleSpacing,
  supportsLandscapeGaming 
} from '../utils/responsiveLayout';

// Get current screen info
const screen = getScreenDimensions();

// Scale font sizes appropriately
const titleSize = scaleFont(24); // Larger on tablets, smaller on small devices

// Scale spacing
const padding = scaleSpacing(20);

// Check device capabilities
if (supportsLandscapeGaming()) {
  // Show landscape mode option
}
```

## 📐 Layout Patterns

### Pattern 1: Fixed Pitch Container (Recommended)
```tsx
function DrawingScreen() {
  const pitch = useResponsivePitch('drawing');
  
  return (
    <SafeAreaView style={styles.container}>
      {/* Header, instructions etc */}
      
      {/* Pitch container with exact dimensions */}
      <View style={[styles.pitchContainer, { 
        width: pitch.width, 
        height: pitch.height 
      }]}>
        {/* SVG pitch (bottom layer) */}
        <Svg width={pitch.width} height={pitch.height}>
          {/* Pitch rendering */}
        </Svg>
        
        {/* Drawing canvas (overlay) */}
        <DrawingCanvas 
          width={pitch.width}
          height={pitch.height}
          onDrawingComplete={handleDraw}
        />
      </View>
      
      {/* Controls */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pitchContainer: {
    position: 'relative',
    alignSelf: 'center',
    marginVertical: 20,
    // Width/height set dynamically via inline style
  },
});
```

### Pattern 2: Absolute Overlay
```tsx
const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
});
```

## 🎨 Styling Best Practices

### Use Relative Units
```tsx
// Pitch-relative positioning (percentage-based)
const playerX = pitch.width * 0.5;  // 50% of pitch width
const playerY = pitch.height * 0.3; // 30% of pitch height
```

### Responsive Fonts
```tsx
const styles = StyleSheet.create({
  title: {
    fontSize: scaleFont(24),
    marginBottom: scaleSpacing(12),
  },
});
```

### Conditional Layouts
```tsx
const pitch = useResponsivePitch('drawing');

return (
  <View style={pitch.screen.isPortrait ? styles.portraitLayout : styles.landscapeLayout}>
    {/* Content */}
  </View>
);
```

## 🐛 Common Pitfalls

### ❌ Pitfall 1: Using Static Dimensions
```tsx
const PITCH_WIDTH = 350; // WRONG - doesn't adapt to screen
```

### ❌ Pitfall 2: Calculating Once
```tsx
const { width } = Dimensions.get('window');
const PITCH_WIDTH = width - 40; // WRONG - doesn't update on rotation
```

### ❌ Pitfall 3: Inconsistent Calculations
```tsx
// DrawingScreen.tsx
const pitchWidth = width * 0.9;

// GameScreen.tsx  
const pitchWidth = width - 40; // WRONG - different logic!
```

### ✅ Solution: Use Centralized System
```tsx
// All screens
const pitch = useResponsivePitch('drawing');
// Now consistent everywhere!
```

## 🧪 Testing Checklist

Test your component on:
- [ ] Small phone (iPhone SE simulator - 375x667)
- [ ] Standard phone (iPhone 14 - 390x844)
- [ ] Large phone (iPhone Pro Max - 430x932)
- [ ] Tablet (iPad - 768x1024)
- [ ] Portrait orientation
- [ ] Landscape orientation
- [ ] Rotate device while using app

### Test Scenarios:
1. Load screen → Check layout fits
2. Rotate device → Check layout adapts smoothly
3. Draw/interact → Check touch targets align with visuals
4. Navigate away and back → Check dimensions persist correctly

## 📝 Migration Guide

Converting existing screens to use responsive system:

### Before:
```tsx
const { width, height } = Dimensions.get('window');
const PITCH_WIDTH = Math.min(width - 40, 400);
const PITCH_HEIGHT = PITCH_WIDTH * 1.6;

function MyScreen() {
  return (
    <View style={{ width: PITCH_WIDTH, height: PITCH_HEIGHT }}>
      {/* ... */}
    </View>
  );
}
```

### After:
```tsx
import useResponsivePitch from '../hooks/useResponsivePitch';

function MyScreen() {
  const pitch = useResponsivePitch('drawing');
  
  return (
    <View style={{ width: pitch.width, height: pitch.height }}>
      {/* ... */}
    </View>
  );
}
```

## 🎯 Summary

**Golden Rules:**
1. ✅ Use `useResponsivePitch()` for all pitch dimensions
2. ✅ Use `scaleFont()` and `scaleSpacing()` for responsive sizing
3. ✅ Listen to orientation changes with hooks
4. ✅ Test on multiple device sizes
5. ❌ Never hardcode dimensions
6. ❌ Never calculate dimensions inline

**Result:** App that works beautifully on ALL devices! 🎉

