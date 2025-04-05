import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  FlatList, 
  Dimensions,
  Animated,
  Easing
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Color palette
const COLORS = {
  background: "#121212",       // Primary Background
  cardBg: "#1E1E1E",           // Card background (gray)
  inputBg: "#2C2C2C",          // Input background
  border: "#333333",           // Dividers/Borders
  textPrimary: "#FFFFFF",      // Primary Text
  textSecondary: "#AAAAAA",    // Secondary Text
  textTertiary: "#777777",     // Tertiary Text for less important items
  dueBadge: "#FFB74D",         // Yellow for due members
  expiringBadge: "#EF5350",    // Red for expiring members
  activeBadge: "#4CAF50",      // Green for active members
  accent: "#4CAF50",           // Green accent
  buttonText: "#121212",       // Dark text for better contrast on bright backgrounds
  idBadgeBg: "#2C2C2C",        // Dark background for gym ID
  idBadgeText: "#FFFFFF",      // White text for gym ID
};

// Plans for gym owners with WhatsApp messaging features
const plans = [
  { 
    id: '1', 
    duration: '1 month', 
    total: '₹599', 
    monthly: '₹599/month', 
    savings: '', 
    color: '#3b82f6',
    features: [
      'Send payment reminders',
      'Up to 100 messages/month',
      'Basic message templates',
      'Manual message sending',
      'Individual & group messaging'
    ],
    messageLimit: '100/month',
    automationLevel: 'Basic',
    limitations: 'No automated scheduling'
  },
  { 
    id: '2', 
    duration: '6 months', 
    total: '₹3299', 
    monthly: '₹549/month', 
    savings: '₹295', 
    color: '#8b5cf6',
    features: [
      'Send payment & class reminders',
      'Up to 500 messages/month',
      'Advanced message templates',
      'Basic scheduling',
      'Read receipts tracking',
      'Quick reply management'
    ],
    messageLimit: '500/month',
    automationLevel: 'Advanced',
    limitations: 'Limited message personalization'
  },
  { 
    id: '3', 
    duration: '12 months', 
    total: '₹5999', 
    monthly: '₹499/month', 
    savings: '₹1189', 
    color: '#10b981',
    features: [
      'Unlimited messages',
      'Full automation & scheduling',
      'Custom message templates',
      'Personalized messages',
      'Bulk messaging with targeting',
      'Complete analytics & reports',
      'Multi-admin access'
    ],
    messageLimit: 'Unlimited',
    automationLevel: 'Premium',
    limitations: 'Premium support costs extra'
  }
];

const { width } = Dimensions.get('window');

const PlansScreen = () => {
  const [selectedPlan, setSelectedPlan] = useState(null);
  
  // Animation values
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(50)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const buttonY = useRef(new Animated.Value(100)).current;
  
  // Animation references for each card
  const cardAnimations = useRef({
    '1': {
      scale: new Animated.Value(1),
      translateY: new Animated.Value(30),
      opacity: new Animated.Value(0)
    },
    '2': {
      scale: new Animated.Value(1),
      translateY: new Animated.Value(30),
      opacity: new Animated.Value(0)
    },
    '3': {
      scale: new Animated.Value(1),
      translateY: new Animated.Value(30),
      opacity: new Animated.Value(0)
    }
  }).current;

  // Animate when component mounts
  useEffect(() => {
    // Animate header fade in
    Animated.timing(fadeIn, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Animate header slide up
    Animated.timing(slideUp, {
      toValue: 0,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Animate button slide up
    Animated.timing(buttonY, {
      toValue: 0,
      duration: 800,
      delay: 200,
      useNativeDriver: true,
    }).start();

    // Staggered animation for cards
    plans.forEach((plan, index) => {
      Animated.sequence([
        Animated.delay(300 + (index * 150)),
        Animated.parallel([
          Animated.timing(cardAnimations[plan.id].opacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(cardAnimations[plan.id].translateY, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          })
        ])
      ]).start();
    });
  }, []);

  // Effect for selection animation
  useEffect(() => {
    if (selectedPlan) {
      Animated.sequence([
        Animated.timing(cardAnimations[selectedPlan].scale, {
          toValue: 1.05,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(cardAnimations[selectedPlan].scale, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
          easing: Easing.bounce,
        })
      ]).start();

      // Animate button scale down and up
      Animated.sequence([
        Animated.timing(buttonScale, {
          toValue: 0.95,
          duration: 100,
          useNativeDriver: true,
          easing: Easing.out(Easing.ease),
        }),
        Animated.timing(buttonScale, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
          easing: Easing.bounce,
        })
      ]).start();
    }
  }, [selectedPlan]);

  // Handle plan selection
  const handleSelectPlan = (id) => {
    setSelectedPlan(id);
  };

  // Function to handle the "Get Started" action
  const handleGetStarted = () => {
    // Scale button animation
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.90,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScale, {
        toValue: 1.05,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      })
    ]).start();

    // Add your logic here for what happens when the user proceeds with the selected plan
    console.log('Proceeding with plan:', selectedPlan);
    // You could navigate to another screen, make an API call, etc.
  };

  const renderPlan = ({ item }) => {
    const isSelected = selectedPlan === item.id;
    
    // Create animated style for the card
    const animatedCardStyle = {
      opacity: cardAnimations[item.id].opacity,
      transform: [
        { translateY: cardAnimations[item.id].translateY },
        { scale: cardAnimations[item.id].scale }
      ]
    };
    
    return (
      <Animated.View style={[animatedCardStyle]}>
        <TouchableOpacity 
          style={[
            styles.card, 
            isSelected && { borderColor: item.color, borderWidth: 2 }
          ]}
          onPress={() => handleSelectPlan(item.id)}
          activeOpacity={0.9}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.title, { color: item.color }]}>{item.duration}</Text>
            {item.savings ? (
              <View style={[styles.savingsPill, { backgroundColor: item.color + '20' }]}>
                <Text style={[styles.savingsText, { color: item.color }]}>Save {item.savings}</Text>
              </View>
            ) : null}
          </View>
          
          <View style={styles.priceContainer}>
            <Text style={styles.price}>{item.total}</Text>
            <Text style={styles.detail}>{item.monthly}</Text>
          </View>

          <View style={styles.planInfoContainer}>
            <View style={styles.planInfoRow}>
              <View style={styles.planInfoItem}>
                <MaterialCommunityIcons name="message-text" size={16} color={item.color} />
                <Text style={styles.planInfoLabel}>Messages</Text>
                <Text style={styles.planInfoValue}>{item.messageLimit}</Text>
              </View>
              <View style={styles.planInfoItem}>
                <MaterialCommunityIcons name="robot" size={16} color={item.color} />
                <Text style={styles.planInfoLabel}>Automation</Text>
                <Text style={styles.planInfoValue}>{item.automationLevel}</Text>
              </View>
            </View>
          </View>

          <View style={styles.featuresContainer}>
            {item.features.map((feature, index) => (
              <View key={index} style={styles.featureRow}>
                <MaterialCommunityIcons name="check-circle" size={16} color={item.color} style={styles.featureIcon} />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
            
            <View style={styles.limitationRow}>
              <MaterialCommunityIcons name="information" size={16} color={COLORS.textTertiary} style={styles.featureIcon} />
              <Text style={styles.limitationText}>{item.limitations}</Text>
            </View>
          </View>

          {isSelected && (
            <Animated.View 
              style={[
                styles.selectedIndicator,
                {opacity: isSelected ? 1 : 0}
              ]}
            >
              <MaterialCommunityIcons name="check-circle" size={22} color={item.color} />
              <Text style={[styles.selectedText, {color: item.color}]}>Selected</Text>
            </Animated.View>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  // Get color for the Get Started button based on selected plan
  const getButtonColor = () => {
    if (!selectedPlan) return COLORS.textTertiary; // Gray when no plan selected
    const plan = plans.find(p => p.id === selectedPlan);
    return plan ? plan.color : COLORS.textTertiary;
  };

  const currentDate = "2025-04-05 11:01:58"; // Using the exact timestamp provided
  const username = "sri-ganeshk"; // Using the exact username provided

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View 
        style={[
          styles.header,
          { opacity: fadeIn, transform: [{ translateY: slideUp }] }
        ]}
      >
        <Text style={styles.headerTitle}>WhatsApp Messaging</Text>
        <Text style={styles.headerSubtitle}>Choose a plan to manage member communications</Text>
      </Animated.View>

      <FlatList
        data={plans}
        renderItem={renderPlan}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
      
      {/* Single Get Started button at the bottom */}
      <Animated.View 
        style={[
          styles.buttonContainer,
          { transform: [{ translateY: buttonY }] }
        ]}
      >
        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <TouchableOpacity 
            style={[
              styles.getStartedButton, 
              { backgroundColor: getButtonColor(), opacity: selectedPlan ? 1 : 0.6 }
            ]}
            onPress={handleGetStarted}
            disabled={!selectedPlan}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="whatsapp" size={18} color={COLORS.buttonText} />
            <Text style={styles.buttonText}> ACTIVATE MESSAGING</Text>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.timestamp}>Last updated: {currentDate}</Text>
        <Text style={styles.userInfo}>@{username}</Text>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  list: {
    padding: 16,
    paddingBottom: 100, // Add padding to make space for the button
  },
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  priceContainer: {
    marginBottom: 16,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  detail: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  savingsPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  savingsText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  planInfoContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: COLORS.inputBg,
    borderRadius: 10,
  },
  planInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  planInfoItem: {
    alignItems: 'center',
    flex: 1,
  },
  planInfoLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  planInfoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  featuresContainer: {
    marginBottom: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  featureIcon: {
    marginRight: 8,
  },
  featureText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    flex: 1,
  },
  limitationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.border,
  },
  limitationText: {
    fontSize: 13,
    color: COLORS.textTertiary,
    fontStyle: 'italic',
    flex: 1,
  },
  selectedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    justifyContent: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },
  selectedText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  getStartedButton: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: COLORS.buttonText,
    fontWeight: 'bold',
    fontSize: 16,
  },
  timestamp: {
    color: COLORS.textTertiary,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
  },
  userInfo: {
    color: COLORS.textTertiary,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
  }
});

export default PlansScreen;