import React from 'react';
import { GameState } from '../game/engine';
import { BLOCK_DISPLAY_NAME } from '../game/blocks';
import Hotbar from './Hotbar';
import HealthBar from './HealthBar';
import InventoryScreen from './InventoryScreen';
import CraftingScreen from './CraftingScreen';
import PauseMenu from './PauseMenu';
import Crosshair from './Crosshair';

interface HUDProps {
  gameState: GameState; onResume: () => void; onQuit: () => void; showFps?: boolean;
}

export default function HUD({ gameState, onResume, onQuit, showFps = true }: HUDProps) {
  if (!gameState) return null;
  const [showCrafting, setShowCrafting] = React.useState(false);
  const selectedBlock = gameState.inventory.getSelectedBlock(gameState.selectedHotbar);
  const blockName = selectedBlock !== null ? BLOCK_DISPLAY_NAME[selectedBlock as number] : '';
  const isCreative = gameState.gameMode === 'creative';
  const playerY = Math.floor(gameState.player.position.y);
  const isDeep = playerY < 45;
  const isVeryDeep = playerY < 20;

  return (
    <>
      {!gameState.inInventory && !gameState.paused && <Crosshair />}

      {showFps && (
        <div style={{ position: 'fixed', top: 8, left: 8, fontFamily: 'monospace', fontSize: 11, color: '#fff', textShadow: '1px 1px 0 #000', pointerEvents: 'none', lineHeight: 1.7, background: 'rgba(0,0,0,0.3)', padding: '4px 10px' }}>
          <div style={{ color: gameState.fps < 30 ? '#ff6644' : gameState.fps < 50 ? '#ffcc44' : '#88ff88' }}>FPS: {gameState.fps}</div>
          <div>Biome: {gameState.biome}</div>
          <div>Chunks: {gameState.chunkCount}</div>
          <div>XYZ: {gameState.player.position.x.toFixed(1)} / {gameState.player.position.y.toFixed(1)} / {gameState.player.position.z.toFixed(1)}</div>
          <div>Mobs: {gameState.mobCount}</div>
          {isCreative && <div style={{ color: '#88ffff' }}>✦ CREATIVE MODE</div>}
          {isVeryDeep && <div style={{ color: '#ff6666' }}>🔥 DEEP UNDERGROUND</div>}
          {isDeep && !isVeryDeep && <div style={{ color: '#ffaa44' }}>⛏ UNDERGROUND</div>}
        </div>
      )}

      {gameState.damageFade > 0 && (
        <div style={{ position: 'fixed', inset: 0, background: `rgba(200,0,0,${gameState.damageFade * 0.45})`, pointerEvents: 'none', boxShadow: `inset 0 0 ${80 * gameState.damageFade}px rgba(200,0,0,0.85)` }} />
      )}

      {gameState.player.inWater && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(20,60,180,0.28)', pointerEvents: 'none', boxShadow: 'inset 0 0 80px rgba(20,60,180,0.55)' }} />
      )}

      {isDeep && !gameState.player.inWater && (
        <div style={{ position: 'fixed', inset: 0, background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,${Math.min(0.6, (45 - playerY) / 80)}) 100%)`, pointerEvents: 'none' }} />
      )}

      {!gameState.inInventory && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: 12, gap: 5, pointerEvents: 'none' }}>
          <HealthBar health={gameState.player.health} hunger={gameState.player.hunger} gameMode={gameState.gameMode} />
          {blockName && (
            <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#fff', textShadow: '1px 1px 0 #000', background: 'rgba(0,0,0,0.45)', padding: '2px 10px', border: '1px solid rgba(255,255,255,0.1)' }}>{blockName}</div>
          )}
          <Hotbar slots={gameState.inventory.getHotbarSlots()} selected={gameState.selectedHotbar} />
        </div>
      )}

      {gameState.breakProgress > 0 && gameState.currentBreakBlock && (
        <div style={{ position: 'fixed', bottom: 118, left: '50%', transform: 'translateX(-50%)', width: 150, height: 7, background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.3)', pointerEvents: 'none' }}>
          <div style={{ height: '100%', width: `${Math.min(100, gameState.breakProgress * 100)}%`, background: 'linear-gradient(90deg, #ffcc00, #ff8800)', transition: 'width 0.05s', boxShadow: '0 0 6px rgba(255,150,0,0.7)' }} />
        </div>
      )}

      {!gameState.inInventory && !gameState.paused && (
        <div style={{ position: 'fixed', bottom: 8, right: 8, fontFamily: 'monospace', fontSize: 10, color: 'rgba(255,255,255,0.5)', textAlign: 'right', lineHeight: 1.8, textShadow: '1px 1px 0 #000', pointerEvents: 'none' }}>
          <div>WASD – Move · Space – Jump</div>
          <div>Shift – Sprint · Ctrl – Sneak</div>
          <div>LClick – Break/Attack · RClick – Place</div>
          <div>E – Inventory · Q – Drop · 1-9 – Hotbar</div>
          <div>Esc – Pause</div>
        </div>
      )}

      {gameState.inInventory && !showCrafting && (
        <InventoryScreen inventory={gameState.inventory} selectedHotbar={gameState.selectedHotbar} onClose={() => {}} onCraft={() => setShowCrafting(true)} />
      )}

      {gameState.inInventory && showCrafting && (
        <CraftingScreen inventory={gameState.inventory} onClose={() => setShowCrafting(false)} />
      )}

      {gameState.paused && !gameState.inInventory && (
        <PauseMenu onResume={onResume} onQuit={onQuit} />
      )}

      {gameState.player.dead && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
          <div style={{ fontFamily: 'monospace', fontSize: 52, fontWeight: 'bold', color: '#ff4444', textShadow: '4px 4px 0 #660000, 0 0 40px #ff000088', letterSpacing: 4 }}>YOU DIED!</div>
          <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#aaa', textShadow: '1px 1px 0 #000' }}>Your items were dropped at the place of death.</div>
          <button onClick={onQuit} style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 'bold', color: '#fff', background: '#c04040', border: '3px solid #ff6666', padding: '12px 36px', cursor: 'pointer', letterSpacing: 2, textShadow: '1px 1px 0 #000', boxShadow: '0 4px 0 rgba(0,0,0,0.5)' }}>🏠 BACK TO MENU</button>
        </div>
      )}
    </>
  );
}
