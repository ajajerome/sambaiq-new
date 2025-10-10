import React, { useRef, useState } from 'react';
import { View, StyleSheet, PanResponder, Dimensions, Text, Vibration } from 'react-native';
import Svg, { Path, Circle, Line, Defs, LinearGradient, Stop } from 'react-native-svg';
import { PremiumTheme } from '../../styles/PremiumTheme';
import { DrawingToolType, DrawingLayer } from '../../types/smartDrawing';
import { getZoneFromCoordinates } from '../../utils/pitchZones';

const { width, height } = Dimensions.get('window');

interface Point {
  x: number;
  y: number;
}

interface DrawingCanvasProps {
  width: number;
  height: number;
  onDrawingComplete: (path: string, type: 'line' | 'circle' | 'arrow', drawSpeed?: number) => void;
  disabled?: boolean;
  // Multi-layer props
  activeTool?: DrawingToolType;
  layers?: DrawingLayer[];
  onLayerComplete?: (layer: DrawingLayer) => void;
  multiStepMode?: boolean;
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  width,
  height,
  onDrawingComplete,
  disabled = false,
  activeTool = 'running',
  layers = [],
  onLayerComplete,
  multiStepMode = false
}) => {
  const [currentPath, setCurrentPath] = useState<string>('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const pathRef = useRef<string>('');
  const drawStartTime = useRef<number>(0);  // ⚡ Track draw speed
  const currentPoints = useRef<Point[]>([]);  // Track points for layer

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => !disabled,
    onMoveShouldSetPanResponder: () => !disabled,

    onPanResponderGrant: (event) => {
      if (disabled) return;
      
      const { locationX, locationY } = event.nativeEvent;
      const point = { x: locationX, y: locationY };
      
      setStartPoint(point);
      setIsDrawing(true);
      
      // ⚡ Start timing
      drawStartTime.current = Date.now();
      
      // Start new path
      pathRef.current = `M${locationX},${locationY}`;
      setCurrentPath(pathRef.current);
      
      // Track points for multi-layer
      currentPoints.current = [point];
    },

    onPanResponderMove: (event) => {
      if (disabled || !isDrawing) return;
      
      const { locationX, locationY } = event.nativeEvent;
      const point = { x: locationX, y: locationY };
      
      // Add line to current point
      pathRef.current += ` L${locationX},${locationY}`;
      setCurrentPath(pathRef.current);
      
      // Track points for multi-layer
      currentPoints.current.push(point);
    },

      onPanResponderRelease: () => {
        if (disabled || !isDrawing) return;
        
        setIsDrawing(false);
        
        // Extract points from path to check if user actually drew something
        const points = currentPoints.current;
        
        // ⚠️ Ignore if too few points (just a tap, not a drawing)
        if (points.length < 5) {
          console.log('⚠️ Too few points - ignoring tap');
          setCurrentPath('');
          pathRef.current = '';
          setStartPoint(null);
          currentPoints.current = [];
          return;
        }
        
        // Calculate total path length
        let totalDistance = 0;
        for (let i = 1; i < points.length; i++) {
          const dx = points[i].x - points[i - 1].x;
          const dy = points[i].y - points[i - 1].y;
          totalDistance += Math.sqrt(dx * dx + dy * dy);
        }
        
        // ⚠️ Ignore if path is too short (accidental tap)
        const MIN_DRAWING_LENGTH = 20; // pixels
        if (totalDistance < MIN_DRAWING_LENGTH) {
          console.log(`⚠️ Drawing too short (${Math.round(totalDistance)}px) - ignoring`);
          setCurrentPath('');
          pathRef.current = '';
          setStartPoint(null);
          currentPoints.current = [];
          return;
        }
        
        // ✅ Valid drawing - proceed with validation
        console.log(`✅ Valid drawing detected (${Math.round(totalDistance)}px, ${points.length} points)`);
        
        // ⚡ Calculate draw speed (pixels per second)
        const drawTime = (Date.now() - drawStartTime.current) / 1000; // seconds
        const drawSpeed = totalDistance / drawTime; // pixels per second
        console.log(`⚡ Draw speed: ${Math.round(drawSpeed)} px/s (${drawTime.toFixed(2)}s)`);
        
        // ⚡ Haptic feedback on drawing complete
        Vibration.vibrate(30);  // Short vibration (30ms)
        
        // Analyze the drawn path to determine type
        const drawingType = analyzeDrawing(pathRef.current, startPoint);
        
        // 🎨 MULTI-STEP MODE: Create layer and call onLayerComplete
        if (multiStepMode && onLayerComplete) {
          const firstPoint = points[0];
          const lastPoint = points[points.length - 1];
          
          // Determine if drawing is circular
          const endDistance = Math.sqrt(
            Math.pow(lastPoint.x - firstPoint.x, 2) + 
            Math.pow(lastPoint.y - firstPoint.y, 2)
          );
          const isCircular = endDistance < 50 && points.length > 10;
          
          // Calculate radius for circular drawings
          let radius = 0;
          if (isCircular) {
            const centerX = points.reduce((sum, p) => sum + p.x, 0) / points.length;
            const centerY = points.reduce((sum, p) => sum + p.y, 0) / points.length;
            const radii = points.map(p => 
              Math.sqrt(Math.pow(p.x - centerX, 2) + Math.pow(p.y - centerY, 2))
            );
            radius = radii.reduce((sum, r) => sum + r, 0) / radii.length;
          }
          
          // Calculate direction
          const direction = Math.atan2(
            lastPoint.y - firstPoint.y,
            lastPoint.x - firstPoint.x
          ) * (180 / Math.PI);
          
          const layer: DrawingLayer = {
            id: `layer_${Date.now()}`,
            tool: activeTool,
            path: pathRef.current,
            points: [...points],
            timestamp: Date.now(),
            startZone: getZoneFromCoordinates(firstPoint.x / width * 100, firstPoint.y / height * 100),
            endZone: getZoneFromCoordinates(lastPoint.x / width * 100, lastPoint.y / height * 100),
            metadata: {
              speed: drawSpeed,
              distance: totalDistance,
              direction,
              isCircular,
              radius: isCircular ? radius : undefined
            }
          };
          
          console.log(`🎨 Created layer: ${layer.tool} (${points.length} points, ${Math.round(totalDistance)}px)`);
          onLayerComplete(layer);
        } else {
          // ✅ Legacy single-step mode
          onDrawingComplete(pathRef.current, drawingType, drawSpeed);
        }
        
        // Clear current path
        setCurrentPath('');
        pathRef.current = '';
        setStartPoint(null);
        currentPoints.current = [];
      }
  });

  const analyzeDrawing = (path: string, start: Point | null): 'line' | 'circle' | 'arrow' => {
    if (!start || !path) return 'line';
    
    // Extract points from path
    const points = extractPointsFromPath(path);
    if (points.length < 2) return 'line';
    
    const firstPoint = points[0];
    const lastPoint = points[points.length - 1];
    
    // Check if it's roughly a circle (end point close to start point)
    const distance = Math.sqrt(
      Math.pow(lastPoint.x - firstPoint.x, 2) + 
      Math.pow(lastPoint.y - firstPoint.y, 2)
    );
    
    if (distance < 50 && points.length > 10) {
      return 'circle';
    }
    
    // Check if it's roughly straight (arrow/line)
    const totalDistance = Math.sqrt(
      Math.pow(lastPoint.x - firstPoint.x, 2) + 
      Math.pow(lastPoint.y - firstPoint.y, 2)
    );
    
    // If the path is relatively straight, consider it a line/arrow
    if (totalDistance > 80) {
      return 'arrow';
    }
    
    return 'line';
  };

  const extractPointsFromPath = (path: string): Point[] => {
    const points: Point[] = [];
    const commands = path.split(/[ML]/);
    
    commands.forEach(command => {
      const coords = command.trim().split(',');
      if (coords.length === 2) {
        const x = parseFloat(coords[0]);
        const y = parseFloat(coords[1]);
        if (!isNaN(x) && !isNaN(y)) {
          points.push({ x, y });
        }
      }
    });
    
    return points;
  };

  // Helper to get tool color and style
  const getToolStyle = (tool: DrawingToolType) => {
    switch (tool) {
      case 'running':
        return { color: PremiumTheme.colors.gold.bright, width: 6, dashArray: '' };
      case 'passing':
        return { color: '#4CAF50', width: 5, dashArray: '' };
      case 'shooting':
        return { color: '#FF5252', width: 7, dashArray: '' };
      case 'positioning':
        return { color: '#2196F3', width: 4, dashArray: '5,5' };
      case 'defending':
        return { color: '#9C27B0', width: 5, dashArray: '' };
      case 'awareness':
        return { color: '#FF9800', width: 3, dashArray: '2,4' };
      default:
        return { color: PremiumTheme.colors.gold.bright, width: 5, dashArray: '' };
    }
  };

  const currentToolStyle = getToolStyle(activeTool);

  return (
    <View 
      style={styles.overlay} 
      {...panResponder.panHandlers}
    >
      {/* SVG for drawing path - Premium Gold Style */}
      <Svg 
        width={width} 
        height={height} 
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      >
        <Defs>
          {/* Gradients for different tools */}
          <LinearGradient id="drawGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFD700" stopOpacity="1" />
            <Stop offset="50%" stopColor="#FFC700" stopOpacity="1" />
            <Stop offset="100%" stopColor="#FFA500" stopOpacity="1" />
          </LinearGradient>
          <LinearGradient id="drawGreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#66BB6A" stopOpacity="1" />
            <Stop offset="50%" stopColor="#4CAF50" stopOpacity="1" />
            <Stop offset="100%" stopColor="#388E3C" stopOpacity="1" />
          </LinearGradient>
          <LinearGradient id="drawRed" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#EF5350" stopOpacity="1" />
            <Stop offset="50%" stopColor="#F44336" stopOpacity="1" />
            <Stop offset="100%" stopColor="#C62828" stopOpacity="1" />
          </LinearGradient>
          <LinearGradient id="drawBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#42A5F5" stopOpacity="1" />
            <Stop offset="50%" stopColor="#2196F3" stopOpacity="1" />
            <Stop offset="100%" stopColor="#1565C0" stopOpacity="1" />
          </LinearGradient>
          <LinearGradient id="drawPurple" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#AB47BC" stopOpacity="1" />
            <Stop offset="50%" stopColor="#9C27B0" stopOpacity="1" />
            <Stop offset="100%" stopColor="#6A1B9A" stopOpacity="1" />
          </LinearGradient>
          <LinearGradient id="drawOrange" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFA726" stopOpacity="1" />
            <Stop offset="50%" stopColor="#FF9800" stopOpacity="1" />
            <Stop offset="100%" stopColor="#EF6C00" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        
        {/* 🎨 Render previous layers (completed drawings) */}
        {multiStepMode && layers.map((layer, index) => {
          const style = getToolStyle(layer.tool);
          const gradientId = 
            layer.tool === 'running' ? 'drawGold' :
            layer.tool === 'passing' ? 'drawGreen' :
            layer.tool === 'shooting' ? 'drawRed' :
            layer.tool === 'positioning' ? 'drawBlue' :
            layer.tool === 'defending' ? 'drawPurple' :
            'drawOrange';
          
          return (
            <Path
              key={layer.id}
              d={layer.path}
              stroke={`url(#${gradientId})`}
              strokeWidth={style.width}
              strokeDasharray={style.dashArray}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.7}
            />
          );
        })}
        
        {/* Current drawing path with tool-specific style */}
        {currentPath && (
          <>
            {/* Outer glow effect */}
            <Path
              d={currentPath}
              stroke={currentToolStyle.color}
              strokeWidth={currentToolStyle.width + 3}
              strokeDasharray={currentToolStyle.dashArray}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.3}
            />
            {/* Main path with gradient */}
            <Path
              d={currentPath}
              stroke={currentToolStyle.color}
              strokeWidth={currentToolStyle.width}
              strokeDasharray={currentToolStyle.dashArray}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.95}
            />
            {/* Inner highlight */}
            <Path
              d={currentPath}
              stroke="#FFF"
              strokeWidth={Math.max(currentToolStyle.width - 3, 2)}
              strokeDasharray={currentToolStyle.dashArray}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.5}
            />
          </>
        )}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    // Ensure canvas is on top and captures all touch events
    zIndex: 100,
  },
});

export default DrawingCanvas;