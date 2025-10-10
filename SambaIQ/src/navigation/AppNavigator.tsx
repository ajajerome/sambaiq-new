import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Screens
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import HomeScreen from '../screens/game/HomeScreen';
import PlayScreen from '../screens/game/PlayScreen';
import GameScreen from '../screens/game/GameScreen';
import DrawingGameScreen from '../components/common/DrawingGameScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import FriendsScreen from '../screens/social/FriendsScreen';
import LeaderboardScreen from '../screens/social/LeaderboardScreen';

// Premium Icons
import { HomeIcon, FootballIcon, UserIcon, TeamIcon } from '../components/common/FlatIcons';

import { RootStackParamList, MainTabParamList, PlayStackParamList } from '../types';
import PremiumTheme from '../styles/PremiumTheme';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const PlayStack = createStackNavigator<PlayStackParamList>();

// Play Stack Navigator
function PlayStackNavigator() {
  return (
    <PlayStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: PremiumTheme.surface,
        },
        headerTintColor: PremiumTheme.text.primary,
        headerTitleStyle: {
          fontWeight: 'bold',
          color: PremiumTheme.accent,
        },
      }}
    >
      <PlayStack.Screen 
        name="Scenarios" 
        component={PlayScreen}
        options={{ title: 'Välj Scenario' }}
      />
      <PlayStack.Screen 
        name="Game" 
        component={GameScreen}
        options={{ title: 'Spela (Joystick)' }}
      />
      <PlayStack.Screen 
        name="DrawingGame" 
        component={DrawingGameScreen}
        options={{ title: 'Spela (Rita)' }}
      />
    </PlayStack.Navigator>
  );
}

// Main Tab Navigator
function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const iconSize = size - 4; // Slightly smaller for better fit
          
          if (route.name === 'Home') {
            return <HomeIcon size={iconSize} color={color} />;
          } else if (route.name === 'Play') {
            return <FootballIcon size={iconSize} color={color} />;
          } else if (route.name === 'Profile') {
            return <UserIcon size={iconSize} color={color} />;
          } else if (route.name === 'Friends') {
            return <TeamIcon size={iconSize} color={color} />;
          }
          
          return <HomeIcon size={iconSize} color={color} />;
        },
        tabBarActiveTintColor: PremiumTheme.colors.gold.bright,
        tabBarInactiveTintColor: PremiumTheme.colors.text.tertiary,
        tabBarStyle: {
          backgroundColor: PremiumTheme.colors.primary.charcoal,
          borderTopWidth: 1,
          borderTopColor: 'rgba(255, 215, 0, 0.2)',
          paddingTop: 8,
          paddingBottom: 8,
          height: 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ title: 'Hem' }}
      />
      <Tab.Screen 
        name="Play" 
        component={PlayStackNavigator}
        options={{ title: 'Spela' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: 'Profil' }}
      />
      <Tab.Screen 
        name="Friends" 
        component={FriendsScreen}
        options={{ title: 'Vänner' }}
      />
    </Tab.Navigator>
  );
}

// Root Navigator
export default function AppNavigator() {
  const [isOnboarded, setIsOnboarded] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const onboardingCompleted = await AsyncStorage.getItem('onboarding_completed');
        setIsOnboarded(onboardingCompleted === 'true');
      } catch (error) {
        // ✅ PRODUCTION FIX: Error logging removed (use Sentry in production)
        // TODO: Add error tracking service integration
        console.warn('AsyncStorage error, defaulting to onboarding:', error);
        setIsOnboarded(false); // Default to showing onboarding
      }
    };

    // Small delay to ensure AsyncStorage is ready
    setTimeout(() => {
      checkOnboarding();
    }, 100);
  }, []);

  // Show loading while checking onboarding status
  if (isOnboarded === null) {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    ); // Temporary fix: show onboarding while loading
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isOnboarded ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <Stack.Screen name="Main" component={MainTabNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}