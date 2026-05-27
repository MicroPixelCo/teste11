import React from 'react';
import { Inventory, CRAFTING_RECIPES, matchRecipe } from '../game/inventory';
import { BlockType, BLOCK_DISPLAY_NAME } from '../game/blocks';
import BlockIcon from './BlockIcon';

interface Props { inventory: Inventory; onClose: () => void; }

export default function CraftingScreen({ inventory, onClose }: Props) {
  const [grid, setGrid] = React.useState<(BlockType | null)[][]>([[null, null], [null, null]]);
  const [dragBlock, setDragBlock] = React.useState<BlockType | null>(null);
  const [selectedCat, setSelectedCat] = React.useState('all');

  const matchedRecipe = matchRecipe(grid);
  const categories = ['all', ...Array.from(new Set(CRAFTING_RECIPES.map(r => r.category ?? 'other')))];
  const filteredRecipes = selectedCat === 'all' ? CRAFTING_RECIPES : CRAFTING_RECIPES.filter(r => r.category === selectedCat);

  const handleGridDrop = (r: number, c: number) => {
    if (dragBlock === null) return;
    const newGrid = grid.map(row => [...row]);
    newGrid[r][c] = dragBlock;
    setGrid(newGrid);
    setDragBlock(null);
  };

  const handleGridClick = (r: number, c: number) => {
    const newGrid = grid.map(row => [...row]);
    if (newGrid[r][c] !== null) { newGrid[r][c] = null; }
    setGrid(newGrid);
  };

  const craftItem = () => {
    if (!matchedRecipe) return;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const block = matchedRecipe.pattern[r]?.[c];
        if (block !== null && block !== undefined) {
          if (!inventory.hasBlock(block)) return;
        }
      }
    }
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const block = matchedRecipe.pattern[r]?.[c];
        if (block !== null && block !== undefined) inventory.removeBlockType(block);
      }
    }
    inventory.addBlock(matchedRecipe.result, matchedRecipe.count);
    setGrid([[null, null], [null, null]]);
  };

  const fillRecipe = (idx: number) => {
    const recipe = CRAFTING_RECIPES[idx];
    setGrid(recipe.pattern.map(row => [...row]));
  };

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.8)', zIndex: 100 }}>
      <div style={{ background: 'linear-gradient(180deg, #3a3024 0%, #2a2018 100%)', border: '3px solid #6a5a44', padding: 16, display: 'flex', gap: 16, maxHeight: '85vh', boxShadow: '0 8px 32px rgba(0,0,0,0.8)' }}>
        {/* Left: Crafting */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <div style={{ fontFamily: 'monospace', fontSize: 10, color: '#888', letterSpacing: 1 }}>CRAFTING GRID (2×2)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {grid.map((row, ri) => (
              <div key={ri} style={{ display: 'flex', gap: 2 }}>
                {row.map((cell, ci) => (
                  <div key={ci}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleGridDrop(ri, ci)}
                    onClick={() => handleGridClick(ri, ci)}
                    style={{ width: 48, height: 48, background: 'rgba(0,0,0,0.55)', border: '2px solid #6a5033', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', imageRendering: 'pixelated' }}
                  >
                    {cell !== null && <BlockIcon block={cell} size={32} />}
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div style={{ fontFamily: 'monospace', fontSize: 24, color: '#888' }}>➜</div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <div style={{ fontFamily: 'monospace', fontSize: 10, color: '#888' }}>OUTPUT</div>
            <div style={{ width: 56, height: 56, background: 'rgba(0,0,0,0.55)', border: '2px solid #8a7050', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              {matchedRecipe && (
                <>
                  <BlockIcon block={matchedRecipe.result} size={32} />
                  <span style={{ fontFamily: 'monospace', fontSize: 10, color: '#ddd' }}>×{matchedRecipe.count}</span>
                </>
              )}
            </div>
            {matchedRecipe && (
              <button onClick={craftItem} style={{ fontFamily: 'monospace', fontSize: 11, color: '#fff', background: '#4a6a3a', border: '2px solid #6a8a5a', padding: '4px 16px', cursor: 'pointer' }}>CRAFT</button>
            )}
          </div>
        </div>

        {/* Center: Recipes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 260, maxHeight: '70vh' }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <button key={cat} onClick={() => setSelectedCat(cat)} style={{ fontFamily: 'monospace', fontSize: 9, color: selectedCat === cat ? '#ffcc00' : '#aaa', background: selectedCat === cat ? 'rgba(255,200,0,0.15)' : 'rgba(0,0,0,0.3)', border: `1px solid ${selectedCat === cat ? '#ffcc00' : '#5a4a33'}`, padding: '2px 8px', cursor: 'pointer', textTransform: 'uppercase' }}>{cat}</button>
            ))}
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: 9, color: '#888' }}>RECIPES (click to fill grid):</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, overflowY: 'auto', maxHeight: 400 }}>
            {filteredRecipes.map((recipe, i) => (
              <div key={i} onClick={() => fillRecipe(CRAFTING_RECIPES.indexOf(recipe))} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 8px', background: 'rgba(0,0,0,0.3)', border: '1px solid #5a4a33', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,210,128,0.1)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,0,0,0.3)')}>
                <BlockIcon block={recipe.result} size={20} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'monospace', fontSize: 10, color: '#ddd' }}>{recipe.name}</div>
                  {recipe.description && <div style={{ fontFamily: 'monospace', fontSize: 8, color: '#888' }}>{recipe.description}</div>}
                </div>
                <span style={{ fontFamily: 'monospace', fontSize: 10, color: '#aaa' }}>×{recipe.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 180 }}>
          <div style={{ fontFamily: 'monospace', fontSize: 9, color: '#888' }}>YOUR ITEMS (drag to grid):</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, maxHeight: 300, overflowY: 'auto' }}>
            {inventory.slots.filter(s => s.block !== null && s.count > 0).map((slot, i) => (
              <div key={i} draggable onDragStart={() => setDragBlock(slot.block)} onDragEnd={() => setDragBlock(null)}
                title={`${BLOCK_DISPLAY_NAME[slot.block!]} ×${slot.count}`}
                style={{ width: 36, height: 36, background: '#5a4a33', border: '2px solid #8a7050', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'grab', position: 'relative', imageRendering: 'pixelated' }}>
                <BlockIcon block={slot.block as BlockType} size={24} />
                <span style={{ position: 'absolute', bottom: 0, right: 1, fontSize: 7, fontFamily: 'monospace', color: '#fff', textShadow: '1px 1px 0 #000' }}>{slot.count}</span>
              </div>
            ))}
          </div>
          <button onClick={onClose} style={{ fontFamily: 'monospace', fontSize: 11, color: '#fff', background: '#6a3a3a', border: '2px solid #8a5a5a', padding: '6px 16px', cursor: 'pointer', marginTop: 'auto' }}>✕ CLOSE</button>
        </div>
      </div>
    </div>
  );
}
