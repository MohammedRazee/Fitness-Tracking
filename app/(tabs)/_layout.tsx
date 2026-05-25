/**
 * app/(tabs)/_layout.tsx — Bottom tab navigator.
 * Placeholder tab bar; screens will be implemented in subsequent steps.
 */

import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface TabConfig {
  name: string;
  title: string;
  icon: IoniconsName;
  iconFocused: IoniconsName;
}

const TABS: TabConfig[] = [
  { name: 'index',    title: 'Today',    icon: 'today-outline',    iconFocused: 'today'        },
  { name: 'routines', title: 'Routines', icon: 'list-outline',     iconFocused: 'list'         },
  { name: 'history',  title: 'History',  icon: 'time-outline',     iconFocused: 'time'         },
  { name: 'coach',    title: 'Coach',    icon: 'chatbubble-outline',iconFocused: 'chatbubble'   },
  { name: 'settings', title: 'Settings', icon: 'settings-outline', iconFocused: 'settings'     },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#4FC3F7',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: { backgroundColor: '#1A1A1A', borderTopColor: '#2A2A2A' },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={focused ? tab.iconFocused : tab.icon}
                size={size}
                color={color}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
