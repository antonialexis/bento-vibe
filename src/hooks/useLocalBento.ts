import { useCallback, useEffect, useRef, useState } from 'react';
import { LAYOUT_PRESET_CONFIGS } from '../constants/themes';
import {
  DEFAULT_BENTO_STATE,
  SPAN_SIZES,
  type BentoState,
  type LayoutPreset,
  type SpanSize,
  type StyleConfig,
  type WidgetDataMap,
  type WidgetItem,
  type WidgetType,
} from '../types/bento';
import { applyAutoFitSpans } from '../utils/autoFit';
import { sanitizeBentoState } from '../utils/sanitize';
import { loadBentoFromStorage, saveBentoToStorage } from '../utils/storage';
import { decodeBentoFromHash, hasShareHash } from '../utils/urlShare';

const SAVE_DEBOUNCE_MS = 300;

interface HydrationResult {
  state: BentoState;
  isSharedView: boolean;
  hasInvalidShareHash: boolean;
}

const widgetPatchers: {
  [K in WidgetType]: (item: WidgetItem, patch: Partial<WidgetDataMap[K]>) => WidgetItem;
} = {
  profile: (item, patch) =>
    item.type === 'profile' ? { ...item, data: { ...item.data, ...patch } } : item,
  nowPlaying: (item, patch) =>
    item.type === 'nowPlaying' ? { ...item, data: { ...item.data, ...patch } } : item,
  mood: (item, patch) =>
    item.type === 'mood' ? { ...item, data: { ...item.data, ...patch } } : item,
  note: (item, patch) =>
    item.type === 'note' ? { ...item, data: { ...item.data, ...patch } } : item,
  photo: (item, patch) =>
    item.type === 'photo' ? { ...item, data: { ...item.data, ...patch } } : item,
  links: (item, patch) =>
    item.type === 'links' ? { ...item, data: { ...item.data, ...patch } } : item,
};

function clearUrlHash(): void {
  if (typeof window === 'undefined') return;
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
}

function hydrateInitialState(): HydrationResult {
  if (typeof window === 'undefined') {
    return {
      state: sanitizeBentoState(DEFAULT_BENTO_STATE),
      isSharedView: false,
      hasInvalidShareHash: false,
    };
  }

  const { hash } = window.location;
  if (hasShareHash(hash)) {
    const decoded = decodeBentoFromHash(hash);
    if (decoded) {
      return { state: decoded, isSharedView: true, hasInvalidShareHash: false };
    }
    return {
      state: loadBentoFromStorage(),
      isSharedView: false,
      hasInvalidShareHash: true,
    };
  }

  return {
    state: loadBentoFromStorage(),
    isSharedView: false,
    hasInvalidShareHash: false,
  };
}

export interface UseLocalBentoReturn {
  state: BentoState;
  isSharedView: boolean;
  hasInvalidShareHash: boolean;
  autoFit: boolean;
  updateStyle: (patch: Partial<StyleConfig>) => void;
  applyLayoutPreset: (preset: LayoutPreset) => void;
  toggleAutoFit: () => void;
  runAutoFit: () => void;
  toggleWidget: (id: WidgetType) => void;
  reorderWidgets: (activeId: WidgetType, overId: WidgetType) => void;
  resizeWidget: (id: WidgetType, span: SpanSize) => void;
  updateWidgetData: <T extends WidgetType>(id: T, patch: Partial<WidgetDataMap[T]>) => void;
  editOwnCopy: () => void;
  exitSharedView: () => void;
  randomizeLayout: () => void;
  resetToDefault: () => void;
}

export function useLocalBento(): UseLocalBentoReturn {
  const [initial] = useState<HydrationResult>(hydrateInitialState);
  const [state, setState] = useState<BentoState>(initial.state);
  const [isSharedView, setIsSharedView] = useState<boolean>(initial.isSharedView);
  const [hasInvalidShareHash, setHasInvalidShareHash] = useState<boolean>(
    initial.hasInvalidShareHash,
  );
  const [autoFit, setAutoFit] = useState<boolean>(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleHashChange = (): void => {
      const next = hydrateInitialState();
      setState(next.state);
      setIsSharedView(next.isSharedView);
      setHasInvalidShareHash(next.hasInvalidShareHash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (isSharedView) return;
    const timer = window.setTimeout(() => saveBentoToStorage(state), SAVE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [state, isSharedView]);

  const updateStyle = useCallback(
    (patch: Partial<StyleConfig>) => {
      if (isSharedView) return;
      setState((prev) => ({ ...prev, style: { ...prev.style, ...patch } }));
    },
    [isSharedView],
  );

  const applyLayoutPreset = useCallback(
    (preset: LayoutPreset) => {
      if (isSharedView) return;
      const config = LAYOUT_PRESET_CONFIGS[preset];
      setState((prev) => {
        const nextWidgets = autoFit
          ? applyAutoFitSpans(prev.widgets, config.columns)
          : prev.widgets.map((w) => ({ ...w, span: config.defaultSpans[w.type] }));
        return {
          ...prev,
          style: { ...prev.style, layoutPreset: preset, gap: config.defaultGap },
          widgets: nextWidgets,
        };
      });
    },
    [isSharedView, autoFit],
  );

  const runAutoFit = useCallback(() => {
    if (isSharedView) return;
    setState((prev) => {
      const cols = LAYOUT_PRESET_CONFIGS[prev.style.layoutPreset].columns;
      return {
        ...prev,
        widgets: applyAutoFitSpans(prev.widgets, cols),
      };
    });
  }, [isSharedView]);

  const toggleAutoFit = useCallback(() => {
    if (isSharedView) return;
    setAutoFit((prevAutoFit) => {
      const next = !prevAutoFit;
      if (next) {
        setState((prev) => {
          const cols = LAYOUT_PRESET_CONFIGS[prev.style.layoutPreset].columns;
          return {
            ...prev,
            widgets: applyAutoFitSpans(prev.widgets, cols),
          };
        });
      }
      return next;
    });
  }, [isSharedView]);

  const toggleWidget = useCallback(
    (id: WidgetType) => {
      if (isSharedView) return;
      setState((prev) => {
        const toggled = prev.widgets.map((w) =>
          w.id === id ? { ...w, enabled: !w.enabled } : w,
        );
        const cols = LAYOUT_PRESET_CONFIGS[prev.style.layoutPreset].columns;
        return {
          ...prev,
          widgets: autoFit ? applyAutoFitSpans(toggled, cols) : toggled,
        };
      });
    },
    [isSharedView, autoFit],
  );

  const reorderWidgets = useCallback(
    (activeId: WidgetType, overId: WidgetType) => {
      if (isSharedView || activeId === overId) return;
      setState((prev) => {
        const oldIndex = prev.widgets.findIndex((w) => w.id === activeId);
        const newIndex = prev.widgets.findIndex((w) => w.id === overId);
        if (oldIndex === -1 || newIndex === -1) return prev;
        const nextWidgets = [...prev.widgets];
        const [moved] = nextWidgets.splice(oldIndex, 1);
        if (!moved) return prev;
        nextWidgets.splice(newIndex, 0, moved);
        const cols = LAYOUT_PRESET_CONFIGS[prev.style.layoutPreset].columns;
        return {
          ...prev,
          widgets: autoFit ? applyAutoFitSpans(nextWidgets, cols) : nextWidgets,
        };
      });
    },
    [isSharedView, autoFit],
  );

  const resizeWidget = useCallback(
    (id: WidgetType, span: SpanSize) => {
      if (isSharedView) return;
      setAutoFit(false);
      setState((prev) => ({
        ...prev,
        widgets: prev.widgets.map((w) => (w.id === id ? { ...w, span } : w)),
      }));
    },
    [isSharedView],
  );

  const updateWidgetData = useCallback(
    <T extends WidgetType>(id: T, patch: Partial<WidgetDataMap[T]>) => {
      if (isSharedView) return;
      const patcher = widgetPatchers[id];
      setState((prev) => {
        const updated = prev.widgets.map((w) => patcher(w, patch));
        const cols = LAYOUT_PRESET_CONFIGS[prev.style.layoutPreset].columns;
        return {
          ...prev,
          widgets: autoFit ? applyAutoFitSpans(updated, cols) : updated,
        };
      });
    },
    [isSharedView, autoFit],
  );

  const editOwnCopy = useCallback(() => {
    saveBentoToStorage(state);
    setIsSharedView(false);
    setHasInvalidShareHash(false);
    clearUrlHash();
  }, [state]);

  const exitSharedView = useCallback(() => {
    setState(loadBentoFromStorage());
    setIsSharedView(false);
    setHasInvalidShareHash(false);
    clearUrlHash();
  }, []);

  const randomizeLayout = useCallback(() => {
    if (isSharedView) return;
    setState((prev) => {
      const shuffled = [...prev.widgets];
      for (let i = shuffled.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const current = shuffled[i];
        const target = shuffled[j];
        if (current && target) {
          shuffled[i] = target;
          shuffled[j] = current;
        }
      }
      if (autoFit) {
        const cols = LAYOUT_PRESET_CONFIGS[prev.style.layoutPreset].columns;
        return { ...prev, widgets: applyAutoFitSpans(shuffled, cols) };
      }
      const nextWidgets = shuffled.map((widget) => {
        const randomSpan =
          SPAN_SIZES[Math.floor(Math.random() * SPAN_SIZES.length)] ?? '1x1';
        return { ...widget, span: randomSpan };
      });
      return { ...prev, widgets: nextWidgets };
    });
  }, [isSharedView, autoFit]);

  const resetToDefault = useCallback(() => {
    const fresh = sanitizeBentoState(DEFAULT_BENTO_STATE);
    saveBentoToStorage(fresh);
    setState(fresh);
    setAutoFit(false);
    setIsSharedView(false);
    setHasInvalidShareHash(false);
    clearUrlHash();
  }, []);

  return {
    state,
    isSharedView,
    hasInvalidShareHash,
    autoFit,
    updateStyle,
    applyLayoutPreset,
    toggleAutoFit,
    runAutoFit,
    toggleWidget,
    reorderWidgets,
    resizeWidget,
    updateWidgetData,
    editOwnCopy,
    exitSharedView,
    randomizeLayout,
    resetToDefault,
  };
}
