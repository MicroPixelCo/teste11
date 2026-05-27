export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxVolume = 0.7;
  private musicVolume = 0.35;
  private enabled = true;
  private walkTimer = 0;
  private walkInterval = 0.45;
  private musicTimeout: ReturnType<typeof setTimeout> | null = null;
  private isMusicPlaying = false;
  private musicMode: 'lobby' | 'game' | 'none' = 'none';
  private musicPieceIndex = 0;

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.sfxVolume;
      this.masterGain.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume;
      this.musicGain.connect(this.ctx.destination);
    } catch (e) { console.warn('Audio not available:', e); }
  }

  setVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain) this.masterGain.gain.value = this.sfxVolume;
  }

  setMusicVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.musicGain) this.musicGain.gain.value = this.musicVolume;
  }

  setEnabled(v: boolean) {
    this.enabled = v;
    if (this.masterGain) this.masterGain.gain.value = v ? this.sfxVolume : 0;
  }

  private getCtx(): AudioContext | null {
    if (!this.enabled || !this.ctx || !this.masterGain) return null;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  private getMusicCtx(): AudioContext | null {
    if (!this.ctx || !this.musicGain) return null;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  startLobbyMusic() {
    if (this.musicMode === 'lobby') return;
    this.stopMusic();
    this.musicMode = 'lobby';
    this.scheduleLobbyMusic();
  }

  startGameMusic() {
    if (this.musicMode === 'game') return;
    this.stopMusic();
    this.musicMode = 'game';
    this.scheduleGameMusic();
  }

  stopMusic() {
    this.isMusicPlaying = false;
    this.musicMode = 'none';
    if (this.musicTimeout) { clearTimeout(this.musicTimeout); this.musicTimeout = null; }
  }

  private scheduleLobbyMusic() {
    if (this.musicMode !== 'lobby') return;
    const delay = this.isMusicPlaying ? 6000 : 800;
    this.musicTimeout = setTimeout(() => {
      if (this.musicMode !== 'lobby') return;
      const ctx = this.getMusicCtx();
      if (ctx) this.playLobbyMusicPiece(ctx);
      this.scheduleLobbyMusic();
    }, delay);
    this.isMusicPlaying = true;
  }

  private scheduleGameMusic() {
    if (this.musicMode !== 'game') return;
    const delay = this.isMusicPlaying ? (25000 + Math.random() * 45000) : 4000;
    this.musicTimeout = setTimeout(() => {
      if (this.musicMode !== 'game') return;
      const ctx = this.getMusicCtx();
      if (ctx) {
        const pieces = [
          () => this.playGameMusicPiece(ctx),
          () => this.playGameMusicPiece2(ctx),
          () => this.playGameMusicPiece3(ctx),
        ];
        pieces[this.musicPieceIndex % pieces.length]();
        this.musicPieceIndex++;
      }
      this.scheduleGameMusic();
    }, delay);
    this.isMusicPlaying = true;
  }

  private playNote(ctx: AudioContext, dest: AudioNode, freq: number, startTime: number, duration: number, vol = 0.15, type: OscillatorType = 'sine') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.05);
    gain.gain.setValueAtTime(vol * 0.7, startTime + duration * 0.6);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.1);
  }

  private playChord(ctx: AudioContext, dest: AudioNode, freqs: number[], startTime: number, duration: number, vol = 0.08) {
    for (const freq of freqs) this.playNote(ctx, dest, freq, startTime, duration, vol, 'sine');
  }

  private playLobbyMusicPiece(ctx: AudioContext) {
    if (!this.musicGain) return;
    const reverb = ctx.createConvolver();
    const reverbBuf = ctx.createBuffer(2, ctx.sampleRate * 2, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = reverbBuf.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.6));
    }
    reverb.buffer = reverbBuf;
    reverb.connect(this.musicGain);
    const now = ctx.currentTime + 0.1;
    // Calm piano-like melody with extended notes
    const melodies = [
      [262, 330, 392, 330, 349, 294, 262, 330, 392, 440, 392, 349, 330, 294, 262],
      [294, 349, 440, 392, 349, 330, 294, 262, 330, 392, 349, 294, 262, 247, 262],
      [330, 392, 494, 440, 392, 349, 330, 392, 440, 494, 440, 392, 349, 330, 294],
    ];
    const melody = melodies[Math.floor(Math.random() * melodies.length)];
    for (let i = 0; i < melody.length; i++) {
      this.playNote(ctx, reverb, melody[i], now + i * 0.55, 0.7, 0.12);
      if (i % 3 === 0) this.playNote(ctx, reverb, melody[i] * 0.5, now + i * 0.55, 1.2, 0.06);
    }
    // Pad chords
    const chords = [[131, 165, 196], [147, 175, 220], [165, 196, 247], [131, 165, 196]];
    for (let i = 0; i < chords.length; i++) {
      this.playChord(ctx, reverb, chords[i], now + i * 2.2, 2.5, 0.04);
    }
  }

  private playGameMusicPiece(ctx: AudioContext) {
    if (!this.musicGain) return;
    const reverb = ctx.createConvolver();
    const reverbBuf = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = reverbBuf.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 1.0));
    }
    reverb.buffer = reverbBuf;
    reverb.connect(this.musicGain);
    const now = ctx.currentTime + 0.1;
    // Minecraft-style ambient piano
    const notes = [262, 330, 392, 494, 440, 349, 330, 262, 294, 392, 440, 349, 330, 294, 262, 330];
    for (let i = 0; i < notes.length; i++) {
      const delay = i * 0.8 + Math.random() * 0.15;
      this.playNote(ctx, reverb, notes[i], now + delay, 1.5 + Math.random() * 0.5, 0.1);
    }
  }

  private playGameMusicPiece2(ctx: AudioContext) {
    if (!this.musicGain) return;
    const reverb = ctx.createConvolver();
    const reverbBuf = ctx.createBuffer(2, ctx.sampleRate * 2.5, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = reverbBuf.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.8));
    }
    reverb.buffer = reverbBuf;
    reverb.connect(this.musicGain!);
    const now = ctx.currentTime + 0.1;
    // Minor key melody - more emotional
    const notes = [220, 262, 294, 349, 330, 262, 220, 196, 220, 262, 294, 330, 294, 262, 220, 196, 220];
    for (let i = 0; i < notes.length; i++) {
      this.playNote(ctx, reverb, notes[i], now + i * 0.7, 1.2, 0.09, 'triangle');
      if (i % 4 === 0) this.playNote(ctx, reverb, notes[i] * 0.5, now + i * 0.7, 2.0, 0.05);
    }
  }

  private playGameMusicPiece3(ctx: AudioContext) {
    if (!this.musicGain) return;
    const reverb = ctx.createConvolver();
    const reverbBuf = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = reverbBuf.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 1.2));
    }
    reverb.buffer = reverbBuf;
    reverb.connect(this.musicGain!);
    const now = ctx.currentTime + 0.1;
    // Ethereal floating notes
    const notes = [392, 494, 587, 494, 440, 392, 330, 392, 494, 587, 659, 587, 494, 440, 392];
    for (let i = 0; i < notes.length; i++) {
      this.playNote(ctx, reverb, notes[i], now + i * 1.0, 2.0, 0.07, 'sine');
      this.playNote(ctx, reverb, notes[i] * 1.005, now + i * 1.0, 2.0, 0.04, 'sine'); // Slight detune for warmth
    }
  }

  tickFootsteps(dt: number, moving: boolean, surface: string, inWater: boolean) {
    if (!moving) { this.walkTimer = 0; return; }
    const interval = surface === 'sand' ? 0.5 : surface === 'stone' ? 0.4 : this.walkInterval;
    this.walkTimer += dt;
    if (this.walkTimer >= interval) {
      this.walkTimer = 0;
      if (inWater) this.playWaterSplash(0.3);
      else this.playFootstep(surface as any);
    }
  }

  playFootstep(surface: 'grass' | 'stone' | 'dirt' | 'sand' | 'wood' | 'gravel') {
    const ctx = this.getCtx();
    if (!ctx) return;
    switch (surface) {
      case 'grass': this.playGrassStep(ctx); break;
      case 'stone': this.playStoneStep(ctx); break;
      case 'dirt': this.playDirtStep(ctx); break;
      case 'sand': this.playSandStep(ctx); break;
      case 'wood': this.playWoodStep(ctx); break;
      case 'gravel': this.playGravelStep(ctx); break;
      default: this.playGrassStep(ctx); break;
    }
  }

  private playGrassStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 35) * 0.5;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 800;
    const gain = ctx.createGain(); gain.gain.value = 0.2 * (0.9 + Math.random() * 0.2);
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playStoneStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 45) * 0.6;
      data[i] += Math.sin(2 * Math.PI * 200 * t) * Math.exp(-t * 30) * 0.15;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'highpass'; filt.frequency.value = 300;
    const gain = ctx.createGain(); gain.gain.value = 0.25;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playDirtStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 30) * 0.55;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 600;
    const gain = ctx.createGain(); gain.gain.value = 0.22;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playSandStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 25) * 0.4;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 500;
    const gain = ctx.createGain(); gain.gain.value = 0.18;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  private playWoodStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180 + Math.random() * 40, now);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain); gain.connect(this.masterGain!);
    osc.start(now); osc.stop(now + 0.12);
  }

  private playGravelStep(ctx: AudioContext) {
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 35) * 0.65;
      data[i] += Math.sin(2 * Math.PI * 100 * t) * Math.exp(-t * 25) * 0.1;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const gain = ctx.createGain(); gain.gain.value = 0.2;
    src.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  playWaterSplash(vol = 0.5) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 15) * vol;
      data[i] += Math.sin(2 * Math.PI * 80 * t) * Math.exp(-t * 10) * vol * 0.3;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 400;
    const gain = ctx.createGain(); gain.gain.value = 0.3;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  playBlockPlace(_blockType: number) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 30) * 0.5;
      data[i] += Math.sin(2 * Math.PI * 250 * t) * Math.exp(-t * 20) * 0.2;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const gain = ctx.createGain(); gain.gain.value = 0.35;
    src.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  playBlockBreak(blockType: number) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const isOre = blockType >= 10 && blockType <= 19;
    const isSoft = [1, 2, 4, 7, 8].includes(blockType);
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      const env = Math.exp(-t * 28);
      if (isOre) { data[i] = Math.sin(2 * Math.PI * 350 * t) * env * 0.4 + (Math.random() * 2 - 1) * env * 0.4; }
      else if (isSoft) { data[i] = (Math.random() * 2 - 1) * env * 0.65; }
      else { data[i] = (Math.random() * 2 - 1) * env * 0.5 + Math.sin(2 * Math.PI * 150 * t) * env * 0.2; }
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 1200;
    const gain = ctx.createGain(); gain.gain.value = 0.4;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  playDamage() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.25);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.3);
    const dist = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = (i * 2) / 256 - 1; curve[i] = (Math.PI + 50) * x / (Math.PI + 50 * Math.abs(x)); }
    dist.curve = curve;
    osc.connect(dist); dist.connect(gain); gain.connect(this.masterGain!);
    osc.start(now); osc.stop(now + 0.35);
  }

  playPickup() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.12);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.2);
    osc.connect(gain); gain.connect(this.masterGain!);
    osc.start(now); osc.stop(now + 0.25);
  }

  playJump() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.07, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 40) * 0.5 + Math.sin(2 * Math.PI * 120 * t) * Math.exp(-t * 40) * 0.3;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const gain = ctx.createGain(); gain.gain.value = 0.25;
    src.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  playCaveAmbience() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freq = 800 + Math.random() * 400;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.15);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.2);
    osc.connect(gain); gain.connect(this.masterGain!);
    osc.start(now); osc.stop(now + 0.25);
  }

  playExplosion() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 8) * 0.8;
      data[i] += Math.sin(2 * Math.PI * 60 * t) * Math.exp(-t * 5) * 0.5;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 300;
    const gain = ctx.createGain(); gain.gain.value = 0.6;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  // ─── MOB SOUNDS ───────────────────────────────────────────────

  playMobHurt() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300 + Math.random() * 100, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.2);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.25);
    osc.connect(gain); gain.connect(this.masterGain!);
    osc.start(now); osc.stop(now + 0.3);
  }

  playMobDeath() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(250, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.5);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.5);
    osc.connect(gain); gain.connect(this.masterGain!);
    osc.start(now); osc.stop(now + 0.55);
    // Poof
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) { const t = i / ctx.sampleRate; data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 15) * 0.3; }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const g = ctx.createGain(); g.gain.value = 0.2;
    src.connect(g); g.connect(this.masterGain!);
    src.start(now + 0.3);
  }

  playPigOink() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.setValueAtTime(250, now + 0.05);
    osc.frequency.setValueAtTime(180, now + 0.1);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.15);
    osc.connect(gain); gain.connect(this.masterGain!);
    osc.start(now); osc.stop(now + 0.2);
  }

  playCowMoo() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.3);
    osc.frequency.linearRampToValueAtTime(110, now + 0.6);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.setValueAtTime(0.12, now + 0.2);
    gain.gain.linearRampToValueAtTime(0, now + 0.7);
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 300;
    osc.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    osc.start(now); osc.stop(now + 0.75);
  }

  playChickenCluck() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600 + i * 50, now + i * 0.08);
      gain.gain.setValueAtTime(0.12, now + i * 0.08);
      gain.gain.linearRampToValueAtTime(0, now + i * 0.08 + 0.06);
      osc.connect(gain); gain.connect(this.masterGain!);
      osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + 0.08);
    }
  }

  playZombieGroan() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(90 + Math.random() * 20, now);
    osc.frequency.linearRampToValueAtTime(70, now + 0.4);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.5);
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 200;
    osc.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    osc.start(now); osc.stop(now + 0.55);
  }

  playSpiderHiss() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / ctx.sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 10) * 0.4;
      data[i] *= (1 + Math.sin(2 * Math.PI * 20 * t) * 0.5);
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter(); filt.type = 'highpass'; filt.frequency.value = 2000;
    const gain = ctx.createGain(); gain.gain.value = 0.2;
    src.connect(filt); filt.connect(gain); gain.connect(this.masterGain!);
    src.start(now);
  }

  destroy() {
    this.stopMusic();
    if (this.ctx) { this.ctx.close(); this.ctx = null; }
  }
}

export const soundEngine = new SoundEngine();
