import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Image,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeContext';

interface Activity {
  id: string;
  title: string;
  date: string;
  type: 'Event' | 'Match';
  icon?: string;
}

interface ActivitiesListProps {
  activities: Activity[];
  initiallyExpanded?: boolean;
  showToggleButton?: boolean; // Defaults to true
  containerStyle?: ViewStyle;
}

export default function ActivitiesList({
  activities,
  initiallyExpanded = true,
  showToggleButton = true,
  containerStyle,
}: ActivitiesListProps) {
  const { primaryColor } = useTheme();
  const [isExpanded, setIsExpanded] = useState(initiallyExpanded);
  const [animation] = useState(new Animated.Value(initiallyExpanded ? 1 : 0));
  const [rotateAnimation] = useState(new Animated.Value(initiallyExpanded ? 1 : 0));

  const toggleExpand = () => {
    const toValue = isExpanded ? 0 : 1;

    Animated.parallel([
      Animated.timing(animation, {
        toValue,
        duration: 300,
        easing: Easing.ease,
        useNativeDriver: false,
      }),
      Animated.timing(rotateAnimation, {
        toValue,
        duration: 300,
        easing: Easing.ease,
        useNativeDriver: true,
      }),
    ]).start();

    setIsExpanded(!isExpanded);
  };

  const spin = rotateAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const maxHeight = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, activities.length * 52 + (activities.length - 1) * 8],
  });

  const opacity = animation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  const getBadgeColor = (type: 'Event' | 'Match') => {
    return type === 'Event' ? '#F0B100' : '#10A949';
  };

  const getIconBackground = (type: 'Event' | 'Match') => {
    return type === 'Event' ? '#FEF9C2' : '#DBFDE7';
  };

  return (
    <View style={[styles.container, !showToggleButton && styles.containerNoToggle, containerStyle]}>
      {/* Toggle Button - Only shown when showToggleButton is true */}
      {showToggleButton && (
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={toggleExpand}
          activeOpacity={0.7}
        >
          <Text style={[styles.toggleText, { color: primaryColor }]}>
            {isExpanded ? 'Hide Activities' : 'View Activities'}
          </Text>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <Ionicons name="chevron-down" size={20} color={primaryColor} />
          </Animated.View>
        </TouchableOpacity>
      )}

      {/* Activities List */}
      <Animated.View style={[styles.listContainer, !showToggleButton && styles.listContainerVisible, { maxHeight: showToggleButton ? maxHeight : undefined, opacity: showToggleButton ? opacity : 1 }]}>
        {activities.map((activity, index) => (
          <View
            key={activity.id}
            style={[
              styles.activityItem,
              index !== activities.length - 1 && styles.activityItemMargin,
            ]}
          >
            <LinearGradient
              colors={['#FAF5FF', '#EFF6FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientBackground}
            >
              <View style={styles.contentRow}>
                {/* Icon */}
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: getIconBackground(activity.type) },
                  ]}
                >
                  {activity.icon ? (
                    <Image source={{ uri: activity.icon }} style={styles.icon} />
                  ) : (
                    <Ionicons
                      name={activity.type === 'Event' ? 'calendar' : 'football'}
                      size={16}
                      color={activity.type === 'Event' ? '#D08700' : '#1BCC5D'}
                    />
                  )}
                </View>

                {/* Text Content */}
                <View style={styles.textContainer}>
                  <Text style={styles.title}>{activity.title}</Text>
                  <Text style={styles.date}>{activity.date}</Text>
                </View>
              </View>

              {/* Badge */}
              <View
                style={[
                  styles.badge,
                  { backgroundColor: getBadgeColor(activity.type) },
                ]}
              >
                <Text style={styles.badgeText}>{activity.type}</Text>
              </View>
            </LinearGradient>
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    paddingTop: 8,
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: '#D5DDE2',
  },
  containerNoToggle: {
    borderTopWidth: 0,
    paddingTop: 0,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  toggleText: {
    fontFamily: 'InstrumentSans_600SemiBold',
    fontSize: 14,
    lineHeight: 17,
    color: '#22292F',
    textAlign: 'center',
  },
  listContainer: {
    overflow: 'hidden',
    marginTop: 8,
  },
  listContainerVisible: {
    overflow: 'visible',
    marginTop: 0,
  },
  activityItem: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D5DDE2',
    overflow: 'hidden',
  },
  activityItemMargin: {
    marginBottom: 8,
  },
  gradientBackground: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    gap: 10,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
  },
  textContainer: {
    gap: 2,
  },
  title: {
    fontFamily: 'InstrumentSans_700Bold',
    fontSize: 13,
    lineHeight: 16,
    color: '#22292F',
  },
  date: {
    fontFamily: 'InstrumentSans_600SemiBold',
    fontSize: 12,
    lineHeight: 15,
    color: '#668091',
  },
  badge: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 99999,
    height: 20,
  },
  badgeText: {
    fontFamily: 'InstrumentSans_400Regular',
    fontSize: 10,
    lineHeight: 12,
    color: '#FFFFFF',
    textAlign: 'center',
  },
});
