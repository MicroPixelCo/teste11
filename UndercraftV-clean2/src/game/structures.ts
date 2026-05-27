import { BlockType } from './blocks';
import { ChunkData, CHUNK_SIZE, CHUNK_HEIGHT, getBlock, setBlock } from './constants';

// ─── Shared types ─────────────────────────────────────────────────────────────
type NoiseFn2D    = (x: number, y: number) => number;
type HeightFn     = (wx: number, wz: number) => number;

// ─── Trees ────────────────────────────────────────────────────────────────────
export function placeTrees(
  chunk: ChunkData,
  wx0: number, wz0: number,
  count: number,
  rand: NoiseFn2D,
  getHeight: HeightFn,
): void {
  for (let i = 0; i < count; i++) {
    const lx = 2 + Math.floor(Math.abs(rand((wx0 + i) * 0.7,  (wz0 + i) * 0.7))  * 12);
    const lz = 2 + Math.floor(Math.abs(rand((wx0 + i) * 0.9,  (wz0 + i) * 1.1))  * 12);
    if (lx < 2 || lx > 13 || lz < 2 || lz > 13) continue;

    const wx = wx0 + lx, wz = wz0 + lz;
    const sy = getHeight(wx, wz);
    if (sy >= CHUNK_HEIGHT - 12) continue;

    const surface = getBlock(chunk, lx, sy, lz);
    if (
      surface !== (BlockType.GRASS    as number) &&
      surface !== (BlockType.DIRT     as number) &&
      surface !== (BlockType.MYCELIUM as number)
    ) continue;

    const h = 4 + Math.floor(Math.abs(rand(wx * 0.3, wz * 0.3)) * 4);

    // Trunk
    for (let dy = 1; dy <= h; dy++)
      if (sy + dy < CHUNK_HEIGHT) setBlock(chunk, lx, sy + dy, lz, BlockType.LOG);

    // Leaf layers
    const leafR = 2;
    for (let dy = h - 2; dy <= h + 1; dy++) {
      const layerR = dy > h ? 1 : dy >= h ? leafR - 1 : leafR;
      for (let dx = -layerR; dx <= layerR; dx++) {
        for (let ddz = -layerR; ddz <= layerR; ddz++) {
          if (dx === 0 && ddz === 0 && dy <= h) continue;
          const nx = lx + dx, nz = lz + ddz, ny = sy + dy;
          if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE || ny >= CHUNK_HEIGHT) continue;
          if (getBlock(chunk, nx, ny, nz) === BlockType.AIR)
            setBlock(chunk, nx, ny, nz, BlockType.LEAVES);
        }
      }
    }
  }
}

// ─── Cacti ────────────────────────────────────────────────────────────────────
export function placeCacti(
  chunk: ChunkData,
  wx0: number, wz0: number,
  rand: NoiseFn2D,
  getHeight: HeightFn,
): void {
  const count = Math.floor((rand(wx0 * 0.2, wz0 * 0.2) + 1) * 2.5);
  for (let i = 0; i < count; i++) {
    const lx = 1 + Math.floor(Math.abs(rand((wx0 + i) * 0.6, (wz0 + i) * 0.6)) * 14);
    const lz = 1 + Math.floor(Math.abs(rand((wx0 + i) * 0.8, (wz0 + i) * 1.0)) * 14);
    if (lx < 1 || lx > 14 || lz < 1 || lz > 14) continue;

    const wx = wx0 + lx, wz = wz0 + lz;
    const sy = getHeight(wx, wz);
    if (getBlock(chunk, lx, sy, lz) !== BlockType.SAND) continue;

    const h = 2 + Math.floor(Math.abs(rand(wx * 0.5, wz * 0.5)) * 3);
    for (let dy = 1; dy <= h; dy++)
      if (sy + dy < CHUNK_HEIGHT) setBlock(chunk, lx, sy + dy, lz, BlockType.CACTUS);
  }
}

// ─── Pumpkin patches ──────────────────────────────────────────────────────────
export function placePumpkins(
  chunk: ChunkData,
  wx0: number, wz0: number,
  rand: NoiseFn2D,
  getHeight: HeightFn,
): void {
  if (Math.abs(rand(wx0 * 0.15, wz0 * 0.15)) < 0.7) return;

  const lx = 3 + Math.floor(Math.abs(rand(wx0 * 0.4, wz0 * 0.4)) * 10);
  const lz = 3 + Math.floor(Math.abs(rand(wx0 * 0.5, wz0 * 0.5)) * 10);
  if (lx >= CHUNK_SIZE || lz >= CHUNK_SIZE) return;

  const sy = getHeight(wx0 + lx, wz0 + lz);
  if (getBlock(chunk, lx, sy, lz) === BlockType.GRASS && sy + 1 < CHUNK_HEIGHT)
    setBlock(chunk, lx, sy + 1, lz, BlockType.PUMPKIN);
}

// ─── Giant mushrooms (Mushroom Island biome) ──────────────────────────────────
export function placeGiantMushrooms(
  chunk: ChunkData,
  wx0: number, wz0: number,
  rand: NoiseFn2D,
  getHeight: HeightFn,
): void {
  const count = 3 + Math.floor(Math.abs(rand(wx0 * 0.11, wz0 * 0.11)) * 4);

  for (let i = 0; i < count; i++) {
    const lx = 3 + Math.floor(Math.abs(rand((wx0 + i * 3) * 0.55, (wz0 + i * 3) * 0.55)) * 10);
    const lz = 3 + Math.floor(Math.abs(rand((wx0 + i * 3) * 0.75, (wz0 + i * 3) * 0.85)) * 10);
    if (lx < 3 || lx > 12 || lz < 3 || lz > 12) continue;

    const wx = wx0 + lx, wz = wz0 + lz;
    const sy = getHeight(wx, wz);
    if (sy + 12 >= CHUNK_HEIGHT) continue;
    if (getBlock(chunk, lx, sy, lz) !== (BlockType.MYCELIUM as number)) continue;

    const isRed      = rand(wx * 0.2 + 500, wz * 0.2 + 500) > 0;
    const stemHeight = 4 + Math.floor(Math.abs(rand(wx * 0.4, wz * 0.4)) * 5);

    // Stem
    for (let dy = 1; dy <= stemHeight; dy++)
      if (sy + dy < CHUNK_HEIGHT) setBlock(chunk, lx, sy + dy, lz, BlockType.LOG);

    if (isRed) {
      // Red mushroom — wide flat disc cap (3 layers)
      const capRadii = [3, 3, 2];
      for (let layer = 0; layer < capRadii.length; layer++) {
        const capY = sy + stemHeight + 1 + layer;
        const r    = capRadii[layer];
        if (capY >= CHUNK_HEIGHT) continue;
        for (let dx = -r; dx <= r; dx++) {
          for (let dz = -r; dz <= r; dz++) {
            if (dx * dx + dz * dz > r * r + 0.5) continue;
            const nx = lx + dx, nz = lz + dz;
            if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE) continue;
            if (getBlock(chunk, nx, capY, nz) === BlockType.AIR)
              setBlock(chunk, nx, capY, nz, BlockType.MUSHROOM_CAP);
          }
        }
      }
      // Top centre dome pixel
      const topY = sy + stemHeight + capRadii.length + 1;
      if (topY < CHUNK_HEIGHT) setBlock(chunk, lx, topY, lz, BlockType.MUSHROOM_CAP);
    } else {
      // Brown mushroom — rounded dome cap (terracotta)
      const capR = 2;
      for (let dy = 0; dy <= capR + 1; dy++) {
        const capY  = sy + stemHeight + dy;
        if (capY >= CHUNK_HEIGHT) continue;
        const layerR = dy === 0 ? capR : dy <= capR ? capR - dy + 1 : 0;
        for (let dx = -layerR; dx <= layerR; dx++) {
          for (let dz = -layerR; dz <= layerR; dz++) {
            if (dx * dx + dz * dz > layerR * layerR + 0.5) continue;
            const nx = lx + dx, nz = lz + dz;
            if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE) continue;
            if (getBlock(chunk, nx, capY, nz) === BlockType.AIR)
              setBlock(chunk, nx, capY, nz, BlockType.TERRACOTTA);
          }
        }
      }
    }

    // Glowstone spore clusters at the base
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (dx === 0 && dz === 0) continue;
        const nx = lx + dx, nz = lz + dz;
        if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE) continue;
        if (Math.random() < 0.15 && getBlock(chunk, nx, sy + 1, nz) === BlockType.AIR)
          setBlock(chunk, nx, sy + 1, nz, BlockType.GLOWSTONE);
      }
    }
  }
}
