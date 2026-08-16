import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/constants/theme';

interface ChipOption<T extends string> {
  value: T;
  label: string;
}

interface ChipSelectProps<T extends string> {
  label: string;
  required?: boolean;
  options: ChipOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
  colorFor?: (value: T) => { bg: string; fg: string };
}

export function ChipSelect<T extends string>({
  label,
  required,
  options,
  value,
  onChange,
  error,
  colorFor,
}: ChipSelectProps<T>) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>
        {label}
        {required && <Text style={styles.required}> *</Text>}
      </Text>
      <View style={styles.row}>
        {options.map((option) => {
          const selected = option.value === value;
          const custom = colorFor?.(option.value);
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              style={[
                styles.chip,
                selected && {
                  backgroundColor: custom?.bg ?? colors.ink,
                  borderColor: custom?.fg ?? colors.ink,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipLabel,
                  selected && { color: custom?.fg ?? colors.textOnDark, fontWeight: '700' },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  required: {
    color: colors.accent,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipLabel: {
    ...typography.caption,
    fontSize: 13.5,
    color: colors.textSecondary,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: spacing.xs,
  },
});
