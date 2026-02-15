# Portal Integration Examples

Quick examples of how to use the portal integration in different screens.

---

## Example 1: Display Announcements

### HomeScreen.tsx

```typescript
import React, { useEffect } from 'react';
import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { useData } from '../services/DataContext';

export default function HomeScreen() {
  const {
    announcements,
    isLoadingAnnouncements,
    errorAnnouncements,
    syncAllData,
  } = useData();

  // Sync when screen loads
  useEffect(() => {
    syncAllData();
  }, []);

  if (isLoadingAnnouncements) {
    return <ActivityIndicator size="large" />;
  }

  if (errorAnnouncements) {
    return <Text>Error: {errorAnnouncements}</Text>;
  }

  return (
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold', margin: 16 }}>
        Latest Announcements
      </Text>

      <FlatList
        data={announcements}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ padding: 12, borderBottomWidth: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
              {item.title}
            </Text>
            <Text style={{ marginTop: 8, color: '#666' }}>
              {item.content}
            </Text>
            <Text style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
              By {item.author} • {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
        )}
      />
    </View>
  );
}
```

---

## Example 2: Display Events with RSVP

### EventsScreen.tsx

```typescript
import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  Text,
  ActivityIndicator,
} from 'react-native';
import { useData } from '../services/DataContext';
import apiService from '../services/api';

export default function EventsScreen() {
  const { events, isLoadingEvents, syncAllData } = useData();
  const [rsvpingEventId, setRsvpingEventId] = useState<string | null>(null);

  useEffect(() => {
    syncAllData();
  }, []);

  const handleRSVP = async (eventId: string, attending: boolean) => {
    setRsvpingEventId(eventId);
    try {
      const response = await apiService.rsvpEvent(eventId, attending);
      if (response.success) {
        // Refresh events to show updated RSVP status
        await syncAllData();
      }
    } finally {
      setRsvpingEventId(null);
    }
  };

  if (isLoadingEvents) {
    return <ActivityIndicator size="large" />;
  }

  return (
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold', margin: 16 }}>
        Upcoming Events
      </Text>

      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={{
              padding: 12,
              margin: 8,
              borderRadius: 8,
              backgroundColor: '#f5f5f5',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
              {item.title}
            </Text>

            <Text style={{ marginTop: 4 }}>
              📅 {new Date(item.startDate).toLocaleDateString()}
            </Text>
            <Text>📍 {item.location}</Text>
            <Text>👥 {item.attendees} attending</Text>

            <TouchableOpacity
              onPress={() => handleRSVP(item.id, !item.isAttending)}
              disabled={rsvpingEventId === item.id}
              style={{
                marginTop: 12,
                padding: 8,
                backgroundColor: item.isAttending ? '#ddd' : '#3F52FF',
                borderRadius: 6,
              }}
            >
              <Text
                style={{
                  color: item.isAttending ? '#000' : '#fff',
                  textAlign: 'center',
                  fontWeight: 'bold',
                }}
              >
                {rsvpingEventId === item.id
                  ? 'Loading...'
                  : item.isAttending
                  ? 'Cancel RSVP'
                  : 'RSVP'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}
```

---

## Example 3: Display Notifications with Unread Badge

### ProfileScreen.tsx (Header)

```typescript
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useData } from '../services/DataContext';

export default function ProfileHeaderWithNotifications() {
  const { unreadNotificationCount, notifications } = useData();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Profile</Text>

      {/* Notification Badge */}
      <TouchableOpacity style={{ position: 'relative' }}>
        <Text style={{ fontSize: 20 }}>🔔</Text>
        {unreadNotificationCount > 0 && (
          <View
            style={{
              position: 'absolute',
              top: -4,
              right: -4,
              backgroundColor: '#E22023',
              borderRadius: 10,
              width: 20,
              height: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>
              {unreadNotificationCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}
```

---

## Example 4: Sync on App Focus

### App.tsx

```typescript
import React, { useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useData } from './services/DataContext';
import { DataProvider } from './services/DataContext';
import { useRealtimeUpdates } from './services/useRealtimeUpdates';

function RootNavigator() {
  const { syncAllData } = useData();

  // Sync data when app comes to foreground
  useFocusEffect(
    React.useCallback(() => {
      syncAllData();
    }, [syncAllData])
  );

  // Enable real-time updates
  const { isConnected } = useRealtimeUpdates();

  return (
    // Your navigation here
  );
}

export default function App() {
  return (
    <DataProvider>
      <RootNavigator />
    </DataProvider>
  );
}
```

---

## Example 5: Search & Filter Announcements

### AnnouncementSearchScreen.tsx

```typescript
import React, { useState, useMemo } from 'react';
import {
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Text,
} from 'react-native';
import { useData } from '../services/DataContext';

export default function AnnouncementSearchScreen() {
  const { announcements } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Get unique categories
  const categories = useMemo(() => {
    return [...new Set(announcements.map((a) => a.category))];
  }, [announcements]);

  // Filter announcements
  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((announcement) => {
      const matchesSearch =
        announcement.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        announcement.content.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        !selectedCategory || announcement.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [announcements, searchQuery, selectedCategory]);

  return (
    <View style={{ flex: 1, paddingHorizontal: 16 }}>
      {/* Search Input */}
      <TextInput
        placeholder="Search announcements..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={{
          padding: 12,
          borderWidth: 1,
          borderColor: '#ddd',
          borderRadius: 8,
          marginTop: 16,
          marginBottom: 12,
        }}
      />

      {/* Category Filter */}
      <FlatList
        data={categories}
        keyExtractor={(item) => item}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              setSelectedCategory(item === selectedCategory ? null : item)
            }
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              marginRight: 8,
              borderRadius: 20,
              backgroundColor:
                selectedCategory === item ? '#3F52FF' : '#f0f0f0',
            }}
          >
            <Text
              style={{
                color: selectedCategory === item ? '#fff' : '#000',
                fontWeight: '500',
              }}
            >
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Announcements List */}
      <FlatList
        data={filteredAnnouncements}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ paddingVertical: 12, borderBottomWidth: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: 'bold' }}>
              {item.title}
            </Text>
            <Text style={{ marginTop: 4, color: '#666', fontSize: 12 }}>
              {item.category}
            </Text>
          </View>
        )}
      />
    </View>
  );
}
```

---

## Example 6: Chapter Announcements

### ChapterDetailScreen.tsx

```typescript
import React, { useEffect, useState } from 'react';
import { View, FlatList, Text, ActivityIndicator } from 'react-native';
import { useData } from '../services/DataContext';
import apiService from '../services/api';

export default function ChapterDetailScreen({ route }) {
  const { chapterId } = route.params;
  const { chapters } = useData();
  const [chapterAnnouncements, setChapterAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const chapter = chapters.find((c) => c.id === chapterId);

  useEffect(() => {
    fetchChapterAnnouncements();
  }, [chapterId]);

  const fetchChapterAnnouncements = async () => {
    setLoading(true);
    try {
      const response = await apiService.getChapterAnnouncements(chapterId);
      if (response.success && response.data) {
        setChapterAnnouncements(response.data);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" />;
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 16, backgroundColor: '#f5f5f5' }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold' }}>
          {chapter?.name}
        </Text>
        <Text style={{ marginTop: 4, color: '#666' }}>
          {chapter?.memberCount} members
        </Text>
      </View>

      <Text style={{ fontSize: 16, fontWeight: 'bold', margin: 16 }}>
        Announcements
      </Text>

      <FlatList
        data={chapterAnnouncements}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
            <Text style={{ fontWeight: 'bold' }}>{item.title}</Text>
            <Text style={{ marginTop: 4, color: '#666' }}>
              {item.content}
            </Text>
          </View>
        )}
      />
    </View>
  );
}
```

---

## Example 7: Mark Notification as Read

### NotificationsScreen.tsx

```typescript
import React, { useEffect } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  Text,
  StyleSheet,
} from 'react-native';
import { useData } from '../services/DataContext';

export default function NotificationsScreen() {
  const { notifications, markNotificationAsRead, syncAllData } = useData();

  useEffect(() => {
    syncAllData();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => !item.read && markNotificationAsRead(item.id)}
            style={[
              styles.notificationItem,
              !item.read && styles.unreadNotification,
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: 'bold' }}>{item.title}</Text>
              <Text style={{ marginTop: 4, color: '#666' }}>
                {item.message}
              </Text>
              <Text style={{ marginTop: 4, fontSize: 12, color: '#999' }}>
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>

            {!item.read && (
              <View style={{ width: 8, height: 8, backgroundColor: '#3F52FF' }} />
            )}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  notificationItem: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  unreadNotification: {
    backgroundColor: '#f9f9ff',
  },
});
```

---

## Summary

These examples show how to:
- ✅ Fetch announcements from portal
- ✅ Display events with RSVP
- ✅ Show notification badges
- ✅ Sync on app focus
- ✅ Search and filter
- ✅ Mark notifications as read
- ✅ Lazy load chapter data

Adapt these patterns to your specific screens!
