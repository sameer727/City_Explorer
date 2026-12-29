# CityExplorer

> Discover destinations across India and worldwide, compare landmarks, book stays, and plan trips with built-in travel tools.

**Live app:** https://cityexplorer-black.vercel.app/  
**Repository:** https://github.com/sameer727/City_Explorer

CityExplorer is a full-stack travel discovery platform built with React, Vite, Tailwind CSS, Express 5, and MongoDB/Mongoose (with an automatic **Mock Database Mode** when no `MONGO_URI` is configured, so the entire app runs out of the box locally and on Vercel serverless functions).

---

## Features

| Capability | Details | Status |
|---|---|---|
| City discovery | Browse **32 cities** (**27 in India** + 5 international) with country/tier filters, search, and a City Details modal showing linked landmarks. | Implemented |
| Landmark explorer | Browse **43 landmarks** with category filtering (`Nature`, `Historical`, `Spiritual`, `Landmark`, `Art`), ratings, and dedicated detail pages (`/places/:id`). | Implemented |
| Nearby spots | Optional browser geolocation with distance sorting using Nominatim geocoding. | Implemented |
| Live weather | Current temperature, condition label, and wind speed via Open-Meteo on landmark pages. | Implemented |
| Interactive map | Split-screen Leaflet explorer using Esri World Topo Map tiles with custom pins, card↔marker synchronization, category filtering, and mobile List/Map toggle. | Implemented |
| My Trips & itineraries | Create browser-local trip itineraries, add/remove/reorder stops, and visualize numbered routes on Leaflet maps alongside backend-backed hotel bookings (`/trips`, `/my-bookings`). | Implemented |
| Wishlist / favorites | Save and remove landmarks with JWT-authenticated persistence and a dedicated `/favorites` page. | Implemented |
| Reviews & ratings | View public landmark reviews (with optional Google Places integration) and post authenticated reviews. | Implemented |
| Hotels & bookings | Browse **16 hotels**, search by city/name, calculate nights and total price live, create reservations, and manage/cancel bookings under `/my-bookings`. | Implemented |
| Contact & inquiries | Public `/contact` form backed by `POST /api/messages`. | Implemented |
| Admin panel | Protected `/admin` dashboard with hotel CRUD (including image uploads), bookings monitor, and contact message inbox. | Implemented |
| Travel planning tools | **AI Itinerary Builder** (1/3/5-day plans), **Trip Budget Calculator** (`INR`, `USD`, `EUR`, `JPY`), **Packing Checklist** (presets + custom items), **Street Lingo Cheat-Sheet** (speech synthesis), **City Survival & SOS Guide**, and **Surprise Destination Spinner**. | Implemented |
| Theme & accessibility | Light/dark mode toggle, keyboard focus rings, `role="dialog"` modals with `Escape` close, Toast notifications, and `prefers-reduced-motion` support. | Implemented |

---

## Technology stack

| Layer | Technology |
|---|---|
| Frontend framework | React 18 (`react-router-dom` v6) |
| Build tool | Vite 5 |
| Styling | Tailwind CSS 3 (`Fraunces` + `Inter` typography, editorial travel theme) |
| Maps | Leaflet (Esri World Topo Map tiles, custom pins, route polylines) |
| Motion & icons | Framer Motion, Lucide React |
| HTTP client | Axios |
| Backend framework | Express 5 (CommonJS) |
| Security middleware | `helmet` (CSP, HSTS, `X-Frame-Options`, `noSniff`), origin-restricted `cors` |
| Auth & uploads | `jsonwebtoken` (JWT), `bcryptjs`, `multer` |
| Database | MongoDB via Mongoose 9 (auto-fallback to in-memory Mock Database Mode when `MONGO_URI` is unset or unreachable) |
| External APIs | Open-Meteo (weather), OpenStreetMap Nominatim (geocoding), Google Maps embed, optional Google Places (reviews) |
| Hosting | Vercel (`frontend/dist` static bundle + `/api/*` routed to `api/index.js`) |
| Package manager | npm |

---

## Getting started

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm**
- Optional: **MongoDB** (local or Atlas). Not required to run the app—if `MONGO_URI` is unavailable, the backend enters Mock Database Mode automatically.

### 1. Clone the repository

```bash
git clone https://github.com/sameer727/City_Explorer.git
cd City_Explorer
```

### 2. Install dependencies

Install dependencies for both `backend/` and `frontend/`:

```bash
npm install --prefix backend
npm install --prefix frontend
```

Or run the root build command to install both and build the frontend:

```bash
npm run build
```

### 3. Configure environment variables (optional for Mock Mode)

Create `backend/.env` if you want to connect MongoDB or customize JWT/CORS settings. Leave `MONGO_URI` empty (or set `MOCK_DATABASE=true`) to use the built-in mock catalog.

### 4. Run locally

Start the backend API (`http://localhost:5000`):

```bash
npm start --prefix backend
```

In a second terminal, start the Vite dev server (`http://localhost:5173`):

```bash
npm run dev --prefix frontend
```

In development (`import.meta.env.DEV`), the frontend automatically calls `http://localhost:5000/api`.

### 5. Build for production

```bash
npm run build
npm start
```

When `frontend/dist` exists, `backend/server.js` serves the built frontend and falls back to `index.html` for non-`/api` GET requests using Express 5–compatible middleware.

---

## Environment variables

Only variables actually referenced in the codebase are listed below:

| Variable | Side | Default / behavior | Purpose |
|---|---|---|---|
| `PORT` | Backend | `5000` | Port for local Express server. |
| `MONGO_URI` | Backend | Unset → Mock Mode | MongoDB connection string used by `backend/config/database.js`. |
| `MONGODB_URI` | Script | Unset | Alternate MongoDB URI read by `backend/make_admin.js`. |
| `MOCK_DATABASE` | Backend | Auto `'true'` on failure / Vercel without `MONGO_URI` | Force in-memory mock data (`'true'` or `'false'`). |
| `JWT_SECRET` | Backend | Dev fallback string | Secret used to sign and verify JWT tokens (`24h` expiry). **Set a strong secret in production.** |
| `CORS_ORIGINS` | Backend | `https://city-explorer.antideploy.app,http://localhost:5173,http://localhost:5000` | Comma-separated list of allowed browser origins for CORS. |
| `GOOGLE_PLACES_API_KEY` | Backend | Unset | Optional key for fetching live Google Places reviews in `attractionController.js`. |
| `VERCEL` | Backend | Set by Vercel | Skips the localhost MongoDB connection timeout when `MONGO_URI` is unset. |
| `VITE_API_URL` | Frontend | Dev: `http://localhost:5000/api`, Prod: `/api` | Optional build-time override for the API base URL. |

---

## API endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/register` | Public | Register a new user account (`isAdmin` always defaults to `false`). |
| `POST` | `/api/login` | Public | Authenticate and return a signed JWT. |
| `GET` | `/api/cities` | Public | List all 32 cities. |
| `GET` | `/api/attractions` | Public | List/filter landmarks (`?search=&category=`). |
| `GET` | `/api/attractions/reviews/:attractionId` | Public | List reviews for a landmark. |
| `POST` | `/api/attractions/review` | Bearer JWT | Post a review (supports optional image upload). |
| `GET` | `/api/attractions/favorites` | Bearer JWT | List the signed-in user's saved landmarks. |
| `POST` | `/api/attractions/favorites` | Bearer JWT | Save a landmark to favorites. |
| `DELETE` | `/api/attractions/favorites/:attractionId` | Bearer JWT | Remove a landmark from favorites. |
| `GET` | `/api/hotels` | Public | List all 16 hotels. |
| `GET` | `/api/hotels/city/:cityName` | Public | Filter hotels by city. |
| `GET` | `/api/hotels/:id` | Public | Get a single hotel by ID. |
| `POST` / `PATCH` / `DELETE` | `/api/hotels` / `/api/hotels/:id` | Admin JWT | Create, update, or delete hotels (with up to 5 images). |
| `GET` / `POST` | `/api/bookings` | Bearer JWT | List user bookings or create a reservation. |
| `PATCH` | `/api/bookings/:id/cancel` | Bearer JWT | Cancel a confirmed booking. |
| `POST` | `/api/messages` | Public | Submit a Contact Us inquiry (`name`, `email`, `contactNumber`, `message`). |
| `GET` | `/api/messages` | Admin JWT | List contact inquiries. |

---

## Project structure

```text
City_Explorer/
├── api/
│   └── index.js                 # Vercel serverless entry wrapping backend/server.js
├── backend/
│   ├── config/
│   │   ├── database.js          # Mongoose connection + Mock Database Mode fallback
│   │   └── multer.js            # File upload configuration
│   ├── controllers/             # Auth, cities, attractions, hotels, bookings
│   ├── middleware/              # JWT auth & admin role guards
│   ├── models/                  # Mongoose schemas (User, City, Attraction, Hotel, Booking, Review, Message)
│   ├── routes/                  # Express route modules
│   ├── make_admin.js            # CLI script to promote an existing user to admin
│   ├── seed.js                  # Database seeding script
│   ├── server.js                # Express 5 app, helmet, CORS, static SPA serving
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/          # Cards, MainLayout, PageTransition, travel tools
│   │   ├── context/             # AuthContext, ToastContext
│   │   ├── lib/                 # api.js, mock.js, location.js, weather.js
│   │   ├── pages/               # Home, Explore, PlaceDetails, Hotels, Bookings, Favorites, Contact, Auth, Admin
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── package.json
├── package.json                 # Root build/start scripts
├── Procfile                     # Process declaration for PaaS hosts
├── vercel.json                  # Vercel install/build config and /api rewrites
└── README.md
```

---

## Deployment (Vercel)

The live deployment is self-contained on Vercel:

- **URL:** https://cityexplorer-black.vercel.app/
- **How it works (`vercel.json`):**
  1. Installs dependencies in both `backend/` and `frontend/`.
  2. Runs `cd frontend && npm run build` to output `frontend/dist`.
  3. Rewrites `/api/(.*)` to `/api/index.js` (wrapping the Express 5 app) and all other routes to `/index.html`.
- **Important:** Do **not** set `VITE_API_URL` on Vercel unless pointing to an external backend; leaving it unset lets the frontend call `/api` on the same origin.

> **Note on uploads in serverless/ephemeral hosting:** Local disk uploads saved via `multer` under `backend/uploads/` do not persist across restarts or serverless invocations. Use object storage (e.g., S3/Cloudinary/Vercel Blob) if persistent image uploads are required.

---

## Security

- `helmet` sets `Content-Security-Policy`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, and `Strict-Transport-Security`.
- `cors` restricts cross-origin browser requests to `allowedOrigins` (configurable via `CORS_ORIGINS`).
- `.gitignore` excludes `node_modules/`, `.env`, `backend/.env`, `frontend/.env.local`, and `*.log`.
- Never commit API keys, database URIs, or JWT secrets. Set `JWT_SECRET` in production when using a real MongoDB database.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `ECONNREFUSED 127.0.0.1:27017` | Expected when MongoDB isn't running locally—the backend automatically switches to Mock Database Mode. |
| Frontend can't reach API on Vercel | Ensure `VITE_API_URL` is unset (so requests go to `/api`) and `api/index.js` + `vercel.json` rewrites are deployed. |
| CORS error from a new origin | Add the origin to the `CORS_ORIGINS` environment variable (comma-separated). |
| Weather shows loading/fallback | Nominatim or Open-Meteo may be rate-limited or blocked by a browser extension. |

---

## Roadmap

- [ ] Replace ephemeral `multer` disk uploads with persistent cloud object storage.
- [ ] Add automated API and frontend tests (currently `backend/package.json` has no test suite).
- [ ] Connect a managed MongoDB Atlas cluster for persistent accounts, reviews, favorites, and bookings in production.
- [ ] Add saved multi-day itineraries synced per user account.

---

## Project links

- **Live application:** https://cityexplorer-black.vercel.app/
- **GitHub repository:** https://github.com/sameer727/City_Explorer
- **Issue tracker:** https://github.com/sameer727/City_Explorer/issues
