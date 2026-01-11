# Tauri Note App Boilerplate

A production-ready starter kit for building desktop note-taking applications using Tauri v2 and React 19. This boilerplate bypasses basic configuration to provide a complete application environment with a Notion-style editor and local image optimization.

![Preview](https://aibdezgmtmcjqvamepre.supabase.co/storage/v1/object/public/note-images/19214dd2-4b23-4800-a767-b8710b922eb1/53da92ac-abd5-4e73-8d3e-72f481be87c7.png)
*Live split view with editor, preview, and slash commands.*

## Target Audience

- Developers building local-first desktop applications.
- Teams requiring high-performance (Rust) combined with rapid UI development (React).
- Projects necessitating secure, offline-capable file management.

## Core Features

- **Advanced Editor**: CodeMirror 6 based engine with interactive task lists (direct text-sync), precision scroll sync, and slash command menu.
- **Visualizations**: Native support for Mermaid diagrams (flowcharts, sequence diagrams, mindmaps).
- **Image Handling**: Rust-powered local optimization (WebP conversion) with no external service dependencies.
- **Native Integration**: System tray support, custom window close flow, and secure file I/O.
- **Modern UI**: Built with Shadcn/UI and Tailwind CSS v4 for a clean, professional aesthetic.

## Getting Started

### Prerequisites
- Node.js (v18+)
- Rust (latest stable)
- C++ Build Tools (Windows only)

### Installation
```bash
git clone https://github.com/qetqet910/tauri-note-app-boilerplate.git
cd tauri-note-app-boilerplate
npm install
```

### Development
```bash
npm run tauri:dev
```
*Note: `npm run dev` provides Web UI preview only; Tauri APIs are disabled in browser mode.*

## Project Structure

```bash
src/
├── components/
│   ├── editor/      # Editor core, plugins, and markdown logic
│   └── ui/          # Base Shadcn UI components
├── hooks/           # Image upload and scroll sync logic
├── lib/             # Core utilities and Tauri environment helpers
├── test/            # Test suite and setup
└── App.tsx          # Main Application (Layout, State, Sidebar)

src-tauri/
├── src/lib.rs       # Rust backend logic
└── tauri.conf.json  # Tauri configuration
```

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run tauri:dev` | Start app in development mode |
| `npm run dev` | Start Vite server (UI only) |
| `npm run build` | Build frontend assets |
| `npm run tauri:build` | Build production installer |
| `npm test` | Run unit tests |

## Tech Stack

- Tauri v2, React 19, TypeScript
- Tailwind CSS v4, Shadcn/UI
- CodeMirror 6, Mermaid.js, Lucide React

## Notes
- **Scalability**: Designed to easily extend into multi-note systems and full-text search.
- **Mobile**: While Tauri v2 supports mobile, this boilerplate is currently optimized for desktop environments.

## License
MIT License.