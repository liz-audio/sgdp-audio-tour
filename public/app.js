
const state = { stops: [], autoAdvanceDelayMs: 5000, currentId: 1, markers: {}, map: null };

const COORDS = [
  [48.85338, 2.33314],[48.85333, 2.33337],[48.85331, 2.33325],[48.85327, 2.33310],[48.85323, 2.33303],
  [48.85319, 2.33297],[48.85316, 2.33312],[48.85322, 2.33329],[48.85327, 2.33340],[48.85315, 2.33304]
];

async function loadScripts() {
  const res = await fetch('./public/scripts.json');
  state.stops = await res.json();
  renderList();
  renderNowPlaying();
}

function escapeHTML(s){return s.replace(/[&<>"']/g, m=>({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[m]));}

function asCard(stop) {
  const tx = stop.transcript || "";
  return `
    <div class="card" id="stop-${stop.id}">
      <div class="stop-title"><strong>${stop.id}. ${escapeHTML(stop.title)}</strong></div>
      <div class="controls">
        <button class="np-btn" data-action="play" data-id="${stop.id}">Play</button>
        <button class="np-btn" data-action="pause" data-id="${stop.id}">Pause</button>
        <button class="np-btn" data-action="stop" data-id="${stop.id}">Stop</button>
        <button class="tx-btn" data-action="toggle" data-id="${stop.id}">View Transcript</button>
      </div>
      <small>${stop.url || ""}</small>
      <div class="transcript-bar">
        <button class="tx-btn" data-action="font-small" data-id="${stop.id}">A–</button>
        <button class="tx-btn" data-action="font-normal" data-id="${stop.id}">A</button>
        <button class="tx-btn" data-action="font-large" data-id="${stop.id}">A+</button>
        <button class="tx-btn copy" data-action="copy" data-id="${stop.id}">Copy</button>
      </div>
      <div class="transcript" id="tx-${stop.id}">${escapeHTML(tx)}</div>
    </div>
  `;
}

function renderList() {
  const root = document.getElementById('list');
  root.innerHTML = state.stops.map(asCard).join('');
  root.addEventListener('click', onClick);
}

function renderNowPlaying() {
  const np = document.getElementById('now-playing');
  np.innerHTML = `
    <div class="np-row">
      <div class="np-title" id="np-title">Ready</div>
      <div>
        <button class="np-btn" id="np-prev">Prev</button>
        <button class="np-btn" id="np-play">Play</button>
        <button class="np-btn" id="np-pause">Pause</button>
        <button class="np-btn" id="np-next">Next</button>
      </div>
    </div>
    <div class="progress"><div id="np-progress"></div></div>
  `;
  document.getElementById('np-play').onclick = () => { const s = state.stops.find(x => x.id === state.currentId) || state.stops[0]; if (s) playStop(s); };
  document.getElementById('np-pause').onclick = () => { if (window.__player) window.__player.pause(); };
  document.getElementById('np-next').onclick = () => { const n = state.stops.find(s => s.id === state.currentId + 1); if (n) playStop(n); };
  document.getElementById('np-prev').onclick = () => { const p = state.stops.find(s => s.id === state.currentId - 1); if (p) playStop(p); };
}

function onClick(e) {
  const btn = e.target.closest('button'); if (!btn) return;
  const id = Number(btn.dataset.id); const stop = state.stops.find(s => s.id === id);
  const action = btn.dataset.action;
  if (action === 'play') playStop(stop);
  if (action === 'pause') { if (window.__player) window.__player.pause(); }
  if (action === 'stop')  { if (window.__player){ window.__player.pause(); window.__player.currentTime = 0; } }
  if (action === 'toggle') { const tx = document.getElementById(`tx-${id}`); if (tx) tx.classList.toggle('open'); }
  if (action === 'font-small') { const tx = document.getElementById(`tx-${id}`); if (tx) tx.style.fontSize = '12px'; }
  if (action === 'font-normal'){ const tx = document.getElementById(`tx-${id}`); if (tx) tx.style.fontSize = '14px'; }
  if (action === 'font-large') { const tx = document.getElementById(`tx-${id}`); if (tx) tx.style.fontSize = '18px'; }
  if (action === 'copy') { const tx = document.getElementById(`tx-${id}`); if (tx) navigator.clipboard.writeText(tx.textContent); }
}

async function playStop(stop) {
  if (!window.__player) {
    window.__player = new Audio();
    window.__player.preload = 'auto';
    window.__player.ontimeupdate = () => {
      const a = window.__player;
      const pct = a.duration ? (a.currentTime / a.duration) * 100 : 0;
      const bar = document.getElementById('np-progress');
      if (bar) bar.style.width = `${pct}%`;
    };
  }
  const a = window.__player;
  a.src = stop.url;
  a.onended = () => { const next = state.stops.find(s => s.id === stop.id + 1); if (next) setTimeout(()=>playStop(next), state.autoAdvanceDelayMs); };
  try { await a.play(); } catch(e) { alert('Tap Play to start audio.'); }
  setActiveStop(stop.id);
}

function setActiveStop(id) {
  state.currentId = id;
  for (const s of state.stops) {
    const el = document.getElementById(`stop-${s.id}`);
    if (el) el.style.background = (s.id === id) ? '#121212' : 'transparent';
  }
  const title = state.stops.find(s => s.id === id)?.title || 'Ready';
  const npTitle = document.getElementById('np-title'); if (npTitle) npTitle.textContent = `${id}. ${title}`;
  const idx = id - 1; if (state.map && COORDS[idx]) state.map.panTo(COORDS[idx], { animate: true });
}

function initMap() {
  state.map = L.map('map', { center: COORDS[0], zoom: 18, zoomControl: false });
  L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', { maxZoom: 20 }).addTo(state.map);
  COORDS.forEach((latlng, i) => {
    const id = i + 1;
    const el = L.divIcon({ className: 'pin', html: `<div style="background:#d4af37;color:#000;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-weight:700;">${id}</div>` });
    const marker = L.marker(latlng, { icon: el }).addTo(state.map);
    marker.on('click', () => { const stop = state.stops.find(s => s.id === id); if (stop) playStop(stop); });
    state.markers[id] = marker;
  });
  if (navigator.geolocation) navigator.geolocation.watchPosition(onPosition, console.warn, { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 });
}

function distanceMeters(a, b) {
  const toRad = d => d * Math.PI / 180, R = 6371000;
  const dLat = toRad(b[0]-a[0]), dLng = toRad(b[1]-a[1]);
  const sLat1 = toRad(a[0]), sLat2 = toRad(b[0]);
  const x = Math.sin(dLat/2)**2 + Math.cos(sLat1)*Math.cos(sLat2)*Math.sin(dLng/2)**2;
  return 2*R*Math.asin(Math.sqrt(x));
}

let lastTriggered = null;
function onPosition(pos) {
  const { latitude, longitude } = pos.coords; const me = [latitude, longitude];
  let nearestId = null, nearestDist = Infinity;
  COORDS.forEach((c, i) => { const d = distanceMeters(me, c); if (d < nearestDist) { nearestDist = d; nearestId = i+1; } });
  if (nearestDist <= 30 && nearestId !== lastTriggered) {
    lastTriggered = nearestId;
    const stop = state.stops.find(s => s.id === nearestId); if (stop) playStop(stop);
  }
}

window.addEventListener('load', () => {
  document.body.insertAdjacentHTML('afterbegin', '<div class="splash"><h2>Saint‑Germain‑des‑Prés Audio Tour</h2></div>');
  loadScripts().then(() => { initMap(); setActiveStop(1); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./service-worker.js');
});
