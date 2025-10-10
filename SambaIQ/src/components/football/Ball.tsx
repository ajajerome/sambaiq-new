import React from 'react';
import { G, Circle, Polygon } from 'react-native-svg';

export interface BallProps {
  x: number;
  y: number;
  size?: number;  // Default: 12 (matchar spelarstorlek)
}

/**
 * Ball Component - Fotboll med realistiskt mönster
 * Baserad på klassisk fotbollsdesign med pentagon och hexagoner
 * 
 * @param x - X-position
 * @param y - Y-position  
 * @param size - Bollens radie (default: 12)
 */
const Ball: React.FC<BallProps> = ({ x, y, size = 12 }) => {
  // Scale factor för att konvertera från 512x512 SVG till vår storlek
  const scale = size / 240;  // 240 är radien i original SVG
  
  // Helper function för att skala och centrera polygon points
  const scalePoints = (points: string): string => {
    return points.split(' ').map(point => {
      const [px, py] = point.split(',').map(Number);
      // Centrera från (256, 256) till (0, 0), skala, sedan flytta till (x, y)
      const scaledX = ((px - 256) * scale) + x;
      const scaledY = ((py - 256) * scale) + y;
      return `${scaledX},${scaledY}`;
    }).join(' ');
  };
  
  return (
    <G pointerEvents="none">
      {/* Yttre cirkel (vit boll) */}
      <Circle
        cx={x}
        cy={y}
        r={size}
        fill="#ffffff"
        stroke="#222"
        strokeWidth={size * 0.083}  // 20/240 = 0.083
      />
      
      {/* Pentagon i mitten (svart) */}
      <Polygon
        points={scalePoints("256,160 310,200 288,268 224,268 202,200")}
        fill="#222"
        stroke="#222"
        strokeWidth={size * 0.042}  // 10/240
        strokeLinejoin="round"
      />
      
      {/* Övre vänster panel (grå) */}
      <Polygon
        points={scalePoints("190,115 256,160 202,200 140,175")}
        fill="#444"
        stroke="#222"
        strokeWidth={size * 0.042}
        strokeLinejoin="round"
      />
      
      {/* Övre höger panel (grå) */}
      <Polygon
        points={scalePoints("322,115 372,175 310,200 256,160")}
        fill="#444"
        stroke="#222"
        strokeWidth={size * 0.042}
        strokeLinejoin="round"
      />
      
      {/* Nedre vänster panel (grå) */}
      <Polygon
        points={scalePoints("140,175 202,200 224,268 175,320 110,270")}
        fill="#444"
        stroke="#222"
        strokeWidth={size * 0.042}
        strokeLinejoin="round"
      />
      
      {/* Nedre höger panel (grå) */}
      <Polygon
        points={scalePoints("310,200 372,175 402,270 337,320 288,268")}
        fill="#444"
        stroke="#222"
        strokeWidth={size * 0.042}
        strokeLinejoin="round"
      />
      
      {/* Nedre mitt panel (svart) */}
      <Polygon
        points={scalePoints("224,268 288,268 337,320 256,370 175,320")}
        fill="#222"
        stroke="#222"
        strokeWidth={size * 0.042}
        strokeLinejoin="round"
      />
    </G>
  );
};

export default Ball;

