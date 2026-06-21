
import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { generateMaze, Cell } from '../utils/maze';
import { 
    createBrickTexture, 
    createFloorTexture, 
    createCeilingTexture, 
    createBitcoinTexture,
    createSmileyTexture
} from '../utils/textures';

interface MazeRendererProps {
  size: number;
  onFlip: (flipped: boolean) => void;
}

const MazeRenderer: React.FC<MazeRendererProps> = ({ size, onFlip }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  
  // Internal state for navigation logic
  const stateRef = useRef({
    size,
    isFlipped: false,
    navMode: 'right' as 'right' | 'left',
    currentCell: { x: 0, z: 0 },
    heading: 1, // 0: N (-Z), 1: E (+X), 2: S (+Z), 3: W (-X)
    isTurning: false,
    isMoving: false,
    targetRotation: -Math.PI / 2, // Facing East initially
    targetPosition: new THREE.Vector3(0, 1.6, 0),
    maze: [] as Cell[][],
    rocks: [] as THREE.Mesh[],
    exit: null as THREE.Mesh | null,
    rat: null as THREE.Group | null,
    ratCell: { x: 1, z: 1 },
    ratHeading: 1,
    ratIsMoving: false,
    ratTargetPos: new THREE.Vector3(),
  });

  useEffect(() => {
    stateRef.current.size = size;
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  // Three.js Coordinate System:
  // Rotation 0: faces -Z
  // Rotation -PI/2: faces +X
  // Rotation PI: faces +Z
  // Rotation PI/2: faces -X
  const getRotationForHeading = (h: number) => {
    if (h === 0) return 0;              // North (-Z)
    if (h === 1) return -Math.PI / 2;   // East (+X)
    if (h === 2) return Math.PI;        // South (+Z)
    if (h === 3) return Math.PI / 2;    // West (-X)
    return 0;
  };

  const init = () => {
    if (!mountRef.current) return;
    mountRef.current.innerHTML = '';

    const width = stateRef.current.size;
    const height = stateRef.current.size;
    const cellSize = 10;
    const wallHeight = 5;

    // Reset state for new maze
    stateRef.current.currentCell = { x: 0, z: 0 };
    stateRef.current.heading = 1; 
    stateRef.current.isTurning = false;
    stateRef.current.isMoving = false;
    stateRef.current.isFlipped = false;
    stateRef.current.navMode = 'right';
    stateRef.current.targetPosition.set(0, 1.6, 0);
    stateRef.current.targetRotation = getRotationForHeading(1);
    onFlip(false);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.06);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 500);
    camera.position.copy(stateRef.current.targetPosition);
    camera.rotation.y = stateRef.current.targetRotation;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    // Textures
    const brickTex = createBrickTexture();
    const floorTex = createFloorTexture();
    floorTex.repeat.set(width, height);
    const ceilTex = createCeilingTexture();
    ceilTex.repeat.set(width, height);
    const btcTex = createBitcoinTexture();

    // Lighting
    const ambient = new THREE.AmbientLight(0x404040, 1.5);
    scene.add(ambient);
    const pointLight = new THREE.PointLight(0xffffff, 60, 50);
    camera.add(pointLight);
    scene.add(camera);

    // Maze Geometry
    const floorGeo = new THREE.PlaneGeometry(width * cellSize, height * cellSize);
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(width * cellSize / 2 - cellSize / 2, 0, height * cellSize / 2 - cellSize / 2);
    scene.add(floor);

    const ceilGeo = new THREE.PlaneGeometry(width * cellSize, height * cellSize);
    const ceilMat = new THREE.MeshStandardMaterial({ map: ceilTex });
    const ceil = new THREE.Mesh(ceilGeo, ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(width * cellSize / 2 - cellSize / 2, wallHeight, height * cellSize / 2 - cellSize / 2);
    scene.add(ceil);

    const maze = generateMaze(width, height);
    stateRef.current.maze = maze;

    const wallGeo = new THREE.BoxGeometry(cellSize, wallHeight, 0.5);
    const brickMat = new THREE.MeshStandardMaterial({ map: brickTex });
    const specialMat = new THREE.MeshStandardMaterial({ map: btcTex });

    for (let z = 0; z < height; z++) {
      for (let x = 0; x < width; x++) {
        const cell = maze[z][x];
        const cx = x * cellSize;
        const cz = z * cellSize;

        if (cell.walls.north) {
          const wall = new THREE.Mesh(wallGeo, Math.random() > 0.96 ? specialMat : brickMat);
          wall.position.set(cx, wallHeight / 2, cz - cellSize / 2);
          scene.add(wall);
        }
        if (cell.walls.south) {
          const wall = new THREE.Mesh(wallGeo, brickMat);
          wall.position.set(cx, wallHeight / 2, cz + cellSize / 2);
          scene.add(wall);
        }
        if (cell.walls.east) {
          const wall = new THREE.Mesh(wallGeo, Math.random() > 0.96 ? specialMat : brickMat);
          wall.position.set(cx + cellSize / 2, wallHeight / 2, cz);
          wall.rotation.y = Math.PI / 2;
          scene.add(wall);
        }
        if (cell.walls.west) {
          const wall = new THREE.Mesh(wallGeo, brickMat);
          wall.position.set(cx - cellSize / 2, wallHeight / 2, cz);
          wall.rotation.y = Math.PI / 2;
          scene.add(wall);
        }
      }
    }

    // Interactive Rocks
    const rocks: THREE.Mesh[] = [];
    const rockGeo = new THREE.IcosahedronGeometry(0.8);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, flatShading: true });
    for (let i = 0; i < Math.max(5, Math.floor(width / 2)); i++) {
        const rx = Math.floor(Math.random() * (width - 2)) + 1;
        const rz = Math.floor(Math.random() * (height - 2)) + 1;
        const rock = new THREE.Mesh(rockGeo, rockMat);
        rock.position.set(rx * cellSize, 1.6, rz * cellSize);
        scene.add(rock);
        rocks.push(rock);
    }
    stateRef.current.rocks = rocks;

    // Exit
    const smileyTex = createSmileyTexture();
    const exitGeo = new THREE.SphereGeometry(1.5, 32, 32);
    const exitMat = new THREE.MeshStandardMaterial({ map: smileyTex, transparent: true, opacity: 0.9, emissive: 0x222200 });
    const exit = new THREE.Mesh(exitGeo, exitMat);
    exit.position.set((width - 1) * cellSize, 1.6, (height - 1) * cellSize);
    scene.add(exit);
    stateRef.current.exit = exit;

    // Rat Group
    const ratGroup = new THREE.Group();
    const ratBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 2.5), new THREE.MeshStandardMaterial({ color: 0x555555 }));
    ratBody.position.y = 0.4;
    ratGroup.add(ratBody);
    const ratHead = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1, 8), new THREE.MeshStandardMaterial({ color: 0x333333 }));
    ratHead.rotation.x = -Math.PI / 2;
    ratHead.position.set(0, 0.4, -1.5);
    ratGroup.add(ratHead);
    scene.add(ratGroup);
    stateRef.current.rat = ratGroup;
    stateRef.current.ratCell = { x: Math.floor(width / 2), z: Math.floor(height / 2) };
    stateRef.current.ratTargetPos.set(stateRef.current.ratCell.x * cellSize, 0, stateRef.current.ratCell.z * cellSize);
    ratGroup.position.copy(stateRef.current.ratTargetPos);

    const moveSpeed = 0.22;
    const turnSpeed = 0.08;
    let clock = new THREE.Clock();

    const animate = () => {
      requestAnimationFrame(animate);
      const delta = clock.getDelta();

      rocks.forEach(r => {
          r.rotation.x += delta * 1.5;
          r.rotation.y += delta * 0.8;
          r.position.y = 1.6 + Math.sin(Date.now() * 0.003) * 0.2;
      });

      if (exit) {
          exit.rotation.y += delta * 3;
          exit.position.y = 1.6 + Math.cos(Date.now() * 0.002) * 0.3;
      }

      handleRatAI(delta, cellSize);
      handlePlayerAI(camera, cellSize, moveSpeed, turnSpeed);

      const targetUpsideDown = stateRef.current.isFlipped ? Math.PI : 0;
      camera.rotation.z = THREE.MathUtils.lerp(camera.rotation.z, targetUpsideDown, 0.08);

      renderer.render(scene, camera);
    };

    const handlePlayerAI = (cam: THREE.Camera, cSize: number, mSpd: number, tSpd: number) => {
        const state = stateRef.current;
        const targetPos = state.targetPosition;

        if (state.isTurning) {
            let diff = state.targetRotation - cam.rotation.y;
            // Shortest turn logic
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;

            if (Math.abs(diff) < 0.05) {
                cam.rotation.y = state.targetRotation;
                state.isTurning = false;
                decideForwardMove();
            } else {
                cam.rotation.y += Math.sign(diff) * tSpd;
            }
        } else if (state.isMoving) {
            const dist = cam.position.distanceTo(targetPos);
            if (dist < mSpd) {
                cam.position.copy(targetPos);
                state.isMoving = false;
                decideNextPlayerAction();
            } else {
                const dir = new THREE.Vector3().subVectors(targetPos, cam.position).normalize();
                cam.position.addScaledVector(dir, mSpd);
            }

            state.rocks.forEach(rock => {
                if (cam.position.distanceTo(rock.position) < 1.5 && rock.visible) {
                    state.isFlipped = !state.isFlipped;
                    state.navMode = state.isFlipped ? 'left' : 'right';
                    onFlip(state.isFlipped);
                    rock.visible = false;
                }
            });

            if (state.exit && cam.position.distanceTo(state.exit.position) < 2) {
                init();
            }
        } else {
            decideNextPlayerAction();
        }

        function hasWall(dir: number) {
            const cell = state.maze[state.currentCell.z][state.currentCell.x];
            if (dir === 0) return cell.walls.north;
            if (dir === 1) return cell.walls.east;
            if (dir === 2) return cell.walls.south;
            if (dir === 3) return cell.walls.west;
            return true;
        }

        function decideForwardMove() {
            if (!hasWall(state.heading)) {
                if (state.heading === 0) state.currentCell.z--;
                if (state.heading === 1) state.currentCell.x++;
                if (state.heading === 2) state.currentCell.z++;
                if (state.heading === 3) state.currentCell.x--;
                
                state.targetPosition.set(state.currentCell.x * cSize, 1.6, state.currentCell.z * cSize);
                state.isMoving = true;
            } else {
                decideNextPlayerAction();
            }
        }

        function decideNextPlayerAction() {
            const h = state.heading;
            const mode = state.navMode;
            // Wall-following rule relative priorities: 
            // Right Hand Rule: [Turn Right, Go Straight, Turn Left, Turn Around]
            const relChecks = mode === 'right' ? [1, 0, 3, 2] : [3, 0, 1, 2];
            
            for (const rel of relChecks) {
                const absDir = (h + rel) % 4;
                if (!hasWall(absDir)) {
                    if (rel === 0) {
                        decideForwardMove();
                    } else {
                        state.heading = absDir;
                        state.targetRotation = getRotationForHeading(absDir);
                        state.isTurning = true;
                    }
                    return;
                }
            }
        }
    };

    const handleRatAI = (delta: number, cSize: number) => {
        const state = stateRef.current;
        if (!state.rat) return;

        const rat = state.rat;
        const targetPos = state.ratTargetPos;
        const moveSpeed = 4 * delta;

        if (state.ratIsMoving) {
            const dist = rat.position.distanceTo(targetPos);
            if (dist < moveSpeed) {
                rat.position.copy(targetPos);
                state.ratIsMoving = false;
            } else {
                const dir = new THREE.Vector3().subVectors(targetPos, rat.position).normalize();
                rat.position.addScaledVector(dir, moveSpeed);
            }
        } else {
            const h = state.ratHeading;
            const valid = [];
            const cell = state.maze[state.ratCell.z][state.ratCell.x];
            if (!cell.walls.north) valid.push(0);
            if (!cell.walls.east) valid.push(1);
            if (!cell.walls.south) valid.push(2);
            if (!cell.walls.west) valid.push(3);
            
            const choices = valid.filter(v => v !== (h + 2) % 4);
            const nextH = (choices.length > 0 ? choices[Math.floor(Math.random() * choices.length)] : valid[0]);
            
            state.ratHeading = nextH;
            if (nextH === 0) state.ratCell.z--;
            else if (nextH === 1) state.ratCell.x++;
            else if (nextH === 2) state.ratCell.z++;
            else if (nextH === 3) state.ratCell.x--;
            
            state.ratTargetPos.set(state.ratCell.x * cSize, 0, state.ratCell.z * cSize);
            state.ratIsMoving = true;
            rat.rotation.y = getRotationForHeading(nextH);
        }
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  };

  return <div ref={mountRef} className="w-full h-full" />;
};

export default MazeRenderer;
