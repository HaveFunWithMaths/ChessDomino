// Chess Domino - Main Application
// A puzzle demonstrating the Mutilated Chessboard Problem

import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Grid } from './components/Grid';
import { DominoSupply } from './components/DominoSupply';
import { Counter } from './components/Counter';
import { RevealOverlay } from './components/RevealOverlay';
import { useAudio } from './hooks/useAudio';
import {
  createEmptyGrid,
  placeDomino,
  removeDomino,
  countPlacedDominos,
  generateDominoId,
  resetDominoCounter,
  calculateParity,
  hasValidMoves,
  MAX_DOMINOS,
  canPlaceDomino,
} from './utils/gameLogic';

function App() {
  // Game state
  const [grid, setGrid] = useState(() => createEmptyGrid());
  const [draggedDomino, setDraggedDomino] = useState<{ isHorizontal: boolean } | null>(null);
  const [selectedDomino, setSelectedDomino] = useState<boolean | null>(null); // true=horizontal, false=vertical
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);

  // UI state
  const [showRevealButton, setShowRevealButton] = useState(false);
  const [showCheckerboard, setShowCheckerboard] = useState(false);
  const [showGhostCorners, setShowGhostCorners] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [hideDominos, setHideDominos] = useState(false);

  // Audio
  const { playThock, playError, playReveal } = useAudio();

  // Derived state
  const placedCount = useMemo(() => countPlacedDominos(grid), [grid]);
  const parity = useMemo(() => calculateParity(), []);
  const canMakeMove = useMemo(() => hasValidMoves(grid), [grid]);

  // Responsive cell size
  const [cellSize, setCellSize] = useState(80);

  useEffect(() => {
    const updateSize = () => {
      const minDimension = Math.min(window.innerWidth, window.innerHeight);
      const newSize = Math.min(80, Math.max(50, (minDimension - 200) / 5));
      setCellSize(newSize);
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Show reveal button after 2 minutes or when stuck
  useEffect(() => {
    const timer = setTimeout(() => {
      if (placedCount < MAX_DOMINOS) {
        setShowRevealButton(true);
      }
    }, 120000); // 2 minutes

    // Also show if no valid moves
    if (!canMakeMove && placedCount > 0 && placedCount < MAX_DOMINOS) {
      setShowRevealButton(true);
    }

    return () => clearTimeout(timer);
  }, [placedCount, canMakeMove]);

  // Drag handlers
  const handleDragStart = useCallback((isHorizontal: boolean) => {
    setDraggedDomino({ isHorizontal });
    setSelectedDomino(null); // Clear click selection when dragging
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedDomino(null);
    setHoveredCell(null);
  }, []);

  // Click selection for click-and-drop
  // Click a domino to select it, click the other to switch, glow stays until placed
  const handleDominoSelect = useCallback((isHorizontal: boolean) => {
    setSelectedDomino(isHorizontal);
  }, []);

  // Cell interaction handlers
  const handleCellHover = useCallback((row: number, col: number) => {
    setHoveredCell({ row, col });
  }, []);

  const handleCellLeave = useCallback(() => {
    setHoveredCell(null);
  }, []);

  const handleCellDrop = useCallback((row: number, col: number, isHorizontal: boolean) => {
    const canPlace = canPlaceDomino(grid, row, col, isHorizontal);

    if (canPlace) {
      const newGrid = placeDomino(grid, generateDominoId(), row, col, isHorizontal);
      if (newGrid) {
        setGrid(newGrid);
        playThock();
      }
    } else {
      playError();
    }

    setDraggedDomino(null);
    setHoveredCell(null);
  }, [grid, playThock, playError]);

  // Click-and-drop handler
  const handleCellClick = useCallback((row: number, col: number) => {
    if (selectedDomino === null) return;

    const canPlace = canPlaceDomino(grid, row, col, selectedDomino);

    if (canPlace) {
      const newGrid = placeDomino(grid, generateDominoId(), row, col, selectedDomino);
      if (newGrid) {
        setGrid(newGrid);
        playThock();
      }
    } else {
      playError();
    }
  }, [selectedDomino, grid, playThock, playError]);

  // Click on placed domino to remove it
  const handleDominoClick = useCallback((dominoId: string) => {
    if (!showCheckerboard) { // Only allow removal before reveal
      setGrid(prev => removeDomino(prev, dominoId));
    }
  }, [showCheckerboard]);

  // Reveal handler
  const handleReveal = useCallback(() => {
    playReveal();
    setHideDominos(true); // Hide dominos for reveal
    setShowCheckerboard(true);
    setShowGhostCorners(true);
    setSelectedDomino(null); // Clear selection

    // Show overlay after checkerboard animation
    setTimeout(() => {
      setShowOverlay(true);
    }, 800);
  }, [playReveal]);

  const handleCloseOverlay = useCallback(() => {
    setShowOverlay(false);
  }, []);

  // Reset game
  const handleReset = useCallback(() => {
    setGrid(createEmptyGrid());
    resetDominoCounter();
    setShowRevealButton(false);
    setShowCheckerboard(false);
    setShowGhostCorners(false);
    setShowOverlay(false);
    setHideDominos(false);
    setSelectedDomino(null);
    setDraggedDomino(null);
  }, []);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 gap-6">
      {/* Header */}
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl md:text-4xl font-bold text-slate-700 mb-2">
          Chess Domino
        </h1>
        <p className="text-slate-500 text-sm md:text-base">
          Fill the grid with dominos. Each covers exactly 2 squares. Fill only Vertically or Horizonatally but not diagnolly..
        </p>
      </motion.div>

      {/* Counter */}
      <Counter placed={placedCount} max={MAX_DOMINOS} />

      {/* Main Game Area */}
      <div className="flex flex-col md:flex-row items-center gap-8">
        {/* Grid */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Grid
            grid={grid}
            showCheckerboard={showCheckerboard}
            showGhostCorners={showGhostCorners}
            hideDominos={hideDominos}
            draggedDomino={draggedDomino}
            selectedDomino={selectedDomino}
            hoveredCell={hoveredCell}
            onCellHover={handleCellHover}
            onCellLeave={handleCellLeave}
            onCellDrop={handleCellDrop}
            onCellClick={handleCellClick}
            onDominoClick={handleDominoClick}
            cellSize={cellSize}
          />
        </motion.div>

        {/* Supply */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <DominoSupply
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDominoSelect={handleDominoSelect}
            selectedDomino={selectedDomino}
            cellSize={cellSize}
          />
        </motion.div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 flex-wrap justify-center">
        {/* Reveal Button */}
        <AnimatePresence>
          {showRevealButton && !showOverlay && !showCheckerboard && (
            <motion.button
              className="reveal-button"
              onClick={handleReveal}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Why is this impossible? 🤔
            </motion.button>
          )}
        </AnimatePresence>

        {/* Reset Button - Styled */}
        <motion.button
          className="reset-button"
          onClick={handleReset}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          🔄 Reset Grid
        </motion.button>

        {/* Quick reveal for testing (hidden unless stuck) */}
        {!showRevealButton && placedCount > 2 && (
          <motion.button
            className="text-slate-400 hover:text-slate-600 text-xs font-medium px-3 py-1 rounded-lg hover:bg-slate-200/30 transition-colors"
            onClick={() => setShowRevealButton(true)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
          >
            Stuck?
          </motion.button>
        )}
      </div>

      {/* Reveal Overlay */}
      <RevealOverlay
        isVisible={showOverlay}
        blackSquares={parity.blackSquares}
        whiteSquares={parity.whiteSquares}
        onClose={handleCloseOverlay}
      />
    </div>
  );
}

export default App;
