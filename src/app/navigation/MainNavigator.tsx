import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DebateListScreen } from '../../features/debates/screens/DebateListScreen';
import { DebateDetailScreen } from '../../features/debates/screens/DebateDetailScreen';
import { CreateDebateScreen } from '../../features/debates/screens/CreateDebateScreen';
import { LiveDebateScreen } from '../../features/debates/screens/LiveDebateScreen';
import { ProfileScreen } from '../../features/profile/screens/ProfileScreen';
import { MainTabParamList, DebateStackParamList } from '../../types/navigation';
import { colors, typography } from '../../shared/styles/theme';

const Tab = createBottomTabNavigator<MainTabParamList>();
const DebateStack = createNativeStackNavigator<DebateStackParamList>();

function DebateStackNavigator() {
  return (
    <DebateStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontSize: typography.h3.fontSize,
          fontWeight: typography.h3.fontWeight,
          color: colors.text,
        },
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <DebateStack.Screen
        name="DebateList"
        component={DebateListScreen}
        options={{ headerShown: false }}
      />
      <DebateStack.Screen
        name="DebateDetail"
        component={DebateDetailScreen}
        options={{ title: 'Debate' }}
      />
      <DebateStack.Screen
        name="CreateDebate"
        component={CreateDebateScreen}
        options={{ title: 'New Debate' }}
      />
      <DebateStack.Screen
        name="LiveDebate"
        component={LiveDebateScreen}
        options={{
          headerShown: false,
          orientation: 'portrait',
        }}
      />
    </DebateStack.Navigator>
  );
}

export function MainNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Debates"
        component={DebateStackNavigator}
        options={{
          tabBarLabel: 'Debates',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}
