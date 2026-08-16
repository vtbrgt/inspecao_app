import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toDisplayUri } from '@/api/client';
import { StatusBadge } from '@/components/StatusBadge';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';
import type { InspectionItem } from '@/types';

interface ItemRowProps {
  item: InspectionItem;
  index: number;
  onView: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function ItemRow({ item, index, onView, onEdit, onDelete }: ItemRowProps) {
  const extraPhotos = item.imagens.length - 1;

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onView}
        style={({ pressed }) => [styles.topRow, pressed && styles.pressed]}
      >
        <View style={styles.thumbWrapper}>
          <Image source={{ uri: toDisplayUri(item.imagens[0]) }} style={styles.thumb} contentFit="cover" />
          {extraPhotos > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeLabel}>+{extraPhotos}</Text>
            </View>
          )}
        </View>
        <View style={styles.content}>
          <Text style={styles.index}>Item {index + 1}</Text>
          <Text style={styles.local} numberOfLines={1}>
            {item.local} · {item.subLocal}
          </Text>
          <Text style={styles.risco} numberOfLines={1}>
            {item.risco}
          </Text>
          <StatusBadge situacao={item.situacao} />
        </View>
      </Pressable>

      <View style={styles.actionsRow}>
        <Pressable hitSlop={10} onPress={onView} style={styles.actionButton}>
          <Ionicons name="eye-outline" size={17} color={colors.textMuted} />
          <Text style={styles.actionLabel}>Ver</Text>
        </Pressable>
        {onEdit && (
          <Pressable hitSlop={10} onPress={onEdit} style={styles.actionButton}>
            <Ionicons name="create-outline" size={17} color={colors.textMuted} />
            <Text style={styles.actionLabel}>Editar</Text>
          </Pressable>
        )}
        {onDelete && (
          <Pressable hitSlop={10} onPress={onDelete} style={styles.actionButton}>
            <Ionicons name="trash-outline" size={17} color={colors.danger} />
            <Text style={[styles.actionLabel, { color: colors.danger }]}>Excluir</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.9,
  },
  thumbWrapper: {
    width: 64,
    height: 64,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
  },
  countBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 5,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  countBadgeLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: colors.textOnDark,
  },
  content: {
    flex: 1,
    marginLeft: spacing.md,
    gap: 3,
  },
  index: {
    ...typography.caption,
    color: colors.textMuted,
  },
  local: {
    ...typography.subtitle,
    color: colors.textPrimary,
  },
  risco: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  actionLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textMuted,
  },
});
