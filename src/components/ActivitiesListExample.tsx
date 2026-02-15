import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
} from 'react-native';
import ActivitiesList from './ActivitiesList';

// Example activities data
const exampleActivities = [
  {
    id: '1',
    title: 'Networking Night',
    date: 'Mar 5',
    type: 'Event' as const,
  },
  {
    id: '2',
    title: 'Dubai Tech Summit 2026',
    date: 'Mar 15',
    type: 'Event' as const,
  },
  {
    id: '3',
    title: 'Al Ahli vs Al Wasl',
    date: 'Feb 28',
    type: 'Match' as const,
  },
  {
    id: '4',
    title: 'Community Meetup: AI Workshop',
    date: 'Feb 20',
    type: 'Event' as const,
  },
  {
    id: '5',
    title: 'Al Nasr vs Shabab Al Ahli',
    date: 'Mar 10',
    type: 'Match' as const,
  },
];

/**
 * Example usage of ActivitiesList component
 * 
 * Copy this to your screen where you want to use it:
 * 
 * import ActivitiesList from '../components/ActivitiesList';
 * 
 * // In your render:
 * <ActivitiesList 
 *   activities={yourActivitiesData}
 *   initiallyExpanded={true}  // optional, defaults to true
 * />
 */
export default function ActivitiesListExample() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Example usage */}
        <ActivitiesList 
          activities={exampleActivities}
          initiallyExpanded={true}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 16,
  },
});
