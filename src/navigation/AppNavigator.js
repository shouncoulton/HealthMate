import React from 'react';

import { Pressable } from 'react-native';

import {
  NavigationContainer,
} from '@react-navigation/native';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';

import RecordFormScreen from '../screens/RecordFormScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ReportsScreen from '../screens/ReportsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const Stack = createNativeStackNavigator();

const COLORS = {
  primary: '#1E6FD9',
  muted: '#8993A3',
  background: '#F4F6FA',
  card: '#FFFFFF',
  text: '#14181F',
  border: '#D9DEE6',
};

const TAB_ICONS = {
  Home: 'home',
  History: 'time',
  Reports: 'bar-chart',
  Settings: 'settings',
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ navigation, route }) => ({
        headerTitleAlign: 'center',

        headerStyle: {
          backgroundColor: COLORS.card,
        },

        headerTitleStyle: {
          color: COLORS.text,
          fontWeight: 'bold',
        },

        tabBarActiveTintColor: COLORS.primary,

        tabBarInactiveTintColor: COLORS.muted,

        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 5,
          backgroundColor: COLORS.card,
          borderTopColor: COLORS.border,
        },

        tabBarIcon: ({
          focused,
          color,
          size,
        }) => {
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

        headerRight:
          route.name === 'Home' ||
          route.name === 'History'
            ? () => (
                <Pressable
                  onPress={() =>
                    navigation.navigate('RecordForm')
                  }
                  style={{ marginRight: 16 }}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Add health record"
                >
                  <Ionicons
                    name="add-circle"
                    size={32}
                    color={COLORS.primary}
                  />
                </Pressable>
              )
            : undefined,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Today' }}
      />

      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ title: 'History' }}
      />

      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{ title: 'Reports' }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.card,
          },

          headerTintColor: COLORS.text,

          headerTitleAlign: 'center',

          contentStyle: {
            backgroundColor: COLORS.background,
          },
        }}
      >
        <Stack.Screen
          name="Tabs"
          component={Tabs}
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="RecordForm"
          component={RecordFormScreen}
          options={({ route }) => ({
            title: route.params?.record
              ? 'Edit record'
              : 'Add record',
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
