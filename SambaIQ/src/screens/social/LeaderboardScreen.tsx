import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import PremiumTheme from '../../styles/PremiumTheme';

const LeaderboardScreen: React.FC = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Topplista</Text>
        <Text style={styles.subtitle}>Kommer snart...</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PremiumTheme.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: PremiumTheme.colors.text.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: PremiumTheme.colors.text.secondary,
  },
});

export default LeaderboardScreen;