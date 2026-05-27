import { BlockType, BLOCK_COLOR } from '../game/blocks';

interface BlockIconProps {
  block: BlockType;
  size?: number;
}

const BLOCK_ICON_COLORS: Record<number, { top: string; left: string; right: string; ore?: string }> = {
  [BlockType.GRASS]: { top: '#55aa22', left: '#886644', right: '#775533' },
  [BlockType.DIRT]: { top: '#886644', left: '#775533', right: '#664422' },
  [BlockType.STONE]: { top: '#999999', left: '#888888', right: '#777777' },
  [BlockType.SAND]: { top: '#ddcc88', left: '#ccbb77', right: '#bbaa66' },
  [BlockType.LOG]: { top: '#8a6040', left: '#664422', right: '#553311' },
  [BlockType.LEAVES]: { top: '#44aa33', left: '#338822', right: '#226611' },
  [BlockType.SNOW]: { top: '#eeeeff', left: '#ddddee', right: '#ccccdd' },
  [BlockType.GRAVEL]: { top: '#aaaaaa', left: '#999999', right: '#888888' },
  [BlockType.CACTUS]: { top: '#447744', left: '#336633', right: '#225522' },
  [BlockType.BEDROCK]: { top: '#333333', left: '#222222', right: '#111111' },
  [BlockType.COBBLESTONE]: { top: '#888888', left: '#777777', right: '#666666' },
  [BlockType.MOSSY_STONE]: { top: '#778866', left: '#667755', right: '#556644' },
  [BlockType.SANDSTONE]: { top: '#ddcc99', left: '#ccbb88', right: '#bbaa77' },
  [BlockType.CLAY]: { top: '#bbccdd', left: '#aabbcc', right: '#99aabb' },
  [BlockType.OBSIDIAN]: { top: '#222233', left: '#111122', right: '#000011' },
  [BlockType.GLOWSTONE]: { top: '#ffee99', left: '#ffdd88', right: '#eecc77' },
  [BlockType.ICE]: { top: '#bbddff', left: '#aaccee', right: '#99bbdd' },
  [BlockType.NETHERRACK]: { top: '#993333', left: '#882222', right: '#771111' },
  [BlockType.QUARTZ]: { top: '#ffffee', left: '#eeeedd', right: '#ddddcc' },
  [BlockType.SLATE]: { top: '#667788', left: '#556677', right: '#445566' },
  [BlockType.MYCELIUM]: { top: '#998877', left: '#887766', right: '#776655' },
  [BlockType.TERRACOTTA]: { top: '#bb7755', left: '#aa6644', right: '#995533' },
  [BlockType.COAL_ORE]: { top: '#999999', left: '#888888', right: '#777777', ore: '#333344' },
  [BlockType.IRON_ORE]: { top: '#999999', left: '#888888', right: '#777777', ore: '#ccaa88' },
  [BlockType.GOLD_ORE]: { top: '#999999', left: '#888888', right: '#777777', ore: '#ddbb22' },
  [BlockType.DIAMOND_ORE]: { top: '#999999', left: '#888888', right: '#777777', ore: '#44ddee' },
  [BlockType.EMERALD_ORE]: { top: '#999999', left: '#888888', right: '#777777', ore: '#22cc44' },
  [BlockType.RUBY_ORE]: { top: '#999999', left: '#888888', right: '#777777', ore: '#dd2244' },
  [BlockType.TITANIUM_ORE]: { top: '#999999', left: '#888888', right: '#777777', ore: '#bbccdd' },
  [BlockType.CRYSTAL_ORE]: { top: '#999999', left: '#888888', right: '#777777', ore: '#cc88ff' },
  [BlockType.PLANKS]: { top: '#c8a46f', left: '#b8945f', right: '#a8844f' },
  [BlockType.BRICKS]: { top: '#ab5a4a', left: '#9b4a3a', right: '#8b3a2a' },
  [BlockType.WOOL]: { top: '#ffffff', left: '#eeeeee', right: '#dddddd' },
  [BlockType.BOOKSHELF]: { top: '#c8a46f', left: '#8b6914', right: '#7a5804' },
  [BlockType.CRAFTING_TABLE]: { top: '#9b7b4a', left: '#8b6b3a', right: '#7a5a2a' },
  [BlockType.FURNACE]: { top: '#888888', left: '#777777', right: '#666666' },
  [BlockType.TNT]: { top: '#cc9966', left: '#cc2222', right: '#bb1111' },
  [BlockType.PUMPKIN]: { top: '#cc7722', left: '#dd8822', right: '#cc7711' },
  [BlockType.GLASS]: { top: '#ddeeff', left: '#ccddeebb', right: '#bbccdd99' },
  [BlockType.MOSSY_BRICKS]: { top: '#8a7a5a', left: '#7a6a4a', right: '#6a5a3a' },
};

const ORE_VEIN_SPOTS: Record<number, [number, number][]> = {
  [BlockType.COAL_ORE]: [[3,4],[8,3],[12,8],[5,11]],
  [BlockType.IRON_ORE]: [[4,3],[9,2],[13,7],[6,10]],
  [BlockType.GOLD_ORE]: [[3,5],[10,3],[13,9],[5,12]],
  [BlockType.DIAMOND_ORE]: [[4,4],[9,2],[12,7],[5,11]],
  [BlockType.EMERALD_ORE]: [[3,3],[8,5],[12,9],[6,12]],
  [BlockType.RUBY_ORE]: [[4,4],[9,3],[13,8],[5,11]],
  [BlockType.TITANIUM_ORE]: [[3,5],[10,2],[13,8],[5,12]],
  [BlockType.CRYSTAL_ORE]: [[4,3],[9,4],[12,8],[6,11]],
};

export default function BlockIcon({ block, size = 32 }: BlockIconProps) {
  const colors = BLOCK_ICON_COLORS[block as number];
  if (!colors) {
    const c = BLOCK_COLOR[block as number] ?? '#888';
    return (
      <div style={{ width: size, height: size, background: c, imageRendering: 'pixelated', border: '1px solid rgba(0,0,0,0.2)' }} />
    );
  }

  const s = size;
  const topH = Math.floor(s * 0.32);
  const leftW = Math.floor(s * 0.42);
  const rightW = s - leftW;
  const bodyH = s - topH;
  const isOre = (block as number) >= 10 && (block as number) <= 19;
  const oreColor = colors.ore;
  const oreSpots = ORE_VEIN_SPOTS[block as number];

  return (
    <div style={{ width: s, height: s, position: 'relative', imageRendering: 'pixelated' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, width: s, height: topH, background: colors.top, clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }} />
      <div style={{ position: 'absolute', top: topH - Math.floor(topH * 0.5), left: 0, width: leftW, height: bodyH, background: colors.left }} />
      <div style={{ position: 'absolute', top: topH - Math.floor(topH * 0.5), left: leftW, width: rightW, height: bodyH, background: colors.right }} />
      {isOre && oreColor && oreSpots && oreSpots.slice(0, 4).map(([ox, oy], i) => {
        const relX = (ox / 16) * leftW;
        const relY = Math.floor(topH * 0.5) + (oy / 16) * bodyH * 0.7;
        const dotSize = Math.max(2, Math.floor(size / 12));
        return (
          <div key={i} style={{ position: 'absolute', left: relX, top: relY, width: dotSize, height: dotSize, background: oreColor, borderRadius: 0 }} />
        );
      })}
      {(block as number) === (BlockType.GLOWSTONE as number) && (
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle, rgba(255,220,100,0.4) 0%, transparent 70%)', pointerEvents: 'none' }} />
      )}
      {(block as number) === (BlockType.DIAMOND_ORE as number) && (
        <div style={{ position: 'absolute', top: '20%', left: '30%', width: 3, height: 3, background: '#fff', borderRadius: '50%', opacity: 0.8 }} />
      )}
    </div>
  );
}
