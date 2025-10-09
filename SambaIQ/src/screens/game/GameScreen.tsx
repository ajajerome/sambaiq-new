import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Circle, Line, Text as SvgText } from 'react-native-svg';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
// import * as ScreenOrientation from 'expo-screen-orientation'; // Temporary disabled - causing crash
import VirtualJoystick from '../../components/common/VirtualJoystick';
import ShootButton from '../../components/common/ShootButton';
import PassButton from '../../components/common/PassButton';
import QuestionScreen from '../../components/common/QuestionScreen';
import Player from '../../components/football/Player';
// import PremiumPitch from '../../components/football/PremiumPitch'; // Temporary disabled
import { scenarios, ScenarioType } from '../../data/scenarios';
import { PlayStackParamList } from '../../types';
import { getUserProfile, teamColorMap } from '../../utils/userProfile';
// 📱 Responsive layout system
import useResponsivePitch from '../../hooks/useResponsivePitch';

// ✅ TYPESCRIPT FIX: Proper navigation types instead of 'any'
type GameScreenNavigationProp = StackNavigationProp<PlayStackParamList, 'Game'>;
type GameScreenRouteProp = RouteProp<PlayStackParamList, 'Game'>;

interface GameScreenProps {
  navigation: GameScreenNavigationProp;
  route: GameScreenRouteProp;
}

const GameScreen: React.FC<GameScreenProps> = ({ navigation, route }) => {
  const { scenarioId } = route.params;
  
  // Hämta scenario från data
  const scenario: ScenarioType = scenarios[scenarioId as keyof typeof scenarios] || scenarios['scenario_1'];
  
  // 📱 Responsive pitch dimensions (auto-updates on rotation)
  const pitch = useResponsivePitch('gameplay');
  const PITCH_WIDTH = pitch.width;
  const PITCH_HEIGHT = pitch.height;

  // ✅ PERFORMANCE FIX: Only track state we actually need for logic, not for rendering
  const [gameState, setGameState] = useState<'question' | 'playing' | 'shooting' | 'success' | 'fail'>(
    scenario.type === 'theory_practice' ? 'question' : 'playing'
  );
  const [showSolution, setShowSolution] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  
  // User profile state
  const [userNumber, setUserNumber] = useState<number>(10);
  const [userColor, setUserColor] = useState<string>('#00B04F');

  // Animated values för smooth rörelse (no state updates = 60fps!)
  const playerAnim = useRef(new Animated.ValueXY(scenario.setup.playerPosition)).current;
  const ballAnim = useRef(new Animated.ValueXY(scenario.setup.ballPosition)).current;
  const moveIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // ✅ Helper to get current position without triggering re-renders
  const getPlayerPosition = () => ({
    x: (playerAnim.x as any)._value,
    y: (playerAnim.y as any)._value
  });

  const getBallPosition = () => ({
    x: (ballAnim.x as any)._value,
    y: (ballAnim.y as any)._value
  });

  // ✅ CORE VALIDATION: Generic validation function for all scenario types
  const validateAction = (ballFinalPos: { x: number; y: number }, playerPos: { x: number; y: number }) => {
    const target = scenario.setup.targetArea;
    const correctSolution = scenario.correctSolution;
    
    // For shooting/passing: validate where the ball lands
    // For positioning: validate where the player is
    const posToCheck = scenario.type === 'theory_practice' ? playerPos : ballFinalPos;
    
    // Calculate distance from target
    const distance = Math.sqrt(
      Math.pow(posToCheck.x - target.x, 2) + 
      Math.pow(posToCheck.y - target.y, 2)
    );
    
    // Determine success based on target radius
    const isWithinTarget = distance <= target.radius;
    const isClose = distance <= target.radius * 1.5; // 50% tolerance
    
    // Calculate accuracy percentage (100% = perfect, 0% = way off)
    const accuracy = Math.max(0, Math.min(100, 
      100 - (distance / target.radius) * 50
    ));
    
    return {
      success: isWithinTarget,
      close: isClose && !isWithinTarget,
      accuracy: Math.round(accuracy),
      distance: Math.round(distance),
      feedback: isWithinTarget 
        ? correctSolution.explanation 
        : isClose
          ? `Nästan! Du var ${Math.round(distance)} enheter från målet. Försök igen!`
          : `För långt bort! Studera scenariot och försök igen.`
    };
  };

  useEffect(() => {
    // ✅ PERFORMANCE: No more animation listeners updating state!
    // Positions are tracked via Animated.ValueXY directly
    
    // Hämta användarprofil
    const loadUserProfile = async () => {
      const profile = await getUserProfile();
      if (profile) {
        setUserNumber(profile.jerseyNumber);
        setUserColor(teamColorMap[profile.teamColor] || '#00B04F');
      }
    };
    loadUserProfile();
    
    return () => {
      if (moveIntervalRef.current) {
        clearInterval(moveIntervalRef.current);
      }
    };
  }, []);

  const handleShoot = () => {
    console.log('🎯 handleShoot called!', { gameState, scenarioType: scenario.type });
    if (gameState !== 'playing' || scenario.type !== 'shooting') return;
    
    // ✅ VALIDATE FIRST: Check player position before shooting
    const playerPos = getPlayerPosition();
    const ballPos = getBallPosition();
    
    // Calculate where ball will go based on player position
    // If player is in good position, ball goes to target. Otherwise, it goes off target.
    const targetX = scenario.setup.targetArea.x;
    const targetY = scenario.setup.targetArea.y;
    
    // Check if player is in good shooting position (near the optimal shot location)
    const distanceFromIdealPos = Math.sqrt(
      Math.pow(playerPos.x - scenario.correctSolution.targetX, 2) + 
      Math.pow(playerPos.y - scenario.correctSolution.targetY, 2)
    );
    
    const isGoodPosition = distanceFromIdealPos < 20; // Generous tolerance for MVP
    
    setGameState('shooting');
    
    // Stoppa spelaren
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current);
      moveIntervalRef.current = null;
    }
    setIsMoving(false);
    
    // Calculate shot target (with error if bad position)
    const shotTargetX = isGoodPosition ? targetX : targetX + (Math.random() - 0.5) * 30;
    const shotTargetY = isGoodPosition ? targetY : targetY + (Math.random() - 0.5) * 30;
    
    // Animera bollen mot målet
    Animated.timing(ballAnim, {
      toValue: { x: shotTargetX, y: shotTargetY },
      duration: 800,
      useNativeDriver: false,
    }).start(() => {
      // ✅ VALIDATE: Check where ball landed
      const ballFinalPos = { x: shotTargetX, y: shotTargetY };
      const result = validateAction(ballFinalPos, playerPos);
      
      console.log('Shot validation:', result);
      
      if (result.success) {
        setGameState('success');
        setShowSolution(true);
      } else {
        setGameState('fail');
        setShowSolution(true);
      }
    });
  };

  const handlePass = () => {
    if (gameState !== 'playing' || scenario.type !== 'passing') return;
    
    setGameState('shooting'); // Använd samma state för animation
    
    // Stoppa spelaren  
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current);
      moveIntervalRef.current = null;
    }
    setIsMoving(false);
    
    // ✅ Get target from targetArea (where correct teammate is)
    const targetX = scenario.setup.targetArea.x;
    const targetY = scenario.setup.targetArea.y;
    
    // Animera bollen till rätt position
    Animated.timing(ballAnim, {
      toValue: { x: targetX, y: targetY },
      duration: 600,
      useNativeDriver: false,
    }).start(() => {
      // ✅ VALIDATE: Check if pass was to correct teammate
      const ballFinalPos = { x: targetX, y: targetY };
      const playerPos = getPlayerPosition();
      const result = validateAction(ballFinalPos, playerPos);
      
      console.log('Pass validation:', result);
      
      if (result.success) {
        // När bollen når rätt lagkamrat - animera skott mot mål
        setTimeout(() => {
          Animated.timing(ballAnim, {
            toValue: { x: 85, y: 50 }, // Mål
            duration: 400,
            useNativeDriver: false,
          }).start(() => {
            setGameState('success');
            setShowSolution(true);
          });
        }, 200);
      } else {
        setGameState('fail');
        setShowSolution(true);
      }
    });
  };

  // ✅ PERFORMANCE: Get positions directly from Animated values
  const isPlayerNearBall = () => {
    const playerPos = getPlayerPosition();
    const ballPos = getBallPosition();
    const distance = Math.sqrt(
      Math.pow(playerPos.x - ballPos.x, 2) + 
      Math.pow(playerPos.y - ballPos.y, 2)
    );
    return distance < 8; // Spelaren måste vara nära bollen för att skjuta
  };

  const handleJoystickMove = (direction: { x: number; y: number }) => {
    if (gameState !== 'playing') return;
    
    setIsMoving(true);
    
    // Clear any existing interval
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current);
    }
    
    // FIFA Mobile style movement improvements
    const deadZone = 0.15; // Mindre känslighet i center
    const magnitude = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
    
    if (magnitude < deadZone) {
      setIsMoving(false);
      return;
    }
    
    // Normalize direction och applicera smooth acceleration
    const normalizedX = direction.x / magnitude;
    const normalizedY = direction.y / magnitude;
    
    // Speed baserat på avstånd från center (längre ut = snabbare)
    const speedMultiplier = Math.min(magnitude * 1.5, 1.0);
    
    // Start continuous movement
    moveIntervalRef.current = setInterval(() => {
      const currentX = (playerAnim.x as any)._value;
      const currentY = (playerAnim.y as any)._value;
      
      // FIFA Mobile style: Variable speed och smooth movement  
      const baseSpeed = 1.5;
      const currentSpeed = baseSpeed * speedMultiplier;
      
      // Landscape orientation: X = höger/vänster, Y = upp/ner
      const newX = Math.max(5, Math.min(95, currentX + (normalizedX * currentSpeed)));
      const newY = Math.max(10, Math.min(90, currentY + (normalizedY * currentSpeed)));
      
      playerAnim.setValue({ x: newX, y: newY });
    }, 16); // ~60fps
  };

  const handleJoystickStop = () => {
    setIsMoving(false);
    if (moveIntervalRef.current) {
      clearInterval(moveIntervalRef.current);
      moveIntervalRef.current = null;
    }
  };

  const handleQuestionCorrect = () => {
    // Övergång från fråga till praktisk del
    setGameState('playing');
  };

  const handlePositionComplete = () => {
    // Kontrollera om spelaren är inom target area för positioning scenarios
    if (scenario.type === 'theory_practice') {
      const playerPos = getPlayerPosition();
      const result = validateAction({ x: 0, y: 0 }, playerPos); // Ball pos doesn't matter for positioning
      
      if (result.success) {
        setGameState('success');
        setShowSolution(true);
      }
    }
  };

  // Auto-check positioning för theory_practice scenarios
  useEffect(() => {
    if (gameState === 'playing' && scenario.type === 'theory_practice') {
      const timer = setTimeout(() => {
        handlePositionComplete();
      }, 1500); // Sakta ner till 1.5s för att ge tid att förstå
      return () => clearTimeout(timer);
    }
  }, [gameState, scenario.type]);

  // TODO: Add landscape orientation when ScreenOrientation is working
  // useEffect(() => {
  //   const setLandscape = async () => {
  //     await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE_LEFT);
  //   };
  //   setLandscape();
  //   return () => {
  //     ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
  //   };
  // }, []);

  const resetScenario = () => {
    playerAnim.setValue(scenario.setup.playerPosition);
    ballAnim.setValue(scenario.setup.ballPosition);
    setGameState(scenario.type === 'theory_practice' ? 'question' : 'playing');
    setShowSolution(false);
  };

  const nextScenario = () => {
    // Smart navigation - gå till nästa scenario i landscape mode
    const currentScenarioId = scenario.id;
    let nextId;
    if (currentScenarioId === 'scenario_1') nextId = 'scenario_2';
    else if (currentScenarioId === 'scenario_2') nextId = 'scenario_3';
    else nextId = 'scenario_1'; // Cycle tillbaka

    // Navigera till nästa scenario utan att lämna landscape mode
    navigation.replace('Game', { scenarioId: nextId });
  };

  const renderFootballPitch = () => (
    <Svg width={PITCH_WIDTH} height={PITCH_HEIGHT} style={styles.pitch}>
      {/* Gräsplan bakgrund */}
      <Rect
        x={0}
        y={0}
        width={PITCH_WIDTH}
        height={PITCH_HEIGHT}
        fill="#00B04F"
        stroke="#fff"
        strokeWidth={2}
      />
      
      {/* Mittlinje */}
      <Line
        x1={0}
        y1={PITCH_HEIGHT / 2}
        x2={PITCH_WIDTH}
        y2={PITCH_HEIGHT / 2}
        stroke="#fff"
        strokeWidth={2}
      />
      
      {/* Mittcirkel */}
      <Circle
        cx={PITCH_WIDTH / 2}
        cy={PITCH_HEIGHT / 2}
        r={PITCH_WIDTH * 0.15}
        fill="none"
        stroke="#fff"
        strokeWidth={2}
      />
      
      {/* Målområde (övre) */}
      <Rect
        x={PITCH_WIDTH * 0.35}
        y={0}
        width={PITCH_WIDTH * 0.3}
        height={PITCH_HEIGHT * 0.15}
        fill="none"
        stroke="#fff"
        strokeWidth={2}
      />
      
      {/* Målområde (nedre) */}
      <Rect
        x={PITCH_WIDTH * 0.35}
        y={PITCH_HEIGHT * 0.85}
        width={PITCH_WIDTH * 0.3}
        height={PITCH_HEIGHT * 0.15}
        fill="none"
        stroke="#fff"
        strokeWidth={2}
      />
      
      {/* Mål (nedre) */}
      <Rect
        x={PITCH_WIDTH * 0.42}
        y={PITCH_HEIGHT * 0.95}
        width={PITCH_WIDTH * 0.16}
        height={PITCH_HEIGHT * 0.05}
        fill="none"
        stroke="#fff"
        strokeWidth={3}
      />
      
      {/* Målvakt */}
      <Player
        x={PITCH_WIDTH * scenario.setup.goalkeeperPosition.x / 100}
        y={PITCH_HEIGHT * scenario.setup.goalkeeperPosition.y / 100}
        number={1}
        color="#FF6B35"
        size={12}
      />
      
      {/* Lagkamrater (användarens lag - samma färg som användaren) */}
      {scenario.setup.teammates?.map((teammate, index) => (
        <Player
          key={teammate.id}
          x={PITCH_WIDTH * teammate.position.x / 100}
          y={PITCH_HEIGHT * teammate.position.y / 100}
          number={index + 7} // Nummer 7, 8, 9, etc.
          color={userColor}
          size={12}
        />
      ))}
      
          {/* Försvarare (motståndare - röda) */}
          {scenario.setup.opponents?.map((opponent, index) => (
            <Player
              key={opponent.id}
              x={PITCH_WIDTH * opponent.position.x / 100}
              y={PITCH_HEIGHT * opponent.position.y / 100}
              number={index + 2} // Nummer 2, 3, 4, etc.
              color="#FF3B30"
              size={12}
              isOpponent={true}
            />
          ))}

          {/* Markings för theory_practice scenarios */}
          {scenario.setup.markings?.map((marking, index) => {
            if (marking.type === 'zone') {
              return (
                <Rect
                  key={`marking-${index}`}
                  x={PITCH_WIDTH * (marking.x - (marking.width || 0) / 2) / 100}
                  y={PITCH_HEIGHT * (marking.y - (marking.height || 0) / 2) / 100}
                  width={PITCH_WIDTH * (marking.width || 10) / 100}
                  height={PITCH_HEIGHT * (marking.height || 10) / 100}
                  fill={`${marking.color}40`}
                  stroke={marking.color}
                  strokeWidth={2}
                  strokeDasharray="5,5"
                />
              );
            }
            // Andra markings kan läggas till här
            return null;
          })}

          {/* Direction arrows for passing scenarios */}
          {scenario.type === 'passing' && scenario.setup.teammates && gameState === 'playing' && (
            scenario.setup.teammates.map((teammate) => {
              // ✅ PERFORMANCE: Get current position only when rendering, not every frame
              const playerPos = getPlayerPosition();
              const playerX = PITCH_WIDTH * playerPos.x / 100;
              const playerY = PITCH_HEIGHT * playerPos.y / 100;
              const teammateX = PITCH_WIDTH * teammate.position.x / 100;
              const teammateY = PITCH_HEIGHT * teammate.position.y / 100;
              
              return (
                <Line
                  key={`arrow-${teammate.id}`}
                  x1={playerX}
                  y1={playerY}
                  x2={teammateX}
                  y2={teammateY}
                  stroke="#00B04F"
                  strokeWidth={3}
                  strokeDasharray="8,4"
                  opacity={0.7}
                />
              );
            })
          )}
      
      {/* Spelare (animerad - användarens spelare) */}
      <Animated.View
        style={[
          styles.player,
          {
            left: playerAnim.x.interpolate({
              inputRange: [0, 100],
              outputRange: [0, PITCH_WIDTH - 24],
            }),
            top: playerAnim.y.interpolate({
              inputRange: [0, 100], 
              outputRange: [0, PITCH_HEIGHT - 24],
            }),
          }
        ]}
      >
        <View style={[styles.playerCircle, { backgroundColor: userColor, borderColor: '#FFD700', borderWidth: 3 }]}>
          <Text style={styles.playerNumber}>{userNumber}</Text>
        </View>
      </Animated.View>

      {/* ✅ PERFORMANCE: Boll (animerad via Animated.View) */}
      <Animated.View
        style={[
          styles.ball,
          {
            left: ballAnim.x.interpolate({
              inputRange: [0, 100],
              outputRange: [0, PITCH_WIDTH - 16],
            }),
            top: ballAnim.y.interpolate({
              inputRange: [0, 100], 
              outputRange: [0, PITCH_HEIGHT - 16],
            }),
          }
        ]}
      >
        <View style={styles.ballCircle} />
      </Animated.View>
      
      {/* Target area (synlig när man lyckas) */}
      {showSolution && (
        <Circle
          cx={PITCH_WIDTH * scenario.setup.targetArea.x / 100}
          cy={PITCH_HEIGHT * scenario.setup.targetArea.y / 100}
          r={scenario.setup.targetArea.radius * PITCH_WIDTH / 100}
          fill="rgba(255, 255, 255, 0.3)"
          stroke="#fff"
          strokeWidth={2}
          strokeDasharray="5,5"
        />
      )}
    </Svg>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar hidden={true} /> {/* Hide status bar in landscape gaming */}

      {/* Theory Phase - Question Screen */}
      {gameState === 'question' && scenario.type === 'theory_practice' && scenario.question && (
        <QuestionScreen
          question={scenario.question.text}
          context={scenario.question.context}
          options={scenario.question.options}
          onCorrectAnswer={handleQuestionCorrect}
          coaching={scenario.coaching}
        />
      )}

      {/* Practice Phase - Game Screen */}
      {gameState !== 'question' && (
        <>
          {/* Compact Header för Landscape */}
      <View style={styles.compactHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={20} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={styles.scenarioTitle}>{scenario.title}</Text>
          <Text style={styles.scenarioXP}>{scenario.xp} XP</Text>
        </View>
        
        <TouchableOpacity onPress={resetScenario} style={styles.resetButton}>
          <Ionicons name="refresh" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Main Game Area - Landscape Optimized */}
      <View style={styles.gameArea}>
          {/* Football Pitch - Temporary Fallback */}
          <View style={styles.pitchContainer}>
            <Svg width={PITCH_WIDTH} height={PITCH_HEIGHT} style={styles.pitch}>
              {/* Basic pitch background */}
              <Rect
                x={0}
                y={0}
                width={PITCH_WIDTH}
                height={PITCH_HEIGHT}
                fill="#00B04F"
                stroke="#fff"
                strokeWidth={2}
              />
              
              {/* Center line */}
              <Line
                x1={0}
                y1={PITCH_HEIGHT / 2}
                x2={PITCH_WIDTH}
                y2={PITCH_HEIGHT / 2}
                stroke="#fff"
                strokeWidth={2}
              />

              {/* Målvakt */}
              <Player
                x={PITCH_WIDTH * scenario.setup.goalkeeperPosition.x / 100}
                y={PITCH_HEIGHT * scenario.setup.goalkeeperPosition.y / 100}
                number={1}
                color="#FF6B35"
                size={12}
              />

              {/* Lagkamrater */}
              {scenario.setup.teammates?.map((teammate, index) => (
                <Player
                  key={teammate.id}
                  x={PITCH_WIDTH * teammate.position.x / 100}
                  y={PITCH_HEIGHT * teammate.position.y / 100}
                  number={index + 7}
                  color={userColor}
                  size={12}
                />
              ))}

              {/* Opponents */}
              {scenario.setup.opponents?.map((opponent, index) => (
                <Player
                  key={opponent.id}
                  x={PITCH_WIDTH * opponent.position.x / 100}
                  y={PITCH_HEIGHT * opponent.position.y / 100}
                  number={index + 2}
                  color="#FF3B30"
                  size={12}
                  isOpponent={true}
                />
              ))}

              {/* Ball is rendered via Animated.View below, not here */}
            </Svg>
          
          {/* Overlay Instructions - Minimalistic */}
          {gameState === 'playing' && (
            <View style={styles.instructionOverlay}>
              <Text style={styles.quickHint}>
                {scenario.type === 'shooting' ? '🕹️➡️⚽ Styr → Skjut' : '🕹️➡️🎯 Styr → Passa'}
              </Text>
            </View>
          )}
          
          {gameState === 'shooting' && (
            <View style={styles.instructionOverlay}>
              <Text style={styles.quickHint}>⚽ Bollen på väg...</Text>
            </View>
          )}
        </View>
        
        {/* Controls Overlay */}
        <View style={styles.controlsOverlay}>
          {/* Joystick (bottom left) */}
          <View style={styles.joystickOverlay}>
            <VirtualJoystick
              onMove={handleJoystickMove}
              onStop={handleJoystickStop}
              size={110} // Mindre i landscape
            />
          </View>
          
          {/* Action Buttons (bottom right) */}
          <View style={styles.actionButtonsOverlay}>
            {scenario.type === 'shooting' && (
              <ShootButton
                onShoot={handleShoot}
                disabled={!isPlayerNearBall() || gameState !== 'playing'}
              />
            )}
            {scenario.type === 'passing' && (
              <PassButton
                onPass={handlePass}
                disabled={!isPlayerNearBall() || gameState !== 'playing'}
              />
            )}
          </View>
        </View>
      </View>

      {/* Success Modal - Landscape Optimized */}
      {gameState === 'success' && (
        <View style={styles.successOverlay}>
          <View style={styles.successModalLandscape}>
            <View style={styles.successContent}>
              <Text style={styles.successEmoji}>🎉</Text>
              <Text style={styles.successTitle}>
                {scenario.type === 'shooting' ? 'MÅÅÅL!' : 'PERFEKT PASS!'}
              </Text>
              <Text style={styles.successExplanation}>{scenario.correctSolution.explanation}</Text>
            </View>
            
            <View style={styles.rewardContent}>
              <Text style={styles.rewardText}>+{scenario.xp} XP</Text>
              <Text style={styles.coachingQuote}>{scenario.coaching.quote}</Text>
            </View>
            
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.nextButton} onPress={nextScenario}>
                <Text style={styles.nextButtonText}>Nästa Scenario</Text>
                <Ionicons name="arrow-forward" size={18} color="#fff" />
              </TouchableOpacity>
              
            <TouchableOpacity style={styles.repeatButton} onPress={resetScenario}>
              <Text style={styles.repeatButtonText}>Spela Igen</Text>
              <Ionicons name="refresh" size={18} color="#00B04F" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    )}

    {/* Fail Modal - Try Again */}
    {gameState === 'fail' && (
      <View style={styles.successOverlay}>
        <View style={styles.failModalLandscape}>
          <View style={styles.failContent}>
            <Text style={styles.failEmoji}>😅</Text>
            <Text style={styles.failTitle}>Inte riktigt!</Text>
            <Text style={styles.failExplanation}>
              {scenario.type === 'shooting' 
                ? 'Skottet gick inte in. Försök sikta bättre!'
                : 'Passet gick inte fram. Försök hitta rätt lagkamrat!'}
            </Text>
          </View>
          
          <View style={styles.failHintContent}>
            <Text style={styles.hintText}>💡 Tips:</Text>
            <Text style={styles.coachingQuote}>{scenario.coaching.tip}</Text>
          </View>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.tryAgainButton} onPress={resetScenario}>
              <Text style={styles.tryAgainButtonText}>Försök Igen</Text>
              <Ionicons name="refresh" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    )}
  </>
)}
</SafeAreaView>
);
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D4F3C', // Mörkare grön för gaming mood
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 176, 79, 0.9)',
  },
  backButton: {
    padding: 8,
  },
  headerInfo: {
    alignItems: 'center',
  },
  scenarioTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  scenarioXP: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  resetButton: {
    padding: 8,
  },
  gameArea: {
    flex: 1,
    position: 'relative',
  },
  pitchContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingVertical: 20,
  },
  instructionOverlay: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  quickHint: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  controlsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 30,
    paddingBottom: 20,
  },
  joystickOverlay: {
    // Position handled by controlsOverlay
  },
  actionButtonsOverlay: {
    // Position handled by controlsOverlay  
  },
  pitch: {
    backgroundColor: '#00B04F',
    borderRadius: 8,
  },
  player: {
    position: 'absolute',
    width: 24,
    height: 24,
  },
  playerCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  playerText: {
    fontSize: 12,
    color: '#fff',
  },
  playerNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  // ✅ PERFORMANCE: Ball styles for Animated.View rendering
  ball: {
    position: 'absolute',
    width: 16,
    height: 16,
  },
  ballCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#000',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  successOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successModalLandscape: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    margin: 20,
    maxWidth: '80%',
    maxHeight: '70%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  successContent: {
    flex: 2,
    alignItems: 'center',
  },
  rewardContent: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  actionButtons: {
    flex: 1,
    alignItems: 'center',
  },
  successEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00B04F',
    marginBottom: 10,
  },
  successExplanation: {
    fontSize: 14,
    color: '#2C3E50',
    textAlign: 'center',
    lineHeight: 20,
  },
  rewardText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
  },
  coachingQuote: {
    fontSize: 12,
    fontStyle: 'italic',
    color: '#2C3E50',
    textAlign: 'center',
    lineHeight: 16,
  },
  nextButton: {
    backgroundColor: '#00B04F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 10,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 5,
  },
  repeatButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#00B04F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  repeatButtonText: {
    color: '#00B04F',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 5,
  },
  // Fail Modal Styles
  failModalLandscape: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    margin: 20,
    maxWidth: '70%',
    maxHeight: '60%',
    alignItems: 'center',
  },
  failContent: {
    alignItems: 'center',
    marginBottom: 20,
  },
  failEmoji: {
    fontSize: 48,
    marginBottom: 10,
  },
  failTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF9500',
    marginBottom: 10,
  },
  failExplanation: {
    fontSize: 14,
    color: '#2C3E50',
    textAlign: 'center',
    lineHeight: 20,
  },
  failHintContent: {
    backgroundColor: '#FFF9E6',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    width: '100%',
  },
  hintText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF9500',
    marginBottom: 8,
  },
  tryAgainButton: {
    backgroundColor: '#FF9500',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 20,
  },
  tryAgainButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
});

export default GameScreen;