import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getErrorMessage, isUploadedPath } from '@/api/client';
import { getInspectionItem, updateInspectionItem } from '@/api/inspections';
import { uploadImages } from '@/api/uploads';
import { ErrorState } from '@/components/ErrorState';
import { ItemForm, type ItemFormValues } from '@/components/ItemForm';
import { colors } from '@/constants/theme';
import type { InspectionItem } from '@/types';

export default function EditInspectionItemScreen() {
  const { id, itemId } = useLocalSearchParams<{ id: string; itemId: string }>();
  const [item, setItem] = useState<InspectionItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!id || !itemId) return;
    setError(null);
    try {
      const loaded = await getInspectionItem(id, itemId);
      setItem(loaded);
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

  async function handleSubmit(values: ItemFormValues) {
    if (!id || !itemId) return;
    setSubmitting(true);
    try {
      const alreadyUploaded = values.imagens.filter(isUploadedPath);
      const newLocalUris = values.imagens.filter((uri) => !isUploadedPath(uri));
      const uploadedUrls = await uploadImages(newLocalUris);

      await updateInspectionItem(id, itemId, {
        ...values,
        imagens: [...alreadyUploaded, ...uploadedUrls],
      });
      router.back();
    } catch (err) {
      if (Platform.OS === 'web') {
        window.alert(`Não foi possível salvar as alterações\n\n${getErrorMessage(err)}`);
      } else {
        Alert.alert('Não foi possível salvar as alterações', getErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingWrapper}>
        <ActivityIndicator color={colors.ink} />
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
      <ItemForm
        initialValues={item}
        submitLabel="Salvar alterações"
        submitting={submitting}
        onSubmit={handleSubmit}
      />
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
});
