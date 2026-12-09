import { useCallback, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { BentoCanvas } from './components/BentoCanvas';
import { Sidebar, type QuickNoteTemplateId } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { useLocalBento } from './hooks/useLocalBento';
import type { NoteData } from './types/bento';

const QUICK_NOTE_TEMPLATES: Record<QuickNoteTemplateId, NoteData> = {
  obsession: {
    tag: 'Obsession',
    title: 'Current obsession',
    body: 'Pour-over coffee, tactile mechanical keycaps, and local-first tools.',
  },
  stats: {
    tag: 'Stats',
    title: 'This week',
    body: '42 commits shipped · 18 km run · 2 books on the desk',
  },
};

export function App() {
  const {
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
  } = useLocalBento();

  const [cardBorderWidth, setCardBorderWidth] = useState<number>(1);

  const handleApplyQuickTemplate = useCallback(
    (templateId: QuickNoteTemplateId) => {
      if (isSharedView) return;
      const noteWidget = state.widgets.find((w) => w.id === 'note');
      if (noteWidget && !noteWidget.enabled) {
        toggleWidget('note');
      }
      updateWidgetData('note', QUICK_NOTE_TEMPLATES[templateId]);
    },
    [isSharedView, state.widgets, toggleWidget, updateWidgetData],
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0c0f] text-[#f2f3f5] lg:h-screen lg:overflow-hidden">
      <TopBar
        state={state}
        isSharedView={isSharedView}
        onRandomize={randomizeLayout}
        onEditOwnCopy={editOwnCopy}
        onExitSharedView={exitSharedView}
      />

      {hasInvalidShareHash && (
        <div
          className="border-b border-white/8 bg-[#171920] px-4 py-2 sm:px-6"
          role="alert"
        >
          <div className="flex items-center gap-2 text-xs text-[#9ca3af]">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" strokeWidth={1.5} />
            <span>
              The shared link could not be decoded. Loaded your local Bento card instead.
            </span>
          </div>
        </div>
      )}

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row lg:overflow-hidden">
        {!isSharedView && (
          <Sidebar
            state={state}
            cardBorderWidth={cardBorderWidth}
            autoFit={autoFit}
            disabled={isSharedView}
            onUpdateStyle={updateStyle}
            onCardBorderWidthChange={setCardBorderWidth}
            onApplyLayoutPreset={applyLayoutPreset}
            onToggleAutoFit={toggleAutoFit}
            onRunAutoFit={runAutoFit}
            onToggleWidget={toggleWidget}
            onApplyQuickTemplate={handleApplyQuickTemplate}
            onReset={resetToDefault}
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <BentoCanvas
            state={state}
            isEditable={!isSharedView}
            cardBorderWidth={cardBorderWidth}
            onReorder={reorderWidgets}
            onResize={resizeWidget}
            onToggle={toggleWidget}
            onUpdateWidgetData={updateWidgetData}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
