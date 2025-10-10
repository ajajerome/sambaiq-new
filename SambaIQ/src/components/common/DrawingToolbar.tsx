import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { DrawingToolType, DrawingTool } from '../../types/smartDrawing';
import { PremiumTheme } from '../../styles/PremiumTheme';

interface DrawingToolbarProps {
  activeTool: DrawingToolType;
  onSelectTool: (tool: DrawingToolType) => void;
  disabled?: boolean;
}

const DRAWING_TOOLS: DrawingTool[] = [
  {
    type: 'running',
    icon: '🏃',
    label: 'Spring',
    color: PremiumTheme.colors.gold.bright,
    strokeWidth: 6,
    strokeStyle: 'solid',
    description: 'Rita var du springer'
  },
  {
    type: 'passing',
    icon: '⚽',
    label: 'Passa',
    color: '#4CAF50',
    strokeWidth: 5,
    strokeStyle: 'solid',
    description: 'Rita en passning'
  },
  {
    type: 'shooting',
    icon: '🎯',
    label: 'Skjut',
    color: '#FF5252',
    strokeWidth: 7,
    strokeStyle: 'solid',
    description: 'Rita ett skott'
  },
  {
    type: 'positioning',
    icon: '⭕',
    label: 'Position',
    color: '#2196F3',
    strokeWidth: 4,
    strokeStyle: 'dashed',
    description: 'Rita en cirkel för position'
  },
  {
    type: 'defending',
    icon: '🛡️',
    label: 'Försvara',
    color: '#9C27B0',
    strokeWidth: 5,
    strokeStyle: 'solid',
    description: 'Rita försvarslinje'
  },
  {
    type: 'awareness',
    icon: '👀',
    label: 'Kolla',
    color: '#FF9800',
    strokeWidth: 3,
    strokeStyle: 'dotted',
    description: 'Rita synfält/scanning'
  }
];

const DrawingToolbar: React.FC<DrawingToolbarProps> = ({
  activeTool,
  onSelectTool,
  disabled = false
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Välj Verktyg:</Text>
      <View style={styles.toolGrid}>
        {DRAWING_TOOLS.map((tool) => {
          const isActive = activeTool === tool.type;
          return (
            <TouchableOpacity
              key={tool.type}
              style={[
                styles.toolButton,
                isActive && styles.toolButtonActive,
                { borderColor: tool.color }
              ]}
              onPress={() => !disabled && onSelectTool(tool.type)}
              disabled={disabled}
            >
              <Text style={styles.toolIcon}>{tool.icon}</Text>
              <Text style={[
                styles.toolLabel,
                isActive && styles.toolLabelActive
              ]}>
                {tool.label}
              </Text>
              {isActive && (
                <View style={[styles.activeIndicator, { backgroundColor: tool.color }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: PremiumTheme.colors.charcoal,
    borderTopWidth: 2,
    borderTopColor: PremiumTheme.colors.gold.warm,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: PremiumTheme.colors.gold.bright,
    marginBottom: 8,
    textAlign: 'center',
  },
  toolGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: 8,
  },
  toolButton: {
    width: 100,
    height: 70,
    backgroundColor: PremiumTheme.colors.background,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  toolButtonActive: {
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    borderWidth: 3,
  },
  toolIcon: {
    fontSize: 28,
    marginBottom: 4,
  },
  toolLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: PremiumTheme.colors.text.secondary,
  },
  toolLabelActive: {
    color: PremiumTheme.colors.text.primary,
    fontWeight: '700',
  },
  activeIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export default DrawingToolbar;
export { DRAWING_TOOLS };

