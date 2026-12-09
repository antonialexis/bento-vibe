import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Disc3, ExternalLink, Loader2, Search } from 'lucide-react';
import type { NowPlayingData } from '../../types/bento';
import { fetchSpotifyOEmbed, parseSpotifyUrl } from '../../utils/spotify';

export interface NowPlayingTileProps {
  data: NowPlayingData;
  isEditable: boolean;
  onUpdate: (patch: Partial<NowPlayingData>) => void;
}

function SpotifyMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0 fill-current"
    >
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.59 14.42a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.11-10.55-1.15a.75.75 0 1 1-.34-1.46c4.58-1.05 8.51-.6 11.67 1.33.35.22.46.68.25 1.03Zm1.22-2.72a.94.94 0 0 1-1.29.31c-3.23-1.99-8.15-2.56-11.97-1.4a.94.94 0 1 1-.55-1.8c4.36-1.32 9.79-.68 13.5 1.6.44.27.58.85.31 1.29Zm.11-2.83c-3.87-2.3-10.26-2.51-13.96-1.39a1.12 1.12 0 1 1-.65-2.15c4.25-1.29 11.31-1.04 15.77 1.61a1.12 1.12 0 1 1-1.16 1.93Z" />
    </svg>
  );
}

export function NowPlayingTile({
  data,
  isEditable,
  onUpdate,
}: NowPlayingTileProps) {
  const [urlInput, setUrlInput] = useState(data.spotifyUrl);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setUrlInput(data.spotifyUrl);
  }, [data.spotifyUrl]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handleFetchSpotify = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setError('Paste an open.spotify.com link');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchSpotifyOEmbed(trimmed, controller.signal);
      onUpdate({
        spotifyUrl: result.spotifyUrl,
        title: result.title,
        thumbnailUrl: result.thumbnailUrl,
        contentType: result.contentType,
        isManualOverride: false,
        artist: result.artist ?? '',
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(
        err instanceof Error ? err.message : 'Unable to fetch Spotify metadata',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const validSpotifyLink = parseSpotifyUrl(data.spotifyUrl)?.cleanUrl ?? null;

  return (
    <div className="flex h-full flex-col justify-between gap-3 p-5">
      <div className="flex items-center gap-2">
        <span
          className="text-xs font-medium"
          style={{ color: 'var(--text-muted)' }}
        >
          Now playing
        </span>

        {validSpotifyLink ? (
          <a
            href={validSpotifyLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-tile)',
              color: 'var(--accent)',
            }}
          >
            <SpotifyMark />
            <span>Spotify</span>
            <ExternalLink className="h-3 w-3 opacity-75" strokeWidth={1.5} />
          </a>
        ) : (
          <span
            className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-tile)',
              color: 'var(--text-muted)',
            }}
          >
            <SpotifyMark />
            <span>Spotify</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-3.5">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-tile)',
          }}
        >
          {data.thumbnailUrl ? (
            <img
              src={data.thumbnailUrl}
              alt={data.title || 'Album cover'}
              crossOrigin="anonymous"
              className="h-full w-full object-cover"
            />
          ) : (
            <Disc3
              className="h-7 w-7 opacity-60"
              strokeWidth={1.5}
              style={{ color: 'var(--accent)' }}
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          {isEditable ? (
            <div className="flex flex-col gap-1">
              <input
                type="text"
                aria-label="Song title"
                value={data.title}
                onChange={(e) =>
                  onUpdate({ title: e.target.value, isManualOverride: true })
                }
                placeholder="Song title"
                maxLength={120}
                className="w-full rounded bg-transparent px-1 py-0.5 text-sm font-medium leading-snug outline-none placeholder:opacity-50 focus:ring-1 focus:ring-[var(--accent)]"
                style={{ color: 'var(--text-primary)' }}
              />
              <input
                type="text"
                aria-label="Artist name"
                value={data.artist}
                onChange={(e) =>
                  onUpdate({ artist: e.target.value, isManualOverride: true })
                }
                placeholder="Artist name"
                maxLength={120}
                className="w-full rounded bg-transparent px-1 py-0.5 text-xs leading-snug outline-none placeholder:opacity-50 focus:ring-1 focus:ring-[var(--accent)]"
                style={{ color: 'var(--text-muted)' }}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              <p className="truncate text-sm font-medium leading-snug">
                {data.title || 'Song title'}
              </p>
              <p
                className="truncate text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                {data.artist || 'Artist name'}
              </p>
            </div>
          )}
        </div>
      </div>

      {isEditable && (
        <form
          onSubmit={handleFetchSpotify}
          data-export-ignore="true"
          className="no-export flex flex-col gap-1"
        >
          <div
            className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-tile)',
            }}
          >
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste open.spotify.com link"
              aria-label="Spotify track, album, or playlist URL"
              className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:opacity-50"
              style={{ color: 'var(--text-primary)' }}
            />
            <button
              type="submit"
              disabled={isLoading}
              aria-label="Fetch Spotify oEmbed"
              className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-2 text-[11px] font-medium transition-opacity hover:opacity-85 disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--bg-canvas)',
              }}
            >
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
              ) : (
                <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>Fetch</span>
            </button>
          </div>
          {error && <p className="text-[11px] text-rose-400">{error}</p>}
        </form>
      )}
    </div>
  );
}
