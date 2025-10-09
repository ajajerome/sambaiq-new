import React from 'react';
import Svg, { Circle, Text as SvgText, G } from 'react-native-svg';

export interface PlayerProps {
  x: number; // Position på planen (percentage eller pixels)
  y: number; // Position på planen (percentage eller pixels)
  number?: number; // Tröjnummer
  color?: string; // Lagfärg (hex)
  size?: number; // Storlek på spelaren
  isUser?: boolean; // Är detta användarens spelare?
  isOpponent?: boolean; // Är detta en motståndare?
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
  isOpponent = false
}) => {
  // Använd röd färg för motståndare
  const playerColor = isOpponent ? '#FF3B30' : color;
  
  return (
    <G pointerEvents="none">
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
    </G>
  );
};

export default Player;

