export const colors = {
  primary: '#1a73e8',
  primaryDark: '#1557b0',
  secondary: '#34a853',
  accent: '#ea4335',
  warning: '#fbbc04',
  background: '#f8f9fa',
  surface: '#ffffff',
  text: '#202124',
  textSecondary: '#5f6368',
  border: '#dadce0',
  error: '#d93025',
  success: '#1e8e3e',
  bisaya: '#9334e6',
  cardShadow: '#00000010',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, color: colors.text },
  h2: { fontSize: 22, fontWeight: '600' as const, color: colors.text },
  h3: { fontSize: 18, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 16, color: colors.text },
  caption: { fontSize: 14, color: colors.textSecondary },
};
