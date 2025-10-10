import React, { useRef, useState } from 'react';
import { View, StyleSheet, PanResponder, Dimensions, Text, Vibration } from 'react-native';
import Svg, { Path, Circle, Line, Defs, LinearGradient, Stop, Filter, FeGaussianBlur, FeFlood, FeComposite, FeMerge, FeMergeNode } from 'react-native-svg';
import { PremiumTheme } from '../../styles/PremiumTheme';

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
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  width,
  height,
  onDrawingComplete,
  disabled = false
}) => {
  const [currentPath, setCurrentPath] = useState<string>('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const pathRef = useRef<string>('');
  const drawStartTime = useRef<number>(0);  // ⚡ Track draw speed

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
    },

    onPanResponderMove: (event) => {
      if (disabled || !isDrawing) return;
      
      const { locationX, locationY } = event.nativeEvent;
      
      // Add line to current point
      pathRef.current += ` L${locationX},${locationY}`;
      setCurrentPath(pathRef.current);
    },

      onPanResponderRelease: () => {
        if (disabled || !isDrawing) return;
        
        setIsDrawing(false);
        
        // Extract points from path to check if user actually drew something
        const points = extractPointsFromPath(pathRef.current);
        
        // ⚠️ Ignore if too few points (just a tap, not a drawing)
        if (points.length < 5) {
          console.log('⚠️ Too few points - ignoring tap');
          setCurrentPath('');
          pathRef.current = '';
          setStartPoint(null);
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
        
        // Call callback with completed drawing AND draw speed
        onDrawingComplete(pathRef.current, drawingType, drawSpeed);
        
        // Clear current path
        setCurrentPath('');
        pathRef.current = '';
        setStartPoint(null);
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
          {/* Gold gradient for drawing path */}
          <LinearGradient id="drawGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFD700" stopOpacity="1" />
            <Stop offset="50%" stopColor="#FFC700" stopOpacity="1" />
            <Stop offset="100%" stopColor="#FFA500" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        
        {/* Current drawing path with premium gold look */}
        {currentPath && (
          <>
            {/* Outer glow effect */}
            <Path
              d={currentPath}
              stroke="#FFD700"
              strokeWidth={8}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.3}
            />
            {/* Main gold path */}
            <Path
              d={currentPath}
              stroke="url(#drawGold)"
              strokeWidth={5}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.95}
            />
            {/* Inner highlight */}
            <Path
              d={currentPath}
              stroke="#FFF"
              strokeWidth={2}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.6}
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