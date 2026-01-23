# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server with Turbopack
npm run build    # Production build
npm run lint     # Run ESLint
npm start        # Start production server
```

## Environment Variables

Required in `.env.local`:
- `GOOGLE_API_KEY` - Google Cloud API key with Drive API enabled
- `GOOGLE_DRIVE_FOLDER_ID` - Root folder ID from Google Drive URL
- `NEXT_PUBLIC_RELOAD_INTERVAL` - Auto-reload interval in seconds (0 = disabled)

## Architecture

**Next.js 15 App Router** with React 19 and TypeScript. All styling uses Tailwind CSS.

### Data Flow

1. **API Routes** (`app/api/`) call Google Drive API v3 server-side using the API key
2. **Proxy Route** (`app/api/proxy/[...path]/`) handles CORS by proxying image requests through the server
3. **Client Components** (`*-client.tsx`) fetch data from API routes and manage UI state

### Image URL Strategy

Images are never loaded directly from Google Drive due to CORS. All image URLs go through the proxy:
- `/api/proxy/image/[fileId]` - Full resolution
- `/api/proxy/thumbnail/[fileId]?sz=400` - Thumbnails
- `/api/proxy/lh3/[path]` - Google's lh3.googleusercontent.com CDN

The `lib/google-drive.ts` module provides helper functions that generate these proxy URLs.

### Page Structure

Each route has a Server Component (`page.tsx`) for initial data fetching and a Client Component (`*-client.tsx`) for interactivity:
- `app/page.tsx` + `app/home-client.tsx` - Root folder view
- `app/folder/[id]/page.tsx` + `app/folder/[id]/folder-client.tsx` - Subfolder view

### Key Components

- **Slideshow** - Preloads all images before starting, supports configurable intervals and keyboard navigation
- **Lightbox** - Single image view with navigation
- **ImageGrid** - Responsive grid with lazy loading
- **AutoReload** - Polls for new images at configured interval
