# ParrotStream

A full-stack movie and TV show streaming web application built for anyone who loves discovering and watching films and series. ParrotStream brings together an all-in-one catalog, curated recommendations, trailers, cast details, and intuitive search and filtering tools so users can quickly find and stream what they want to watch.

---

## Live Link & Preview

- **Live Demo:** [View Live Link](https://stream-app-pioy.vercel.app/)
- **Preview:**

  <img width="1920" height="1016" alt="stream app" src="https://github.com/user-attachments/assets/a5eeb27b-802b-481c-8ccb-3dd36632318b" />

---

## Key Features

- **Unified Movie & TV Catalog:** Browse trending titles, latest releases (*Now Playing* movies and *On the Air* TV shows), and paginated discovery feeds across both movies and series.
- **Debounced Live Search:** Search movies and TV shows simultaneously from the navigation bar with instant, categorized dropdown results.
- **Advanced Filtering & Sorting:** Filter titles by genre, release year, and minimum rating, and sort by popularity, release date (newest/oldest), or top-rated.
- **Genre-Based Browsing:** Jump straight into any genre for either movies or TV shows using the quick-access genre menu.
- **Rich Detail & Streaming Pages:** View synopsis, ratings, runtime, release year, cast carousel, YouTube trailers, similar recommendations, and stream directly via an embedded player with multiple switchable servers.

---

## Project Structure

```text
streamApp/
├── parrot/          # React + Vite frontend
└── parrotBack/      # Node.js + Express TMDB proxy & Redis cache backend
```

---

## Architecture & Engineering Decisions

The **React** frontend sends API requests to `/api/*` (proxied through Vite in local development and rewritten by Vercel in production) to the **Node.js + Express** backend, which validates requests, fetches media metadata from the **TMDB API**, and caches responses in **Redis**.

Key technical challenges solved:

- **Virtualized-Style Hero Carousel Rendering:** On the home hero banner, trending data (top 6 items) is fetched once and only the active slide plus its immediate previous and next slides are rendered in the DOM, preventing unnecessary rendering overhead and layout bloat without extra network requests.
- **Debounced Search Input:** Search queries are debounced by `300ms` before firing `/api/search` requests, eliminating excessive API calls for every keystroke as the user types.
- **Two-Layer Caching (Redis + TanStack Query):** The backend caches TMDB responses in Redis (1-hour TTL under `parrotstream:*` keys, with graceful fallback if Redis is unavailable) to stay well within TMDB API rate limits, while **TanStack Query** manages server state and client-side caching (`5-minute` stale time) to avoid refetching on minor navigation or repeated views.

---

## Tech Stack

- **Frontend:** React, TanStack Query, React Router, Tailwind CSS, Vite
- **Backend:** Node.js, Express, Axios, TMDB API
- **Database / Cache:** Redis (Upstash)
- **Deployment:** Vercel

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service and Redis connection health check |
| `GET` | `/api/discover/:mediaType` | Paginated & filtered movies/TV (`genre`, `year`, `rating`, `sort_by`, `page`) |
| `GET` | `/api/trending/:mediaType` | Trending movies or TV shows (`time_window=day\|week`) |
| `GET` | `/api/latest/:mediaType` | Now playing movies or on-the-air TV shows (`page`) |
| `GET` | `/api/search?q=...` | Combined movie and TV search |
| `GET` | `/api/:mediaType/:id` | Detailed metadata and YouTube trailer info |
| `GET` | `/api/:mediaType/:id/credits` | Top 20 cast members |
| `GET` | `/api/:mediaType/:id/recommendations` | Recommended movies or TV shows |

---

## Quick Start (Local Setup)

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- A **TMDB API key** ([get one here](https://www.themoviedb.org/settings/api))
- An **Upstash Redis** database URL (or any accessible Redis instance)

### 1. Clone the repository

```bash
git clone <https://github.com/Nets-in-Tech/streamApp.git>
cd streamApp
```

### 2. Setup & Run the Backend (`parrotBack`)

Install dependencies and create your `.env` file from `.env.example`:

```bash
cd parrotBack
npm install
cp .env.example .env
```

> On Windows Command Prompt (`cmd`), use `copy .env.example .env` instead of `cp`.

Open `parrotBack/.env` and fill in your credentials (especially `TMDB_API_KEY` and your Upstash `REDIS_URL`):

```env
TMDB_API_KEY=your_tmdb_api_key_here
TMDB_BASE_URL=https://api.themoviedb.org/3
PORT=5000
REDIS_URL=rediss://default:your_upstash_password@your-endpoint.upstash.io:6379
Frontend_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

The backend will run on `http://localhost:5000`.

### 3. Setup & Run the Frontend (`parrot`)

Open a new terminal, navigate to `parrot/`, install dependencies, and create your `.env` file from `.env.example`:

```bash
cd parrot
npm install
cp .env.example .env
```

> On Windows Command Prompt (`cmd`), use `copy .env.example .env`.

Verify `parrot/.env` points to your local backend URL:

```env
VITE_BACKEND_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Running Backend Tests

```bash
cd parrotBack
npm test
```

