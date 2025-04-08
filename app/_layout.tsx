import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import '@/global.css';

export default function RootLayout() {
  useFrameworkReady();

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="(protected)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
        <Stack.Screen name="profile/[id]" options={{ headerShown: false ,headerTitle:""}} />
        <Stack.Screen name='revenue' options={ {headerShown :false ,headerTitle:""}}/>
        <Stack.Screen name='ExpenseScreen' options={ {headerShown :false ,headerTitle:""}}/>
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
