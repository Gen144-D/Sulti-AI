import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, ActivityIndicator } from 'react-native';

import { useAuth } from '../store/AuthContext';
import { colors } from './theme';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import HomeScreen from '../screens/HomeScreen';
import ChatScreen from '../screens/ChatScreen';
import ChatListScreen from '../screens/ChatListScreen';
import LessonsScreen from '../screens/LessonsScreen';
import LessonDetailScreen from '../screens/LessonDetailScreen';
import QuizScreen from '../screens/QuizScreen';
import PronunciationScreen from '../screens/PronunciationScreen';
import TranslationScreen from '../screens/TranslationScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ReviewScreen from '../screens/ReviewScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Home: '🏠',
    Chat: '💬',
    Lessons: '📚',
    Translate: '🌐',
    Progress: '📊',
  };
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 22 }}>{icons[label] || '📖'}</Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => <TabIcon label={route.name} focused={focused} />,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: 4,
          height: 60,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '600' },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'SultiAI' }} />
      <Tab.Screen name="Chat" component={ChatListScreen} options={{ title: 'Conversations' }} />
      <Tab.Screen name="Lessons" component={LessonsScreen} options={{ title: 'Lessons' }} />
      <Tab.Screen name="Translate" component={TranslationScreen} options={{ title: 'Translate' }} />
      <Tab.Screen name="Progress" component={ProgressScreen} options={{ title: 'My Progress' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '600' },
        }}
      >
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Sign In' }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Sign Up' }} />
          </>
        ) : !user.onboarding_completed ? (
          <>
            <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ title: 'Proficiency Test', headerBackVisible: false }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="ChatRoom" component={ChatScreen} options={{ title: 'Chat' }} />
            <Stack.Screen name="LessonDetail" component={LessonDetailScreen as any} options={{ title: 'Lesson' }} />
            <Stack.Screen name="Quiz" component={QuizScreen as any} options={{ title: 'Quiz' }} />
            <Stack.Screen name="Pronunciation" component={PronunciationScreen} options={{ title: 'Pronunciation' }} />
            <Stack.Screen name="Review" component={ReviewScreen} options={{ title: 'Review Cards' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
