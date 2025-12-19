// Domino Supply Component - Two fixed dominos (horizontal and vertical)

import { motion } from 'framer-motion';

interface DominoSupplyProps {
    onDragStart: (isHorizontal: boolean) => void;
    onDragEnd: (event: React.DragEvent, isHorizontal: boolean) => void;
    onDominoSelect: (isHorizontal: boolean) => void;
    selectedDomino: boolean | null; // true = horizontal, false = vertical, null = none
    cellSize: number;
}

export function DominoSupply({
    onDragStart,
    onDragEnd,
    onDominoSelect,
    selectedDomino,
    cellSize,
}: DominoSupplyProps) {
    const gap = 8;

    const createDomino = (isHorizontal: boolean) => {
        const dominoWidth = isHorizontal ? cellSize * 2 + gap : cellSize;
        const dominoHeight = isHorizontal ? cellSize : cellSize * 2 + gap;
        const isSelected = selectedDomino === isHorizontal;

        return (
            <motion.div
                className={`domino flex items-center justify-center cursor-grab active:cursor-grabbing ${isSelected ? 'domino-selected' : ''
                    }`}
                style={{
                    width: dominoWidth,
                    height: dominoHeight,
                    minWidth: dominoWidth,
                    minHeight: dominoHeight,
                }}
                draggable
                onDragStart={(e) => {
                    // Set drag data for HTML5 drag and drop
                    const event = e as unknown as React.DragEvent;
                    event.dataTransfer?.setData('dominoType', isHorizontal ? 'horizontal' : 'vertical');
                    onDragStart(isHorizontal);
                }}
                onDragEnd={(e) => onDragEnd(e as unknown as React.DragEvent, isHorizontal)}
                onClick={() => onDominoSelect(isHorizontal)}
                whileHover={{ scale: 1.05 }}
                animate={isSelected ? {
                    boxShadow: [
                        '0 0 0 4px rgba(59, 130, 246, 0.5)',
                        '0 0 20px 6px rgba(59, 130, 246, 0.8)',
                        '0 0 0 4px rgba(59, 130, 246, 0.5)',
                    ],
                } : {
                    // Reset box-shadow to default when not selected
                    boxShadow: '4px 4px 12px rgba(0, 0, 0, 0.25), -2px -2px 8px rgba(255, 255, 255, 0.1)',
                }}
                transition={isSelected ? {
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                } : {}}
            >
                <div className="flex gap-3" style={{ flexDirection: isHorizontal ? 'row' : 'column' }}>
                    <div className="domino-dot" />
                    <div className="domino-dot" />
                </div>
            </motion.div>
        );
    };

    return (
        <div className="supply-container">
            <p className="text-slate-600 text-sm font-medium mb-4 text-center">
                Drag or click to select
            </p>

            <div className="supply-area flex flex-col items-center gap-6 p-6">
                {/* Horizontal Domino */}
                <div className="flex flex-col items-center gap-2">
                    {createDomino(true)}
                    <span className="text-xs text-slate-500">Horizontal</span>
                </div>

                {/* Vertical Domino */}
                <div className="flex flex-col items-center gap-2">
                    {createDomino(false)}
                    <span className="text-xs text-slate-500">Vertical</span>
                </div>
            </div>

            {selectedDomino !== null && (
                <p className="text-blue-500 text-xs mt-3 text-center font-medium animate-pulse">
                    ✓ Click a cell to place
                </p>
            )}
        </div>
    );
}
