import type { MoodData } from '../../types/bento';

const ENERGY_LEVELS: readonly MoodData['energy'][] = [1, 2, 3, 4, 5];
const QUICK_EMOJIS = ['🎧', '✨', '☕', '🚀', '🌿', '🌙'] as const;

export interface MoodTileProps {
  data: MoodData;
  isEditable: boolean;
  onUpdate: (patch: Partial<MoodData>) => void;
}

export function MoodTile({ data, isEditable, onUpdate }: MoodTileProps) {
  return (
    <div className="flex h-full flex-col justify-between gap-3 p-5">
      <div className="flex items-start justify-between gap-2">
        <span
          className="text-[11px] font-medium uppercase tracking-wider"
          style={{ color: 'var(--text-muted)' }}
        >
          Mood
        </span>

        {isEditable ? (
          <input
            type="text"
            value={data.emoji}
            onChange={(e) => onUpdate({ emoji: e.target.value })}
            aria-label="Mood emoji"
            maxLength={16}
            className="w-10 rounded-lg bg-transparent text-right text-2xl leading-none outline-none focus:ring-1 focus:ring-[var(--accent)]"
          />
        ) : (
          <span className="text-2xl leading-none" role="img" aria-label={data.label}>
            {data.emoji || '✨'}
          </span>
        )}
      </div>

      <div className="min-w-0">
        {isEditable ? (
          <div className="flex flex-col gap-1">
            <input
              type="text"
              value={data.label}
              onChange={(e) => onUpdate({ label: e.target.value })}
              placeholder="Current vibe"
              maxLength={48}
              className="w-full bg-transparent text-base font-semibold tracking-tight outline-none placeholder:opacity-50 focus:underline"
            />
            <input
              type="text"
              value={data.note}
              onChange={(e) => onUpdate({ note: e.target.value })}
              placeholder="Add a short mood note..."
              maxLength={140}
              className="w-full bg-transparent text-xs outline-none placeholder:opacity-50 focus:underline"
              style={{ color: 'var(--text-muted)' }}
            />
          </div>
        ) : (
          <div>
            <p className="truncate text-base font-semibold tracking-tight">
              {data.label || 'Vibing'}
            </p>
            {data.note && (
              <p
                className="mt-0.5 line-clamp-2 text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                {data.note}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        {isEditable && (
          <div
            data-export-ignore="true"
            className="no-export flex items-center gap-1"
          >
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onUpdate({ emoji })}
                className="flex h-6 w-6 items-center justify-center rounded-md text-xs transition hover:scale-110"
                style={{
                  backgroundColor:
                    data.emoji === emoji ? 'var(--bg-surface)' : 'transparent',
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            Energy
          </span>
          <div className="flex items-center gap-1">
            {ENERGY_LEVELS.map((level) => {
              const active = level <= data.energy;
              return (
                <button
                  key={level}
                  type="button"
                  disabled={!isEditable}
                  onClick={() => onUpdate({ energy: level })}
                  aria-label={`Set energy to ${level} of 5`}
                  className={`h-2 w-4 rounded-full transition ${
                    isEditable ? 'cursor-pointer hover:opacity-90' : 'cursor-default'
                  }`}
                  style={{
                    backgroundColor: active
                      ? 'var(--accent)'
                      : 'var(--border-tile)',
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
