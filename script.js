/**
 * Perfect Maze Generator & Renderer
 * Algorithm: Recursive Backtracker
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const canvas = document.getElementById('mazeCanvas');
    const ctx = canvas.getContext('2d');
    const btnGenerate = document.getElementById('btnGenerate');
    const btnTogglePath = document.getElementById('btnTogglePath');
    const inputWidth = document.getElementById('mazeWidth');
    const inputHeight = document.getElementById('mazeHeight');
    const inputName = document.getElementById('mazeName');
    const selectStyle = document.getElementById('mazeStyle');
    const titleDisplay = document.getElementById('mazeTitleDisplay');

    // State
    let maze = [];
    let solutionPath = [];
    let showPath = false;
    let cols = 20;
    let rows = 20;
    let cellSize = 20; // Will be calculated dynamically
    const WALL_THICKNESS_RATIO = 0.2;

    // Constants
    const DEFAULT_NAME = "NTCU UAV 完美迷宮";

    // Initialize
    init();

    function init() {
        btnGenerate.addEventListener('click', generateMaze);
        btnTogglePath.addEventListener('click', togglePath);

        // Initial generation
        generateMaze();
    }

    function generateMaze() {
        // 1. Get Inputs & Validate
        const name = inputName.value.trim() || DEFAULT_NAME;
        titleDisplay.textContent = name;

        let w = parseInt(inputWidth.value);
        let h = parseInt(inputHeight.value);

        // Clamp values 20-200
        w = Math.max(20, Math.min(200, w));
        h = Math.max(20, Math.min(200, h));

        // Update inputs if clamped
        inputWidth.value = w;
        inputHeight.value = h;

        cols = w;
        rows = h;

        // 2. Setup Canvas
        // We want a fixed reasonable size for the canvas, or scale based on maze size.
        // Let's try to fit it within the container but keep aspect ratio.
        // Max canvas width/height
        const MAX_CANVAS_SIZE = 800;

        // Calculate cell size to fit
        const cellW = Math.floor(MAX_CANVAS_SIZE / cols);
        const cellH = Math.floor(MAX_CANVAS_SIZE / rows);
        cellSize = Math.min(cellW, cellH, 30); // Max cell size 30px

        // Ensure minimum visibility
        if (cellSize < 4) cellSize = 4;

        canvas.width = cols * cellSize;
        canvas.height = rows * cellSize;

        // 3. Generate Maze Data (Recursive Backtracker)
        maze = createMazeGrid(cols, rows);

        // 4. Solve Maze (Find Path)
        solutionPath = solveMaze(maze, cols, rows);

        // 5. Reset State
        showPath = false;

        // 6. Draw
        draw();
    }

    function togglePath() {
        showPath = !showPath;
        draw();
    }

    // --- Maze Algorithm ---

    function createMazeGrid(cols, rows) {
        // Initialize grid with all walls
        // cell structure: { x, y, walls: [top, right, bottom, left], visited }
        const grid = [];
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                grid.push({
                    x, y,
                    walls: [true, true, true, true], // Top, Right, Bottom, Left
                    visited: false
                });
            }
        }

        const stack = [];
        const start = grid[0];
        start.visited = true;
        stack.push(start);

        while (stack.length > 0) {
            const current = stack[stack.length - 1];
            const next = getUnvisitedNeighbor(grid, current, cols, rows);

            if (next) {
                next.visited = true;
                stack.push(next);
                removeWalls(current, next);
            } else {
                stack.pop();
            }
        }

        // Open Start (Top-Left) and End (Bottom-Right)
        // Usually "Start" is entering from left or top of (0,0)
        // "End" is leaving from right or bottom of (cols-1, rows-1)
        // For visualization, we just ensure the path exists between 0,0 and last cell.
        // But visually, let's remove the top wall of 0,0 and bottom wall of last cell
        // to indicate entrance/exit if desired. 
        // Requirement says: "Entrance Top-Left, Exit Bottom-Right".
        // We will just mark them visually. The maze logic is internal.

        return grid;
    }

    function index(x, y, cols, rows) {
        if (x < 0 || y < 0 || x >= cols || y >= rows) return -1;
        return x + y * cols;
    }

    function getUnvisitedNeighbor(grid, cell, cols, rows) {
        const neighbors = [];
        const { x, y } = cell;

        const top = grid[index(x, y - 1, cols, rows)];
        const right = grid[index(x + 1, y, cols, rows)];
        const bottom = grid[index(x, y + 1, cols, rows)];
        const left = grid[index(x - 1, y, cols, rows)];

        if (top && !top.visited) neighbors.push(top);
        if (right && !right.visited) neighbors.push(right);
        if (bottom && !bottom.visited) neighbors.push(bottom);
        if (left && !left.visited) neighbors.push(left);

        if (neighbors.length > 0) {
            const r = Math.floor(Math.random() * neighbors.length);
            return neighbors[r];
        }
        return undefined;
    }

    function removeWalls(a, b) {
        const x = a.x - b.x;
        if (x === 1) {
            a.walls[3] = false; // Left
            b.walls[1] = false; // Right
        } else if (x === -1) {
            a.walls[1] = false; // Right
            b.walls[3] = false; // Left
        }

        const y = a.y - b.y;
        if (y === 1) {
            a.walls[0] = false; // Top
            b.walls[2] = false; // Bottom
        } else if (y === -1) {
            a.walls[2] = false; // Bottom
            b.walls[0] = false; // Top
        }
    }

    function solveMaze(grid, cols, rows) {
        // BFS or DFS to find path from (0,0) to (cols-1, rows-1)
        // Since it's a perfect maze, any pathfinding works.
        // We'll use BFS for shortest path (though there's only one path).

        const start = grid[0];
        const end = grid[grid.length - 1];
        const queue = [[start]];
        const visited = new Set();
        visited.add(start);

        while (queue.length > 0) {
            const path = queue.shift();
            const current = path[path.length - 1];

            if (current === end) {
                return path;
            }

            const neighbors = getConnectedNeighbors(grid, current, cols, rows);
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    const newPath = [...path, neighbor];
                    queue.push(newPath);
                }
            }
        }
        return [];
    }

    function getConnectedNeighbors(grid, cell, cols, rows) {
        const neighbors = [];
        const { x, y, walls } = cell;

        // Top
        if (!walls[0]) {
            const n = grid[index(x, y - 1, cols, rows)];
            if (n) neighbors.push(n);
        }
        // Right
        if (!walls[1]) {
            const n = grid[index(x + 1, y, cols, rows)];
            if (n) neighbors.push(n);
        }
        // Bottom
        if (!walls[2]) {
            const n = grid[index(x, y + 1, cols, rows)];
            if (n) neighbors.push(n);
        }
        // Left
        if (!walls[3]) {
            const n = grid[index(x - 1, y, cols, rows)];
            if (n) neighbors.push(n);
        }

        return neighbors;
    }

    // --- Drawing ---

    function draw() {
        const style = selectStyle.value;

        // Clear Canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Background
        if (style === 'chalk') {
            ctx.fillStyle = '#2c3e50'; // Dark board
        } else if (style === 'bush') {
            ctx.fillStyle = '#e8f5e9'; // Light green ground
        } else {
            ctx.fillStyle = '#2c3e50'; // Dark Blue-Grey for Solid
        }
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Maze Walls
        for (const cell of maze) {
            drawCell(cell, style);
        }

        // Draw Path
        if (showPath && solutionPath.length > 0) {
            drawPath(style);
        }

        // Draw Entrance/Exit markers
        drawMarkers(style);
    }

    function drawCell(cell, style) {
        const x = cell.x * cellSize;
        const y = cell.y * cellSize;

        ctx.beginPath();

        // Set Line Style
        if (style === 'chalk') {
            ctx.strokeStyle = '#ecf0f1';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            // Add some jitter for chalk effect? 
            // Keeping it simple for performance with 200x200
        } else if (style === 'bush') {
            ctx.strokeStyle = '#2e7d32'; // Dark green
            ctx.lineWidth = cellSize * 0.4;
            ctx.lineCap = 'round';
        } else {
            ctx.strokeStyle = '#ecf0f1'; // Light Grey for Solid
            ctx.lineWidth = 2;
            ctx.lineCap = 'square';
        }

        // Draw Walls
        // To avoid double drawing walls, we can only draw Top and Left, 
        // plus Right/Bottom for boundary cells. 
        // OR just draw all active walls.

        // Optimization: For 'bush' style, thick lines might overlap weirdly.
        // Let's stick to simple line drawing for now.

        if (cell.walls[0]) { // Top
            ctx.moveTo(x, y);
            ctx.lineTo(x + cellSize, y);
        }
        if (cell.walls[1]) { // Right
            ctx.moveTo(x + cellSize, y);
            ctx.lineTo(x + cellSize, y + cellSize);
        }
        if (cell.walls[2]) { // Bottom
            ctx.moveTo(x + cellSize, y + cellSize);
            ctx.lineTo(x, y + cellSize);
        }
        if (cell.walls[3]) { // Left
            ctx.moveTo(x, y + cellSize);
            ctx.lineTo(x, y);
        }

        ctx.stroke();
    }

    function drawPath(style) {
        ctx.beginPath();

        if (style === 'chalk') {
            ctx.strokeStyle = '#e74c3c'; // Red chalk
            ctx.lineWidth = 3;
        } else if (style === 'bush') {
            ctx.strokeStyle = '#ffeb3b'; // Yellow path
            ctx.lineWidth = cellSize * 0.3;
        } else {
            ctx.strokeStyle = '#ff0000';
            ctx.lineWidth = cellSize * 0.3;
        }

        // Move to center of start cell
        if (solutionPath.length > 0) {
            const start = solutionPath[0];
            ctx.moveTo(start.x * cellSize + cellSize / 2, start.y * cellSize + cellSize / 2);

            for (let i = 1; i < solutionPath.length; i++) {
                const cell = solutionPath[i];
                ctx.lineTo(cell.x * cellSize + cellSize / 2, cell.y * cellSize + cellSize / 2);
            }
        }

        ctx.stroke();
    }

    function drawMarkers(style) {
        // Entrance (Top-Left) - Green Triangle pointing right
        ctx.fillStyle = '#00ff00'; // Green
        ctx.beginPath();
        const startX = cellSize / 2;
        const startY = cellSize / 2;
        const size = cellSize / 3;

        // Triangle pointing right
        ctx.moveTo(startX - size, startY - size);
        ctx.lineTo(startX + size, startY);
        ctx.lineTo(startX - size, startY + size);
        ctx.closePath();
        ctx.fill();

        // Exit (Bottom-Right) - Red Square
        ctx.fillStyle = '#ff0000'; // Red
        const lastX = (cols - 1) * cellSize + cellSize / 2;
        const lastY = (rows - 1) * cellSize + cellSize / 2;
        const squareSize = cellSize / 2.5;

        ctx.fillRect(lastX - squareSize, lastY - squareSize, squareSize * 2, squareSize * 2);
    }
});
