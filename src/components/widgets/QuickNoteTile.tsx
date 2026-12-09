import type { NoteData } from '../../types/bento';

export interface QuickNoteTileProps {
  data: NoteData;
  isEditable: boolean;
  onUpdate: (patch: Partial<NoteData>) => void;
}

export function QuickNoteTile({
  data,
  isEditable,
  onUpdate,
}: QuickNoteTileProps) {
  return (
    <div className="flex h-full flex-col justify-between gap-2.5 p-5">
      <div className="flex items-center justify-between gap-2">
        {isEditable ? (
          <input
            type="text"
            value={data.tag}
            onChange={(e) => onUpdate({ tag: e.target.value })}
            placeholder="Tag"
            maxLength={32}
            className="w-24 rounded-full border px-2.5 py-0.5 text-[11px] font-medium outline-none placeholder:opacity-50"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-tile)',
              color: 'var(--accent)',
            }}
          />
        ) : (
          data.tag && (
            <span
              className="inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-tile)',
                color: 'var(--accent)',
              }}
            >
              {data.tag}
            </span>
          )
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5">
        {isEditable ? (
          <>
            <input
              type="text"
              value={data.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="Note title"
              maxLength={80}
              className="w-full bg-transparent text-sm font-semibold tracking-tight outline-none placeholder:opacity-50 focus:underline"
            />
            <textarea
              value={data.body}
              onChange={(e) => onUpdate({ body: e.target.value })}
              placeholder="Jot down a status update or thought..."
              maxLength={360}
              rows={4}
              className="w-full flex-1 resize-none bg-transparent text-xs leading-relaxed outline-none placeholder:opacity-50"
              style={{ color: 'var(--text-muted)' }}
            />
          </>
        ) : (
          <>
            {data.title && (
              <h3 className="text-sm font-semibold tracking-tight">
                {data.title}
              </h3>
            )}
            <p
              className="whitespace-pre-wrap text-xs leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {data.body}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
