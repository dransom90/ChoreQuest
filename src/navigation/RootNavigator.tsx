import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';
import AuthScreen from '../screens/AuthScreen';
import HomeScreen from '../screens/HomeScreen';
import NewTaskScreen from '../screens/NewTaskScreen';
import StepReviewScreen from '../screens/StepReviewScreen';
import FocusScreen from '../screens/FocusScreen';
import RecurringTasksScreen from '../screens/RecurringTasksScreen';
import { DraftStep, Recurrence } from '../types';

export type RootStackParamList = {
  Auth: undefined;
  Home: undefined;
  NewTask: undefined;
  StepReview: { title: string; contextNote: string; steps: DraftStep[]; recurrence: Recurrence };
  Focus: { taskId: string; pickedRandomly?: boolean };
  Recurring: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '600' },
        }}
      >
        {!session ? (
          <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="NewTask" component={NewTaskScreen} options={{ title: 'New task' }} />
            <Stack.Screen
              name="StepReview"
              component={StepReviewScreen}
              options={{ title: 'Review steps' }}
            />
            <Stack.Screen name="Focus" component={FocusScreen} options={{ title: '' }} />
            <Stack.Screen
              name="Recurring"
              component={RecurringTasksScreen}
              options={{ title: 'Recurring chores' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
