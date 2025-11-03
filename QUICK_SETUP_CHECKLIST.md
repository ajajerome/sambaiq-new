# ✅ SambaIQ Test Environment - Quick Setup Checklist

## 🎯 Goal
Get you testing SambaIQ on your iPhone in under 30 minutes.

---

## ⚠️ Prerequisites Needed

### **Missing (Need to Install):**
- [ ] **Node.js 18+** - [Download here](https://nodejs.org/)
  - Choose "LTS" version
  - Run installer, use defaults
  - Restart terminal after install

### **Already Have:**
- [x] **Git** - Installed at C:\Program Files\Git
- [x] **iPhone** - For testing
- [x] **Clean repo** - Code is ready at C:\Users\jerom\sambaIQ

---

## 🚀 Setup Steps (After Node.js is installed)

### **Step 1: Install Dependencies (5 minutes)**
```powershell
cd C:\Users\jerom\sambaIQ\SambaIQ
npm install
```

### **Step 2: Start Development Server**
```powershell
npm start
# You'll see a QR code
```

### **Step 3: Install Expo Go on iPhone**
1. Open App Store on your iPhone
2. Search "Expo Go"
3. Install (free)

### **Step 4: Connect and Test**
1. Open Expo Go app
2. Tap "Scan QR code"
3. Point at QR code in terminal
4. App loads on your iPhone! 🎉

### **Step 5: Verify Fast Iteration**
1. Open `SambaIQ/App.tsx`
2. Change line 14 comment to: `// Test build [your name]`
3. Save file
4. Watch iPhone reload automatically (~10 seconds)

---

## 📱 Testing Tiers

### **START HERE: Tier 1 - Expo Go (Fastest)**
- ⚡ 10-30 second iterations
- ✅ Perfect for UI/UX work
- ✅ No Apple Developer account needed
- ✅ Works for 80% of development

**Use this until you need custom native features**

### **LATER: Tier 2 - Dev Build**
- ⚡ Still fast after initial build
- ✅ ALL features work
- ⚠️ Requires Apple Developer account ($99/year)
- ⚠️ Initial 15-minute build

**Upgrade to this when you need to test full app**

### **FINAL: Tier 3 - TestFlight**
- ⚡ Slower (20+ minutes per build)
- ✅ Production-ready testing
- ✅ Share with beta testers
- ⚠️ Requires Apple Developer account

**Use for final QA before App Store**

---

## 🎯 Today's Goal

### **Phase 1: Get Running** ⏱️ 30 minutes
1. Install Node.js
2. Run `npm install`
3. Start server with `npm start`
4. Install Expo Go on iPhone
5. Scan QR code
6. See app on your phone

### **Phase 2: Verify Fast Iteration** ⏱️ 10 minutes
1. Make a simple text change
2. Save file
3. Watch auto-reload on phone
4. Confirm <30 second cycle time

### **Success Criteria:**
- ✅ App running on iPhone
- ✅ Changes appear in <30 seconds
- ✅ No crashes or errors
- ✅ Can iterate quickly

---

## 🚨 Troubleshooting

### **"npm: command not found"**
→ Node.js not installed or terminal not restarted  
→ Solution: Install Node.js, restart terminal

### **"Can't connect to development server"**
→ Firewall might be blocking  
→ Solution: Make sure iPhone and computer on same Wi-Fi

### **"Package installation failed"**
→ Network issue or package conflict  
→ Solution: Delete `node_modules` and `package-lock.json`, run `npm install` again

### **"App crashes on phone"**
→ Might need Dev Build (Tier 2)  
→ Solution: Check console for errors, some features don't work in Expo Go

---

## 📚 Documentation Created

1. **STABLE_TEST_ENVIRONMENT_GUIDE.md** - Complete technical guide
2. **QUICK_SETUP_CHECKLIST.md** - This file (quick reference)
3. **README.md** - Project overview
4. **DEPLOYMENT_GUIDE.md** - Full deployment process

---

## 💡 Pro Tips

### **Fast Development Loop:**
```
1. Keep dev server running all day
2. Make changes in VS Code/Cursor
3. Save (Ctrl+S)
4. Glance at phone to see changes
5. Repeat!
```

### **Debugging:**
```
- Shake phone → "Show Element Inspector"
- Shake phone → "Debug Remote JS"
- Check terminal for error logs
- Use console.log() liberally
```

### **When to Rebuild:**
```
Only rebuild when:
- Adding new native packages
- Changing app.json
- Expo Go says "Feature not supported"

Otherwise: Keep using same build!
```

---

## 🎓 What You've Learned

After completing this setup, you'll know:
- ✅ How SambaIQ works (read all docs)
- ✅ The codebase structure
- ✅ Three testing tiers and when to use each
- ✅ How to iterate quickly (seconds, not hours)
- ✅ How to test on real iOS devices

---

## 📞 Next Steps After Setup

### **Once Testing Works:**
1. Test the drawing system
2. Try different scenarios
3. Check all navigation flows
4. Verify gamification (XP, badges, streaks)
5. Test onboarding flow

### **First Bug Fix Test:**
1. Find something to improve
2. Make the code change
3. Save and watch reload
4. Verify fix works
5. Commit to git
6. Push to GitHub

### **Ready for Production:**
1. Create EAS account
2. Build development client
3. Test all features thoroughly
4. Set up TestFlight
5. Get beta testers

---

## ⏰ Timeline

```
Today:       Install Node.js + Test with Expo Go
This Week:   Daily testing and iteration
Week 2:      Build Dev Client for full testing
Week 3:      TestFlight beta testing
Month 2:     App Store submission
```

---

## 🎯 Current Status

- [x] Repository cleaned up
- [x] Documentation created
- [x] Test environment researched
- [x] Setup guide written
- [ ] **Node.js installed** ← YOU ARE HERE
- [ ] Dependencies installed
- [ ] Development server running
- [ ] Testing on iPhone
- [ ] Fast iteration verified

---

## 🚀 Ready to Start?

### **Next Command:**
```powershell
# After installing Node.js:
cd C:\Users\jerom\sambaIQ\SambaIQ
npm install
npm start
```

Then grab your iPhone and let's test! 📱⚽

---

**Questions? Check STABLE_TEST_ENVIRONMENT_GUIDE.md for detailed answers.**







