/**
 * Design tokens do app de Inspeção Técnica.
 *
 * Paleta pensada para uso em campo: alto contraste para leitura sob luz solar,
 * cores semânticas claras para o status de cada item (conforme / não conforme)
 * e uma cor de destaque "âmbar de segurança" que remete a sinalização industrial.
 */

export const colors = {
  // Base
  background: '#F5F6F8',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF1F5',
  border: '#E1E5EA',

  // Texto
  textPrimary: '#12161C',
  textSecondary: '#5B6472',
  textMuted: '#8A93A1',
  textOnDark: '#F5F6F8',

  // Marca / navegação
  ink: '#0F172A', // slate escuro — headers, footer da barra
  inkAlt: '#1C2740',
  accent: '#E8871E', // âmbar de segurança — CTA principal
  accentDark: '#C46F14',

  // Semânticas — Situação
  conforme: '#1F9254',
  conformeBg: '#E4F6EC',
  naoConforme: '#D8452F',
  naoConformeBg: '#FCEAE6',
  naoSeAplica: '#6B7280',
  naoSeAplicaBg: '#EDEEF1',

  // Estado
  danger: '#D8452F',
  warning: '#E8871E',
  success: '#1F9254',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 26,
    fontWeight: '800' as const,
    letterSpacing: -0.4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 12.5,
    fontWeight: '500' as const,
  },
  eyebrow: {
    fontSize: 11.5,
    fontWeight: '700' as const,
    letterSpacing: 0.6,
  },
} as const;

export const shadow = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
} as const;
