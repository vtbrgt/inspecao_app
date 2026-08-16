import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { ChipSelect } from '@/components/ChipSelect';
import { PhotoField } from '@/components/PhotoField';
import { TextField } from '@/components/TextField';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { SITUACOES, type Situacao } from '@/types';

const RISCO_SUGESTOES = ['Físico', 'Químico', 'Biológico', 'Ergonômico', 'Mecânico / Acidente'];

const SITUACAO_COLOR: Record<Situacao, { bg: string; fg: string }> = {
  conforme: { bg: colors.conformeBg, fg: colors.conforme },
  nao_conforme: { bg: colors.naoConformeBg, fg: colors.naoConforme },
  nao_se_aplica: { bg: colors.naoSeAplicaBg, fg: colors.naoSeAplica },
};

export interface ItemFormValues {
  local: string;
  subLocal: string;
  risco: string;
  situacao: Situacao;
  observacao: string;
  imagens: string[];
}

interface FormState {
  local: string;
  subLocal: string;
  risco: string;
  situacao: Situacao | null;
  observacao: string;
  imagens: string[];
}

interface ItemFormProps {
  initialValues?: Partial<FormState>;
  submitLabel: string;
  submitting?: boolean;
  onSubmit: (values: ItemFormValues) => void | Promise<void>;
}

const EMPTY_STATE: FormState = {
  local: '',
  subLocal: '',
  risco: '',
  situacao: null,
  observacao: '',
  imagens: [],
};

export function ItemForm({ initialValues, submitLabel, submitting, onSubmit }: ItemFormProps) {
  const [form, setForm] = useState<FormState>({ ...EMPTY_STATE, ...initialValues });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  }

  function validate(): boolean {
    const nextErrors: Record<string, string> = {};
    if (!form.local.trim()) nextErrors.local = 'Informe o local.';
    if (!form.subLocal.trim()) nextErrors.subLocal = 'Informe o sub local.';
    if (!form.risco.trim()) nextErrors.risco = 'Descreva o risco identificado.';
    if (!form.situacao) nextErrors.situacao = 'Selecione a situação.';
    if (form.imagens.length === 0)
      nextErrors.imagens = 'Anexe ao menos uma foto do item verificado.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit() {
    if (!validate() || !form.situacao) return;
    onSubmit({ ...form, situacao: form.situacao });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TextField
          label="Local"
          required
          placeholder="Ex.: Almoxarifado"
          value={form.local}
          onChangeText={(value) => updateField('local', value)}
          error={errors.local}
          autoCapitalize="words"
        />
        <TextField
          label="Sub local"
          required
          placeholder="Ex.: Prateleira 3"
          value={form.subLocal}
          onChangeText={(value) => updateField('subLocal', value)}
          error={errors.subLocal}
          autoCapitalize="words"
        />

        <View style={styles.riscoWrapper}>
          <Text style={styles.suggestionsLabel}>Categorias comuns (toque para preencher)</Text>
          <View style={styles.suggestionsRow}>
            {RISCO_SUGESTOES.map((sugestao) => (
              <Pressable
                key={sugestao}
                onPress={() => updateField('risco', sugestao)}
                style={styles.suggestionChip}
              >
                <Text style={styles.suggestionChipLabel}>{sugestao}</Text>
              </Pressable>
            ))}
          </View>
          <TextField
            label="Risco identificado"
            required
            placeholder="Descreva o risco observado"
            value={form.risco}
            onChangeText={(value) => updateField('risco', value)}
            error={errors.risco}
            multiline
          />
        </View>

        <ChipSelect
          label="Situação"
          required
          options={SITUACOES}
          value={form.situacao}
          onChange={(value) => updateField('situacao', value)}
          error={errors.situacao}
          colorFor={(value) => SITUACAO_COLOR[value]}
        />

        <PhotoField
          label="Anexar imagem"
          required
          uris={form.imagens}
          onChange={(imagens) => updateField('imagens', imagens)}
          error={errors.imagens}
        />

        <TextField
          label="Observação"
          placeholder="Detalhes adicionais (opcional)"
          value={form.observacao}
          onChangeText={(value) => updateField('observacao', value)}
          multiline
        />
      </ScrollView>

      <View style={styles.footer}>
        <Button label={submitLabel} icon="checkmark" onPress={handleSubmit} loading={submitting} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  riscoWrapper: {
    marginBottom: 0,
  },
  suggestionsLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  suggestionChip: {
    paddingVertical: 7,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  suggestionChipLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});
