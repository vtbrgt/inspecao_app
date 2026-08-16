import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getErrorMessage, toDisplayUri } from '@/api/client';
import { getInspectionItem, getInspectionWithItems } from '@/api/inspections';
import { Button } from '@/components/Button';
import { ErrorState } from '@/components/ErrorState';
import { StatusBadge } from '@/components/StatusBadge';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';
import type { InspectionItem } from '@/types';

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ViewInspectionItemScreen() {
  const { id, itemId } = useLocalSearchParams<{ id: string; itemId: string }>();
  const [item, setItem] = useState<InspectionItem | null>(null);
  const [finalizada, setFinalizada] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id || !itemId) return;
    setError(null);
    try {
      const [loadedItem, inspection] = await Promise.all([
        getInspectionItem(id, itemId),
        getInspectionWithItems(id),
      ]);
      setItem(loadedItem);
      setFinalizada(inspection.status === 'finalizada');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, itemId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingWrapper}>
        <Text style={styles.loadingLabel}>Carregando…</Text>
      </SafeAreaView>
    );
  }

  if (error || !item) {
    return (
      <SafeAreaView style={styles.loadingWrapper}>
        <ErrorState description={error ?? 'Item não encontrado.'} onRetry={load} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: `${item.local} · ${item.subLocal}` }} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.local}>{item.local}</Text>
            <Text style={styles.subLocal}>{item.subLocal}</Text>
          </View>
          <StatusBadge situacao={item.situacao} />
        </View>

        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Risco identificado</Text>
          <Text style={styles.fieldValue}>{item.risco}</Text>

          {!!item.observacao && (
            <>
              <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>Observação</Text>
              <Text style={styles.fieldValue}>{item.observacao}</Text>
            </>
          )}

          <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>Registrado em</Text>
          <Text style={styles.fieldValue}>{formatDateTime(item.criadoEm)}</Text>
        </View>

        <Text style={styles.sectionTitle}>
          FOTOS ({item.imagens.length})
        </Text>
        <View style={styles.photoGrid}>
          {item.imagens.map((uri, index) => (
            <Pressable key={uri + index} onPress={() => setPreviewUri(uri)}>
              <Image source={{ uri: toDisplayUri(uri) }} style={styles.photo} contentFit="cover" />
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {!finalizada && (
        <View style={styles.footer}>
          <Button
            label="Editar item"
            icon="create-outline"
            variant="secondary"
            onPress={() => router.push(`/inspection/${id}/item/${itemId}/edit`)}
          />
        </View>
      )}

      <Modal visible={!!previewUri} transparent animationType="fade" onRequestClose={() => setPreviewUri(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setPreviewUri(null)}>
          {previewUri && (
            <Image source={{ uri: toDisplayUri(previewUri) }} style={styles.modalImage} contentFit="contain" />
          )}
          <Pressable style={styles.modalCloseButton} onPress={() => setPreviewUri(null)}>
            <Ionicons name="close" size={26} color="#FFFFFF" />
          </Pressable>
        </Pressable>
      </Modal>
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
  loadingLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  local: {
    ...typography.title,
    color: colors.textPrimary,
  },
  subLocal: {
    ...typography.body,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadow.card,
  },
  fieldLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 3,
  },
  fieldValue: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  sectionTitle: {
    ...typography.eyebrow,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  photo: {
    width: 104,
    height: 104,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalImage: {
    width: '100%',
    height: '80%',
  },
  modalCloseButton: {
    position: 'absolute',
    top: 56,
    right: 24,
    padding: spacing.sm,
  },
});
