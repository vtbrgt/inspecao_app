import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getErrorMessage } from '@/api/client';
import { deleteInspection, listInspections } from '@/api/inspections';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { InspectionCard } from '@/components/InspectionCard';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';
import type { Inspection, InspectionWithItems } from '@/types';

export default function HomeScreen() {
  const [inspections, setInspections] = useState<InspectionWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await listInspections();
      setInspections(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function handleOpen(inspection: Inspection) {
    if (inspection.status === 'finalizada') {
      router.push(`/inspection/${inspection.id}/report`);
    } else {
      router.push(`/inspection/${inspection.id}`);
    }
  }

  async function performDelete(id: string) {
    try {
      await deleteInspection(id);
      load();
    } catch (err) {
      const message = getErrorMessage(err);
      if (Platform.OS === 'web') {
        window.alert(`Não foi possível excluir\n\n${message}`);
      } else {
        Alert.alert('Não foi possível excluir', message);
      }
    }
  }

  function handleDelete(inspection: Inspection) {
    const title = 'Excluir inspeção';
    const message = `Tem certeza que deseja excluir a inspeção de "${inspection.empresa}"? Essa ação não pode ser desfeita.`;

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`${title}\n\n${message}`);
      if (confirmed) {
        performDelete(inspection.id);
      }
    } else {
      Alert.alert(title, message, [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => performDelete(inspection.id),
        },
      ]);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <FlatList
        data={error ? [] : inspections}
        keyExtractor={(inspection) => inspection.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.hero}>
            <Text style={styles.heroEyebrow}>VISITA TÉCNICA</Text>
            <Text style={styles.heroTitle}>Suas inspeções</Text>
            <Text style={styles.heroSubtitle}>
              Registre não conformidades em campo e gere o relatório ao final da visita.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <InspectionCard
            inspection={item}
            itemCount={item.itens.length}
            onPress={() => handleOpen(item)}
            onDelete={() => handleDelete(item)}
          />
        )}
        ListEmptyComponent={
          error ? (
            <ErrorState description={error} onRetry={load} />
          ) : !loading ? (
            <EmptyState
              icon="clipboard-outline"
              title="Nenhuma inspeção ainda"
              description="Toque em “Nova inspeção” para começar a registrar uma visita técnica."
            />
          ) : null
        }
      />

      <Pressable
        onPress={() => router.push('/inspection/new')}
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
      >
        <Ionicons name="add" size={22} color="#FFFFFF" />
        <Text style={styles.fabLabel}>Nova inspeção</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 110,
    flexGrow: 1,
  },
  hero: {
    marginBottom: spacing.lg,
  },
  heroEyebrow: {
    ...typography.eyebrow,
    color: colors.accentDark,
    marginBottom: 6,
  },
  heroTitle: {
    ...typography.display,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  heroSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: Platform.OS === 'ios' ? spacing.xl : spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    gap: 8,
    ...shadow.card,
  },
  fabPressed: {
    opacity: 0.9,
  },
  fabLabel: {
    ...typography.subtitle,
    color: '#FFFFFF',
  },
});