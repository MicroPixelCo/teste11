import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { generateTextures } from '../game/textures';
import { WorldGenerator, SEA_LEVEL, setSeed, CHUNK_SIZE } from '../game/worldgen';
import { buildChunkMesh } from '../game/chunkMesh';

export default function LobbyWorld() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    setSeed(123456);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
    renderer.setSize(canvas.width, canvas.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1));
    renderer.setClearColor(0x87ceeb);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x87ceeb, 50, 110);

    const camera = new THREE.PerspectiveCamera(60, canvas.width / canvas.height, 0.1, 250);
    const camRadius = 42;
    let camAngle = 0;
    const camHeight = SEA_LEVEL + 95;
    const camLookY = SEA_LEVEL + 10;

    camera.position.set(camRadius, camHeight, 0);
    camera.lookAt(0, camLookY, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xfff8e7, 1.15);
    sun.position.set(80, 150, 60);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xaaccff, 0.2);
    fill.position.set(-50, -80, -50);
    scene.add(fill);

    const skyGeo = new THREE.SphereGeometry(220, 8, 8);
    const skyMat = new THREE.MeshBasicMaterial({ color: 0x87ceeb, side: THREE.BackSide });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    const tex = generateTextures();
    const gen = new WorldGenerator();
    const chunkMeshes: { solid?: THREE.Mesh; trans?: THREE.Mesh }[] = [];
    const chunksData = new Map<string, Uint8Array>();

    const LOBBY_RADIUS = 4;
    for (let cx = -LOBBY_RADIUS; cx <= LOBBY_RADIUS; cx++) {
      for (let cz = -LOBBY_RADIUS; cz <= LOBBY_RADIUS; cz++) {
        const data = gen.generateChunk(cx, cz);
        chunksData.set(`${cx},${cz}`, data);
      }
    }

    for (let cx = -LOBBY_RADIUS; cx <= LOBBY_RADIUS; cx++) {
      for (let cz = -LOBBY_RADIUS; cz <= LOBBY_RADIUS; cz++) {
        const chunk = chunksData.get(`${cx},${cz}`)!;
        const neighbors = {
          px: chunksData.get(`${cx + 1},${cz}`),
          nx: chunksData.get(`${cx - 1},${cz}`),
          pz: chunksData.get(`${cx},${cz + 1}`),
          nz: chunksData.get(`${cx},${cz - 1}`),
        };
        const result = buildChunkMesh(chunk, neighbors, tex, cx, cz);
        const entry: { solid?: THREE.Mesh; trans?: THREE.Mesh } = {};
        if (result.solidMesh) { scene.add(result.solidMesh); entry.solid = result.solidMesh; }
        if (result.transparentMesh) { scene.add(result.transparentMesh); entry.trans = result.transparentMesh; }
        chunkMeshes.push(entry);
      }
    }

    // Find terrain max for safe camera height
    let maxTerrainY = SEA_LEVEL;
    for (let wx = -LOBBY_RADIUS * CHUNK_SIZE; wx <= LOBBY_RADIUS * CHUNK_SIZE; wx += 4) {
      for (let wz = -LOBBY_RADIUS * CHUNK_SIZE; wz <= LOBBY_RADIUS * CHUNK_SIZE; wz += 4) {
        const h = gen.getTerrainHeight(wx, wz);
        if (h > maxTerrainY) maxTerrainY = h;
      }
    }
    const safeCamHeight = maxTerrainY + 28;

    // Slow Minecraft-style rotation speed (0.015 rad/s, like MC's panorama ~90s per revolution)
    const ROTATION_SPEED = 0.015;

    let raf: number;
    let last = performance.now();

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;

      // Very slow rotation like Minecraft lobby
      camAngle += dt * ROTATION_SPEED;

      const cH = Math.max(safeCamHeight, camHeight);
      camera.position.set(
        Math.cos(camAngle) * camRadius,
        cH,
        Math.sin(camAngle) * camRadius
      );
      camera.lookAt(0, camLookY, 0);
      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(loop);

    const onResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      renderer.setSize(canvas.width, canvas.height);
      camera.aspect = canvas.width / canvas.height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
      window.removeEventListener('resize', onResize);
      for (const m of chunkMeshes) {
        if (m.solid) m.solid.geometry.dispose();
        if (m.trans) m.trans.geometry.dispose();
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', display: 'block' }}
    />
  );
}
