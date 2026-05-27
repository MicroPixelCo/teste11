import * as THREE from 'three';
import { generateTextures, BlockTextures } from './textures';
import { BlockType } from './blocks';
import { CHUNK_SIZE, CHUNK_HEIGHT, SEA_LEVEL, ChunkData, WorldGenerator, BIOME_NAMES, Biome, setSeed } from './worldgen';
import { setBlock, getBlock } from './worldgen';
import { buildChunkMesh } from './chunkMesh';
import { createPlayerState, PlayerState, stepPhysics, raycast } from './physics';
import { Inventory } from './inventory';
import { soundEngine } from './sounds';
import { Mob, spawnMob, updateMob, damageMob, shouldSpawnMob } from './mobs';

const CHUNK_UNLOAD_DIST = 7;

export interface DroppedItem {
  block: BlockType; count: number; mesh: THREE.Mesh;
  position: THREE.Vector3; velocity: THREE.Vector3; pickupTimer: number;
}

export interface BreakAnimation {
  x: number; y: number; z: number; progress: number;
  mesh: THREE.Mesh; stage: number;
  particles: THREE.Points | null;
}

export interface GameState {
  player: PlayerState; inventory: Inventory; selectedHotbar: number;
  fps: number; biome: string; chunkCount: number;
  inInventory: boolean; paused: boolean; damageFade: number;
  droppedItems: DroppedItem[]; breakAnim: BreakAnimation | null;
  breakProgress: number; currentBreakBlock: string | null;
  gameMode: 'survival' | 'creative'; mobCount: number;
}

export interface GameSettings {
  renderQuality: 'low' | 'medium' | 'high';
  sfxVolume: number; musicVolume: number; fov: number;
  renderDistance: number; brightness: number; showFps: boolean;
  smoothCamera: boolean; gameMode: 'survival' | 'creative';
  mouseSensitivity: number; viewBobbing: boolean; ambientCave: boolean;
}

export const DEFAULT_SETTINGS: GameSettings = {
  renderQuality: 'medium', sfxVolume: 0.7, musicVolume: 0.4,
  fov: 75, renderDistance: 4, brightness: 1.0, showFps: true,
  smoothCamera: false, gameMode: 'survival', mouseSensitivity: 1.0,
  viewBobbing: true, ambientCave: true,
};

export class GameEngine {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  tex: BlockTextures;
  gen: WorldGenerator;
  chunks: Map<string, ChunkData> = new Map();
  chunkMeshes: Map<string, { solid?: THREE.Mesh; trans?: THREE.Mesh }> = new Map();
  player: PlayerState;
  inventory: Inventory;
  selectedHotbar = 0;
  keys: Record<string, boolean> = {};
  mouseDX = 0; mouseDY = 0;
  mouseButtons: Record<number, boolean> = {};
  mouseJustPressed: Record<number, boolean> = {};
  pointerLocked = false;
  onStateUpdate?: (state: GameState) => void;

  private lastTime = 0;
  private fps = 0; private frameCount = 0; private fpsTimer = 0;
  private animFrame = 0;
  private inInventory = false; private paused = false;
  private damageFade = 0;
  private droppedItems: DroppedItem[] = [];
  private breakProgress = 0;
  private currentBreakBlock: string | null = null;
  private breakAnim: BreakAnimation | null = null;
  private itemMeshGeom: THREE.BoxGeometry;
  private itemMeshMats: Map<number, THREE.MeshLambertMaterial> = new Map();
  private hungerTimer = 0; private regenTimer = 0;
  private lastCX = 9999; private lastCZ = 9999;
  private chunkLoadTimer = 0;
  private outlineMesh: THREE.LineSegments | null = null;
  private settings: GameSettings;
  private breakSoundTimer = 0;
  private gameMode: 'survival' | 'creative';
  private bobbingTimer = 0;
  private caveAmbienceTimer = 0;
  private mobs: Mob[] = [];
  private mobSpawnTimer = 0;

  constructor(canvas: HTMLCanvasElement, seed?: number, settings: GameSettings = DEFAULT_SETTINGS) {
    this.settings = { ...DEFAULT_SETTINGS, ...settings };
    this.gameMode = settings.gameMode ?? 'survival';
    if (seed !== undefined) setSeed(seed);

    soundEngine.init();
    soundEngine.setVolume(settings.sfxVolume ?? 0.7);
    soundEngine.setMusicVolume(settings.musicVolume ?? 0.4);
    soundEngine.startGameMusic();

    const pixelRatio = settings.renderQuality === 'low' ? 0.75 : settings.renderQuality === 'medium' ? 1.0 : 1.5;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: settings.renderQuality === 'high', powerPreference: 'high-performance' });
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio * pixelRatio, 2));
    this.renderer.setClearColor(0x87ceeb);

    this.scene = new THREE.Scene();
    const renderDist = settings.renderDistance;
    this.scene.fog = new THREE.Fog(0x87ceeb, renderDist * CHUNK_SIZE * 0.5, renderDist * CHUNK_SIZE * 0.85);
    this.camera = new THREE.PerspectiveCamera(settings.fov, canvas.clientWidth / canvas.clientHeight, 0.05, 512);

    const ambient = new THREE.AmbientLight(0xffffff, 0.65 * (settings.brightness ?? 1.0));
    this.scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xfff8e7, 1.0 * (settings.brightness ?? 1.0));
    sun.position.set(100, 200, 80);
    this.scene.add(sun);
    const fillLight = new THREE.DirectionalLight(0xaaccff, 0.15);
    fillLight.position.set(-50, -100, -50);
    this.scene.add(fillLight);

    const skyGeo = new THREE.SphereGeometry(450, 8, 8);
    const skyMat = new THREE.MeshBasicMaterial({ color: 0x87ceeb, side: THREE.BackSide });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    const outlineGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.001, 1.001, 1.001));
    const outlineMat = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 });
    this.outlineMesh = new THREE.LineSegments(outlineGeo, outlineMat);
    this.outlineMesh.visible = false;
    this.scene.add(this.outlineMesh);

    this.tex = generateTextures();
    this.gen = new WorldGenerator();
    this.inventory = new Inventory();
    if (this.gameMode === 'creative') this.giveAllBlocks();
    this.player = createPlayerState(0, SEA_LEVEL + 20, 0);
    this.player.gameMode = this.gameMode;
    this.player.health = 20; this.player.hunger = 20;
    this.itemMeshGeom = new THREE.BoxGeometry(0.35, 0.35, 0.35);

    this.setupInput(canvas);
    this.findSpawn();
    this.startLoop();
  }

  private giveAllBlocks() {
    const allBlocks = [
      BlockType.GRASS, BlockType.DIRT, BlockType.STONE, BlockType.SAND,
      BlockType.LOG, BlockType.LEAVES, BlockType.GRAVEL, BlockType.CACTUS,
      BlockType.COBBLESTONE, BlockType.MOSSY_STONE, BlockType.SANDSTONE,
      BlockType.CLAY, BlockType.OBSIDIAN, BlockType.GLOWSTONE,
      BlockType.NETHERRACK, BlockType.QUARTZ, BlockType.SLATE,
      BlockType.TERRACOTTA, BlockType.SNOW, BlockType.COAL_ORE,
      BlockType.IRON_ORE, BlockType.GOLD_ORE, BlockType.DIAMOND_ORE,
      BlockType.EMERALD_ORE, BlockType.RUBY_ORE, BlockType.TITANIUM_ORE,
      BlockType.CRYSTAL_ORE, BlockType.PLANKS, BlockType.BRICKS,
      BlockType.WOOL, BlockType.BOOKSHELF, BlockType.CRAFTING_TABLE,
      BlockType.FURNACE, BlockType.TNT, BlockType.PUMPKIN,
      BlockType.GLASS, BlockType.MOSSY_BRICKS,
    ];
    for (const b of allBlocks) this.inventory.addBlock(b, 64);
  }

  private findSpawn() {
    const cx = 0, cz = 0;
    const chunk = this.getOrGenChunk(cx, cz);
    for (let y = CHUNK_HEIGHT - 1; y > 0; y--) {
      const bt = getBlock(chunk, 8, y, 8) as number;
      if (bt !== (BlockType.AIR as number) && bt !== (BlockType.WATER as number)) {
        this.player.position.set(cx * CHUNK_SIZE + 8.5, y + 2, cz * CHUNK_SIZE + 8.5);
        this.player.fallHeight = this.player.position.y;
        return;
      }
    }
    this.player.position.set(8.5, SEA_LEVEL + 5, 8.5);
  }

  getOrGenChunk(cx: number, cz: number): ChunkData {
    const key = `${cx},${cz}`;
    if (!this.chunks.has(key)) {
      const data = this.gen.generateChunk(cx, cz);
      this.chunks.set(key, data);
    }
    return this.chunks.get(key)!;
  }

  private loadChunksAround(cx: number, cz: number) {
    const rd = this.settings.renderDistance;
    for (let dx = -rd - 1; dx <= rd + 1; dx++) {
      for (let dz = -rd - 1; dz <= rd + 1; dz++) {
        this.getOrGenChunk(cx + dx, cz + dz);
      }
    }
    for (let dx = -rd; dx <= rd; dx++) {
      for (let dz = -rd; dz <= rd; dz++) {
        const x = cx + dx, z = cz + dz;
        const key = `${x},${z}`;
        if (Math.abs(dx) > rd || Math.abs(dz) > rd) continue;
        if (!this.chunkMeshes.has(key)) this.buildChunkMesh(x, z);
      }
    }
  }

  private buildChunkMesh(cx: number, cz: number) {
    const key = `${cx},${cz}`;
    const chunk = this.chunks.get(key);
    if (!chunk) return;
    const old = this.chunkMeshes.get(key);
    if (old) {
      if (old.solid) { this.scene.remove(old.solid); old.solid.geometry.dispose(); }
      if (old.trans) { this.scene.remove(old.trans); old.trans.geometry.dispose(); }
    }
    const neighbors = {
      px: this.chunks.get(`${cx + 1},${cz}`), nx: this.chunks.get(`${cx - 1},${cz}`),
      pz: this.chunks.get(`${cx},${cz + 1}`), nz: this.chunks.get(`${cx},${cz - 1}`),
    };
    const result = buildChunkMesh(chunk, neighbors, this.tex, cx, cz);
    if (result.solidMesh) this.scene.add(result.solidMesh);
    if (result.transparentMesh) this.scene.add(result.transparentMesh);
    this.chunkMeshes.set(key, { solid: result.solidMesh ?? undefined, trans: result.transparentMesh ?? undefined });
  }

  private rebuildChunkAt(wx: number, wz: number) {
    const cx = Math.floor(wx / CHUNK_SIZE), cz = Math.floor(wz / CHUNK_SIZE);
    const lx = wx - cx * CHUNK_SIZE, lz = wz - cz * CHUNK_SIZE;
    this.buildChunkMesh(cx, cz);
    if (lx === 0) this.buildChunkMesh(cx - 1, cz);
    if (lx === CHUNK_SIZE - 1) this.buildChunkMesh(cx + 1, cz);
    if (lz === 0) this.buildChunkMesh(cx, cz - 1);
    if (lz === CHUNK_SIZE - 1) this.buildChunkMesh(cx, cz + 1);
  }

  getWorldBlock(wx: number, wy: number, wz: number): BlockType {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return BlockType.AIR;
    const cx = Math.floor(wx / CHUNK_SIZE), cz = Math.floor(wz / CHUNK_SIZE);
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const chunk = this.chunks.get(`${cx},${cz}`);
    if (!chunk) return BlockType.AIR;
    return getBlock(chunk, lx, wy, lz);
  }

  setWorldBlock(wx: number, wy: number, wz: number, type: BlockType) {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return;
    const cx = Math.floor(wx / CHUNK_SIZE), cz = Math.floor(wz / CHUNK_SIZE);
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const chunk = this.chunks.get(`${cx},${cz}`);
    if (!chunk) return;
    setBlock(chunk, lx, wy, lz, type);
    this.rebuildChunkAt(wx, wz);
  }

  private setupInput(canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', (e) => {
      if (this.keys[e.code]) return;
      this.keys[e.code] = true;
      if (e.code.startsWith('Digit')) {
        const n = parseInt(e.code.replace('Digit', '')) - 1;
        if (n >= 0 && n < 9) this.selectedHotbar = n;
      }
      if (e.code === 'KeyE') this.inInventory = !this.inInventory;
      if (e.code === 'Escape') {
        if (this.inInventory) this.inInventory = false;
        else this.paused = !this.paused;
      }
      if (e.code === 'KeyQ' && this.pointerLocked) this.dropSelectedItem();
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    canvas.addEventListener('mousedown', (e) => {
      this.mouseButtons[e.button] = true;
      this.mouseJustPressed[e.button] = true;
      if (!this.pointerLocked && !this.inInventory && !this.paused) canvas.requestPointerLock();
    });
    canvas.addEventListener('mouseup', (e) => {
      this.mouseButtons[e.button] = false;
      if (e.button === 0) {
        this.breakProgress = 0; this.currentBreakBlock = null;
        if (this.breakAnim) {
          this.scene.remove(this.breakAnim.mesh); this.breakAnim.mesh.geometry.dispose();
          if (this.breakAnim.particles) this.scene.remove(this.breakAnim.particles);
          this.breakAnim = null;
        }
        this.breakSoundTimer = 0;
      }
    });
    canvas.addEventListener('mousemove', (e) => {
      if (this.pointerLocked) { this.mouseDX += e.movementX; this.mouseDY += e.movementY; }
    });
    canvas.addEventListener('wheel', (e) => {
      this.selectedHotbar = ((this.selectedHotbar + Math.sign(e.deltaY)) + 9) % 9;
    });
    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === canvas;
    });
    window.addEventListener('resize', () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  private dropSelectedItem() {
    const hotbarIdx = 27 + this.selectedHotbar;
    const slot = this.inventory.slots[hotbarIdx];
    if (!slot?.block || slot.count === 0) return;
    const block = slot.block;
    this.inventory.removeBlock(hotbarIdx, 1);
    const dropPos = this.player.position.clone().add(new THREE.Vector3(0, 1.2, 0));
    this.spawnDroppedItem(block, dropPos);
  }

  spawnDroppedItem(block: BlockType, pos: THREE.Vector3, count = 1) {
    if (!this.itemMeshMats.has(block as number)) {
      this.itemMeshMats.set(block as number, new THREE.MeshLambertMaterial({ color: this.getBlockColor(block) }));
    }
    const mesh = new THREE.Mesh(this.itemMeshGeom, this.itemMeshMats.get(block as number)!);
    mesh.position.copy(pos);
    this.scene.add(mesh);
    // Better dropping: more arc, less random
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    const vel = new THREE.Vector3(
      dir.x * 3 + (Math.random() - 0.5) * 2,
      4 + Math.random() * 1.5,
      dir.z * 3 + (Math.random() - 0.5) * 2
    );
    this.droppedItems.push({ block, count, mesh, position: pos.clone(), velocity: vel, pickupTimer: 0.8 });
  }

  private getBlockColor(block: BlockType): number {
    const colors: Record<number, number> = {
      [BlockType.GRASS as number]: 0x55aa22, [BlockType.DIRT as number]: 0x886644,
      [BlockType.STONE as number]: 0x888888, [BlockType.SAND as number]: 0xddcc88,
      [BlockType.WATER as number]: 0x3355cc, [BlockType.LOG as number]: 0x664422,
      [BlockType.LEAVES as number]: 0x336622, [BlockType.SNOW as number]: 0xeeeeff,
      [BlockType.GRAVEL as number]: 0x999999, [BlockType.COAL_ORE as number]: 0x444455,
      [BlockType.IRON_ORE as number]: 0xbb9977, [BlockType.GOLD_ORE as number]: 0xccaa00,
      [BlockType.DIAMOND_ORE as number]: 0x00ccdd, [BlockType.EMERALD_ORE as number]: 0x00cc44,
      [BlockType.RUBY_ORE as number]: 0xcc0022, [BlockType.TITANIUM_ORE as number]: 0xaabbcc,
      [BlockType.CRYSTAL_ORE as number]: 0xcc88ff, [BlockType.CACTUS as number]: 0x336633,
      [BlockType.BEDROCK as number]: 0x222222, [BlockType.COBBLESTONE as number]: 0x777777,
      [BlockType.OBSIDIAN as number]: 0x111122, [BlockType.GLOWSTONE as number]: 0xffdd88,
      [BlockType.PLANKS as number]: 0xb8945f, [BlockType.BRICKS as number]: 0x9b4a3a,
      [BlockType.WOOL as number]: 0xeeeeee, [BlockType.TNT as number]: 0xcc2222,
      [BlockType.PUMPKIN as number]: 0xdd8822, [BlockType.GLASS as number]: 0xccddee,
    };
    return colors[block as number] ?? 0x888888;
  }

  private getSurface(block: BlockType): string {
    const b = block as number;
    if (b === (BlockType.GRASS as number)) return 'grass';
    if (b === (BlockType.DIRT as number) || b === (BlockType.MYCELIUM as number)) return 'dirt';
    const stoneTypes = [BlockType.STONE, BlockType.COAL_ORE, BlockType.IRON_ORE, BlockType.BEDROCK, BlockType.COBBLESTONE, BlockType.MOSSY_STONE, BlockType.OBSIDIAN, BlockType.SLATE, BlockType.GOLD_ORE, BlockType.DIAMOND_ORE, BlockType.EMERALD_ORE, BlockType.RUBY_ORE, BlockType.TITANIUM_ORE, BlockType.CRYSTAL_ORE, BlockType.BRICKS, BlockType.FURNACE, BlockType.MOSSY_BRICKS].map(x => x as number);
    if (stoneTypes.includes(b)) return 'stone';
    if (b === (BlockType.SAND as number) || b === (BlockType.SANDSTONE as number)) return 'sand';
    if (b === (BlockType.LOG as number) || b === (BlockType.PLANKS as number) || b === (BlockType.BOOKSHELF as number) || b === (BlockType.CRAFTING_TABLE as number)) return 'wood';
    if (b === (BlockType.GRAVEL as number)) return 'gravel';
    return 'grass';
  }

  private updateDroppedItems(dt: number) {
    const toRemove: number[] = [];
    const t = Date.now() * 0.001;
    for (let i = 0; i < this.droppedItems.length; i++) {
      const item = this.droppedItems[i];
      if (item.pickupTimer > 0) item.pickupTimer -= dt;
      item.mesh.rotation.y = t * 2;
      // Better bobbing animation
      item.mesh.position.set(item.position.x, item.position.y + Math.sin(t * 3 + i) * 0.08 + 0.15, item.position.z);
      item.velocity.y -= 22 * dt;
      item.position.x += item.velocity.x * dt;
      item.position.y += item.velocity.y * dt;
      item.position.z += item.velocity.z * dt;
      // Friction
      item.velocity.x *= (1 - dt * 3);
      item.velocity.z *= (1 - dt * 3);
      const bx = Math.floor(item.position.x), by = Math.floor(item.position.y - 0.1), bz = Math.floor(item.position.z);
      if (this.getWorldBlock(bx, by, bz) !== BlockType.AIR) {
        item.position.y = by + 1.1;
        item.velocity.y = Math.abs(item.velocity.y) * 0.2;
        if (item.velocity.y < 0.5) item.velocity.y = 0;
      }
      if (item.pickupTimer <= 0) {
        const dist = this.player.position.distanceTo(item.position);
        if (dist < 1.8) {
          this.inventory.addBlock(item.block, item.count);
          this.scene.remove(item.mesh);
          soundEngine.playPickup();
          toRemove.push(i);
        } else if (dist < 3.5) {
          // Magnetic pull toward player
          const pull = this.player.position.clone().sub(item.position).normalize().multiplyScalar(dt * 8);
          item.position.add(pull);
        }
      }
    }
    for (let i = toRemove.length - 1; i >= 0; i--) this.droppedItems.splice(toRemove[i], 1);
  }

  private updateOutline() {
    if (!this.pointerLocked || this.inInventory || this.paused) {
      if (this.outlineMesh) this.outlineMesh.visible = false;
      return;
    }
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    const hit = raycast(this.camera.position, dir, 5, (x, y, z) => this.getWorldBlock(x, y, z));
    if (hit && this.outlineMesh) {
      this.outlineMesh.visible = true;
      this.outlineMesh.position.set(hit.pos.x + 0.5, hit.pos.y + 0.5, hit.pos.z + 0.5);
    } else if (this.outlineMesh) {
      this.outlineMesh.visible = false;
    }
  }

  private getHardness(block: BlockType): number {
    const h: Record<number, number> = {
      [BlockType.GRASS as number]: 0.45, [BlockType.DIRT as number]: 0.4,
      [BlockType.STONE as number]: 1.4, [BlockType.SAND as number]: 0.45,
      [BlockType.LOG as number]: 0.9, [BlockType.LEAVES as number]: 0.15,
      [BlockType.SNOW as number]: 0.2, [BlockType.GRAVEL as number]: 0.5,
      [BlockType.COAL_ORE as number]: 2.0, [BlockType.IRON_ORE as number]: 2.5,
      [BlockType.GOLD_ORE as number]: 2.8, [BlockType.DIAMOND_ORE as number]: 3.5,
      [BlockType.EMERALD_ORE as number]: 3.5, [BlockType.RUBY_ORE as number]: 4.0,
      [BlockType.TITANIUM_ORE as number]: 5.0, [BlockType.CRYSTAL_ORE as number]: 4.5,
      [BlockType.CACTUS as number]: 0.25, [BlockType.BEDROCK as number]: 9999,
      [BlockType.COBBLESTONE as number]: 1.0, [BlockType.MOSSY_STONE as number]: 1.0,
      [BlockType.SANDSTONE as number]: 0.8, [BlockType.CLAY as number]: 0.6,
      [BlockType.OBSIDIAN as number]: 6.0, [BlockType.GLOWSTONE as number]: 0.3,
      [BlockType.ICE as number]: 0.5, [BlockType.NETHERRACK as number]: 0.4,
      [BlockType.QUARTZ as number]: 0.8, [BlockType.SLATE as number]: 1.2,
      [BlockType.MYCELIUM as number]: 0.45, [BlockType.TERRACOTTA as number]: 1.0,
      [BlockType.PLANKS as number]: 0.7, [BlockType.BRICKS as number]: 1.5,
      [BlockType.WOOL as number]: 0.2, [BlockType.BOOKSHELF as number]: 0.6,
      [BlockType.CRAFTING_TABLE as number]: 0.6, [BlockType.FURNACE as number]: 1.5,
      [BlockType.TNT as number]: 0.1, [BlockType.PUMPKIN as number]: 0.5,
      [BlockType.GLASS as number]: 0.15, [BlockType.MOSSY_BRICKS as number]: 1.5,
    };
    if (this.gameMode === 'creative') return 0.01;
    return h[block as number] ?? 1.0;
  }

  private getDrop(block: BlockType): BlockType {
    switch (block as number) {
      case BlockType.GRASS as number: return BlockType.DIRT;
      case BlockType.LEAVES as number: return Math.random() < 0.05 ? BlockType.LOG : BlockType.AIR;
      case BlockType.STONE as number: return BlockType.COBBLESTONE;
      case BlockType.ICE as number: return BlockType.AIR;
      case BlockType.GLASS as number: return BlockType.AIR;
      default: return block;
    }
  }

  private getDropCount(block: BlockType): number {
    if (block === BlockType.COAL_ORE) return 1 + Math.floor(Math.random() * 3);
    if (block === BlockType.CLAY) return 4;
    if (block === BlockType.CRYSTAL_ORE) return 1 + Math.floor(Math.random() * 2);
    return 1;
  }

  private createBreakParticles(x: number, y: number, z: number, blockType: BlockType): THREE.Points {
    const color = this.getBlockColor(blockType);
    const count = 12;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = x + 0.5 + (Math.random() - 0.5) * 0.8;
      positions[i * 3 + 1] = y + 0.5 + (Math.random() - 0.5) * 0.8;
      positions[i * 3 + 2] = z + 0.5 + (Math.random() - 0.5) * 0.8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color, size: 0.12, sizeAttenuation: true });
    return new THREE.Points(geo, mat);
  }

  private handleBreaking(dt: number) {
    if (!this.pointerLocked || this.inInventory || this.paused) return;
    if (!this.mouseButtons[0]) return;
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);

    // Check if hitting a mob first
    if (this.mouseJustPressed[0]) {
      for (const mob of this.mobs) {
        if (mob.dead) continue;
        const mobDist = this.camera.position.distanceTo(mob.position);
        if (mobDist < 4) {
          const toMob = mob.position.clone().sub(this.camera.position).normalize();
          if (dir.dot(toMob) > 0.8) {
            damageMob(mob, this.gameMode === 'creative' ? 100 : 4, this.scene);
            this.mouseJustPressed[0] = false;
            return;
          }
        }
      }
    }

    const hit = raycast(this.camera.position, dir, 5, (x, y, z) => this.getWorldBlock(x, y, z));
    if (!hit) {
      this.breakProgress = 0; this.currentBreakBlock = null;
      if (this.breakAnim) {
        this.scene.remove(this.breakAnim.mesh); this.breakAnim.mesh.geometry.dispose();
        if (this.breakAnim.particles) this.scene.remove(this.breakAnim.particles);
        this.breakAnim = null;
      }
      return;
    }

    const bkey = `${hit.pos.x},${hit.pos.y},${hit.pos.z}`;
    if (bkey !== this.currentBreakBlock) {
      this.breakProgress = 0; this.currentBreakBlock = bkey;
      if (this.breakAnim) {
        this.scene.remove(this.breakAnim.mesh); this.breakAnim.mesh.geometry.dispose();
        if (this.breakAnim.particles) this.scene.remove(this.breakAnim.particles);
      }
      // Better break animation with crack overlay
      const geo = new THREE.BoxGeometry(1.005, 1.005, 1.005);
      const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthTest: true, wireframe: false });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(hit.pos.x + 0.5, hit.pos.y + 0.5, hit.pos.z + 0.5);
      this.scene.add(mesh);
      this.breakAnim = { x: hit.pos.x, y: hit.pos.y, z: hit.pos.z, progress: 0, mesh, stage: 0, particles: null };
      this.breakSoundTimer = 0;
    }

    const blockType = hit.blockType;
    const hardness = this.getHardness(blockType);
    if (hardness >= 999) return;
    this.breakProgress += dt;
    this.breakSoundTimer += dt;
    if (this.breakSoundTimer > 0.35) {
      this.breakSoundTimer = 0;
      soundEngine.playBlockBreak(blockType as number);
    }

    const progress = Math.min(1, this.breakProgress / hardness);
    if (this.breakAnim) {
      this.breakAnim.progress = progress;
      const newStage = Math.floor(progress * 10);
      if (newStage !== this.breakAnim.stage) {
        this.breakAnim.stage = newStage;
        const mat = this.breakAnim.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = progress * 0.5;
        mat.wireframe = progress > 0.3;
        // Spawn particles during breaking
        if (progress > 0.2 && !this.breakAnim.particles) {
          const particles = this.createBreakParticles(hit.pos.x, hit.pos.y, hit.pos.z, blockType);
          this.scene.add(particles);
          this.breakAnim.particles = particles;
        }
      }
    }

    if (this.breakProgress >= hardness) {
      soundEngine.playBlockBreak(blockType as number);
      // Final break particles burst
      const finalParticles = this.createBreakParticles(hit.pos.x, hit.pos.y, hit.pos.z, blockType);
      this.scene.add(finalParticles);
      setTimeout(() => this.scene.remove(finalParticles), 500);

      this.setWorldBlock(hit.pos.x, hit.pos.y, hit.pos.z, BlockType.AIR);
      const drop = this.getDrop(blockType);
      if ((drop as number) !== (BlockType.AIR as number)) {
        const count = this.getDropCount(blockType);
        this.spawnDroppedItem(drop, new THREE.Vector3(hit.pos.x + 0.5, hit.pos.y + 1.0, hit.pos.z + 0.5), count);
      }
      this.breakProgress = 0; this.currentBreakBlock = null; this.breakSoundTimer = 0;
      if (this.breakAnim) {
        this.scene.remove(this.breakAnim.mesh); this.breakAnim.mesh.geometry.dispose();
        if (this.breakAnim.particles) this.scene.remove(this.breakAnim.particles);
        this.breakAnim = null;
      }
    }
  }

  private handlePlacing() {
    if (!this.pointerLocked || this.inInventory || this.paused) return;
    if (!this.mouseJustPressed[2]) return;
    this.mouseJustPressed[2] = false;
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    const hit = raycast(this.camera.position, dir, 5, (x, y, z) => this.getWorldBlock(x, y, z));
    if (!hit) return;
    const placeX = hit.pos.x + hit.normal.x, placeY = hit.pos.y + hit.normal.y, placeZ = hit.pos.z + hit.normal.z;
    const px = this.player.position;
    const pMinX = px.x - 0.3, pMaxX = px.x + 0.3;
    const pMinY = px.y, pMaxY = px.y + 1.8;
    const pMinZ = px.z - 0.3, pMaxZ = px.z + 0.3;
    if (placeX + 1 > pMinX && placeX < pMaxX && placeY + 1 > pMinY && placeY < pMaxY && placeZ + 1 > pMinZ && placeZ < pMaxZ) return;
    const hotbarIdx = 27 + this.selectedHotbar;
    const slot = this.inventory.slots[hotbarIdx];
    if (!slot?.block || slot.count === 0) return;
    this.setWorldBlock(placeX, placeY, placeZ, slot.block);
    soundEngine.playBlockPlace(slot.block as number);
    if (this.gameMode !== 'creative') this.inventory.removeBlock(hotbarIdx, 1);
  }

  private updateMobs(dt: number) {
    // Spawn mobs
    this.mobSpawnTimer += dt;
    if (this.mobSpawnTimer > 5) {
      this.mobSpawnTimer = 0;
      const spawn = shouldSpawnMob(this.player.position, this.mobs, (x, y, z) => this.getWorldBlock(x, y, z));
      if (spawn) {
        const mob = spawnMob(spawn.type, spawn.x, spawn.y, spawn.z);
        this.mobs.push(mob);
        this.scene.add(mob.mesh);
      }
    }

    // Update existing mobs
    const toRemove: number[] = [];
    for (let i = 0; i < this.mobs.length; i++) {
      const mob = this.mobs[i];
      const result = updateMob(mob, dt, this.player.position, (x, y, z) => this.getWorldBlock(x, y, z), this.scene);
      if (result.attackPlayer && this.gameMode === 'survival' && !this.player.dead) {
        this.player.health = Math.max(0, this.player.health - result.damage);
        this.damageFade = 1.0;
        soundEngine.playDamage();
        if (this.player.health <= 0) this.player.dead = true;
      }
      // Remove dead mobs after death animation
      if (mob.dead && mob.deathTimer > 0.5) toRemove.push(i);
      // Remove mobs too far away
      if (mob.position.distanceTo(this.player.position) > 80) {
        this.scene.remove(mob.mesh);
        toRemove.push(i);
      }
    }
    for (let i = toRemove.length - 1; i >= 0; i--) this.mobs.splice(toRemove[i], 1);
  }

  private loop(time: number) {
    this.animFrame = requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;
    this.frameCount++;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round(this.frameCount / this.fpsTimer);
      this.frameCount = 0; this.fpsTimer = 0;
    }

    if (!this.paused && !this.inInventory) {
      const sens = 0.0018 * (this.settings.mouseSensitivity ?? 1.0);
      const euler = new THREE.Euler(0, 0, 0, 'YXZ');
      euler.setFromQuaternion(this.camera.quaternion);
      euler.y -= this.mouseDX * sens;
      euler.x = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, euler.x - this.mouseDY * sens));
      this.camera.quaternion.setFromEuler(euler);
      this.mouseDX = 0; this.mouseDY = 0;

      const input = {
        forward: (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0),
        right: (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0),
        jump: !!this.keys['Space'],
        sprint: !!this.keys['ShiftLeft'] || !!this.keys['ShiftRight'],
        sneak: !!this.keys['ControlLeft'] || !!this.keys['ControlRight'],
      };

      const result = stepPhysics(this.player, input, this.camera, (x, y, z) => this.getWorldBlock(x, y, z), dt);
      if (result.damage > 0 && this.gameMode === 'survival') {
        this.player.health = Math.max(0, this.player.health - result.damage);
        this.damageFade = 1.0;
        soundEngine.playDamage();
        if (this.player.health <= 0) this.player.dead = true;
      }

      this.camera.position.set(this.player.position.x, this.player.position.y + 1.6, this.player.position.z);
      this.handleBreaking(dt); this.handlePlacing();
      this.updateDroppedItems(dt);
      this.updateMobs(dt);
    }

    if (this.damageFade > 0) this.damageFade = Math.max(0, this.damageFade - dt * 1.5);

    const moving = !this.paused && !this.inInventory && ((this.keys['KeyW'] || this.keys['KeyS'] || this.keys['KeyA'] || this.keys['KeyD'])) && this.player.onGround;
    if (moving) {
      const belowBlock = this.getWorldBlock(Math.floor(this.player.position.x), Math.floor(this.player.position.y - 0.2), Math.floor(this.player.position.z));
      const surface = this.getSurface(belowBlock) as any;
      soundEngine.tickFootsteps(dt, true, surface, this.player.inWater);
    } else {
      soundEngine.tickFootsteps(dt, false, 'grass', false);
    }

    if (this.settings.viewBobbing && moving) {
      this.bobbingTimer += dt * (this.player.sprinting ? 12 : 8);
      this.camera.position.y += Math.sin(this.bobbingTimer) * (this.player.sprinting ? 0.04 : 0.025);
    }

    if (this.gameMode === 'survival' && !this.paused) {
      this.hungerTimer += dt;
      if (this.hungerTimer > 30) {
        this.hungerTimer = 0;
        if (this.player.hunger > 0) this.player.hunger--;
        if (this.player.hunger === 0 && this.player.health > 2) {
          this.player.health = Math.max(2, this.player.health - 1);
          this.damageFade = 0.5;
        }
      }
      this.regenTimer += dt;
      if (this.player.hunger >= 18 && this.player.health < 20 && this.regenTimer > 0.4) {
        this.regenTimer = 0;
        this.player.health = Math.min(20, this.player.health + 1);
      }
    }

    if (this.settings.ambientCave && !this.paused) {
      this.caveAmbienceTimer += dt;
      if (this.caveAmbienceTimer > 15 + Math.random() * 30) {
        this.caveAmbienceTimer = 0;
        if (Math.floor(this.player.position.y) < 45) soundEngine.playCaveAmbience();
      }
    }

    const cx = Math.floor(this.player.position.x / CHUNK_SIZE);
    const cz = Math.floor(this.player.position.z / CHUNK_SIZE);
    this.chunkLoadTimer += dt;
    if (this.chunkLoadTimer > 0.15 || cx !== this.lastCX || cz !== this.lastCZ) {
      this.chunkLoadTimer = 0;
      if (cx !== this.lastCX || cz !== this.lastCZ) {
        this.lastCX = cx; this.lastCZ = cz;
        this.loadChunksAround(cx, cz);
        for (const [key, meshes] of this.chunkMeshes) {
          const [kcx, kcz] = key.split(',').map(Number);
          const d = Math.max(Math.abs(kcx - cx), Math.abs(kcz - cz));
          if (d > CHUNK_UNLOAD_DIST) {
            if (meshes.solid) { this.scene.remove(meshes.solid); meshes.solid.geometry.dispose(); }
            if (meshes.trans) { this.scene.remove(meshes.trans); meshes.trans.geometry.dispose(); }
            this.chunkMeshes.delete(key);
          }
        }
      }
    }

    this.updateOutline();
    this.mouseJustPressed = {};
    this.renderer.render(this.scene, this.camera);

    const biomeId = this.gen.getBiome(Math.floor(this.player.position.x), Math.floor(this.player.position.z));
    const biomeName = BIOME_NAMES[biomeId as Biome] ?? 'Unknown';

    this.onStateUpdate?.({
      player: this.player, inventory: this.inventory, selectedHotbar: this.selectedHotbar,
      fps: this.fps, biome: biomeName, chunkCount: this.chunkMeshes.size,
      inInventory: this.inInventory, paused: this.paused, damageFade: this.damageFade,
      droppedItems: this.droppedItems, breakAnim: this.breakAnim,
      breakProgress: this.breakProgress, currentBreakBlock: this.currentBreakBlock,
      gameMode: this.gameMode, mobCount: this.mobs.length,
    });
  }

  private startLoop() {
    this.loadChunksAround(0, 0);
    this.lastCX = 0; this.lastCZ = 0;
    this.lastTime = performance.now();
    this.animFrame = requestAnimationFrame(t => this.loop(t));
  }

  resume() { this.paused = false; this.inInventory = false; }

  destroy() {
    cancelAnimationFrame(this.animFrame);
    this.renderer.dispose();
    soundEngine.stopMusic();
    soundEngine.destroy();
    for (const m of this.chunkMeshes.values()) {
      if (m.solid) m.solid.geometry.dispose();
      if (m.trans) m.trans.geometry.dispose();
    }
    for (const mob of this.mobs) this.scene.remove(mob.mesh);
  }
}
