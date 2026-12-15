# MediaStack Frontend

React + Vite + Tailwind CSS v4 client for the MediaStack video platform (`Backend_YT`).

## Stack
- **React 19** & **Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`) & **Lucide React**
- **React Router v7**
- **Axios** (configured with `withCredentials: true` and an automatic `/users/refresh-token` 401 retry interceptor)

## Development

1. Make sure the backend server in `../Backend_YT` is running on `http://localhost:8000`.
2. Install dependencies and start the dev server:
   ```powershell
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173`. All `/api` requests are automatically proxied to `http://localhost:8000` via `vite.config.js`.

## Scripts
- `npm run dev` — Start Vite development server
- `npm run build` — Build production bundle
- `npm run lint` — Run ESLint
- `npm run preview` — Preview production build

## Routes & Pages
- `/` — Home feed with keyword search (`?q=`) and pagination
- `/watch/:videoId` — Video player, likes, subscribe button, Up Next sidebar, and comments
- `/c/:username` — Public channel page
- `/login` & `/register` — Authentication pages
- `/upload` — Protected video & thumbnail upload studio with progress bar
- `/studio` — Protected creator dashboard (edit metadata/thumbnail, delete videos)
- `/subscriptions` — Protected subscribed channels list
- `/settings` — Protected profile, avatar, cover banner, and password settings
