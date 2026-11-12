# VIBE — One platform. Every vibe.

VIBE is a next-generation all-in-one entertainment ecosystem uniting **Movies**, **Anime**, **Music**, and **Games** within a unified account system and a futuristic Liquid Glass user interface.

---

## 🎨 Independent Six-Area Color Identities

Every entertainment section features its own exact three-color design system with zero cross-theme leakage:

| Section | Exact Palette (Hex) | Theme Philosophy & Primary Accents |
| :--- | :--- | :--- |
| **HOME** | `#08090B` Midnight Black<br>`#F5F3EF` Pure White<br>`#FFC900` Vibrant Golden Yellow | Golden brand identity, amber glow highlights, cinematic hero banner |
| **MOVIES** | `#1B1E4A` Midnight Navy<br>`#AFAEA2` Warm Stone Grey<br>`#D21319` Crimson Red | Cinematic atmosphere, crimson action accents, stone typography |
| **ANIME** | `#080808` Obsidian Black<br>`#CDCBCA` Chrome Silver<br>`#D41514` Laser Crimson Red | Japanese anime cyberpunk styling, crimson hover borders, silver labels |
| **MUSIC** | `#2A2A2A` Charcoal Grey<br>`#C0C0C0` Moonlit Silver<br>`#E10600` Signal Red | Professional streaming studio, signal red playback indicators, animated equalizer |
| **GAMES** | `#171717` Charcoal Black<br>`#06110C` Forest Green<br>`#A31C1B` Crimson Red | High-performance gaming arena, forest glass cards, instant playable web games |
| **ADMIN** | `#000000` Jet Black<br>`#6D8F63` Muted Moss Green<br>`#39FF88` Neon Emerald Green | Dedicated command center, moss green panels, neon emerald telemetry |

---

## 🚀 Key Features

### 1. Global Floating Liquid Glass Navigation
- Floating bottom dock with backdrop blur (`backdrop-blur-2xl`), translucent borders, and subtle glow.
- **Auto-hide behavior**: smoothly hides during scroll-down or inactivity, reveals on bottom mouse approach or scroll-up. Touch-friendly for mobile.
- Section-specific accent badges highlight the active page.

### 2. Entertainment Modules
- **Movies (`/movies`, `/movies/:id`)**: Cinematic hero, categories filter, top-rated & trending carousels, responsive video player container with scrub bar, duration, volume, fullscreen, and resume position tracking.
- **Anime (`/anime`, `/anime/:id`)**: Obsidian & Crimson styling, ongoing/completed status filters, season selectors, episode list with thumbnail previews, and video player integration.
- **Music (`/music`)**: Persistent floating music player, live animated equalizer, play/pause, prev/next, scrub bar, volume, queue drawer, shuffle, and repeat. Real streamable audio playback.
- **Games (`/games`, `/games/:id`)**: Instant playable arcade browser games (**Cyber 2048** with glass tiles, **AeroStrike Space Defender** with HTML5 canvas combat) and official launch portals for AAA titles.

### 3. Unified Authentication & Personal Library
- **Authentication (`/login`, `/register`, `/forgot-password`, `/reset-password`)**: JWT authentication, bcrypt password hashing, input sanitization, demo login shortcuts for quick evaluation.
- **User Profile (`/profile`)**: Personal dashboard, saved movies, anime, songs, and games (watchlist), custom playlists creation/management, watch history tracking.

### 4. Global Search (`/search?q=...`)
- Header search bar with live debounced suggestions dropdown.
- Full results page grouped by Movies, Anime, Music, and Games with filters.

### 5. Dedicated Admin Control Portal (`/admin`)
- **Strict Visual & Functional Isolation**: Rendered entirely in the Emerald Theme (`#000000` Jet Black, `#6D8F63` Muted Moss Green, `#39FF88` Neon Emerald Green). All consumer navigation docks and consumer audio players are suppressed.
- **Dedicated In-Portal Authentication**: Direct admin gatekeeper with 1-click Super Admin credentials.
- **12 Full Platform Controls**:
  1. **Overview (`/admin`)**: Real-time database telemetry, system hardware metrics (Node uptime, RSS memory, OS arch/platform), top viewed content, recent audit trail.
  2. **Users & Accounts (`/admin/users`)**: Search, filter by role/status, role mutation (`super_admin` protection guard), account suspension & reactivation.
  3. **Movies Management (`/admin/movies`)**: Full CRUD for cinema titles, poster/backdrop URLs, streaming sources, duration, maturity ratings, and tags.
  4. **Anime Management (`/admin/anime`)**: Full CRUD for Japanese anime series, episode management, studio/season metadata, and streaming endpoints.
  5. **Music Management (`/admin/music`)**: Audio library control, tracks, artists, albums, release dates, and direct audio stream URLs.
  6. **Games Management (`/admin/games`)**: Interactive games repository, platform categories, instant playable status, and launch URLs.
  7. **Homepage & Banners (`/admin/homepage`)**: Live hero carousel management and visibility toggles for homepage entertainment sections.
  8. **Category Taxonomy (`/admin/categories`)**: Universal classification engine across Movies, Anime, Music, and Games with slug generation.
  9. **Third-Party Sources & APIs (`/admin/sources`)**: Ingestion provider health and API connection toggles (YouTube Data API, TMDB, AniList, RAWG).
  10. **Platform Analytics (`/admin/analytics`)**: Content distribution, total view counters, audio stream events, and top genres.
  11. **Roles & Permissions (`/admin/roles`)**: RBAC matrix definition across Super Admin, Content Manager, and Support Agent roles.
  12. **Audit Logs & System Settings (`/admin/activity`, `/admin/settings`)**: Immutable administrative activity log, site branding, maintenance mode toggle, and API secret key configuration.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, GSAP, Lucide React, Axios, React Router DOM.
- **Backend**: Node.js, Express.js, REST API, JWT Authentication, bcrypt, Helmet, Express Rate Limit, Morgan.
- **Database**: MongoDB, Mongoose ODM.

---

## 🔐 Default Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@vibe.io` | `VibeAdmin2026!` |
| **Standard User** | `user@vibe.io` | `VibeUser2026!` |

---

## ⚡ Quick Start (Single Launcher)

### Single Windows Launcher (`run.bat`)
Double-click [run.bat](file:///d:/Vibe/run.bat). 

This is the **sole batch file** for the entire project. It will automatically:
1. Verify that **Node.js** is installed.
2. Check that the local **MongoDB** service is active.
3. Automatically install missing `node_modules` if needed.
4. Concurrently run both the **Backend API** (port `5000`) and the **Frontend Client** (port `5173`) in one unified terminal with colored prefixes (`[BACKEND]` in green, `[FRONTEND]` in cyan).
5. Automatically open the VIBE Web Application in your default browser at [http://localhost:5173](http://localhost:5173).

---

### Manual Terminal Commands (Alternative)
```bash
# 1. Install root, client, and server dependencies
npm install
cd client && npm install
cd ../server && npm install

# 2. Seed database with premium content
cd ../server
node scripts/seed.js

# 3. Start development servers
# Concurrently from root:
npm run dev

# Or independently:
npm run server    # Backend API on http://localhost:5000
npm run client    # Frontend on http://localhost:5173
```

Visit [http://localhost:5173](http://localhost:5173) to experience VIBE.
