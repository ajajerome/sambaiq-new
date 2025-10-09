# Uppskjutna Features

## Personaliserade Hälsningar (2025-10-09)

### Varför uppskjutet:
- Render errors uppstod under implementation
- Navigation flow blev komplex med dev mode
- Bättre att stabilisera befintlig funktionalitet först

### Vad som implementerades (sparad i branch):
Branch: `feature/personalized-greetings`

1. **Namn i Onboarding**
   - TextInput för användarnamn (steg 2)
   - Sparas i AsyncStorage som `user_name`
   - Validering och styling klar

2. **Tidsbaserade Hälsningar**
   - `greetings.ts` utility
   - 5 olika hälsningar baserat på tid:
     - God morgon (05:00-10:00)
     - God förmiddag (10:00-12:00)
     - Hej (12:00-17:00)
     - God kväll (17:00-22:00)
     - Dags att vila (22:00-05:00)

3. **HomeScreen Integration**
   - Visar personlig hälsning med namn
   - Laddar från UserProfile

### Problem som uppstod:
- Navigation errors med `navigation.reset()`
- Dev mode komplexitet med `sessionCompleted` state
- useEffect dependency issues
- Render errors

### När vi implementerar igen:
1. Vänta tills core funktionalitet är stabil
2. Kanske börja med enklare version:
   - Bara namn i onboarding, ingen hälsning först
   - Eller bara "Hej Champion" med namn, inga tidsbaserade variationer
3. Testa i isolerad miljö först
4. En feature i taget

### Commits som reverted:
```
8ff1135 fix: Rewrite navigation flow to use state instead of manual reset
ff9e7aa fix: Add sessionCompleted to useEffect dependencies
c296052 docs: Session documentation 2025-10-09
0083500 fix: Allow navigation to Home after onboarding in dev mode
98a6b8f dev: Re-enable dev mode for onboarding testing
c8adaf2 fix: Navigation error after onboarding completion
cb586fc feat: Add personalized time-based greetings
e5a63da feat: Add dev mode to always show onboarding
```

### Stabil version nu:
`df6c901 docs: Add validation strategy for different scenario types`

---

## Lärdomar
- Implementera en feature i taget
- Testa grundligt innan nästa feature
- Kom ihåg att navigation i React Native är svårt
- Dev mode kan komplicera navigation flow
- State-driven navigation kräver noggrann planering

---

**Status:** Redo att återuppta när core app är stabil 🚀

