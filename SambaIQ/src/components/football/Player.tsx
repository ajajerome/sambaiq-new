import React from 'react';
import Svg, { Circle, Text as SvgText, G, Line } from 'react-native-svg';
import Ball from './Ball';

export interface PlayerProps {
  x: number; // Position på planen (percentage eller pixels)
  y: number; // Position på planen (percentage eller pixels)
  number?: number; // Tröjnummer
  color?: string; // Lagfärg (hex)
  size?: number; // Storlek på spelaren
  isUser?: boolean; // Är detta användarens spelare?
  isOpponent?: boolean; // Är detta en motståndare?
  hasBall?: boolean; // ⚽ Visar boll bredvid spelaren
  opacity?: number; // 👻 Opacity för fade-in animations (0-1)
}

/**
 * Player-komponent - Renderar en fotbollsspelare med nummer och lagfärg
 * 
 * @param x - X-position på planen
 * @param y - Y-position på planen  
 * @param number - Tröjnummer (default: 10)
 * @param color - Lagfärg som hex (default: '#00B04F')
 * @param size - Spelarens storlek i pixels (default: 12)
 * @param isUser - Om detta är användarens spelare (visar extra markering)
 * @param isOpponent - Om detta är en motståndare (röd färg)
 */
const Player: React.FC<PlayerProps> = ({ 
  x, 
  y, 
  number = 10, 
  color = '#00B04F',
  size = 12,
  isUser = false,
  isOpponent = false,
  hasBall = false,
  opacity = 1
}) => {
  // Använd röd färg för motståndare
  const playerColor = isOpponent ? '#FF3B30' : color;
  
  // Ball offset (boll till höger om spelaren)
  const ballOffset = size * 1.5;  // 18px för size=12
  const ballSize = size * 0.75;   // Bollen lite mindre än spelaren
  
  return (
    <G pointerEvents="none" opacity={opacity}>
      {/* ⚽ Ball holder ring (subtil guld ring för den som har bollen) */}
      {hasBall && (
        <Circle
          cx={x}
          cy={y}
          r={size + 5}
          fill="none"
          stroke="#FFD700"
          strokeWidth={2.5}
          opacity={0.5}
          strokeDasharray="4,3"
        />
      )}
      
      {/* Extra ring för användarens spelare */}
      {isUser && (
        <Circle
          cx={x}
          cy={y}
          r={size + 4}
          fill="none"
          stroke="#FFD700"
          strokeWidth={2}
          opacity={0.8}
        />
      )}
      
      {/* Spelarens kropp (cirkel) */}
      <Circle
        cx={x}
        cy={y}
        r={size}
        fill={playerColor}
        stroke="#fff"
        strokeWidth={2}
      />
      
      {/* Tröjnummer */}
      <SvgText
        x={x}
        y={y}
        fill="#fff"
        fontSize={size * 1.2}
        fontWeight="bold"
        textAnchor="middle"
        alignmentBaseline="central"
      >
        {number}
      </SvgText>
      
      {/* ⚽ BOLL (visas bredvid spelaren om hasBall=true) */}
      {hasBall && (
        <>
          {/* Subtle connection line */}
          <Line 
            x1={x + size} 
            y1={y} 
            x2={x + ballOffset - ballSize} 
            y2={y}
            stroke="#FFD700"
            strokeWidth={1.5}
            opacity={0.3}
            strokeDasharray="2,2"
          />
          
          {/* Fotboll med realistiskt mönster */}
          <Ball 
            x={x + ballOffset} 
            y={y} 
            size={ballSize}
          />
        </>
      )}
    </G>
  );
};

export default Player;

