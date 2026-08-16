import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getErrorMessage } from '@/api/client';
import { createInspection } from '@/api/inspections';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { colors, spacing, typography } from '@/constants/theme';

interface FormState {
  empresa: string;
  identificacaoLocal: string;
  unidade: string;
}

const INITIAL_STATE: FormState = { empresa: '', identificacaoLocal: '', unidade: '' };

export default function NewInspectionScreen() {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [submitting, setSubmitting] = useState(false);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const nextErrors: Partial<FormState> = {};
    if (!form.empresa.trim()) nextErrors.empresa = 'Informe a empresa inspecionada.';
    if (!form.identificacaoLocal.trim())
      nextErrors.identificacaoLocal = 'Informe a identificação do local.';
    if (!form.unidade.trim()) nextErrors.unidade = 'Informe a unidade.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const inspection = await createInspection(form);
      router.replace(`/inspection/${inspection.id}`);
    } catch (err) {
      if (Platform.OS === 'web') {
        window.alert(`Não foi possível iniciar a inspeção\n\n${getErrorMessage(err)}`);
      } else {
        Alert.alert('Não foi possível iniciar a inspeção', getErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.eyebrow}>PASSO 1 DE 2</Text>
          <Text style={styles.title}>Dados da visita</Text>
          <Text style={styles.subtitle}>
            Preencha uma vez no início da inspeção. Os pontos verificados são adicionados na
            próxima etapa.
          </Text>

          <View style={styles.form}>
            <TextField
              label="Empresa"
              required
              placeholder="Ex.: Metalúrgica Vitória Ltda."
              value={form.empresa}
              onChangeText={(value) => updateField('empresa', value)}
              error={errors.empresa}
              autoCapitalize="words"
            />
            <TextField
              label="Identificação do local"
              required
              placeholder="Ex.: Matriz — Galpão 2"
              value={form.identificacaoLocal}
              onChangeText={(value) => updateField('identificacaoLocal', value)}
              error={errors.identificacaoLocal}
              autoCapitalize="words"
            />
            <TextField
              label="Unidade"
              required
              placeholder="Ex.: Unidade Rio de Janeiro"
              value={form.unidade}
              onChangeText={(value) => updateField('unidade', value)}
              error={errors.unidade}
              autoCapitalize="words"
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button
            label="Iniciar inspeção"
            icon="arrow-forward"
            onPress={handleSubmit}
            loading={submitting}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.accentDark,
    marginBottom: 6,
  },
  title: {
    ...typography.display,
    fontSize: 22,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  form: {
    gap: 0,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});
