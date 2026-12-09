import { useRef, useState, type ChangeEvent } from 'react';
import { Camera, MapPin } from 'lucide-react';
import {
  AVAILABILITY_STATES,
  type Availability,
  type ProfileData,
} from '../../types/bento';
import { compressImageFile } from '../../utils/imageCompress';

const AVAILABILITY_DOT_CLASS: Record<Availability, string> = {
  available: 'bg-emerald-400',
  focus: 'bg-amber-400',
  busy: 'bg-rose-400',
  offline: 'bg-zinc-400',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BV';
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function nextAvailability(current: Availability): Availability {
  const index = AVAILABILITY_STATES.indexOf(current);
  return AVAILABILITY_STATES[(index + 1) % AVAILABILITY_STATES.length] ?? 'available';
}

export interface ProfileTileProps {
  data: ProfileData;
  isEditable: boolean;
  onUpdate: (patch: Partial<ProfileData>) => void;
}

export function ProfileTile({ data, isEditable, onUpdate }: ProfileTileProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleAvatarChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      setUploadError(null);
      const dataUrl = await compressImageFile(file, 400, 0.85);
      onUpdate({ avatarUrl: dataUrl });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  return (
    <div className="flex h-full flex-col justify-between gap-3 p-5">
      <div className="flex items-start gap-3.5">
        <div className="relative shrink-0">
          <div
            className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border text-base font-semibold"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-tile)',
              color: 'var(--accent)',
            }}
          >
            {data.avatarUrl ? (
              <img
                src={data.avatarUrl}
                alt={data.name || 'Profile avatar'}
                crossOrigin="anonymous"
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{getInitials(data.name)}</span>
            )}
          </div>

          {isEditable && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                data-export-ignore="true"
                aria-label="Upload profile avatar"
                className="no-export absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border shadow-sm transition hover:scale-105"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-tile)',
                  color: 'var(--text-primary)',
                }}
              >
                <Camera className="h-3 w-3" />
              </button>
            </>
          )}
        </div>

        <div className="min-w-0 flex-1">
          {isEditable ? (
            <div className="flex flex-col gap-0.5">
              <input
                type="text"
                value={data.name}
                onChange={(e) => onUpdate({ name: e.target.value })}
                placeholder="Your name"
                maxLength={80}
                className="w-full bg-transparent text-base font-semibold tracking-tight outline-none placeholder:opacity-50 focus:underline"
              />
              <input
                type="text"
                value={data.handle}
                onChange={(e) => onUpdate({ handle: e.target.value })}
                placeholder="@handle"
                maxLength={60}
                className="w-full bg-transparent text-xs outline-none placeholder:opacity-50 focus:underline"
                style={{ color: 'var(--text-muted)' }}
              />
            </div>
          ) : (
            <div>
              <h2 className="truncate text-base font-semibold tracking-tight">
                {data.name}
              </h2>
              {data.handle && (
                <p className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                  {data.handle}
                </p>
              )}
            </div>
          )}

          <div className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-tile)',
              color: 'var(--text-muted)',
            }}
          >
            <button
              type="button"
              disabled={!isEditable}
              onClick={() =>
                onUpdate({ availability: nextAvailability(data.availability) })
              }
              title={isEditable ? `Status: ${data.availability} (click to cycle)` : data.availability}
              className={`h-2 w-2 shrink-0 rounded-full ${AVAILABILITY_DOT_CLASS[data.availability]} ${isEditable ? 'cursor-pointer' : 'cursor-default'}`}
            />
            {isEditable ? (
              <input
                type="text"
                value={data.statusText}
                onChange={(e) => onUpdate({ statusText: e.target.value })}
                placeholder="Status"
                maxLength={60}
                className="w-28 bg-transparent text-[11px] outline-none placeholder:opacity-50"
                style={{ color: 'var(--text-primary)' }}
              />
            ) : (
              <span className="truncate" style={{ color: 'var(--text-primary)' }}>
                {data.statusText || data.availability}
              </span>
            )}
          </div>
        </div>
      </div>

      {isEditable ? (
        <textarea
          value={data.bio}
          onChange={(e) => onUpdate({ bio: e.target.value })}
          placeholder="Write a short bio..."
          maxLength={240}
          rows={2}
          className="w-full resize-none bg-transparent text-xs leading-relaxed outline-none placeholder:opacity-50"
          style={{ color: 'var(--text-muted)' }}
        />
      ) : (
        data.bio && (
          <p
            className="line-clamp-3 text-xs leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            {data.bio}
          </p>
        )
      )}

      <div className="flex items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
        <div className="flex min-w-0 items-center gap-1">
          <MapPin className="h-3 w-3 shrink-0" style={{ color: 'var(--accent)' }} />
          {isEditable ? (
            <input
              type="text"
              value={data.location}
              onChange={(e) => onUpdate({ location: e.target.value })}
              placeholder="Location"
              maxLength={80}
              className="w-full bg-transparent text-[11px] outline-none placeholder:opacity-50"
            />
          ) : (
            <span className="truncate">{data.location}</span>
          )}
        </div>
        {uploadError && (
          <span className="no-export text-[10px] text-rose-400" data-export-ignore="true">
            {uploadError}
          </span>
        )}
      </div>
    </div>
  );
}
