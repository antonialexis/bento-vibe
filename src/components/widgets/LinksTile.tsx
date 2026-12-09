import type { ComponentType } from 'react';
import {
  ArrowUpRight,
  Camera,
  Github,
  Globe,
  Link2,
  Linkedin,
  Mail,
  Music,
  Plus,
  Trash2,
  Twitter,
} from 'lucide-react';
import {
  LINK_ICON_IDS,
  type BentoLink,
  type LinkIconId,
  type LinksData,
} from '../../types/bento';

const MAX_LINKS = 6;

const ICON_COMPONENTS: Record<LinkIconId, ComponentType<{ className?: string }>> = {
  globe: Globe,
  github: Github,
  twitter: Twitter,
  linkedin: Linkedin,
  mail: Mail,
  music: Music,
  camera: Camera,
  link: Link2,
};

function nextIcon(current: LinkIconId): LinkIconId {
  const index = LINK_ICON_IDS.indexOf(current);
  return LINK_ICON_IDS[(index + 1) % LINK_ICON_IDS.length] ?? 'link';
}

function getSafeHref(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'http:' ||
      parsed.protocol === 'https:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export interface LinksTileProps {
  data: LinksData;
  isEditable: boolean;
  onUpdate: (patch: Partial<LinksData>) => void;
}

export function LinksTile({ data, isEditable, onUpdate }: LinksTileProps) {
  const updateItem = (id: string, patch: Partial<BentoLink>): void => {
    onUpdate({
      items: data.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    });
  };

  const removeItem = (id: string): void => {
    onUpdate({ items: data.items.filter((item) => item.id !== id) });
  };

  const addItem = (): void => {
    if (data.items.length >= MAX_LINKS) return;
    const next: BentoLink = {
      id: `link-${Date.now()}`,
      label: 'New link',
      url: 'https://',
      icon: 'link',
    };
    onUpdate({ items: [...data.items, next] });
  };

  return (
    <div className="flex h-full flex-col gap-2.5 p-4">
      <div className="flex items-center gap-2">
        {isEditable ? (
          <input
            type="text"
            value={data.heading}
            onChange={(e) => onUpdate({ heading: e.target.value })}
            placeholder="Links"
            maxLength={48}
            size={Math.max(5, Math.min(18, (data.heading || 'Links').length + 1))}
            className="min-w-0 max-w-[10rem] bg-transparent text-xs font-medium outline-none placeholder:opacity-50"
            style={{ color: 'var(--text-muted)' }}
          />
        ) : (
          <span
            className="truncate text-xs font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            {data.heading || 'Links'}
          </span>
        )}

        {isEditable && data.items.length < MAX_LINKS && (
          <button
            type="button"
            onClick={addItem}
            data-export-ignore="true"
            className="no-export inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-85"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-tile)',
              color: 'var(--accent)',
            }}
          >
            <Plus className="h-3 w-3" />
            <span>Add</span>
          </button>
        )}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[repeat(auto-fit,minmax(132px,1fr))] content-start gap-1.5">
        {data.items.map((item) => {
          const Icon = ICON_COMPONENTS[item.icon];
          if (isEditable) {
            return (
              <div
                key={item.id}
                className="flex min-w-0 items-center gap-1.5 rounded-lg border px-2 py-1.5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-tile)',
                }}
              >
                <button
                  type="button"
                  onClick={() => updateItem(item.id, { icon: nextIcon(item.icon) })}
                  title="Cycle icon"
                  aria-label={`Change icon for ${item.label}`}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-opacity hover:opacity-80"
                  style={{ color: 'var(--accent)' }}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>

                <div className="min-w-0 flex-1">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => updateItem(item.id, { label: e.target.value })}
                    placeholder="Label"
                    maxLength={48}
                    className="w-full bg-transparent text-xs font-medium leading-tight outline-none placeholder:opacity-50"
                  />
                  <input
                    type="url"
                    value={item.url}
                    onChange={(e) => updateItem(item.id, { url: e.target.value })}
                    placeholder="https://..."
                    maxLength={400}
                    className="no-export w-full bg-transparent text-[10px] leading-tight outline-none placeholder:opacity-50"
                    data-export-ignore="true"
                    style={{ color: 'var(--text-muted)' }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  data-export-ignore="true"
                  aria-label={`Remove ${item.label}`}
                  className="no-export shrink-0 rounded p-0.5 opacity-60 transition-opacity hover:opacity-100"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          }

          const safeHref = getSafeHref(item.url);
          const content = (
            <>
              <span className="flex min-w-0 items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate text-xs font-medium">{item.label}</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
            </>
          );

          if (!safeHref) {
            return (
              <div
                key={item.id}
                className="flex min-w-0 items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 opacity-75"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-tile)',
                }}
              >
                {content}
              </div>
            );
          }

          return (
            <a
              key={item.id}
              href={safeHref}
              target={safeHref.startsWith('mailto:') ? undefined : '_blank'}
              rel={safeHref.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
              className="flex min-w-0 items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 transition-colors hover:border-[var(--accent)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-tile)',
              }}
            >
              {content}
            </a>
          );
        })}
      </div>
    </div>
  );
}
