import { createNoise2D, createNoise3D } from 'simplex-noise';
import { BlockType } from './blocks';
import { CHUNK_SIZE, CHUNK_HEIGHT, SEA_LEVEL, ChunkData, getBlock, setBlock } from './constants';
import { Biome, selectBiome } from './biomes';
import { resolveOre } from './ores';
import { placeTrees, placeCacti, placePumpkins, placeGiantMushrooms } from './structures';

// Re-export so existing importers (engine.ts, HUD, etc.) don't break
export { CHUNK_SIZE, CHUNK_HEIGHT, SEA_LEVEL, getBlock, setBlock } from './constants';
export type { ChunkData } from './constants';
export { Biome, BIOME_NAMES, BIOME_COLORS } from './biomes';
export { ORE_TABLE, resolveOre, getOreMeta } from './ores';
export type { OreEntry } from './ores';

// ─── Seed management ──────────────────────────────────────────────────────────
let _seed = Math.floor(Math.random() * 999999);
export function setSeed(s: number) { _seed = s; }
export function getSeed()          { return _seed; }

// ─── Noise factories ──────────────────────────────────────────────────────────
function makeNoise2D(offset = 0) {
  return createNoise2D(() => Math.sin(_seed * 9301 + offset * 49297) * 0.5 + 0.5);
}
function makeNoise3D(offset = 0) {
  return createNoise3D(() => Math.sin(_seed * 7331 + offset * 31337) * 0.5 + 0.5);
}

// ─── World generator ──────────────────────────────────────────────────────────
export class WorldGenerator {
  // Terrain shape
  private heightNoise:  ReturnType<typeof createNoise2D>;
  private biomeNoise:   ReturnType<typeof createNoise2D>;
  private detailNoise:  ReturnType<typeof createNoise2D>;
  private ridgeNoise:   ReturnType<typeof createNoise2D>;
  private erosionNoise: ReturnType<typeof createNoise2D>;
  // Caves
  private caveNoise:  ReturnType<typeof createNoise3D>;
  private caveNoise2: ReturnType<typeof createNoise3D>;
  private caveNoise3: ReturnType<typeof createNoise3D>;
  // Ores
  private oreNoise:  ReturnType<typeof createNoise3D>;
  private oreNoise2: ReturnType<typeof createNoise3D>;

  constructor() {
    this.heightNoise  = makeNoise2D(1);
    this.biomeNoise   = makeNoise2D(2);
    this.detailNoise  = makeNoise2D(3);
    this.caveNoise    = makeNoise3D(4);
    this.oreNoise     = makeNoise3D(5);
    this.oreNoise2    = makeNoise3D(6);
    this.caveNoise2   = makeNoise3D(7);
    this.caveNoise3   = makeNoise3D(8);
    this.ridgeNoise   = makeNoise2D(9);
    this.erosionNoise = makeNoise2D(10);
  }

  // ── Public helpers ──────────────────────────────────────────────────────────

  getBiome(wx: number, wz: number): Biome {
    const bx   = wx * 0.003, bz = wz * 0.003;
    const temp     = (this.biomeNoise(bx,       bz      ) + 1) / 2;
    const humidity = (this.biomeNoise(bx + 100, bz + 100) + 1) / 2;
    const elev     = this.getTerrainHeight(wx, wz);
    return selectBiome(temp, humidity, elev);
  }

  getTerrainHeight(wx: number, wz: number): number {
    const x = wx * 0.006, z = wz * 0.006;

    const continent = (this.heightNoise(x * 0.25, z * 0.25) + 1) / 2;
    const regional  = (this.heightNoise(x,        z       ) + 1) / 2;
    const detail    = (this.detailNoise(x * 2.5,  z * 2.5 ) + 1) / 2;
    const micro     = (this.detailNoise(x * 6,    z * 6   ) + 1) / 2;

    const ridgeRaw     = Math.abs(this.ridgeNoise(x * 0.4 + 50, z * 0.4 + 50));
    const ridge        = ridgeRaw * ridgeRaw * 2.5;
    const erosion      = (this.erosionNoise(x * 0.15, z * 0.15) + 1) / 2;
    const mountainFactor = Math.max(0, ridge * (1.0 - erosion * 0.7));

    const blended    = continent * 0.35 + regional * 0.30 + detail * 0.15
                     + micro * 0.05 + mountainFactor * 0.15;
    const baseHeight = Math.floor(SEA_LEVEL - 10 + blended * 72);

    // Mushroom Island: override with gently rolling plateau
    const bx       = wx * 0.003, bz = wz * 0.003;
    const temp     = (this.biomeNoise(bx,       bz      ) + 1) / 2;
    const humidity = (this.biomeNoise(bx + 100, bz + 100) + 1) / 2;
    if (humidity > 0.82 && temp > 0.38 && temp < 0.68 && baseHeight <= SEA_LEVEL + 22) {
      const roll = (this.detailNoise(x * 1.5 + 200, z * 1.5 + 200) + 1) / 2;
      return Math.floor(SEA_LEVEL + 2 + roll * 10);
    }

    return baseHeight;
  }

  isCave(wx: number, y: number, wz: number): boolean {
    if (y < 2 || y >= SEA_LEVEL - 2) return false;
    const s1 = 0.045, s2 = 0.028, s3 = 0.065;
    const v1 = this.caveNoise (wx * s1,       y * 0.07,       wz * s1      );
    const v2 = this.caveNoise2(wx * s1 + 50,  y * 0.07 + 50,  wz * s1 + 50 );
    const cv = this.caveNoise3(wx * s2 + 100, y * 0.045 + 100, wz * s2 + 100);

    const depthFactor      = 1.0 - Math.max(0, (y - SEA_LEVEL * 0.5) / (SEA_LEVEL * 0.5));
    const chamberThreshold = 0.55 - depthFactor * 0.10;

    return (Math.abs(v1) < 0.08 && Math.abs(v2) < 0.08)   // tunnel
        || cv > chamberThreshold                            // large chamber
        || (y < 50 && y > 5 &&
            Math.abs(this.caveNoise(wx * s3 + 200, y * 0.1 + 200, wz * s3 + 200)) < 0.04); // ravine
  }

  // ── Chunk generation ────────────────────────────────────────────────────────

  generateChunk(cx: number, cz: number): ChunkData {
    const data = new Uint8Array(CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE);
    const wx0 = cx * CHUNK_SIZE, wz0 = cz * CHUNK_SIZE;

    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wx      = wx0 + lx, wz = wz0 + lz;
        const surfaceY = this.getTerrainHeight(wx, wz);
        const biome    = this.getBiome(wx, wz);

        for (let y = 0; y < CHUNK_HEIGHT; y++) {
          // Bedrock floor
          if (y === 0) { setBlock(data, lx, y, lz, BlockType.BEDROCK); continue; }

          // Above surface → water fill (non-desert biomes)
          if (y > surfaceY) {
            if (y <= SEA_LEVEL && biome !== Biome.DESERT)
              setBlock(data, lx, y, lz, BlockType.WATER);
            continue;
          }

          // Cave air
          if (y > 2 && y < surfaceY && this.isCave(wx, y, wz)) continue;

          // ── Surface block ──────────────────────────────────────────────────
          if (y === surfaceY) {
            switch (biome) {
              case Biome.DESERT:          setBlock(data, lx, y, lz, BlockType.SAND);    break;
              case Biome.MOUNTAINS:       setBlock(data, lx, y, lz, surfaceY > SEA_LEVEL + 40 ? BlockType.SNOW : BlockType.STONE); break;
              case Biome.TUNDRA:          setBlock(data, lx, y, lz, BlockType.SNOW);    break;
              case Biome.OCEAN:           setBlock(data, lx, y, lz, BlockType.SAND);    break;
              case Biome.SWAMP:           setBlock(data, lx, y, lz, BlockType.MYCELIUM); break;
              case Biome.MUSHROOM_ISLAND: setBlock(data, lx, y, lz, BlockType.MYCELIUM); break;
              default:                    setBlock(data, lx, y, lz, BlockType.GRASS);   break;
            }

          // ── Sub-surface (top 4 layers) ─────────────────────────────────────
          } else if (y >= surfaceY - 4) {
            switch (biome) {
              case Biome.DESERT:          setBlock(data, lx, y, lz, BlockType.SAND);    break;
              case Biome.MOUNTAINS:       setBlock(data, lx, y, lz, BlockType.STONE);   break;
              case Biome.OCEAN:           setBlock(data, lx, y, lz, y === surfaceY - 1 ? BlockType.CLAY : BlockType.GRAVEL); break;
              default:                    setBlock(data, lx, y, lz, BlockType.DIRT);    break;
            }

          // ── Deep stone / ore layer ─────────────────────────────────────────
          } else {
            if (biome === Biome.DESERT && y >= surfaceY - 8) {
              setBlock(data, lx, y, lz, BlockType.SANDSTONE);
            } else {
              const v1  = (this.oreNoise (wx * 0.08, y * 0.08, wz * 0.08) + 1) / 2;
              const v2  = (this.oreNoise2(wx * 0.12, y * 0.12, wz * 0.12) + 1) / 2;
              const ore = resolveOre(v1 * 0.6 + v2 * 0.4, y);

              // Mushroom Island gets extra mossy substrate
              const fallback = (biome === Biome.MUSHROOM_ISLAND && y >= surfaceY - 16 && Math.random() < 0.12)
                ? BlockType.MOSSY_STONE
                : BlockType.STONE;

              setBlock(data, lx, y, lz, ore ?? fallback);
            }
          }

          // ── Cave decorations ───────────────────────────────────────────────
          if (y < 30 && y > 5) {
            const above = getBlock(data, lx, y + 1, lz);
            if ((above as number) === (BlockType.AIR as number)) {
              const glowChance = biome === Biome.MUSHROOM_ISLAND ? 0.012 : 0.003;
              if (Math.random() < glowChance) setBlock(data, lx, y + 1, lz, BlockType.GLOWSTONE);
            }
          }
          if (y < 50 && y > 5) {
            const here = getBlock(data, lx, y, lz);
            if (here === BlockType.STONE && Math.random() < 0.02)
              setBlock(data, lx, y, lz, BlockType.MOSSY_STONE);
          }
        }
      }
    }

    // ── Per-chunk structure pass ───────────────────────────────────────────────
    const biome0 = this.getBiome(wx0 + 8, wz0 + 8);
    const rand   = this.detailNoise.bind(this.detailNoise);
    const height = this.getTerrainHeight.bind(this);

    if (biome0 === Biome.FOREST || biome0 === Biome.PLAINS || biome0 === Biome.SWAMP) {
      const treeCount = biome0 === Biome.FOREST ? 6 : biome0 === Biome.SWAMP ? 4 : 2;
      placeTrees(data, wx0, wz0, treeCount, rand, height);
    }
    if (biome0 === Biome.DESERT)          placeCacti(data, wx0, wz0, rand, height);
    if (biome0 === Biome.PLAINS)          placePumpkins(data, wx0, wz0, rand, height);
    if (biome0 === Biome.MUSHROOM_ISLAND) placeGiantMushrooms(data, wx0, wz0, rand, height);

    return data;
  }
}
