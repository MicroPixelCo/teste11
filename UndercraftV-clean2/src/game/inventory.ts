import { BlockType } from './blocks';

export interface InventorySlot {
  block: BlockType | null;
  count: number;
}

export const HOTBAR_SIZE = 9;
export const INVENTORY_ROWS = 4;
export const INVENTORY_COLS = 9;

export interface CraftingRecipe {
  pattern: (BlockType | null)[][];
  result: BlockType;
  count: number;
  name: string;
  description?: string;
  category?: string;
}

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  { name: 'Dirt from Grass', category: 'basic', description: 'Strip grass top', pattern: [[BlockType.GRASS, null],[null, null]], result: BlockType.DIRT, count: 1 },
  { name: 'Gravel to Sand', category: 'basic', description: 'Crush gravel into sand', pattern: [[BlockType.GRAVEL, null],[null, null]], result: BlockType.SAND, count: 1 },
  { name: 'Oak Planks x4', category: 'basic', description: 'Log -> planks', pattern: [[BlockType.LOG, null],[null, null]], result: BlockType.PLANKS, count: 4 },
  { name: 'Stone Brick x4', category: 'building', description: '4 Stone = 4 Bricks', pattern: [[BlockType.STONE, BlockType.STONE],[BlockType.STONE, BlockType.STONE]], result: BlockType.COBBLESTONE, count: 4 },
  { name: 'Mossy Cobblestone x2', category: 'building', description: 'Stone + Leaves', pattern: [[BlockType.COBBLESTONE, BlockType.LEAVES],[null, null]], result: BlockType.MOSSY_STONE, count: 2 },
  { name: 'Sandstone x4', category: 'building', description: '4 Sand compress', pattern: [[BlockType.SAND, BlockType.SAND],[BlockType.SAND, BlockType.SAND]], result: BlockType.SANDSTONE, count: 4 },
  { name: 'Bricks x4', category: 'building', description: '4 Clay baked', pattern: [[BlockType.CLAY, BlockType.CLAY],[BlockType.CLAY, BlockType.CLAY]], result: BlockType.BRICKS, count: 4 },
  { name: 'Terracotta x4', category: 'building', description: '4 Bricks refined', pattern: [[BlockType.BRICKS, BlockType.BRICKS],[BlockType.BRICKS, BlockType.BRICKS]], result: BlockType.TERRACOTTA, count: 4 },
  { name: 'Glass x4', category: 'building', description: '4 Sand smelted', pattern: [[BlockType.SAND, BlockType.COAL_ORE],[BlockType.SAND, BlockType.SAND]], result: BlockType.GLASS, count: 4 },
  { name: 'Wool x4', category: 'building', description: '4 Leaves compressed', pattern: [[BlockType.LEAVES, BlockType.LEAVES],[BlockType.LEAVES, BlockType.LEAVES]], result: BlockType.WOOL, count: 4 },
  { name: 'Bookshelf', category: 'building', description: 'Planks + Wool', pattern: [[BlockType.PLANKS, BlockType.WOOL],[BlockType.PLANKS, BlockType.WOOL]], result: BlockType.BOOKSHELF, count: 1 },
  { name: 'Crafting Table', category: 'building', description: '4 Planks', pattern: [[BlockType.PLANKS, BlockType.PLANKS],[BlockType.PLANKS, BlockType.PLANKS]], result: BlockType.CRAFTING_TABLE, count: 1 },
  { name: 'Furnace', category: 'building', description: '4 Cobblestone', pattern: [[BlockType.COBBLESTONE, BlockType.COBBLESTONE],[BlockType.COBBLESTONE, BlockType.COBBLESTONE]], result: BlockType.FURNACE, count: 1 },
  { name: 'Mossy Bricks x2', category: 'building', description: 'Bricks + Leaves', pattern: [[BlockType.BRICKS, BlockType.LEAVES],[null, null]], result: BlockType.MOSSY_BRICKS, count: 2 },
  { name: 'Glowstone Lamp', category: 'building', description: '2 Glowstone + 2 Quartz', pattern: [[BlockType.GLOWSTONE, BlockType.QUARTZ],[BlockType.QUARTZ, BlockType.GLOWSTONE]], result: BlockType.GLOWSTONE, count: 2 },
  { name: 'Snow Brick x4', category: 'building', description: '4 Snow blocks', pattern: [[BlockType.SNOW, BlockType.SNOW],[BlockType.SNOW, BlockType.SNOW]], result: BlockType.SNOW, count: 4 },
  { name: 'Obsidian from Nether', category: 'special', description: '4 Netherrack fused', pattern: [[BlockType.NETHERRACK, BlockType.NETHERRACK],[BlockType.NETHERRACK, BlockType.NETHERRACK]], result: BlockType.OBSIDIAN, count: 1 },
  { name: 'Crystal Cluster', category: 'ores', description: '4 Crystal Ores fused', pattern: [[BlockType.CRYSTAL_ORE, BlockType.CRYSTAL_ORE],[BlockType.CRYSTAL_ORE, BlockType.CRYSTAL_ORE]], result: BlockType.GLOWSTONE, count: 2 },
  { name: 'Ruby Torch x3', category: 'special', description: 'Ruby + Coal = torches', pattern: [[BlockType.RUBY_ORE, null],[BlockType.COAL_ORE, null]], result: BlockType.GLOWSTONE, count: 3 },
  { name: 'Diamond Vault', category: 'special', description: 'Rare vault block', pattern: [[BlockType.DIAMOND_ORE, BlockType.GOLD_ORE],[BlockType.GOLD_ORE, BlockType.DIAMOND_ORE]], result: BlockType.OBSIDIAN, count: 4 },
  { name: 'TNT', category: 'special', description: 'Sand + Coal', pattern: [[BlockType.SAND, BlockType.COAL_ORE],[BlockType.COAL_ORE, BlockType.SAND]], result: BlockType.TNT, count: 1 },
  { name: 'Quartz Pillar x2', category: 'building', description: '2 Quartz stack', pattern: [[BlockType.QUARTZ, null],[BlockType.QUARTZ, null]], result: BlockType.QUARTZ, count: 2 },
  { name: 'Slate Slab x3',      category: 'building',  description: '2 Slate = 3 Slabs',              pattern: [[BlockType.SLATE,        BlockType.SLATE       ],[null,                 null                ]], result: BlockType.SLATE,           count: 3 },

  // ── Ore Compression (4 ore → 1 crafted block) ─────────────────────────────
  { name: 'Copper Block',       category: 'ores',      description: 'Compress 4 Copper Ore',           pattern: [[BlockType.COPPER_ORE,   BlockType.COPPER_ORE  ],[BlockType.COPPER_ORE,   BlockType.COPPER_ORE  ]], result: BlockType.COPPER_BLOCK,    count: 1 },
  { name: 'Tin Block',          category: 'ores',      description: 'Compress 4 Tin Ore',              pattern: [[BlockType.TIN_ORE,      BlockType.TIN_ORE     ],[BlockType.TIN_ORE,      BlockType.TIN_ORE     ]], result: BlockType.TIN_BLOCK,       count: 1 },
  { name: 'Silver Block',       category: 'ores',      description: 'Polish 4 Silver Ore',             pattern: [[BlockType.SILVER_ORE,   BlockType.SILVER_ORE  ],[BlockType.SILVER_ORE,   BlockType.SILVER_ORE  ]], result: BlockType.SILVER_BLOCK,    count: 1 },
  { name: 'Amethyst Block',     category: 'ores',      description: 'Fuse 4 Amethyst Ore',             pattern: [[BlockType.AMETHYST_ORE, BlockType.AMETHYST_ORE],[BlockType.AMETHYST_ORE, BlockType.AMETHYST_ORE]], result: BlockType.AMETHYST_BLOCK,  count: 1 },
  { name: 'Sapphire Block',     category: 'ores',      description: 'Cut 4 Sapphire Ore',              pattern: [[BlockType.SAPPHIRE_ORE, BlockType.SAPPHIRE_ORE],[BlockType.SAPPHIRE_ORE, BlockType.SAPPHIRE_ORE]], result: BlockType.SAPPHIRE_BLOCK,  count: 1 },
  { name: 'Platinum Block',     category: 'ores',      description: 'Refine 4 Platinum Ore',           pattern: [[BlockType.PLATINUM_ORE, BlockType.PLATINUM_ORE],[BlockType.PLATINUM_ORE, BlockType.PLATINUM_ORE]], result: BlockType.PLATINUM_BLOCK,  count: 1 },

  // ── Alloys & Combinations ──────────────────────────────────────────────────
  { name: 'Bronze Ingot x2',    category: 'ores',      description: 'Copper + Tin = Bronze',           pattern: [[BlockType.COPPER_ORE,   BlockType.TIN_ORE     ],[null,                 null                ]], result: BlockType.COPPER_BLOCK,    count: 2 },
  { name: 'Mystic Silver x2',   category: 'ores',      description: 'Silver + Crystal energy',         pattern: [[BlockType.SILVER_ORE,   BlockType.CRYSTAL_ORE ],[null,                 null                ]], result: BlockType.SILVER_BLOCK,    count: 2 },
  { name: 'Amethyst Lamp x3',   category: 'special',   description: 'Amethyst + Coal = light',         pattern: [[BlockType.AMETHYST_ORE, null                  ],[BlockType.COAL_ORE,   null                ]], result: BlockType.GLOWSTONE,       count: 3 },
  { name: 'Sapphire Lamp x2',   category: 'special',   description: 'Sapphire + Glowstone glow',       pattern: [[BlockType.SAPPHIRE_ORE, BlockType.GLOWSTONE   ],[null,                 null                ]], result: BlockType.GLOWSTONE,       count: 2 },
  { name: 'Copper Furnace',     category: 'ores',      description: 'Copper Block + Stone',            pattern: [[BlockType.COPPER_BLOCK, BlockType.STONE       ],[BlockType.STONE,       BlockType.COPPER_BLOCK]], result: BlockType.FURNACE,         count: 1 },
  { name: 'Silver Furnace',     category: 'ores',      description: 'Silver Block + Furnace',          pattern: [[BlockType.SILVER_BLOCK, BlockType.FURNACE     ],[null,                 null                ]], result: BlockType.FURNACE,         count: 2 },
  { name: 'Platinum Vault x4',  category: 'special',   description: 'Platinum + Obsidian armour',      pattern: [[BlockType.PLATINUM_ORE, BlockType.OBSIDIAN    ],[BlockType.OBSIDIAN,   BlockType.PLATINUM_ORE]], result: BlockType.PLATINUM_BLOCK,  count: 4 },
  { name: 'Tin Glass x4',       category: 'ores',      description: 'Tin + Sand = reinforced glass',   pattern: [[BlockType.TIN_ORE,      BlockType.SAND        ],[BlockType.SAND,        BlockType.TIN_ORE     ]], result: BlockType.GLASS,           count: 4 },
  { name: 'Crystal Prism x2',   category: 'special',   description: 'Crystal + Sapphire = prism',      pattern: [[BlockType.CRYSTAL_ORE,  BlockType.SAPPHIRE_ORE],[null,                 null                ]], result: BlockType.SAPPHIRE_BLOCK,  count: 2 },
  { name: 'Ruby Beacon',        category: 'special',   description: 'Ruby + Diamond + Platinum',       pattern: [[BlockType.RUBY_ORE,     BlockType.DIAMOND_ORE ],[BlockType.DIAMOND_ORE,BlockType.PLATINUM_ORE]], result: BlockType.PLATINUM_BLOCK,  count: 1 },
  { name: 'Amethyst Bricks x4', category: 'building',  description: 'Amethyst Block + Stone',          pattern: [[BlockType.AMETHYST_BLOCK,BlockType.STONE      ],[BlockType.STONE,       BlockType.AMETHYST_BLOCK]], result: BlockType.BRICKS,         count: 4 },
  { name: 'Silver Mirror x2',   category: 'building',  description: 'Silver Block + Glass',            pattern: [[BlockType.SILVER_BLOCK, BlockType.GLASS       ],[null,                 null                ]], result: BlockType.GLASS,           count: 2 },
  { name: 'Copper Pipes x2',    category: 'building',  description: 'Copper Block + Log',              pattern: [[BlockType.COPPER_BLOCK, null                  ],[BlockType.LOG,        null                ]], result: BlockType.CRAFTING_TABLE,  count: 2 },
];

export function matchRecipe(grid: (BlockType | null)[][]): CraftingRecipe | null {
  for (const recipe of CRAFTING_RECIPES) {
    let match = true;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const expected = recipe.pattern[r]?.[c] ?? null;
        const got = grid[r]?.[c] ?? null;
        if (expected !== got) { match = false; break; }
      }
      if (!match) break;
    }
    if (match) return recipe;
  }
  return null;
}

export function matchRecipe3x3(grid: (BlockType | null)[][]): CraftingRecipe | null {
  for (let startR = 0; startR <= 1; startR++) {
    for (let startC = 0; startC <= 1; startC++) {
      const sub: (BlockType | null)[][] = [
        [grid[startR]?.[startC] ?? null, grid[startR]?.[startC + 1] ?? null],
        [grid[startR + 1]?.[startC] ?? null, grid[startR + 1]?.[startC + 1] ?? null],
      ];
      const recipe = matchRecipe(sub);
      if (recipe) return recipe;
    }
  }
  return null;
}

export class Inventory {
  slots: InventorySlot[] = [];

  constructor() {
    const total = INVENTORY_ROWS * INVENTORY_COLS;
    this.slots = Array(total).fill(null).map(() => ({ block: null, count: 0 }));
    this.addBlock(BlockType.DIRT, 32);
    this.addBlock(BlockType.STONE, 16);
    this.addBlock(BlockType.GRASS, 8);
    this.addBlock(BlockType.COBBLESTONE, 8);
  }

  getHotbarSlots(): InventorySlot[] { return this.slots.slice(27, 36); }
  getMainSlots(): InventorySlot[] { return this.slots.slice(0, 27); }

  getSelectedBlock(hotbarIdx: number): BlockType | null {
    const slot = this.slots[27 + hotbarIdx];
    return slot?.block ?? null;
  }

  addBlock(block: BlockType, count = 1): boolean {
    for (const slot of this.slots) {
      if (slot.block === block && slot.count < 64) {
        const canAdd = Math.min(count, 64 - slot.count);
        slot.count += canAdd;
        count -= canAdd;
        if (count === 0) return true;
      }
    }
    for (const slot of this.slots) {
      if (slot.block === null || slot.count === 0) {
        const canAdd = Math.min(count, 64);
        slot.block = block;
        slot.count = canAdd;
        count -= canAdd;
        if (count === 0) return true;
      }
    }
    return count === 0;
  }

  removeBlock(slotIdx: number, count = 1) {
    const slot = this.slots[slotIdx];
    if (!slot) return;
    slot.count -= count;
    if (slot.count <= 0) { slot.block = null; slot.count = 0; }
  }

  swapSlots(from: number, to: number) {
    const temp = { ...this.slots[from] };
    this.slots[from] = { ...this.slots[to] };
    this.slots[to] = temp;
  }

  hasBlock(block: BlockType, count = 1): boolean {
    let total = 0;
    for (const slot of this.slots) {
      if (slot.block === block) total += slot.count;
    }
    return total >= count;
  }

  removeBlockType(block: BlockType, count = 1): boolean {
    for (const slot of this.slots) {
      if (slot.block === block && count > 0) {
        const remove = Math.min(count, slot.count);
        slot.count -= remove;
        count -= remove;
        if (slot.count <= 0) { slot.block = null; slot.count = 0; }
      }
    }
    return count === 0;
  }
}
