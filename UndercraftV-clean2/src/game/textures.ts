import * as THREE from 'three';

const PIXEL = 16;

function createCanvas(w = PIXEL, h = PIXEL) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function vary(val: number, amount: number, rand: () => number) {
  return Math.max(0, Math.min(255, val + (rand() - 0.5) * 2 * amount));
}

function makeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return tex;
}

// ─── ORIGINAL TEXTURES (UNCHANGED) ─────────────────────────────────

export function grassTop(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(42);
  const base = { r: 85, g: 155, b: 40 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const v = 30;
      const isDark = rand() < 0.15;
      ctx.fillStyle = `rgb(${vary(base.r, v, rand)},${vary(base.g + (isDark ? -20 : 0), v, rand)},${vary(base.b, v, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = Math.floor(rand() * PIXEL);
    ctx.fillStyle = '#3a8a15';
    ctx.fillRect(x, 0, 1, 2);
  }
  return makeTexture(canvas);
}

export function grassSide(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(73);
  const dirt = { r: 134, g: 96, b: 67 };
  for (let y = 2; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(dirt.r, 20, rand)},${vary(dirt.g, 15, rand)},${vary(dirt.b, 15, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const grass = { r: 85, g: 155, b: 40 };
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(grass.r, 25, rand)},${vary(grass.g, 25, rand)},${vary(grass.b, 15, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function dirtTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(11);
  const base = { r: 134, g: 96, b: 67 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const speck = rand() < 0.1;
      ctx.fillStyle = `rgb(${vary(base.r + (speck ? -30 : 0), 20, rand)},${vary(base.g, 15, rand)},${vary(base.b, 10, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function stoneTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(55);
  const base = { r: 125, g: 125, b: 125 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const crack = rand() < 0.05;
      const v = 25;
      ctx.fillStyle = `rgb(${vary(base.r + (crack ? -50 : 0), v, rand)},${vary(base.g + (crack ? -50 : 0), v, rand)},${vary(base.b + (crack ? -50 : 0), v, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.strokeStyle = 'rgba(60,60,60,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(3, 5); ctx.lineTo(7, 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(13, 6); ctx.stroke();
  return makeTexture(canvas);
}

export function sandTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(88);
  const base = { r: 220, g: 200, b: 140 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 15, rand)},${vary(base.g, 15, rand)},${vary(base.b, 15, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function snowTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(99);
  const base = { r: 240, g: 245, b: 255 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 10, rand)},${vary(base.g, 8, rand)},${vary(base.b, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function logSide(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(22);
  const base = { r: 102, g: 81, b: 51 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const line = (x + Math.floor(rand() * 2)) % 4 < 1;
      ctx.fillStyle = `rgb(${vary(base.r + (line ? -20 : 0), 15, rand)},${vary(base.g + (line ? -15 : 0), 12, rand)},${vary(base.b, 10, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function logTop(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(33);
  const cx = PIXEL / 2, cy = PIXEL / 2;
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      const ring = Math.floor(dist) % 3 < 1;
      ctx.fillStyle = ring
        ? `rgb(${vary(80, 10, rand)},${vary(60, 8, rand)},${vary(40, 8, rand)})`
        : `rgb(${vary(120, 15, rand)},${vary(90, 12, rand)},${vary(60, 10, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function leavesTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(66);
  const base = { r: 50, g: 120, b: 30 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      if (rand() < 0.15) {
        ctx.fillStyle = 'rgba(0,0,0,0)';
      } else {
        ctx.fillStyle = `rgb(${vary(base.r, 20, rand)},${vary(base.g, 25, rand)},${vary(base.b, 15, rand)})`;
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function waterTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(77);
  const base = { r: 30, g: 80, b: 200 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgba(${vary(base.r, 20, rand)},${vary(base.g, 20, rand)},${vary(base.b, 20, rand)},0.75)`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function gravelTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(44);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const v = Math.floor(rand() * 80) + 100;
      ctx.fillStyle = `rgb(${v},${v - 5},${v - 8})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function coalOreTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(55);
  const base = { r: 120, g: 120, b: 120 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 18, rand)},${vary(base.g, 18, rand)},${vary(base.b, 18, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const coalSpots = [[2,3],[3,4],[6,2],[7,3],[8,4],[10,7],[11,8],[12,7],[4,10],[5,11],[13,12],[14,11],[1,13],[8,13]];
  for (const [px, py] of coalSpots) {
    const sz = 2 + Math.floor(rand() * 2);
    ctx.fillStyle = `rgb(${vary(22, 8, rand)},${vary(20, 8, rand)},${vary(28, 8, rand)})`;
    ctx.fillRect(px, py, sz, sz);
  }
  for (const [px, py] of coalSpots) {
    ctx.fillStyle = 'rgba(80,80,100,0.5)';
    ctx.fillRect(px - 1, py, 1, 2);
    ctx.fillRect(px, py - 1, 2, 1);
  }
  return makeTexture(canvas);
}

export function ironOreTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(101);
  const base = { r: 125, g: 125, b: 125 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 18, rand)},${vary(base.g, 18, rand)},${vary(base.b, 18, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const spots = [[2,2],[3,3],[7,1],[8,2],[11,5],[12,6],[5,8],[6,9],[13,10],[14,11],[2,12],[3,13]];
  for (const [px, py] of spots) {
    ctx.fillStyle = `rgb(${vary(200, 15, rand)},${vary(170, 15, rand)},${vary(140, 15, rand)})`;
    ctx.fillRect(px, py, 2, 2);
    ctx.fillStyle = `rgb(${vary(160, 10, rand)},${vary(130, 10, rand)},${vary(110, 10, rand)})`;
    ctx.fillRect(px + 1, py + 1, 1, 1);
  }
  return makeTexture(canvas);
}

function oreTexHelper(seed: number, oreR: number, oreG: number, oreB: number, sparkle = false): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(seed);
  const base = { r: 125, g: 125, b: 125 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 18, rand)},${vary(base.g, 18, rand)},${vary(base.b, 18, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const spots = [[3,2],[4,3],[8,1],[9,2],[12,5],[13,6],[6,8],[7,9],[14,10],[2,12],[3,13],[10,11]];
  for (const [px, py] of spots) {
    ctx.fillStyle = `rgb(${vary(oreR, 20, rand)},${vary(oreG, 20, rand)},${vary(oreB, 20, rand)})`;
    ctx.fillRect(px, py, 2, 2);
    if (sparkle) {
      ctx.fillStyle = `rgba(255,255,255,${0.3 + rand() * 0.3})`;
      ctx.fillRect(px, py, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function goldOreTex() { return oreTexHelper(201, 220, 180, 20); }
export function diamondOreTex() { return oreTexHelper(301, 80, 220, 240, true); }
export function emeraldOreTex() { return oreTexHelper(401, 30, 200, 60, true); }
export function rubyOreTex() { return oreTexHelper(501, 210, 20, 40, true); }
export function titaniumOreTex() { return oreTexHelper(601, 180, 200, 220, true); }
export function crystalOreTex() { return oreTexHelper(701, 200, 130, 255, true); }

function simpleNoiseTex(seed: number, r: number, g: number, b: number, variation = 20): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(seed);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(r, variation, rand)},${vary(g, variation, rand)},${vary(b, variation, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function cactusSideTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(131);
  const base = { r: 50, g: 110, b: 40 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const stripe = x % 4 < 1;
      ctx.fillStyle = `rgb(${vary(base.r + (stripe ? 15 : 0), 12, rand)},${vary(base.g + (stripe ? 20 : 0), 15, rand)},${vary(base.b, 10, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  for (let i = 0; i < 8; i++) {
    const sx = Math.floor(rand() * PIXEL);
    const sy = Math.floor(rand() * PIXEL);
    ctx.fillStyle = '#2a5a1a';
    ctx.fillRect(sx, sy, 1, 1);
  }
  return makeTexture(canvas);
}

export function bedrockTex() { return simpleNoiseTex(141, 40, 40, 45, 15); }
export function cobblestoneTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(151);
  const base = { r: 110, g: 110, b: 110 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 25, rand)},${vary(base.g, 25, rand)},${vary(base.b, 25, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.strokeStyle = 'rgba(50,50,50,0.5)';
  ctx.lineWidth = 1;
  const lines = [[0,4,8,4],[8,0,8,8],[0,8,16,8],[4,8,4,16],[12,4,12,12]];
  for (const [x1,y1,x2,y2] of lines) {
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  }
  return makeTexture(canvas);
}

export function mossyStoneTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(161);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const v = 100 + Math.floor(rand() * 40);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  for (let i = 0; i < 25; i++) {
    const mx = Math.floor(rand() * PIXEL);
    const my = Math.floor(rand() * PIXEL);
    ctx.fillStyle = `rgb(${vary(60, 15, rand)},${vary(100, 15, rand)},${vary(45, 10, rand)})`;
    ctx.fillRect(mx, my, 1 + Math.floor(rand() * 2), 1);
  }
  return makeTexture(canvas);
}

export function sandstoneTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(171);
  const base = { r: 210, g: 195, b: 140 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const band = y % 6 < 1;
      ctx.fillStyle = `rgb(${vary(base.r + (band ? -15 : 0), 12, rand)},${vary(base.g + (band ? -10 : 0), 10, rand)},${vary(base.b, 10, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function clayTex() { return simpleNoiseTex(181, 160, 170, 190, 12); }
export function obsidianTex() { return simpleNoiseTex(191, 18, 15, 35, 8); }
export function glowstoneTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(201);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const bright = rand() < 0.3;
      ctx.fillStyle = `rgb(${vary(240, 15, rand)},${vary(bright ? 220 : 190, 20, rand)},${vary(bright ? 140 : 100, 20, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function iceTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(211);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgba(${vary(160, 20, rand)},${vary(210, 15, rand)},${vary(250, 10, rand)},0.8)`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.strokeStyle = 'rgba(200,230,255,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(2, 3); ctx.lineTo(8, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, 1); ctx.lineTo(14, 8); ctx.stroke();
  return makeTexture(canvas);
}

export function netherrackTex() { return simpleNoiseTex(221, 130, 30, 30, 20); }
export function quartzTex() { return simpleNoiseTex(231, 235, 230, 220, 8); }
export function slateTex() { return simpleNoiseTex(241, 85, 100, 115, 12); }

export function myceliumTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(251);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const purple = rand() < 0.3;
      ctx.fillStyle = `rgb(${vary(purple ? 130 : 120, 15, rand)},${vary(purple ? 90 : 110, 12, rand)},${vary(purple ? 140 : 100, 12, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function terracottaTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(261);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(175, 15, rand)},${vary(100, 12, rand)},${vary(65, 10, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

// ─── NEW BLOCK TEXTURES ─────────────────────────────────────────────

export function planksTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(300);
  const base = { r: 184, g: 148, b: 95 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const plank = Math.floor(y / 4);
      const line = y % 4 === 0;
      const grain = (x + plank * 3) % 5 < 1;
      const r = base.r + (plank % 2 === 0 ? 0 : -10) + (grain ? -15 : 0) + (line ? -30 : 0);
      const g = base.g + (plank % 2 === 0 ? 0 : -8) + (grain ? -10 : 0) + (line ? -20 : 0);
      const b = base.b + (grain ? -8 : 0) + (line ? -15 : 0);
      ctx.fillStyle = `rgb(${vary(r, 8, rand)},${vary(g, 6, rand)},${vary(b, 5, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function bricksTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(310);
  // Mortar background
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(160, 10, rand)},${vary(150, 8, rand)},${vary(140, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Draw bricks
  for (let row = 0; row < 4; row++) {
    const by = row * 4;
    const offset = row % 2 === 0 ? 0 : 4;
    for (let col = 0; col < 2; col++) {
      const bx = col * 8 + offset;
      for (let dy = 1; dy < 4; dy++) {
        for (let dx = 1; dx < 7; dx++) {
          const px = (bx + dx) % PIXEL;
          const py = (by + dy) % PIXEL;
          ctx.fillStyle = `rgb(${vary(155, 18, rand)},${vary(74, 15, rand)},${vary(58, 12, rand)})`;
          ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  }
  return makeTexture(canvas);
}

export function woolTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(320);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const fluffy = rand() < 0.2;
      const v = 230 + (fluffy ? 15 : 0);
      ctx.fillStyle = `rgb(${vary(v, 8, rand)},${vary(v, 8, rand)},${vary(v, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function bookshelfTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(330);
  // Planks background
  const base = { r: 184, g: 148, b: 95 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 10, rand)},${vary(base.g, 8, rand)},${vary(base.b, 6, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Books rows
  const colors = [[140,20,20],[20,40,140],[40,100,40],[100,80,20],[120,30,80],[30,80,120]];
  for (let row = 0; row < 2; row++) {
    const by = row === 0 ? 2 : 9;
    let bx = 1;
    for (let b = 0; b < 5; b++) {
      const c = colors[(b + row * 3) % colors.length];
      const bw = 2 + Math.floor(rand() * 2);
      for (let dy = 0; dy < 5; dy++) {
        for (let dx = 0; dx < bw; dx++) {
          if (bx + dx < 15) {
            ctx.fillStyle = `rgb(${vary(c[0], 15, rand)},${vary(c[1], 12, rand)},${vary(c[2], 10, rand)})`;
            ctx.fillRect(bx + dx, by + dy, 1, 1);
          }
        }
      }
      bx += bw;
      if (bx >= 15) break;
    }
  }
  return makeTexture(canvas);
}

export function craftingSideTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(340);
  const base = { r: 160, g: 120, b: 70 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 12, rand)},${vary(base.g, 10, rand)},${vary(base.b, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Tool outlines
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(3, 3, 1, 8); ctx.fillRect(4, 3, 3, 1); ctx.fillRect(4, 4, 2, 1);
  ctx.fillRect(9, 2, 1, 6); ctx.fillRect(10, 2, 3, 1); ctx.fillRect(10, 7, 3, 1);
  return makeTexture(canvas);
}

export function craftingTopTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(341);
  // 2x2 grid pattern
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const gridX = x < 8 ? 0 : 1;
      const gridY = y < 8 ? 0 : 1;
      const dark = (gridX + gridY) % 2 === 0;
      const base = dark ? { r: 140, g: 100, b: 60 } : { r: 180, g: 140, b: 80 };
      ctx.fillStyle = `rgb(${vary(base.r, 10, rand)},${vary(base.g, 8, rand)},${vary(base.b, 6, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Grid lines
  ctx.fillStyle = '#3a2510';
  for (let i = 0; i < PIXEL; i++) { ctx.fillRect(i, 0, 1, 1); ctx.fillRect(i, 8, 1, 1); ctx.fillRect(0, i, 1, 1); ctx.fillRect(8, i, 1, 1); }
  return makeTexture(canvas);
}

export function furnaceFrontTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(350);
  const base = { r: 125, g: 125, b: 125 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 15, rand)},${vary(base.g, 15, rand)},${vary(base.b, 15, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Furnace opening
  for (let dy = 5; dy < 13; dy++) {
    for (let dx = 4; dx < 12; dx++) {
      ctx.fillStyle = `rgb(${vary(30, 8, rand)},${vary(25, 8, rand)},${vary(25, 8, rand)})`;
      ctx.fillRect(dx, dy, 1, 1);
    }
  }
  // Fire glow in opening
  for (let dy = 9; dy < 13; dy++) {
    for (let dx = 5; dx < 11; dx++) {
      const intensity = (13 - dy) / 4;
      ctx.fillStyle = `rgb(${vary(200 * intensity, 20, rand)},${vary(100 * intensity, 15, rand)},${vary(20, 10, rand)})`;
      ctx.fillRect(dx, dy, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function furnaceSideTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(351);
  const base = { r: 125, g: 125, b: 125 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 18, rand)},${vary(base.g, 18, rand)},${vary(base.b, 18, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function tntSideTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(360);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const isRed = y >= 3 && y < 13;
      if (isRed) {
        ctx.fillStyle = `rgb(${vary(200, 15, rand)},${vary(40, 10, rand)},${vary(30, 8, rand)})`;
      } else {
        ctx.fillStyle = `rgb(${vary(180, 12, rand)},${vary(160, 10, rand)},${vary(120, 8, rand)})`;
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // TNT text area
  ctx.fillStyle = '#fff';
  ctx.fillRect(4, 6, 8, 4);
  ctx.fillStyle = '#333';
  // T
  ctx.fillRect(5, 7, 3, 1); ctx.fillRect(6, 7, 1, 3);
  // N
  ctx.fillRect(9, 7, 1, 3); ctx.fillRect(10, 8, 1, 1); ctx.fillRect(11, 7, 1, 3);
  return makeTexture(canvas);
}

export function tntTopTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(361);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(180, 12, rand)},${vary(160, 10, rand)},${vary(120, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Fuse circle
  ctx.fillStyle = '#333';
  ctx.fillRect(7, 7, 2, 2);
  ctx.fillRect(7, 5, 1, 2);
  return makeTexture(canvas);
}

export function pumpkinFrontTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(370);
  const base = { r: 210, g: 130, b: 30 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const stripe = x % 5 < 1;
      ctx.fillStyle = `rgb(${vary(base.r + (stripe ? -30 : 0), 12, rand)},${vary(base.g + (stripe ? -20 : 0), 10, rand)},${vary(base.b, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Face
  ctx.fillStyle = '#1a0a00';
  // Eyes
  ctx.fillRect(3, 5, 3, 3); ctx.fillRect(10, 5, 3, 3);
  // Mouth
  ctx.fillRect(4, 10, 8, 1); ctx.fillRect(5, 11, 6, 1);
  ctx.fillRect(4, 9, 1, 1); ctx.fillRect(7, 9, 1, 1); ctx.fillRect(11, 9, 1, 1);
  return makeTexture(canvas);
}

export function pumpkinSideTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(371);
  const base = { r: 210, g: 130, b: 30 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const stripe = x % 5 < 1;
      ctx.fillStyle = `rgb(${vary(base.r + (stripe ? -30 : 0), 12, rand)},${vary(base.g + (stripe ? -20 : 0), 10, rand)},${vary(base.b, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function pumpkinTopTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(372);
  const base = { r: 200, g: 120, b: 25 };
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 15, rand)},${vary(base.g, 12, rand)},${vary(base.b, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = '#3a6a20';
  ctx.fillRect(7, 6, 2, 4);
  return makeTexture(canvas);
}

export function glassTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(380);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const edge = x === 0 || x === 15 || y === 0 || y === 15;
      if (edge) {
        ctx.fillStyle = `rgba(${vary(180, 15, rand)},${vary(200, 12, rand)},${vary(220, 10, rand)},0.7)`;
      } else {
        ctx.fillStyle = `rgba(${vary(200, 10, rand)},${vary(220, 8, rand)},${vary(240, 8, rand)},0.15)`;
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return makeTexture(canvas);
}

export function mossyBricksTex(): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(390);
  // Same as bricks but with moss
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(160, 10, rand)},${vary(150, 8, rand)},${vary(140, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  for (let row = 0; row < 4; row++) {
    const by = row * 4;
    const offset = row % 2 === 0 ? 0 : 4;
    for (let col = 0; col < 2; col++) {
      const bx = col * 8 + offset;
      for (let dy = 1; dy < 4; dy++) {
        for (let dx = 1; dx < 7; dx++) {
          const px = (bx + dx) % PIXEL;
          const py = (by + dy) % PIXEL;
          ctx.fillStyle = `rgb(${vary(140, 18, rand)},${vary(68, 15, rand)},${vary(52, 12, rand)})`;
          ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  }
  // Moss overlay
  for (let i = 0; i < 30; i++) {
    const mx = Math.floor(rand() * PIXEL);
    const my = Math.floor(rand() * PIXEL);
    ctx.fillStyle = `rgb(${vary(50, 15, rand)},${vary(90, 15, rand)},${vary(35, 10, rand)})`;
    ctx.fillRect(mx, my, 1 + Math.floor(rand() * 2), 1);
  }
  return makeTexture(canvas);
}

// ─── NEW ORE TEXTURES ──────────────────────────────────────────────────

export function copperOreTex(): THREE.CanvasTexture {
  // Warm orange veins on stone
  return oreTexHelper(801, 180, 105, 60);
}

export function tinOreTex(): THREE.CanvasTexture {
  // Cool silver-grey with subtle blue tint
  return oreTexHelper(802, 188, 188, 198);
}

export function silverOreTex(): THREE.CanvasTexture {
  // Bright silver with sparkle highlights
  return oreTexHelper(803, 210, 210, 222, true);
}

export function sapphireOreTex(): THREE.CanvasTexture {
  // Deep royal blue gem with sparkle
  return oreTexHelper(804, 22, 52, 218, true);
}

export function amethystOreTex(): THREE.CanvasTexture {
  // Rich purple crystal with sparkle
  return oreTexHelper(805, 155, 52, 218, true);
}

export function platinumOreTex(): THREE.CanvasTexture {
  // Near-white platinum with strong sparkle (rarest)
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(806);
  const base = { r: 125, g: 125, b: 125 };
  // Stone base
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(base.r, 18, rand)},${vary(base.g, 18, rand)},${vary(base.b, 18, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Platinum veins: near-white with blue-silver sheen
  const spots = [[2,2],[3,3],[8,1],[9,2],[12,5],[13,6],[5,8],[6,9],[14,10],[2,12],[10,11],[7,14]];
  for (const [px, py] of spots) {
    // Core vein colour
    ctx.fillStyle = `rgb(${vary(218, 12, rand)},${vary(222, 12, rand)},${vary(232, 10, rand)})`;
    ctx.fillRect(px, py, 2, 2);
    // Strong white sparkle on each vein
    ctx.fillStyle = `rgba(255,255,255,${0.55 + rand() * 0.35})`;
    ctx.fillRect(px, py, 1, 1);
    // Secondary shimmer pixel
    ctx.fillStyle = `rgba(200,215,255,${0.3 + rand() * 0.3})`;
    ctx.fillRect(px + 1, py + 1, 1, 1);
  }
  return makeTexture(canvas);
}

// ─── MUSHROOM CAP TEXTURES ───────────────────────────────────────────────

export function mushroomCapTopTex(): THREE.CanvasTexture {
  // Classic red mushroom cap top with white polka-dot spots
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(810);
  // Deep red base with slight variation
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const edge = x === 0 || x === 15 || y === 0 || y === 15;
      ctx.fillStyle = edge
        ? `rgb(${vary(140, 10, rand)},${vary(18, 8, rand)},${vary(15, 6, rand)})`
        : `rgb(${vary(192, 14, rand)},${vary(28, 10, rand)},${vary(22, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // White polka-dot spots (2×2 pixels each)
  const spotPositions = [[2, 2], [11, 1], [1, 10], [10, 10], [5, 13], [13, 5], [13, 13], [6, 6]];
  for (const [sx, sy] of spotPositions) {
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        if (sx + dx < PIXEL && sy + dy < PIXEL) {
          ctx.fillStyle = `rgb(${vary(245, 6, rand)},${vary(245, 6, rand)},${vary(245, 6, rand)})`;
          ctx.fillRect(sx + dx, sy + dy, 1, 1);
        }
      }
    }
    // Tiny shadow ring around each spot
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(sx - 1, sy,     1, 2);
    ctx.fillRect(sx,     sy - 1, 2, 1);
    ctx.fillRect(sx + 2, sy,     1, 2);
    ctx.fillRect(sx,     sy + 2, 2, 1);
  }
  return makeTexture(canvas);
}

export function mushroomCapSideTex(): THREE.CanvasTexture {
  // Side face: red with white trim at the bottom rim
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d')!;
  const rand = rng(811);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const rim = y >= 13; // bottom 3 rows = white gill rim
      ctx.fillStyle = rim
        ? `rgb(${vary(238, 8, rand)},${vary(232, 8, rand)},${vary(215, 8, rand)})`
        : `rgb(${vary(192, 14, rand)},${vary(28, 10, rand)},${vary(22, 8, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // A couple of partial spots on the side
  const sideSpots = [[3, 3], [11, 5], [6, 9]];
  for (const [sx, sy] of sideSpots) {
    ctx.fillStyle = `rgb(${vary(245, 6, rand)},${vary(245, 6, rand)},${vary(245, 6, rand)})`;
    ctx.fillRect(sx, sy, 1, 1);
  }
  return makeTexture(canvas);
}

// ─── CRAFTED ORE BLOCK TEXTURES ───────────────────────────────────────────
// All follow the same style as dirt/stone: per-pixel vary() noise + grid seams.

function metalBlock(
  seed: number, r: number, g: number, b: number,
  gridColor: [number,number,number] = [0,0,0],
  shineColor: [number,number,number] = [255,255,255],
  shineAlpha = 0.18,
): THREE.CanvasTexture {
  const canvas = createCanvas();
  const ctx    = canvas.getContext('2d')!;
  const rand   = rng(seed);
  // Base: per-pixel noise like dirt/stone
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(r, 14, rand)},${vary(g, 14, rand)},${vary(b, 14, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Grid seam lines every 8px (like Minecraft metal blocks)
  const [gr, gg, gb] = gridColor;
  ctx.fillStyle = `rgba(${gr},${gg},${gb},0.45)`;
  for (let i = 0; i < PIXEL; i++) {
    ctx.fillRect(i, 7, 1, 1);  ctx.fillRect(i, 8, 1, 1);
    ctx.fillRect(7, i, 1, 1);  ctx.fillRect(8, i, 1, 1);
  }
  // Subtle corner highlight per 8x8 quadrant (gives polished look)
  const [sr, sg, sb] = shineColor;
  ctx.fillStyle = `rgba(${sr},${sg},${sb},${shineAlpha})`;
  ctx.fillRect(1, 1, 3, 1); ctx.fillRect(1, 1, 1, 3);
  ctx.fillRect(9, 1, 3, 1); ctx.fillRect(11, 1, 1, 3);
  ctx.fillRect(1, 9, 3, 1); ctx.fillRect(1, 11, 1, 3);
  ctx.fillRect(9, 9, 3, 1); ctx.fillRect(11, 9, 1, 3);
  return makeTexture(canvas);
}

export function copperBlockTex(): THREE.CanvasTexture {
  // Warm orange-brown — oxidised copper grid
  const canvas = createCanvas();
  const ctx    = canvas.getContext('2d')!;
  const rand   = rng(900);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      // Subtle horizontal streaks like real copper
      const streak = y % 5 === 0;
      ctx.fillStyle = `rgb(${vary(185 + (streak ? -15 : 0), 16, rand)},${vary(108, 14, rand)},${vary(55, 12, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = 'rgba(100,50,10,0.4)';
  for (let i = 0; i < PIXEL; i++) {
    ctx.fillRect(i, 7, 1, 1); ctx.fillRect(i, 8, 1, 1);
    ctx.fillRect(7, i, 1, 1); ctx.fillRect(8, i, 1, 1);
  }
  // Green oxidation flecks
  for (let i = 0; i < 6; i++) {
    const rand2 = rng(901 + i);
    const ox = Math.floor(rand2() * 14) + 1;
    const oy = Math.floor(rand2() * 14) + 1;
    ctx.fillStyle = `rgba(60,${vary(120, 20, rand2)},60,0.5)`;
    ctx.fillRect(ox, oy, 1, 1);
  }
  ctx.fillStyle = 'rgba(255,180,100,0.2)';
  ctx.fillRect(1,1,3,1); ctx.fillRect(1,1,1,3);
  ctx.fillRect(9,1,3,1); ctx.fillRect(11,1,1,3);
  return makeTexture(canvas);
}

export function tinBlockTex(): THREE.CanvasTexture {
  // Cool blue-silver with crosshatch grid
  return metalBlock(910, 178, 178, 192, [30,30,50], [220,230,255], 0.20);
}

export function silverBlockTex(): THREE.CanvasTexture {
  // Bright polished silver — more shine pixels
  const canvas = createCanvas();
  const ctx    = canvas.getContext('2d')!;
  const rand   = rng(920);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(210, 12, rand)},${vary(212, 12, rand)},${vary(220, 10, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Grid seams
  ctx.fillStyle = 'rgba(80,80,100,0.35)';
  for (let i = 0; i < PIXEL; i++) {
    ctx.fillRect(i, 7, 1, 1); ctx.fillRect(i, 8, 1, 1);
    ctx.fillRect(7, i, 1, 1); ctx.fillRect(8, i, 1, 1);
  }
  // Scattered sparkle pixels (silver is shiny)
  const sparklePos = [[2,2],[5,1],[1,5],[13,2],[14,5],[2,13],[5,14],[13,13],[7,4],[4,7],[11,4],[4,11],[11,11]];
  for (const [sx, sy] of sparklePos) {
    ctx.fillStyle = `rgba(255,255,255,${0.5 + rand() * 0.4})`;
    ctx.fillRect(sx, sy, 1, 1);
  }
  return makeTexture(canvas);
}

export function amethystBlockTex(): THREE.CanvasTexture {
  // Deep purple crystal faces with brighter facets
  const canvas = createCanvas();
  const ctx    = canvas.getContext('2d')!;
  const rand   = rng(930);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      // Diagonal facet gradient
      const diag = (x + y) % 8 < 4;
      ctx.fillStyle = `rgb(${vary(diag ? 100 : 80, 10, rand)},${vary(diag ? 42 : 32, 8, rand)},${vary(diag ? 185 : 160, 12, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Crystal crack lines
  ctx.fillStyle = 'rgba(200,150,255,0.35)';
  ctx.fillRect(3, 0, 1, 7); ctx.fillRect(11, 8, 1, 8);
  ctx.fillRect(0, 5, 8, 1); ctx.fillRect(8, 11, 8, 1);
  // Bright facet corners
  const facets = [[2,3],[6,1],[12,3],[3,12],[13,10],[7,7]];
  for (const [fx, fy] of facets) {
    ctx.fillStyle = `rgba(220,170,255,${0.4 + rand() * 0.3})`;
    ctx.fillRect(fx, fy, 1, 1);
  }
  return makeTexture(canvas);
}

export function sapphireBlockTex(): THREE.CanvasTexture {
  // Deep royal blue with polished facets
  const canvas = createCanvas();
  const ctx    = canvas.getContext('2d')!;
  const rand   = rng(940);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      const facet = (x + y * 2) % 6 < 3;
      ctx.fillStyle = `rgb(${vary(facet ? 18 : 12, 6, rand)},${vary(facet ? 48 : 35, 8, rand)},${vary(facet ? 210 : 180, 14, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Polished grid lines
  ctx.fillStyle = 'rgba(0,20,80,0.5)';
  for (let i = 0; i < PIXEL; i++) {
    ctx.fillRect(i, 7, 1, 1); ctx.fillRect(i, 8, 1, 1);
    ctx.fillRect(7, i, 1, 1); ctx.fillRect(8, i, 1, 1);
  }
  // Blue-white sparkles
  const sparkles = [[1,1],[14,1],[1,14],[14,14],[7,3],[3,7],[11,7],[7,11],[4,4],[11,11]];
  for (const [sx, sy] of sparkles) {
    ctx.fillStyle = `rgba(150,200,255,${0.45 + rand() * 0.35})`;
    ctx.fillRect(sx, sy, 1, 1);
  }
  return makeTexture(canvas);
}

export function platinumBlockTex(): THREE.CanvasTexture {
  // Near-white ultra-refined — same base style as stone but very bright with strong shine
  const canvas = createCanvas();
  const ctx    = canvas.getContext('2d')!;
  const rand   = rng(950);
  for (let y = 0; y < PIXEL; y++) {
    for (let x = 0; x < PIXEL; x++) {
      ctx.fillStyle = `rgb(${vary(222, 8, rand)},${vary(225, 8, rand)},${vary(235, 7, rand)})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Fine grid (thinner than other metals — premium look)
  ctx.fillStyle = 'rgba(120,130,160,0.3)';
  for (let i = 0; i < PIXEL; i++) {
    ctx.fillRect(i, 7, 1, 1); ctx.fillRect(i, 8, 1, 1);
    ctx.fillRect(7, i, 1, 1); ctx.fillRect(8, i, 1, 1);
  }
  // Dense sparkles — platinum is very reflective
  const shine = [[1,1],[2,1],[1,2],[7,0],[8,0],[14,1],[15,1],[0,7],[0,8],[15,7],[15,8],
                  [1,14],[1,15],[14,14],[15,14],[4,4],[11,4],[4,11],[11,11],[7,7],[8,7],[7,8]];
  for (const [sx, sy] of shine) {
    ctx.fillStyle = `rgba(255,255,255,${0.55 + rand() * 0.35})`;
    ctx.fillRect(sx, sy, 1, 1);
  }
  return makeTexture(canvas);
}

// ─── TEXTURE BUNDLE ─────────────────────────────────────────────────

export interface BlockTextures {
  grassTop: THREE.CanvasTexture;
  grassSide: THREE.CanvasTexture;
  dirt: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  snow: THREE.CanvasTexture;
  logSide: THREE.CanvasTexture;
  logTop: THREE.CanvasTexture;
  leaves: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  gravel: THREE.CanvasTexture;
  coalOre: THREE.CanvasTexture;
  ironOre: THREE.CanvasTexture;
  goldOre: THREE.CanvasTexture;
  diamondOre: THREE.CanvasTexture;
  emeraldOre: THREE.CanvasTexture;
  rubyOre: THREE.CanvasTexture;
  titaniumOre: THREE.CanvasTexture;
  crystalOre: THREE.CanvasTexture;
  // New depth-specific ores
  copperOre: THREE.CanvasTexture;
  tinOre: THREE.CanvasTexture;
  silverOre: THREE.CanvasTexture;
  sapphireOre: THREE.CanvasTexture;
  amethystOre: THREE.CanvasTexture;
  platinumOre: THREE.CanvasTexture;
  // Mushroom cap
  mushroomCapTop: THREE.CanvasTexture;
  mushroomCapSide: THREE.CanvasTexture;
  // Crafted ore blocks
  copperBlock:   THREE.CanvasTexture;
  tinBlock:      THREE.CanvasTexture;
  silverBlock:   THREE.CanvasTexture;
  amethystBlock: THREE.CanvasTexture;
  sapphireBlock: THREE.CanvasTexture;
  platinumBlock: THREE.CanvasTexture;
  cactusSide: THREE.CanvasTexture;
  bedrock: THREE.CanvasTexture;
  cobblestone: THREE.CanvasTexture;
  mossyStone: THREE.CanvasTexture;
  sandstone: THREE.CanvasTexture;
  clay: THREE.CanvasTexture;
  obsidian: THREE.CanvasTexture;
  glowstone: THREE.CanvasTexture;
  ice: THREE.CanvasTexture;
  netherrack: THREE.CanvasTexture;
  quartz: THREE.CanvasTexture;
  slate: THREE.CanvasTexture;
  mycelium: THREE.CanvasTexture;
  terracotta: THREE.CanvasTexture;
  planks: THREE.CanvasTexture;
  bricks: THREE.CanvasTexture;
  wool: THREE.CanvasTexture;
  bookshelf: THREE.CanvasTexture;
  craftingSide: THREE.CanvasTexture;
  craftingTop: THREE.CanvasTexture;
  furnaceFront: THREE.CanvasTexture;
  furnaceSide: THREE.CanvasTexture;
  tntSide: THREE.CanvasTexture;
  tntTop: THREE.CanvasTexture;
  pumpkinFront: THREE.CanvasTexture;
  pumpkinSide: THREE.CanvasTexture;
  pumpkinTop: THREE.CanvasTexture;
  glass: THREE.CanvasTexture;
  mossyBricks: THREE.CanvasTexture;
}

export function generateTextures(): BlockTextures {
  return {
    grassTop: grassTop(),
    grassSide: grassSide(),
    dirt: dirtTex(),
    stone: stoneTex(),
    sand: sandTex(),
    snow: snowTex(),
    logSide: logSide(),
    logTop: logTop(),
    leaves: leavesTex(),
    water: waterTex(),
    gravel: gravelTex(),
    coalOre: coalOreTex(),
    ironOre: ironOreTex(),
    goldOre: goldOreTex(),
    diamondOre: diamondOreTex(),
    emeraldOre: emeraldOreTex(),
    rubyOre: rubyOreTex(),
    titaniumOre: titaniumOreTex(),
    crystalOre: crystalOreTex(),
    copperOre: copperOreTex(),
    tinOre: tinOreTex(),
    silverOre: silverOreTex(),
    sapphireOre: sapphireOreTex(),
    amethystOre: amethystOreTex(),
    platinumOre: platinumOreTex(),
    mushroomCapTop: mushroomCapTopTex(),
    mushroomCapSide: mushroomCapSideTex(),
    copperBlock:   copperBlockTex(),
    tinBlock:      tinBlockTex(),
    silverBlock:   silverBlockTex(),
    amethystBlock: amethystBlockTex(),
    sapphireBlock: sapphireBlockTex(),
    platinumBlock: platinumBlockTex(),
    cactusSide: cactusSideTex(),
    bedrock: bedrockTex(),
    cobblestone: cobblestoneTex(),
    mossyStone: mossyStoneTex(),
    sandstone: sandstoneTex(),
    clay: clayTex(),
    obsidian: obsidianTex(),
    glowstone: glowstoneTex(),
    ice: iceTex(),
    netherrack: netherrackTex(),
    quartz: quartzTex(),
    slate: slateTex(),
    mycelium: myceliumTex(),
    terracotta: terracottaTex(),
    planks: planksTex(),
    bricks: bricksTex(),
    wool: woolTex(),
    bookshelf: bookshelfTex(),
    craftingSide: craftingSideTex(),
    craftingTop: craftingTopTex(),
    furnaceFront: furnaceFrontTex(),
    furnaceSide: furnaceSideTex(),
    tntSide: tntSideTex(),
    tntTop: tntTopTex(),
    pumpkinFront: pumpkinFrontTex(),
    pumpkinSide: pumpkinSideTex(),
    pumpkinTop: pumpkinTopTex(),
    glass: glassTex(),
    mossyBricks: mossyBricksTex(),
  };
}
