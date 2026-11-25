import React from 'react';
import { NavigationContainer } from '@react-navigation/native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import PlaceholderScreen from '../screens/PlaceholderScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home: 'home',
  History: 'time',
  Reports: 'bar-chart',
  Settings: 'settings',
};

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerTitleAlign: 'center',

          headerStyle: {
            backgroundColor: '#FFFFFF',
          },

          headerTitleStyle: {
            fontWeight: 'bold',
          },

          tabBarActiveTintColor: '#1E6FD9',
          tabBarInactiveTintColor: '#8993A3',

          tabBarStyle: {
            height: 65,
            paddingBottom: 8,
            paddingTop: 5,
          },

          tabBarIcon: ({ focused, color, size }) => {
            const icon = TAB_ICONS[route.name];

            return (
              <Ionicons
                name={
                  focused
                    ? icon
                    : `${icon}-outline`
                }
                size={size}
                color={color}
              />
            );
          },
        })}
      >
        <Tab.Screen
          name="Home"
          component={PlaceholderScreen}
          options={{ title: 'Today' }}
        />

        <Tab.Screen
          name="History"
          component={PlaceholderScreen}
        />

        <Tab.Screen
          name="Reports"
          component={PlaceholderScreen}
        />

        <Tab.Screen
          name="Settings"
          component={PlaceholderScreen}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
