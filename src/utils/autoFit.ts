import type { SpanSize, WidgetItem, WidgetType } from '../types/bento';

interface SpanDimensions {
  w: number;
  h: number;
}

const SHRINK_PRIORITY: readonly WidgetType[] = [
  'links',
  'note',
  'nowPlaying',
  'profile',
  'mood',
  'photo',
];

const EXPAND_WIDTH_PRIORITY: readonly WidgetType[] = [
  'note',
  'links',
  'mood',
  'profile',
  'nowPlaying',
  'photo',
];

const EXPAND_HEIGHT_PRIORITY: readonly WidgetType[] = [
  'note',
  'profile',
  'links',
  'photo',
  'mood',
  'nowPlaying',
];

function getSpanDimensions(span: SpanSize, maxCols: number): SpanDimensions {
  switch (span) {
    case '2x2':
      return { w: Math.min(2, maxCols), h: 2 };
    case '2x1':
      return { w: Math.min(2, maxCols), h: 1 };
    case '1x2':
      return { w: 1, h: 2 };
    case '1x1':
      return { w: 1, h: 1 };
  }
}

function getNaturalSpan(widget: WidgetItem, columns: number): SpanSize {
  const canWide = columns >= 2;
  switch (widget.type) {
    case 'profile':
      return canWide ? '2x1' : '1x1';
    case 'nowPlaying':
      return canWide ? '2x1' : '1x1';
    case 'links':
      return canWide && widget.data.items.length >= 3 ? '2x1' : '1x1';
    case 'note':
      return canWide && widget.data.body.length > 140 ? '2x1' : '1x1';
    case 'mood':
      return '1x1';
    case 'photo':
      return '1x1';
  }
}

function simulateDenseGrid(
  enabled: readonly WidgetItem[],
  spans: ReadonlyMap<WidgetType, SpanSize>,
  columns: number,
): { holes: number; rows: number } {
  const cols = Math.max(1, columns);
  const grid: boolean[][] = [];
  let maxRow = 0;
  let occupied = 0;

  const ensureRows = (needed: number): void => {
    while (grid.length < needed) {
      grid.push(Array<boolean>(cols).fill(false));
    }
  };

  for (const widget of enabled) {
    const span = spans.get(widget.id) ?? '1x1';
    const { w, h } = getSpanDimensions(span, cols);

    let placed = false;
    for (let r = 0; !placed; r += 1) {
      ensureRows(r + h);
      for (let c = 0; c <= cols - w; c += 1) {
        let fits = true;
        for (let dr = 0; dr < h && fits; dr += 1) {
          const row = grid[r + dr];
          for (let dc = 0; dc < w && fits; dc += 1) {
            if (row?.[c + dc]) fits = false;
          }
        }
        if (fits) {
          for (let dr = 0; dr < h; dr += 1) {
            const row = grid[r + dr];
            if (!row) continue;
            for (let dc = 0; dc < w; dc += 1) {
              row[c + dc] = true;
            }
          }
          maxRow = Math.max(maxRow, r + h);
          occupied += w * h;
          placed = true;
          break;
        }
      }
    }
  }

  return { holes: maxRow * cols - occupied, rows: maxRow };
}

interface RefinementMove {
  id: WidgetType;
  nextSpan: SpanSize;
  holes: number;
  rows: number;
}

function evaluateCandidate(
  enabled: readonly WidgetItem[],
  enabledSet: ReadonlySet<WidgetType>,
  spans: ReadonlyMap<WidgetType, SpanSize>,
  columns: number,
  current: { holes: number; rows: number },
  bestMove: RefinementMove | null,
  id: WidgetType,
  nextSpan: SpanSize,
): RefinementMove | null {
  if (!enabledSet.has(id)) return bestMove;
  const prev = spans.get(id);
  if (!prev || prev === nextSpan) return bestMove;

  const candidate = new Map(spans);
  candidate.set(id, nextSpan);
  const result = simulateDenseGrid(enabled, candidate, columns);

  const strictlyBetter =
    result.holes < current.holes && result.rows <= current.rows;
  if (!strictlyBetter) return bestMove;

  if (
    !bestMove ||
    result.holes < bestMove.holes ||
    (result.holes === bestMove.holes && result.rows < bestMove.rows)
  ) {
    return { id, nextSpan, holes: result.holes, rows: result.rows };
  }
  return bestMove;
}

export function computeAutoFitSpans(
  widgets: readonly WidgetItem[],
  columns: number,
): Map<WidgetType, SpanSize> {
  const cols = Math.max(1, columns);
  const enabled = widgets.filter((w) => w.enabled);
  const spans = new Map<WidgetType, SpanSize>();

  for (const widget of widgets) {
    spans.set(widget.id, getNaturalSpan(widget, cols));
  }

  if (enabled.length <= 1) {
    return spans;
  }

  const enabledSet = new Set(enabled.map((w) => w.id));

  for (let pass = 0; pass < 6; pass += 1) {
    const current = simulateDenseGrid(enabled, spans, cols);
    if (current.holes === 0) break;

    let bestMove: RefinementMove | null = null;

    for (const id of SHRINK_PRIORITY) {
      if (spans.get(id) === '2x1') {
        bestMove = evaluateCandidate(
          enabled,
          enabledSet,
          spans,
          cols,
          current,
          bestMove,
          id,
          '1x1',
        );
      }
    }

    if (!bestMove || bestMove.holes > 0) {
      for (const id of EXPAND_WIDTH_PRIORITY) {
        if (cols >= 2 && spans.get(id) === '1x1') {
          bestMove = evaluateCandidate(
            enabled,
            enabledSet,
            spans,
            cols,
            current,
            bestMove,
            id,
            '2x1',
          );
        }
      }
    }

    if (!bestMove || bestMove.holes > 0) {
      for (const id of EXPAND_HEIGHT_PRIORITY) {
        const cur = spans.get(id);
        if (cur === '1x1') {
          bestMove = evaluateCandidate(
            enabled,
            enabledSet,
            spans,
            cols,
            current,
            bestMove,
            id,
            '1x2',
          );
        } else if (cur === '2x1' && cols >= 2) {
          bestMove = evaluateCandidate(
            enabled,
            enabledSet,
            spans,
            cols,
            current,
            bestMove,
            id,
            '2x2',
          );
        }
      }
    }

    if (!bestMove) break;
    spans.set(bestMove.id, bestMove.nextSpan);
  }

  return spans;
}

export function applyAutoFitSpans(
  widgets: readonly WidgetItem[],
  columns: number,
): WidgetItem[] {
  const spans = computeAutoFitSpans(widgets, columns);
  return widgets.map((widget) => {
    const nextSpan = spans.get(widget.id);
    if (!nextSpan || nextSpan === widget.span) return widget;
    return { ...widget, span: nextSpan };
  });
}
