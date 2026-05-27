import { useState, useEffect, useRef } from 'react';
import { GameSettings, DEFAULT_SETTINGS } from '../game/engine';
import LobbyWorld from './LobbyWorld';
import { soundEngine } from '../game/sounds';

interface MainMenuProps {
  onPlay: (seed?: number, settings?: GameSettings) => void;
}

// ─── Undercraft-themed splash texts ──────────────────────────────────────────
const SPLASH_TEXTS = [
  'Undercraft!',
  'Not Minecraft!',
  'Now with 14 ores!',
  'Find Platinum at y=1-8!',
  'Mushroom Islands await!',
  'Undercraft > Overcraft!',
  'By MicroPixelCo!',
  '100% procedural!',
  'Caves go DEEP!',
  'Copper is everywhere!',
  'Sapphires are rare!',
  'Amethyst is medium-rare!',
  'v1.2.0 — More ores added!',
  'Mine. Craft. Survive. Repeat.',
  'Craft copper blocks!',
  'Silver shines bright!',
  'The bedrock won\'t break...',
  'Find all 14 ores!',
  'Build high, dig deep!',
  'TNT not recommended indoors!',
  'Platinum near the void!',
  'Undercraft is FREE!',
  'Giant mushrooms exist!',
  'Try Mushroom Island!',
  'Glowstone in the deep!',
  'Bronze = Copper + Tin!',
  'Dig to y=0... if you dare!',
  'Zombie groan intensifies!',
  'Spider hiss detected!',
  'Craft a Platinum Vault!',
];

// ─── Minecraft-style button ───────────────────────────────────────────────────
interface BtnProps {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'stone' | 'green' | 'red' | 'blue' | 'gold';
  width?: number | string;
  small?: boolean;
  disabled?: boolean;
}

const VARIANT_COLORS: Record<string, { base: string; hover: string; shadow: string; hilight: string }> = {
  stone: { base: '#6a6a6a', hover: '#8a8aaa', shadow: '#2a2a2a', hilight: '#a0a0a0' },
  green: { base: '#3e6e28', hover: '#52903a', shadow: '#1a3010', hilight: '#6aaa48' },
  red:   { base: '#7a2a2a', hover: '#9a3e3e', shadow: '#3a1010', hilight: '#aa5a5a' },
  blue:  { base: '#2a3a6e', hover: '#3e52a0', shadow: '#101828', hilight: '#5a72aa' },
  gold:  { base: '#7a5a10', hover: '#a07820', shadow: '#3a2800', hilight: '#c8a040' },
};

function MCButton({ children, onClick, variant = 'stone', width = 310, small = false, disabled = false }: BtnProps) {
  const [hov, setHov] = useState(false);
  const [pressed, setPressed] = useState(false);
  const c = VARIANT_COLORS[variant];
  const pad = small ? '8px 14px' : '13px 20px';
  const fs  = small ? 13 : 16;

  return (
    <button
      onClick={disabled ? undefined : onClick}
      onMouseEnter={() => !disabled && setHov(true)}
      onMouseLeave={() => { setHov(false); setPressed(false); }}
      onMouseDown={() => !disabled && setPressed(true)}
      onMouseUp={() => setPressed(false)}
      style={{
        width,
        padding: pad,
        fontSize: fs,
        fontWeight: 'bold',
        fontFamily: '"Courier New", Courier, monospace',
        letterSpacing: '1.5px',
        color: disabled ? '#666' : hov ? '#ffff80' : '#fff',
        cursor: disabled ? 'not-allowed' : 'pointer',
        textAlign: 'center',
        textShadow: disabled ? 'none' : '2px 2px 0 rgba(0,0,0,0.7)',
        userSelect: 'none',
        outline: 'none',
        border: 'none',
        // The core Minecraft button trick: layered inset box-shadows
        // top+left edge = highlight, bottom+right = shadow, outer = drop shadow
        background: disabled
          ? '#444'
          : pressed
          ? c.base
          : hov
          ? c.hover
          : c.base,
        boxShadow: disabled ? 'none' : pressed
          ? `inset 3px 3px 0 rgba(0,0,0,0.5), inset -3px -3px 0 rgba(255,255,255,0.08)`
          : `inset -3px -3px 0 ${c.shadow},
             inset  3px  3px 0 ${c.hilight}44,
             inset  1px  1px 0 rgba(255,255,255,0.12),
             0 4px 0 rgba(0,0,0,0.55),
             0 5px 8px rgba(0,0,0,0.4)`,
        transform: pressed ? 'translateY(3px)' : hov ? 'translateY(-1px)' : 'none',
        transition: 'background 0.06s, transform 0.06s, color 0.06s',
        imageRendering: 'pixelated',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* pixel noise overlay for stone texture feel */}
      <span style={{
        position: 'absolute', inset: 0, opacity: 0.06,
        backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'4\' height=\'4\'%3E%3Crect width=\'2\' height=\'2\' fill=\'%23fff\'/%3E%3Crect x=\'2\' y=\'2\' width=\'2\' height=\'2\' fill=\'%23fff\'/%3E%3C/svg%3E")',
        backgroundSize: '4px 4px',
        pointerEvents: 'none',
      }} />
      {children}
    </button>
  );
}

// ─── Minecraft-style text input ───────────────────────────────────────────────
function MCInput({ value, onChange, placeholder, label }: {
  value: string; onChange: (v: string) => void; placeholder?: string; label?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label style={{ fontFamily: 'monospace', fontSize: 11, color: '#aaa', letterSpacing: 1 }}>{label}</label>}
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          fontFamily: '"Courier New", monospace', fontSize: 14, color: '#fff',
          background: '#000',
          border: `2px solid ${focused ? '#88aaff' : '#555'}`,
          padding: '8px 10px',
          outline: 'none',
          boxShadow: focused ? 'inset 1px 1px 0 #333, 0 0 8px rgba(80,120,255,0.3)' : 'inset 1px 1px 0 #333',
          transition: 'border-color 0.1s, box-shadow 0.1s',
        }}
      />
    </div>
  );
}

// ─── MC toggle button pair ────────────────────────────────────────────────────
function MCToggle({ options, value, onChange }: { options: { id: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {options.map(opt => (
        <button key={opt.id} onClick={() => onChange(opt.id)} style={{
          flex: 1, fontFamily: 'monospace', fontSize: 12, fontWeight: 'bold',
          color: '#fff', cursor: 'pointer', padding: '8px 4px', letterSpacing: 1,
          textShadow: '1px 1px 0 #000',
          background: value === opt.id ? '#3a7a3a' : '#333',
          border: 'none',
          boxShadow: value === opt.id
            ? 'inset -2px -2px 0 #1a3a1a, inset 2px 2px 0 #5aaa5a44, 0 3px 0 rgba(0,0,0,0.4)'
            : 'inset -2px -2px 0 #1a1a1a, inset 2px 2px 0 #55555544, 0 3px 0 rgba(0,0,0,0.4)',
          transition: 'all 0.08s',
        }}>{opt.label}</button>
      ))}
    </div>
  );
}

// ─── Settings slider ──────────────────────────────────────────────────────────
function MCSlider({ label, value, min = 0, max = 1, step = 0.05, onChange }: {
  label: string; value: number; min?: number; max?: number; step?: number; onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#bbb', letterSpacing: 1 }}>{label}</span>
        <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#ffdd44' }}>
          {Number.isInteger(value) ? value : value.toFixed(1)}
        </span>
      </div>
      {/* Custom track */}
      <div style={{ position: 'relative', height: 16, display: 'flex', alignItems: 'center' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, height: 6, background: '#222', boxShadow: 'inset 1px 1px 0 #111, inset -1px -1px 0 #444' }} />
        <div style={{ position: 'absolute', left: 0, width: `${pct}%`, height: 6, background: '#3a7a3a', boxShadow: 'inset -1px -1px 0 #1a3a1a' }} />
        <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))}
          style={{ position: 'absolute', left: 0, right: 0, opacity: 0, cursor: 'pointer', margin: 0, height: 16 }} />
        {/* Thumb */}
        <div style={{ position: 'absolute', left: `calc(${pct}% - 5px)`, width: 10, height: 14, background: '#aaa', boxShadow: 'inset -1px -1px 0 #555, inset 1px 1px 0 #ddd', pointerEvents: 'none' }} />
      </div>
    </div>
  );
}

// ─── Panel wrapper ────────────────────────────────────────────────────────────
function MCPanel({ children, title, width = 480 }: { children: React.ReactNode; title: string; width?: number }) {
  return (
    <div style={{
      background: 'linear-gradient(180deg, #292929 0%, #1a1a1a 100%)',
      border: '3px solid #555',
      boxShadow: 'inset 1px 1px 0 #666, inset -1px -1px 0 #111, 0 8px 32px rgba(0,0,0,0.8)',
      width, maxHeight: '80vh', display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {/* Title bar */}
      <div style={{
        background: 'linear-gradient(180deg, #3e3e3e 0%, #2e2e2e 100%)',
        padding: '10px 16px', borderBottom: '2px solid #555',
        boxShadow: 'inset 0 -1px 0 #222',
        fontFamily: '"Courier New", monospace', fontSize: 15, fontWeight: 'bold',
        color: '#fff', textShadow: '2px 2px 0 #000', letterSpacing: 2, textAlign: 'center',
      }}>{title}</div>
      <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 14, overflowY: 'auto', flex: 1 }}>
        {children}
      </div>
    </div>
  );
}

// ─── Screen: Singleplayer / Create World ─────────────────────────────────────
function SingleplayerScreen({ onPlay, onBack, settings, setSettings }: {
  onPlay: (seed?: number) => void;
  onBack: () => void;
  settings: GameSettings;
  setSettings: React.Dispatch<React.SetStateAction<GameSettings>>;
}) {
  const [worldSeed, setWorldSeed] = useState('');
  const [worldName, setWorldName] = useState('New World');

  const handleStart = () => {
    const seed = worldSeed
      ? parseInt(worldSeed) || Math.abs(hashString(worldSeed))
      : undefined;
    onPlay(seed);
  };

  return (
    <Overlay>
      <MCPanel title="✦ CREATE NEW WORLD" width={480}>
        <MCInput label="World Name" value={worldName} onChange={setWorldName} />
        <MCInput label="Seed (optional — leave blank for random)" value={worldSeed} onChange={setWorldSeed} placeholder="e.g. 12345 or &quot;mushroom&quot;" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#aaa', letterSpacing: 1 }}>Game Mode</span>
          <MCToggle
            options={[{ id: 'survival', label: '⚔  Survival' }, { id: 'creative', label: '✦  Creative' }]}
            value={settings.gameMode}
            onChange={v => setSettings(s => ({ ...s, gameMode: v as 'survival' | 'creative' }))}
          />
          <div style={{ fontFamily: 'monospace', fontSize: 10, color: '#666', marginTop: 2, letterSpacing: 0.5 }}>
            {settings.gameMode === 'survival'
              ? 'Gather resources · Fight mobs · Hunger · Fall damage · Craft to survive'
              : 'Unlimited blocks · No hunger · Instant break · Fly (coming soon)'}
          </div>
        </div>

        <MCSlider label="Render Distance" value={settings.renderDistance} min={2} max={8} step={1}
          onChange={v => setSettings(s => ({ ...s, renderDistance: v }))} />

        <div style={{ display: 'flex', gap: 20 }}>
          {[
            { key: 'viewBobbing', label: '👁 View Bobbing' },
            { key: 'showFps',     label: '📊 Show FPS'     },
          ].map(({ key, label }) => (
            <label key={key} style={{ fontFamily: 'monospace', fontSize: 11, color: '#bbb', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', userSelect: 'none' }}>
              <input type="checkbox"
                checked={(settings as Record<string, boolean>)[key]}
                onChange={e => setSettings(s => ({ ...s, [key]: e.target.checked }))}
                style={{ accentColor: '#4a8a4a', width: 13, height: 13 }}
              />
              {label}
            </label>
          ))}
        </div>

        {/* Bottom buttons */}
        <div style={{ display: 'flex', gap: 8, paddingTop: 4, borderTop: '1px solid #333' }}>
          <MCButton onClick={handleStart} variant="green" width="100%">▶  Create World</MCButton>
          <MCButton onClick={onBack}      variant="red"   width="100%">✕  Cancel</MCButton>
        </div>
      </MCPanel>
    </Overlay>
  );
}

// ─── Screen: Settings ─────────────────────────────────────────────────────────
function SettingsScreen({ settings, setSettings, onBack }: {
  settings: GameSettings;
  setSettings: React.Dispatch<React.SetStateAction<GameSettings>>;
  onBack: () => void;
}) {
  return (
    <Overlay>
      <MCPanel title="⚙  OPTIONS" width={400}>
        <MCSlider label="SFX Volume"        value={settings.sfxVolume}        min={0} max={1}   step={0.05} onChange={v => setSettings(s => ({ ...s, sfxVolume: v }))} />
        <MCSlider label="Music Volume"      value={settings.musicVolume}      min={0} max={1}   step={0.05} onChange={v => setSettings(s => ({ ...s, musicVolume: v }))} />
        <MCSlider label="FOV"               value={settings.fov}              min={50} max={110} step={5}  onChange={v => setSettings(s => ({ ...s, fov: v }))} />
        <MCSlider label="Mouse Sensitivity" value={settings.mouseSensitivity} min={0.2} max={3} step={0.1} onChange={v => setSettings(s => ({ ...s, mouseSensitivity: v }))} />
        <MCSlider label="Brightness"        value={settings.brightness}       min={0.5} max={1.5} step={0.1} onChange={v => setSettings(s => ({ ...s, brightness: v }))} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#aaa', letterSpacing: 1 }}>Render Quality</span>
          <MCToggle
            options={[{ id: 'low', label: 'Low' }, { id: 'medium', label: 'Medium' }, { id: 'high', label: 'High' }]}
            value={settings.renderQuality}
            onChange={v => setSettings(s => ({ ...s, renderQuality: v as 'low' | 'medium' | 'high' }))}
          />
        </div>

        <div style={{ display: 'flex', gap: 20 }}>
          {[
            { key: 'viewBobbing',  label: '👁 View Bobbing'   },
            { key: 'showFps',      label: '📊 Show FPS'        },
            { key: 'ambientCave',  label: '🔊 Cave Sounds'     },
          ].map(({ key, label }) => (
            <label key={key} style={{ fontFamily: 'monospace', fontSize: 11, color: '#bbb', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', userSelect: 'none' }}>
              <input type="checkbox"
                checked={(settings as Record<string, boolean>)[key]}
                onChange={e => setSettings(s => ({ ...s, [key]: e.target.checked }))}
                style={{ accentColor: '#4a8a4a', width: 13, height: 13 }}
              />
              {label}
            </label>
          ))}
        </div>

        <MCButton onClick={onBack} variant="stone" width="100%">← Done</MCButton>
      </MCPanel>
    </Overlay>
  );
}

// ─── Overlay helper ───────────────────────────────────────────────────────────
function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(1px)' }}>
      {children}
    </div>
  );
}

// ─── Animated logo letters ────────────────────────────────────────────────────
function Logo() {
  const letters = 'UNDERCRAFT'.split('');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      {/* Main title with per-letter colour cycling */}
      <div style={{ position: 'relative' }}>
        {/* Drop shadow layer */}
        <div style={{
          position: 'absolute', top: 5, left: 5,
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: 60, fontWeight: 900, letterSpacing: 10,
          color: '#000', opacity: 0.55, whiteSpace: 'nowrap',
        }}>UNDERCRAFT</div>
        {/* Main text */}
        <div style={{
          position: 'relative',
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: 60, fontWeight: 900, letterSpacing: 10,
          display: 'flex', gap: 0,
        }}>
          {letters.map((l, i) => (
            <span key={i} style={{
              color: `hsl(${40 + i * 8},90%,${62 + Math.sin(i) * 6}%)`,
              textShadow: `0 0 18px rgba(255,200,60,0.35), 2px 3px 0 rgba(100,50,0,0.8)`,
              display: 'inline-block',
              animation: `bobFloat ${1.6 + i * 0.1}s ease-in-out ${i * 0.08}s infinite`,
            }}>{l}</span>
          ))}
        </div>
      </div>
      <div style={{ fontFamily: 'monospace', fontSize: 10, color: 'rgba(255,255,255,0.5)', letterSpacing: 3 }}>v1.2.0  ·  MicroPixelCo</div>
    </div>
  );
}

// ─── Splash text ──────────────────────────────────────────────────────────────
function Splash({ text }: { text: string }) {
  const angle = -8 + Math.random() * 4;
  return (
    <div style={{
      fontFamily: '"Courier New", monospace',
      fontSize: 14, fontWeight: 'bold',
      color: '#ffdd00',
      textShadow: '1px 1px 0 rgba(0,0,0,0.8), 0 0 12px rgba(255,220,0,0.5)',
      animation: 'splashWobble 2.5s ease-in-out infinite',
      transformOrigin: 'center',
      transform: `rotate(${angle}deg)`,
      letterSpacing: 0.5,
    }}>✦ {text}</div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
type Screen = 'main' | 'singleplayer' | 'settings';

export default function MainMenu({ onPlay }: MainMenuProps) {
  const [screen, setScreen]     = useState<Screen>('main');
  const [settings, setSettings] = useState<GameSettings>({ ...DEFAULT_SETTINGS });
  const splashRef               = useRef(SPLASH_TEXTS[Math.floor(Math.random() * SPLASH_TEXTS.length)]);

  useEffect(() => {
    soundEngine.init();
    soundEngine.startLobbyMusic();
    return () => { soundEngine.stopMusic(); };
  }, []);

  const handlePlay = (seed?: number) => { onPlay(seed, settings); };

  if (screen === 'singleplayer') {
    return (
      <div style={{ position: 'fixed', inset: 0 }}>
        <LobbyWorld />
        <SingleplayerScreen onPlay={handlePlay} onBack={() => setScreen('main')} settings={settings} setSettings={setSettings} />
      </div>
    );
  }

  if (screen === 'settings') {
    return (
      <div style={{ position: 'fixed', inset: 0 }}>
        <LobbyWorld />
        <SettingsScreen settings={settings} setSettings={setSettings} onBack={() => setScreen('main')} />
      </div>
    );
  }

  // ── Main screen ─────────────────────────────────────────────────────────────
  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <LobbyWorld />
      {/* Gradient vignette */}
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse 80% 70% at 50% 45%, transparent 0%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none' }} />

      <div style={{ position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28, pointerEvents: 'none' }}>

        {/* Logo + splash */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, pointerEvents: 'none' }}>
          <Logo />
          <Splash text={splashRef.current} />
        </div>

        {/* Main buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center', pointerEvents: 'auto' }}>
          <MCButton onClick={() => setScreen('singleplayer')} variant="green" width={300}>⛏  Singleplayer</MCButton>
          <MCButton onClick={() => setScreen('settings')}     variant="blue"  width={300}>⚙  Options</MCButton>

          <div style={{ display: 'flex', gap: 8 }}>
            <MCButton
              onClick={() => { if (confirm('Quit? (Reload page to exit)')) window.location.reload(); }}
              variant="red" width={145} small
            >✕ Quit</MCButton>
            <MCButton onClick={() => alert('Multiplayer coming soon!')} variant="stone" width={145} small disabled>
              ⚡ Multiplayer
            </MCButton>
          </div>
        </div>

        {/* Footer */}
        <div style={{ position: 'fixed', bottom: 8, left: '50%', transform: 'translateX(-50%)', pointerEvents: 'none' }}>
          <span style={{ fontFamily: 'monospace', fontSize: 9, color: 'rgba(255,255,255,0.35)', letterSpacing: 1 }}>
            © 2025 MicroPixelCo — Undercraft is an original fan project, not affiliated with Mojang AB
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Utils ────────────────────────────────────────────────────────────────────
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}
