import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getErrorMessage } from '@/api/client';
import { deleteInspectionItem, finalizeInspection, getInspectionWithItems } from '@/api/inspections';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ItemRow } from '@/components/ItemRow';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';
import type { InspectionWithItems } from '@/types';

export default function InspectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [inspection, setInspection] = useState<InspectionWithItems | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [finalizing, setFinalizing] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const data = await getInspectionWithItems(id);
      setInspection(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function handleDeleteItem(itemId: string) {
    if (!id) return;
    Alert.alert('Remover item', 'Deseja remover este item da inspeção?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteInspectionItem(id, itemId);
            load();
          } catch (err) {
            Alert.alert('Não foi possível remover o item', getErrorMessage(err));
          }
        },
      },
    ]);
  }

  function handleFinalize() {
    if (!inspection) return;
    Alert.alert(
      'Finalizar inspeção',
      'Depois de finalizada, a inspeção não poderá mais ser editada. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Finalizar',
          onPress: async () => {
            setFinalizing(true);
            try {
              await finalizeInspection(inspection.id);
              router.replace(`/inspection/${inspection.id}/report`);
            } catch (err) {
              Alert.alert('Não foi possível finalizar', getErrorMessage(err));
            } finally {
              setFinalizing(false);
            }
          },
        },
      ]
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingWrapper}>
        <ActivityIndicator color={colors.ink} />
      </SafeAreaView>
    );
  }

  if (error || !inspection) {
    return (
      <SafeAreaView style={styles.loadingWrapper}>
        <ErrorState description={error ?? 'Inspeção não encontrada.'} onRetry={load} />
      </SafeAreaView>
    );
  }

  const finalizada = inspection.status === 'finalizada';

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: finalizada ? 'Inspeção finalizada' : 'Inspeção em andamento' }} />

      <FlatList
        data={inspection.itens}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerCard}>
            <Text style={styles.empresa}>{inspection.empresa}</Text>
            <Text style={styles.meta}>
              {inspection.unidade} · {inspection.identificacaoLocal}
            </Text>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>ITENS VERIFICADOS</Text>
              <Text style={styles.sectionCount}>{inspection.itens.length}</Text>
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <ItemRow
            item={item}
            index={index}
            onView={() => router.push(`/inspection/${inspection.id}/item/${item.id}`)}
            onEdit={
              finalizada ? undefined : () => router.push(`/inspection/${inspection.id}/item/${item.id}/edit`)
            }
            onDelete={finalizada ? undefined : () => handleDeleteItem(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="location-outline"
            title="Nenhum item registrado"
            description="Adicione o primeiro ponto verificado desta inspeção."
          />
        }
      />

      <View style={styles.footer}>
        {finalizada ? (
          <Button
            label="Ver relatório"
            icon="document-text-outline"
            onPress={() => router.push(`/inspection/${inspection.id}/report`)}
          />
        ) : (
          <View style={styles.footerRow}>
            <Button
              label="Adicionar item"
              icon="add"
              variant="secondary"
              onPress={() => router.push(`/inspection/${inspection.id}/add-item`)}
              style={styles.footerButton}
            />
            <Button
              label="Finalizar"
              icon="checkmark-done"
              onPress={handleFinalize}
              disabled={inspection.itens.length === 0}
              loading={finalizing}
              style={styles.footerButton}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 120,
    flexGrow: 1,
  },
  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  empresa: {
    ...typography.title,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  meta: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  sectionTitle: {
    ...typography.eyebrow,
    color: colors.textMuted,
  },
  sectionCount: {
    ...typography.subtitle,
    color: colors.textPrimary,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  footerRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  footerButton: {
    flex: 1,
  },
});
