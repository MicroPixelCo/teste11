import * as THREE from 'three';
import { BlockType } from './blocks';
import { soundEngine } from './sounds';

export enum MobType {
  PIG = 'pig',
  COW = 'cow',
  CHICKEN = 'chicken',
  ZOMBIE = 'zombie',
  SPIDER = 'spider',
}

export interface Mob {
  type: MobType;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: number;
  health: number;
  maxHealth: number;
  mesh: THREE.Group;
  hostile: boolean;
  attackCooldown: number;
  soundTimer: number;
  wanderTimer: number;
  wanderAngle: number;
  targetPlayer: boolean;
  damageCooldown: number;
  dead: boolean;
  deathTimer: number;
}

type GetBlockFn = (x: number, y: number, z: number) => BlockType;

function createPixelMaterial(color: number): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({ color });
}

function createPigMesh(): THREE.Group {
  const g = new THREE.Group();
  // Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 1.2), createPixelMaterial(0xf0a0a0));
  body.position.y = 0.5;
  g.add(body);
  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.5), createPixelMaterial(0xf0a0a0));
  head.position.set(0, 0.75, 0.7);
  g.add(head);
  // Snout
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.15), createPixelMaterial(0xe08888));
  snout.position.set(0, 0.65, 0.95);
  g.add(snout);
  // Legs
  const legMat = createPixelMaterial(0xf0a0a0);
  const legGeo = new THREE.BoxGeometry(0.2, 0.3, 0.2);
  for (const [x, z] of [[-0.25, -0.4], [0.25, -0.4], [-0.25, 0.4], [0.25, 0.4]]) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, 0.15, z);
    g.add(leg);
  }
  // Eyes
  const eyeMat = createPixelMaterial(0x111111);
  const eyeGeo = new THREE.BoxGeometry(0.08, 0.08, 0.05);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.15, 0.82, 0.95);
  g.add(eyeL);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.15, 0.82, 0.95);
  g.add(eyeR);
  return g;
}

function createCowMesh(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 1.4), createPixelMaterial(0x6b4226));
  body.position.y = 0.6;
  g.add(body);
  // White patches
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.35, 0.7), createPixelMaterial(0xeeeeee));
  patch.position.set(0, 0.7, -0.1);
  g.add(patch);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.55), createPixelMaterial(0xeeeeee));
  head.position.set(0, 0.85, 0.8);
  g.add(head);
  // Horns
  const hornMat = createPixelMaterial(0xccccaa);
  const hornGeo = new THREE.BoxGeometry(0.08, 0.2, 0.08);
  const hL = new THREE.Mesh(hornGeo, hornMat); hL.position.set(-0.2, 1.15, 0.8); g.add(hL);
  const hR = new THREE.Mesh(hornGeo, hornMat); hR.position.set(0.2, 1.15, 0.8); g.add(hR);
  // Legs
  const legGeo = new THREE.BoxGeometry(0.2, 0.4, 0.2);
  const legMat = createPixelMaterial(0x6b4226);
  for (const [x, z] of [[-0.3, -0.5], [0.3, -0.5], [-0.3, 0.5], [0.3, 0.5]]) {
    const leg = new THREE.Mesh(legGeo, legMat); leg.position.set(x, 0.2, z); g.add(leg);
  }
  return g;
}

function createChickenMesh(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.5), createPixelMaterial(0xeeeeee));
  body.position.y = 0.35;
  g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), createPixelMaterial(0xeeeeee));
  head.position.set(0, 0.6, 0.3);
  g.add(head);
  // Beak
  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.1), createPixelMaterial(0xdd8800));
  beak.position.set(0, 0.55, 0.45);
  g.add(beak);
  // Wattle
  const wattle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.04), createPixelMaterial(0xcc2222));
  wattle.position.set(0, 0.48, 0.42);
  g.add(wattle);
  // Legs
  const legMat = createPixelMaterial(0xdd8800);
  const legGeo = new THREE.BoxGeometry(0.06, 0.2, 0.06);
  const lL = new THREE.Mesh(legGeo, legMat); lL.position.set(-0.1, 0.1, 0); g.add(lL);
  const lR = new THREE.Mesh(legGeo, legMat); lR.position.set(0.1, 0.1, 0); g.add(lR);
  return g;
}

function createZombieMesh(): THREE.Group {
  const g = new THREE.Group();
  // Body (green tattered shirt)
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.3), createPixelMaterial(0x44aa66));
  body.position.y = 1.0;
  g.add(body);
  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), createPixelMaterial(0x558844));
  head.position.set(0, 1.65, 0);
  g.add(head);
  // Eyes (red glowing)
  const eyeMat = createPixelMaterial(0xff2222);
  const eyeGeo = new THREE.BoxGeometry(0.1, 0.08, 0.05);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat); eyeL.position.set(-0.12, 1.7, 0.26); g.add(eyeL);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat); eyeR.position.set(0.12, 1.7, 0.26); g.add(eyeR);
  // Arms (stretched forward like zombie)
  const armMat = createPixelMaterial(0x558844);
  const armGeo = new THREE.BoxGeometry(0.2, 0.6, 0.2);
  const armL = new THREE.Mesh(armGeo, armMat); armL.position.set(-0.45, 1.1, 0.3); armL.rotation.x = -Math.PI / 4; g.add(armL);
  const armR = new THREE.Mesh(armGeo, armMat); armR.position.set(0.45, 1.1, 0.3); armR.rotation.x = -Math.PI / 4; g.add(armR);
  // Legs (blue pants)
  const legMat = createPixelMaterial(0x3344aa);
  const legGeo = new THREE.BoxGeometry(0.25, 0.7, 0.25);
  const legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.15, 0.35, 0); g.add(legL);
  const legR = new THREE.Mesh(legGeo, legMat); legR.position.set(0.15, 0.35, 0); g.add(legR);
  return g;
}

function createSpiderMesh(): THREE.Group {
  const g = new THREE.Group();
  // Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 1.0), createPixelMaterial(0x333333));
  body.position.y = 0.35;
  g.add(body);
  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.4), createPixelMaterial(0x333333));
  head.position.set(0, 0.35, 0.6);
  g.add(head);
  // Eyes (multiple red)
  const eyeMat = createPixelMaterial(0xff0000);
  const eyeGeo = new THREE.BoxGeometry(0.08, 0.08, 0.05);
  for (const [x, y] of [[-0.15, 0.42], [0.15, 0.42], [-0.08, 0.35], [0.08, 0.35]]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(x, y, 0.82);
    g.add(eye);
  }
  // Legs (4 per side)
  const legMat = createPixelMaterial(0x222222);
  const legGeo = new THREE.BoxGeometry(0.06, 0.06, 0.5);
  for (let i = 0; i < 4; i++) {
    const angle = (i - 1.5) * 0.3;
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(side * 0.5, 0.25, angle);
      leg.rotation.z = side * 0.6;
      g.add(leg);
    }
  }
  return g;
}

function createMobMesh(type: MobType): THREE.Group {
  switch (type) {
    case MobType.PIG: return createPigMesh();
    case MobType.COW: return createCowMesh();
    case MobType.CHICKEN: return createChickenMesh();
    case MobType.ZOMBIE: return createZombieMesh();
    case MobType.SPIDER: return createSpiderMesh();
  }
}

export function spawnMob(type: MobType, x: number, y: number, z: number): Mob {
  const mesh = createMobMesh(type);
  mesh.position.set(x, y, z);
  const hostile = type === MobType.ZOMBIE || type === MobType.SPIDER;
  const maxHealth = type === MobType.ZOMBIE ? 20 : type === MobType.SPIDER ? 16 : type === MobType.COW ? 10 : type === MobType.PIG ? 10 : 4;
  return {
    type, position: new THREE.Vector3(x, y, z),
    velocity: new THREE.Vector3(0, 0, 0),
    rotation: Math.random() * Math.PI * 2,
    health: maxHealth, maxHealth, mesh, hostile,
    attackCooldown: 0, soundTimer: 5 + Math.random() * 10,
    wanderTimer: 0, wanderAngle: Math.random() * Math.PI * 2,
    targetPlayer: false, damageCooldown: 0,
    dead: false, deathTimer: 0,
  };
}

export function updateMob(
  mob: Mob,
  dt: number,
  playerPos: THREE.Vector3,
  getBlock: GetBlockFn,
  scene: THREE.Scene
): { attackPlayer: boolean; damage: number } {
  let result = { attackPlayer: false, damage: 0 };
  if (mob.dead) {
    mob.deathTimer += dt;
    mob.mesh.rotation.z += dt * 3;
    mob.mesh.scale.multiplyScalar(1 - dt * 2);
    if (mob.deathTimer > 0.5) {
      scene.remove(mob.mesh);
    }
    return result;
  }

  mob.damageCooldown = Math.max(0, mob.damageCooldown - dt);
  mob.attackCooldown = Math.max(0, mob.attackCooldown - dt);
  mob.soundTimer -= dt;

  // Sound effects
  if (mob.soundTimer <= 0) {
    mob.soundTimer = 8 + Math.random() * 15;
    const dist = mob.position.distanceTo(playerPos);
    if (dist < 20) {
      switch (mob.type) {
        case MobType.PIG: soundEngine.playPigOink(); break;
        case MobType.COW: soundEngine.playCowMoo(); break;
        case MobType.CHICKEN: soundEngine.playChickenCluck(); break;
        case MobType.ZOMBIE: soundEngine.playZombieGroan(); break;
        case MobType.SPIDER: soundEngine.playSpiderHiss(); break;
      }
    }
  }

  const distToPlayer = mob.position.distanceTo(playerPos);

  // AI behavior
  if (mob.hostile && distToPlayer < 16) {
    // Chase player
    mob.targetPlayer = true;
    const dir = playerPos.clone().sub(mob.position);
    dir.y = 0;
    if (dir.length() > 0.5) {
      dir.normalize();
      const speed = mob.type === MobType.SPIDER ? 4.5 : 3.0;
      mob.velocity.x = dir.x * speed;
      mob.velocity.z = dir.z * speed;
      mob.rotation = Math.atan2(dir.x, dir.z);
    }
    // Attack
    if (distToPlayer < 1.8 && mob.attackCooldown <= 0) {
      result = { attackPlayer: true, damage: mob.type === MobType.SPIDER ? 2 : 3 };
      mob.attackCooldown = 1.0;
      soundEngine.playZombieGroan();
    }
  } else {
    mob.targetPlayer = false;
    // Wander
    mob.wanderTimer -= dt;
    if (mob.wanderTimer <= 0) {
      mob.wanderTimer = 2 + Math.random() * 4;
      mob.wanderAngle = Math.random() * Math.PI * 2;
    }
    const speed = mob.type === MobType.CHICKEN ? 1.5 : 1.0;
    mob.velocity.x = Math.sin(mob.wanderAngle) * speed;
    mob.velocity.z = Math.cos(mob.wanderAngle) * speed;
    mob.rotation = mob.wanderAngle;
  }

  // Gravity
  mob.velocity.y -= 20 * dt;
  mob.velocity.y = Math.max(mob.velocity.y, -30);

  // Move with collision
  const newPos = mob.position.clone();
  newPos.x += mob.velocity.x * dt;
  newPos.z += mob.velocity.z * dt;
  newPos.y += mob.velocity.y * dt;

  // Ground collision
  const bx = Math.floor(newPos.x);
  const by = Math.floor(newPos.y - 0.1);
  const bz = Math.floor(newPos.z);
  const blockBelow = getBlock(bx, by, bz);
  if (blockBelow !== BlockType.AIR && blockBelow !== BlockType.WATER) {
    newPos.y = by + 1;
    mob.velocity.y = 0;
    // Jump over obstacles
    const blockAhead = getBlock(
      Math.floor(newPos.x + Math.sin(mob.rotation) * 0.5),
      Math.floor(newPos.y),
      Math.floor(newPos.z + Math.cos(mob.rotation) * 0.5)
    );
    if (blockAhead !== BlockType.AIR && blockAhead !== BlockType.WATER) {
      mob.velocity.y = 7;
    }
  }

  // Wall collision
  const wallX = getBlock(Math.floor(newPos.x), Math.floor(newPos.y + 0.5), Math.floor(mob.position.z));
  if (wallX !== BlockType.AIR && wallX !== BlockType.WATER) {
    newPos.x = mob.position.x;
    mob.velocity.x = 0;
  }
  const wallZ = getBlock(Math.floor(mob.position.x), Math.floor(newPos.y + 0.5), Math.floor(newPos.z));
  if (wallZ !== BlockType.AIR && wallZ !== BlockType.WATER) {
    newPos.z = mob.position.z;
    mob.velocity.z = 0;
  }

  mob.position.copy(newPos);
  mob.mesh.position.copy(mob.position);
  mob.mesh.rotation.y = mob.rotation;

  // Animate legs (bobbing)
  const bobSpeed = mob.targetPlayer ? 8 : 4;
  const bob = Math.sin(Date.now() * 0.001 * bobSpeed) * 0.05;
  mob.mesh.position.y += bob;

  return result;
}

export function damageMob(mob: Mob, damage: number, _scene: THREE.Scene): boolean {
  if (mob.dead || mob.damageCooldown > 0) return false;
  mob.health -= damage;
  mob.damageCooldown = 0.5;
  soundEngine.playMobHurt();

  // Flash red
  mob.mesh.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const mat = child.material as THREE.MeshLambertMaterial;
      const originalColor = mat.color.getHex();
      mat.color.setHex(0xff0000);
      setTimeout(() => mat.color.setHex(originalColor), 200);
    }
  });

  if (mob.health <= 0) {
    mob.dead = true;
    mob.deathTimer = 0;
    soundEngine.playMobDeath();
    return true;
  }

  // Knockback
  if (!mob.hostile) {
    mob.wanderAngle = Math.random() * Math.PI * 2;
    mob.wanderTimer = 0;
  }

  return false;
}

export function shouldSpawnMob(playerPos: THREE.Vector3, existingMobs: Mob[], getBlock: GetBlockFn): { type: MobType; x: number; y: number; z: number } | null {
  if (existingMobs.length >= 12) return null;

  const angle = Math.random() * Math.PI * 2;
  const dist = 15 + Math.random() * 20;
  const x = playerPos.x + Math.cos(angle) * dist;
  const z = playerPos.z + Math.sin(angle) * dist;

  // Find surface
  for (let y = 120; y > 30; y--) {
    const block = getBlock(Math.floor(x), y, Math.floor(z));
    const above = getBlock(Math.floor(x), y + 1, Math.floor(z));
    const above2 = getBlock(Math.floor(x), y + 2, Math.floor(z));
    if (block !== BlockType.AIR && block !== BlockType.WATER && above === BlockType.AIR && above2 === BlockType.AIR) {
      // Pick mob type
      const types = [MobType.PIG, MobType.COW, MobType.CHICKEN, MobType.ZOMBIE, MobType.SPIDER];
      const weights = [3, 2, 3, 1, 1]; // Hostile mobs are rarer
      let total = weights.reduce((a, b) => a + b, 0);
      let r = Math.random() * total;
      let type = MobType.PIG;
      for (let i = 0; i < types.length; i++) {
        r -= weights[i];
        if (r <= 0) { type = types[i]; break; }
      }
      return { type, x: Math.floor(x) + 0.5, y: y + 1, z: Math.floor(z) + 0.5 };
    }
  }
  return null;
}
