// Game types and logic for The Broken Grid puzzle

export interface Position {
    row: number;
    col: number;
}

export interface Domino {
    id: string;
    position: Position | null; // null if not placed
    isHorizontal: boolean;
}

export interface GridState {
    cells: (string | null)[][]; // domino id or null for empty, undefined for removed cells
    placedDominos: Map<string, Domino>;
}

// Removed corners: (0,0) and (3,3) - both are "white" squares on a checkerboard
export const REMOVED_CELLS: Position[] = [
    { row: 0, col: 0 },
    { row: 3, col: 3 },
];

export const GRID_SIZE = 4;
export const TOTAL_CELLS = GRID_SIZE * GRID_SIZE - REMOVED_CELLS.length; // 14 cells
export const MAX_DOMINOS = 7; // theoretically need 7 dominos to fill 14 cells

// Check if a cell is one of the removed corners
export function isRemovedCell(row: number, col: number): boolean {
    return REMOVED_CELLS.some(cell => cell.row === row && cell.col === col);
}

// Get checkerboard color (true = white, false = black)
// Using standard chess convention: (0,0) is a1 which is dark/black
// But for visual clarity, let's say white = (row + col) is even
export function isWhiteCell(row: number, col: number): boolean {
    return (row + col) % 2 === 0;
}

// Create initial empty grid
export function createEmptyGrid(): (string | null)[][] {
    const grid: (string | null)[][] = [];
    for (let row = 0; row < GRID_SIZE; row++) {
        grid[row] = [];
        for (let col = 0; col < GRID_SIZE; col++) {
            grid[row][col] = isRemovedCell(row, col) ? undefined as unknown as null : null;
        }
    }
    return grid;
}

// Check if a position is valid (within bounds and not removed)
export function isValidCell(row: number, col: number): boolean {
    return (
        row >= 0 &&
        row < GRID_SIZE &&
        col >= 0 &&
        col < GRID_SIZE &&
        !isRemovedCell(row, col)
    );
}

// Check if a domino can be placed at a position
export function canPlaceDomino(
    grid: (string | null)[][],
    row: number,
    col: number,
    isHorizontal: boolean
): boolean {
    const secondRow = isHorizontal ? row : row + 1;
    const secondCol = isHorizontal ? col + 1 : col;

    // Check both cells are valid and empty
    return (
        isValidCell(row, col) &&
        isValidCell(secondRow, secondCol) &&
        grid[row][col] === null &&
        grid[secondRow][secondCol] === null
    );
}

// Place a domino on the grid
export function placeDomino(
    grid: (string | null)[][],
    dominoId: string,
    row: number,
    col: number,
    isHorizontal: boolean
): (string | null)[][] | null {
    if (!canPlaceDomino(grid, row, col, isHorizontal)) {
        return null;
    }

    const newGrid = grid.map(r => [...r]);
    const secondRow = isHorizontal ? row : row + 1;
    const secondCol = isHorizontal ? col + 1 : col;

    newGrid[row][col] = dominoId;
    newGrid[secondRow][secondCol] = dominoId;

    return newGrid;
}

// Remove a domino from the grid
export function removeDomino(
    grid: (string | null)[][],
    dominoId: string
): (string | null)[][] {
    return grid.map(row =>
        row.map(cell => (cell === dominoId ? null : cell))
    );
}

// Count placed dominos
export function countPlacedDominos(grid: (string | null)[][]): number {
    const uniqueIds = new Set<string>();
    for (const row of grid) {
        for (const cell of row) {
            if (cell !== null && cell !== undefined) {
                uniqueIds.add(cell);
            }
        }
    }
    return uniqueIds.size;
}

// Get domino position from grid by ID
export function getDominoPositionFromGrid(
    grid: (string | null)[][],
    dominoId: string
): { position: Position; isHorizontal: boolean } | null {
    let firstCell: Position | null = null;
    let secondCell: Position | null = null;

    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (grid[row][col] === dominoId) {
                if (!firstCell) {
                    firstCell = { row, col };
                } else {
                    secondCell = { row, col };
                }
            }
        }
    }

    if (!firstCell || !secondCell) return null;

    const isHorizontal = firstCell.row === secondCell.row;
    const position = {
        row: Math.min(firstCell.row, secondCell.row),
        col: Math.min(firstCell.col, secondCell.col),
    };

    return { position, isHorizontal };
}

// Generate unique ID for new dominos
let dominoCounter = 0;
export function generateDominoId(): string {
    return `domino-${++dominoCounter}`;
}

// Reset counter (useful for game reset)
export function resetDominoCounter(): void {
    dominoCounter = 0;
}

// Calculate statistics for the reveal
export function calculateParity(): { blackSquares: number; whiteSquares: number } {
    let blackSquares = 0;
    let whiteSquares = 0;

    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (!isRemovedCell(row, col)) {
                if (isWhiteCell(row, col)) {
                    whiteSquares++;
                } else {
                    blackSquares++;
                }
            }
        }
    }

    return { blackSquares, whiteSquares };
}

// Get all empty cells (for checking if user is stuck)
export function getEmptyCells(grid: (string | null)[][]): Position[] {
    const emptyCells: Position[] = [];
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (isValidCell(row, col) && grid[row][col] === null) {
                emptyCells.push({ row, col });
            }
        }
    }
    return emptyCells;
}

// Check if user has any valid moves left
export function hasValidMoves(grid: (string | null)[][]): boolean {
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            if (canPlaceDomino(grid, row, col, true) || canPlaceDomino(grid, row, col, false)) {
                return true;
            }
        }
    }
    return false;
}
