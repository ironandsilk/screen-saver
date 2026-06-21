
import * as THREE from 'three';

export function createBrickTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Mortar
  ctx.fillStyle = '#666';
  ctx.fillRect(0, 0, 128, 128);

  // Bricks
  ctx.fillStyle = '#8B0000';
  const brickW = 60;
  const brickH = 28;
  const gutter = 4;

  for (let y = 0; y < 128; y += brickH + gutter) {
    const offset = (Math.floor(y / (brickH + gutter)) % 2) * (brickW / 2);
    for (let x = -offset; x < 128; x += brickW + gutter) {
      ctx.fillRect(x + gutter/2, y + gutter/2, brickW, brickH);
      // Detail
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.fillRect(x + gutter/2 + 2, y + gutter/2 + 2, 2, 2);
      ctx.fillStyle = '#8B0000';
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Base wood
  ctx.fillStyle = '#4A3728';
  ctx.fillRect(0, 0, 128, 128);

  // Planks
  ctx.strokeStyle = '#2A1D13';
  ctx.lineWidth = 2;
  for (let x = 0; x < 128; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();

    // Grain
    for (let i = 0; i < 20; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.02)';
        ctx.fillRect(x + Math.random()*30, Math.random()*128, 1, 10 + Math.random()*30);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createCeilingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#bbb';
  ctx.fillRect(0, 0, 64, 64);

  ctx.strokeStyle = '#999';
  ctx.lineWidth = 1;
  ctx.strokeRect(2, 2, 60, 60);

  // Pock marks
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.fillRect(Math.random() * 64, Math.random() * 64, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createBitcoinTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    
    // Tech background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, 128, 128);
    
    // Bitcoin orange circle
    ctx.strokeStyle = '#f7931a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(64, 64, 50, 0, Math.PI * 2);
    ctx.stroke();
    
    // Bitcoin symbol
    ctx.fillStyle = '#f7931a';
    ctx.font = 'bold 70px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('₿', 64, 64);
    
    // Subtle glow/grid
    ctx.strokeStyle = 'rgba(247, 147, 26, 0.2)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 128; i += 16) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
    }
    
    return new THREE.CanvasTexture(canvas);
}

export function createSmileyTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(44, 44, 6, 0, Math.PI * 2);
    ctx.arc(84, 44, 6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(64, 74, 30, 0.2, Math.PI - 0.2);
    ctx.stroke();
    
    return new THREE.CanvasTexture(canvas);
}
