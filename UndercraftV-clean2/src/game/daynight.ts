// ─── Day / Night cycle ────────────────────────────────────────────────────────

type RGB = [number, number, number];

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function lerp3(a: RGB, b: RGB, t: number): RGB {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
function clamp255(v: number) { return Math.round(Math.max(0, Math.min(255, v))); }

// Keyframes: time 0=midnight, 0.25=dawn, 0.5=noon, 0.75=dusk, 1=midnight
const KEYS: { t: number; sky: RGB; fog: RGB; amb: number; sun: number }[] = [
  { t: 0.00, sky: [8,  8,  24],  fog: [8,  8,  20],  amb: 0.06, sun: 0.04 }, // midnight
  { t: 0.20, sky: [12, 12, 35],  fog: [10, 10, 28],  amb: 0.08, sun: 0.04 }, // pre-dawn
  { t: 0.25, sky: [180,70, 30],  fog: [160,55, 20],  amb: 0.30, sun: 0.45 }, // sunrise
  { t: 0.30, sky: [130,170,255], fog: [155,200,255], amb: 0.60, sun: 0.85 }, // morning
  { t: 0.50, sky: [135,206,235], fog: [160,218,255], amb: 0.75, sun: 1.10 }, // noon
  { t: 0.70, sky: [130,175,250], fog: [150,195,235], amb: 0.62, sun: 0.88 }, // afternoon
  { t: 0.75, sky: [220,95, 30],  fog: [200,75, 18],  amb: 0.28, sun: 0.48 }, // sunset
  { t: 0.80, sky: [35, 18, 55],  fog: [28, 12, 45],  amb: 0.10, sun: 0.07 }, // dusk
  { t: 1.00, sky: [8,  8,  24],  fog: [8,  8,  20],  amb: 0.06, sun: 0.04 }, // midnight again
];

export interface DayState {
  time:              number;   // 0–1
  skyColor:          RGB;
  fogColor:          RGB;
  ambientIntensity:  number;
  sunIntensity:      number;
  sunAngle:          number;   // radians, for positioning the directional light
  isNight:           boolean;
  isDawn:            boolean;
  isDusk:            boolean;
  timeLabel:         string;   // "6:30 AM"
}

export function getDayState(time: number): DayState {
  const t = ((time % 1) + 1) % 1;

  let lo = KEYS[0], hi = KEYS[KEYS.length - 1];
  for (let i = 0; i < KEYS.length - 1; i++) {
    if (t >= KEYS[i].t && t < KEYS[i + 1].t) { lo = KEYS[i]; hi = KEYS[i + 1]; break; }
  }
  const f = lo.t === hi.t ? 0 : (t - lo.t) / (hi.t - lo.t);

  const sky = lerp3(lo.sky, hi.sky, f);
  const fog = lerp3(lo.fog, hi.fog, f);
  const amb = lerp(lo.amb, hi.amb, f);
  const sun = lerp(lo.sun, hi.sun, f);

  // Sun angle: noon = top, midnight = below horizon
  const sunAngle = (t - 0.5) * Math.PI * 2;

  const isNight = t < 0.22 || t > 0.78;
  const isDawn  = t >= 0.22 && t < 0.32;
  const isDusk  = t >= 0.68 && t < 0.78;

  // Clock label
  const hDecimal = t * 24;
  const h24 = Math.floor(hDecimal) % 24;
  const m   = Math.floor((hDecimal - Math.floor(hDecimal)) * 60);
  const ap  = h24 < 12 ? 'AM' : 'PM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const timeLabel = `${h12}:${m.toString().padStart(2, '0')} ${ap}`;

  return { time: t, skyColor: sky, fogColor: fog, ambientIntensity: amb,
           sunIntensity: sun, sunAngle, isNight, isDawn, isDusk, timeLabel };
}

export function toHex(rgb: RGB): number {
  return (clamp255(rgb[0]) << 16) | (clamp255(rgb[1]) << 8) | clamp255(rgb[2]);
}

export function toCss(rgb: RGB): string {
  return `rgb(${clamp255(rgb[0])},${clamp255(rgb[1])},${clamp255(rgb[2])})`;
}

/** Effective mob danger level (0=peaceful, 1=max) — rises at night */
export function dangerLevel(state: DayState): number {
  if (state.isNight) return 1.0;
  if (state.isDusk || state.isDawn) return 0.5;
  return 0.0;
}
