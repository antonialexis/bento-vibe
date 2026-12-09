# AGENTS.md — BentoVibe Engineering Guide

Concise instructions for coding agents working in this repository. Follow `SPEC.md` as the source of truth for behavior and schema.

## 1. Stack & Commands

- **Stack**: React, Vite, TypeScript (`strict`), Tailwind CSS, `@dnd-kit/core`, `html-to-image`, `lucide-react`, `lz-string`.
- **Commands**:
  - `npm run dev` — start local Vite dev server
  - `npm run build` — production build (must succeed with zero TS/Vite errors)
  - `npx tsc --noEmit` — strict type check
  - `npm run lint` — run linter (when configured)

## 2. Architecture & Modularity Rules

- **Small, focused files**: Keep every component and library module single-purpose and concise (aim for **<= 180 lines**; split forms/helpers early rather than growing monoliths).
- **Single source of truth**: Define all domain types in `src/types/bento.ts`. Never duplicate union types (`ThemeId`, `WidgetId`, etc.) across components.
- **No `any` or unsafe casts**: Use strict TypeScript and `unknown` + type guards for external data (`localStorage`, URL hash, Spotify oEmbed JSON).
- **Pure logic in `src/lib/`**: Keep persistence (`storage.ts`), URL compression (`share.ts`), Spotify oEmbed (`spotify.ts`), sanitization (`sanitize.ts`), and PNG export (`exportImage.ts`) framework-agnostic so they are easy to test and reason about.

## 3. Critical Invariants & Guardrails

### State, Persistence & Share Mode
- **Auto-save**: Debounce `localStorage` writes (`bentovibe:state:v1`, ~300ms) only in **edit mode**.
- **Read-only `#v=` links**: Opening a `#v=...` URL must hydrate read-only mode **without** overwriting the user's `localStorage`. Only persist when the user explicitly clicks **Remix / Edit a copy**.
- **Sanitize everything**: Both `localStorage` and `#v=` payloads must pass through `sanitizeBentoState()` so corrupt/partial data never crashes rendering.
- **Order integrity**: `state.order` must always contain all 6 `WidgetId` entries with no duplicates or omissions.

### Spotify Now Playing Widget
- Only fetch `https://open.spotify.com/oembed?url=<encoded_url>` after verifying the URL hostname is `open.spotify.com` and the path matches `/(intl-[a-z-]+/)?(track|album|playlist)/<id>`.
- Always strip tracking query params (e.g., `?si=...`) before encoding, and cancel in-flight requests with `AbortController`.
- Never lock out manual editing: users must be able to override `artist` and `title` even offline or after an oEmbed fetch.

### Taint-Free 2x PNG Export (`html-to-image`)
- Export at `pixelRatio: 2`.
- Every external `<img>` (Spotify covers, remote avatars/photos) **must** include `crossOrigin="anonymous"`.
- Before calling `toPng`, inline external image URLs via `fetch(..., { mode: 'cors' })` → DataURL (with a safe fallback SVG DataURL if a remote host denies CORS) so canvas export never fails with `SecurityError`.
- Mark all edit-only UI inside the grid (drag handles, focus/edit badges) with `data-export-ignore="true"` and exclude them via `html-to-image`'s `filter` option.

### Styling & DnD
- **Theme variables only**: Widgets must consume `--bv-*` CSS variables (defined in `src/styles/themes.css`), never hardcoded theme hex colors.
- **DnD via `@dnd-kit/core`**: Support both `PointerSensor` (with activation distance so clicks/links still work) and `KeyboardSensor`. Disable drag interactions in read-only mode.

## 4. Verification Checklist

Before finishing any implementation task:
1. Run `npx tsc --noEmit` and `npm run build` — both must pass cleanly.
2. Verify all 6 widgets toggle on/off, reorder via drag-and-drop, and preserve order when toggled.
3. Verify Spotify oEmbed fetches a track/album/playlist URL, displays cover art + Spotify badge, and allows manual artist/track override.
4. Verify `localStorage` auto-save persists across reload, `#v=...` opens read-only without mutating `localStorage`, and 2x PNG export succeeds with external Spotify artwork without canvas taint errors.
