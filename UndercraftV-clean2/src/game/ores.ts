import { BlockType } from './blocks';

// ─── Ore entry definition ─────────────────────────────────────────────────────
export interface OreEntry {
  block:     BlockType;
  label:     string;
  minY:      number;   // inclusive minimum Y (0 = bedrock)
  maxY:      number;   // inclusive maximum Y
  threshold: number;   // combined noise value required (0–1), higher = rarer
  dropCount: [number, number]; // [min, max] items dropped
  color:     string;   // hex for UI / minimap
}

// ─── Ore table ────────────────────────────────────────────────────────────────
// Ordered rarest → most-common.
// resolveOre() checks top-to-bottom so deepest/rarest always wins.
export const ORE_TABLE: OreEntry[] = [
  { block: BlockType.PLATINUM_ORE,  label: 'Platinum',  minY:  1, maxY:   8, threshold: 0.926, dropCount: [1, 1], color: '#dde0ea' },
  { block: BlockType.TITANIUM_ORE,  label: 'Titanium',  minY:  2, maxY:  10, threshold: 0.912, dropCount: [1, 1], color: '#aabbcc' },
  { block: BlockType.RUBY_ORE,      label: 'Ruby',      minY:  2, maxY:  14, threshold: 0.900, dropCount: [1, 1], color: '#cc0022' },
  { block: BlockType.DIAMOND_ORE,   label: 'Diamond',   minY:  2, maxY:  18, threshold: 0.890, dropCount: [1, 1], color: '#00ccdd' },
  { block: BlockType.CRYSTAL_ORE,   label: 'Crystal',   minY:  3, maxY:  20, threshold: 0.878, dropCount: [1, 2], color: '#cc88ff' },
  { block: BlockType.SAPPHIRE_ORE,  label: 'Sapphire',  minY:  3, maxY:  22, threshold: 0.868, dropCount: [1, 1], color: '#1a3add' },
  { block: BlockType.EMERALD_ORE,   label: 'Emerald',   minY:  2, maxY:  24, threshold: 0.858, dropCount: [1, 1], color: '#00cc44' },
  { block: BlockType.AMETHYST_ORE,  label: 'Amethyst',  minY:  4, maxY:  28, threshold: 0.840, dropCount: [1, 2], color: '#9b38d4' },
  { block: BlockType.GOLD_ORE,      label: 'Gold',      minY:  5, maxY:  32, threshold: 0.822, dropCount: [1, 1], color: '#ccaa00' },
  { block: BlockType.SILVER_ORE,    label: 'Silver',    minY:  5, maxY:  35, threshold: 0.804, dropCount: [1, 1], color: '#d4d4e0' },
  { block: BlockType.IRON_ORE,      label: 'Iron',      minY:  5, maxY:  64, threshold: 0.786, dropCount: [1, 1], color: '#bb9977' },
  { block: BlockType.TIN_ORE,       label: 'Tin',       minY:  8, maxY:  60, threshold: 0.760, dropCount: [1, 2], color: '#c0bfc8' },
  { block: BlockType.COPPER_ORE,    label: 'Copper',    minY: 10, maxY:  80, threshold: 0.730, dropCount: [1, 2], color: '#b46a2a' },
  { block: BlockType.COAL_ORE,      label: 'Coal',      minY:  5, maxY: 100, threshold: 0.700, dropCount: [1, 3], color: '#444455' },
];

// ─── Ore resolver ─────────────────────────────────────────────────────────────
/**
 * Returns the ore BlockType for a given world position, or null if no ore
 * should spawn.  Pass pre-sampled noise values to avoid repeated sampling.
 *
 * @param combined  Blended value of two ore-noise samples (0–1)
 * @param y         Block Y coordinate
 */
export function resolveOre(combined: number, y: number): BlockType | null {
  for (const ore of ORE_TABLE) {
    if (y >= ore.minY && y <= ore.maxY && combined > ore.threshold) {
      return ore.block;
    }
  }
  return null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
/** Look up ore metadata by BlockType (useful for crafting / loot tables). */
export function getOreMeta(block: BlockType): OreEntry | undefined {
  return ORE_TABLE.find(o => o.block === block);
}
