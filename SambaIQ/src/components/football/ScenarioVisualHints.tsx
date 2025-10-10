/**
 * ========================================
 * 🎨 SCENARIO VISUAL HINTS
 * ========================================
 * 
 * Visar visuella ledtrådar som hjälper spelaren förstå SITUATIONEN:
 * - Triangelpassning → Visa triangel + pilar
 * - Kontring → Stora uppåtpilar + "KONTRING!" badge
 * - Bytesspel → Horisontell pil över planen
 * - Defensiv → Blockera-symbol mellan boll och mål
 * 
 * @module ScenarioVisualHints
 */

import React from 'react';
import { G, Path, Circle, Text as SvgText, Line, Polygon } from 'react-native-svg';

interface ScenarioVisualHintsProps {
  width: number;
  height: number;
  scenarioId: string;
  teammates?: Array<{ id: string; position: { x: number; y: number } }>;
  opponents?: Array<{ id: string; position: { x: number; y: number } }>;
  playerPosition: { x: number; y: number };
}

const ScenarioVisualHints: React.FC<ScenarioVisualHintsProps> = ({
  width,
  height,
  scenarioId,
  teammates = [],
  opponents = [],
  playerPosition
}) => {
  const toPixel = (percent: number, dimension: number) => (percent / 100) * dimension;

  // ========================================
  // 🔺 TRIANGELPASSNING
  // ========================================
  if (scenarioId === 'scenario_triangle_pass') {
    const player = { x: toPixel(playerPosition.x, width), y: toPixel(playerPosition.y, height) };
    const tm1 = teammates[0] ? { x: toPixel(teammates[0].position.x, width), y: toPixel(teammates[0].position.y, height) } : null;
    const tm2 = teammates[1] ? { x: toPixel(teammates[1].position.x, width), y: toPixel(teammates[1].position.y, height) } : null;

    return (
      <G opacity={0.6}>
        {/* Triangle outline */}
        {tm1 && tm2 && (
          <>
            {/* Triangle shape */}
            <Path
              d={`M ${player.x} ${player.y} L ${tm1.x} ${tm1.y} L ${tm2.x} ${tm2.y} Z`}
              fill="rgba(255, 215, 0, 0.15)"
              stroke="#FFD700"
              strokeWidth={3}
              strokeDasharray="10,5"
            />
            
            {/* Pass arrows: Player → TM1 → TM2 */}
            <Path
              d={`M ${player.x} ${player.y} L ${tm1.x - 20} ${tm1.y}`}
              stroke="#00B04F"
              strokeWidth={4}
              fill="none"
              markerEnd="url(#arrowGreen)"
            />
            <Path
              d={`M ${tm1.x} ${tm1.y} L ${tm2.x - 20} ${tm2.y + 10}`}
              stroke="#00B04F"
              strokeWidth={4}
              fill="none"
              strokeDasharray="5,5"
              opacity={0.7}
              markerEnd="url(#arrowGreen)"
            />
            
            {/* "1" and "2" labels */}
            <Circle cx={player.x + 15} cy={player.y - 15} r={12} fill="#FFD700" />
            <SvgText x={player.x + 15} y={player.y - 10} fontSize={14} fontWeight="bold" fill="#000" textAnchor="middle">1</SvgText>
            
            <Circle cx={tm1.x - 30} cy={tm1.y - 15} r={12} fill="#FFD700" />
            <SvgText x={tm1.x - 30} y={tm1.y - 10} fontSize={14} fontWeight="bold" fill="#000" textAnchor="middle">2</SvgText>
          </>
        )}
      </G>
    );
  }

  // ========================================
  // ⚡ KONTRING - Snabbhet!
  // ========================================
  if (scenarioId === 'scenario_counter_attack_speed') {
    return (
      <G>
        {/* MASSIVE upward arrow showing URGENCY */}
        <Path
          d={`M ${width * 0.5} ${height * 0.75} L ${width * 0.5} ${height * 0.3}`}
          stroke="#FFD700"
          strokeWidth={8}
          fill="none"
          strokeLinecap="round"
        />
        {/* Arrow head */}
        <Polygon
          points={`${width * 0.5},${height * 0.25} ${width * 0.45},${height * 0.35} ${width * 0.55},${height * 0.35}`}
          fill="#FFD700"
        />
        
        {/* Speed lines */}
        <Line x1={width * 0.4} y1={height * 0.65} x2={width * 0.4} y2={height * 0.45} stroke="#FF9500" strokeWidth={4} opacity={0.5} />
        <Line x1={width * 0.6} y1={height * 0.65} x2={width * 0.6} y2={height * 0.45} stroke="#FF9500" strokeWidth={4} opacity={0.5} />
        
        {/* "SNABBT!" text */}
        <SvgText 
          x={width * 0.5} 
          y={height * 0.85} 
          fontSize={20} 
          fontWeight="bold" 
          fill="#FFD700" 
          textAnchor="middle"
        >
          ⚡ SNABBT! ⚡
        </SvgText>
      </G>
    );
  }

  // ========================================
  // 🔄 BYTESSPEL - Byt sida!
  // ========================================
  if (scenarioId === 'scenario_switch_play') {
    return (
      <G opacity={0.7}>
        {/* Curved arrow from left to right */}
        <Path
          d={`M ${width * 0.2} ${height * 0.6} Q ${width * 0.5} ${height * 0.4} ${width * 0.8} ${height * 0.55}`}
          stroke="#3498db"
          strokeWidth={6}
          fill="none"
          strokeDasharray="10,5"
          markerEnd="url(#arrowBlue)"
        />
        
        {/* "TRÅNGT!" on left side */}
        <Circle cx={width * 0.2} cy={height * 0.5} r={40} fill="rgba(255, 59, 48, 0.2)" stroke="#FF3B30" strokeWidth={3} />
        <SvgText x={width * 0.2} y={height * 0.53} fontSize={12} fontWeight="bold" fill="#FF3B30" textAnchor="middle">TRÅNGT</SvgText>
        
        {/* "FRITT!" on right side */}
        <Circle cx={width * 0.8} cy={height * 0.55} r={40} fill="rgba(0, 176, 79, 0.2)" stroke="#00B04F" strokeWidth={3} />
        <SvgText x={width * 0.8} y={height * 0.58} fontSize={12} fontWeight="bold" fill="#00B04F" textAnchor="middle">FRITT!</SvgText>
      </G>
    );
  }

  // ========================================
  // 🛡️ DEFENSIV POSITIONERING
  // ========================================
  if (scenarioId === 'scenario_defensive_positioning') {
    const goal = { x: width * 0.5, y: height * 0.05 };
    const attacker = opponents[0] ? { x: toPixel(opponents[0].position.x, width), y: toPixel(opponents[0].position.y, height) } : null;
    
    if (attacker) {
      return (
        <G opacity={0.6}>
          {/* Line from attacker to goal (danger zone) */}
          <Line 
            x1={attacker.x} 
            y1={attacker.y} 
            x2={goal.x} 
            y2={goal.y} 
            stroke="#FF3B30" 
            strokeWidth={4} 
            strokeDasharray="8,4"
          />
          
          {/* "BLOCKERA DENNA LINJE!" text */}
          <SvgText 
            x={width * 0.5} 
            y={height * 0.35} 
            fontSize={14} 
            fontWeight="bold" 
            fill="#FF3B30" 
            textAnchor="middle"
          >
            ⛔ Blockera!
          </SvgText>
          
          {/* Ideal position circle (between attacker and goal) */}
          <Circle 
            cx={width * 0.4} 
            cy={height * 0.22} 
            r={35} 
            fill="rgba(0, 176, 79, 0.2)" 
            stroke="#00B04F" 
            strokeWidth={3}
            strokeDasharray="5,5"
          />
        </G>
      );
    }
  }

  // ========================================
  // 🔙 BACKPASSNING UNDER PRESS
  // ========================================
  if (scenarioId === 'scenario_back_pass_pressure') {
    const tm = teammates[0] ? { x: toPixel(teammates[0].position.x, width), y: toPixel(teammates[0].position.y, height) } : null;
    const presser = opponents[0] ? { x: toPixel(opponents[0].position.x, width), y: toPixel(opponents[0].position.y, height) } : null;

    return (
      <G>
        {/* Pressure indicator from opponent */}
        {presser && (
          <>
            <Circle cx={presser.x} cy={presser.y} r={60} fill="rgba(255, 59, 48, 0.15)" stroke="#FF3B30" strokeWidth={2} strokeDasharray="5,5" />
            <SvgText x={presser.x} y={presser.y + 80} fontSize={12} fontWeight="bold" fill="#FF3B30" textAnchor="middle">PRESS!</SvgText>
          </>
        )}
        
        {/* Safe pass arrow backward */}
        {tm && (
          <>
            <Path
              d={`M ${toPixel(playerPosition.x, width)} ${toPixel(playerPosition.y, height)} L ${tm.x + 20} ${tm.y - 10}`}
              stroke="#00B04F"
              strokeWidth={5}
              fill="none"
              markerEnd="url(#arrowGreen)"
            />
            <Circle cx={tm.x} cy={tm.y} r={30} fill="rgba(0, 176, 79, 0.2)" stroke="#00B04F" strokeWidth={2} />
            <SvgText x={tm.x} y={tm.y + 50} fontSize={11} fontWeight="bold" fill="#00B04F" textAnchor="middle">SÄKER</SvgText>
          </>
        )}
      </G>
    );
  }

  // ========================================
  // ⚡ GENOMBROTT I DJUPLED
  // ========================================
  if (scenarioId === 'scenario_deep_run') {
    const runner = teammates[0] ? { x: toPixel(teammates[0].position.x, width), y: toPixel(teammates[0].position.y, height) } : null;
    
    if (runner) {
      return (
        <G>
          {/* Runner's movement arrow */}
          <Path
            d={`M ${runner.x} ${runner.y + 50} L ${runner.x} ${runner.y - 10}`}
            stroke="#FFD700"
            strokeWidth={5}
            fill="none"
            strokeDasharray="8,4"
          />
          <Polygon
            points={`${runner.x},${runner.y - 15} ${runner.x - 8},${runner.y - 5} ${runner.x + 8},${runner.y - 5}`}
            fill="#FFD700"
          />
          
          {/* "SPRINGER!" label */}
          <SvgText x={runner.x + 35} y={runner.y + 20} fontSize={12} fontWeight="bold" fill="#FFD700">SPRING!</SvgText>
          
          {/* Pass direction */}
          <Path
            d={`M ${toPixel(playerPosition.x, width)} ${toPixel(playerPosition.y, height)} L ${runner.x - 20} ${runner.y + 10}`}
            stroke="#00B04F"
            strokeWidth={5}
            fill="none"
            opacity={0.5}
            strokeDasharray="10,5"
            markerEnd="url(#arrowGreen)"
          />
        </G>
      );
    }
  }

  // Default: No hints
  return null;
};

export default ScenarioVisualHints;

