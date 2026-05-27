interface PauseMenuProps { onResume: () => void; onQuit: () => void; }

export default function PauseMenu({ onResume, onQuit }: PauseMenuProps) {
  const btnStyle = (color: string): React.CSSProperties => ({
    fontFamily: 'monospace', fontSize: 16, fontWeight: 'bold',
    color: '#fff', background: color, border: '3px solid rgba(255,255,255,0.2)',
    padding: '12px 48px', cursor: 'pointer', letterSpacing: 2,
    textShadow: '1px 1px 0 #000', boxShadow: '0 4px 0 rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
    width: 280, textAlign: 'center' as const,
  });
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <div style={{ fontFamily: 'monospace', fontSize: 32, fontWeight: 'bold', color: '#fff', textShadow: '3px 3px 0 #000', marginBottom: 24, letterSpacing: 4 }}>GAME PAUSED</div>
      <button onClick={onResume} style={btnStyle('#3a6e3a')}>▶ RESUME</button>
      <button onClick={onQuit} style={btnStyle('#6e3a3a')}>✕ QUIT TO MENU</button>
    </div>
  );
}
