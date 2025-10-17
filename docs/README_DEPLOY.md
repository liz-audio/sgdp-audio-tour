
# Saint‑Germain‑des‑Prés Audio Tour — Deploy & Update Guide

## 1) Folder Map
- `index.html` — app shell (OG social preview is embedded)
- `public/` — app assets
  - `audio/` — 10 MP3 files (–16 LUFS, 192 kbps) included
  - `scripts.json` — stop metadata + full transcripts
  - `styles.css` — layout + transcript UI
  - `app.js` — player + map + geolocation + transcripts
  - `icons/` — PWA icons (192 & 512)
- `service-worker.js` — offline cache (bump version on updates)
- `cover-full.png` — social preview image

## 2) Create a NEW empty GitHub repo (do NOT initialize)
- Go to https://github.com/new
- Owner: your account
- Name: `sgdp-audio-tour`
- **Leave UNCHECKED**: Add README / .gitignore / License
- Click **Create repository**

## 3) First push from your local folder
```bash
git init
git add .
git commit -m "Initial commit – Saint-Germain-des-Prés PWA"
git branch -M main
git remote add origin https://github.com/<YOUR-USER>/sgdp-audio-tour.git
git push -u origin main
```

## 4) Deploy on Netlify (recommended)
- Netlify → **Add new site** → **Import from Git**
- Choose your GitHub repo
- **Build command:** *(leave empty)*
- **Publish directory:** `/` *(root)*
- Deploy → open the site once online → it works offline thereafter

## 5) Deploy on GitHub Pages (alternative)
- Repo → **Settings → Pages**
- **Source:** Deploy from branch
- **Branch:** `main` / **root**
- Save → wait for Pages URL

## 6) Update audio later
- Replace MP3s in `public/audio/`
- Bump cache in `service-worker.js` (e.g., `sgdp-audio-v7`)
- Commit & push → redeploy
- On devices, hard refresh once to pull new cache

## 7) Offline Test
- Open site once (online)
- Play each stop briefly to warm caches
- Toggle Airplane Mode → reload → playback works offline
