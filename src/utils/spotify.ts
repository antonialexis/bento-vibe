import { SPOTIFY_CONTENT_TYPES, type SpotifyContentType } from '../types/bento';

const SPOTIFY_PATH_RE = /^\/(?:intl-[a-z-]+\/)?(track|album|playlist)\/([a-zA-Z0-9]+)/;

export interface ParsedSpotifyUrl {
  cleanUrl: string;
  contentType: SpotifyContentType;
  id: string;
}

export interface SpotifyOEmbedResult {
  spotifyUrl: string;
  title: string;
  artist?: string;
  thumbnailUrl: string;
  contentType: SpotifyContentType;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSpotifyContentType(value: string): value is SpotifyContentType {
  return (SPOTIFY_CONTENT_TYPES as readonly string[]).includes(value);
}

export function parseSpotifyUrl(rawUrl: string): ParsedSpotifyUrl | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname !== 'open.spotify.com') return null;

    const match = SPOTIFY_PATH_RE.exec(parsed.pathname);
    if (!match) return null;

    const rawType = match[1];
    const id = match[2];
    if (!rawType || !id || !isSpotifyContentType(rawType)) return null;

    return {
      cleanUrl: `https://open.spotify.com/${rawType}/${id}`,
      contentType: rawType,
      id,
    };
  } catch {
    return null;
  }
}

export async function fetchSpotifyOEmbed(
  rawUrl: string,
  signal?: AbortSignal,
): Promise<SpotifyOEmbedResult> {
  const parsed = parseSpotifyUrl(rawUrl);
  if (!parsed) {
    throw new Error('Enter a valid open.spotify.com track, album, or playlist URL.');
  }

  const endpoint = `https://open.spotify.com/oembed?url=${encodeURIComponent(parsed.cleanUrl)}`;
  const response = await fetch(endpoint, { signal });

  if (!response.ok) {
    throw new Error(`Spotify lookup failed (${response.status}).`);
  }

  const json: unknown = await response.json();
  if (!isRecord(json)) {
    throw new Error('Unexpected Spotify oEmbed response.');
  }

  const title = typeof json.title === 'string' ? json.title.trim() : '';
  const thumbnailUrl =
    typeof json.thumbnail_url === 'string' ? json.thumbnail_url.trim() : '';
  const authorName =
    typeof json.author_name === 'string' ? json.author_name.trim() : undefined;

  if (!title) {
    throw new Error('Spotify oEmbed did not return a title.');
  }

  return {
    spotifyUrl: parsed.cleanUrl,
    title,
    artist: authorName || undefined,
    thumbnailUrl,
    contentType: parsed.contentType,
  };
}
