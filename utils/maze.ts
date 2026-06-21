
export type Cell = {
  x: number;
  z: number;
  visited: boolean;
  walls: { north: boolean; east: boolean; south: boolean; west: boolean };
};

export function generateMaze(width: number, height: number): Cell[][] {
  const grid: Cell[][] = [];
  for (let z = 0; z < height; z++) {
    const row: Cell[] = [];
    for (let x = 0; x < width; x++) {
      row.push({
        x,
        z,
        visited: false,
        walls: { north: true, east: true, south: true, west: true }
      });
    }
    grid.push(row);
  }

  const stack: Cell[] = [];
  const startCell = grid[0][0];
  startCell.visited = true;
  stack.push(startCell);

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors = getUnvisitedNeighbors(current, grid, width, height);

    if (neighbors.length > 0) {
      const { next, direction } = neighbors[Math.floor(Math.random() * neighbors.length)];
      
      // Remove walls
      if (direction === 'north') {
        current.walls.north = false;
        next.walls.south = false;
      } else if (direction === 'east') {
        current.walls.east = false;
        next.walls.west = false;
      } else if (direction === 'south') {
        current.walls.south = false;
        next.walls.north = false;
      } else if (direction === 'west') {
        current.walls.west = false;
        next.walls.east = false;
      }

      next.visited = true;
      stack.push(next);
    } else {
      stack.pop();
    }
  }

  return grid;
}

function getUnvisitedNeighbors(cell: Cell, grid: Cell[][], width: number, height: number) {
  const neighbors = [];
  const { x, z } = cell;

  // North
  if (z > 0 && !grid[z - 1][x].visited) neighbors.push({ next: grid[z - 1][x], direction: 'north' });
  // East
  if (x < width - 1 && !grid[z][x + 1].visited) neighbors.push({ next: grid[z][x + 1], direction: 'east' });
  // South
  if (z < height - 1 && !grid[z + 1][x].visited) neighbors.push({ next: grid[z + 1][x], direction: 'south' });
  // West
  if (x > 0 && !grid[z][x - 1].visited) neighbors.push({ next: grid[z][x - 1], direction: 'west' });

  return neighbors;
}
