import { useMemo, useState, type CSSProperties } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Minus, Move, Plus } from 'lucide-react';
import {
  FONT_STACK_MAP,
  GAP_PX_MAP,
  RADIUS_PX_MAP,
  THEME_PRESETS,
} from '../constants/themes';
import {
  WIDGET_TYPES,
  type BentoState,
  type LayoutPreset,
  type SpanSize,
  type WidgetDataMap,
  type WidgetItem,
  type WidgetType,
} from '../types/bento';
import { SortableTile } from './SortableTile';
import { LinksTile } from './widgets/LinksTile';
import { MoodTile } from './widgets/MoodTile';
import { NowPlayingTile } from './widgets/NowPlayingTile';
import { PhotoTile } from './widgets/PhotoTile';
import { ProfileTile } from './widgets/ProfileTile';
import { QuickNoteTile } from './widgets/QuickNoteTile';

const LAYOUT_GRID_CLASSES: Record<LayoutPreset, string> = {
  compact: 'grid-cols-2 max-w-[680px]',
  standard: 'grid-cols-2 md:grid-cols-3 max-w-[920px]',
  wide: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 max-w-[1140px]',
};

const LAYOUT_FRAME_WIDTH: Record<LayoutPreset, string> = {
  compact: 'max-w-[728px]',
  standard: 'max-w-[968px]',
  wide: 'max-w-[1188px]',
};

const MIN_ZOOM = 50;
const MAX_ZOOM = 150;
const ZOOM_STEP = 10;

function isWidgetType(value: string | number): value is WidgetType {
  return (
    typeof value === 'string' &&
    (WIDGET_TYPES as readonly string[]).includes(value)
  );
}

export interface BentoCanvasProps {
  state: BentoState;
  isEditable: boolean;
  cardBorderWidth?: number;
  onReorder: (activeId: WidgetType, overId: WidgetType) => void;
  onResize: (id: WidgetType, span: SpanSize) => void;
  onToggle: (id: WidgetType) => void;
  onUpdateWidgetData: <T extends WidgetType>(
    id: T,
    patch: Partial<WidgetDataMap[T]>,
  ) => void;
}

export function BentoCanvas({
  state,
  isEditable,
  cardBorderWidth = 1,
  onReorder,
  onResize,
  onToggle,
  onUpdateWidgetData,
}: BentoCanvasProps) {
  const [zoom, setZoom] = useState<number>(100);
  const zoomScale = zoom / 100;

  const zoomModifier = useMemo<Modifier>(
    () =>
      ({ transform }) => ({
        ...transform,
        x: transform.x / zoomScale,
        y: transform.y / zoomScale,
      }),
    [zoomScale],
  );

  const zoomOut = (): void =>
    setZoom((prev) => Math.max(MIN_ZOOM, prev - ZOOM_STEP));
  const zoomIn = (): void =>
    setZoom((prev) => Math.min(MAX_ZOOM, prev + ZOOM_STEP));
  const resetZoom = (): void => setZoom(100);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const visibleWidgets = state.widgets.filter((widget) => widget.enabled);
  const theme = THEME_PRESETS[state.style.theme];
  const gapPx = GAP_PX_MAP[state.style.gap];
  const radiusPx = RADIUS_PX_MAP[state.style.radius];
  const fontStack = FONT_STACK_MAP[state.style.font];

  const workspaceStyle: CSSProperties = {
    backgroundColor: '#0b0c0f',
    backgroundImage:
      'radial-gradient(rgba(255, 255, 255, 0.11) 1px, transparent 1px)',
    backgroundSize: '20px 20px',
  };

  const canvasStyle = {
    ...theme.vars,
    '--tile-radius': radiusPx,
    '--tile-border-width': `${cardBorderWidth}px`,
    backgroundColor: 'var(--bg-canvas)',
    color: 'var(--text-primary)',
    fontFamily: fontStack,
  } as CSSProperties;

  const handleDragEnd = (event: DragEndEvent): void => {
    if (!isEditable) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    if (isWidgetType(active.id) && isWidgetType(over.id)) {
      onReorder(active.id, over.id);
    }
  };

  const renderWidgetContent = (widget: WidgetItem) => {
    switch (widget.type) {
      case 'profile':
        return (
          <ProfileTile
            data={widget.data}
            isEditable={isEditable}
            onUpdate={(patch) => onUpdateWidgetData('profile', patch)}
          />
        );
      case 'nowPlaying':
        return (
          <NowPlayingTile
            data={widget.data}
            isEditable={isEditable}
            onUpdate={(patch) => onUpdateWidgetData('nowPlaying', patch)}
          />
        );
      case 'mood':
        return (
          <MoodTile
            data={widget.data}
            isEditable={isEditable}
            onUpdate={(patch) => onUpdateWidgetData('mood', patch)}
          />
        );
      case 'note':
        return (
          <QuickNoteTile
            data={widget.data}
            isEditable={isEditable}
            onUpdate={(patch) => onUpdateWidgetData('note', patch)}
          />
        );
      case 'photo':
        return (
          <PhotoTile
            data={widget.data}
            isEditable={isEditable}
            onUpdate={(patch) => onUpdateWidgetData('photo', patch)}
          />
        );
      case 'links':
        return (
          <LinksTile
            data={widget.data}
            isEditable={isEditable}
            onUpdate={(patch) => onUpdateWidgetData('links', patch)}
          />
        );
    }
  };

  return (
    <div
      style={workspaceStyle}
      className="relative flex min-h-full w-full flex-1 flex-col items-center justify-center overflow-auto px-4 pt-6 pb-20 sm:px-8 sm:pt-8 sm:pb-24"
    >
      <div
        className={[
          'w-full rounded-[28px] border border-white/10 bg-[#12141a]/80 p-2 shadow-[0_24px_80px_rgba(0,0,0,0.55)] transition-transform duration-150',
          zoom > 100 ? 'mt-2 origin-top' : 'my-auto origin-center',
          LAYOUT_FRAME_WIDTH[state.style.layoutPreset],
        ].join(' ')}
        style={{ transform: `scale(${zoomScale})` }}
      >
        <section
          id="bento-export-canvas"
          data-theme={state.style.theme}
          style={canvasStyle}
          className="w-full rounded-[20px] p-5 transition-colors duration-200 sm:p-6 [&_article]:[border-width:var(--tile-border-width,1px)]"
        >
          {visibleWidgets.length === 0 ? (
            <div
              className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center"
              style={{
                borderColor: 'var(--border-tile)',
                color: 'var(--text-muted)',
              }}
            >
              <p className="text-sm font-medium">All tiles are hidden</p>
              <p className="mt-1 text-xs opacity-80">
                Enable a widget in the sidebar to populate your card
              </p>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              modifiers={[zoomModifier]}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={visibleWidgets.map((widget) => widget.id)}
                strategy={rectSortingStrategy}
              >
                <div
                  className={[
                    'mx-auto grid w-full grid-flow-dense auto-rows-[minmax(172px,auto)]',
                    LAYOUT_GRID_CLASSES[state.style.layoutPreset],
                  ].join(' ')}
                  style={{ gap: gapPx }}
                >
                  {visibleWidgets.map((widget) => (
                    <SortableTile
                      key={widget.id}
                      widget={widget}
                      isEditable={isEditable}
                      onResize={onResize}
                      onToggle={onToggle}
                    >
                      {renderWidgetContent(widget)}
                    </SortableTile>
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </section>
      </div>

      <div
        data-export-ignore="true"
        className={[
          'no-export fixed bottom-5 left-1/2 z-30 inline-flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-full border border-white/12 bg-[#14161c]/95 px-2.5 py-1.5 text-xs text-[#9ca3af] shadow-[0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-md',
          isEditable ? 'lg:left-[calc(50%+138px)]' : '',
        ].join(' ')}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#d1d5db] transition-colors hover:bg-white/10 hover:text-[#f2f3f5] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={resetZoom}
            title="Reset zoom to 100%"
            aria-label={`Zoom ${zoom}%, click to reset to 100%`}
            className="min-w-[3rem] rounded-full px-1.5 py-0.5 text-center font-mono text-[11px] tabular-nums text-[#e5e7eb] transition-colors hover:bg-white/10"
          >
            {zoom}%
          </button>
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#d1d5db] transition-colors hover:bg-white/10 hover:text-[#f2f3f5] disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <span className="h-3 w-px bg-white/10" aria-hidden="true" />

        {isEditable ? (
          <span className="inline-flex items-center gap-1.5 pr-1.5 text-[#9ca3af]">
            <Move className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Drag tiles to rearrange</span>
          </span>
        ) : (
          <span className="pr-1.5 text-[#9ca3af]">Read-only preview</span>
        )}
      </div>
    </div>
  );
}
