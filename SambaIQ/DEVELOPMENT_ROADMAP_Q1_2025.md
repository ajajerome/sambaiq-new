# 🗓️ Development Roadmap Q1 2025

## Phase 1: Multiplayer Foundation (Månad 1-6)

---

## 🎯 MÅNAD 1-2: Core Multiplayer MVP

### Week 1-2: Matchmaking & Real-time Sync

#### **Goals:**
- [ ] 2 spelare kan hitta varandra
- [ ] Real-time match state sync
- [ ] Basic ELO system

#### **Technical Tasks:**

**1. Supabase Setup**
```sql
-- Database schema additions

-- matches table
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  player1_id UUID REFERENCES auth.users(id),
  player2_id UUID REFERENCES auth.users(id),
  scenario_id TEXT NOT NULL,
  status TEXT NOT NULL, -- 'waiting', 'active', 'completed'
  player1_result JSONB,
  player2_result JSONB,
  winner TEXT, -- 'player1', 'player2', 'draw'
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- matchmaking_queue table
CREATE TABLE matchmaking_queue (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  player_id UUID REFERENCES auth.users(id) UNIQUE,
  elo INT NOT NULL,
  preferred_scenario TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- player_stats table additions
ALTER TABLE player_profiles ADD COLUMN elo INT DEFAULT 1000;
ALTER TABLE player_profiles ADD COLUMN rank TEXT DEFAULT 'Bronze I';
ALTER TABLE player_profiles ADD COLUMN wins INT DEFAULT 0;
ALTER TABLE player_profiles ADD COLUMN losses INT DEFAULT 0;
ALTER TABLE player_profiles ADD COLUMN win_streak INT DEFAULT 0;
```

**2. Matchmaking Service**
```typescript
// src/services/matchmaking/MatchmakingService.ts

export class MatchmakingService {
  
  /**
   * Join matchmaking queue
   */
  async joinQueue(playerId: string, playerELO: number): Promise<string> {
    // Add to queue
    // Return queue ID
  }
  
  /**
   * Find opponent within ELO range (±100)
   */
  async findOpponent(playerId: string): Promise<Match | null> {
    // Search for opponent within ±100 ELO
    // Create match if found
    // Return null if no match yet
  }
  
  /**
   * Leave queue
   */
  async leaveQueue(playerId: string): Promise<void> {
    // Remove from queue
  }
}
```

**3. Real-time Match Service**
```typescript
// src/services/multiplayer/MultiplayerMatchService.ts

export class MultiplayerMatchService {
  private channel: RealtimeChannel | null = null;
  
  /**
   * Subscribe to match updates
   */
  async subscribeToMatch(matchId: string, callbacks: {
    onOpponentJoined: () => void;
    onOpponentCompleted: (result: ValidationResult) => void;
    onMatchFinished: (matchResult: MatchResult) => void;
  }): Promise<void> {
    this.channel = supabase.channel(`match:${matchId}`);
    
    this.channel
      .on('broadcast', { event: 'opponent_joined' }, callbacks.onOpponentJoined)
      .on('broadcast', { event: 'opponent_completed' }, callbacks.onOpponentCompleted)
      .on('broadcast', { event: 'match_finished' }, callbacks.onMatchFinished)
      .subscribe();
  }
  
  /**
   * Broadcast player completion
   */
  async broadcastCompletion(matchId: string, result: ValidationResult): Promise<void> {
    await this.channel?.send({
      type: 'broadcast',
      event: 'opponent_completed',
      payload: result
    });
  }
  
  /**
   * Unsubscribe from match
   */
  async unsubscribe(): Promise<void> {
    await this.channel?.unsubscribe();
    this.channel = null;
  }
}
```

**4. ELO Service**
```typescript
// src/services/elo/ELOService.ts

export class ELOService {
  
  /**
   * Calculate new ELO after match
   */
  calculateNewELO(
    playerELO: number,
    opponentELO: number,
    won: boolean,
    k: number = 32
  ): { newELO: number; change: number } {
    const expected = 1 / (1 + Math.pow(10, (opponentELO - playerELO) / 400));
    const actual = won ? 1 : 0;
    const change = Math.round(k * (actual - expected));
    const newELO = playerELO + change;
    
    return { newELO, change };
  }
  
  /**
   * Get rank from ELO
   */
  getRank(elo: number): string {
    if (elo < 800) return 'Bronze I';
    if (elo < 900) return 'Bronze II';
    if (elo < 1000) return 'Bronze III';
    if (elo < 1100) return 'Silver I';
    if (elo < 1200) return 'Silver II';
    if (elo < 1300) return 'Silver III';
    if (elo < 1400) return 'Gold I';
    if (elo < 1500) return 'Gold II';
    if (elo < 1600) return 'Gold III';
    if (elo < 1800) return 'Diamond I';
    if (elo < 2000) return 'Diamond II';
    return 'Champion';
  }
}
```

**Files to Create:**
- `src/services/matchmaking/MatchmakingService.ts`
- `src/services/multiplayer/MultiplayerMatchService.ts`
- `src/services/elo/ELOService.ts`
- `src/types/multiplayer.ts`

**Files to Modify:**
- `src/utils/userProfile.ts` (add ELO fields)
- `supabase/migrations/` (new migration)

**Testing:**
- [ ] 2 devices can find each other
- [ ] Match state syncs in real-time
- [ ] ELO updates correctly
- [ ] Queue timeout handling

---

### Week 3-4: Battle UI & Flow

#### **Goals:**
- [ ] Polished matchmaking screen
- [ ] Smooth battle flow
- [ ] Epic result screen

#### **UI Components:**

**1. Matchmaking Screen**
```typescript
// src/screens/multiplayer/MatchmakingScreen.tsx

export const MatchmakingScreen = () => {
  const [searching, setSearching] = useState(false);
  const [opponent, setOpponent] = useState<Player | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  
  const startSearch = async () => {
    setSearching(true);
    
    // Join queue
    await matchmakingService.joinQueue(player.id, player.elo);
    
    // Poll for opponent
    const interval = setInterval(async () => {
      const match = await matchmakingService.findOpponent(player.id);
      
      if (match) {
        clearInterval(interval);
        setOpponent(match.opponent);
        startCountdown();
      }
    }, 2000);
  };
  
  const startCountdown = () => {
    let count = 3;
    setCountdown(count);
    
    const interval = setInterval(() => {
      count--;
      if (count === 0) {
        clearInterval(interval);
        navigation.navigate('MultiplayerBattle', { matchId });
      } else {
        setCountdown(count);
      }
    }, 1000);
  };
  
  return (
    <View>
      {!searching && <QuickMatchButton onPress={startSearch} />}
      {searching && !opponent && <SearchingAnimation />}
      {opponent && countdown && <MatchPreview opponent={opponent} countdown={countdown} />}
    </View>
  );
};
```

**2. Multiplayer Battle Screen**
```typescript
// src/screens/multiplayer/MultiplayerBattleScreen.tsx

export const MultiplayerBattleScreen = ({ route }) => {
  const { matchId, scenario } = route.params;
  const [matchState, setMatchState] = useState<'waiting' | 'playing' | 'finished'>('playing');
  const [opponentResult, setOpponentResult] = useState<ValidationResult | null>(null);
  
  useEffect(() => {
    // Subscribe to match updates
    multiplayerMatchService.subscribeToMatch(matchId, {
      onOpponentCompleted: (result) => {
        setOpponentResult(result);
      },
      onMatchFinished: (result) => {
        setMatchState('finished');
        navigation.navigate('MatchResult', { result });
      }
    });
    
    return () => {
      multiplayerMatchService.unsubscribe();
    };
  }, [matchId]);
  
  const handleDrawingComplete = async (path: Path) => {
    // Validate using existing ValidationAI
    const result = await ValidationAI.validate(path, scenario);
    
    // Broadcast to opponent
    await multiplayerMatchService.broadcastCompletion(matchId, result);
    
    // Wait for opponent
    setMatchState('waiting');
  };
  
  return (
    <View>
      {matchState === 'playing' && (
        <DrawingGameScreen
          scenario={scenario}
          mode="multiplayer"
          onComplete={handleDrawingComplete}
        />
      )}
      
      {matchState === 'waiting' && (
        <WaitingForOpponent opponentResult={opponentResult} />
      )}
    </View>
  );
};
```

**3. Match Result Screen**
```typescript
// src/screens/multiplayer/MatchResultScreen.tsx

export const MatchResultScreen = ({ route }) => {
  const { result } = route.params;
  const confettiRef = useRef<ConfettiCannon>(null);
  
  useEffect(() => {
    if (result.won) {
      confettiRef.current?.start();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, []);
  
  return (
    <View>
      <ConfettiCannon ref={confettiRef} />
      
      <ResultHeader won={result.won} />
      
      <ScoreComparison
        yourScore={result.yourScore}
        opponentScore={result.opponentScore}
      />
      
      <ELOChange
        oldELO={result.oldELO}
        newELO={result.newELO}
        change={result.eloChange}
      />
      
      <ReplayButton onPress={showReplay} />
      <ReMatchButton onPress={requestRematch} />
      <HomeButton onPress={goHome} />
    </View>
  );
};
```

**Files to Create:**
- `src/screens/multiplayer/MatchmakingScreen.tsx`
- `src/screens/multiplayer/MultiplayerBattleScreen.tsx`
- `src/screens/multiplayer/MatchResultScreen.tsx`
- `src/components/multiplayer/SearchingAnimation.tsx`
- `src/components/multiplayer/MatchPreview.tsx`
- `src/components/multiplayer/WaitingForOpponent.tsx`
- `src/components/multiplayer/ScoreComparison.tsx`
- `src/components/multiplayer/ELOChange.tsx`

**Files to Modify:**
- `src/components/common/DrawingGameScreen.tsx` (add multiplayer mode)
- `src/navigation/AppNavigator.tsx` (add multiplayer stack)

**Animation & Polish:**
- [ ] Smooth transitions
- [ ] Loading states
- [ ] Haptic feedback
- [ ] Sound effects
- [ ] Victory animations

---

## 🎯 MÅNAD 3-4: Social Features

### Week 5-6: Friend System & Leaderboards

#### **Goals:**
- [ ] Add friends
- [ ] Challenge friends
- [ ] Global & friend leaderboards

#### **Technical Tasks:**

**1. Friends System**
```sql
-- friendships table
CREATE TABLE friendships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  friend_id UUID REFERENCES auth.users(id),
  status TEXT NOT NULL, -- 'pending', 'accepted', 'blocked'
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, friend_id)
);

-- friend_requests table
CREATE TABLE friend_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_user_id UUID REFERENCES auth.users(id),
  to_user_id UUID REFERENCES auth.users(id),
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);
```

**2. Friend Service**
```typescript
// src/services/social/FriendService.ts

export class FriendService {
  async sendFriendRequest(fromUserId: string, toUserId: string): Promise<void> {}
  async acceptFriendRequest(requestId: string): Promise<void> {}
  async getFriends(userId: string): Promise<Friend[]> {}
  async challengeFriend(friendId: string, scenario: Scenario): Promise<Match> {}
}
```

**3. Leaderboard Service**
```typescript
// src/services/leaderboard/LeaderboardService.ts

export class LeaderboardService {
  async getGlobalLeaderboard(limit: number = 100): Promise<LeaderboardEntry[]> {
    return await supabase
      .from('player_profiles')
      .select('*')
      .order('elo', { ascending: false })
      .limit(limit);
  }
  
  async getFriendsLeaderboard(userId: string): Promise<LeaderboardEntry[]> {
    // Get user's friends
    // Order by ELO
  }
  
  async getUserRank(userId: string): Promise<number> {
    // Count users with higher ELO
  }
}
```

**UI Screens:**
- `src/screens/social/FriendsScreen.tsx`
- `src/screens/social/LeaderboardScreen.tsx`
- `src/screens/social/ChallengeScreen.tsx`

---

### Week 7-8: Clubs & Teams

#### **Goals:**
- [ ] Create/join clubs
- [ ] Club leaderboards
- [ ] Club chat

#### **Technical Tasks:**

**1. Clubs System**
```sql
-- clubs table
CREATE TABLE clubs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  creator_id UUID REFERENCES auth.users(id),
  max_members INT DEFAULT 30,
  created_at TIMESTAMP DEFAULT NOW()
);

-- club_members table
CREATE TABLE club_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  club_id UUID REFERENCES clubs(id),
  user_id UUID REFERENCES auth.users(id),
  role TEXT DEFAULT 'member', -- 'owner', 'admin', 'member'
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(club_id, user_id)
);
```

**2. Club Service**
```typescript
// src/services/social/ClubService.ts

export class ClubService {
  async createClub(name: string, creatorId: string): Promise<Club> {}
  async joinClub(code: string, userId: string): Promise<void> {}
  async getClubLeaderboard(clubId: string): Promise<LeaderboardEntry[]> {}
  async getClubStats(clubId: string): Promise<ClubStats> {}
}
```

---

## 🎯 MÅNAD 5-6: Engagement & Retention

### Week 9-10: Daily Challenges & Streaks

#### **Goals:**
- [ ] Daily challenge system
- [ ] Login streaks
- [ ] Streak rewards

### Week 11-12: Unlockables & Progression

#### **Goals:**
- [ ] Badges system
- [ ] Cosmetic unlocks
- [ ] Achievement system

---

## 📊 Success Metrics (End of Month 6)

### **Must-Have:**
- [ ] 5,000+ active users
- [ ] 45% D30 retention
- [ ] 20 min avg session
- [ ] 5 sessions/week
- [ ] 0.8+ viral coefficient

### **Nice-to-Have:**
- [ ] 10,000+ users
- [ ] 50% D30 retention
- [ ] $5k MRR from premium

---

## 🚀 Phase 2 Preview: Coach Tools (Month 7-12)

### High-Level Goals:
- [ ] Team code system
- [ ] Assign training scenarios
- [ ] Coach dashboard
- [ ] Simple scenario builder
- [ ] Team analytics

**Detailed roadmap:** `COACH_DASHBOARD_ROADMAP.md` (TBD)

---

## 🔧 Technical Debt & Infrastructure

### Ongoing Tasks:
- [ ] Performance monitoring (Sentry)
- [ ] Analytics setup (Mixpanel/Amplitude)
- [ ] A/B testing framework
- [ ] Automated testing
- [ ] CI/CD pipeline
- [ ] Error tracking
- [ ] Push notifications

---

## 📝 Definition of Done

Each feature is considered "done" when:
- [ ] Code complete & reviewed
- [ ] Unit tests written
- [ ] Integration tests passing
- [ ] UI/UX reviewed
- [ ] Performance tested
- [ ] Documented
- [ ] Deployed to staging
- [ ] QA tested
- [ ] Deployed to production
- [ ] Metrics tracking added

---

**Version:** 1.0  
**Last Updated:** 2025-10-10  
**Next Review:** Weekly (every Monday)

