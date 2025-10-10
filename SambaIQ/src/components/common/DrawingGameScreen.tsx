import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Animated,
  Easing,
  Vibration
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect, Circle, Line, Path, Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg';
import ConfettiCannon from 'react-native-confetti-cannon';
import DrawingCanvas from './DrawingCanvas';
import QuestionScreen from './QuestionScreen';
import Player from '../football/Player';
import Ball from '../football/Ball';
import TacticalOverlay from '../football/TacticalOverlay';
import PremiumPitch from '../football/PremiumPitch';
import { NEW_INTELLIGENT_SCENARIOS } from '../../data/newIntelligentScenarios';
import PremiumTheme from '../../styles/PremiumTheme';
import { getUserProfile, teamColorMap } from '../../utils/userProfile';
import { getZoneFromCoordinates, getZoneCoordinates, getZoneName } from '../../utils/pitchZones';
// 🧠 Smart Drawing Engine Integration
import { smartDrawingEngine } from '../../utils/smartDrawingEngine';
import { convertPathToDrawingPath, getPlayerContext, updatePlayerProgress } from '../../utils/drawingHelpers';
import { DetailedResult, DrawingToolType, DrawingLayer } from '../../types/smartDrawing';
// 🎯 ValidationAI Integration
import { validationAI } from '../../services/validationAI';
import { questionGenerationService } from '../../services/questionGenerationService';
import { QuestionContext, RawDrawing, ValidationResult } from '../../types/questionContext';
// 🎨 Multi-Step Creative Drawing
import DrawingToolbar from './DrawingToolbar';
import { multiStepScenarios, getMultiStepScenario } from '../../data/multiStepScenarios';
import { validateMultiStepDrawing } from '../../services/multiStepValidationAI';
// 📱 Responsive layout hook
import useResponsivePitch from '../../hooks/useResponsivePitch';

interface DrawingGameScreenProps {
  navigation: any;
  route: {
    params: {
      scenarioId: string;
    };
  };
}

// ============================================================================
// SCENARIO NORMALIZATION - Ensures all scenarios have valid structure
// ============================================================================

interface NormalizedScenario {
  id: string;
  title: string;
  description: string;
  type: string;
  difficulty: number;
  xp: number;
  ageGroup: string;
  setup: {
    playerPosition: { x: number; y: number };
    ballPosition: { x: number; y: number };
    teammates: Array<{
      id: string;
      position: { x: number; y: number };
      role: string;
      hasBall: boolean;
    }>;
    opponents: Array<{
      id: string;
      position: { x: number; y: number };
      role: string;
      hasBall: boolean;
    }>;
    targetArea: { x: number; y: number; radius: number };
  };
  coaching: {
    positive: string;
    constructive: string;
  };
  learning_objective: string;
}

/**
 * Normalizes any scenario (multi-step or legacy) to a consistent structure
 * This is the single source of truth for scenario structure
 */
const normalizeScenario = (rawScenario: any, isMultiStep: boolean = false): NormalizedScenario => {
  console.log('🔄 Normalizing scenario:', { id: rawScenario?.id, isMultiStep });
  
  if (isMultiStep) {
    // Extract data from multi-step scenario
    const userPlayerZone = rawScenario.pitchContext?.playerConfiguration?.userPlayer?.zone || 'B4';
    const userPlayerCoords = getZoneCoordinates(userPlayerZone);
    const playerX = Number(userPlayerCoords.x) || 50;
    const playerY = Number(userPlayerCoords.y) || 50;
    
    const teammatesArray = rawScenario.pitchContext?.playerConfiguration?.teammates || [];
    const teammates = teammatesArray.map((t: any, index: number) => {
      const coords = getZoneCoordinates(t.zone || 'C4');
      return {
        id: `teammate_${index}`,
        position: {
          x: Number(coords.x) || 50,
          y: Number(coords.y) || 50
        },
        role: t.role || 'midfielder',
        hasBall: false
      };
    });
    
    const opponentsArray = rawScenario.pitchContext?.playerConfiguration?.opponents || [];
    const opponents = opponentsArray.map((o: any, index: number) => {
      const coords = getZoneCoordinates(o.zone || 'C4');
      return {
        id: `opponent_${index}`,
        position: {
          x: Number(coords.x) || 50,
          y: Number(coords.y) || 50
        },
        role: o.role || 'defender',
        hasBall: false
      };
    });
    
    return {
      id: rawScenario.id,
      title: rawScenario.title,
      description: rawScenario.description,
      type: 'multi_step',
      difficulty: rawScenario.difficulty || 3,
      xp: rawScenario.xpRewards?.baseXP || 50,
      ageGroup: rawScenario.ageGroup || '7-9',
      setup: {
        playerPosition: { x: playerX, y: playerY },
        ballPosition: { x: playerX, y: playerY },
        teammates,
        opponents,
        targetArea: { x: 50, y: 70, radius: 15 }
      },
      coaching: {
        positive: rawScenario.feedbackSystem?.coachingQuotes?.success?.[0]?.text || 'Bra jobbat!',
        constructive: rawScenario.feedbackSystem?.coachingQuotes?.incorrect?.[0]?.text || 'Försök igen!'
      },
      learning_objective: rawScenario.tacticalSituation?.tacticalPrinciple || 'Taktisk förståelse'
    };
  }
  
  // Normalize legacy scenario
  const setup = rawScenario.setup || {};
  return {
      id: rawScenario.id,
      title: rawScenario.title,
      description: rawScenario.description,
      type: rawScenario.type || 'passing',
      difficulty: rawScenario.difficulty || 3,
      xp: rawScenario.xp || 50,
      ageGroup: rawScenario.ageGroup || '7-9',
      setup: {
        playerPosition: {
          x: Number(setup.playerPosition?.x) || 50,
          y: Number(setup.playerPosition?.y) || 50
        },
        ballPosition: {
          x: Number(setup.ballPosition?.x) || 50,
          y: Number(setup.ballPosition?.y) || 50
        },
        teammates: (setup.teammates || []).map((t: any, index: number) => ({
          id: t.id || `teammate_${index}`,
          position: {
            x: Number(t.position?.x) || 50,
            y: Number(t.position?.y) || 50
          },
          role: t.role || 'midfielder',
          hasBall: t.hasBall || false
        })),
        opponents: (setup.opponents || []).map((o: any, index: number) => ({
          id: o.id || `opponent_${index}`,
          position: {
            x: Number(o.position?.x) || 50,
            y: Number(o.position?.y) || 50
          },
          role: o.role || 'defender',
          hasBall: o.hasBall || false
        })),
        targetArea: {
          x: Number(setup.targetArea?.x) || 50,
          y: Number(setup.targetArea?.y) || 70,
          radius: Number(setup.targetArea?.radius) || 15
        }
      },
      coaching: {
        positive: rawScenario.coaching?.positive || 'Bra jobbat!',
        constructive: rawScenario.coaching?.constructive || 'Försök igen!'
      },
      learning_objective: rawScenario.learning_objective || 'Taktisk förståelse'
    };
};

const DrawingGameScreen: React.FC<DrawingGameScreenProps> = ({ navigation, route }) => {
  const { scenarioId } = route.params;
  
  // Load and normalize scenario - single source of truth
  const multiScenarioRaw = getMultiStepScenario(scenarioId);
  const isMultiStepScenario = !!multiScenarioRaw;
  
  const rawScenario = isMultiStepScenario 
    ? multiScenarioRaw
    : (NEW_INTELLIGENT_SCENARIOS[scenarioId as keyof typeof NEW_INTELLIGENT_SCENARIOS] || NEW_INTELLIGENT_SCENARIOS['scenario_first_goal']);
  
  // Safety check: ensure rawScenario exists
  if (!rawScenario) {
    console.error('❌ No scenario found for ID:', scenarioId);
    // Return early with error screen
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <Text style={{ color: '#FFD700', fontSize: 20 }}>Scenario hittades inte</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20, padding: 15, backgroundColor: '#FFD700' }}>
          <Text style={{ color: '#000', fontWeight: 'bold' }}>Gå tillbaka</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  // Normalize to consistent structure
  const scenario: NormalizedScenario = normalizeScenario(rawScenario, isMultiStepScenario);

  // 📱 Responsive pitch dimensions (updates on screen size change)
  const pitch = useResponsivePitch();
  const PITCH_WIDTH = pitch.width;
  const PITCH_HEIGHT = pitch.height;

  const [gameState, setGameState] = useState<'question' | 'drawing' | 'animating' | 'success' | 'fail'>(
    isMultiStepScenario ? 'drawing' : (scenario.type === 'theory_practice' ? 'question' : 'drawing')
  );
  const [drawnPaths, setDrawnPaths] = useState<Array<{path: string, type: 'line' | 'circle' | 'arrow'}>>([]);
  const [showSolution, setShowSolution] = useState(false);
  
  // User profile state
  const [userNumber, setUserNumber] = useState<number>(10);
  const [userColor, setUserColor] = useState<string>('#00B04F');
  
  // 🧠 Smart Drawing Engine state
  const [smartResult, setSmartResult] = useState<DetailedResult | null>(null);
  const [useSmartEngine, setUseSmartEngine] = useState<boolean>(false); // Disabled until Smart Engine path parsing is fixed
  
  // 🎯 ValidationAI state
  const [questionContext, setQuestionContext] = useState<QuestionContext | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [useValidationAI, setUseValidationAI] = useState<boolean>(true); // ✅ ENABLED by default!
  
  // 🎨 Multi-Step Creative Drawing state
  const [multiStepMode, setMultiStepMode] = useState<boolean>(false);
  const [activeTool, setActiveTool] = useState<DrawingToolType>('running');
  const [layers, setLayers] = useState<DrawingLayer[]>([]);
  const [multiStepScenario, setMultiStepScenario] = useState<any>(null);
  
  // ⚽ Ball animation state - guaranteed valid from normalizeScenario
  const [isAnimatingBall, setIsAnimatingBall] = useState(false);
  const ballAnimPosition = useRef(new Animated.ValueXY({
    x: scenario.setup.ballPosition.x,
    y: scenario.setup.ballPosition.y
  })).current;
  const ballRotation = useRef(new Animated.Value(0)).current;
  
  // 👤 Player fade-in animation (for positioning scenarios)
  const [playerRenderOpacity, setPlayerRenderOpacity] = useState<number>(
    scenario.type === 'theory_practice' ? 0 : 1  // Start hidden for positioning
  );
  const [playerFinalPosition, setPlayerFinalPosition] = useState({
    x: scenario.setup.playerPosition.x,
    y: scenario.setup.playerPosition.y
  });
  
  // 🎉 Confetti animation ref
  const confettiRef = useRef<any>(null);
  
  // 🔍 DEBUG MODE - Validera scenario positioner
  const [showDebug, setShowDebug] = useState(false);
  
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
  
  // 🎨 Initialize multi-step mode if needed
  useEffect(() => {
    if (isMultiStepScenario && multiScenarioRaw) {
      setMultiStepMode(true);
      setMultiStepScenario(multiScenarioRaw);
      setActiveTool(multiScenarioRaw.expectedSequence[0] || 'running');
      console.log(`🎨 Multi-Step Mode aktiverat: ${multiScenarioRaw.title}`);
      console.log(`🎨 Expected sequence:`, multiScenarioRaw.expectedSequence);
    }
  }, [isMultiStepScenario, multiScenarioRaw]);
  
  // 🎯 Generate question context when scenario loads
  useEffect(() => {
    try {
      const context = questionGenerationService.generateQuestionContext(scenario);
      setQuestionContext(context);
      console.log('✅ Question context generated:', context.question_text);
    } catch (error) {
      console.error('❌ Failed to generate question context:', error);
      setUseValidationAI(false); // Fallback to old validation
    }
  }, [scenario.id]);
  
  // ⚽ Determine who has the ball
  const getBallHolder = (): { type: 'player' | 'teammate' | 'opponent'; id: string } | null => {
    const ballPos = scenario.setup.ballPosition;
    const threshold = 2; // Position match threshold
    
    // Check if user player has ball
    const playerPos = scenario.setup.playerPosition;
    if (
      Math.abs(ballPos.x - playerPos.x) < threshold &&
      Math.abs(ballPos.y - playerPos.y) < threshold
    ) {
      return { type: 'player', id: 'user' };
    }
    
    // Check teammates
    for (const teammate of scenario.setup.teammates || []) {
      if (teammate.hasBall || 
          (Math.abs(ballPos.x - teammate.position.x) < threshold &&
           Math.abs(ballPos.y - teammate.position.y) < threshold)) {
        return { type: 'teammate', id: teammate.id };
      }
    }
    
    // Check opponents
    for (const opponent of scenario.setup.opponents || []) {
      if (opponent.hasBall || 
          (Math.abs(ballPos.x - opponent.position.x) < threshold &&
           Math.abs(ballPos.y - opponent.position.y) < threshold)) {
        return { type: 'opponent', id: opponent.id };
      }
    }
    
    // Ball is loose (no holder)
    return null;
  };
  
  const ballHolder = getBallHolder();

  const handleQuestionCorrect = () => {
    setGameState('drawing');
  };

  const handleDrawingComplete = (path: string, type: 'line' | 'circle' | 'arrow', drawSpeed?: number) => {
    // Add the new drawing to our collection
    setDrawnPaths(prev => [...prev, { path, type }]);
    
    // Store draw speed for ball animation
    if (drawSpeed) {
      console.log(`⚡ Received draw speed: ${Math.round(drawSpeed)} px/s`);
    }
    
    // Analyze the drawing based on scenario type
    analyzeDrawing(path, type, drawSpeed);
  };
  
  // 🎨 MULTI-STEP: Handle layer completion
  const handleLayerComplete = (layer: DrawingLayer) => {
    console.log(`🎨 Layer ${layers.length + 1} complete: ${layer.tool}`);
    setLayers(prev => [...prev, layer]);
    
    // Haptic feedback
    Vibration.vibrate(30);
    
    // Auto-select next tool if available
    if (multiStepScenario && layers.length < multiStepScenario.expectedSequence.length - 1) {
      const nextTool = multiStepScenario.expectedSequence[layers.length + 1];
      setActiveTool(nextTool);
      console.log(`🎨 Auto-selected next tool: ${nextTool}`);
    }
  };
  
  // 🎨 MULTI-STEP: Submit and validate
  const handleMultiStepSubmit = () => {
    if (!multiStepScenario) return;
    
    console.log(`🎨 Validating ${layers.length} layers...`);
    
    const result = validateMultiStepDrawing(
      layers,
      multiStepScenario.expectedSequence,
      multiStepScenario.id,
      multiStepScenario.ageGroup
    );
    
    console.log('🎨 Multi-Step Result:', result);
    
    // Show feedback
    Alert.alert(
      result.isCorrect ? '🌟 Fantastiskt!' : '🤔 Försök igen!',
      result.overallFeedback,
      [
        {
          text: 'OK',
          onPress: () => {
            if (result.isCorrect) {
              setGameState('success');
              // 🎉 Confetti for high scores
              if (result.creativity.totalScore >= 90 && confettiRef.current) {
                confettiRef.current?.start();
              }
            } else {
              setGameState('fail');
            }
          }
        }
      ]
    );
  };
  
  // ⚽ ANIMATE BALL (runs parallel to validation)
  const animateBall = (pathPoints: { x: number; y: number }[], drawSpeed?: number): Promise<void> => {
    return new Promise((resolve) => {
      if (pathPoints.length < 2) {
        resolve();
        return;
      }
      
      setIsAnimatingBall(true);
      
      // Sample points along path (every 5th point for smoother animation)
      const sampledPoints = pathPoints.filter((_, i) => i % 5 === 0 || i === pathPoints.length - 1);
      
      // Convert to percent coordinates
      const pathPercent = sampledPoints.map(p => ({
        x: (p.x / PITCH_WIDTH) * 100,
        y: (p.y / PITCH_HEIGHT) * 100
      }));
      
      // Set initial position
      if (pathPercent.length > 0) {
        ballAnimPosition.setValue({
          x: pathPercent[0].x,
          y: pathPercent[0].y
        });
        ballRotation.setValue(0);
      }
      
      // Calculate total path length for timing
      let totalDistance = 0;
      for (let i = 1; i < pathPercent.length; i++) {
        const dx = pathPercent[i].x - pathPercent[i - 1].x;
        const dy = pathPercent[i].y - pathPercent[i - 1].y;
        totalDistance += Math.sqrt(dx * dx + dy * dy);
      }
      
      // ⚡ Adjust animation speed based on draw speed
      // drawSpeed: 100-300 px/s = slow, 300-800 = normal, 800+ = fast
      let baseAnimationTime = 1000; // Default: 1 second
      if (drawSpeed) {
        // Faster draw = faster animation (but not too fast)
        // Map 100-1000 px/s to 1.2s-0.5s animation time
        const speedFactor = Math.max(0.5, Math.min(1.5, 1000 / drawSpeed));
        baseAnimationTime = 1000 * speedFactor;
        console.log(`⚡ Animation time: ${baseAnimationTime.toFixed(0)}ms (speed factor: ${speedFactor.toFixed(2)})`);
      }
      
      // Create animation sequence for each segment
      const animations: Animated.CompositeAnimation[] = [];
      let currentRotation = 0;
      
      for (let i = 1; i < pathPercent.length; i++) {
        const start = pathPercent[i - 1];
        const end = pathPercent[i];
        
        // Calculate segment distance
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const segmentDistance = Math.sqrt(dx * dx + dy * dy);
        
        // Duration proportional to segment length (using baseAnimationTime)
        const segmentDuration = (segmentDistance / totalDistance) * baseAnimationTime;
        
        // Position and rotation animations for this segment
        const segmentAnim = Animated.parallel([
          Animated.timing(ballAnimPosition.x, {
            toValue: end.x,
            duration: segmentDuration,
            useNativeDriver: false,
            easing: Easing.linear
          }),
          Animated.timing(ballAnimPosition.y, {
            toValue: end.y,
            duration: segmentDuration,
            useNativeDriver: false,
            easing: Easing.linear
          }),
          Animated.timing(ballRotation, {
            toValue: currentRotation + (segmentDistance * 8),
            duration: segmentDuration,
            useNativeDriver: false,
            easing: Easing.linear
          })
        ]);
        
        currentRotation += segmentDistance * 8;
        animations.push(segmentAnim);
      }
      
      // Run all animations in sequence (following the path!)
      Animated.sequence(animations).start(() => {
        setIsAnimatingBall(false);
        resolve();
      });
    });
  };
  
  // 🎯 VALIDATION AI VALIDATION (NEW!)
  const runValidationAI = async (path: string, type: 'line' | 'circle' | 'arrow') => {
    if (!questionContext) {
      console.error('❌ No question context available');
      return false;
    }
    
    // Extract path points
    const pathPoints = extractPathPoints(path);
    if (pathPoints.length === 0) {
      setGameState('fail');
      setShowSolution(true);
      return false;
    }
    
    // Get start and end points
    const startPoint = pathPoints[0];
    const endPoint = pathPoints[pathPoints.length - 1];
    
    // Convert to percent coordinates
    const startPercent = {
      x: (startPoint.x / PITCH_WIDTH) * 100,
      y: (startPoint.y / PITCH_HEIGHT) * 100
    };
    
    const endPercent = {
      x: (endPoint.x / PITCH_WIDTH) * 100,
      y: (endPoint.y / PITCH_HEIGHT) * 100
    };
    
    // Convert all path points
    const pathPercent = pathPoints.map(p => ({
      x: (p.x / PITCH_WIDTH) * 100,
      y: (p.y / PITCH_HEIGHT) * 100
    }));
    
    // Create RawDrawing object
    const drawing: RawDrawing = {
      type: type,
      from: startPercent,
      to: endPercent,
      path: pathPercent
    };
    
    // ⚽ Start ball animation + validation in parallel (ONLY for shooting/passing!)
    console.log('🎯 Running ValidationAI...');
    
    // Start ball animation ALONG PATH (ONLY for shooting/passing, NOT for positioning!)
    const ballAnimPromise = (scenario.type === 'shooting' || scenario.type === 'passing') 
      ? animateBall(pathPoints) 
      : Promise.resolve();  // No animation for positioning scenarios
    
    // Get player context for progression
    const playerContext = await getPlayerContext();
    
    // Await the validation result!
    const validationPromise = validationAI.validate(
      drawing, 
      questionContext, 
      scenario.id,
      playerContext
    );
    
    // Wait for BOTH animation and validation to complete
    const [result] = await Promise.all([validationPromise, ballAnimPromise]);
    
    setValidationResult(result);
    
    console.log('📊 ValidationAI Result:', result);
    console.log('  Valid:', result.valid);
    console.log('  Score:', result.score);
    console.log('  Feedback:', result.feedback);
    
    // 👤 For positioning scenarios: Animate player to drawn position
    if (scenario.type === 'theory_practice' && result.valid && pathPoints.length > 0) {
      const centerX = pathPoints.reduce((sum, p) => sum + p.x, 0) / pathPoints.length;
      const centerY = pathPoints.reduce((sum, p) => sum + p.y, 0) / pathPoints.length;
      const centerPercent = {
        x: (centerX / PITCH_WIDTH) * 100,
        y: (centerY / PITCH_HEIGHT) * 100
      };
      
      console.log('👤 Fade-in player animation:', {
        centerPixel: { x: centerX, y: centerY },
        centerPercent,
        pathPointsLength: pathPoints.length
      });
      
      setPlayerFinalPosition(centerPercent);
      
      // Fade in player at drawn position (smooth transition)
      // Use requestAnimationFrame for smoother animation
      setTimeout(() => {
        let progress = 0;
        const duration = 600; // ms
        const startTime = Date.now();
        
        const fade = () => {
          const elapsed = Date.now() - startTime;
          progress = Math.min(elapsed / duration, 1);
          
          setPlayerRenderOpacity(progress);
          console.log(`👤 Fade progress: ${(progress * 100).toFixed(0)}%`);
          
          if (progress < 1) {
            requestAnimationFrame(fade);
          }
        };
        
        requestAnimationFrame(fade);
      }, 200); // Small delay to ensure position is updated first
    }
    
    // Show result after both complete (no additional delay needed)
    setGameState(result.valid ? 'success' : 'fail');
    if (!result.valid || result.show_optimal_path) {
      setShowSolution(true);
    }
    
    // 🎉 CONFETTI for perfect/near-perfect scores!
    if (result.valid && result.score >= 90 && confettiRef.current) {
      setTimeout(() => {
        confettiRef.current?.start();
      }, 300); // Small delay for better effect
    }
    
    return result.valid;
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

  // ✅ DRAWING VALIDATION: Analyze if drawn path matches target
  const analyzeDrawing = async (path: string, type: 'line' | 'circle' | 'arrow', drawSpeed?: number) => {
    setGameState('animating');
    
    // Extract key points from the SVG path
    const pathPoints = extractPathPoints(path);
    
    if (pathPoints.length === 0) {
      setGameState('fail');
      setShowSolution(true);
      return;
    }
    
    // 🎯 Try ValidationAI FIRST (if enabled and available)
    if (useValidationAI && questionContext) {
      try {
        await runValidationAI(path, type);
        return; // ValidationAI handled everything
      } catch (error) {
        console.error('ValidationAI error, falling back to old validation:', error);
        // Fall through to old validation below
      }
    }
    
    // 🧠 Try Smart Engine (if enabled and available)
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
      // 🎯 COMPREHENSIVE VALIDATION (restored now that path parsing works)
      const playerY = scenario.setup.playerPosition.y;
      const targetY = scenario.setup.targetArea.y;
      const playerX = scenario.setup.playerPosition.x;
      const targetX = scenario.setup.targetArea.x;
      
      
      // Determine expected direction based on actual positions
      const isTargetAbove = targetY < playerY - 5;
      const isTargetBelow = targetY > playerY + 5;
      const isLateral = !isTargetAbove && !isTargetBelow;
      
      // Check if drawing direction matches expected direction
      const drawingDeltaY = endPercent.y - startPercent.y;
      const drewUpward = drawingDeltaY < -2; // Small threshold for noise
      const drewDownward = drawingDeltaY > 2;
      
      let directionCorrect = false;
      if (isTargetAbove) {
        directionCorrect = drewUpward;
      } else if (isTargetBelow) {
        directionCorrect = drewDownward;
      } else {
        directionCorrect = true; // Lateral - direction doesn't matter
      }
      
      // Distance validation
      const startDistFromPlayer = Math.sqrt(
        Math.pow(startPercent.x - playerX, 2) +
        Math.pow(startPercent.y - playerY, 2)
      );
      
      const endDistFromTarget = Math.sqrt(
        Math.pow(endPercent.x - targetX, 2) +
        Math.pow(endPercent.y - targetY, 2)
      );
      
      const targetRadius = scenario.setup.targetArea.radius || 10;
      const startIsNearPlayer = startDistFromPlayer <= 35;
      const endIsAtTarget = endDistFromTarget <= (targetRadius + 20);
      
      // Zone validation as fallback
      const startZoneOK = startZone === playerZone;
      const endZoneOK = endZone === targetZone;
      
      // Final validation: Multiple ways to succeed
      const goodStart = startIsNearPlayer || startZoneOK;
      const goodEnd = endIsAtTarget || endZoneOK;
      
      // Pass if: correct direction AND (good start OR good end)
      isCorrect = directionCorrect && (goodStart || goodEnd);
      
      // OR pass if both endpoints are good (even if direction slightly off)
      if (!isCorrect && goodStart && goodEnd) {
        isCorrect = true;
      }
      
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
    
    // Match both formats: "M123,456" and "M 123 456"
    const matches = pathString.matchAll(/[ML]\s*(-?\d+\.?\d*)[,\s]\s*(-?\d+\.?\d*)/g);
    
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
    setValidationResult(null); // 🎯 Clear ValidationAI result
    setIsAnimatingBall(false); // ⚽ Stop ball animation
    
    // Reset ball position and rotation
    ballAnimPosition.setValue({
      x: scenario.setup.ballPosition.x,
      y: scenario.setup.ballPosition.y
    });
    ballRotation.setValue(0);
    
    // 👤 Reset player opacity and position (for positioning scenarios)
    setPlayerRenderOpacity(scenario.type === 'theory_practice' ? 0 : 1);
    setPlayerFinalPosition(scenario.setup.playerPosition);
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
    <PremiumPitch width={PITCH_WIDTH} height={PITCH_HEIGHT}>
      {/* ============================================ */}
      {/* PREMIUM BLACK & GOLD PITCH (from PremiumPitch.tsx) */}
      {/* ============================================ */}
      
      {/* ============================================ */}
      {/* ATTACK DIRECTION INDICATOR                   */}
      {/* ============================================ */}
      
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
      
      {/* Arrow glow */}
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
      
      {/* 🧠 TACTICAL OVERLAY - Visar spelläge, zoner, pressure */}
      <TacticalOverlay
        width={PITCH_WIDTH}
        height={PITCH_HEIGHT}
        gameContext={questionContext?.gameContext}
        showZones={false}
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
      
      {/* User's player - with fade-in animation for positioning scenarios */}
      <Player
        x={PITCH_WIDTH * playerFinalPosition.x / 100}
        y={PITCH_HEIGHT * playerFinalPosition.y / 100}
        number={userNumber}
        color={userColor}
        size={14}
        isUser={true}
        hasBall={ballHolder?.type === 'player' && !isAnimatingBall}
        opacity={playerRenderOpacity}
      />
      
      {/* 🎯 POSITIONERING: Minimal visual guide - Ingen spoiler! */}
      {scenario.type === 'theory_practice' && gameState === 'drawing' && (
        <>
          {/* 1. "DU ÄR HÄR" label på användarens spelare - Löser "Vart är jag?"-problemet */}
          <Rect
            x={PITCH_WIDTH * scenario.setup.playerPosition.x / 100 - 35}
            y={PITCH_HEIGHT * scenario.setup.playerPosition.y / 100 - 40}
            width={70}
            height={22}
            fill={PremiumTheme.colors.primary}
            rx={11}
            ry={11}
            opacity={0.95}
          />
          <SvgText
            x={PITCH_WIDTH * scenario.setup.playerPosition.x / 100}
            y={PITCH_HEIGHT * scenario.setup.playerPosition.y / 100 - 24}
            fontSize={12}
            fontWeight="bold"
            fill="#FFF"
            textAnchor="middle"
          >
            DU ÄR HÄR
          </SvgText>
          
          {/* 2. Instruktionstext - Generisk, ingen spoiler */}
          <Rect
            x={PITCH_WIDTH * 0.1}
            y={PITCH_HEIGHT * 0.92}
            width={PITCH_WIDTH * 0.8}
            height={30}
            fill="rgba(0,0,0,0.75)"
            rx={15}
            ry={15}
          />
          <SvgText
            x={PITCH_WIDTH * 0.5}
            y={PITCH_HEIGHT * 0.935 + 10}
            fontSize={13}
            fontWeight="600"
            fill={PremiumTheme.colors.yellow}
            textAnchor="middle"
          >
            ⭕ Rita en cirkel där du ska positionera dig
          </SvgText>
        </>
      )}
      
      {/* Teammates (samma färg som användaren) */}
      {scenario.setup.teammates?.map((teammate, index) => (
        <Player
          key={teammate.id}
          x={PITCH_WIDTH * teammate.position.x / 100}
          y={PITCH_HEIGHT * teammate.position.y / 100}
          number={index + 7}
          color={userColor}
          size={12}
          hasBall={ballHolder?.type === 'teammate' && ballHolder.id === teammate.id && !isAnimatingBall}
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
          hasBall={ballHolder?.type === 'opponent' && ballHolder.id === opponent.id && !isAnimatingBall}
        />
      ))}
      
      {/* ⚽ Ball (loose - only if no one has it AND not animating) */}
      {!ballHolder && !isAnimatingBall && (
      <Circle
        cx={PITCH_WIDTH * scenario.setup.ballPosition.x / 100}
        cy={PITCH_HEIGHT * scenario.setup.ballPosition.y / 100}
        r={8}
        fill="#fff"
        stroke="#000"
        strokeWidth={1}
      />
      )}
      
      
      {/* Target area REMOVED - too easy! */}
      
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
      
      {/* Target area REMOVED from solution too - player must learn by feedback */}
    </PremiumPitch>
  );

  const getInstructionText = () => {
    // 🎨 Multi-step mode instructions
    if (multiStepMode && multiStepScenario) {
      const currentStep = layers.length + 1;
      const totalSteps = multiStepScenario.expectedSequence.length;
      return `🎨 Steg ${currentStep}/${totalSteps}: ${multiStepScenario.description}`;
    }
    
    // Legacy mode instructions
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
      {/* 🎉 CONFETTI CANNON - Fires on perfect score! */}
      <ConfettiCannon
        ref={confettiRef}
        count={200}
        origin={{x: -10, y: 0}}
        autoStart={false}
        fadeOut={true}
        explosionSpeed={350}
        fallSpeed={2500}
      />
      
      {/* Question Phase */}
      {gameState === 'question' && scenario.type === 'theory_practice' && scenario.question && (
        <QuestionScreen
          question={scenario.question.text}
          context={scenario.question.context}
          options={scenario.question.options.map((opt, index) => ({
            id: opt.id || `option_${index}`,  // Use existing ID or generate one
            text: opt.text,
            isCorrect: opt.correct ?? opt.isCorrect,  // Support both 'correct' and 'isCorrect'
            explanation: opt.explanation
          }))}
          onCorrectAnswer={handleQuestionCorrect}
          coaching={scenario.coaching}
          learningObjective={scenario.learning_objective}  // 🎓 Pass learning objective!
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
          <View style={[styles.pitchContainer, { width: PITCH_WIDTH, height: PITCH_HEIGHT }]}>
            {/* 1. SVG PITCH (bottom layer) */}
            {renderFootballPitch()}
            
            {/* 2. DRAWING CANVAS (overlay on top) */}
            <DrawingCanvas
              width={PITCH_WIDTH}
              height={PITCH_HEIGHT}
              onDrawingComplete={handleDrawingComplete}
              disabled={gameState !== 'drawing'}
              multiStepMode={multiStepMode}
              activeTool={activeTool}
              layers={layers}
              onLayerComplete={handleLayerComplete}
            />
            
            {/* 3. ⚽ ANIMATED BALL (top layer during animation) */}
            {isAnimatingBall && (
              <Animated.View
                style={[
                  styles.animatedBall,
                  {
                    left: ballAnimPosition.x.interpolate({
                      inputRange: [0, 100],
                      outputRange: [0, PITCH_WIDTH]
                    }),
                    top: ballAnimPosition.y.interpolate({
                      inputRange: [0, 100],
                      outputRange: [0, PITCH_HEIGHT]
                    }),
                    transform: [
                      {
                        rotate: ballRotation.interpolate({
                          inputRange: [0, 360],
                          outputRange: ['0deg', '-360deg']  // ⚽ Negativ = logisk rotation
                        })
                      }
                    ]
                  }
                ]}
              >
                <Svg width={24} height={24}>
                  <Ball x={12} y={12} size={10} />
                </Svg>
              </Animated.View>
            )}
          </View>

          {/* 🎨 Multi-Step Drawing Toolbar */}
          {multiStepMode && gameState === 'drawing' && (
            <DrawingToolbar
              activeTool={activeTool}
              onSelectTool={setActiveTool}
              disabled={false}
            />
          )}

          {/* Controls */}
          <View style={styles.controlsContainer}>
            {multiStepMode ? (
              <>
                <TouchableOpacity 
                  style={[styles.clearButton, { backgroundColor: '#FF9500' }]}
                  onPress={() => {
                    setLayers([]);
                    setActiveTool(multiStepScenario?.expectedSequence[0] || 'running');
                  }}
                >
                  <Ionicons name="refresh" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.buttonText}>Börja om</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.clearButton, { backgroundColor: '#34C759', marginLeft: 10 }]}
                  onPress={handleMultiStepSubmit}
                  disabled={layers.length === 0}
                >
                  <Ionicons name="checkmark" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.buttonText}>
                    Klar! ({layers.length} steg)
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity 
                style={styles.clearButton} 
                onPress={clearDrawings}
                disabled={drawnPaths.length === 0}
              >
                <Ionicons name="trash-outline" size={20} color="#fff" />
                <Text style={styles.buttonText}>Rensa</Text>
              </TouchableOpacity>
            )}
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
                
                {/* 🎯 ValidationAI Feedback (PRIORITY!) */}
                {validationResult && validationResult.valid ? (
                  <>
                    <Text style={styles.smartScore}>
                      Score: {validationResult.score}/100
                    </Text>
                    <Text style={styles.successExplanation}>
                      {validationResult.feedback}
                    </Text>
                    {validationResult.xp_earned && (
                      <Text style={styles.rewardText}>+{validationResult.xp_earned} XP</Text>
                    )}
                    {validationResult.learning_achieved && (
                      <Text style={styles.learningAchieved}>
                        📚 {validationResult.learning_achieved}
                      </Text>
                    )}
                    {validationResult.source_reference && (
                      <Text style={styles.coachingQuote}>
                        {validationResult.source_reference}
                      </Text>
                    )}
                  </>
                ) : smartResult ? (
                  /* 🧠 Smart Engine Feedback (fallback) */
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
                  /* Original fallback */
                  <>
                    <Text style={styles.successExplanation}>
                      {scenario.correctSolution?.explanation || 'Bra jobbat!'}
                    </Text>
                    <Text style={styles.rewardText}>+{scenario.xp} XP</Text>
                    <Text style={styles.coachingQuote}>{scenario.coaching.quote || scenario.coaching.coachingQuote}</Text>
                  </>
                )}
                
                {/* 🎓 Learning Objective - Visar VARFÖR efter success */}
                {scenario.learning_objective && (
                  <View style={styles.learningBox}>
                    <Text style={styles.learningTitle}>📚 Vad lärde du dig?</Text>
                    <Text style={styles.learningText}>{scenario.learning_objective}</Text>
                  </View>
                )}
                
                {/* Stacked buttons (easier to tap!) */}
                <View style={styles.actionButtonsStacked}>
                  <TouchableOpacity style={styles.nextButtonFull} onPress={nextScenario}>
                    <Text style={styles.nextButtonText}>Nästa Scenario</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.repeatButtonFull} onPress={resetScenario}>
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
                
                {/* 🎯 ValidationAI Feedback (PRIORITY!) */}
                {validationResult && !validationResult.valid ? (
                  <>
                    <Text style={styles.smartScore}>
                      Score: {validationResult.score}/100
                    </Text>
                    <Text style={styles.failExplanation}>
                      {validationResult.feedback}
                    </Text>
                    {validationResult.hint && (
                      <View style={styles.hintBox}>
                        <Text style={styles.hintText}>💡 Hint:</Text>
                        <Text style={styles.hintDescription}>
                          {validationResult.hint}
                        </Text>
                      </View>
                    )}
                    {validationResult.suggestion && (
                      <View style={styles.hintBox}>
                        <Text style={styles.hintText}>🎯 Suggestion:</Text>
                        <Text style={styles.hintDescription}>
                          {validationResult.suggestion}
                        </Text>
                      </View>
                    )}
                  </>
                ) : smartResult ? (
                  /* 🧠 Smart Engine Feedback (fallback) */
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
    // NOTE: Width/height set dynamically via useResponsivePitch hook
    // This ensures layout works on all screen sizes and orientations
    position: 'relative',
    alignSelf: 'center',
    marginVertical: 20,
  },
  animatedBall: {
    position: 'absolute',
    width: 24,
    height: 24,
    marginLeft: -12,  // Center the ball
    marginTop: -12,
    zIndex: 1000,  // Above everything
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
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  successModal: {
    backgroundColor: PremiumTheme.surface,
    borderRadius: 20,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    maxWidth: '90%',
    borderWidth: 2,
    borderColor: PremiumTheme.accent,
  },
  successEmoji: {
    fontSize: 50,
    marginBottom: 15,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: PremiumTheme.accent,
    marginBottom: 15,
  },
  successExplanation: {
    fontSize: 16,
    color: PremiumTheme.text.primary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 15,
  },
  rewardText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 10,
  },
  coachingQuote: {
    fontSize: 14,
    fontStyle: 'italic',
    color: PremiumTheme.text.secondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 25,
  },
  learningAchieved: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00B04F',
    textAlign: 'center',
    marginVertical: 8,
    paddingHorizontal: 20,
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
  // 🎓 Learning Objective Styles
  learningBox: {
    backgroundColor: 'rgba(52, 152, 219, 0.15)',
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    marginVertical: 15,
    width: '100%',
  },
  learningTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#3498db',
    marginBottom: 8,
  },
  learningText: {
    fontSize: 14,
    color: PremiumTheme.text.primary,
    lineHeight: 20,
  },
  // OLD: Side-by-side buttons (kept for backward compatibility)
  actionButtons: {
    flexDirection: 'row',
    gap: 15,
  },
  // NEW: Stacked buttons (easier to tap!)
  actionButtonsStacked: {
    width: '100%',
    gap: 12,
  },
  nextButton: {
    backgroundColor: PremiumTheme.accent,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 20,
    shadowColor: PremiumTheme.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  nextButtonFull: {
    backgroundColor: PremiumTheme.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 20,
    width: '100%',
    shadowColor: PremiumTheme.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  repeatButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: PremiumTheme.accent,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 20,
  },
  repeatButtonFull: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: PremiumTheme.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 20,
    width: '100%',
  },
  repeatButtonText: {
    color: PremiumTheme.accent,
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  // Fail Modal Styles
  failModal: {
    backgroundColor: PremiumTheme.surface,
    borderRadius: 20,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    maxWidth: '90%',
    borderWidth: 2,
    borderColor: '#FF9500',
  },
  failEmoji: {
    fontSize: 50,
    marginBottom: 15,
  },
  failTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF9500',
    marginBottom: 15,
  },
  failExplanation: {
    fontSize: 16,
    color: PremiumTheme.text.primary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  hintBox: {
    backgroundColor: 'rgba(255, 149, 0, 0.1)',
    padding: 15,
    borderRadius: 12,
    marginBottom: 25,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.3)',
  },
  hintText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF9500',
    marginBottom: 8,
  },
  hintDescription: {
    fontSize: 14,
    color: PremiumTheme.text.primary,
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
    shadowColor: '#FF9500',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  tryAgainButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
});

export default DrawingGameScreen;