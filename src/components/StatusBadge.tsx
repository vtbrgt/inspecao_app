import { StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '@/constants/theme';
import { situacaoLabel, type Situacao } from '@/types';

const STYLE_BY_SITUACAO: Record<Situacao, { bg: string; fg: string }> = {
  conforme: { bg: colors.conformeBg, fg: colors.conforme },
  nao_conforme: { bg: colors.naoConformeBg, fg: colors.naoConforme },
  nao_se_aplica: { bg: colors.naoSeAplicaBg, fg: colors.naoSeAplica },
};

export function StatusBadge({ situacao }: { situacao: Situacao }) {
  const { bg, fg } = STYLE_BY_SITUACAO[situacao];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <View style={[styles.dot, { backgroundColor: fg }]} />
      <Text style={[styles.label, { color: fg }]}>{situacaoLabel(situacao)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});
