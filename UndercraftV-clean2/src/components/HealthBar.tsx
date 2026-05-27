interface HealthBarProps { health: number; hunger: number; gameMode?: 'survival' | 'creative'; }

export default function HealthBar({ health, hunger, gameMode = 'survival' }: HealthBarProps) {
  if (gameMode === 'creative') {
    return (
      <div style={{ fontFamily: 'monospace', fontSize: 11, color: 'rgba(100,220,255,0.9)', textShadow: '1px 1px 0 #000', padding: '2px 10px', background: 'rgba(0,0,0,0.35)', letterSpacing: 2, border: '1px solid rgba(100,220,255,0.3)' }}>
        ✦ CREATIVE MODE ✦
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: 2 }}>
        {Array(10).fill(0).map((_, i) => {
          const full = health >= (i + 1) * 2;
          const half = !full && health >= i * 2 + 1;
          return (
            <div key={i} style={{ width: 16, height: 16, position: 'relative', imageRendering: 'pixelated' }}>
              <div style={{ position: 'absolute', inset: 0, fontSize: 14, lineHeight: '16px', textAlign: 'center', filter: 'grayscale(1) brightness(0.35)' }}>❤️</div>
              {(full || half) && (<div style={{ position: 'absolute', left: 0, top: 0, width: half ? '50%' : '100%', overflow: 'hidden', fontSize: 14, lineHeight: '16px' }}>❤️</div>)}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 2 }}>
        {Array(10).fill(0).map((_, i) => {
          const ri = 9 - i;
          const full = hunger >= (ri + 1) * 2;
          const half = !full && hunger >= ri * 2 + 1;
          return (
            <div key={i} style={{ width: 16, height: 16, position: 'relative', imageRendering: 'pixelated' }}>
              <div style={{ position: 'absolute', inset: 0, fontSize: 14, lineHeight: '16px', textAlign: 'center', filter: 'grayscale(1) brightness(0.35)' }}>🍗</div>
              {(full || half) && (<div style={{ position: 'absolute', left: 0, top: 0, width: half ? '50%' : '100%', overflow: 'hidden', fontSize: 14, lineHeight: '16px' }}>🍗</div>)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
