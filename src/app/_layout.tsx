import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { PrototypeProvider } from '../prototype/PrototypeProvider';
import { colors } from '../theme';

export const unstable_settings = { initialRouteName: '(tabs)' };

export default function RootLayout() {
  const [loaded, error] = useFonts({
    InterRegular: require('../../assets/fonts/Inter-Regular.ttf'),
    InterMedium: require('../../assets/fonts/Inter-Medium.ttf'),
    InterSemibold: require('../../assets/fonts/Inter-Semibold.ttf'),
    InterBold: require('../../assets/fonts/Inter-Bold.ttf'),
    InterDisplayBold: require('../../assets/fonts/InterDisplay-Bold.otf'),
    InterDisplaySemibold: require('../../assets/fonts/InterDisplay-SemiBold.otf'),
  });
  return (
    <SafeAreaProvider>
      <KeyboardProvider>
      <StatusBar style="light" />
      {loaded || error ? <ThemeProvider value={{ ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.background, card: colors.background } }}>
        <PrototypeProvider>
          <View style={{ flex: 1, backgroundColor: colors.background }}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="review-sale" options={{ animation: 'slide_from_right' }} />
            </Stack>
          </View>
        </PrototypeProvider>
      </ThemeProvider> : <View style={{ flex: 1, backgroundColor: colors.background }} />}
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}
