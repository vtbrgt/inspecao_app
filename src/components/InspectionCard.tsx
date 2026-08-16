import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadow, spacing, typography } from '@/constants/theme';
import type { Inspection } from '@/types';

interface InspectionCardProps {
  inspection: Inspection;
  itemCount: number;
  onPress: () => void;
  onDelete: () => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function InspectionCard({ inspection, itemCount, onPress, onDelete }: InspectionCardProps) {
  const finalizada = inspection.status === 'finalizada';

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.topRow}>
        <View style={styles.statusPill}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: finalizada ? colors.success : colors.accent },
            ]}
          />
          <Text style={styles.statusLabel}>
            {finalizada ? 'Finalizada' : 'Em andamento'}
          </Text>
        </View>
        <Pressable hitSlop={10} onPress={onDelete} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
        </Pressable>
      </View>

      <Text style={styles.empresa} numberOfLines={1}>
        {inspection.empresa}
      </Text>
      <Text style={styles.subtitle} numberOfLines={1}>
        {inspection.unidade} · {inspection.identificacaoLocal}
      </Text>

      <View style={styles.footerRow}>
        <View style={styles.footerGroup}>
          <View style={styles.footerItem}>
            <Ionicons name="list-outline" size={14} color={colors.textMuted} />
            <Text style={styles.footerText}>
              {itemCount} {itemCount === 1 ? 'item' : 'itens'}
            </Text>
          </View>
          <View style={styles.footerItem}>
            <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
            <Text style={styles.footerText}>{formatDate(inspection.criadoEm)}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  pressed: {
    opacity: 0.9,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  statusLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  deleteButton: {
    padding: 2,
  },
  empresa: {
    ...typography.title,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
