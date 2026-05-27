// ─── World dimensions ────────────────────────────────────────────────────────
export const CHUNK_SIZE   = 16;
export const CHUNK_HEIGHT = 192;
export const SEA_LEVEL    = 64;

// ─── Chunk data helpers ───────────────────────────────────────────────────────
import { BlockType } from './blocks';

export type ChunkData = Uint8Array;

export function chunkIndex(x: number, y: number, z: number): number {
  return x * CHUNK_HEIGHT * CHUNK_SIZE + y * CHUNK_SIZE + z;
}

export function getBlock(chunk: ChunkData, x: number, y: number, z: number): BlockType {
  if (x < 0 || x >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_SIZE)
    return BlockType.AIR;
  return chunk[chunkIndex(x, y, z)] as BlockType;
}

export function setBlock(chunk: ChunkData, x: number, y: number, z: number, type: BlockType): void {
  if (x < 0 || x >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_SIZE) return;
  chunk[chunkIndex(x, y, z)] = type;
}
