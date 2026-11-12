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

### 5. Full Admin Dashboard (`/admin`)
- **Overview**: Real database counts, live system health (MongoDB status, memory resident, uptime, Node version), top viewed content, recent audit activity.
- **User Management**: Search, filter by role, assign roles (`super_admin` protection guard), suspend/reactivate accounts.
- **Content Management**: Full CRUD for Movies, Anime, Songs, and Games with image URLs, stream URLs, and metadata.
- **Homepage & Banners**: Manage rotating hero banners and toggle homepage section visibility.
- **Categories**: Full taxonomy and category management across all 4 entertainment sectors.
- **Platform Analytics**: Total views, audio plays, and top genre distribution.
- **Audit Logs**: Immutable log of administrative mutations.
- **Settings**: Site name, tagline, registration toggle, maintenance mode, and protected API credentials.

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

## ⚡ Quick Start

### Option A: One-Click Windows Launchers (Recommended)
- **`start-vibe.bat`**: Double-click [start-vibe.bat](file:///d:/Vibe/start-vibe.bat). It verifies Node.js and MongoDB, starts the Backend API in one window, starts the Frontend in another window, and automatically opens [http://localhost:5173](http://localhost:5173) in your default browser.
- **`run.bat`**: Double-click [run.bat](file:///d:/Vibe/run.bat) to launch both Frontend and Backend concurrently in a single unified terminal window with colored logs.

---

### Option B: Terminal Commands
```bash
# 1. Install root, client, and server dependencies
npm install
cd client && npm install
cd ../server && npm install

# 2. Seed database with premium content
cd ../server
node scripts/seed.js

# 3. Start development servers
# Option 3a: Run both concurrently from the root directory
npm run dev

# Option 3b: Or run each server in its own terminal
# Terminal 1: Backend API (port 5000)
npm run server
# Terminal 2: Frontend Client (port 5173)
npm run client
```

Visit [http://localhost:5173](http://localhost:5173) to experience VIBE.
