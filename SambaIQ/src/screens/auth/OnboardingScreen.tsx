import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  TouchableOpacity,
  ImageBackground,
  Animated,
  ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { footballRegions, FootballRegion } from '../../data/regions';
import PremiumTheme from '../../styles/PremiumTheme';

const { width, height } = Dimensions.get('window');

interface OnboardingScreenProps {
  navigation: any;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAge, setSelectedAge] = useState<number | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState('');

  const fadeAnim = useRef(new Animated.Value(1)).current;

  const onboardingSteps = [
    {
      title: 'Välkommen till SambaIQ! ⚽',
      subtitle: 'Duolingo för fotboll',
      description: 'Lär dig fotbollstaktik genom roliga, interaktiva scenarier!',
      component: 'welcome'
    },
    {
      title: 'Hur gammal är du? 🎂',
      subtitle: 'Vi anpassar svårighetsgraden',
      description: 'Välj din ålder så vi kan ge dig perfekta utmaningar',
      component: 'age'
    },
    {
      title: 'Välj ditt tröjnummer! 🔢',
      subtitle: 'Ditt personliga nummer',
      description: 'Vilket nummer vill du ha på tröjan?',
      component: 'number'
    },
    {
      title: 'Välj din lagfärg! 🎨',
      subtitle: 'Din lagets färg',
      description: 'Vilken färg ska ditt lag ha?',
      component: 'color'
    },
    {
      title: 'Vilken position gillar du? ⚽',
      subtitle: 'Välj din favoritposition',
      description: 'Vi skapar scenarier baserade på din position',
      component: 'position'
    },
    {
      title: 'Vilken fotbollskultur inspirerar dig? 🌍',
      subtitle: 'Olika länder, olika filosofier',
      description: 'Välj den approach som passar dig bäst',
      component: 'region'
    },
    {
      title: 'Dags att börja! 🚀',
      subtitle: 'Din fotbollsresa startar nu',
      description: 'Klart att spela ditt första scenario?',
      component: 'ready'
    }
  ];

  const ageGroups = [
    { range: '7-9', label: '7-9 år', value: 8 },
    { range: '10-12', label: '10-12 år', value: 11 },
    { range: '13-16', label: '13-16 år', value: 14 }
  ];

  const jerseyNumbers = [
    { number: 7, label: 'Nummer 7', description: 'Ronaldos nummer' },
    { number: 10, label: 'Nummer 10', description: 'Messis nummer' },
    { number: 9, label: 'Nummer 9', description: 'Klassisk anfallare' },
    { number: 11, label: 'Nummer 11', description: 'Neymar Jr.' },
    { number: 4, label: 'Nummer 4', description: 'Försvarare/Kapten' },
    { number: 6, label: 'Nummer 6', description: 'Mittfältare' },
  ];

  const teamColors = [
    { id: 'blue', name: 'Blå', color: '#007AFF', description: 'Som Chelsea/Everton' },
    { id: 'red', name: 'Röd', color: '#FF3B30', description: 'Som Liverpool/Man Utd' },
    { id: 'green', name: 'Grön', color: '#00B04F', description: 'Som Nigeria/Saudiarabien' },
    { id: 'yellow', name: 'Gul', color: '#FFD700', description: 'Som Brasilien/Dortmund' },
    { id: 'white', name: 'Vit', color: '#FFFFFF', description: 'Som Real Madrid' },
    { id: 'black', name: 'Svart', color: '#1C1C1E', description: 'Som Juventus/Newcastle' },
    { id: 'orange', name: 'Orange', color: '#FF9500', description: 'Som Nederländerna' },
    { id: 'purple', name: 'Lila', color: '#AF52DE', description: 'Som Fiorentina' }
  ];

  const positions = [
    { id: 'goalkeeper', label: 'Målvakt', icon: '🥅' },
    { id: 'defender', label: 'Försvarare', icon: '🛡️' },
    { id: 'midfielder', label: 'Mittfältare', icon: '⚡' },
    { id: 'forward', label: 'Anfallare', icon: '🎯' }
  ];

  const nextStep = async () => {
    console.log('nextStep called, currentStep:', currentStep, 'selectedRegion:', selectedRegion);
    if (currentStep === onboardingSteps.length - 1) {
      // Save onboarding completion and user preferences
      try {
        await AsyncStorage.setItem('onboarding_completed', 'true');
        if (selectedAge) {
          await AsyncStorage.setItem('user_age', selectedAge.toString());
        }
        if (selectedNumber) {
          await AsyncStorage.setItem('user_number', selectedNumber.toString());
        }
        if (selectedColor) {
          await AsyncStorage.setItem('user_color', selectedColor);
        }
        if (selectedPosition) {
          await AsyncStorage.setItem('user_position', selectedPosition);
        }
        if (selectedRegion) {
          await AsyncStorage.setItem('user_region', selectedRegion);
          
          // Spara kulturella inställningar
          const region = footballRegions.find(r => r.id === selectedRegion);
          if (region) {
            const culturalSettings = {
              region_id: selectedRegion,
              specialization_approach: region.ageApproach.specialization,
              position_focus_age: region.ageApproach.positionAge
            };
            await AsyncStorage.setItem('cultural_settings', JSON.stringify(culturalSettings));
          }
        }
        
        console.log('Onboarding completed! Navigating to main app...');
        // Simply reload the page - AppNavigator will detect the change automatically
        window.location.reload();
      } catch (error) {
        console.error('Error saving onboarding data:', error);
      }
    } else {
      // Animate and then update step
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false, // Web compatibility
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false, // Web compatibility
        })
      ]).start(() => {
        // Update step after animation completes
        setCurrentStep(currentStep + 1);
      });
    }
  };

  const canProceed = () => {
    const result = (() => {
      switch (currentStep) {
        case 0: return true; // Welcome
        case 1: return selectedAge !== null; // Age
        case 2: return selectedNumber !== null; // Jersey number
        case 3: return selectedColor !== null; // Team color
        case 4: return selectedPosition !== null; // Position
        case 5: return selectedRegion !== null; // Region
        case 6: return true; // Ready
        default: return false;
      }
    })();
    console.log('canProceed:', result, 'step:', currentStep);
    return result;
  };

  const renderWelcome = () => (
    <View style={styles.contentContainer}>
      <Text style={styles.welcomeEmoji}>⚽🏆⚽</Text>
      <Text style={styles.title}>{onboardingSteps[currentStep].title}</Text>
      <Text style={styles.subtitle}>{onboardingSteps[currentStep].subtitle}</Text>
      <Text style={styles.description}>{onboardingSteps[currentStep].description}</Text>
      
      <View style={styles.featuresContainer}>
        <View style={styles.feature}>
          <Text style={styles.featureEmoji}>🎮</Text>
          <Text style={styles.featureText}>Interaktiva scenarier</Text>
        </View>
        <View style={styles.feature}>
          <Text style={styles.featureEmoji}>🏆</Text>
          <Text style={styles.featureText}>Badges & nivåer</Text>
        </View>
        <View style={styles.feature}>
          <Text style={styles.featureEmoji}>👥</Text>
          <Text style={styles.featureText}>Spela med vänner</Text>
        </View>
      </View>
    </View>
  );

  const renderAgeSelection = () => (
    <View style={styles.contentContainer}>
      <Text style={styles.title}>{onboardingSteps[currentStep].title}</Text>
      <Text style={styles.description}>{onboardingSteps[currentStep].description}</Text>
      
      <View style={styles.ageContainer}>
        {ageGroups.map((group) => (
          <TouchableOpacity
            key={group.range}
            style={[
              styles.ageOption,
              selectedAge === group.value && styles.selectedOption
            ]}
            onPress={() => setSelectedAge(group.value)}
          >
            <Text style={[
              styles.ageText,
              selectedAge === group.value && styles.selectedText
            ]}>
              {group.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderNumberSelection = () => (
    <View style={styles.contentContainer}>
      <Text style={styles.title}>{onboardingSteps[currentStep].title}</Text>
      <Text style={styles.description}>{onboardingSteps[currentStep].description}</Text>
      
      <ScrollView 
        style={styles.numberScrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.numberContainer}
      >
        {jerseyNumbers.map((jersey) => (
          <TouchableOpacity
            key={jersey.number}
            style={[
              styles.numberOption,
              selectedNumber === jersey.number && styles.selectedNumberOption
            ]}
            onPress={() => setSelectedNumber(jersey.number)}
          >
            <Text style={[
              styles.numberText,
              selectedNumber === jersey.number && styles.selectedNumberText
            ]}>
              {jersey.number}
            </Text>
            <Text style={[
              styles.numberDescription,
              selectedNumber === jersey.number && styles.selectedNumberDescription
            ]}>
              {jersey.description}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderColorSelection = () => (
    <View style={styles.contentContainer}>
      <Text style={styles.title}>{onboardingSteps[currentStep].title}</Text>
      <Text style={styles.description}>{onboardingSteps[currentStep].description}</Text>
      
      <ScrollView 
        style={styles.colorScrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.colorContainer}
      >
        {teamColors.map((teamColor) => (
          <TouchableOpacity
            key={teamColor.id}
            style={[
              styles.colorOption,
              selectedColor === teamColor.id && styles.selectedColorOption,
              { borderColor: teamColor.color }
            ]}
            onPress={() => setSelectedColor(teamColor.id)}
          >
            <View 
              style={[
                styles.colorCircle,
                { backgroundColor: teamColor.color }
              ]}
            />
            <View style={styles.colorInfo}>
              <Text style={[
                styles.colorName,
                selectedColor === teamColor.id && styles.selectedColorName
              ]}>
                {teamColor.name}
              </Text>
              <Text style={styles.colorDescription}>
                {teamColor.description}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderPositionSelection = () => (
    <View style={styles.contentContainer}>
      <Text style={styles.title}>{onboardingSteps[currentStep].title}</Text>
      <Text style={styles.description}>{onboardingSteps[currentStep].description}</Text>
      
      <View style={styles.positionContainer}>
        {positions.map((position) => (
          <TouchableOpacity
            key={position.id}
            style={[
              styles.positionOption,
              selectedPosition === position.id && styles.selectedOption
            ]}
            onPress={() => setSelectedPosition(position.id)}
          >
            <Text style={styles.positionIcon}>{position.icon}</Text>
            <Text style={[
              styles.positionText,
              selectedPosition === position.id && styles.selectedText
            ]}>
              {position.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderRegionSelection = () => (
    <View style={styles.contentContainer}>
      <Text style={styles.title}>{onboardingSteps[currentStep].title}</Text>
      <Text style={styles.description}>{onboardingSteps[currentStep].description}</Text>
      
      <ScrollView 
        style={styles.regionScrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.regionContainer}
      >
        {footballRegions.map((region) => (
          <TouchableOpacity
            key={region.id}
            style={[
              styles.regionOption,
              selectedRegion === region.id && styles.selectedRegionOption,
              { borderColor: region.colors.primary }
            ]}
            onPress={() => {
              console.log('Region selected:', region.id);
              setSelectedRegion(region.id);
            }}
          >
            <View style={styles.regionHeader}>
              <Text style={styles.regionFlag}>{region.flag}</Text>
              <View style={styles.regionInfo}>
                <Text style={[
                  styles.regionName,
                  selectedRegion === region.id && styles.selectedRegionText
                ]}>
                  {region.name}
                </Text>
                <Text style={styles.regionShort}>{region.shortName}</Text>
              </View>
              {selectedRegion === region.id && (
                <Ionicons name="checkmark-circle" size={24} color={region.colors.primary} />
              )}
            </View>
            
            <Text style={styles.regionPhilosophy}>
              {region.philosophy}
            </Text>
            
            <View style={styles.regionDetails}>
              <Text style={styles.regionAge}>
                🎯 Positioner från: {region.ageApproach.positionAge} år
              </Text>
              <Text style={styles.regionFocus}>
                ⚽ Fokus: {region.ageApproach.earlyFocus}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderReady = () => {
    const selectedColorData = teamColors.find(c => c.id === selectedColor);
    return (
      <View style={styles.contentContainer}>
        <Text style={styles.welcomeEmoji}>🎉</Text>
        <Text style={styles.title}>{onboardingSteps[currentStep].title}</Text>
        <Text style={styles.description}>
          Perfekt! Du är {selectedAge} år, spelar med nummer {selectedNumber} i {selectedColorData?.name.toLowerCase()}, 
          spelar {positions.find(p => p.id === selectedPosition)?.label.toLowerCase()}, och följer {footballRegions.find(r => r.id === selectedRegion)?.shortName} fotbollsfilosofi.
        </Text>
        <Text style={styles.description}>
          {onboardingSteps[currentStep].description}
        </Text>
      </View>
    );
  };

  const renderCurrentStep = () => {
    switch (onboardingSteps[currentStep].component) {
      case 'welcome': return renderWelcome();
      case 'age': return renderAgeSelection();
      case 'number': return renderNumberSelection();
      case 'color': return renderColorSelection();
      case 'position': return renderPositionSelection();
      case 'region': return renderRegionSelection();
      case 'ready': return renderReady();
      default: return renderWelcome();
    }
  };

  return (
    <LinearGradient
      colors={PremiumTheme.gradients.background}
      style={styles.container}
    >
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {renderCurrentStep()}
        
        <View style={styles.bottomContainer}>
          <View style={styles.progressContainer}>
            {onboardingSteps.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.progressDot,
                  index === currentStep && styles.activeDot
                ]}
              />
            ))}
          </View>
          
          <TouchableOpacity
            style={[
              styles.nextButton,
              !canProceed() && styles.disabledButton
            ]}
            onPress={() => {
              console.log('Next button pressed');
              nextStep();
            }}
            disabled={!canProceed()}
            activeOpacity={0.7}
          >
            <Text style={styles.nextButtonText}>
              {currentStep === onboardingSteps.length - 1 ? 'Börja spela!' : 'Nästa'}
            </Text>
            <Text style={styles.nextIcon}>→</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  contentContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    maxHeight: '80%', // Ensure bottom button is visible
  },
  welcomeEmoji: {
    fontSize: 48,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: PremiumTheme.text.primary,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: PremiumTheme.accent,
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: '600',
  },
  description: {
    fontSize: 16,
    color: PremiumTheme.text.secondary,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  featuresContainer: {
    marginTop: 20,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PremiumTheme.ui.card,
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
    width: width * 0.7,
    borderWidth: 1,
    borderColor: PremiumTheme.ui.cardBorder,
  },
  featureEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  featureText: {
    color: PremiumTheme.text.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  ageContainer: {
    marginTop: 20,
  },
  ageOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    width: width * 0.6,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderColor: '#fff',
  },
  ageText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  selectedText: {
    color: '#fff',
  },
  positionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 20,
  },
  positionOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 20,
    borderRadius: 15,
    margin: 10,
    width: (width - 80) / 2,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  positionIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  positionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  bottomContainer: {
    paddingBottom: 40,
    paddingTop: 20,
    backgroundColor: 'transparent',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 30,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 5,
  },
  activeDot: {
    backgroundColor: '#fff',
  },
  nextButton: {
    backgroundColor: PremiumTheme.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 25,
    marginHorizontal: 20,
    ...PremiumTheme.shadows.medium,
  },
  disabledButton: {
    backgroundColor: PremiumTheme.text.disabled,
    opacity: 0.5,
  },
  nextButtonText: {
    color: PremiumTheme.text.inverse,
    fontSize: 18,
    fontWeight: 'bold',
  },
  nextIcon: {
    marginLeft: 10,
    color: PremiumTheme.text.inverse,
    fontSize: 18,
    fontWeight: 'bold',
  },
  
  // Number Selection Styles
  numberScrollView: {
    width: '100%',
    maxHeight: '100%',
  },
  numberContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  numberOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 15,
    padding: 15,
    margin: 8,
    width: (width - 80) / 3,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedNumberOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderColor: '#fff',
    borderWidth: 3,
  },
  numberText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  selectedNumberText: {
    color: '#fff',
  },
  numberDescription: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 5,
  },
  selectedNumberDescription: {
    color: '#fff',
  },

  // Color Selection Styles
  colorScrollView: {
    width: '100%',
    maxHeight: '100%',
  },
  colorContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  colorOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    padding: 15,
    marginVertical: 8,
    borderWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedColorOption: {
    backgroundColor: 'rgba(255, 255, 255, 1)',
    borderWidth: 4,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  colorCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
    borderWidth: 2,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  colorInfo: {
    flex: 1,
  },
  colorName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  selectedColorName: {
    color: '#007AFF',
  },
  colorDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    marginTop: 2,
  },
  
  // Region Selection Styles
  regionScrollView: {
    width: '100%',
    maxHeight: '100%',
  },
  regionContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  regionOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    padding: 15,
    marginVertical: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedRegionOption: {
    backgroundColor: 'rgba(255, 255, 255, 1)',
    borderWidth: 3,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  regionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  regionFlag: {
    fontSize: 28,
    marginRight: 12,
  },
  regionInfo: {
    flex: 1,
  },
  regionName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  selectedRegionText: {
    color: '#007AFF',
  },
  regionShort: {
    fontSize: 14,
    color: '#7F8C8D',
    fontStyle: 'italic',
  },
  regionPhilosophy: {
    fontSize: 14,
    color: '#34495E',
    lineHeight: 20,
    marginBottom: 10,
    fontWeight: '500',
  },
  regionDetails: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(52, 73, 94, 0.1)',
    paddingTop: 10,
  },
  regionAge: {
    fontSize: 12,
    color: '#7F8C8D',
    marginBottom: 2,
  },
  regionFocus: {
    fontSize: 12,
    color: '#7F8C8D',
  },
});

export default OnboardingScreen;