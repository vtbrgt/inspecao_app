import { Ionicons } from '@expo/vector-icons';
import { Directory, File, Paths } from 'expo-file-system';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { getErrorMessage } from '@/api/client';
import { getInspectionWithItems } from '@/api/inspections';
import { Button } from '@/components/Button';
import { ErrorState } from '@/components/ErrorState';
import { colors, spacing, typography } from '@/constants/theme';
import type { InspectionWithItems } from '@/types';
import { buildInspectionReportHtml } from '@/utils/report';

export default function InspectionReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [inspection, setInspection] = useState<InspectionWithItems | null>(null);
  const [html, setHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<'pdf' | 'html' | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getInspectionWithItems(id);
      setInspection(data);
      const reportHtml = await buildInspectionReportHtml(data);
      setHtml(reportHtml);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleExportPdf() {
    if (!html || !inspection) return;
    setExporting('pdf');
    try {
      const { uri } = await Print.printToFileAsync({ html, base64: false });
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Relatório — ${inspection.empresa}`,
        });
      } else {
        Alert.alert('PDF gerado', `O arquivo foi salvo em:\n${uri}`);
      }
    } catch (err) {
      Alert.alert('Não foi possível gerar o PDF', getErrorMessage(err));
    } finally {
      setExporting(null);
    }
  }

  async function handleExportHtml() {
    if (!html || !inspection) return;
    setExporting('html');
    try {
      const dir = new Directory(Paths.cache, 'relatorios');
      if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
      const file = new File(dir, `relatorio-${inspection.id}.html`);
      if (file.exists) file.delete();
      file.create();
      file.write(html);

      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(file.uri, {
          mimeType: 'text/html',
          dialogTitle: `Relatório — ${inspection.empresa}`,
        });
      } else {
        Alert.alert('HTML gerado', `O arquivo foi salvo em:\n${file.uri}`);
      }
    } catch (err) {
      Alert.alert('Não foi possível exportar o HTML', getErrorMessage(err));
    } finally {
      setExporting(null);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingWrapper}>
        <ActivityIndicator color={colors.ink} />
        <Text style={styles.loadingLabel}>Montando o relatório…</Text>
      </SafeAreaView>
    );
  }

  if (error || !html) {
    return (
      <SafeAreaView style={styles.loadingWrapper}>
        <ErrorState description={error ?? 'Não foi possível montar o relatório.'} onRetry={load} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <View style={styles.webviewWrapper}>
        <WebView originWhitelist={['*']} source={{ html }} style={styles.webview} />
      </View>

      <View style={styles.footer}>
        <View style={styles.footerRow}>
          <Button
            label="Exportar HTML"
            icon="code-slash-outline"
            variant="secondary"
            onPress={handleExportHtml}
            loading={exporting === 'html'}
            disabled={exporting !== null && exporting !== 'html'}
            style={styles.footerButton}
          />
          <Button
            label="Exportar PDF"
            icon="download-outline"
            onPress={handleExportPdf}
            loading={exporting === 'pdf'}
            disabled={exporting !== null && exporting !== 'pdf'}
            style={styles.footerButton}
          />
        </View>
      </View>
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
    gap: spacing.sm,
  },
  loadingLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  webviewWrapper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webview: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  footerRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  footerButton: {
    flex: 1,
  },
});
