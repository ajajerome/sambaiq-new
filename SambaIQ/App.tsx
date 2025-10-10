import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import ErrorBoundary from './src/components/common/ErrorBoundary';
// 🏗️ Scenario structure validation
import { validateScenariosAtStartup } from './src/utils/scenarioStructureValidator';
import { NEW_INTELLIGENT_SCENARIOS } from './src/data/newIntelligentScenarios';

export default function App() {
  
  // 🏗️ Validate scenario structure at startup (only in development)
  useEffect(() => {
    if (__DEV__) {
      try {
        validateScenariosAtStartup(NEW_INTELLIGENT_SCENARIOS, { 
          verbose: false, // Set to true to see all warnings
          throwOnError: false // Don't crash app, just log errors
        });
      } catch (error) {
        console.error('❌ Scenario validation failed:', error);
      }
    }
  }, []);
  
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AppNavigator />
        <StatusBar style="auto" />
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
// ✅ Production fixes applied: ErrorBoundary, Performance optimizations
