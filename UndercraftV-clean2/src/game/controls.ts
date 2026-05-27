// ─── Key binding definitions ──────────────────────────────────────────────────

export interface KeyBindings {
  forward:   string;
  backward:  string;
  left:      string;
  right:     string;
  jump:      string;
  sprint:    string;
  sneak:     string;
  inventory: string;
  drop:      string;
  pause:     string;
  slot1: string; slot2: string; slot3: string;
  slot4: string; slot5: string; slot6: string;
  slot7: string; slot8: string; slot9: string;
}

export const DEFAULT_BINDINGS: KeyBindings = {
  forward: 'KeyW', backward: 'KeyS', left: 'KeyA', right: 'KeyD',
  jump: 'Space', sprint: 'ShiftLeft', sneak: 'ControlLeft',
  inventory: 'KeyE', drop: 'KeyQ', pause: 'Escape',
  slot1: 'Digit1', slot2: 'Digit2', slot3: 'Digit3',
  slot4: 'Digit4', slot5: 'Digit5', slot6: 'Digit6',
  slot7: 'Digit7', slot8: 'Digit8', slot9: 'Digit9',
};

// ─── Persistence ──────────────────────────────────────────────────────────────
const STORAGE_KEY = 'undercraft_keybindings';

export function loadBindings(): KeyBindings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_BINDINGS, ...JSON.parse(raw) } : { ...DEFAULT_BINDINGS };
  } catch { return { ...DEFAULT_BINDINGS }; }
}

export function saveBindings(b: KeyBindings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(b));
}

export function resetBindings(): KeyBindings {
  localStorage.removeItem(STORAGE_KEY);
  return { ...DEFAULT_BINDINGS };
}

// ─── Display helpers ──────────────────────────────────────────────────────────
export const KEY_DISPLAY: Record<string, string> = {
  KeyW:'W', KeyA:'A', KeyS:'S', KeyD:'D', KeyE:'E', KeyQ:'Q', KeyR:'R', KeyF:'F',
  KeyZ:'Z', KeyX:'X', KeyC:'C', KeyV:'V', KeyB:'B', KeyT:'T', KeyG:'G', KeyH:'H',
  KeyI:'I', KeyJ:'J', KeyK:'K', KeyL:'L', KeyM:'M', KeyN:'N', KeyO:'O', KeyP:'P',
  Space:'SPACE', ShiftLeft:'L-SHIFT', ShiftRight:'R-SHIFT',
  ControlLeft:'L-CTRL', ControlRight:'R-CTRL', AltLeft:'L-ALT',
  Escape:'ESC', Tab:'TAB', Enter:'ENTER', Backspace:'BACK',
  Digit1:'1', Digit2:'2', Digit3:'3', Digit4:'4', Digit5:'5',
  Digit6:'6', Digit7:'7', Digit8:'8', Digit9:'9', Digit0:'0',
};

export const BINDING_DISPLAY: Record<keyof KeyBindings, string> = {
  forward:'Move Forward', backward:'Move Backward', left:'Strafe Left', right:'Strafe Right',
  jump:'Jump', sprint:'Sprint', sneak:'Sneak / Crouch',
  inventory:'Open Inventory', drop:'Drop Item', pause:'Pause',
  slot1:'Hotbar Slot 1', slot2:'Hotbar Slot 2', slot3:'Hotbar Slot 3',
  slot4:'Hotbar Slot 4', slot5:'Hotbar Slot 5', slot6:'Hotbar Slot 6',
  slot7:'Hotbar Slot 7', slot8:'Hotbar Slot 8', slot9:'Hotbar Slot 9',
};

/** Return the slot index (0-8) for a pressed key given current bindings, or -1. */
export function slotForKey(code: string, b: KeyBindings): number {
  const slots = [b.slot1,b.slot2,b.slot3,b.slot4,b.slot5,b.slot6,b.slot7,b.slot8,b.slot9];
  return slots.indexOf(code);
}
