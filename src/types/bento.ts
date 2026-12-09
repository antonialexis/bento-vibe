export const WIDGET_TYPES = [
  'profile',
  'nowPlaying',
  'mood',
  'note',
  'photo',
  'links',
] as const;

export type WidgetType = (typeof WIDGET_TYPES)[number];

export const SPAN_SIZES = ['1x1', '2x1', '1x2', '2x2'] as const;
export type SpanSize = (typeof SPAN_SIZES)[number];

export const THEME_IDS = ['midnight', 'matcha', 'sunset', 'cream'] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const LAYOUT_PRESETS = ['compact', 'standard', 'wide'] as const;
export type LayoutPreset = (typeof LAYOUT_PRESETS)[number];

export const GAP_SIZES = ['sm', 'md', 'lg'] as const;
export type GapSize = (typeof GAP_SIZES)[number];

export const RADIUS_SIZES = ['none', 'md', 'xl', '2xl'] as const;
export type RadiusSize = (typeof RADIUS_SIZES)[number];

export const FONT_FAMILIES = ['sans', 'serif', 'mono', 'display'] as const;
export type FontFamily = (typeof FONT_FAMILIES)[number];

export const AVAILABILITY_STATES = [
  'available',
  'focus',
  'busy',
  'offline',
] as const;
export type Availability = (typeof AVAILABILITY_STATES)[number];

export const SPOTIFY_CONTENT_TYPES = ['track', 'album', 'playlist'] as const;
export type SpotifyContentType = (typeof SPOTIFY_CONTENT_TYPES)[number];

export const PHOTO_FITS = ['cover', 'contain'] as const;
export type PhotoFit = (typeof PHOTO_FITS)[number];

export const LINK_ICON_IDS = [
  'globe',
  'github',
  'twitter',
  'linkedin',
  'mail',
  'music',
  'camera',
  'link',
] as const;
export type LinkIconId = (typeof LINK_ICON_IDS)[number];

export interface ProfileData {
  name: string;
  handle: string;
  bio: string;
  location: string;
  avatarUrl: string;
  statusText: string;
  availability: Availability;
}

export interface NowPlayingData {
  spotifyUrl: string;
  title: string;
  artist: string;
  thumbnailUrl: string;
  contentType: SpotifyContentType;
  isManualOverride: boolean;
}

export interface MoodData {
  emoji: string;
  label: string;
  note: string;
  energy: 1 | 2 | 3 | 4 | 5;
}

export interface NoteData {
  title: string;
  body: string;
  tag: string;
}

export interface PhotoData {
  imageUrl: string;
  caption: string;
  alt: string;
  fit: PhotoFit;
}

export interface BentoLink {
  id: string;
  label: string;
  url: string;
  icon: LinkIconId;
}

export interface LinksData {
  heading: string;
  items: BentoLink[];
}

export interface WidgetDataMap {
  profile: ProfileData;
  nowPlaying: NowPlayingData;
  mood: MoodData;
  note: NoteData;
  photo: PhotoData;
  links: LinksData;
}

export interface WidgetItemOf<T extends WidgetType> {
  id: T;
  type: T;
  enabled: boolean;
  span: SpanSize;
  data: WidgetDataMap[T];
}

export type WidgetItem = {
  [K in WidgetType]: WidgetItemOf<K>;
}[WidgetType];

export interface StyleConfig {
  theme: ThemeId;
  gap: GapSize;
  radius: RadiusSize;
  font: FontFamily;
  layoutPreset: LayoutPreset;
}

export interface BentoState {
  version: 1;
  style: StyleConfig;
  widgets: WidgetItem[];
}

export const SAMPLE_COVER_IMAGE = '/sample-cover.jpg';

export const DEFAULT_BENTO_STATE: BentoState = {
  version: 1,
  style: {
    theme: 'midnight',
    gap: 'md',
    radius: 'xl',
    font: 'sans',
    layoutPreset: 'standard',
  },
  widgets: [
    {
      id: 'profile',
      type: 'profile',
      enabled: true,
      span: '2x1',
      data: {
        name: 'Alex Rivera',
        handle: '@alexrivera',
        bio: 'Design engineer crafting local-first web tools and tactile interfaces.',
        location: 'San Francisco, CA',
        avatarUrl: '',
        statusText: 'Shipping v1',
        availability: 'available',
      },
    },
    {
      id: 'nowPlaying',
      type: 'nowPlaying',
      enabled: true,
      span: '2x1',
      data: {
        spotifyUrl: '',
        title: 'Midnight City',
        artist: 'M83',
        thumbnailUrl: '',
        contentType: 'track',
        isManualOverride: false,
      },
    },
    {
      id: 'mood',
      type: 'mood',
      enabled: true,
      span: '1x1',
      data: {
        emoji: '🎧',
        label: 'Deep focus',
        note: 'Coffee + lo-fi beats',
        energy: 4,
      },
    },
    {
      id: 'note',
      type: 'note',
      enabled: true,
      span: '1x1',
      data: {
        title: 'Currently building',
        body: 'Refining micro-interactions and 2x PNG exports for BentoVibe.',
        tag: 'Now',
      },
    },
    {
      id: 'photo',
      type: 'photo',
      enabled: true,
      span: '1x1',
      data: {
        imageUrl: SAMPLE_COVER_IMAGE,
        caption: 'Desk setup & afternoon light',
        alt: 'Warm desk setup bathed in afternoon sunlight',
        fit: 'cover',
      },
    },
    {
      id: 'links',
      type: 'links',
      enabled: true,
      span: '2x1',
      data: {
        heading: 'Elsewhere',
        items: [
          {
            id: 'link-1',
            label: 'GitHub',
            url: 'https://github.com',
            icon: 'github',
          },
          {
            id: 'link-2',
            label: 'Portfolio',
            url: 'https://example.com',
            icon: 'globe',
          },
          {
            id: 'link-3',
            label: 'Email',
            url: 'mailto:hello@example.com',
            icon: 'mail',
          },
        ],
      },
    },
  ],
};
