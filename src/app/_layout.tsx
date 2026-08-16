import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { colors } from '@/constants/theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.ink },
          headerTintColor: colors.textOnDark,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Inspeção Técnica' }} />
        <Stack.Screen name="inspection/new" options={{ title: 'Nova inspeção' }} />
        <Stack.Screen
          name="inspection/[id]/index"
          options={{ title: 'Inspeção em andamento' }}
        />
        <Stack.Screen name="inspection/[id]/add-item" options={{ title: 'Novo item' }} />
        <Stack.Screen
          name="inspection/[id]/item/[itemId]/index"
          options={{ title: 'Detalhes do item' }}
        />
        <Stack.Screen
          name="inspection/[id]/item/[itemId]/edit"
          options={{ title: 'Editar item' }}
        />
        <Stack.Screen
          name="inspection/[id]/report"
          options={{ title: 'Relatório', presentation: 'modal' }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}
