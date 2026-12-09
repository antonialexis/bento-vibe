import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  LayoutGrid,
  Link2,
  Loader2,
  Pencil,
  Shuffle,
} from 'lucide-react';
import type { BentoState } from '../types/bento';
import { exportBentoToPng } from '../utils/exportPng';
import { encodeBentoToHash } from '../utils/urlShare';

const EXPORT_CANVAS_ID = 'bento-export-canvas';
const LONG_URL_THRESHOLD = 4000;

async function copyTextToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

export interface TopBarProps {
  state: BentoState;
  isSharedView: boolean;
  onRandomize: () => void;
  onEditOwnCopy: () => void;
  onExitSharedView: () => void;
}

export function TopBar({
  state,
  isSharedView,
  onRandomize,
  onEditOwnCopy,
  onExitSharedView,
}: TopBarProps) {
  const [copied, setCopied] = useState(false);
  const [urlWarning, setUrlWarning] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyShareLink = async (): Promise<void> => {
    try {
      setActionError(null);
      const hash = encodeBentoToHash(state);
      const base = `${window.location.origin}${window.location.pathname}${window.location.search}`;
      const fullUrl = `${base}${hash}`;

      window.history.replaceState(null, '', hash);
      await copyTextToClipboard(fullUrl);

      setUrlWarning(fullUrl.length > LONG_URL_THRESHOLD);
      setCopied(true);

      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2200);
    } catch {
      setActionError('Could not copy share link to clipboard');
    }
  };

  const handleDownloadPng = async (): Promise<void> => {
    try {
      setActionError(null);
      setIsExporting(true);
      await exportBentoToPng(EXPORT_CANVAS_ID, 'bentovibe-card.png');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to export PNG',
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/8 bg-[#111216]/95 text-[#f2f3f5] backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-[#1c1e24] text-[#f2f3f5]">
              <LayoutGrid className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-sm font-medium tracking-tight">BentoVibe</span>
          </div>
          <span className="hidden h-4 w-px bg-white/10 sm:inline-block" aria-hidden="true" />
          <span className="hidden text-xs text-[#6b7280] sm:inline-block">
            {isSharedView ? 'Shared view' : 'Saved locally'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!isSharedView && (
            <button
              type="button"
              onClick={onRandomize}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-[#181a20] px-3 text-xs font-medium text-[#d1d5db] transition-colors hover:border-white/18 hover:text-[#f2f3f5]"
            >
              <Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Randomize</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-[#181a20] px-3 text-xs font-medium text-[#d1d5db] transition-colors hover:border-white/18 hover:text-[#f2f3f5]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.75} />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span className="hidden sm:inline">Copy Share Link</span>
                <span className="sm:hidden">Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadPng}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#f2f3f5] px-3.5 text-xs font-medium text-[#0d0e11] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
            ) : (
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>{isExporting ? 'Exporting' : 'Download PNG'}</span>
          </button>
        </div>
      </div>

      {isSharedView && (
        <div className="border-t border-white/8 bg-[#171920] px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#9ca3af]">
              <Eye className="h-4 w-4 shrink-0 text-[#e5e7eb]" strokeWidth={1.5} />
              <span>
                Viewing a shared read-only card. Your local card is untouched.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExitSharedView}
                className="h-7 rounded-lg px-2.5 text-xs font-medium text-[#9ca3af] transition-colors hover:bg-white/[0.05] hover:text-[#f2f3f5]"
              >
                Back to mine
              </button>
              <button
                type="button"
                onClick={onEditOwnCopy}
                className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-[#f2f3f5] px-3 text-xs font-medium text-[#0d0e11] transition-opacity hover:opacity-90"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Edit My Own Copy</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {(actionError || urlWarning) && (
        <div className="border-t border-white/8 bg-[#14161c] px-4 py-1.5 text-center text-xs">
          {actionError ? (
            <span className="text-rose-400">{actionError}</span>
          ) : (
            <span className="text-[#9ca3af]">
              Share link copied — URL is long due to embedded photos
            </span>
          )}
        </div>
      )}
    </header>
  );
}
