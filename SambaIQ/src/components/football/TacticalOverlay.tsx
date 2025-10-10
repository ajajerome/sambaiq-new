/**
 * ⚽ TACTICAL OVERLAY
 * 
 * Visar taktiska element på planen baserat på gameContext:
 * - Zoner (penalty area, attacking third, etc)
 * - Spelläge-indikator (attack/försvar/kontring)
 * - Pressure-indikator
 * - Taktiska hints
 */

import React from 'react';
import { G, Rect, Text as SvgText, Circle, Path } from 'react-native-svg';

interface TacticalOverlayProps {
  width: number;
  height: number;
  gameContext?: {
    phase: string;
    possession: 'own' | 'opponent';
    pressure?: 'low' | 'medium' | 'high';
  };
  showZones?: boolean;
}

const TacticalOverlay: React.FC<TacticalOverlayProps> = ({ 
  width, 
  height, 
  gameContext,
  showZones = false 
}) => {
  if (!gameContext) return null;

  const { phase, possession, pressure } = gameContext;

  // Färger baserat på spelläge
  const getPhaseColor = () => {
    if (possession === 'opponent') return '#FF3B30'; // Röd = De har bollen
    
    switch (phase) {
      case 'attack': return '#00B04F'; // Grön = Attack
      case 'transition_attack': return '#FFD700'; // Guld = Kontring!
      case 'build_up': return '#007AFF'; // Blå = Uppbyggnad
      case 'pressing': return '#FF9500'; // Orange = Pressing
      case 'defending': return '#FF3B30'; // Röd = Försvar
      case 'set_piece': return '#5856D6'; // Lila = Död boll
      default: return '#8E8E93'; // Grå = Okänd
    }
  };

  // Text baserat på spelläge
  const getPhaseText = () => {
    if (possession === 'opponent') return 'DE HAR BOLLEN';
    
    switch (phase) {
      case 'attack': return 'ATTACK';
      case 'transition_attack': return 'KONTRING!';
      case 'build_up': return 'UPPBYGGNAD';
      case 'pressing': return 'PRESSING';
      case 'defending': return 'FÖRSVAR';
      case 'set_piece': return 'DÖD BOLL';
      default: return '';
    }
  };

  // Pressure-indikator
  const getPressureIndicator = () => {
    if (!pressure) return null;
    
    const pressureColors = {
      low: '#00B04F',
      medium: '#FFD700',
      high: '#FF3B30'
    };
    
    const pressureText = {
      low: 'Lågt tryck',
      medium: 'Medeltryck',
      high: 'HÖGT TRYCK!'
    };

    return (
      <G>
        <Circle
          cx={width * 0.9}
          cy={height * 0.1}
          r={8}
          fill={pressureColors[pressure]}
          opacity={0.8}
        />
        <SvgText
          x={width * 0.9}
          y={height * 0.13}
          fontSize={10}
          fill="#fff"
          textAnchor="middle"
          fontWeight="bold"
        >
          {pressureText[pressure]}
        </SvgText>
      </G>
    );
  };

  // Taktiska zoner (om aktiverade)
  const renderZones = () => {
    if (!showZones) return null;

    const zones = [
      // Attacking third
      { 
        x: width * 0.05, 
        y: height * 0.07, 
        w: width * 0.9, 
        h: height * 0.29,
        label: 'Attackerande tredjedel',
        color: possession === 'own' ? 'rgba(0,176,79,0.1)' : 'rgba(255,59,48,0.1)'
      },
      // Middle third
      { 
        x: width * 0.05, 
        y: height * 0.36, 
        w: width * 0.9, 
        h: height * 0.28,
        label: 'Mittentredjedel',
        color: 'rgba(0,122,255,0.1)'
      },
      // Defensive third
      { 
        x: width * 0.05, 
        y: height * 0.64, 
        w: width * 0.9, 
        h: height * 0.29,
        label: 'Defensiv tredjedel',
        color: possession === 'opponent' ? 'rgba(255,59,48,0.1)' : 'rgba(0,176,79,0.1)'
      }
    ];

    return (
      <G>
        {zones.map((zone, i) => (
          <G key={i}>
            <Rect
              x={zone.x}
              y={zone.y}
              width={zone.w}
              height={zone.h}
              fill={zone.color}
              stroke="rgba(255,255,255,0.3)"
              strokeWidth={1}
              strokeDasharray="5,5"
            />
            <SvgText
              x={zone.x + zone.w / 2}
              y={zone.y + 15}
              fontSize={11}
              fill="rgba(255,255,255,0.6)"
              textAnchor="middle"
              fontWeight="600"
            >
              {zone.label}
            </SvgText>
          </G>
        ))}
      </G>
    );
  };

  // Kontring-indikator (pil uppåt)
  const renderCounterAttackArrow = () => {
    if (phase !== 'transition_attack') return null;

    return (
      <G>
        {/* Animerad pil uppåt */}
        <Path
          d={`M ${width * 0.95} ${height * 0.7} 
              L ${width * 0.95} ${height * 0.3}
              L ${width * 0.92} ${height * 0.35}
              M ${width * 0.95} ${height * 0.3}
              L ${width * 0.98} ${height * 0.35}`}
          stroke="#FFD700"
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.9}
        />
        <SvgText
          x={width * 0.95}
          y={height * 0.25}
          fontSize={12}
          fill="#FFD700"
          textAnchor="middle"
          fontWeight="bold"
        >
          KONTRING!
        </SvgText>
      </G>
    );
  };

  // Pressing-zon
  const renderPressingZone = () => {
    if (phase !== 'pressing') return null;

    return (
      <G>
        {/* Pressure-zon i motståndarens halva */}
        <Rect
          x={width * 0.05}
          y={height * 0.07}
          width={width * 0.9}
          height={height * 0.4}
          fill="rgba(255,149,0,0.15)"
          stroke="#FF9500"
          strokeWidth={2}
          strokeDasharray="8,4"
        />
        <SvgText
          x={width * 0.5}
          y={height * 0.25}
          fontSize={13}
          fill="#FF9500"
          textAnchor="middle"
          fontWeight="bold"
        >
          ⚡ PRESSING-ZON
        </SvgText>
      </G>
    );
  };

  return (
    <G pointerEvents="none">
      {/* Taktiska zoner */}
      {renderZones()}

      {/* Kontring-indikator */}
      {renderCounterAttackArrow()}

      {/* Pressing-zon */}
      {renderPressingZone()}

      {/* Spelläge-indikator (top-left) */}
      <G>
        <Rect
          x={width * 0.05}
          y={height * 0.02}
          width={width * 0.25}
          height={25}
          fill={getPhaseColor()}
          opacity={0.9}
          rx={5}
        />
        <SvgText
          x={width * 0.175}
          y={height * 0.035}
          fontSize={12}
          fill="#fff"
          textAnchor="middle"
          fontWeight="bold"
        >
          {getPhaseText()}
        </SvgText>
      </G>

      {/* Pressure-indikator (top-right) */}
      {getPressureIndicator()}
    </G>
  );
};

export default TacticalOverlay;

