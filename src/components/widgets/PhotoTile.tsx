import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus, Maximize, Trash2, Upload } from 'lucide-react';
import { SAMPLE_COVER_IMAGE, type PhotoData } from '../../types/bento';
import { compressImageFile } from '../../utils/imageCompress';

export interface PhotoTileProps {
  data: PhotoData;
  isEditable: boolean;
  onUpdate: (patch: Partial<PhotoData>) => void;
}

export function PhotoTile({ data, isEditable, onUpdate }: PhotoTileProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      setUploadError(null);
      const dataUrl = await compressImageFile(file, 800, 0.82);
      onUpdate({ imageUrl: dataUrl, alt: data.alt || file.name });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to load photo.');
    }
  };

  const toggleFit = (): void => {
    onUpdate({ fit: data.fit === 'cover' ? 'contain' : 'cover' });
  };

  return (
    <div
      className="relative flex h-full min-h-[172px] w-full flex-1 flex-col overflow-hidden"
      style={{ backgroundColor: 'var(--bg-surface)' }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {data.imageUrl ? (
        <img
          src={data.imageUrl}
          alt={data.alt || data.caption || 'Featured photo'}
          crossOrigin="anonymous"
          className={`h-full w-full flex-1 ${
            data.fit === 'contain' ? 'object-contain p-2' : 'object-cover'
          }`}
        />
      ) : (
        <div
          className="flex h-full flex-1 flex-col items-center justify-center gap-2 p-5 text-center"
          style={{ color: 'var(--text-muted)' }}
        >
          <ImagePlus className="h-7 w-7 opacity-60" style={{ color: 'var(--accent)' }} />
          {isEditable ? (
            <div
              data-export-ignore="true"
              className="no-export flex flex-wrap items-center justify-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'var(--bg-tile)',
                  borderColor: 'var(--border-tile)',
                  color: 'var(--text-primary)',
                }}
              >
                Upload photo
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    imageUrl: SAMPLE_COVER_IMAGE,
                    alt: 'Warm desk setup bathed in afternoon sunlight',
                  })
                }
                className="rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: 'transparent',
                  borderColor: 'var(--border-tile)',
                  color: 'var(--text-muted)',
                }}
              >
                Use sample
              </button>
            </div>
          ) : (
            <span className="text-xs opacity-75">No photo added</span>
          )}
        </div>
      )}

      {isEditable && data.imageUrl && (
        <div
          data-export-ignore="true"
          className="no-export absolute bottom-11 right-2.5 z-10 flex items-center gap-1 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100"
        >
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Replace photo"
            aria-label="Replace photo"
            className="flex h-7 w-7 items-center justify-center rounded-lg border shadow-sm backdrop-blur-md"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
              borderColor: 'var(--border-tile)',
              color: 'var(--text-primary)',
            }}
          >
            <Upload className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={toggleFit}
            title={`Toggle fit (${data.fit})`}
            aria-label={`Toggle photo fit, currently ${data.fit}`}
            className="flex h-7 w-7 items-center justify-center rounded-lg border shadow-sm backdrop-blur-md"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
              borderColor: 'var(--border-tile)',
              color: 'var(--text-primary)',
            }}
          >
            <Maximize className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onUpdate({ imageUrl: '' })}
            title="Remove photo"
            aria-label="Remove photo"
            className="flex h-7 w-7 items-center justify-center rounded-lg border shadow-sm backdrop-blur-md"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
              borderColor: 'var(--border-tile)',
              color: 'var(--text-muted)',
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {(isEditable || data.caption) && (
        <div
          className="absolute inset-x-0 bottom-0 px-4 py-2.5"
          style={{
            background: data.imageUrl
              ? 'linear-gradient(to top, rgba(0,0,0,0.68), transparent)'
              : 'transparent',
            color: data.imageUrl ? '#ffffff' : 'var(--text-muted)',
          }}
        >
          {isEditable ? (
            <input
              type="text"
              value={data.caption}
              onChange={(e) => onUpdate({ caption: e.target.value })}
              placeholder="Add a caption..."
              maxLength={120}
              className="w-full bg-transparent text-xs font-medium outline-none placeholder:opacity-70"
            />
          ) : (
            <p className="truncate text-xs font-medium">{data.caption}</p>
          )}
          {uploadError && (
            <p className="no-export mt-0.5 text-[10px] text-rose-300" data-export-ignore="true">
              {uploadError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
