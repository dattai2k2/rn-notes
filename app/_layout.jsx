import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ensurePermission } from '../src/notify';

export default function RootLayout() {
+  useEffect(() => { ensurePermission(); }, []);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerTitleAlign: 'center' }}>
        <Stack.Screen name="index" options={{ title: 'Ghi chú' }} />
        <Stack.Screen name="edit" options={{ title: 'Soạn ghi chú' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
