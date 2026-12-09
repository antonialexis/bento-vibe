# BentoVibe — Product & Technical Specification

BentoVibe is a local-first Bento profile and status card generator. Users compose, style, rearrange, share, and export a 6-widget Bento card entirely in the browser with zero backend or account requirements.

## 1. Tech Stack

- **Runtime & UI**: React 19 (or 18+), TypeScript (`strict: true`), Vite, Tailwind CSS
- **Drag & Drop**: `@dnd-kit/core` (pointer + keyboard sensors, widget swapping/reordering)
- **Icons**: `lucide-react`
- **URL Compression**: `lz-string`
- **Image Export**: `html-to-image`

## 2. Core Data Schema (`src/types/bento.ts`)

`src/types/bento.ts` is the single source of truth for application state, serialization, and validation.

```ts
export type ThemeId = 'linen' | 'obsidian' | 'matcha' | 'sunset';
export type GapSize = 'sm' | 'md' | 'lg';
export type RadiusSize = 'none' | 'md' | 'xl' | '2xl';
export type FontFamily = 'sans' | 'serif' | 'mono' | 'display';
export type GridPreset = 'classic' | 'compact' | 'editorial';

export type WidgetId =
  | 'profile'
  | 'nowPlaying'
  | 'mood'
  | 'note'
  | 'photo'
  | 'links';

export type WidgetSpan = '1x1' | '2x1' | '1x2' | '2x2';

export interface BentoStyle {
  theme: ThemeId;
  gap: GapSize;
  radius: RadiusSize;
  font: FontFamily;
  gridPreset: GridPreset;
}

export interface WidgetBase<TData> {
  enabled: boolean;
  span?: WidgetSpan; // optional override over gridPreset default
  data: TData;
}

export interface ProfileData {
  name: string;
  handle: string;
  bio: string;
  location: string;
  avatarUrl: string;
  statusText: string;
  availability: 'available' | 'focus' | 'busy' | 'offline';
}

export interface NowPlayingData {
  spotifyUrl: string;
  title: string;
  artist: string;
  thumbnailUrl: string;
  contentType?: 'track' | 'album' | 'playlist';
  isManualOverride: boolean;
}

export interface MoodData {
  emoji: string;
  label: string;
  note: string;
  energy: 1 | 2 | 3 | 4 | 5;
}

export interface NoteData {
  title: string;
  body: string;
  tag: string;
}

export interface PhotoData {
  imageUrl: string;
  caption: string;
  alt: string;
  fit: 'cover' | 'contain';
}

export type LinkIconId =
  | 'globe'
  | 'github'
  | 'twitter'
  | 'linkedin'
  | 'mail'
  | 'music'
  | 'camera'
  | 'link';

export interface BentoLink {
  id: string;
  label: string;
  url: string;
  icon: LinkIconId;
}

export interface LinksData {
  heading: string;
  items: BentoLink[]; // max 6 items
}

export interface BentoWidgets {
  profile: WidgetBase<ProfileData>;
  nowPlaying: WidgetBase<NowPlayingData>;
  mood: WidgetBase<MoodData>;
  note: WidgetBase<NoteData>;
  photo: WidgetBase<PhotoData>;
  links: WidgetBase<LinksData>;
}

export interface BentoState {
  version: 1;
  style: BentoStyle;
  order: WidgetId[]; // permutation of all 6 WidgetIds
  widgets: BentoWidgets;
}
```

### Schema Invariants
- `order` always contains each of the 6 `WidgetId` values exactly once.
- Disabled widgets (`enabled: false`) remain in `order` so re-enabling restores their position.
- All untrusted inputs (`localStorage`, `#v=` hash) pass through a runtime sanitizer (`sanitizeBentoState`) that coerces invalid/missing fields back to defaults.

## 3. Styling, Themes & Grid

### CSS-Variable Themes (4)
Themes are defined in `src/styles/themes.css` via `[data-theme="..."]` on the Bento canvas container:
- **`linen`**: Warm paper light (`#faf8f5` canvas, `#ffffff` cards, warm ink & terracotta accent)
- **`obsidian`**: Deep dark (`#0e0f12` canvas, `#17191f` cards, crisp slate & emerald accent)
- **`matcha`**: Soft botanical light (`#f1f5ef` canvas, `#fbfdf9` cards, forest ink & sage accent)
- **`sunset`**: Warm dusk (`#1c1319` canvas, `#291c24` cards, cream text & coral-amber accent)

Required CSS variables per theme:
`--bv-bg`, `--bv-surface`, `--bv-surface-muted`, `--bv-border`, `--bv-text`, `--bv-text-muted`, `--bv-accent`, `--bv-accent-fg`, `--bv-shadow`.

### Style Controls
- **Gap**: `sm` (10px), `md` (16px), `lg` (24px)
- **Radius**: `none` (0px), `md` (12px), `xl` (20px), `2xl` (28px)
- **Font**: `sans`, `serif`, `mono`, `display` (mapped via CSS custom property `--bv-font`)
- **Grid Presets**:
  - `classic`: 4-column desktop Bento (profile `2x1`, nowPlaying `2x1`, mood `1x1`, note `1x1`, photo `2x2`, links `2x1`)
  - `compact`: 3-column tight grid (mostly `1x1` and `2x1`)
  - `editorial`: 4-column asymmetric layout highlighting `profile`, `photo`, and `note`
  - Mobile (`< 768px`): collapses cleanly to 1–2 columns.

## 4. Widgets & Drag-and-Drop

- **6 Widgets**: `profile`, `nowPlaying`, `mood`, `note`, `photo`, `links`.
- **Toggleable**: Every widget can be enabled/disabled from the editor sidebar. At least 1 widget should remain visible (or show a lightweight empty-state hint).
- **Draggable**: Powered by `@dnd-kit/core` (`DndContext`, `useDraggable`, `useDroppable`, `DragOverlay`, `PointerSensor` with distance threshold, `KeyboardSensor`).
  - Dropping widget A onto widget B reorders `state.order` deterministically.
  - Drag handles are hidden in read-only share mode and excluded from PNG exports (`data-export-ignore="true"`).

### Now Playing Widget (Spotify oEmbed)
1. **Input**: Accepts any `https://open.spotify.com/(intl-[a-z-]+/)?(track|album|playlist)/<id>` URL (strips query parameters like `?si=...`).
2. **Fetch**: Calls `https://open.spotify.com/oembed?url=<encodeURIComponent(cleanUrl)>` with an `AbortController` timeout (e.g., 8s).
3. **Extraction**: Extracts `title` and `thumbnail_url` (and `author_name` if returned by oEmbed). Infers `contentType` (`track` | `album` | `playlist`) from the URL path.
4. **Display**: Renders the album cover artwork (`crossOrigin="anonymous"`), track title, artist, and a clickable Spotify link badge opening `spotifyUrl` in a new tab (`target="_blank" rel="noopener noreferrer"`).
5. **Manual Override**: Users can freely edit `title` (track) and `artist` directly. Manual edits set `isManualOverride: true` without losing `thumbnailUrl` or `spotifyUrl`. Re-fetching a new Spotify URL updates cover art and resets `isManualOverride` to `false` (or updates metadata cleanly).
6. **Resilience**: Invalid URLs show inline validation feedback; network/offline errors preserve manual editing and existing artwork.

## 5. Persistence, Sharing & Export

### Auto-Save (`localStorage`)
- Debounced save (~300ms) to `localStorage` under key `bentovibe:state:v1`.
- Hydrates on app load when no `#v=` hash is present.
- Includes a "Reset to Default" action.

### Read-Only Share Links (`#v=...`)
- Compresses `JSON.stringify(state)` using `LZString.compressToEncodedURIComponent(...)` and writes `#v=<compressed>`.
- On load, if `window.location.hash` starts with `#v=`:
  - Decompresses and validates via `sanitizeBentoState`.
  - Enters **read-only mode**: hides editor panel, disables drag-and-drop, and renders a minimal top bar with **"Remix / Edit a copy"** and **"Download PNG"**.
  - Viewing a share link **never overwrites** the viewer's `localStorage` state until they click **"Remix / Edit a copy"**.
  - Invalid/corrupted `#v=` payloads fall back to an error banner with a button to open the editor.
- Warn the user if a share URL exceeds ~4,000 characters (e.g., due to uploaded base64 images) and downscale uploaded images on input (e.g., max 600px JPEG/WebP) to keep storage and URLs compact.

### 2x PNG Export (`html-to-image`)
- Exports the Bento grid container at 2x resolution via `toPng(node, { pixelRatio: 2, cacheBust: true, filter })`.
- **Taint-Free Canvas Guarantee**:
  - All external `<img>` tags (Spotify `i.scdn.co` thumbnails, external avatar/photo URLs) set `crossOrigin="anonymous"`.
  - Before invoking `toPng`, `exportImage.ts` pre-fetches external `<img src="http...">` sources via `fetch(url, { mode: 'cors' })` → `Blob` → `data:` URL and temporarily binds them (or supplies cached DataURLs) so the canvas never taints.
  - If a third-party image host blocks CORS, fall back to a clean placeholder SVG DataURL during export and notify the user rather than throwing a `SecurityError`.
- Filters out elements marked `data-export-ignore="true"` (drag handles, selection rings, hover badges).

## 6. Modular Architecture

```text
src/
├── main.tsx
├── App.tsx                       # Layout shell: editor sidebar + canvas / read-only mode
├── styles/
│   └── themes.css                # 4 CSS-variable themes & font/token definitions
├── types/
│   └── bento.ts                  # Strict BentoState schema & constants
├── lib/
│   ├── defaults.ts               # Default BentoState, grid presets, style maps
│   ├── sanitize.ts               # Runtime validation & fallback coercion
│   ├── storage.ts                # localStorage read/write/clear
│   ├── share.ts                  # lz-string #v= encode/decode & URL length check
│   ├── spotify.ts                # Spotify URL validation & oEmbed fetch
│   └── exportImage.ts            # html-to-image 2x PNG + CORS DataURL inlining
├── hooks/
│   └── useBentoState.ts          # State reducer/actions, debounced autosave, hash mode
└── components/
    ├── BentoGrid.tsx             # @dnd-kit/core DndContext + grid container
    ├── BentoCard.tsx             # Draggable/droppable card chrome
    ├── TopBar.tsx                # Mode indicator, Copy Share Link, Export 2x PNG, Remix
    ├── editor/
    │   ├── EditorSidebar.tsx     # Tabbed container (Style / Widgets / Content)
    │   ├── StylePanel.tsx        # Theme, gap, radius, font, grid preset controls
    │   ├── WidgetTogglePanel.tsx # Toggle & reorder widgets
    │   └── WidgetContentForm.tsx # Selected widget editor forms (split if >180 LOC)
    └── widgets/
        ├── ProfileWidget.tsx
        ├── NowPlayingWidget.tsx
        ├── MoodWidget.tsx
        ├── NoteWidget.tsx
        ├── PhotoWidget.tsx
        └── LinksWidget.tsx
```

## 7. Non-Goals (v1)

- No backend server, database, OAuth login, or Spotify Web API client secrets.
- No live Spotify playback polling (static oEmbed metadata + manual override only).
- No arbitrary custom CSS injection or multi-page routing.
