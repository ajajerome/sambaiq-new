# 🎨 Design Audit - Screens som behöver uppdateras

## ✅ KLART:
- ✅ PremiumPitch (svart/guld tema)
- ✅ DrawingCanvas (gold gradient + glow effect)
- ✅ FlatIcons.tsx (2025 design trends)
- ✅ PremiumTheme.ts (definierat)

## ⚠️ BEHÖVER UPPDATERA:

### HomeScreen.tsx
```typescript
// CURRENT (hardcoded colors):
color: '#00B04F'  // Green
color: '#FF6B35'  // Orange  
color: '#9B59B6'  // Purple

// SHOULD BE:
color: PremiumTheme.colors.gold.bright  // #FFD700
color: PremiumTheme.colors.gold.warm    // #FFA500
color: PremiumTheme.colors.gold.deep    // #B8860B
```

### PlayScreen.tsx
- Check for any non-premium colors
- Ensure backgrounds are black
- Ensure accents are gold

### ProfileScreen.tsx
- Check for any non-premium colors

### LeaderboardScreen.tsx
- Check for any non-premium colors

### FriendsScreen.tsx
- Check for any non-premium colors

## 🎯 NEXT STEPS:
1. Update all screens to use `PremiumTheme.colors`
2. Replace all icon imports with `FlatIcons`
3. Ensure consistent gold/black theme throughout

## 📊 ESTIMATED TIME:
- ~30-45 minutes to update all screens
- Can be done in next session after testing current design

---

**Priority:** Medium (current design works, but not consistent)  
**Impact:** High (visual polish for PoC)

