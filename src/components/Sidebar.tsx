import type { ComponentType } from 'react';
import {
  BarChart3,
  Check,
  ChevronDown,
  Flame,
  Image,
  Link2,
  Music,
  RotateCcw,
  Scan,
  Smile,
  StickyNote,
  User,
} from 'lucide-react';
import {
  GAP_PX_MAP,
  RADIUS_PX_MAP,
  THEME_PRESETS,
} from '../constants/themes';
import {
  FONT_FAMILIES,
  GAP_SIZES,
  LAYOUT_PRESETS,
  RADIUS_SIZES,
  type BentoState,
  type FontFamily,
  type LayoutPreset,
  type StyleConfig,
  type ThemeId,
  type WidgetType,
} from '../types/bento';

export type QuickNoteTemplateId = 'obsession' | 'stats';

interface WidgetControlItem {
  id: WidgetType;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

const WIDGET_CONTROLS: readonly WidgetControlItem[] = [
  { id: 'nowPlaying', label: 'Now Playing', icon: Music },
  { id: 'mood', label: 'Status & Mood', icon: Smile },
  { id: 'note', label: 'Quick Note', icon: StickyNote },
  { id: 'photo', label: 'Photo / Cover', icon: Image },
  { id: 'links', label: 'Social Links', icon: Link2 },
  { id: 'profile', label: 'Profile Card', icon: User },
];

const QUICK_TEMPLATES: readonly {
  id: QuickNoteTemplateId;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'obsession', label: 'Obsession', icon: Flame },
  { id: 'stats', label: 'Quick Stats', icon: BarChart3 },
];

const THEME_SWATCH_ORDER: readonly { id: ThemeId; label: string }[] = [
  { id: 'matcha', label: 'Matcha Latte' },
  { id: 'midnight', label: 'Midnight Neon' },
  { id: 'sunset', label: 'Sunset Warmth' },
  { id: 'cream', label: 'Retro Cream' },
];

const FONT_OPTIONS: readonly { id: FontFamily; label: string }[] = [
  { id: 'sans', label: 'Inter' },
  { id: 'mono', label: 'Geist Mono' },
  { id: 'display', label: 'Plus Jakarta Sans' },
];

const LAYOUT_OPTIONS: Record<LayoutPreset, string> = {
  compact: 'Compact 2×3 (2 cols)',
  standard: 'Standard 3×3 (3 cols)',
  wide: 'Wide Bento (4 cols)',
};

function isFontFamily(value: string): value is FontFamily {
  return (FONT_FAMILIES as readonly string[]).includes(value);
}

function isLayoutPreset(value: string): value is LayoutPreset {
  return (LAYOUT_PRESETS as readonly string[]).includes(value);
}

export interface SidebarProps {
  state: BentoState;
  cardBorderWidth: number;
  autoFit: boolean;
  disabled?: boolean;
  onUpdateStyle: (patch: Partial<StyleConfig>) => void;
  onCardBorderWidthChange: (width: number) => void;
  onApplyLayoutPreset: (preset: LayoutPreset) => void;
  onToggleAutoFit: () => void;
  onRunAutoFit: () => void;
  onToggleWidget: (id: WidgetType) => void;
  onApplyQuickTemplate: (template: QuickNoteTemplateId) => void;
  onReset: () => void;
}

export function Sidebar({
  state,
  cardBorderWidth,
  autoFit,
  disabled = false,
  onUpdateStyle,
  onCardBorderWidthChange,
  onApplyLayoutPreset,
  onToggleAutoFit,
  onRunAutoFit,
  onToggleWidget,
  onApplyQuickTemplate,
  onReset,
}: SidebarProps) {
  const { style, widgets } = state;

  const gapIndex = Math.max(0, GAP_SIZES.indexOf(style.gap));
  const radiusIndex = Math.max(0, RADIUS_SIZES.indexOf(style.radius));

  const isWidgetEnabled = (id: WidgetType): boolean =>
    widgets.some((w) => w.id === id && w.enabled);

  return (
    <aside
      aria-label="Customize Bento card"
      className="flex w-full shrink-0 flex-col justify-between gap-2.5 border-b border-white/8 bg-[#121317] p-3 text-[#f2f3f5] lg:h-full lg:w-[288px] lg:overflow-hidden lg:border-b-0 lg:border-r"
    >
      <div className="flex flex-col gap-3">
        <section className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-medium text-[#9ca3af]">Add widget</h2>
            <span className="font-mono text-[11px] tabular-nums text-[#6b7280]">
              {widgets.filter((w) => w.enabled).length}/{widgets.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1">
            {WIDGET_CONTROLS.map(({ id, label, icon: Icon }) => {
              const enabled = isWidgetEnabled(id);
              return (
                <button
                  key={id}
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  disabled={disabled}
                  onClick={() => onToggleWidget(id)}
                  className={[
                    'flex h-7 items-center justify-between gap-1 rounded-lg border px-2 text-left text-[11px] transition-colors',
                    enabled
                      ? 'border-white/12 bg-[#1c1e24] text-[#f2f3f5]'
                      : 'border-white/[0.04] bg-transparent text-[#9ca3af] hover:bg-white/[0.04] hover:text-[#e5e7eb]',
                  ].join(' ')}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#9ca3af]" strokeWidth={1.5} />
                    <span className="truncate font-medium">{label}</span>
                  </span>
                  <span
                    className={[
                      'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors',
                      enabled
                        ? 'border-[#f2f3f5] bg-[#f2f3f5] text-[#0d0e11]'
                        : 'border-white/15 bg-transparent',
                    ].join(' ')}
                  >
                    {enabled && <Check className="h-2.5 w-2.5" strokeWidth={2.25} />}
                  </span>
                </button>
              );
            })}

            {QUICK_TEMPLATES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                disabled={disabled}
                onClick={() => onApplyQuickTemplate(id)}
                title="Insert template into Quick Note tile"
                className="flex h-7 items-center justify-between gap-1 rounded-lg border border-dashed border-white/10 px-2 text-left text-[11px] text-[#9ca3af] transition-colors hover:border-white/20 hover:bg-white/[0.04] hover:text-[#e5e7eb]"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#6b7280]" strokeWidth={1.5} />
                  <span className="truncate font-medium">{label}</span>
                </span>
                <span className="shrink-0 text-[10px] text-[#6b7280]">+</span>
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2 border-t border-white/8 pt-2.5">
          <h2 className="text-[11px] font-medium text-[#9ca3af]">Theme &amp; styling</h2>

          <div className="grid grid-cols-2 gap-1.5">
            {THEME_SWATCH_ORDER.map(({ id, label }) => {
              const preset = THEME_PRESETS[id];
              const active = style.theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onUpdateStyle({ theme: id })}
                  className={[
                    'flex flex-col gap-1 rounded-lg border px-2 py-1.5 text-left transition-colors',
                    active
                      ? 'border-[#f2f3f5]/60 bg-[#1e2027]'
                      : 'border-white/8 bg-[#17191f] hover:border-white/16',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-1">
                    <span
                      className="h-3 w-3 rounded-full border border-white/15"
                      style={{ backgroundColor: preset.vars['--bg-canvas'] }}
                    />
                    <span
                      className="h-3 w-3 rounded-full border border-white/15"
                      style={{ backgroundColor: preset.vars['--bg-tile'] }}
                    />
                    <span
                      className="h-3 w-3 rounded-full border border-white/15"
                      style={{ backgroundColor: preset.vars['--accent'] }}
                    />
                  </div>
                  <span className="truncate text-[11px] font-medium text-[#e5e7eb]">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 pt-0.5">
            <label className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#9ca3af]">Gaps</span>
                <span className="font-mono text-[10px] tabular-nums text-[#e5e7eb]">
                  {GAP_PX_MAP[style.gap]}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={GAP_SIZES.length - 1}
                step={1}
                disabled={disabled}
                value={gapIndex}
                onChange={(e) => {
                  const next = GAP_SIZES[Number(e.target.value)];
                  if (next) onUpdateStyle({ gap: next });
                }}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/12 accent-[#f2f3f5]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#9ca3af]">Roundness</span>
                <span className="font-mono text-[10px] tabular-nums text-[#e5e7eb]">
                  {RADIUS_PX_MAP[style.radius]}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={RADIUS_SIZES.length - 1}
                step={1}
                disabled={disabled}
                value={radiusIndex}
                onChange={(e) => {
                  const next = RADIUS_SIZES[Number(e.target.value)];
                  if (next) onUpdateStyle({ radius: next });
                }}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/12 accent-[#f2f3f5]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#9ca3af]">Card border</span>
                <span className="font-mono text-[10px] tabular-nums text-[#e5e7eb]">
                  {cardBorderWidth}px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={1}
                disabled={disabled}
                value={cardBorderWidth}
                onChange={(e) => onCardBorderWidthChange(Number(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/12 accent-[#f2f3f5]"
              />
            </label>
          </div>
        </section>

        <section className="flex flex-col gap-2 border-t border-white/8 pt-2.5">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="sidebar-font-select"
              className="text-[11px] font-medium text-[#9ca3af]"
            >
              Typography
            </label>
            <div className="relative">
              <select
                id="sidebar-font-select"
                disabled={disabled}
                value={style.font === 'serif' ? 'sans' : style.font}
                onChange={(e) => {
                  if (isFontFamily(e.target.value)) {
                    onUpdateStyle({ font: e.target.value });
                  }
                }}
                className="h-8 w-full cursor-pointer appearance-none rounded-lg border border-white/10 bg-[#17191f] pl-2.5 pr-8 text-xs font-medium text-[#f2f3f5] outline-none transition-colors hover:border-white/20 focus:border-[#f2f3f5]/60 disabled:opacity-50"
              >
                {FONT_OPTIONS.map(({ id, label }) => (
                  <option
                    key={id}
                    value={id}
                    className="bg-[#17191f] text-[#f2f3f5]"
                  >
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9ca3af]"
                strokeWidth={1.5}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="sidebar-layout-select"
                className="text-[11px] font-medium text-[#9ca3af]"
              >
                Layout preset
              </label>
              <button
                type="button"
                disabled={disabled}
                onClick={onRunAutoFit}
                className="text-[11px] font-medium text-[#9ca3af] transition-colors hover:text-[#f2f3f5]"
              >
                Fit now
              </button>
            </div>
            <div className="relative">
              <select
                id="sidebar-layout-select"
                disabled={disabled}
                value={style.layoutPreset}
                onChange={(e) => {
                  if (isLayoutPreset(e.target.value)) {
                    onApplyLayoutPreset(e.target.value);
                  }
                }}
                className="h-8 w-full cursor-pointer appearance-none rounded-lg border border-white/10 bg-[#17191f] pl-2.5 pr-8 text-xs font-medium text-[#f2f3f5] outline-none transition-colors hover:border-white/20 focus:border-[#f2f3f5]/60 disabled:opacity-50"
              >
                {LAYOUT_PRESETS.map((presetId) => (
                  <option
                    key={presetId}
                    value={presetId}
                    className="bg-[#17191f] text-[#f2f3f5]"
                  >
                    {LAYOUT_OPTIONS[presetId]}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9ca3af]"
                strokeWidth={1.5}
              />
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={autoFit}
            disabled={disabled}
            onClick={onToggleAutoFit}
            className={[
              'flex h-8 items-center justify-between rounded-lg border px-2.5 text-xs transition-colors',
              autoFit
                ? 'border-[#f2f3f5]/60 bg-[#1e2027] text-[#f2f3f5]'
                : 'border-white/8 bg-[#17191f] text-[#9ca3af] hover:border-white/16 hover:text-[#e5e7eb]',
            ].join(' ')}
          >
            <span className="flex items-center gap-2 font-medium">
              <Scan className="h-3.5 w-3.5 text-[#9ca3af]" strokeWidth={1.5} />
              <span>Auto-fit dimensions</span>
            </span>
            <span
              className={[
                'relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors',
                autoFit ? 'bg-[#f2f3f5]' : 'bg-white/15',
              ].join(' ')}
            >
              <span
                className={[
                  'inline-block h-3 w-3 rounded-full transition-transform',
                  autoFit
                    ? 'translate-x-3.5 bg-[#0d0e11]'
                    : 'translate-x-0.5 bg-[#9ca3af]',
                ].join(' ')}
              />
            </span>
          </button>
        </section>
      </div>

      <div className="border-t border-white/8 pt-2.5">
        <button
          type="button"
          disabled={disabled}
          onClick={onReset}
          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-white/8 bg-[#17191f] px-3 text-xs font-medium text-[#9ca3af] transition-colors hover:border-white/16 hover:text-[#f2f3f5]"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Reset to defaults</span>
        </button>
      </div>
    </aside>
  );
}
