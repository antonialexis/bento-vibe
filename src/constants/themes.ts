import type {
  FontFamily,
  GapSize,
  LayoutPreset,
  RadiusSize,
  SpanSize,
  ThemeId,
  WidgetType,
} from '../types/bento';

export interface ThemeCssVars {
  '--bg-canvas': string;
  '--bg-surface': string;
  '--bg-tile': string;
  '--text-primary': string;
  '--text-muted': string;
  '--border-tile': string;
  '--accent': string;
}

export interface ThemePreset {
  id: ThemeId;
  label: string;
  isDark: boolean;
  vars: ThemeCssVars;
}

export const THEME_PRESETS: Record<ThemeId, ThemePreset> = {
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    isDark: true,
    vars: {
      '--bg-canvas': '#0b0d12',
      '--bg-surface': '#12151d',
      '--bg-tile': '#181c26',
      '--text-primary': '#f3f4f6',
      '--text-muted': '#9ca3af',
      '--border-tile': '#272c3a',
      '--accent': '#34d399',
    },
  },
  matcha: {
    id: 'matcha',
    label: 'Matcha',
    isDark: false,
    vars: {
      '--bg-canvas': '#eef3ec',
      '--bg-surface': '#f6f9f4',
      '--bg-tile': '#fbfdf9',
      '--text-primary': '#1b2a1f',
      '--text-muted': '#566b5c',
      '--border-tile': '#d5e0d2',
      '--accent': '#3f7a4c',
    },
  },
  sunset: {
    id: 'sunset',
    label: 'Sunset',
    isDark: true,
    vars: {
      '--bg-canvas': '#1a1218',
      '--bg-surface': '#241821',
      '--bg-tile': '#2e1f2a',
      '--text-primary': '#fdf2e9',
      '--text-muted': '#c9a8b8',
      '--border-tile': '#45303f',
      '--accent': '#f97352',
    },
  },
  cream: {
    id: 'cream',
    label: 'Cream',
    isDark: false,
    vars: {
      '--bg-canvas': '#f7f3eb',
      '--bg-surface': '#fbf8f2',
      '--bg-tile': '#ffffff',
      '--text-primary': '#1f1c18',
      '--text-muted': '#6e665c',
      '--border-tile': '#e6dfd3',
      '--accent': '#c25934',
    },
  },
};

export interface LayoutPresetConfig {
  id: LayoutPreset;
  label: string;
  columns: number;
  maxWidthPx: number;
  defaultGap: GapSize;
  defaultSpans: Record<WidgetType, SpanSize>;
}

export const LAYOUT_PRESET_CONFIGS: Record<LayoutPreset, LayoutPresetConfig> = {
  compact: {
    id: 'compact',
    label: 'Compact',
    columns: 2,
    maxWidthPx: 680,
    defaultGap: 'sm',
    defaultSpans: {
      profile: '2x1',
      mood: '1x1',
      nowPlaying: '2x1',
      note: '1x1',
      photo: '1x1',
      links: '2x1',
    },
  },
  standard: {
    id: 'standard',
    label: 'Standard',
    columns: 3,
    maxWidthPx: 920,
    defaultGap: 'md',
    defaultSpans: {
      profile: '2x1',
      nowPlaying: '2x1',
      mood: '1x1',
      note: '1x1',
      photo: '1x1',
      links: '2x1',
    },
  },
  wide: {
    id: 'wide',
    label: 'Wide',
    columns: 4,
    maxWidthPx: 1140,
    defaultGap: 'lg',
    defaultSpans: {
      profile: '2x1',
      nowPlaying: '2x1',
      mood: '1x1',
      note: '1x1',
      photo: '1x1',
      links: '1x1',
    },
  },
};

export const GAP_PX_MAP: Record<GapSize, string> = {
  sm: '10px',
  md: '16px',
  lg: '24px',
};

export const RADIUS_PX_MAP: Record<RadiusSize, string> = {
  none: '0px',
  md: '12px',
  xl: '20px',
  '2xl': '28px',
};

export const FONT_STACK_MAP: Record<FontFamily, string> = {
  sans: '"Inter", system-ui, -apple-system, sans-serif',
  serif: '"Newsreader", Georgia, Cambria, serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  display: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
};
