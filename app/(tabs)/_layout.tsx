import { FontAwesome } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

// You can remove these if you are not using them for other purposes in this file.
// import { Colors } from '@/constants/theme';
// import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  // We don't need the colorScheme for a fixed color, so it can be removed.
  // const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        // 1. FIX: Set the active tab color to your desired hex code.
        tabBarActiveTintColor: '#24426B',

        // 2. (Optional but Recommended) Set a color for inactive tabs.
        tabBarInactiveTintColor: 'gray',
        
        headerShown: false,
      }}>
      <Tabs.Screen
        // Remember: The `name` must match the file name (e.g., `chatMode.tsx`)
        name="chatMode"
        options={{
          title: 'Chat',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="comments" color={color} />,
        }}
      />
      <Tabs.Screen
        // Remember: The `name` must match the file name (e.g., `tavernMode.tsx`)
        name="tavernMode"
        options={{
          title: 'Tavern Mode',
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="users" color={color} />,
        }}
      />
    </Tabs>
  );
}
