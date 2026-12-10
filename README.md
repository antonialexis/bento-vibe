# BentoVibe

A local-first Bento profile and status card generator. Compose, style, rearrange, share, and export a 6-widget Bento card entirely in the browser with no backend or account required. Built to try out deploying a static Vite app on Cloudflare Pages.

## Features

- **6 Interactive Widgets**: Profile Card, Now Playing (Spotify), Status & Mood, Quick Note (with Current Obsession & Quick Stats templates), Photo / Cover, and Social Links — all editable inline.
- **Drag-and-Drop & Auto-Fit Layout**: Reorder tiles via bottom-center drag handles (`@dnd-kit/core` + `@dnd-kit/sortable`), cycle tile spans (`1x1`, `2x1`, `1x2`, `2x2`), or enable **Auto-fit dimensions** to pack visible tiles cleanly into `Compact 2×3`, `Standard 3×3`, or `Wide Bento` grids.
- **Spotify Now Playing (`/oembed`)**: Paste any `open.spotify.com` track, album, or playlist URL to fetch title and album artwork via Spotify oEmbed, with full manual title/artist override and a clickable Spotify attribution badge.
- **4 Theme Presets & Live Styling**: Switch between **Matcha Latte**, **Midnight Neon**, **Sunset Warmth**, and **Retro Cream**, and tune spacing, corner roundness, card borders, and typography (`Inter`, `Geist Mono`, `Plus Jakarta Sans`).
- **Interactive Workspace**: Dotted studio canvas with floating zoom controls (`50%`–`150%`) that preserve accurate drag-and-drop and full-resolution exports.
- **Client-Side Image Compression**: Local avatar (`400px`) and cover photo (`800px`) uploads are resized and compressed in-browser via `<canvas>`.
- **Local-First Persistence & Read-Only Share Links**: Auto-saves to `localStorage` (`bentovibe:state:v1`). **Copy Share Link** compresses the full card state into a `#v=...` URL hash via `lz-string` that opens in read-only mode without touching the viewer's saved card until they click **Edit My Own Copy**.
- **CORS-Safe 2x PNG Export**: Exports `#bento-export-canvas` at `pixelRatio: 2` using `html-to-image`, inlining external cover artwork as DataURLs and excluding edit-only controls.

## Tech Stack

- **UI**: React 19, TypeScript (`strict`), Vite, Tailwind CSS v4
- **Drag & Drop**: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- **Icons**: `lucide-react`
- **Sharing & Export**: `lz-string`, `html-to-image`

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Type-check and build for production
npm run build

# Preview the production build locally
npm run preview
```

## Project Structure

```text
public/
├── favicon.svg               # Bento grid favicon
└── sample-cover.jpg          # Default 1:1 editorial cover photo
src/
├── App.tsx                   # Studio workspace shell
├── types/bento.ts            # Strict BentoState schema & defaults
├── constants/themes.ts       # 4 CSS-variable themes & layout presets
├── hooks/useLocalBento.ts    # State, localStorage auto-save, #v= hydration, auto-fit
├── utils/
│   ├── autoFit.ts            # Dense grid auto-fit span packing
│   ├── exportPng.ts          # 2x PNG export with CORS DataURL inlining
│   ├── imageCompress.ts      # Offscreen canvas JPEG compression
│   ├── sanitize.ts           # Runtime schema validator & fallback coercion
│   ├── spotify.ts            # Spotify URL parser & oEmbed fetcher
│   ├── storage.ts            # localStorage helpers
│   └── urlShare.ts           # lz-string #v= encoder/decoder
└── components/
    ├── TopBar.tsx            # Randomize, Copy Share Link, Download PNG, shared banner
    ├── Sidebar.tsx           # Widget toggles, themes, sliders, typography, layouts
    ├── BentoCanvas.tsx       # Dotted workspace, framed export canvas, floating zoom pill
    ├── SortableTile.tsx      # Draggable tile wrapper with bottom-center grab handle
    └── widgets/              # ProfileTile, NowPlayingTile, MoodTile, QuickNoteTile, PhotoTile, LinksTile
```

## Privacy & Local-First Design

All card data stays in your browser's `localStorage` or inside the URL hash you choose to share. The only external network request made by the app is an optional lookup to `https://open.spotify.com/oembed` when you fetch a Spotify link.

## License

[MIT](LICENSE)
