import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Circle, Line, Path, Defs, LinearGradient, Stop, Polygon } from 'react-native-svg';
import DrawingCanvas from './DrawingCanvas';
import QuestionScreen from './QuestionScreen';
import Player from '../football/Player';
import { scenarios, ScenarioType } from '../../data/scenarios';
import PremiumTheme from '../../styles/PremiumTheme';
import { getUserProfile, teamColorMap } from '../../utils/userProfile';
import { getZoneFromCoordinates, getZoneCoordinates, getZoneName } from '../../utils/pitchZones';
// 🧠 Smart Drawing Engine Integration
import { smartDrawingEngine } from '../../utils/smartDrawingEngine';
import { convertPathToDrawingPath, getPlayerContext, updatePlayerProgress } from '../../utils/drawingHelpers';
import { DetailedResult } from '../../types/smartDrawing';

const { width, height } = Dimensions.get('window');
const PITCH_WIDTH = Math.min(width - 40, 400);
const PITCH_HEIGHT = PITCH_WIDTH * 1.6; // Längre plan för att få plats med mål (160% av bredden)

interface DrawingGameScreenProps {
  navigation: any;
  route: {
    params: {
      scenarioId: string;
    };
  };
}

const DrawingGameScreen: React.FC<DrawingGameScreenProps> = ({ navigation, route }) => {
  const { scenarioId } = route.params;
  const scenario: ScenarioType = scenarios[scenarioId as keyof typeof scenarios] || scenarios['scenario_1'];

  const [gameState, setGameState] = useState<'question' | 'drawing' | 'animating' | 'success' | 'fail'>(
    scenario.type === 'theory_practice' ? 'question' : 'drawing'
  );
  const [drawnPaths, setDrawnPaths] = useState<Array<{path: string, type: 'line' | 'circle' | 'arrow'}>>([]);
  const [showSolution, setShowSolution] = useState(false);
  
  // User profile state
  const [userNumber, setUserNumber] = useState<number>(10);
  const [userColor, setUserColor] = useState<string>('#00B04F');
  
  // 🧠 Smart Drawing Engine state
  const [smartResult, setSmartResult] = useState<DetailedResult | null>(null);
  const [useSmartEngine, setUseSmartEngine] = useState<boolean>(true); // Toggle för att aktivera/inaktivera
  
  // Hämta användarprofil
  useEffect(() => {
    const loadUserProfile = async () => {
      const profile = await getUserProfile();
      if (profile) {
        setUserNumber(profile.jerseyNumber);
        setUserColor(teamColorMap[profile.teamColor] || '#00B04F');
      }
    };
    loadUserProfile();
  }, []);

  const handleQuestionCorrect = () => {
    setGameState('drawing');
  };

  const handleDrawingComplete = (path: string, type: 'line' | 'circle' | 'arrow') => {
    // Add the new drawing to our collection
    setDrawnPaths(prev => [...prev, { path, type }]);
    
    // Analyze the drawing based on scenario type
    analyzeDrawing(path, type);
  };

  // 🧠 SMART DRAWING ENGINE VALIDATION
  const runSmartEngineValidation = async (path: string) => {
    // 1. Convert path to DrawingPath format
    const drawingPath = convertPathToDrawingPath(path, PITCH_WIDTH, PITCH_HEIGHT);
    
    // 2. Get player context
    const playerContext = await getPlayerContext();
    
    // 3. Try to get smart scenario, fallback to minimal converter
    let smartScenario;
    try {
      const { getSmartScenario } = require('../../data/smartScenarios');
      smartScenario = getSmartScenario(scenario.id);
    } catch (error) {
      // Smart scenario not found, use minimal converter
    }
    
    if (!smartScenario) {
      smartScenario = createMinimalSmartScenario(scenario);
    }
    
    // 4. Validate with Smart Engine
    const result = smartDrawingEngine.validate(
      drawingPath,
      smartScenario,
      playerContext
    );
    
    // 5. Save result to state
    setSmartResult(result);
    
    // 6. Update player progress
    if (result.isCorrect && result.xpEarned > 0) {
      await updatePlayerProgress(
        result.xpEarned,
        result.tacticalIQUpdates,
        scenario.id,
        result.score,
        smartScenario.tacticalSituation.tacticalPrinciple
      );
    }
    
    // 7. Show result
    setTimeout(() => {
      setGameState(result.isCorrect ? 'success' : 'fail');
      setShowSolution(true);
    }, 1000);
  };
  
  // Helper: Create minimal Smart Scenario from old scenario format
  const createMinimalSmartScenario = (oldScenario: ScenarioType): any => {
    const playerZone = getZoneFromCoordinates(
      oldScenario.setup.playerPosition.x,
      oldScenario.setup.playerPosition.y
    );
    const targetZone = getZoneFromCoordinates(
      oldScenario.setup.targetArea.x,
      oldScenario.setup.targetArea.y
    );
    
    return {
      id: oldScenario.id,
      title: oldScenario.title,
      description: oldScenario.description,
      ageGroup: oldScenario.ageGroup,
      formation: '9v9' as const,
      difficulty: oldScenario.difficulty,
      requiredLevel: 1,
      targetTacticalIQ: oldScenario.type === 'passing' ? 'passing' : 'attacking',
      
      tacticalSituation: {
        category: oldScenario.type === 'passing' ? 'attacking' as const : 'attacking' as const,
        tacticalPrinciple: 'space_creation' as const,
        coachingSource: {
          academy: 'fifa' as const,
          methodology: 'FIFA Grassroots'
        }
      },
      
      pitchContext: {
        zones: {
          playerZone,
          targetZone,
          forbiddenZones: []
        },
        fieldArea: 'middle_third' as const,
        playerConfiguration: {
          userPlayer: { zone: playerZone, role: 'midfielder' as const },
          teammates: [],
          opponents: []
        }
      },
      
      validationRules: {
        strictness: 'moderate' as const,
        zoneValidation: {
          startZone: {
            required: playerZone,
            tolerance: 'adjacent' as const
          },
          endZone: {
            required: targetZone,
            tolerance: 'adjacent' as const
          }
        },
        multipleSolutions: {
          primary: {
            zones: { from: playerZone, to: targetZone },
            score: 100,
            reasoning: 'Perfekt! Du ritade från spelare till mål.'
          },
          alternatives: [],
          unacceptable: []
        }
      },
      
      feedbackSystem: {
        scoreThresholds: {
          perfect: { min: 95, feedback: 'Perfekt! 🌟', xp: oldScenario.xp },
          great: { min: 80, feedback: 'Bra jobbat! ⚽', xp: Math.round(oldScenario.xp * 0.8) },
          good: { min: 60, feedback: 'Det funkar!', xp: Math.round(oldScenario.xp * 0.6) },
          tryAgain: { max: 59, feedback: 'Försök igen!', xp: 10 }
        },
        coachingQuotes: {
          success: oldScenario.coaching ? [{
            text: oldScenario.coaching.quote,
            author: 'Coach'
          }] : [],
          partial: [],
          incorrect: []
        },
        visualHints: {
          showOptimalPath: true,
          showAlternatives: false,
          highlightMistakes: true,
          animateCorrectSolution: true
        },
        adaptiveLearning: {
          repeatSimilarIfFailed: true,
          increaseDifficultyIfMastered: true,
          trackWeaknesses: []
        }
      },
      
      xpRewards: {
        baseXP: oldScenario.xp,
        perfectBonus: Math.round(oldScenario.xp * 0.5),
        streakMultiplier: true,
        firstTimeBonus: Math.round(oldScenario.xp * 0.25),
        tacticalIQGain: {
          [oldScenario.type === 'passing' ? 'passing' : 'attacking']: 2
        }
      },
      
      difficultyAdaptation: {
        easyMode: {
          trigger: 'failed_3_times',
          changes: { showHints: true }
        },
        hardMode: {
          trigger: 'mastered_similar',
          changes: { requirePerfectExecution: true }
        }
      },
      
      personalization: {
        feedbackComplexity: 'beginner' as const,
        focusArea: oldScenario.type === 'passing' ? 'passing' as const : 'attacking' as const,
        avoidRepetition: true,
        buildOnStrengths: false,
        motivationalStyle: 'encouraging'
      }
    };
  };

  // ✅ DRAWING VALIDATION: Analyze if drawn path matches target (ZON-BASERAD)
  const analyzeDrawing = async (path: string, type: 'line' | 'circle' | 'arrow') => {
    setGameState('animating');
    
    // Extract key points from the SVG path
    const pathPoints = extractPathPoints(path);
    if (pathPoints.length === 0) {
      setGameState('fail');
      setShowSolution(true);
      return;
    }
    
    // 🧠 TRY SMART DRAWING ENGINE FIRST (if enabled)
    if (useSmartEngine) {
      try {
        await runSmartEngineValidation(path);
        return; // Smart Engine handled everything
      } catch (error) {
        console.error('Smart Engine error, falling back to old validation:', error);
        // Fall through to old validation below
      }
    }
    
    // Get start and end points
    const startPoint = pathPoints[0];
    const endPoint = pathPoints[pathPoints.length - 1];
    
    // Konvertera till procent-koordinater
    const startPercent = {
      x: (startPoint.x / PITCH_WIDTH) * 100,
      y: (startPoint.y / PITCH_HEIGHT) * 100
    };
    
    const endPercent = {
      x: (endPoint.x / PITCH_WIDTH) * 100,
      y: (endPoint.y / PITCH_HEIGHT) * 100
    };
    
    // Hitta zoner för start och slut
    const startZone = getZoneFromCoordinates(startPercent.x, startPercent.y);
    const endZone = getZoneFromCoordinates(endPercent.x, endPercent.y);
    
    // Hitta zoner för spelaren och målet
    const playerZone = getZoneFromCoordinates(scenario.setup.playerPosition.x, scenario.setup.playerPosition.y);
    const targetZone = getZoneFromCoordinates(scenario.setup.targetArea.x, scenario.setup.targetArea.y);
    
    // Validate based on scenario type
    let isCorrect = false;
    
    if (scenario.type === 'shooting' || scenario.type === 'passing') {
      // För shooting/passing: Kolla om linjen går åt rätt håll
      
      // Beräkna faktiska avstånd
      const startDistFromPlayer = Math.sqrt(
        Math.pow(startPercent.x - scenario.setup.playerPosition.x, 2) +
        Math.pow(startPercent.y - scenario.setup.playerPosition.y, 2)
      );
      
      const endDistFromTarget = Math.sqrt(
        Math.pow(endPercent.x - scenario.setup.targetArea.x, 2) +
        Math.pow(endPercent.y - scenario.setup.targetArea.y, 2)
      );
      
      // SUPER GENERÖS tolerans - acceptera om någon del av linjen är nära
      const targetRadius = scenario.setup.targetArea.radius || 10;
      
      // Kolla om linjen går åt rätt håll (från spelare mot mål)
      const directionCorrect = endPercent.y < startPercent.y; // För shooting/passing: målet är "uppåt" på planen
      
      // Mycket generös tolerans (nästan alltid OK om du ritar åt rätt håll)
      const startIsNearPlayer = startDistFromPlayer <= 35; // 35 enheter tolerans!
      const endIsAtTarget = endDistFromTarget <= (targetRadius + 20); // Extra generös
      
      // Alternativ: Acceptera om zonerna stämmer ELLER avståndet är OK
      const startZoneOK = startZone === playerZone;
      const endZoneOK = endZone === targetZone;
      
      isCorrect = (startIsNearPlayer || startZoneOK) && (endIsAtTarget || endZoneOK);
    } else if (scenario.type === 'theory_practice') {
      // För positioning: Kolla om ritningen är i rätt zon
      const centerX = (startPercent.x + endPercent.x) / 2;
      const centerY = (startPercent.y + endPercent.y) / 2;
      const centerZone = getZoneFromCoordinates(centerX, centerY);
      
      isCorrect = centerZone === targetZone ||
                  Math.abs(centerX - scenario.setup.targetArea.x) <= 20 &&
                  Math.abs(centerY - scenario.setup.targetArea.y) <= 20;
    }
    
    // Show result after analysis
    setTimeout(() => {
      setGameState(isCorrect ? 'success' : 'fail');
      setShowSolution(true);
    }, 1000);
  };
  
  // Helper: Extract points from SVG path string
  const extractPathPoints = (pathString: string): Array<{x: number, y: number}> => {
    const points: Array<{x: number, y: number}> = [];
    const matches = pathString.matchAll(/[ML]\s*(-?\d+\.?\d*)\s+(-?\d+\.?\d*)/g);
    
    for (const match of matches) {
      points.push({
        x: parseFloat(match[1]),
        y: parseFloat(match[2])
      });
    }
    
    return points;
  };

  const clearDrawings = () => {
    setDrawnPaths([]);
    setShowSolution(false);
    setSmartResult(null); // 🧠 Clear Smart Engine result
  };

  const resetScenario = () => {
    setDrawnPaths([]);
    setGameState(scenario.type === 'theory_practice' ? 'question' : 'drawing');
    setShowSolution(false);
    setSmartResult(null); // 🧠 Clear Smart Engine result
  };

  const nextScenario = () => {
    const currentScenarioId = scenario.id;
    let nextId;
    if (currentScenarioId === 'scenario_1') nextId = 'scenario_2';
    else if (currentScenarioId === 'scenario_2') nextId = 'scenario_3';
    else nextId = 'scenario_1';

    navigation.replace('DrawingGame', { scenarioId: nextId });
  };

  const renderFootballPitch = () => (
    <>
      {/* ==== GRADIENTS FOR 3D EFFECT ==== */}
      <Defs>
        {/* Grass gradient */}
        <LinearGradient id="grassGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#2D7A3E" stopOpacity="1" />
          <Stop offset="50%" stopColor="#239B3E" stopOpacity="1" />
          <Stop offset="100%" stopColor="#2D7A3E" stopOpacity="1" />
        </LinearGradient>
        
        {/* Goal net depth gradient */}
        <LinearGradient id="goalDepth" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="rgba(0,0,0,0.6)" stopOpacity="1" />
          <Stop offset="100%" stopColor="rgba(0,0,0,0.3)" stopOpacity="1" />
        </LinearGradient>
      </Defs>
      
      {/* ==== GRASS BACKGROUND ==== */}
      <Rect
        x={0}
        y={0}
        width={PITCH_WIDTH}
        height={PITCH_HEIGHT}
        fill="url(#grassGradient)"
      />
      
      {/* Grass stripes for realism */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Rect
          key={`stripe-${i}`}
          x={0}
          y={PITCH_HEIGHT * (i / 7)}
          width={PITCH_WIDTH}
          height={PITCH_HEIGHT / 7}
          fill={i % 2 === 0 ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.03)'}
        />
      ))}
      
      {/* ==== PITCH MARKINGS (WHITE LINES) ==== */}
      {/* Outer boundary */}
      <Rect
        x={PITCH_WIDTH * 0.05}
        y={PITCH_HEIGHT * 0.06}
        width={PITCH_WIDTH * 0.9}
        height={PITCH_HEIGHT * 0.88}
        fill="none"
        stroke="rgba(255, 255, 255, 0.9)"
        strokeWidth={2}
      />
      
      {/* Center line */}
      <Line
        x1={PITCH_WIDTH * 0.05}
        y1={PITCH_HEIGHT * 0.5}
        x2={PITCH_WIDTH * 0.95}
        y2={PITCH_HEIGHT * 0.5}
        stroke="rgba(255, 255, 255, 0.9)"
        strokeWidth={2}
      />
      
      {/* Center circle */}
      <Circle
        cx={PITCH_WIDTH * 0.5}
        cy={PITCH_HEIGHT * 0.5}
        r={PITCH_WIDTH * 0.12}
        fill="none"
        stroke="rgba(255, 255, 255, 0.9)"
        strokeWidth={2}
      />
      
      {/* Center spot */}
      <Circle
        cx={PITCH_WIDTH * 0.5}
        cy={PITCH_HEIGHT * 0.5}
        r={3}
        fill="rgba(255, 255, 255, 0.9)"
      />
      
      {/* Top penalty area */}
      <Rect
        x={PITCH_WIDTH * 0.3}
        y={PITCH_HEIGHT * 0.06}
        width={PITCH_WIDTH * 0.4}
        height={PITCH_HEIGHT * 0.15}
        fill="none"
        stroke="rgba(255, 255, 255, 0.9)"
        strokeWidth={2}
      />
      
      {/* Bottom penalty area */}
      <Rect
        x={PITCH_WIDTH * 0.3}
        y={PITCH_HEIGHT * 0.79}
        width={PITCH_WIDTH * 0.4}
        height={PITCH_HEIGHT * 0.15}
        fill="none"
        stroke="rgba(255, 255, 255, 0.9)"
        strokeWidth={2}
      />
      
      {/* ==== TOP GOAL (OPPONENT'S GOAL) ==== */}
      {/* Crossbar - at the goal line (top of goal) */}
      <Rect
        x={PITCH_WIDTH * 0.35 - 3}
        y={PITCH_HEIGHT * 0.06 - 3}
        width={PITCH_WIDTH * 0.30 + 6}
        height={6}
        fill="#FFFFFF"
        rx={3}
      />
      
      {/* Goal net background - extends DOWNWARD into pitch (rotated 180°) */}
      <Rect
        x={PITCH_WIDTH * 0.35}
        y={PITCH_HEIGHT * 0.06}
        width={PITCH_WIDTH * 0.30}
        height={PITCH_HEIGHT * 0.04}
        fill="rgba(0, 0, 0, 0.5)"
      />
      
      {/* Net pattern - vertical lines extending downward */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Line
          key={`top-net-v-${i}`}
          x1={PITCH_WIDTH * (0.35 + i * 0.05)}
          y1={PITCH_HEIGHT * 0.06}
          x2={PITCH_WIDTH * (0.35 + i * 0.05)}
          y2={PITCH_HEIGHT * 0.10}
          stroke="rgba(255, 255, 255, 0.3)"
          strokeWidth={0.8}
        />
      ))}
      {/* Net pattern - horizontal lines */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Line
          key={`top-net-h-${i}`}
          x1={PITCH_WIDTH * 0.35}
          y1={PITCH_HEIGHT * (0.06 + i * 0.005)}
          x2={PITCH_WIDTH * 0.65}
          y2={PITCH_HEIGHT * (0.06 + i * 0.005)}
          stroke="rgba(255, 255, 255, 0.3)"
          strokeWidth={0.8}
        />
      ))}
      
      {/* Left goal post - extends downward from crossbar */}
      <Rect
        x={PITCH_WIDTH * 0.35 - 3}
        y={PITCH_HEIGHT * 0.06}
        width={6}
        height={PITCH_HEIGHT * 0.04}
        fill="#FFFFFF"
        rx={3}
      />
      <Rect
        x={PITCH_WIDTH * 0.35 - 2}
        y={PITCH_HEIGHT * 0.06}
        width={2}
        height={PITCH_HEIGHT * 0.04}
        fill="rgba(255, 255, 255, 0.6)"
      />
      
      {/* Right goal post - extends downward from crossbar */}
      <Rect
        x={PITCH_WIDTH * 0.65 - 3}
        y={PITCH_HEIGHT * 0.06}
        width={6}
        height={PITCH_HEIGHT * 0.04}
        fill="#FFFFFF"
        rx={3}
      />
      <Rect
        x={PITCH_WIDTH * 0.65 + 1}
        y={PITCH_HEIGHT * 0.06}
        width={2}
        height={PITCH_HEIGHT * 0.04}
        fill="rgba(255, 255, 255, 0.6)"
      />
      
      {/* ==== BOTTOM GOAL (YOUR GOAL) ==== */}
      {/* Goal net background - BEHIND goal line (outside pitch) - drawn FIRST so posts appear in front */}
      <Rect
        x={PITCH_WIDTH * 0.35}
        y={PITCH_HEIGHT * 0.94}
        width={PITCH_WIDTH * 0.30}
        height={PITCH_HEIGHT * 0.04}
        fill="rgba(0, 0, 0, 0.5)"
      />
      
      {/* Net pattern - vertical lines */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Line
          key={`bottom-net-v-${i}`}
          x1={PITCH_WIDTH * (0.35 + i * 0.05)}
          y1={PITCH_HEIGHT * 0.94}
          x2={PITCH_WIDTH * (0.35 + i * 0.05)}
          y2={PITCH_HEIGHT * 0.98}
          stroke="rgba(255, 255, 255, 0.3)"
          strokeWidth={0.8}
        />
      ))}
      {/* Net pattern - horizontal lines */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Line
          key={`bottom-net-h-${i}`}
          x1={PITCH_WIDTH * 0.35}
          y1={PITCH_HEIGHT * (0.94 + i * 0.005)}
          x2={PITCH_WIDTH * 0.65}
          y2={PITCH_HEIGHT * (0.94 + i * 0.005)}
          stroke="rgba(255, 255, 255, 0.3)"
          strokeWidth={0.8}
        />
      ))}
      
      {/* Left goal post - drawn ON TOP of net */}
      <Rect
        x={PITCH_WIDTH * 0.35 - 3}
        y={PITCH_HEIGHT * 0.94}
        width={6}
        height={PITCH_HEIGHT * 0.04}
        fill="#FFFFFF"
        rx={3}
      />
      <Rect
        x={PITCH_WIDTH * 0.35 - 2}
        y={PITCH_HEIGHT * 0.94}
        width={2}
        height={PITCH_HEIGHT * 0.04}
        fill="rgba(255, 255, 255, 0.6)"
      />
      
      {/* Right goal post - drawn ON TOP of net */}
      <Rect
        x={PITCH_WIDTH * 0.65 - 3}
        y={PITCH_HEIGHT * 0.94}
        width={6}
        height={PITCH_HEIGHT * 0.04}
        fill="#FFFFFF"
        rx={3}
      />
      <Rect
        x={PITCH_WIDTH * 0.65 + 1}
        y={PITCH_HEIGHT * 0.94}
        width={2}
        height={PITCH_HEIGHT * 0.04}
        fill="rgba(255, 255, 255, 0.6)"
      />
      
      {/* Crossbar - at the goal line, drawn ON TOP */}
      <Rect
        x={PITCH_WIDTH * 0.35 - 3}
        y={PITCH_HEIGHT * 0.94 - 3}
        width={PITCH_WIDTH * 0.30 + 6}
        height={6}
        fill="#FFFFFF"
        rx={3}
      />
      
      {/* ==== ATTACK DIRECTION INDICATOR ==== */}
      <Path
        d={`M ${PITCH_WIDTH * 0.08} ${PITCH_HEIGHT * 0.55} 
            L ${PITCH_WIDTH * 0.08} ${PITCH_HEIGHT * 0.25}
            L ${PITCH_WIDTH * 0.04} ${PITCH_HEIGHT * 0.30}
            M ${PITCH_WIDTH * 0.08} ${PITCH_HEIGHT * 0.25}
            L ${PITCH_WIDTH * 0.12} ${PITCH_HEIGHT * 0.30}`}
        stroke="#FFD700"
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.8}
      />
      
      {/* Arrow glow effect */}
      <Path
        d={`M ${PITCH_WIDTH * 0.08} ${PITCH_HEIGHT * 0.55} 
            L ${PITCH_WIDTH * 0.08} ${PITCH_HEIGHT * 0.25}
            L ${PITCH_WIDTH * 0.04} ${PITCH_HEIGHT * 0.30}
            M ${PITCH_WIDTH * 0.08} ${PITCH_HEIGHT * 0.25}
            L ${PITCH_WIDTH * 0.12} ${PITCH_HEIGHT * 0.30}`}
        stroke="#FFD700"
        strokeWidth={8}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.3}
      />
      
      {/* Players */}
      {/* Goalkeeper */}
      <Player
        x={PITCH_WIDTH * scenario.setup.goalkeeperPosition.x / 100}
        y={PITCH_HEIGHT * scenario.setup.goalkeeperPosition.y / 100}
        number={1}
        color="#FF6B35"
        size={12}
      />
      
      {/* User's player */}
      <Player
        x={PITCH_WIDTH * scenario.setup.playerPosition.x / 100}
        y={PITCH_HEIGHT * scenario.setup.playerPosition.y / 100}
        number={userNumber}
        color={userColor}
        size={14}
        isUser={true}
      />
      
      {/* Teammates (samma färg som användaren) */}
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
      
      {/* Opponents (röda) */}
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
      
      {/* Ball */}
      <Circle
        cx={PITCH_WIDTH * scenario.setup.ballPosition.x / 100}
        cy={PITCH_HEIGHT * scenario.setup.ballPosition.y / 100}
        r={8}
        fill="#fff"
        stroke="#000"
        strokeWidth={1}
      />
      
      {/* DEBUG: Markera spelarens exakta position */}
      {gameState === 'drawing' && (
        <>
          <Circle
            cx={PITCH_WIDTH * scenario.setup.playerPosition.x / 100}
            cy={PITCH_HEIGHT * scenario.setup.playerPosition.y / 100}
            r={8}
            fill="none"
            stroke="#00FF00"
            strokeWidth={3}
          />
          {/* Kryss på spelaren */}
          <Line
            x1={PITCH_WIDTH * scenario.setup.playerPosition.x / 100 - 6}
            y1={PITCH_HEIGHT * scenario.setup.playerPosition.y / 100 - 6}
            x2={PITCH_WIDTH * scenario.setup.playerPosition.x / 100 + 6}
            y2={PITCH_HEIGHT * scenario.setup.playerPosition.y / 100 + 6}
            stroke="#00FF00"
            strokeWidth={2}
          />
          <Line
            x1={PITCH_WIDTH * scenario.setup.playerPosition.x / 100 + 6}
            y1={PITCH_HEIGHT * scenario.setup.playerPosition.y / 100 - 6}
            x2={PITCH_WIDTH * scenario.setup.playerPosition.x / 100 - 6}
            y2={PITCH_HEIGHT * scenario.setup.playerPosition.y / 100 + 6}
            stroke="#00FF00"
            strokeWidth={2}
          />
        </>
      )}
      
      {/* Hint: Target area (synlig under drawing) */}
      {gameState === 'drawing' && (
        <>
          <Circle
            cx={PITCH_WIDTH * scenario.setup.targetArea.x / 100}
            cy={PITCH_HEIGHT * scenario.setup.targetArea.y / 100}
            r={scenario.setup.targetArea.radius * PITCH_WIDTH / 100}
            fill="rgba(255, 215, 0, 0.2)"
            stroke="#FFD700"
            strokeWidth={3}
            strokeDasharray="5,5"
            opacity={0.8}
          />
          {/* Kryss på målet */}
          <Circle
            cx={PITCH_WIDTH * scenario.setup.targetArea.x / 100}
            cy={PITCH_HEIGHT * scenario.setup.targetArea.y / 100}
            r={4}
            fill="#FFD700"
          />
        </>
      )}
      
      {/* User drawings */}
      {drawnPaths.map((drawing, index) => (
        <Path
          key={index}
          d={drawing.path}
          stroke={drawing.type === 'circle' ? '#FFD700' : '#007AFF'}
          strokeWidth={drawing.type === 'circle' ? 3 : 4}
          fill={drawing.type === 'circle' ? 'rgba(255, 215, 0, 0.2)' : 'none'}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={drawing.type === 'arrow' ? '8,4' : undefined}
        />
      ))}
      
      {/* Target area (when solution is shown) */}
      {showSolution && (
        <Circle
          cx={PITCH_WIDTH * scenario.setup.targetArea.x / 100}
          cy={PITCH_HEIGHT * scenario.setup.targetArea.y / 100}
          r={scenario.setup.targetArea.radius * PITCH_WIDTH / 100}
          fill="rgba(0, 176, 79, 0.3)"
          stroke="#00B04F"
          strokeWidth={3}
          strokeDasharray="5,5"
        />
      )}
    </>
  );

  const getInstructionText = () => {
    switch (scenario.type) {
      case 'shooting':
        return '🎯 Rita linje från spelare till mål för att skjuta';
      case 'passing':
        return '⚽ Rita linje från spelare till lagkamrat för att passa';
      case 'theory_practice':
        return '🎯 Rita cirkel där du ska positionera dig';
      default:
        return '✏️ Rita ditt svar på planen';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Question Phase */}
      {gameState === 'question' && scenario.type === 'theory_practice' && scenario.question && (
        <QuestionScreen
          question={scenario.question.text}
          context={scenario.question.context}
          options={scenario.question.options}
          onCorrectAnswer={handleQuestionCorrect}
          coaching={scenario.coaching}
        />
      )}

      {/* Drawing Phase */}
      {gameState !== 'question' && (
        <>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Text style={styles.headerIcon}>←</Text>
            </TouchableOpacity>
            
            <View style={styles.headerInfo}>
              <Text style={styles.scenarioTitle}>{scenario.title}</Text>
              <Text style={styles.scenarioXP}>{scenario.xp} XP</Text>
            </View>
            
            <TouchableOpacity onPress={resetScenario} style={styles.resetButton}>
              <Text style={styles.headerIcon}>↻</Text>
            </TouchableOpacity>
          </View>

          {/* Instructions */}
          <View style={styles.instructionContainer}>
            <Text style={styles.instructionText}>{getInstructionText()}</Text>
            {gameState === 'animating' && (
              <Text style={styles.statusText}>🤖 AI analyserar din lösning...</Text>
            )}
          </View>

          {/* Drawing Canvas with 3D Football Pitch */}
          <View style={styles.pitchContainer}>
            <DrawingCanvas
              width={PITCH_WIDTH}
              height={PITCH_HEIGHT}
              onDrawingComplete={handleDrawingComplete}
              disabled={gameState !== 'drawing'}
            >
              {renderFootballPitch()}
            </DrawingCanvas>
          </View>

          {/* Controls */}
          <View style={styles.controlsContainer}>
            <TouchableOpacity 
              style={styles.clearButton} 
              onPress={clearDrawings}
              disabled={drawnPaths.length === 0}
            >
              <Ionicons name="trash-outline" size={20} color="#fff" />
              <Text style={styles.buttonText}>Rensa</Text>
            </TouchableOpacity>
          </View>

          {/* Success Modal */}
          {gameState === 'success' && (
            <View style={styles.successOverlay}>
              <View style={styles.successModal}>
                <Text style={styles.successEmoji}>🎉</Text>
                <Text style={styles.successTitle}>
                  {scenario.type === 'shooting' ? 'MÅÅÅL!' : 
                   scenario.type === 'passing' ? 'PERFEKT PASS!' : 
                   'RÄTT POSITION!'}
                </Text>
                
                {/* 🧠 Smart Engine Feedback (if available) */}
                {smartResult ? (
                  <>
                    <Text style={styles.smartScore}>
                      Score: {smartResult.score}/100
                    </Text>
                    <Text style={styles.successExplanation}>
                      {smartResult.feedback}
                    </Text>
                    <Text style={styles.rewardText}>+{smartResult.xpEarned} XP</Text>
                    {smartResult.coachingQuote && (
                      <Text style={styles.coachingQuote}>
                        "{smartResult.coachingQuote.text}" - {smartResult.coachingQuote.author}
                      </Text>
                    )}
                    {smartResult.progressionImpact.willLevelUp && (
                      <Text style={styles.levelUpText}>🎊 LEVEL UP! 🎊</Text>
                    )}
                  </>
                ) : (
                  <>
                    <Text style={styles.successExplanation}>
                      {scenario.correctSolution.explanation}
                    </Text>
                    <Text style={styles.rewardText}>+{scenario.xp} XP</Text>
                    <Text style={styles.coachingQuote}>{scenario.coaching.quote}</Text>
                  </>
                )}
                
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

          {/* Fail Modal */}
          {gameState === 'fail' && (
            <View style={styles.successOverlay}>
              <View style={styles.failModal}>
                <Text style={styles.failEmoji}>😅</Text>
                <Text style={styles.failTitle}>Inte riktigt!</Text>
                
                {/* 🧠 Smart Engine Feedback (if available) */}
                {smartResult ? (
                  <>
                    <Text style={styles.smartScore}>
                      Score: {smartResult.score}/100
                    </Text>
                    <Text style={styles.failExplanation}>
                      {smartResult.feedback}
                    </Text>
                    {smartResult.showHints && (
                      <View style={styles.hintBox}>
                        <Text style={styles.hintText}>💡 Tips:</Text>
                        <Text style={styles.hintDescription}>
                          Titta på de gröna och gula markeringarna!
                        </Text>
                      </View>
                    )}
                  </>
                ) : (
                  <>
                    <Text style={styles.failExplanation}>
                      {scenario.type === 'shooting' 
                        ? 'Din linje gick inte till rätt ställe. Försök rita mot målet!'
                        : scenario.type === 'passing'
                        ? 'Din linje gick inte till rätt lagkamrat. Försök igen!'
                        : 'Din markering är inte på rätt ställe. Försök igen!'}
                    </Text>
                    <View style={styles.hintBox}>
                      <Text style={styles.hintText}>💡 Tips:</Text>
                      <Text style={styles.hintDescription}>{scenario.coaching.tip}</Text>
                    </View>
                  </>
                )}
                
                <TouchableOpacity style={styles.tryAgainButton} onPress={resetScenario}>
                  <Text style={styles.tryAgainButtonText}>Försök Igen</Text>
                  <Ionicons name="refresh" size={18} color="#fff" />
                </TouchableOpacity>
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
    backgroundColor: PremiumTheme.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: PremiumTheme.surface,
    borderBottomWidth: 1,
    borderBottomColor: PremiumTheme.ui.cardBorder,
  },
  backButton: {
    padding: 8,
  },
  headerInfo: {
    alignItems: 'center',
  },
  headerIcon: {
    fontSize: 24,
    color: PremiumTheme.accent,
    fontWeight: 'bold',
  },
  scenarioTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: PremiumTheme.text.primary,
  },
  scenarioXP: {
    fontSize: 14,
    color: PremiumTheme.accent,
    fontWeight: '600',
  },
  resetButton: {
    padding: 8,
  },
  instructionContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  instructionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '600',
  },
  statusText: {
    color: '#FFD700',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 5,
    fontStyle: 'italic',
  },
  pitchContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  clearButton: {
    backgroundColor: '#FF3B30',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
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
  successModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    maxWidth: '90%',
  },
  successEmoji: {
    fontSize: 50,
    marginBottom: 15,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00B04F',
    marginBottom: 15,
  },
  successExplanation: {
    fontSize: 16,
    color: '#2C3E50',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 15,
  },
  rewardText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
  },
  coachingQuote: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#2C3E50',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 25,
  },
  // 🧠 Smart Engine Styles
  smartScore: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
  },
  levelUpText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginVertical: 10,
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 15,
  },
  nextButton: {
    backgroundColor: '#00B04F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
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
  failModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    maxWidth: '90%',
  },
  failEmoji: {
    fontSize: 50,
    marginBottom: 15,
  },
  failTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF9500',
    marginBottom: 15,
  },
  failExplanation: {
    fontSize: 16,
    color: '#2C3E50',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  hintBox: {
    backgroundColor: '#FFF9E6',
    padding: 15,
    borderRadius: 12,
    marginBottom: 25,
    width: '100%',
  },
  hintText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF9500',
    marginBottom: 8,
  },
  hintDescription: {
    fontSize: 14,
    color: '#2C3E50',
    textAlign: 'center',
    lineHeight: 18,
  },
  tryAgainButton: {
    backgroundColor: '#FF9500',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 20,
  },
  tryAgainButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
});

export default DrawingGameScreen;