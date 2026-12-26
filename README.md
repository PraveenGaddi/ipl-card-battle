# IPL Cricket Card Battle (Multiplayer)

A real-time multiplayer IPL Cricket Card Battle web game for **2 to 5 guest players**, built with **React + Vite** (frontend) and **Node.js + Express + Socket.IO** (authoritative backend).

---

## Key Features

- **No Registration Required:** Guest players enter a display name and receive a secure backend-generated session token.
- **Private Multiplayer Rooms (2–5 Players):** Create a room, share the 6-character Room ID or invite link, and start once 2+ players join.
- **200 IPL Player Cards:** Static JSON dataset (`backend/src/data/ipl_players.json`) with exact rarity distribution:
  - **Common:** 80 (40%)
  - **Rare:** 60 (30%)
  - **Epic:** 40 (20%)
  - **Legendary:** 20 (10%)
- **11 IPL Comparison Attributes:** Runs, Sixes, Fours, 100s, 50s, High Score, Wickets, Maidens, Catches, Run-Outs, Matches.
- **Authoritative Server Logic:** Shuffling, dealing (10 cards per player), turn validation, simultaneous card reveal, bottom-of-deck collection, central-pot tie-breaks, elimination, and winner calculation all run on the backend.
- **60-Second Disconnect & Reconnection Window:** Disconnected players keep their seat and deck for 60 seconds. If they do not reconnect in time, their remaining cards are retired (never transferred to opponents) and they are marked timed out.
- **Responsive UI:** Works on desktop, tablet, and mobile viewports.

---

## Project Structure

```text
cardsgame/
├── backend/
│   ├── scripts/
│   │   └── buildPlayersDataset.mjs
│   ├── src/
│   │   ├── config/env.js
│   │   ├── controllers/roomController.js
│   │   ├── data/ipl_players.json
│   │   ├── game/
│   │   │   ├── constants.js
│   │   │   ├── deck.js
│   │   │   └── engine.js
│   │   ├── middleware/rateLimiter.js
│   │   ├── rooms/roomManager.js
│   │   ├── sockets/socketHandler.js
│   │   └── server.js
│   ├── tests/
│   │   ├── cards.test.js
│   │   ├── engine.test.js
│   │   ├── multiplayer.test.js
│   │   └── rooms.test.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 1. Running Locally

### Prerequisites
- **Node.js 18+** (tested on v20.17.0) and **npm**.

### Step 1: Start the Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
The backend will start on `http://localhost:4000` (health check: `http://localhost:4000/health`).

### Step 2: Start the Frontend
Open a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 2. Testing Locally

### Automated Backend & Multiplayer Tests
```bash
cd backend
npm test
```
This runs unit and Socket.IO integration tests covering:
- 200-card dataset schema & 80/60/40/20 rarity distribution
- 10-card dealing and unique ownership for 2–5 players
- Attribute comparison, bottom-of-deck card transfer, tie-break central pot, deterministic tie-break deck exhaustion
- Room creation, full room (5/5) rejection, host-only start, active match join rejection
- Socket.IO turn enforcement, duplicate `roundId` rejection, and hidden opponent card protection

### Multi-Browser Manual Testing
Because guest sessions use `sessionStorage` per tab, you can simulate 2–5 players on one computer by opening multiple **tabs**, **Incognito windows**, or different browsers (Chrome, Firefox, Edge, and mobile responsive view in DevTools):
1. Tab 1: Enter a name → **Create Room** → Copy Invite Link.
2. Tabs 2–5: Paste the Invite Link (or go to **Join Room** and enter the 6-character Room ID).
3. Tab 1 (Host): Click **Start Game** and play through rounds, ties, and eliminations.

---

## 3. Deployment Guide (Beginner-Friendly)

### Step A: Upload to GitHub
1. Create a new repository on GitHub (for example, `ipl-card-battle`).
2. In your project root (`cardsgame/`), run:
   ```bash
   git init
   git add .
   git commit -m "Initial IPL Card Battle multiplayer release"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/ipl-card-battle.git
   git push -u origin main
   ```

### Step B: Deploy Backend on Render (Free Web Service)
1. Sign in to [Render](https://render.com/) and click **New +** → **Web Service**.
2. Connect your GitHub repository `ipl-card-battle`.
3. Configure the service:
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. Add **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `FRONTEND_URL` = `https://YOUR_USERNAME.github.io`
   *(Note: CORS checks the origin `https://YOUR_USERNAME.github.io`, without the `/ipl-card-battle` path.)*
5. Click **Create Web Service**. Once live, copy your Render URL (e.g., `https://ipl-card-battle.onrender.com`) and verify `https://ipl-card-battle.onrender.com/health` returns `{"status":"ok",...}`.

### Step C: Deploy Frontend on GitHub Pages
1. Build the frontend pointing to your Render backend URL and GitHub Pages base path:
   ```bash
   cd frontend
   # On Windows PowerShell:
   $env:VITE_SERVER_URL="https://ipl-card-battle.onrender.com"
   $env:VITE_BASE_PATH="/ipl-card-battle/"
   npm run build
   ```
   *(On macOS/Linux: `VITE_SERVER_URL=https://ipl-card-battle.onrender.com VITE_BASE_PATH=/ipl-card-battle/ npm run build`)*
2. Publish the `frontend/dist` folder to the `gh-pages` branch (using `npx gh-pages -d dist` or GitHub Actions).
3. In your GitHub repository → **Settings** → **Pages**, set Source to the `gh-pages` branch.
4. Open `https://YOUR_USERNAME.github.io/ipl-card-battle/` and test with two devices or browser sessions!

---

## Known Limitations

1. **In-Memory Storage Only:** Active rooms, guest sessions, and matches are stored in Node.js server memory (`Map`). If the backend restarts, crashes, or sleeps, active matches are lost.
2. **Render Free Tier Sleep:** Render's free web service spins down after ~15 minutes of inactivity. The first request after sleep may take 30–50 seconds to wake up.
3. **IPL 2026 Statistics & Player Images:**
   - Verified IPL 2026 career totals are populated for leading all-time batters, wicket-takers, and record holders.
   - Where exact IPL 2026 career figures (such as `maidens`, `runOuts`, or full career totals for all 200 players) could not be individually verified without a live commercial cricket API, those fields are explicitly marked `null` (`N/A` in the UI) rather than invented or zero-filled.
   - External player image URLs are not hotlinked (`image: null`) to avoid broken links/CORS issues; cards render custom IPL team-colored player crests with initials.
