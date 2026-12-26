export type ThemeId = 'cream' | 'matcha' | 'peach' | 'dark';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  vnName: string;
  isDark: boolean;
  swatches: [string, string, string];
}

export const DEFAULT_THEME_ID: ThemeId = 'cream';
export const THEME_STORAGE_KEY = 'teenspeak_theme_id';

export const THEMES: ThemeDefinition[] = [
  {
    id: 'cream',
    name: 'Pastel Cream',
    vnName: 'Kem dịu nhẹ',
    isDark: false,
    swatches: ['#FAF9F6', '#4F46E5', '#F97316'],
  },
  {
    id: 'matcha',
    name: 'Matcha Mint',
    vnName: 'Trà xanh mát mắt',
    isDark: false,
    swatches: ['#F1F8F5', '#0D9488', '#10B981'],
  },
  {
    id: 'peach',
    name: 'Peach Milk Tea',
    vnName: 'Trà sữa đào',
    isDark: false,
    swatches: ['#FDF5F0', '#E11D48', '#F97316'],
  },
  {
    id: 'dark',
    name: 'Cozy Night',
    vnName: 'Chế độ tối',
    isDark: true,
    swatches: ['#0F172A', '#818CF8', '#34D399'],
  },
];

export function isValidThemeId(value: unknown): value is ThemeId {
  return (
    value === 'cream' ||
    value === 'matcha' ||
    value === 'peach' ||
    value === 'dark'
  );
}

export function resolveTheme(value: unknown): ThemeDefinition {
  const id: ThemeId = isValidThemeId(value) ? value : DEFAULT_THEME_ID;
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function applyThemeToDocument(themeId: ThemeId): void {
  if (typeof document === 'undefined') return;
  const theme = resolveTheme(themeId);
  const root = document.documentElement;
  root.setAttribute('data-theme', theme.id);
  root.classList.toggle('dark', theme.isDark);
}
