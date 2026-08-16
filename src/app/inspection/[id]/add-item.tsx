import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getErrorMessage } from '@/api/client';
import { addInspectionItem } from '@/api/inspections';
import { uploadImages } from '@/api/uploads';
import { ItemForm, type ItemFormValues } from '@/components/ItemForm';
import { colors } from '@/constants/theme';

export default function AddInspectionItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(values: ItemFormValues) {
    if (!id) return;
    setSubmitting(true);
    try {
      const imagens = await uploadImages(values.imagens);
      await addInspectionItem(id, { ...values, imagens });
      router.back();
    } catch (err) {
      if (Platform.OS === 'web') {
        window.alert(`Não foi possível salvar o item\n\n${getErrorMessage(err)}`);
      } else {
        Alert.alert('Não foi possível salvar o item', getErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <ItemForm submitLabel="Salvar item" submitting={submitting} onSubmit={handleSubmit} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
