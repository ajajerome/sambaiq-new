import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  age: number;
  jerseyNumber: number;
  teamColor: string;
  position: string;
  region: string;
}

// Color mapping - samma som i onboarding
export const teamColorMap: Record<string, string> = {
  blue: '#007AFF',
  red: '#FF3B30',
  green: '#00B04F',
  yellow: '#FFD700',
  white: '#FFFFFF',
  black: '#1C1C1E',
  orange: '#FF9500',
  purple: '#AF52DE'
};

/**
 * Hämtar användarens profil från AsyncStorage
 * @returns UserProfile med användarens inställningar
 */
export const getUserProfile = async (): Promise<UserProfile | null> => {
  try {
    const [age, number, color, position, region] = await Promise.all([
      AsyncStorage.getItem('user_age'),
      AsyncStorage.getItem('user_number'),
      AsyncStorage.getItem('user_color'),
      AsyncStorage.getItem('user_position'),
      AsyncStorage.getItem('user_region'),
    ]);

    if (!age || !number || !color) {
      return null; // Incomplete profile
    }

    return {
      age: parseInt(age, 10),
      jerseyNumber: parseInt(number, 10),
      teamColor: color,
      position: position || 'midfielder',
      region: region || 'europe'
    };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};

/**
 * Hämtar användarens lagfärg som hex-färg
 * @returns Hex-färg som string (t.ex. '#007AFF')
 */
export const getUserTeamColor = async (): Promise<string> => {
  try {
    const colorId = await AsyncStorage.getItem('user_color');
    if (!colorId) {
      return '#00B04F'; // Default green
    }
    return teamColorMap[colorId] || '#00B04F';
  } catch (error) {
    console.error('Error fetching user team color:', error);
    return '#00B04F';
  }
};

/**
 * Hämtar användarens tröjnummer
 * @returns Tröjnummer som number
 */
export const getUserJerseyNumber = async (): Promise<number> => {
  try {
    const number = await AsyncStorage.getItem('user_number');
    return number ? parseInt(number, 10) : 10; // Default to 10 (like Messi!)
  } catch (error) {
    console.error('Error fetching user jersey number:', error);
    return 10;
  }
};

