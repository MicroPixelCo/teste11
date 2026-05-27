export default function Crosshair() {
  return (
    <div style={{
      position: 'fixed', top: '50%', left: '50%',
      transform: 'translate(-50%, -50%)', pointerEvents: 'none',
    }}>
      <div style={{ position: 'absolute', width: 2, height: 20, background: 'rgba(255,255,255,0.8)', left: -1, top: -10, mixBlendMode: 'difference' }} />
      <div style={{ position: 'absolute', width: 20, height: 2, background: 'rgba(255,255,255,0.8)', left: -10, top: -1, mixBlendMode: 'difference' }} />
    </div>
  );
}
