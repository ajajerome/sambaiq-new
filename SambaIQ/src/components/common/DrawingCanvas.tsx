import React, { useRef, useState } from 'react';
import { View, StyleSheet, PanResponder, Dimensions, Text } from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

interface Point {
  x: number;
  y: number;
}

interface DrawingCanvasProps {
  width: number;
  height: number;
  onDrawingComplete: (path: string, type: 'line' | 'circle' | 'arrow') => void;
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

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => {
      console.log('🖐️ onStartShouldSetPanResponder - disabled:', disabled);
      return !disabled;
    },
    onMoveShouldSetPanResponder: () => !disabled,

    onPanResponderGrant: (event) => {
      if (disabled) {
        console.log('⛔ Ritning blockerad - disabled är true');
        return;
      }
      
      const { locationX, locationY } = event.nativeEvent;
      const point = { x: locationX, y: locationY };
      
      console.log('🎨 RITNING STARTAD:', { x: locationX.toFixed(1), y: locationY.toFixed(1) });
      
      setStartPoint(point);
      setIsDrawing(true);
      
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
      if (disabled || !isDrawing) {
        console.log('⛔ Release ignorerad - disabled:', disabled, 'isDrawing:', isDrawing);
        return;
      }
      
      console.log('✅ RITNING SLUTFÖRD - analyzing path...');
      
      setIsDrawing(false);
      
      // Analyze the drawn path to determine type
      const drawingType = analyzeDrawing(pathRef.current, startPoint);
      
      console.log('📊 Drawing type:', drawingType);
      
      // Call callback with completed drawing
      onDrawingComplete(pathRef.current, drawingType);
      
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
      onLayout={(event) => {
        const { width: w, height: h } = event.nativeEvent.layout;
        console.log('🎨 DrawingCanvas onLayout:', { 
          actualWidth: w.toFixed(0), 
          actualHeight: h.toFixed(0), 
          expectedWidth: width.toFixed(0), 
          expectedHeight: height.toFixed(0),
          match: (Math.abs(w - width) < 1 && Math.abs(h - height) < 1) ? '✅' : '❌'
        });
      }}
    >
      {/* SVG for drawing path only */}
      <Svg 
        width={width} 
        height={height} 
        style={StyleSheet.absoluteFillObject}
        pointerEvents="none"
      >
        {/* Current drawing path */}
        {currentPath && (
          <Path
            d={currentPath}
            stroke="#007AFF"
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.8}
          />
        )}
      </Svg>
      
      {/* DEBUG: Show canvas dimensions */}
      <View style={{
        position: 'absolute',
        top: 10,
        left: 10,
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: 5,
        borderRadius: 5,
      }}>
        <Text style={{ color: 'white', fontSize: 10 }}>
          Canvas: {width.toFixed(0)} x {height.toFixed(0)}
        </Text>
      </View>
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
    // DEBUG: Visa canvas bounds
    backgroundColor: 'rgba(255, 0, 0, 0.1)',
    borderWidth: 2,
    borderColor: 'red',
    borderStyle: 'dashed',
    // Ensure canvas is on top and captures all touch events
    zIndex: 100,
  },
});

export default DrawingCanvas;