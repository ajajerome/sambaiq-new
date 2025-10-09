import { useState, useEffect } from 'react';
import { Dimensions } from 'react-native';
import { 
  getScreenDimensions, 
  getDrawingPitchDimensions,
  PitchDimensions,
  ScreenDimensions
} from '../utils/responsiveLayout';

/**
 * Custom hook for responsive pitch dimensions
 * 
 * Automatically recalculates dimensions when:
 * - Screen rotates
 * - Window resizes (web)
 * - Device orientation changes
 * 
 * Usage:
 * ```tsx
 * const pitch = useResponsivePitch('drawing'); // or 'gameplay'
 * <View style={{ width: pitch.width, height: pitch.height }}>
 *   <Svg width={pitch.width} height={pitch.height}>
 *     ...
 *   </Svg>
 * </View>
 * ```
 */
export function useResponsivePitch(mode: 'drawing' | 'gameplay' = 'drawing') {
  const [screen, setScreen] = useState<ScreenDimensions>(() => getScreenDimensions());
  const [pitch, setPitch] = useState<PitchDimensions>(() => getDrawingPitchDimensions());

  useEffect(() => {
    // Initial calculation
    updateDimensions();

    // Listen for screen size changes
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      console.log('🔄 ROTATION DETECTED!', { 
        newSize: `${window.width}x${window.height}`,
        orientation: window.height > window.width ? 'portrait' : 'landscape'
      });
      updateDimensions();
    });

    return () => {
      subscription?.remove();
    };
  }, [mode]);

  const updateDimensions = () => {
    const newScreen = getScreenDimensions();
    const newPitch = mode === 'drawing' 
      ? getDrawingPitchDimensions() 
      : require('../utils/responsiveLayout').getGameplayPitchDimensions();
    
    setScreen(newScreen);
    setPitch(newPitch);
    
    // Debug logging
    console.log('📐 Screen dimensions updated:', {
      mode,
      screen: `${newScreen.width}x${newScreen.height}`,
      orientation: newScreen.isPortrait ? 'portrait' : 'landscape',
      pitch: `${newPitch.width.toFixed(0)}x${newPitch.height.toFixed(0)}`,
      aspectRatio: newPitch.aspectRatio,
      device: newScreen.isTablet ? 'tablet' : newScreen.isSmallDevice ? 'small' : 'normal',
    });
  };

  return {
    ...pitch,
    screen,
  };
}

export default useResponsivePitch;

