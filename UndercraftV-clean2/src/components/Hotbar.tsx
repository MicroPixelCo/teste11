import { InventorySlot } from '../game/inventory';
import BlockIcon from './BlockIcon';
import { BlockType } from '../game/blocks';

interface HotbarProps { slots: InventorySlot[]; selected: number; }

export default function Hotbar({ slots, selected }: HotbarProps) {
  return (
    <div style={{ display: 'flex', gap: 2, background: 'rgba(0,0,0,0.55)', padding: '3px', border: '2px solid rgba(255,255,255,0.25)', borderBottom: '2px solid rgba(0,0,0,0.8)', backdropFilter: 'blur(2px)' }}>
      {slots.map((slot, i) => (
        <div key={i} style={{
          width: 46, height: 46,
          background: i === selected ? 'rgba(255,220,100,0.2)' : 'rgba(60,48,36,0.75)',
          border: `2px solid ${i === selected ? '#ffcc00' : '#4a3f2f'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative', boxSizing: 'border-box',
          boxShadow: i === selected ? '0 0 10px rgba(255,200,0,0.7), inset 0 0 5px rgba(255,200,0,0.15)' : 'inset 0 -2px 4px rgba(0,0,0,0.4)',
          transition: 'all 0.06s ease', imageRendering: 'pixelated',
        }}>
          {slot.block !== null && slot.count > 0 && (
            <>
              <BlockIcon block={slot.block as BlockType} size={32} />
              {slot.count > 1 && (
                <span style={{ position: 'absolute', bottom: 1, right: 2, fontSize: 9, fontFamily: 'monospace', color: '#fff', textShadow: '1px 1px 0 #000, -1px -1px 0 #000', fontWeight: 'bold', lineHeight: 1 }}>{slot.count}</span>
              )}
            </>
          )}
          <span style={{ position: 'absolute', top: 1, left: 3, fontSize: 8, fontFamily: 'monospace', color: i === selected ? 'rgba(255,220,100,0.8)' : 'rgba(255,255,255,0.35)', lineHeight: 1 }}>{i + 1}</span>
        </div>
      ))}
    </div>
  );
}
