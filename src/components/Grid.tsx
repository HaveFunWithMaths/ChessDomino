// Grid Component - 4x4 grid with corners (0,0) and (3,3) removed

import { motion } from 'framer-motion';
import {
    GRID_SIZE,
    isRemovedCell,
    isWhiteCell,
    canPlaceDomino,
} from '../utils/gameLogic';

interface GridProps {
    grid: (string | null)[][];
    showCheckerboard: boolean;
    showGhostCorners: boolean;
    hideDominos: boolean;
    draggedDomino: { isHorizontal: boolean } | null;
    selectedDomino: boolean | null;
    hoveredCell: { row: number; col: number } | null;
    onCellHover: (row: number, col: number) => void;
    onCellLeave: () => void;
    onCellDrop: (row: number, col: number, isHorizontal: boolean) => void;
    onCellClick: (row: number, col: number) => void;
    onDominoClick: (dominoId: string) => void;
    cellSize: number;
}

export function Grid({
    grid,
    showCheckerboard,
    showGhostCorners,
    hideDominos,
    draggedDomino,
    selectedDomino,
    hoveredCell,
    onCellHover,
    onCellLeave,
    onCellDrop,
    onCellClick,
    onDominoClick,
    cellSize,
}: GridProps) {
    const gap = 8;

    const getCellClasses = (row: number, col: number) => {
        const isRemoved = isRemovedCell(row, col);
        const isOccupied = grid[row]?.[col] !== null && grid[row]?.[col] !== undefined;
        const isHovered = hoveredCell?.row === row && hoveredCell?.col === col;
        const activeDomino = draggedDomino || (selectedDomino !== null ? { isHorizontal: selectedDomino } : null);

        let classes = 'grid-cell relative transition-all duration-300 ';

        if (isRemoved) {
            if (showGhostCorners) {
                classes += 'ghost-corner ';
                if (showCheckerboard) {
                    classes += isWhiteCell(row, col) ? 'checkerboard-white ' : 'checkerboard-black ';
                }
            } else {
                classes += 'cell-removed ';
            }
        } else if (showCheckerboard) {
            classes += isWhiteCell(row, col) ? 'checkerboard-white ' : 'checkerboard-black ';
        }

        if (isOccupied && !isRemoved) {
            classes += 'cell-occupied ';
        }

        // Show drop zone feedback when dragging or when domino is selected
        if (activeDomino && isHovered && !isRemoved && !isOccupied) {
            const canPlace = canPlaceDomino(grid, row, col, activeDomino.isHorizontal);
            classes += canPlace ? 'drop-zone-valid ' : 'drop-zone-invalid ';
        }

        return classes;
    };

    // Get placed dominos with their positions for rendering
    const getPlacedDominos = () => {
        const dominos: Map<string, { startRow: number; startCol: number; isHorizontal: boolean }> = new Map();

        for (let row = 0; row < GRID_SIZE; row++) {
            for (let col = 0; col < GRID_SIZE; col++) {
                const dominoId = grid[row]?.[col];
                if (dominoId && !dominos.has(dominoId)) {
                    // Find if horizontal or vertical by checking adjacent cells
                    const isHorizontal = col + 1 < GRID_SIZE && grid[row][col + 1] === dominoId;
                    dominos.set(dominoId, { startRow: row, startCol: col, isHorizontal });
                }
            }
        }

        return dominos;
    };

    const placedDominos = getPlacedDominos();

    // Handle HTML5 drag over (required for drop to work)
    const handleDragOver = (e: React.DragEvent, row: number, col: number) => {
        e.preventDefault();
        if (!isRemovedCell(row, col)) {
            onCellHover(row, col);
        }
    };

    // Handle HTML5 drop
    const handleDrop = (e: React.DragEvent, row: number, col: number) => {
        e.preventDefault();
        if (isRemovedCell(row, col)) return;

        const dominoType = e.dataTransfer.getData('dominoType');
        const isHorizontal = dominoType === 'horizontal';
        onCellDrop(row, col, isHorizontal);
    };

    // Handle click for click-and-drop
    const handleCellClick = (row: number, col: number) => {
        if (isRemovedCell(row, col)) return;
        if (selectedDomino !== null) {
            onCellClick(row, col);
        }
    };

    return (
        <div className="grid-container">
            <div
                className="relative"
                style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${GRID_SIZE}, ${cellSize}px)`,
                    gridTemplateRows: `repeat(${GRID_SIZE}, ${cellSize}px)`,
                    gap: `${gap}px`,
                }}
            >
                {/* Grid Cells */}
                {Array.from({ length: GRID_SIZE }, (_, row) =>
                    Array.from({ length: GRID_SIZE }, (_, col) => (
                        <motion.div
                            key={`${row}-${col}`}
                            className={getCellClasses(row, col)}
                            style={{ width: cellSize, height: cellSize }}
                            onMouseEnter={() => !isRemovedCell(row, col) && onCellHover(row, col)}
                            onMouseLeave={onCellLeave}
                            onDragOver={(e) => handleDragOver(e as unknown as React.DragEvent, row, col)}
                            onDrop={(e) => handleDrop(e as unknown as React.DragEvent, row, col)}
                            onClick={() => handleCellClick(row, col)}
                            initial={false}
                            animate={{
                                scale: showCheckerboard ? [1, 1.02, 1] : 1,
                            }}
                            transition={{
                                duration: 0.5,
                                delay: showCheckerboard ? (row + col) * 0.05 : 0,
                            }}
                        />
                    ))
                )}

                {/* Rendered Placed Dominos - Hidden when reveal is active */}
                {!hideDominos && Array.from(placedDominos.entries()).map(([dominoId, { startRow, startCol, isHorizontal }]) => (
                    <motion.div
                        key={dominoId}
                        className="absolute domino flex items-center justify-center cursor-pointer"
                        style={{
                            width: isHorizontal ? cellSize * 2 + gap : cellSize,
                            height: isHorizontal ? cellSize : cellSize * 2 + gap,
                            left: startCol * (cellSize + gap),
                            top: startRow * (cellSize + gap),
                            borderRadius: '10px',
                        }}
                        onClick={() => onDominoClick(dominoId)}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        whileHover={{ scale: 1.02 }}
                    >
                        <div className="flex gap-3" style={{ flexDirection: isHorizontal ? 'row' : 'column' }}>
                            <div className="domino-dot" />
                            <div className="domino-dot" />
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
