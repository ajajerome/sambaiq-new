/**
 * 🎮 PIXEL ART & Y2K ELEMENTS
 * 
 * Premium pixel art and Y2K style elements for SambaIQ
 * Based on 2025 Design Trends:
 * - Pixel Art Icons (retro gaming nostalgia)
 * - Y2K aesthetic (metallic gradients, vibrant colors)
 * - Isometric 3D perspective
 * 
 * @see https://designshack.net/articles/trends/icon-design/
 */

import React from 'react';
import Svg, { 
  Path, 
  Rect, 
  Polygon, 
  G, 
  Defs, 
  LinearGradient, 
  Stop,
  RadialGradient
} from 'react-native-svg';

interface PixelElementProps {
  size?: number;
  color?: string;
}

// 🎮 PIXEL ART ARROW - Retro Gaming Style
export const PixelArrow: React.FC<PixelElementProps & { direction?: 'up' | 'down' | 'left' | 'right' }> = ({ 
  size = 32, 
  color = '#FFD700',
  direction = 'right'
}) => {
  const rotations = {
    'right': '0',
    'down': '90',
    'left': '180',
    'up': '270'
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        {/* Y2K Metallic Gold Gradient */}
        <LinearGradient id="pixelGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFD700" stopOpacity="1" />
          <Stop offset="30%" stopColor="#FFF4A3" stopOpacity="1" />
          <Stop offset="50%" stopColor="#FFD700" stopOpacity="1" />
          <Stop offset="80%" stopColor="#FFA500" stopOpacity="1" />
          <Stop offset="100%" stopColor="#FF8C00" stopOpacity="1" />
        </LinearGradient>
        
        {/* Pixel Shadow */}
        <LinearGradient id="pixelShadow" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor="#000" stopOpacity="0.3" />
          <Stop offset="100%" stopColor="#000" stopOpacity="0.7" />
        </LinearGradient>
      </Defs>
      
      <G rotation={rotations[direction]} origin="16, 16">
        {/* Pixel Art Arrow - 8x8 grid scaled up */}
        
        {/* Shadow layer (bottom-right offset) */}
        <G transform="translate(2, 2)">
          <Rect x="12" y="4" width="4" height="4" fill="url(#pixelShadow)" />
          <Rect x="12" y="8" width="4" height="4" fill="url(#pixelShadow)" />
          <Rect x="12" y="12" width="4" height="4" fill="url(#pixelShadow)" />
          <Rect x="12" y="16" width="4" height="4" fill="url(#pixelShadow)" />
          <Rect x="12" y="20" width="4" height="4" fill="url(#pixelShadow)" />
          <Rect x="16" y="8" width="4" height="4" fill="url(#pixelShadow)" />
          <Rect x="16" y="12" width="4" height="4" fill="url(#pixelShadow)" />
          <Rect x="16" y="16" width="4" height="4" fill="url(#pixelShadow)" />
          <Rect x="20" y="12" width="4" height="4" fill="url(#pixelShadow)" />
        </G>
        
        {/* Main arrow body - Y2K Gold */}
        <Rect x="8" y="4" width="4" height="4" fill="url(#pixelGold)" />
        <Rect x="8" y="8" width="4" height="4" fill="url(#pixelGold)" />
        <Rect x="8" y="12" width="4" height="4" fill="url(#pixelGold)" />
        <Rect x="8" y="16" width="4" height="4" fill="url(#pixelGold)" />
        <Rect x="8" y="20" width="4" height="4" fill="url(#pixelGold)" />
        
        {/* Arrow point */}
        <Rect x="12" y="0" width="4" height="4" fill="url(#pixelGold)" />
        <Rect x="12" y="24" width="4" height="4" fill="url(#pixelGold)" />
        <Rect x="16" y="4" width="4" height="4" fill="url(#pixelGold)" />
        <Rect x="16" y="20" width="4" height="4" fill="url(#pixelGold)" />
        <Rect x="20" y="8" width="4" height="4" fill="url(#pixelGold)" />
        <Rect x="20" y="16" width="4" height="4" fill="url(#pixelGold)" />
        <Rect x="24" y="12" width="4" height="4" fill="url(#pixelGold)" />
        
        {/* Pixel highlights (Y2K shine) */}
        <Rect x="12" y="4" width="4" height="2" fill="#FFF" opacity="0.6" />
        <Rect x="16" y="8" width="4" height="2" fill="#FFF" opacity="0.6" />
        <Rect x="20" y="12" width="2" height="4" fill="#FFF" opacity="0.6" />
      </G>
    </Svg>
  );
};

// 📐 ISOMETRIC CUBE - 3D Style
export const IsometricCube: React.FC<PixelElementProps> = ({ 
  size = 48, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Defs>
      {/* Isometric face gradients */}
      <LinearGradient id="isoTop" x1="0%" y1="0%" x2="100%" y2="0%">
        <Stop offset="0%" stopColor="#FFD700" stopOpacity="1" />
        <Stop offset="100%" stopColor="#FFC700" stopOpacity="1" />
      </LinearGradient>
      
      <LinearGradient id="isoLeft" x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset="0%" stopColor="#FFA500" stopOpacity="1" />
        <Stop offset="100%" stopColor="#FF8C00" stopOpacity="1" />
      </LinearGradient>
      
      <LinearGradient id="isoRight" x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset="0%" stopColor="#B8860B" stopOpacity="1" />
        <Stop offset="100%" stopColor="#8B6508" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    
    {/* Isometric cube (30° angle) */}
    
    {/* Top face */}
    <Polygon
      points="24,8 40,16 24,24 8,16"
      fill="url(#isoTop)"
      stroke="#000"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    
    {/* Left face */}
    <Polygon
      points="8,16 24,24 24,40 8,32"
      fill="url(#isoLeft)"
      stroke="#000"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    
    {/* Right face */}
    <Polygon
      points="24,24 40,16 40,32 24,40"
      fill="url(#isoRight)"
      stroke="#000"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    
    {/* Highlights for depth */}
    <Path
      d="M 12,18 L 24,26 L 24,36"
      stroke="#FFF"
      strokeWidth="1"
      opacity="0.3"
      strokeLinecap="round"
    />
    <Path
      d="M 36,18 L 24,26"
      stroke="#000"
      strokeWidth="1"
      opacity="0.3"
      strokeLinecap="round"
    />
  </Svg>
);

// 🎯 ISOMETRIC PLAYER MARKER
export const IsometricPlayer: React.FC<PixelElementProps> = ({ 
  size = 40, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    <Defs>
      <RadialGradient id="playerGlow" cx="50%" cy="30%" r="60%">
        <Stop offset="0%" stopColor="#FFD700" stopOpacity="0.8" />
        <Stop offset="70%" stopColor="#FFA500" stopOpacity="0.4" />
        <Stop offset="100%" stopColor="#FF8C00" stopOpacity="0" />
      </RadialGradient>
      
      <LinearGradient id="playerBody" x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset="0%" stopColor="#FFD700" stopOpacity="1" />
        <Stop offset="100%" stopColor="#FFA500" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    
    {/* Glow effect */}
    <Rect x="0" y="0" width="40" height="40" fill="url(#playerGlow)" />
    
    {/* Isometric player cylinder */}
    
    {/* Top ellipse */}
    <Path
      d="M 20,10 C 26,10 30,12 30,14 C 30,16 26,18 20,18 C 14,18 10,16 10,14 C 10,12 14,10 20,10 Z"
      fill="url(#playerBody)"
      stroke="#000"
      strokeWidth="1.5"
    />
    
    {/* Body cylinder */}
    <Rect
      x="10"
      y="14"
      width="20"
      height="14"
      fill="url(#playerBody)"
    />
    <Path
      d="M 10,14 L 10,28"
      stroke="#000"
      strokeWidth="1.5"
    />
    <Path
      d="M 30,14 L 30,28"
      stroke="#000"
      strokeWidth="1.5"
    />
    
    {/* Bottom ellipse */}
    <Path
      d="M 10,28 C 10,30 14,32 20,32 C 26,32 30,30 30,28"
      fill="url(#playerBody)"
      stroke="#000"
      strokeWidth="1.5"
    />
    
    {/* Highlights */}
    <Path
      d="M 14,12 C 18,11 22,11 26,12"
      stroke="#FFF"
      strokeWidth="1.5"
      opacity="0.6"
      strokeLinecap="round"
    />
    <Rect
      x="12"
      y="16"
      width="2"
      height="10"
      fill="#FFF"
      opacity="0.3"
    />
  </Svg>
);

// ⚡ Y2K SPEED LINES - Motion Effect
export const Y2KSpeedLines: React.FC<{ width: number; height: number }> = ({ 
  width, 
  height 
}) => (
  <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
    <Defs>
      <LinearGradient id="speedGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <Stop offset="0%" stopColor="#FFD700" stopOpacity="0" />
        <Stop offset="50%" stopColor="#FFD700" stopOpacity="0.6" />
        <Stop offset="100%" stopColor="#FFA500" stopOpacity="0" />
      </LinearGradient>
    </Defs>
    
    {/* Animated speed lines */}
    <Path
      d={`M 0,${height * 0.3} L ${width},${height * 0.3}`}
      stroke="url(#speedGrad)"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <Path
      d={`M 0,${height * 0.5} L ${width},${height * 0.5}`}
      stroke="url(#speedGrad)"
      strokeWidth="4"
      strokeLinecap="round"
      opacity="0.8"
    />
    <Path
      d={`M 0,${height * 0.7} L ${width},${height * 0.7}`}
      stroke="url(#speedGrad)"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </Svg>
);

// 🎮 PIXEL ART BALL - 8-bit Style
export const PixelBall: React.FC<PixelElementProps> = ({ 
  size = 24 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Defs>
      <RadialGradient id="ballGrad" cx="40%" cy="40%" r="60%">
        <Stop offset="0%" stopColor="#FFF" stopOpacity="1" />
        <Stop offset="50%" stopColor="#E0E0E0" stopOpacity="1" />
        <Stop offset="100%" stopColor="#BDBDBD" stopOpacity="1" />
      </RadialGradient>
    </Defs>
    
    {/* Pixel ball - 6x6 grid */}
    {/* Outer ring */}
    <Rect x="8" y="4" width="8" height="2" fill="url(#ballGrad)" />
    <Rect x="6" y="6" width="2" height="2" fill="url(#ballGrad)" />
    <Rect x="16" y="6" width="2" height="2" fill="url(#ballGrad)" />
    <Rect x="4" y="8" width="2" height="8" fill="url(#ballGrad)" />
    <Rect x="18" y="8" width="2" height="8" fill="url(#ballGrad)" />
    <Rect x="6" y="16" width="2" height="2" fill="url(#ballGrad)" />
    <Rect x="16" y="16" width="2" height="2" fill="url(#ballGrad)" />
    <Rect x="8" y="18" width="8" height="2" fill="url(#ballGrad)" />
    
    {/* Inner fill */}
    <Rect x="8" y="6" width="8" height="12" fill="url(#ballGrad)" />
    <Rect x="6" y="8" width="12" height="8" fill="url(#ballGrad)" />
    
    {/* Highlight */}
    <Rect x="10" y="8" width="2" height="2" fill="#FFF" opacity="0.8" />
    
    {/* Pentagon pattern (football) */}
    <Rect x="10" y="10" width="2" height="2" fill="#000" opacity="0.3" />
    <Rect x="14" y="12" width="2" height="2" fill="#000" opacity="0.3" />
  </Svg>
);

// 🎯 PIXEL ART TARGET - Retro Style
export const PixelTarget: React.FC<PixelElementProps> = ({ 
  size = 32 
}) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Defs>
      <LinearGradient id="targetGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#FFD700" stopOpacity="0.8" />
        <Stop offset="100%" stopColor="#FFA500" stopOpacity="0.8" />
      </LinearGradient>
    </Defs>
    
    {/* Pixel concentric circles */}
    {/* Outer ring */}
    <Rect x="8" y="4" width="16" height="4" fill="url(#targetGold)" />
    <Rect x="4" y="8" width="4" height="16" fill="url(#targetGold)" />
    <Rect x="24" y="8" width="4" height="16" fill="url(#targetGold)" />
    <Rect x="8" y="24" width="16" height="4" fill="url(#targetGold)" />
    
    {/* Middle ring */}
    <Rect x="12" y="8" width="8" height="4" fill="url(#targetGold)" />
    <Rect x="8" y="12" width="4" height="8" fill="url(#targetGold)" />
    <Rect x="20" y="12" width="4" height="8" fill="url(#targetGold)" />
    <Rect x="12" y="20" width="8" height="4" fill="url(#targetGold)" />
    
    {/* Center */}
    <Rect x="14" y="14" width="4" height="4" fill="#FFD700" />
    
    {/* Pulsing effect lines */}
    <Rect x="15" y="0" width="2" height="4" fill="#FFD700" opacity="0.5" />
    <Rect x="15" y="28" width="2" height="4" fill="#FFD700" opacity="0.5" />
    <Rect x="0" y="15" width="4" height="2" fill="#FFD700" opacity="0.5" />
    <Rect x="28" y="15" width="4" height="2" fill="#FFD700" opacity="0.5" />
  </Svg>
);

// ⚡ Y2K LIGHTNING BOLT - Metallic Style
export const Y2KLightning: React.FC<PixelElementProps> = ({ 
  size = 32 
}) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Defs>
      <LinearGradient id="lightningY2K" x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset="0%" stopColor="#FFF4A3" stopOpacity="1" />
        <Stop offset="20%" stopColor="#FFD700" stopOpacity="1" />
        <Stop offset="50%" stopColor="#FFA500" stopOpacity="1" />
        <Stop offset="80%" stopColor="#FF8C00" stopOpacity="1" />
        <Stop offset="100%" stopColor="#FF6B00" stopOpacity="1" />
      </LinearGradient>
      
      <RadialGradient id="lightningGlow" cx="50%" cy="50%" r="70%">
        <Stop offset="0%" stopColor="#FFD700" stopOpacity="0.8" />
        <Stop offset="100%" stopColor="#FFD700" stopOpacity="0" />
      </RadialGradient>
    </Defs>
    
    {/* Glow effect */}
    <Rect x="0" y="0" width="32" height="32" fill="url(#lightningGlow)" />
    
    {/* Main lightning bolt */}
    <Path
      d="M 18,2 L 10,14 L 16,14 L 14,30 L 26,12 L 20,12 Z"
      fill="url(#lightningY2K)"
      stroke="#FFF"
      strokeWidth="1"
      strokeLinejoin="round"
    />
    
    {/* Inner shine */}
    <Path
      d="M 17,4 L 12,13 L 16,13 L 15,26 L 24,13 L 20,13 Z"
      fill="#FFF"
      opacity="0.5"
    />
    
    {/* Sparkles */}
    <Rect x="8" y="8" width="2" height="2" fill="#FFF" opacity="0.8" />
    <Rect x="24" y="10" width="2" height="2" fill="#FFF" opacity="0.8" />
    <Rect x="12" y="24" width="2" height="2" fill="#FFF" opacity="0.8" />
  </Svg>
);

export default {
  PixelArrow,
  IsometricCube,
  IsometricPlayer,
  Y2KSpeedLines,
  PixelBall,
  PixelTarget,
  Y2KLightning,
};

