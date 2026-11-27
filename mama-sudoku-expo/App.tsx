import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initMobileAds } from './src/ads/adsService';
import { AdBannerSlot } from './src/components/AdBannerSlot';
import { IapBootstrap } from './src/components/IapBootstrap';
import type { RootStackParamList } from './src/navigation/types';
import { CasualPlayScreen } from './src/screens/CasualPlayScreen';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { MonthCalendarScreen } from './src/screens/MonthCalendarScreen';
import { AppProvider, useApp } from './src/state/AppContext';
import { isExpoGo } from './src/utils/expoEnv';

const Stack = createNativeStackNavigator<RootStackParamList>();

function Root() {
  const { ready, darkMode, colors } = useApp();

  useEffect(() => {
    if (!ready || isExpoGo) return;
    void initMobileAds();
  }, [ready]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const navTheme = {
    ...(darkMode ? DarkTheme : DefaultTheme),
    colors: {
      ...(darkMode ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.bg,
      card: colors.surface,
      text: colors.ink,
      primary: colors.accent,
      border: colors.gridLine,
    },
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <IapBootstrap />
      <NavigationContainer theme={navTheme}>
        <StatusBar style={darkMode ? 'light' : 'dark'} />
        <View style={{ flex: 1 }}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="CasualPlay" component={CasualPlayScreen} />
            <Stack.Screen name="Favorites" component={FavoritesScreen} />
            <Stack.Screen name="MonthCalendar" component={MonthCalendarScreen} />
            <Stack.Screen name="Game" component={GameScreen} />
          </Stack.Navigator>
        </View>
        <AdBannerSlot />
      </NavigationContainer>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Root />
      </AppProvider>
    </SafeAreaProvider>
  );
}
