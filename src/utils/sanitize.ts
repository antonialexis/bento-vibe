import {
  AVAILABILITY_STATES,
  DEFAULT_BENTO_STATE,
  FONT_FAMILIES,
  GAP_SIZES,
  LAYOUT_PRESETS,
  LINK_ICON_IDS,
  PHOTO_FITS,
  RADIUS_SIZES,
  SPAN_SIZES,
  SPOTIFY_CONTENT_TYPES,
  THEME_IDS,
  WIDGET_TYPES,
  type BentoLink,
  type BentoState,
  type LinksData,
  type MoodData,
  type NoteData,
  type NowPlayingData,
  type PhotoData,
  type ProfileData,
  type StyleConfig,
  type WidgetItem,
  type WidgetType,
} from '../types/bento';

const MAX_LINKS = 6;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

function readString(value: unknown, fallback: string, maxLen = 500): string {
  return typeof value === 'string' ? value.slice(0, maxLen) : fallback;
}

function readBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function readEnergy(value: unknown, fallback: MoodData['energy']): MoodData['energy'] {
  if (value === 1 || value === 2 || value === 3 || value === 4 || value === 5) {
    return value;
  }
  return fallback;
}

function getDefaultWidget(type: WidgetType): WidgetItem {
  const found = DEFAULT_BENTO_STATE.widgets.find((item) => item.type === type);
  if (!found) {
    throw new Error(`Missing default widget definition for ${type}`);
  }
  return found;
}

function sanitizeProfile(raw: unknown, fallback: ProfileData): ProfileData {
  if (!isRecord(raw)) return { ...fallback };
  return {
    name: readString(raw.name, fallback.name, 80),
    handle: readString(raw.handle, fallback.handle, 60),
    bio: readString(raw.bio, fallback.bio, 240),
    location: readString(raw.location, fallback.location, 80),
    avatarUrl: readString(raw.avatarUrl, fallback.avatarUrl, 200_000),
    statusText: readString(raw.statusText, fallback.statusText, 60),
    availability: isOneOf(raw.availability, AVAILABILITY_STATES)
      ? raw.availability
      : fallback.availability,
  };
}

function sanitizeNowPlaying(raw: unknown, fallback: NowPlayingData): NowPlayingData {
  if (!isRecord(raw)) return { ...fallback };
  return {
    spotifyUrl: readString(raw.spotifyUrl, fallback.spotifyUrl, 300),
    title: readString(raw.title, fallback.title, 120),
    artist: readString(raw.artist, fallback.artist, 120),
    thumbnailUrl: readString(raw.thumbnailUrl, fallback.thumbnailUrl, 500),
    contentType: isOneOf(raw.contentType, SPOTIFY_CONTENT_TYPES)
      ? raw.contentType
      : fallback.contentType,
    isManualOverride: readBoolean(raw.isManualOverride, fallback.isManualOverride),
  };
}

function sanitizeMood(raw: unknown, fallback: MoodData): MoodData {
  if (!isRecord(raw)) return { ...fallback };
  return {
    emoji: readString(raw.emoji, fallback.emoji, 16),
    label: readString(raw.label, fallback.label, 48),
    note: readString(raw.note, fallback.note, 140),
    energy: readEnergy(raw.energy, fallback.energy),
  };
}

function sanitizeNote(raw: unknown, fallback: NoteData): NoteData {
  if (!isRecord(raw)) return { ...fallback };
  return {
    title: readString(raw.title, fallback.title, 80),
    body: readString(raw.body, fallback.body, 360),
    tag: readString(raw.tag, fallback.tag, 32),
  };
}

function sanitizePhoto(raw: unknown, fallback: PhotoData): PhotoData {
  if (!isRecord(raw)) return { ...fallback };
  return {
    imageUrl: readString(raw.imageUrl, fallback.imageUrl, 300_000),
    caption: readString(raw.caption, fallback.caption, 120),
    alt: readString(raw.alt, fallback.alt, 120),
    fit: isOneOf(raw.fit, PHOTO_FITS) ? raw.fit : fallback.fit,
  };
}

function sanitizeLinks(raw: unknown, fallback: LinksData): LinksData {
  if (!isRecord(raw)) {
    return {
      heading: fallback.heading,
      items: fallback.items.map((item) => ({ ...item })),
    };
  }
  const rawItems = Array.isArray(raw.items) ? raw.items : null;
  const items: BentoLink[] = rawItems
    ? rawItems
        .slice(0, MAX_LINKS)
        .filter(isRecord)
        .map((entry, idx) => ({
          id: readString(entry.id, `link-${idx + 1}`, 40),
          label: readString(entry.label, 'Link', 48),
          url: readString(entry.url, '', 400),
          icon: isOneOf(entry.icon, LINK_ICON_IDS) ? entry.icon : 'link',
        }))
    : fallback.items.map((item) => ({ ...item }));

  return {
    heading: readString(raw.heading, fallback.heading, 48),
    items,
  };
}

function sanitizeWidgetItem(raw: unknown): WidgetItem | null {
  if (!isRecord(raw) || !isOneOf(raw.type, WIDGET_TYPES)) return null;

  const base = getDefaultWidget(raw.type);
  const enabled = readBoolean(raw.enabled, base.enabled);
  const span = isOneOf(raw.span, SPAN_SIZES) ? raw.span : base.span;

  switch (base.type) {
    case 'profile':
      return { id: 'profile', type: 'profile', enabled, span, data: sanitizeProfile(raw.data, base.data) };
    case 'nowPlaying':
      return { id: 'nowPlaying', type: 'nowPlaying', enabled, span, data: sanitizeNowPlaying(raw.data, base.data) };
    case 'mood':
      return { id: 'mood', type: 'mood', enabled, span, data: sanitizeMood(raw.data, base.data) };
    case 'note':
      return { id: 'note', type: 'note', enabled, span, data: sanitizeNote(raw.data, base.data) };
    case 'photo':
      return { id: 'photo', type: 'photo', enabled, span, data: sanitizePhoto(raw.data, base.data) };
    case 'links':
      return { id: 'links', type: 'links', enabled, span, data: sanitizeLinks(raw.data, base.data) };
  }
}

function sanitizeStyle(raw: unknown): StyleConfig {
  const defaults = DEFAULT_BENTO_STATE.style;
  if (!isRecord(raw)) return { ...defaults };
  return {
    theme: isOneOf(raw.theme, THEME_IDS) ? raw.theme : defaults.theme,
    gap: isOneOf(raw.gap, GAP_SIZES) ? raw.gap : defaults.gap,
    radius: isOneOf(raw.radius, RADIUS_SIZES) ? raw.radius : defaults.radius,
    font: isOneOf(raw.font, FONT_FAMILIES) ? raw.font : defaults.font,
    layoutPreset: isOneOf(raw.layoutPreset, LAYOUT_PRESETS)
      ? raw.layoutPreset
      : defaults.layoutPreset,
  };
}

export function isBentoEnvelope(raw: unknown): boolean {
  if (!isRecord(raw)) return false;
  return (
    raw.version === 1 &&
    (isRecord(raw.style) || Array.isArray(raw.widgets))
  );
}

export function sanitizeBentoState(raw: unknown): BentoState {
  if (!isRecord(raw)) {
    return sanitizeBentoState(DEFAULT_BENTO_STATE);
  }

  const seen = new Set<WidgetType>();
  const widgets: WidgetItem[] = [];

  if (Array.isArray(raw.widgets)) {
    for (const entry of raw.widgets) {
      const sanitized = sanitizeWidgetItem(entry);
      if (sanitized && !seen.has(sanitized.type)) {
        seen.add(sanitized.type);
        widgets.push(sanitized);
      }
    }
  }

  for (const type of WIDGET_TYPES) {
    if (!seen.has(type)) {
      const fallbackItem = sanitizeWidgetItem(getDefaultWidget(type));
      if (fallbackItem) widgets.push(fallbackItem);
    }
  }

  return {
    version: 1,
    style: sanitizeStyle(raw.style),
    widgets,
  };
}
