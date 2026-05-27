// ─── World save data shape ────────────────────────────────────────────────────

export interface InventorySlotSnap { block: number | null; count: number; }

export interface WorldSave {
  id:           string;
  name:         string;
  seed:         number;
  gameMode:     'survival' | 'creative';
  lastPlayed:   number;   // unix ms
  playTime:     number;   // seconds
  playerPos:    [number, number, number];
  playerHealth: number;
  playerHunger: number;
  inventory:    InventorySlotSnap[];
  hotbarIndex:  number;
  modifiedChunks: Record<string, string>; // "cx,cz" → base64(Uint8Array)
}

// ─── Storage ──────────────────────────────────────────────────────────────────
const KEY          = 'undercraft_worlds_v2';
const MAX_CHUNKS   = 32; // cap to avoid quota overflow

export function listWorlds(): WorldSave[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); }
  catch { return []; }
}

export function saveWorld(save: WorldSave): void {
  const all = listWorlds().filter(w => w.id !== save.id);

  // Prune excess chunks
  const keys = Object.keys(save.modifiedChunks);
  if (keys.length > MAX_CHUNKS) {
    const pruned: Record<string, string> = {};
    keys.slice(-MAX_CHUNKS).forEach(k => { pruned[k] = save.modifiedChunks[k]; });
    save = { ...save, modifiedChunks: pruned };
  }

  all.unshift({ ...save, lastPlayed: Date.now() });
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Quota exceeded — retry without chunk data
    const safe = all.map(w => ({ ...w, modifiedChunks: {} }));
    try { localStorage.setItem(KEY, JSON.stringify(safe)); } catch { /* give up */ }
  }
}

export function loadWorld(id: string): WorldSave | null {
  return listWorlds().find(w => w.id === id) ?? null;
}

export function deleteWorld(id: string): void {
  localStorage.setItem(KEY, JSON.stringify(listWorlds().filter(w => w.id !== id)));
}

// ─── Factory ──────────────────────────────────────────────────────────────────
export function newWorldSave(
  name: string, seed: number, gameMode: 'survival' | 'creative',
): WorldSave {
  return {
    id: `world_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name, seed, gameMode,
    lastPlayed: Date.now(), playTime: 0,
    playerPos: [8, 80, 8], playerHealth: 20, playerHunger: 20,
    inventory: [], hotbarIndex: 0, modifiedChunks: {},
  };
}

// ─── Chunk serialisation ──────────────────────────────────────────────────────
export function chunkToB64(data: Uint8Array): string {
  let s = '';
  for (let i = 0; i < data.length; i++) s += String.fromCharCode(data[i]);
  return btoa(s);
}

export function b64ToChunk(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

// ─── Display helpers ──────────────────────────────────────────────────────────
export function fmtDate(ts: number): string {
  const d = new Date(ts);
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

export function fmtPlayTime(sec: number): string {
  if (sec < 60)  return `${Math.floor(sec)}s`;
  const m = Math.floor(sec / 60);
  if (m  < 60)  return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 999_999) + 1;
}
