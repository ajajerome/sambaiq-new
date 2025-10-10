import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity,
  ScrollView,
  Dimensions 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FootballIcon, StarIcon, TrophyIcon, PlayIcon, TimeIcon, TeamIcon, CheckCircleIcon } from '../../components/common/FlatIcons';
import PremiumTheme from '../../styles/PremiumTheme';
import { NEW_INTELLIGENT_SCENARIOS } from '../../data/newIntelligentScenarios';
import { multiStepScenarios } from '../../data/multiStepScenarios';

const { width } = Dimensions.get('window');

interface PlayScreenProps {
  navigation: any;
}

const PlayScreen: React.FC<PlayScreenProps> = ({ navigation }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Convert scenarios data to display format
  const convertScenarioToDisplayFormat = (scenario: any) => {
    const getCategoryName = (type: string) => {
      switch(type) {
        case 'shooting': return 'Skjutning';
        case 'passing': return 'Passningar';
        case 'positioning': return 'Positionering';
        case 'theory_practice': return 'Teori + Praktik';
        default: return 'Taktik';
      }
    };

    return {
      id: scenario.id,
      title: scenario.title,
      description: scenario.description,
      difficulty: scenario.difficulty,
      xp: scenario.xp || scenario.xpRewards?.baseXP || 100,
      completedBy: Math.floor(Math.random() * 40 + 40), // Mock completion rate
      ageGroup: scenario.ageGroup,
      category: getCategoryName(scenario.type),
      estimatedTime: Math.ceil(scenario.difficulty / 2) + 2, // Estimated minutes
      isCompleted: false,
      isMultiStep: !!scenario.expectedSequence // Flag for multi-step scenarios
    };
  };
  
  // Convert multi-step scenarios to display format
  const convertMultiStepToDisplayFormat = (scenario: any) => {
    return {
      id: scenario.id,
      title: `🎨 ${scenario.title}`,
      description: scenario.description,
      difficulty: scenario.difficulty,
      xp: scenario.xpRewards.baseXP,
      completedBy: Math.floor(Math.random() * 20 + 10), // Lower completion rate (nya!)
      ageGroup: scenario.ageGroup,
      category: 'Multi-Step Kreativ',
      estimatedTime: scenario.expectedSequence.length * 2, // 2 min per steg
      isCompleted: false,
      isMultiStep: true,
      steps: scenario.expectedSequence.length
    };
  };

  // 🎯 Gamla intelligent scenarios
  const oldScenariosArray = Object.values(NEW_INTELLIGENT_SCENARIOS).map(convertScenarioToDisplayFormat);
  
  // 🎨 Nya multi-step scenarios
  const newMultiStepArray = multiStepScenarios.map(convertMultiStepToDisplayFormat);
  
  // 🚀 Kombinera alla scenarios
  const allScenariosArray = [...oldScenariosArray, ...newMultiStepArray];
  
  const scenarios = {
    all: allScenariosArray,
    beginners: allScenariosArray.filter(s => s.ageGroup === '7-9' || s.ageGroup === 'U9'),
    intermediate: allScenariosArray.filter(s => s.ageGroup === '10-12' || s.ageGroup === 'U13'),
    advanced: allScenariosArray.filter(s => s.ageGroup === '13-16' || s.ageGroup === 'U15' || s.ageGroup === 'U17'),
    multiStep: newMultiStepArray // Ny kategori!
  };

  const categories = [
    { id: 'all', title: 'Alla Scenarios', IconComponent: FootballIcon },
    { id: 'multiStep', title: '🎨 Multi-Step Kreativ', IconComponent: StarIcon },
    { id: 'beginners', title: 'Nybörjare (7-9)', IconComponent: StarIcon },
    { id: 'intermediate', title: 'Mellan (10-12)', IconComponent: TrophyIcon },
    { id: 'advanced', title: 'Avancerad (13-16)', IconComponent: PlayIcon }
  ];

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 2) return PremiumTheme.colors.gold.bright; // Gold för lätt
    if (difficulty <= 3) return PremiumTheme.colors.gold.warm; // Orange-gold för medel  
    return PremiumTheme.colors.warning; // Orange för svår
  };

  const getDifficultyText = (difficulty: number) => {
    if (difficulty <= 2) return 'Lätt';
    if (difficulty <= 3) return 'Medel';
    return 'Svår';
  };

  const handlePlayScenario = (scenarioId: string, gameMode: 'joystick' | 'drawing' = 'drawing') => {
    if (gameMode === 'drawing') {
      navigation.navigate('DrawingGame', { scenarioId });
    } else {
      navigation.navigate('Game', { scenarioId });
    }
  };

  const renderScenarioCard = (scenario: any) => (
    <TouchableOpacity
      key={scenario.id}
      style={[
        styles.scenarioCard,
        scenario.isCompleted && styles.completedCard
      ]}
      onPress={() => handlePlayScenario(scenario.id)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleRow}>
          <Text style={[styles.scenarioTitle, scenario.isCompleted && styles.completedText]}>
            {scenario.title}
          </Text>
          {scenario.isNew && (
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>NYT</Text>
            </View>
          )}
          {scenario.isDaily && (
            <View style={styles.dailyBadge}>
              <Text style={styles.dailyBadgeText}>DAGLIG</Text>
            </View>
          )}
        </View>
        
        <View style={styles.cardMeta}>
          <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(scenario.difficulty) }]}>
            <Text style={styles.difficultyText}>{getDifficultyText(scenario.difficulty)}</Text>
          </View>
          <Text style={styles.categoryText}>{scenario.category}</Text>
        </View>
      </View>

      <Text style={[styles.scenarioDescription, scenario.isCompleted && styles.completedText]}>
        {scenario.description}
      </Text>

      <View style={styles.cardFooter}>
        <View style={styles.cardStats}>
          <View style={styles.statItem}>
            <TrophyIcon size={16} color={PremiumTheme.colors.gold.bright} />
            <Text style={styles.statText}>{scenario.xp} XP</Text>
          </View>
          <View style={styles.statItem}>
            <TimeIcon size={16} color={PremiumTheme.colors.text.secondary} />
            <Text style={styles.statText}>{scenario.estimatedTime} min</Text>
          </View>
          {scenario.isMultiStep && scenario.steps ? (
            <View style={styles.statItem}>
              <Text style={styles.multiStepBadge}>🎨 {scenario.steps} steg</Text>
            </View>
          ) : (
            <View style={styles.statItem}>
              <TeamIcon size={16} color={PremiumTheme.colors.text.secondary} />
              <Text style={styles.statText}>{scenario.completedBy}% klarade</Text>
            </View>
          )}
        </View>
        
        <View style={styles.playButton}>
          {scenario.isCompleted ? (
            <CheckCircleIcon size={24} color={PremiumTheme.colors.gold.bright} />
          ) : (
            <PlayIcon size={24} color={PremiumTheme.colors.gold.bright} />
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#00B04F', '#32CD32']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Välj Scenario</Text>
        <Text style={styles.headerSubtitle}>Vilket vill du träna på idag?</Text>
      </LinearGradient>

      {/* Category Tabs */}
      <View style={styles.categoryContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScrollContent}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryTab,
                selectedCategory === category.id && styles.activeCategoryTab
              ]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <category.IconComponent 
                size={20} 
                color={selectedCategory === category.id ? '#000' : PremiumTheme.colors.text.secondary} 
              />
              <Text style={[
                styles.categoryTabText,
                selectedCategory === category.id && styles.activeCategoryTabText
              ]}>
                {category.title}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Scenarios List */}
      <ScrollView style={styles.scenariosList} showsVerticalScrollIndicator={false}>
        <View style={styles.scenariosContainer}>
          {scenarios[selectedCategory as keyof typeof scenarios]?.map(renderScenarioCard)}
        </View>
        
        {/* Motivational Footer */}
        <View style={styles.motivationFooter}>
          <Text style={styles.motivationIcon}>⚽</Text>
          <Text style={styles.motivationText}>
            "Varje stor spelare började med att lära sig grunderna. Du är på rätt väg!"
          </Text>
          <Text style={styles.motivationAuthor}>- Pep Guardiola</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PremiumTheme.background,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  categoryContainer: {
    backgroundColor: PremiumTheme.colors.primary.charcoal,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 215, 0, 0.1)',
  },
  categoryScrollContent: {
    paddingHorizontal: 20,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: PremiumTheme.colors.primary.darkGray,
  },
  activeCategoryTab: {
    backgroundColor: PremiumTheme.colors.gold.bright,
  },
  categoryTabText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: PremiumTheme.colors.text.secondary,
  },
  activeCategoryTabText: {
    color: '#000',
  },
  scenariosList: {
    flex: 1,
  },
  scenariosContainer: {
    padding: 20,
  },
  scenarioCard: {
    backgroundColor: PremiumTheme.colors.primary.charcoal,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  completedCard: {
    backgroundColor: PremiumTheme.colors.primary.darkGray,
    borderWidth: 1,
    borderColor: PremiumTheme.colors.gold.bright,
  },
  cardHeader: {
    marginBottom: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  scenarioTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: PremiumTheme.colors.text.primary,
    flex: 1,
  },
  completedText: {
    color: PremiumTheme.colors.text.secondary,
  },
  newBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  newBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  dailyBadge: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  dailyBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 12,
  },
  difficultyText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  categoryText: {
    fontSize: 12,
    color: PremiumTheme.colors.text.secondary,
  },
  scenarioDescription: {
    fontSize: 14,
    color: PremiumTheme.colors.text.secondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardStats: {
    flexDirection: 'row',
    flex: 1,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    fontSize: 12,
    color: PremiumTheme.colors.text.secondary,
    marginLeft: 4,
  },
  multiStepBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: PremiumTheme.colors.gold.bright,
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  playButton: {
    // Play button styles are handled by the icon
  },
  motivationFooter: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: PremiumTheme.colors.primary.charcoal,
    marginTop: 20,
    marginHorizontal: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.1)',
  },
  motivationIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  motivationText: {
    fontSize: 16,
    fontStyle: 'italic',
    color: PremiumTheme.colors.text.primary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 8,
  },
  motivationAuthor: {
    fontSize: 14,
    color: PremiumTheme.colors.gold.bright,
    fontWeight: '600',
  },
});

export default PlayScreen;