import { SEA_LEVEL } from './constants';

// ─── Biome enum ───────────────────────────────────────────────────────────────
export enum Biome {
  PLAINS          = 0,
  FOREST          = 1,
  DESERT          = 2,
  TUNDRA          = 3,
  MOUNTAINS       = 4,
  SWAMP           = 5,
  OCEAN           = 6,
  MUSHROOM_ISLAND = 7,
}

// ─── Display names (used by HUD) ──────────────────────────────────────────────
export const BIOME_NAMES: Record<number, string> = {
  [Biome.PLAINS]:          'Plains',
  [Biome.FOREST]:          'Forest',
  [Biome.DESERT]:          'Desert',
  [Biome.TUNDRA]:          'Tundra',
  [Biome.MOUNTAINS]:       'Mountains',
  [Biome.SWAMP]:           'Swamp',
  [Biome.OCEAN]:           'Ocean',
  [Biome.MUSHROOM_ISLAND]: 'Mushroom Island',
};

// ─── Biome surface / subsurface colours (for minimap / future use) ────────────
export const BIOME_COLORS: Record<number, string> = {
  [Biome.PLAINS]:          '#7ec850',
  [Biome.FOREST]:          '#3a7a30',
  [Biome.DESERT]:          '#d4b86a',
  [Biome.TUNDRA]:          '#c8d8e8',
  [Biome.MOUNTAINS]:       '#a0a0a0',
  [Biome.SWAMP]:           '#4a6040',
  [Biome.OCEAN]:           '#2255bb',
  [Biome.MUSHROOM_ISLAND]: '#8855aa',
};

// ─── Biome selector ───────────────────────────────────────────────────────────
/**
 * Given pre-computed noise values and the terrain elevation at a world
 * position, returns the correct biome.  All noise sampling is done in
 * WorldGenerator so this function stays pure / testable.
 */
export function selectBiome(
  temp: number,
  humidity: number,
  elev: number,
): Biome {
  if (elev < SEA_LEVEL - 2)                                      return Biome.OCEAN;
  if (temp > 0.75 && humidity < 0.35)                            return Biome.DESERT;
  if (temp < 0.30)                                               return Biome.TUNDRA;
  if (humidity > 0.82 && temp > 0.38 && temp < 0.68
      && elev <= SEA_LEVEL + 22)                                 return Biome.MUSHROOM_ISLAND;
  if (humidity > 0.60)                                           return Biome.SWAMP;
  if (elev > SEA_LEVEL + 28)                                     return Biome.MOUNTAINS;
  if (humidity > 0.50)                                           return Biome.FOREST;
  return Biome.PLAINS;
}
