/**
 * Responsive Layout System for SambaIQ
 * 
 * Handles all screen size calculations and ensures consistent layout
 * across different devices, orientations, and screen resolutions.
 * 
 * This is the SINGLE SOURCE OF TRUTH for all dimension calculations.
 * All components should use these utilities instead of calculating dimensions locally.
 */

import { Dimensions, Platform, StatusBar } from 'react-native';

export interface ScreenDimensions {
  width: number;
  height: number;
  isPortrait: boolean;
  isLandscape: boolean;
  isSmallDevice: boolean;
  isTablet: boolean;
}

export interface PitchDimensions {
  width: number;
  height: number;
  aspectRatio: number;
  marginHorizontal: number;
  marginVertical: number;
}

/**
 * Get current screen dimensions and device info
 */
export function getScreenDimensions(): ScreenDimensions {
  const { width, height } = Dimensions.get('window');
  const isPortrait = height > width;
  const isLandscape = !isPortrait;
  
  // Small device: < 375px width (iPhone SE, older Androids)
  const isSmallDevice = Math.min(width, height) < 375;
  
  // Tablet: > 600px shortest dimension
  const isTablet = Math.min(width, height) >= 600;

  return {
    width,
    height,
    isPortrait,
    isLandscape,
    isSmallDevice,
    isTablet,
  };
}

/**
 * Calculate optimal pitch dimensions for drawing scenarios (portrait)
 * - Prioritizes visibility of entire pitch including goals
 * - Leaves space for header, instructions, and controls
 * - Aspect ratio: 1:1.6 (taller to show both goals)
 */
export function getDrawingPitchDimensions(): PitchDimensions {
  const screen = getScreenDimensions();
  
  if (screen.isPortrait) {
    // Portrait: Use width as base
    const marginHorizontal = screen.isSmallDevice ? 20 : 40;
    const availableWidth = screen.width - (marginHorizontal * 2);
    const pitchWidth = Math.min(availableWidth, 400); // Max 400px for readability
    const pitchHeight = pitchWidth * 1.6; // Taller for goals
    
    return {
      width: pitchWidth,
      height: pitchHeight,
      aspectRatio: 1.6,
      marginHorizontal,
      marginVertical: screen.isSmallDevice ? 10 : 20,
    };
  } else {
    // Landscape: Use height as base
    const marginVertical = 10;
    const availableHeight = screen.height - 100; // Leave space for controls
    const pitchHeight = availableHeight;
    const pitchWidth = pitchHeight / 1.4; // Wider in landscape
    
    return {
      width: pitchWidth,
      height: pitchHeight,
      aspectRatio: 1.4,
      marginHorizontal: 20,
      marginVertical,
    };
  }
}

/**
 * Calculate optimal pitch dimensions for gameplay scenarios (landscape)
 * - Optimized for landscape gaming with joystick controls
 * - Maximum width usage for better visibility
 * - Aspect ratio: 1:0.7 (wider, more like real pitch view from above)
 */
export function getGameplayPitchDimensions(): PitchDimensions {
  const screen = getScreenDimensions();
  
  if (screen.isLandscape) {
    // Landscape: Optimal for gameplay
    const marginHorizontal = 30;
    const availableWidth = screen.width - (marginHorizontal * 2);
    const pitchWidth = availableWidth;
    const pitchHeight = pitchWidth * 0.7; // Traditional pitch aspect ratio
    
    return {
      width: pitchWidth,
      height: pitchHeight,
      aspectRatio: 0.7,
      marginHorizontal,
      marginVertical: 10,
    };
  } else {
    // Portrait: Fallback to drawing dimensions
    return getDrawingPitchDimensions();
  }
}

/**
 * Calculate safe area insets (for notches, status bars)
 */
export function getSafeAreaInsets() {
  const statusBarHeight = StatusBar.currentHeight || 0;
  
  return {
    top: Platform.OS === 'ios' ? 44 : statusBarHeight,
    bottom: Platform.OS === 'ios' ? 34 : 0,
    left: 0,
    right: 0,
  };
}

/**
 * Responsive font scaling based on screen size
 */
export function scaleFont(size: number): number {
  const screen = getScreenDimensions();
  const baseWidth = 375; // iPhone 8 width as baseline
  
  if (screen.isTablet) {
    return size * 1.2; // Slightly larger on tablets
  }
  
  if (screen.isSmallDevice) {
    return size * 0.9; // Slightly smaller on small devices
  }
  
  const scale = screen.width / baseWidth;
  return Math.round(size * scale);
}

/**
 * Responsive spacing based on screen size
 */
export function scaleSpacing(size: number): number {
  const screen = getScreenDimensions();
  
  if (screen.isSmallDevice) {
    return Math.round(size * 0.8);
  }
  
  if (screen.isTablet) {
    return Math.round(size * 1.3);
  }
  
  return size;
}

/**
 * Check if device supports landscape mode well
 */
export function supportsLandscapeGaming(): boolean {
  const screen = getScreenDimensions();
  
  // Landscape gaming works well on:
  // - Devices > 5.5" (width > 414px in portrait)
  // - Tablets
  return screen.isTablet || Math.min(screen.width, screen.height) >= 414;
}

/**
 * Get recommended orientation for current screen
 */
export function getRecommendedOrientation(gameMode: 'drawing' | 'gameplay'): 'portrait' | 'landscape' {
  const screen = getScreenDimensions();
  
  if (gameMode === 'drawing') {
    return 'portrait'; // Drawing works best in portrait
  }
  
  if (gameMode === 'gameplay') {
    // Gameplay prefers landscape on suitable devices
    return supportsLandscapeGaming() ? 'landscape' : 'portrait';
  }
  
  return screen.isPortrait ? 'portrait' : 'landscape';
}

export default {
  getScreenDimensions,
  getDrawingPitchDimensions,
  getGameplayPitchDimensions,
  getSafeAreaInsets,
  scaleFont,
  scaleSpacing,
  supportsLandscapeGaming,
  getRecommendedOrientation,
};

