import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { toDisplayUri } from '@/api/client';
import { colors, radius, spacing, typography } from '@/constants/theme';

interface PhotoFieldProps {
  label: string;
  required?: boolean;
  uris: string[];
  onChange: (uris: string[]) => void;
  error?: string;
  /** Quantidade máxima de fotos por item. */
  maxPhotos?: number;
}

const CAMERA_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.6,
  allowsEditing: true,
  aspect: [4, 3],
};

export function PhotoField({
  label,
  required,
  uris,
  onChange,
  error,
  maxPhotos = 8,
}: PhotoFieldProps) {
  const remainingSlots = Math.max(0, maxPhotos - uris.length);
  const canAddMore = remainingSlots > 0;

  async function handlePickFromCamera() {
    if (!canAddMore) return;
    
    // Na Web, permissões são gerenciadas pelo próprio navegador ao abrir
    if (Platform.OS !== 'web') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária',
          'Autorize o acesso à câmera nas configurações do dispositivo para fotografar o item.'
        );
        return;
      }
    }

    const result = await ImagePicker.launchCameraAsync(CAMERA_OPTIONS);
    if (!result.canceled && result.assets[0]) {
      onChange([...uris, result.assets[0].uri]);
    }
  }

  async function handlePickFromLibrary() {
    if (!canAddMore) return;

    if (Platform.OS !== 'web') {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária',
          'Autorize o acesso às fotos nas configurações do dispositivo para anexar imagens.'
        );
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.6,
      allowsMultipleSelection: true,
      selectionLimit: remainingSlots,
    });

    if (!result.canceled && result.assets.length > 0) {
      const newUris = result.assets.slice(0, remainingSlots).map((asset) => asset.uri);
      onChange([...uris, ...newUris]);
    }
  }

  function handleAddPress() {
    if (Platform.OS === 'web') {
      // Na web abre direto o seletor de arquivos do sistema operacional
      handlePickFromLibrary();
    } else {
      Alert.alert('Anexar imagem', 'Escolha a origem da foto', [
        { text: 'Câmera', onPress: handlePickFromCamera },
        { text: 'Galeria', onPress: handlePickFromLibrary },
        { text: 'Cancelar', style: 'cancel' },
      ]);
    }
  }

  function handleRemove(index: number) {
    onChange(uris.filter((_, i) => i !== index));
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
        {uris.length > 0 && (
          <Text style={styles.count}>
            {uris.length}/{maxPhotos} fotos
          </Text>
        )}
      </View>

      {uris.length === 0 ? (
        <Pressable
          onPress={handleAddPress}
          style={[styles.placeholder, !!error && { borderColor: colors.danger }]}
        >
          <Ionicons name="camera-outline" size={26} color={colors.textMuted} />
          <Text style={styles.placeholderLabel}>Toque para anexar fotos</Text>
        </Pressable>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbRow}
        >
          {uris.map((uri, index) => (
            <View key={uri + index} style={styles.thumbWrapper}>
              <Image source={{ uri: toDisplayUri(uri) }} style={styles.thumb} contentFit="cover" />
              <Pressable
                hitSlop={8}
                onPress={() => handleRemove(index)}
                style={styles.removeButton}
              >
                <Ionicons name="close-circle" size={22} color={colors.danger} />
              </Pressable>
            </View>
          ))}

          {canAddMore && (
            <Pressable onPress={handleAddPress} style={styles.addTile}>
              <Ionicons name="add" size={22} color={colors.textMuted} />
            </Pressable>
          )}
        </ScrollView>
      )}

      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const THUMB_SIZE = 84;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.lg,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  required: {
    color: colors.accent,
  },
  count: {
    ...typography.caption,
    color: colors.textMuted,
  },
  placeholder: {
    height: 140,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  placeholderLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  thumbRow: {
    gap: spacing.sm,
    paddingRight: spacing.xs,
    paddingTop: 4,
  },
  thumbWrapper: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
  },
  removeButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: colors.surface,
    borderRadius: 11,
  },
  addTile: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: spacing.xs,
  },
});