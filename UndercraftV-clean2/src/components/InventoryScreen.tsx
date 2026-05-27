import React from 'react';
import { Inventory, InventorySlot } from '../game/inventory';
import { BLOCK_DISPLAY_NAME, BlockType } from '../game/blocks';
import BlockIcon from './BlockIcon';

interface SlotProps {
  slot: InventorySlot; idx: number; isHotbar?: boolean; isSelected?: boolean;
  onDragStart: (idx: number) => void; onDrop: (from: number, to: number) => void;
  dragFrom: number | null; onHover: (idx: number) => void; onLeave: () => void;
}

function SlotCell({ slot, idx, isSelected, onDragStart, onDrop, dragFrom, onHover, onLeave }: SlotProps) {
  return (
    <div
      draggable={slot.block !== null}
      onDragStart={() => onDragStart(idx)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={() => { if (dragFrom !== null) onDrop(dragFrom, idx); }}
      onMouseEnter={() => onHover(idx)}
      onMouseLeave={onLeave}
      style={{
        width: 40, height: 40,
        background: isSelected ? 'rgba(255,220,100,0.15)' : 'rgba(0,0,0,0.5)',
        border: `2px solid ${isSelected ? '#ffcc00' : '#5a4a33'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', cursor: slot.block ? 'grab' : 'default',
        imageRendering: 'pixelated',
        boxShadow: isSelected ? '0 0 6px rgba(255,200,0,0.5)' : 'inset 0 -2px 3px rgba(0,0,0,0.3)',
      }}
    >
      {slot.block !== null && slot.count > 0 && (
        <>
          <BlockIcon block={slot.block as BlockType} size={28} />
          {slot.count > 1 && (
            <span style={{ position: 'absolute', bottom: 0, right: 2, fontSize: 8, fontFamily: 'monospace', color: '#fff', textShadow: '1px 1px 0 #000', fontWeight: 'bold' }}>{slot.count}</span>
          )}
        </>
      )}
    </div>
  );
}

interface Props { inventory: Inventory; selectedHotbar: number; onClose: () => void; onCraft: () => void; }

export default function InventoryScreen({ inventory, selectedHotbar, onClose, onCraft }: Props) {
  const [dragSlot, setDragSlot] = React.useState<number | null>(null);
  const [hoveredSlot, setHoveredSlot] = React.useState<number | null>(null);

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.75)', zIndex: 100 }}>
      <div style={{ background: 'linear-gradient(180deg, #3a3024 0%, #2a2018 100%)', border: '3px solid #6a5a44', padding: 20, display: 'flex', flexDirection: 'column', gap: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)' }}>
        <div style={{ fontFamily: 'monospace', fontSize: 14, color: '#ddd', textShadow: '1px 1px 0 #000', textAlign: 'center', borderBottom: '1px solid #5a4a33', paddingBottom: 6, letterSpacing: 2 }}>📦 INVENTORY</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ fontFamily: 'monospace', fontSize: 9, color: '#888', letterSpacing: 1 }}>MAIN INVENTORY</div>
          {Array(3).fill(0).map((_, row) => (
            <div key={row} style={{ display: 'flex', gap: 3 }}>
              {Array(9).fill(0).map((_, col) => {
                const idx = row * 9 + col;
                return (
                  <SlotCell key={idx} slot={inventory.slots[idx]} idx={idx}
                    onDragStart={setDragSlot}
                    onDrop={(from, to) => { inventory.swapSlots(from, to); setDragSlot(null); }}
                    dragFrom={dragSlot} onHover={setHoveredSlot} onLeave={() => setHoveredSlot(null)} />
                );
              })}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ fontFamily: 'monospace', fontSize: 9, color: '#888', letterSpacing: 1 }}>HOTBAR</div>
          <div style={{ display: 'flex', gap: 3 }}>
            {Array(9).fill(0).map((_, col) => {
              const idx = 27 + col;
              return (
                <SlotCell key={idx} slot={inventory.slots[idx]} idx={idx} isSelected={col === selectedHotbar}
                  onDragStart={setDragSlot}
                  onDrop={(from, to) => { inventory.swapSlots(from, to); setDragSlot(null); }}
                  dragFrom={dragSlot} onHover={setHoveredSlot} onLeave={() => setHoveredSlot(null)} />
              );
            })}
          </div>
        </div>

        {hoveredSlot !== null && inventory.slots[hoveredSlot]?.block !== null && (
          <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#ddd', textShadow: '1px 1px 0 #000', textAlign: 'center', background: 'rgba(0,0,0,0.4)', padding: '3px 8px', border: '1px solid #5a4a33' }}>
            {BLOCK_DISPLAY_NAME[inventory.slots[hoveredSlot].block!]} × {inventory.slots[hoveredSlot].count}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          <button onClick={onCraft} style={{ fontFamily: 'monospace', fontSize: 12, color: '#fff', background: '#4a6a3a', border: '2px solid #6a8a5a', padding: '6px 20px', cursor: 'pointer', letterSpacing: 1 }}>🔨 CRAFTING</button>
          <button onClick={onClose} style={{ fontFamily: 'monospace', fontSize: 12, color: '#fff', background: '#6a3a3a', border: '2px solid #8a5a5a', padding: '6px 20px', cursor: 'pointer', letterSpacing: 1 }}>✕ CLOSE</button>
        </div>

        <div style={{ fontFamily: 'monospace', fontSize: 9, color: '#666', textAlign: 'center' }}>Drag to move items · E or Esc to close</div>
      </div>
    </div>
  );
}
