# Responsive Layout Testing Guide

## 🎯 Testing Strategy

This guide helps you systematically test the responsive layout system on different devices.

## 📱 Test Devices

### Required Test Cases:
1. **Small Phone** - iPhone SE (375x667) or similar
2. **Standard Phone** - iPhone 14 (390x844)
3. **Large Phone** - iPhone 14 Pro Max (430x932)
4. **Tablet** - iPad (768x1024)

### Orientations to Test:
- ✅ Portrait
- ✅ Landscape

## 🧪 Test Scenarios

### 1. DrawingGameScreen Test

**Steps:**
1. Navigate to "Ditt Första Mål" scenario
2. Check layout immediately:
   - [ ] Red dashed border visible on ALL 4 sides (top, right, bottom, left)
   - [ ] Pitch fits on screen without scrolling
   - [ ] Goals visible at top and bottom
   - [ ] Player visible in center
   - [ ] Instructions readable
3. Try drawing:
   - [ ] Can draw from player to goal
   - [ ] Drawing path follows finger accurately
   - [ ] Touch works in all areas of pitch
4. Rotate device:
   - [ ] Layout adapts smoothly
   - [ ] No lag or flickering
   - [ ] Pitch still fits properly
5. Check console logs:
   - [ ] "📐 Screen dimensions updated" appears on rotation
   - [ ] Width/height values are correct

**Expected Console Output:**
```
📐 Screen dimensions updated: {
  mode: 'drawing',
  screen: '390x844',
  orientation: 'portrait',
  pitch: '350x560',
  aspectRatio: 1.6,
  device: 'normal'
}
```

### 2. GameScreen Test

**Steps:**
1. Navigate to GameScreen (joystick mode)
2. Check layout immediately:
   - [ ] Pitch visible and playable
   - [ ] Joystick positioned correctly
   - [ ] Shoot/Pass buttons accessible
   - [ ] All elements fit on screen
3. Test gameplay:
   - [ ] Player moves smoothly
   - [ ] Joystick responsive
   - [ ] No visual glitches
4. Rotate device:
   - [ ] Layout adapts (especially good in landscape)
   - [ ] Controls remain functional

### 3. Rotation Test

**Critical Test:**
1. Start in portrait
2. **While using the app**, rotate to landscape
3. Rotate back to portrait
4. Repeat 5 times rapidly

**Check for:**
- [ ] No crashes
- [ ] No visual glitches
- [ ] Smooth transitions
- [ ] Dimensions always correct
- [ ] No memory leaks (check dev tools)

### 4. Multi-Device Test

Test the SAME scenario on different devices:

| Device | Screen | Result | Notes |
|--------|--------|--------|-------|
| iPhone SE | 375x667 | ⬜ | |
| iPhone 14 | 390x844 | ⬜ | |
| iPhone Pro Max | 430x932 | ⬜ | |
| iPad | 768x1024 | ⬜ | |

**Check consistency:**
- [ ] Same visual proportions
- [ ] Same gameplay feel
- [ ] Text readable on all devices
- [ ] Touch targets big enough on small devices

## 🔍 What to Look For

### ✅ Good Signs:
- Red debug border visible on all 4 sides
- Console logs show correct dimensions
- Smooth rotation with no lag
- Touch works everywhere on pitch
- Validation popup appears when drawing complete

### ❌ Warning Signs:
- Border only on some sides → Canvas not covering full area
- Touch doesn't work in some areas → Z-index or pointer events issue
- Layout breaks on rotation → Dimensions not updating
- Text too small on small devices → Need scaleFont()
- Controls off-screen on small devices → Need better spacing

## 🐛 Common Issues & Fixes

### Issue 1: Red border only visible on left/top
**Cause:** Canvas not filling container
**Fix:** Check that canvas uses `position: absolute, top: 0, left: 0, right: 0, bottom: 0`

### Issue 2: Touch doesn't work
**Cause:** SVG elements blocking touch
**Fix:** Ensure SVG has `pointerEvents="none"` and canvas has higher z-index

### Issue 3: Dimensions don't update on rotation
**Cause:** Using static `Dimensions.get('window')`
**Fix:** Use `useResponsivePitch` hook instead

### Issue 4: Layout breaks on small devices
**Cause:** Hardcoded dimensions or spacing
**Fix:** Use `scaleFont()` and `scaleSpacing()` from responsiveLayout.ts

## 📊 Test Results Template

```markdown
## Test Results - [Date]

### Device: iPhone 14 (390x844)
- ✅ Portrait mode: Works perfectly
- ✅ Landscape mode: Works perfectly  
- ✅ Rotation: Smooth transition
- ✅ Drawing: Accurate and responsive
- ✅ Validation: Popup appears correctly

### Device: iPhone SE (375x667)
- ✅ Portrait mode: Works perfectly
- ⚠️ Landscape mode: Slightly cramped but functional
- ✅ Rotation: Smooth transition
- ✅ Drawing: Works
- ✅ Validation: Works

### Device: iPad (768x1024)
- ✅ Portrait mode: Excellent, plenty of space
- ✅ Landscape mode: Perfect for gameplay
- ✅ Rotation: Instant and smooth
- ✅ Drawing: Very accurate
- ✅ Validation: Works

### Overall: PASS ✅
All devices tested successfully. Minor improvement needed for iPhone SE landscape mode.
```

## 🎯 Success Criteria

### Minimum Requirements (Must Pass):
- [x] Works on iPhone 14 (portrait & landscape)
- [x] Drawing canvas covers entire pitch
- [x] Touch input works everywhere
- [x] Validation popup appears
- [x] No crashes on rotation

### Excellent (Target):
- [ ] Works perfectly on iPhone SE
- [ ] Works perfectly on iPad
- [ ] Smooth rotation on all devices
- [ ] Consistent feel across all devices
- [ ] No performance issues

## 🚀 Next Steps After Testing

1. **If tests pass:** Remove debug overlays (red borders)
2. **If tests fail:** Document issues, create fixes, re-test
3. **Performance check:** Ensure 60fps on all devices
4. **User testing:** Get real user feedback

## 📝 Notes for Testers

- Take screenshots of any issues
- Note device model and iOS/Android version
- Check console logs for errors
- Test in both light and dark mode
- Test with different scenario types (shooting, passing, positioning)

