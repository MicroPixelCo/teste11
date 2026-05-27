import * as THREE from 'three';
import { BlockType } from './blocks';
import { CHUNK_SIZE, CHUNK_HEIGHT, ChunkData, getBlock } from './worldgen';
import type { BlockTextures } from './textures';

const FACES = [
  { normal: [1, 0, 0], corners: [[1,0,0],[1,1,0],[1,1,1],[1,0,1]], faceIdx: 0 },
  { normal: [-1,0, 0], corners: [[0,0,1],[0,1,1],[0,1,0],[0,0,0]], faceIdx: 1 },
  { normal: [0, 1, 0], corners: [[0,1,1],[1,1,1],[1,1,0],[0,1,0]], faceIdx: 2 },
  { normal: [0,-1, 0], corners: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]], faceIdx: 3 },
  { normal: [0, 0, 1], corners: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]], faceIdx: 4 },
  { normal: [0, 0,-1], corners: [[1,0,0],[0,0,0],[0,1,0],[1,1,0]], faceIdx: 5 },
];

const AIR_ID = BlockType.AIR as number;
const WATER_ID = BlockType.WATER as number;
const LEAVES_ID = BlockType.LEAVES as number;
const ICE_ID = BlockType.ICE as number;
const GLASS_ID = BlockType.GLASS as number;

function isOpaque(id: number): boolean {
  return id !== AIR_ID && id !== WATER_ID && id !== LEAVES_ID && id !== ICE_ID && id !== GLASS_ID;
}

function getTexture(bt: number, faceIdx: number, tex: BlockTextures): THREE.CanvasTexture {
  switch (bt) {
    case BlockType.GRASS: return faceIdx === 2 ? tex.grassTop : faceIdx === 3 ? tex.dirt : tex.grassSide;
    case BlockType.DIRT: return tex.dirt;
    case BlockType.STONE: return tex.stone;
    case BlockType.SAND: return tex.sand;
    case BlockType.WATER: return tex.water;
    case BlockType.LOG: return (faceIdx === 2 || faceIdx === 3) ? tex.logTop : tex.logSide;
    case BlockType.LEAVES: return tex.leaves;
    case BlockType.SNOW: return faceIdx === 2 ? tex.snow : faceIdx === 3 ? tex.dirt : tex.grassSide;
    case BlockType.GRAVEL: return tex.gravel;
    case BlockType.COAL_ORE: return tex.coalOre;
    case BlockType.IRON_ORE: return tex.ironOre;
    case BlockType.GOLD_ORE: return tex.goldOre;
    case BlockType.DIAMOND_ORE: return tex.diamondOre;
    case BlockType.EMERALD_ORE: return tex.emeraldOre;
    case BlockType.RUBY_ORE: return tex.rubyOre;
    case BlockType.TITANIUM_ORE: return tex.titaniumOre;
    case BlockType.CRYSTAL_ORE: return tex.crystalOre;
    case BlockType.CACTUS: return tex.cactusSide;
    case BlockType.BEDROCK: return tex.bedrock;
    case BlockType.COBBLESTONE: return tex.cobblestone;
    case BlockType.MOSSY_STONE: return tex.mossyStone;
    case BlockType.SANDSTONE: return tex.sandstone;
    case BlockType.CLAY: return tex.clay;
    case BlockType.OBSIDIAN: return tex.obsidian;
    case BlockType.GLOWSTONE: return tex.glowstone;
    case BlockType.ICE: return tex.ice;
    case BlockType.NETHERRACK: return tex.netherrack;
    case BlockType.QUARTZ: return tex.quartz;
    case BlockType.SLATE: return tex.slate;
    case BlockType.MYCELIUM: return faceIdx === 2 ? tex.mycelium : faceIdx === 3 ? tex.dirt : tex.grassSide;
    case BlockType.TERRACOTTA: return tex.terracotta;
    case BlockType.PLANKS: return tex.planks;
    case BlockType.BRICKS: return tex.bricks;
    case BlockType.WOOL: return tex.wool;
    case BlockType.BOOKSHELF: return (faceIdx === 2 || faceIdx === 3) ? tex.planks : tex.bookshelf;
    case BlockType.CRAFTING_TABLE: return faceIdx === 2 ? tex.craftingTop : faceIdx === 3 ? tex.planks : tex.craftingSide;
    case BlockType.FURNACE: return faceIdx === 0 ? tex.furnaceFront : tex.furnaceSide;
    case BlockType.TNT: return (faceIdx === 2 || faceIdx === 3) ? tex.tntTop : tex.tntSide;
    case BlockType.PUMPKIN: return faceIdx === 0 ? tex.pumpkinFront : (faceIdx === 2 || faceIdx === 3) ? tex.pumpkinTop : tex.pumpkinSide;
    case BlockType.GLASS: return tex.glass;
    case BlockType.MOSSY_BRICKS: return tex.mossyBricks;
    default: return tex.stone;
  }
}

interface FaceGroup {
  positions: number[];
  normals: number[];
  uvs: number[];
  indices: number[];
  count: number;
  texture: THREE.CanvasTexture;
  transparent: boolean;
}

export interface ChunkMeshResult {
  solidMesh: THREE.Mesh | null;
  transparentMesh: THREE.Mesh | null;
}

export function buildChunkMesh(
  chunk: ChunkData,
  neighbors: { px?: ChunkData; nx?: ChunkData; pz?: ChunkData; nz?: ChunkData },
  tex: BlockTextures,
  chunkX: number,
  chunkZ: number
): ChunkMeshResult {
  function getWorldBlock(lx: number, ly: number, lz: number): number {
    if (ly < 0 || ly >= CHUNK_HEIGHT) return AIR_ID;
    if (lx < 0) { if (!neighbors.nx) return BlockType.STONE as number; return getBlock(neighbors.nx, lx + CHUNK_SIZE, ly, lz) as number; }
    if (lx >= CHUNK_SIZE) { if (!neighbors.px) return BlockType.STONE as number; return getBlock(neighbors.px, lx - CHUNK_SIZE, ly, lz) as number; }
    if (lz < 0) { if (!neighbors.nz) return BlockType.STONE as number; return getBlock(neighbors.nz, lx, ly, lz + CHUNK_SIZE) as number; }
    if (lz >= CHUNK_SIZE) { if (!neighbors.pz) return BlockType.STONE as number; return getBlock(neighbors.pz, lx, ly, lz - CHUNK_SIZE) as number; }
    return getBlock(chunk, lx, ly, lz) as number;
  }

  const groups = new Map<string, FaceGroup>();
  const solidGroups: FaceGroup[] = [];
  const transGroups: FaceGroup[] = [];

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    for (let ly = 0; ly < CHUNK_HEIGHT; ly++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const bt = getBlock(chunk, lx, ly, lz) as number;
        if (bt === AIR_ID) continue;
        const isTransparent = bt === WATER_ID || bt === LEAVES_ID || bt === ICE_ID || bt === GLASS_ID;

        for (const face of FACES) {
          const nx = lx + face.normal[0];
          const ny = ly + face.normal[1];
          const nz = lz + face.normal[2];
          const neighbor = getWorldBlock(nx, ny, nz);

          let showFace = false;
          if (isTransparent) {
            showFace = neighbor !== bt && !isOpaque(neighbor);
          } else {
            showFace = !isOpaque(neighbor);
          }
          if (!showFace) continue;

          const texture = getTexture(bt, face.faceIdx, tex);
          const key = `${texture.uuid}_${isTransparent}`;

          if (!groups.has(key)) {
            const g: FaceGroup = { positions: [], normals: [], uvs: [], indices: [], count: 0, texture, transparent: isTransparent };
            groups.set(key, g);
            (isTransparent ? transGroups : solidGroups).push(g);
          }

          const g = groups.get(key)!;
          const idx = g.count * 4;

          for (const corner of face.corners) {
            g.positions.push(lx + corner[0], ly + corner[1], lz + corner[2]);
            g.normals.push(face.normal[0], face.normal[1], face.normal[2]);
          }
          g.uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
          g.indices.push(idx, idx + 1, idx + 2, idx, idx + 2, idx + 3);
          g.count++;
        }
      }
    }
  }

  function buildMultiMaterialMesh(faceGroups: FaceGroup[]): THREE.Mesh | null {
    if (faceGroups.length === 0) return null;
    const geo = new THREE.BufferGeometry();
    const allPositions: number[] = [];
    const allNormals: number[] = [];
    const allUVs: number[] = [];
    const allIndices: number[] = [];
    const materials: THREE.Material[] = [];
    let vertexOffset = 0;
    let startIndex = 0;

    for (let gi = 0; gi < faceGroups.length; gi++) {
      const g = faceGroups[gi];
      allPositions.push(...g.positions);
      allNormals.push(...g.normals);
      allUVs.push(...g.uvs);
      startIndex = allIndices.length;
      allIndices.push(...g.indices.map(i => i + vertexOffset));
      materials.push(new THREE.MeshLambertMaterial({
        map: g.texture,
        transparent: g.transparent,
        alphaTest: g.transparent ? 0.1 : 0,
      }));
      geo.addGroup(startIndex, g.indices.length, gi);
      vertexOffset += g.count * 4;
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(allPositions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(allNormals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(allUVs, 2));
    geo.setIndex(allIndices);
    const mesh = new THREE.Mesh(geo, materials);
    mesh.position.set(chunkX * CHUNK_SIZE, 0, chunkZ * CHUNK_SIZE);
    return mesh;
  }

  return {
    solidMesh: buildMultiMaterialMesh(solidGroups),
    transparentMesh: buildMultiMaterialMesh(transGroups),
  };
}
