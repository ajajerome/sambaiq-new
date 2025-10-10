/**
 * 🎨 FLAT DESIGN ICONS - Premium Black & Gold
 * 
 * Custom flat design icons for SambaIQ
 * Based on 2025 Design Trends:
 * - Flat design with subtle depth
 * - Thick, uniform strokes
 * - Gold gradients for premium feel
 * - Glassmorphism effects
 * - Simple geometric shapes
 * 
 * @see https://designshack.net/articles/trends/icon-design/
 */

import React from 'react';
import Svg, { Path, Circle, Rect, Line, G, Polygon, Defs, LinearGradient, Stop } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface IconProps {
  size?: number;
  color?: string;
  style?: ViewStyle;
}

// ⚽ FOOTBALL ICON - Flat with Gold Gradient (2025 Trend)
export const FootballIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Defs>
      <LinearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#FFD700" stopOpacity="1" />
        <Stop offset="100%" stopColor="#FFA500" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    {/* Thick stroke circle - 2025 trend */}
    <Circle 
      cx="12" 
      cy="12" 
      r="10" 
      fill="none" 
      stroke="url(#goldGrad)" 
      strokeWidth="2.5"
    />
    {/* Pentagon pattern */}
    <Path
      d="M12,4 L15,9 L13,14 L9,14 L7,9 Z"
      fill="url(#goldGrad)"
      opacity="0.4"
    />
    <Polygon
      points="12,6 14,10 10,10"
      fill={color}
    />
  </Svg>
);

// 🏆 TROPHY ICON
export const TrophyIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M8,3 L16,3 L16,8 C16,11 14,13 12,13 C10,13 8,11 8,8 Z"
      fill={color}
      opacity="0.8"
    />
    <Path
      d="M6,5 L6,7 C6,8 7,9 8,9"
      stroke={color}
      strokeWidth="2"
      fill="none"
    />
    <Path
      d="M18,5 L18,7 C18,8 17,9 16,9"
      stroke={color}
      strokeWidth="2"
      fill="none"
    />
    <Rect
      x="10"
      y="13"
      width="4"
      height="5"
      fill={color}
      opacity="0.6"
    />
    <Rect
      x="7"
      y="18"
      width="10"
      height="2"
      fill={color}
      rx="1"
    />
  </Svg>
);

// ⚡ BATTLE ICON - Lightning bolt with gradient (2025 Trend)
export const BattleIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Defs>
      <LinearGradient id="battleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset="0%" stopColor="#FFD700" stopOpacity="1" />
        <Stop offset="100%" stopColor="#FF9500" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    {/* Bold lightning with gradient */}
    <Path
      d="M13,2 L3,14 L11,14 L11,22 L21,10 L13,10 Z"
      fill="url(#battleGrad)"
    />
    {/* Inner glow for depth */}
    <Path
      d="M13,4 L6,13 L11,13 L11,20 L18,11 L13,11 Z"
      fill="#FFF"
      opacity="0.3"
    />
  </Svg>
);

// 👥 TEAM ICON
export const TeamIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="7" r="3" fill={color} />
    <Circle cx="6" cy="9" r="2.5" fill={color} opacity="0.6" />
    <Circle cx="18" cy="9" r="2.5" fill={color} opacity="0.6" />
    <Path
      d="M12,11 C8,11 5,14 5,17 L19,17 C19,14 16,11 12,11 Z"
      fill={color}
    />
    <Path
      d="M4,14 C2,14 1,16 1,18 L7,18"
      fill={color}
      opacity="0.6"
    />
    <Path
      d="M20,14 C22,14 23,16 23,18 L17,18"
      fill={color}
      opacity="0.6"
    />
  </Svg>
);

// 📊 STATS ICON
export const StatsIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="4" y="15" width="3" height="7" fill={color} rx="1" />
    <Rect x="10" y="10" width="3" height="12" fill={color} rx="1" />
    <Rect x="16" y="5" width="3" height="17" fill={color} rx="1" />
  </Svg>
);

// 🎯 TARGET ICON
export const TargetIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="10" fill="none" stroke={color} strokeWidth="2" />
    <Circle cx="12" cy="12" r="6" fill="none" stroke={color} strokeWidth="2" />
    <Circle cx="12" cy="12" r="2" fill={color} />
  </Svg>
);

// 🏠 HOME ICON
export const HomeIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12,3 L3,10 L3,21 L21,21 L21,10 Z"
      fill={color}
    />
    <Rect
      x="10"
      y="14"
      width="4"
      height="7"
      fill="#000"
    />
  </Svg>
);

// 🎮 PLAY ICON
export const PlayIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M8,5 L8,19 L19,12 Z"
      fill={color}
    />
  </Svg>
);

// 👤 PROFILE ICON
export const ProfileIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="8" r="4" fill={color} />
    <Path
      d="M12,13 C7,13 4,16 4,20 L20,20 C20,16 17,13 12,13 Z"
      fill={color}
    />
  </Svg>
);

// 🏅 RANK ICON
export const RankIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="9" y="14" width="6" height="8" fill={color} />
    <Rect x="3" y="16" width="5" height="6" fill={color} opacity="0.6" />
    <Rect x="16" y="18" width="5" height="4" fill={color} opacity="0.4" />
    <Path
      d="M12,3 L14,9 L20,9 L15,13 L17,19 L12,15 L7,19 L9,13 L4,9 L10,9 Z"
      fill={color}
    />
  </Svg>
);

// 💬 MESSAGE ICON
export const MessageIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect
      x="3"
      y="5"
      width="18"
      height="12"
      rx="2"
      fill={color}
    />
    <Path
      d="M9,17 L12,20 L15,17"
      fill={color}
    />
  </Svg>
);

// ⚙️ SETTINGS ICON
export const SettingsIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12,8 L12,2 L14,4 L16,2 L16,8 C16,10 14,12 12,12 C10,12 8,10 8,8 L8,2 L10,4 L12,2 Z"
      fill={color}
    />
    <Path
      d="M12,12 L12,22"
      stroke={color}
      strokeWidth="2"
    />
    <Circle cx="12" cy="12" r="3" fill={color} />
    <Line x1="8" y1="8" x2="5" y2="5" stroke={color} strokeWidth="2" />
    <Line x1="16" y1="8" x2="19" y2="5" stroke={color} strokeWidth="2" />
    <Line x1="8" y1="16" x2="5" y2="19" stroke={color} strokeWidth="2" />
    <Line x1="16" y1="16" x2="19" y2="19" stroke={color} strokeWidth="2" />
  </Svg>
);

// 🔥 STREAK ICON
export const StreakIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FF9500' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12,2 C12,2 8,6 8,10 C8,14 10,16 12,16 C14,16 16,14 16,10 C16,6 12,2 12,2 Z"
      fill={color}
    />
    <Path
      d="M12,6 C12,6 10,8 10,10 C10,12 11,13 12,13 C13,13 14,12 14,10 C14,8 12,6 12,6 Z"
      fill="#FFD700"
    />
  </Svg>
);

// ⭐ STAR ICON - With gold gradient (2025 Trend)
export const StarIcon: React.FC<IconProps & { filled?: boolean }> = ({ 
  size = 24, 
  color = '#FFD700',
  filled = true 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Defs>
      <LinearGradient id="starGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#FFD700" stopOpacity="1" />
        <Stop offset="50%" stopColor="#FFC700" stopOpacity="1" />
        <Stop offset="100%" stopColor="#FFA500" stopOpacity="1" />
      </LinearGradient>
    </Defs>
    <Path
      d="M12,2 L15,9 L22,9 L17,14 L19,22 L12,17 L5,22 L7,14 L2,9 L9,9 Z"
      fill={filled ? 'url(#starGrad)' : 'none'}
      stroke={filled ? 'none' : color}
      strokeWidth={filled ? '0' : '2.5'}
    />
  </Svg>
);

// 🎓 COACH ICON
export const CoachIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="8" y="3" width="8" height="2" fill={color} rx="1" />
    <Path
      d="M10,5 L10,8 L14,8 L14,5"
      stroke={color}
      strokeWidth="2"
      fill="none"
    />
    <Circle cx="12" cy="11" r="3" fill={color} />
    <Path
      d="M12,15 C8,15 5,18 5,21 L19,21 C19,18 16,15 12,15 Z"
      fill={color}
    />
  </Svg>
);

// 📅 CALENDAR ICON
export const CalendarIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="4" y="6" width="16" height="14" rx="2" fill={color} />
    <Rect x="4" y="6" width="16" height="4" fill={color} />
    <Line x1="8" y1="4" x2="8" y2="8" stroke={color} strokeWidth="2" />
    <Line x1="16" y1="4" x2="16" y2="8" stroke={color} strokeWidth="2" />
    <Line x1="8" y1="13" x2="10" y2="13" stroke="#000" strokeWidth="2" />
    <Line x1="14" y1="13" x2="16" y2="13" stroke="#000" strokeWidth="2" />
    <Line x1="8" y1="16" x2="10" y2="16" stroke="#000" strokeWidth="2" />
    <Line x1="14" y1="16" x2="16" y2="16" stroke="#000" strokeWidth="2" />
  </Svg>
);

// 🔔 NOTIFICATION ICON
export const NotificationIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12,3 C9,3 7,5 7,8 L7,14 L5,17 L19,17 L17,14 L17,8 C17,5 15,3 12,3 Z"
      fill={color}
    />
    <Path
      d="M10,19 C10,20 11,21 12,21 C13,21 14,20 14,19"
      stroke={color}
      strokeWidth="2"
      fill="none"
    />
  </Svg>
);

// ✓ CHECK ICON
export const CheckIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M5,13 L9,17 L19,7"
      stroke={color}
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// ✗ CLOSE ICON
export const CloseIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FF3B30' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth="3" strokeLinecap="round" />
    <Line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth="3" strokeLinecap="round" />
  </Svg>
);

// 🔄 REFRESH ICON
export const RefreshIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M4,12 A8,8 0 1,1 20,12"
      stroke={color}
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
    />
    <Path
      d="M20,12 L20,6 M20,12 L14,12"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Svg>
);

// ➡️ ARROW RIGHT ICON
export const ArrowRightIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M9,6 L15,12 L9,18"
      stroke={color}
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// ⏱️ TIME ICON
export const TimeIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle 
      cx="12" 
      cy="12" 
      r="9" 
      fill="none" 
      stroke={color} 
      strokeWidth="2.5"
    />
    <Path
      d="M12,6 L12,12 L16,14"
      stroke={color}
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// ✓ CHECK CIRCLE ICON
export const CheckCircleIcon: React.FC<IconProps> = ({ 
  size = 24, 
  color = '#FFD700' 
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle 
      cx="12" 
      cy="12" 
      r="10" 
      fill={color}
      opacity="0.2"
    />
    <Circle 
      cx="12" 
      cy="12" 
      r="10" 
      fill="none" 
      stroke={color} 
      strokeWidth="2.5"
    />
    <Path
      d="M8,12 L11,15 L16,9"
      stroke={color}
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Alias for ProfileIcon
export const UserIcon = ProfileIcon;

export default {
  FootballIcon,
  TrophyIcon,
  BattleIcon,
  TeamIcon,
  StatsIcon,
  TargetIcon,
  HomeIcon,
  PlayIcon,
  ProfileIcon,
  UserIcon,
  RankIcon,
  MessageIcon,
  SettingsIcon,
  StreakIcon,
  StarIcon,
  CoachIcon,
  CalendarIcon,
  NotificationIcon,
  CheckIcon,
  CloseIcon,
  RefreshIcon,
  ArrowRightIcon,
  TimeIcon,
  CheckCircleIcon,
};

