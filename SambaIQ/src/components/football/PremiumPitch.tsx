import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { 
  Defs, 
  LinearGradient, 
  Stop, 
  RadialGradient,
  Rect, 
  Circle, 
  Line, 
  Path
} from 'react-native-svg';

interface PremiumPitchProps {
  width: number;
  height: number;
  children?: React.ReactNode;
}

const PremiumPitch: React.FC<PremiumPitchProps> = ({ width, height, children }) => {
  return (
    <View style={styles.container}>
      <Svg width={width} height={height} style={styles.pitch}>
        {/* Main Pitch Background - Clean Black */}
        <Rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill="#000000"
          rx={8}
          ry={8}
        />

        {/* Professional Pitch Markings */}
        
        {/* Outer Border - Clean Gold */}
        <Rect
          x={4}
          y={4}
          width={width - 8}
          height={height - 8}
          fill="none"
          stroke="#FFD700"
          strokeWidth={2}
          rx={4}
          ry={4}
          opacity={0.8}
        />

        {/* Center Line - Clean Gold */}
        <Line
          x1={0}
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke="#FFD700"
          strokeWidth={2}
          opacity={0.8}
        />
        
        {/* Center Circle - Clean Gold */}
        <Circle
          cx={width / 2}
          cy={height / 2}
          r={width * 0.12}
          fill="none"
          stroke="#FFD700"
          strokeWidth={2}
          opacity={0.8}
        />
        
        {/* Center Spot - Gold */}
        <Circle
          cx={width / 2}
          cy={height / 2}
          r={4}
          fill="#FFD700"
          opacity={0.9}
        />

        {/* Enhanced Goal Areas */}
        
        {/* Top Goal Area (Penalty Box) - Gold Accent */}
        <Rect
          x={width * 0.25}
          y={0}
          width={width * 0.5}
          height={height * 0.18}
          fill="none"
          stroke="#FFD700"
          strokeWidth={2}
          opacity={0.5}
        />
        
        {/* Top Goal Area (6-yard box) */}
        <Rect
          x={width * 0.35}
          y={0}
          width={width * 0.3}
          height={height * 0.1}
          fill="none"
          stroke="#FFD700"
          strokeWidth={1.5}
          opacity={0.4}
        />

        {/* Bottom Goal Area (Penalty Box) - Gold Accent */}
        <Rect
          x={width * 0.25}
          y={height * 0.82}
          width={width * 0.5}
          height={height * 0.18}
          fill="none"
          stroke="#FFD700"
          strokeWidth={2}
          opacity={0.5}
        />
        
        {/* Bottom Goal Area (6-yard box) */}
        <Rect
          x={width * 0.35}
          y={height * 0.9}
          width={width * 0.3}
          height={height * 0.1}
          fill="none"
          stroke="#FFD700"
          strokeWidth={1.5}
          opacity={0.4}
        />

        {/* Premium Goal Posts - Gold */}
        
        {/* Top Goal */}
        <Rect
          x={width * 0.42}
          y={-2}
          width={width * 0.16}
          height={6}
          fill="#FFD700"
          rx={3}
          ry={3}
          opacity={0.8}
        />
        
        {/* Bottom Goal */}
        <Rect
          x={width * 0.42}
          y={height - 4}
          width={width * 0.16}
          height={6}
          fill="#FFD700"
          rx={3}
          ry={3}
          opacity={0.8}
        />

        {/* Corner Arcs */}
        <Path
          d={`M ${width * 0.05} 0 A 15 15 0 0 1 0 ${height * 0.05}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2}
          opacity={0.7}
        />
        <Path
          d={`M ${width * 0.95} 0 A 15 15 0 0 0 ${width} ${height * 0.05}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2}
          opacity={0.7}
        />
        <Path
          d={`M 0 ${height * 0.95} A 15 15 0 0 1 ${width * 0.05} ${height}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2}
          opacity={0.7}
        />
        <Path
          d={`M ${width} ${height * 0.95} A 15 15 0 0 0 ${width * 0.95} ${height}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2}
          opacity={0.7}
        />

        {/* Penalty Spots */}
        <Circle
          cx={width / 2}
          cy={height * 0.12}
          r={3}
          fill="#FFFFFF"
          opacity={0.9}
        />
        <Circle
          cx={width / 2}
          cy={height * 0.88}
          r={3}
          fill="#FFFFFF"
          opacity={0.9}
        />

        {children}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  pitch: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});

export default PremiumPitch;