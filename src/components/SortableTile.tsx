import type { CSSProperties, ReactNode } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { EyeOff, GripHorizontal, Maximize2 } from 'lucide-react';
import {
  SPAN_SIZES,
  type SpanSize,
  type WidgetItem,
  type WidgetType,
} from '../types/bento';

const SPAN_CLASS_MAP: Record<SpanSize, string> = {
  '1x1': 'col-span-1 row-span-1',
  '2x1': 'col-span-2 row-span-1',
  '1x2': 'col-span-1 row-span-2',
  '2x2': 'col-span-2 row-span-2',
};

function getNextSpan(current: SpanSize): SpanSize {
  const index = SPAN_SIZES.indexOf(current);
  return SPAN_SIZES[(index + 1) % SPAN_SIZES.length] ?? '1x1';
}

export interface SortableTileProps {
  widget: WidgetItem;
  isEditable: boolean;
  onResize: (id: WidgetType, span: SpanSize) => void;
  onToggle: (id: WidgetType) => void;
  children: ReactNode;
}

export function SortableTile({
  widget,
  isEditable,
  onResize,
  onToggle,
  children,
}: SortableTileProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: widget.id,
    disabled: !isEditable,
  });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    backgroundColor: 'var(--bg-tile)',
    borderColor: 'var(--border-tile)',
    color: 'var(--text-primary)',
    borderRadius: 'var(--tile-radius, 20px)',
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={[
        'group relative flex flex-col overflow-hidden border transition-shadow duration-200',
        SPAN_CLASS_MAP[widget.span],
        isDragging ? 'z-30 opacity-75 shadow-2xl ring-2 ring-[var(--accent)]' : 'shadow-sm',
      ].join(' ')}
    >
      {isEditable && (
        <>
          <div
            data-export-ignore="true"
            className="no-export pointer-events-none absolute right-2 top-2 z-20 flex items-center gap-1 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100"
          >
            <button
              type="button"
              onClick={() => onResize(widget.id, getNextSpan(widget.span))}
              title={`Resize tile (${widget.span})`}
              aria-label={`Cycle ${widget.type} size, currently ${widget.span}`}
              className="pointer-events-auto inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium shadow-sm backdrop-blur-md transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
                borderColor: 'var(--border-tile)',
                color: 'var(--text-primary)',
              }}
            >
              <Maximize2 className="h-3 w-3" />
              <span>{widget.span}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggle(widget.id)}
              title="Hide tile"
              aria-label={`Hide ${widget.type} tile`}
              className="pointer-events-auto inline-flex h-7 w-7 items-center justify-center rounded-lg border shadow-sm backdrop-blur-md transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
                borderColor: 'var(--border-tile)',
                color: 'var(--text-muted)',
              }}
            >
              <EyeOff className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            data-export-ignore="true"
            aria-label={`Drag ${widget.type} tile`}
            className="no-export absolute bottom-2 left-1/2 z-20 inline-flex h-6 w-10 -translate-x-1/2 touch-none cursor-grab items-center justify-center rounded-full border opacity-0 shadow-sm backdrop-blur-md transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 active:cursor-grabbing"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
              borderColor: 'var(--border-tile)',
              color: 'var(--text-muted)',
            }}
            {...attributes}
            {...listeners}
          >
            <GripHorizontal className="h-3.5 w-3.5" />
          </button>
        </>
      )}

      <div className="flex h-full w-full flex-1 flex-col">{children}</div>
    </article>
  );
}
