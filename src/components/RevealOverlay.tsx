// Reveal Overlay Component - The mathematical epiphany with mutilated checkerboard visual

import { motion, AnimatePresence } from 'framer-motion';

interface RevealOverlayProps {
    isVisible: boolean;
    blackSquares: number;
    whiteSquares: number;
    onClose: () => void;
}

// Mini checkerboard component showing the mutilated board
function MiniCheckerboard() {
    const cells = [];
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            const isRemoved = (row === 0 && col === 0) || (row === 3 && col === 3);
            const isWhite = (row + col) % 2 === 0;

            cells.push(
                <motion.div
                    key={`${row}-${col}`}
                    className={`w-8 h-8 rounded-sm ${isRemoved
                            ? 'border-2 border-dashed border-red-500 bg-transparent'
                            : isWhite
                                ? 'bg-slate-100'
                                : 'bg-slate-900'
                        }`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3 + (row + col) * 0.05 }}
                >
                    {isRemoved && (
                        <span className="flex items-center justify-center h-full text-red-500 font-bold text-lg">✗</span>
                    )}
                </motion.div>
            );
        }
    }

    return (
        <div className="grid grid-cols-4 gap-1 p-2 bg-slate-700 rounded-lg">
            {cells}
        </div>
    );
}

export function RevealOverlay({
    isVisible,
    blackSquares,
    whiteSquares,
    onClose,
}: RevealOverlayProps) {
    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    className="reveal-overlay fixed inset-0 flex items-center justify-center z-50 p-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <motion.div
                        className="stat-card max-w-lg w-full text-center overflow-y-auto max-h-[90vh]"
                        initial={{ scale: 0.8, y: 50 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0.8, y: 50 }}
                        transition={{ type: 'spring', damping: 20 }}
                    >
                        {/* Title */}
                        <motion.h2
                            className="text-2xl font-bold text-white mb-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 }}
                        >
                            The Mathematical Truth
                        </motion.h2>

                        {/* Mutilated Checkerboard Visual */}
                        <motion.div
                            className="flex justify-center mb-4"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 }}
                        >
                            <MiniCheckerboard />
                        </motion.div>

                        <motion.p
                            className="text-slate-400 text-xs mb-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                        >
                            The Mutilated Checkerboard
                        </motion.p>

                        {/* Statistics */}
                        <motion.div
                            className="grid grid-cols-2 gap-4 mb-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                        >
                            <div className="bg-slate-800 rounded-xl p-4">
                                <div className="w-6 h-6 bg-slate-900 rounded-lg mx-auto mb-2 border-2 border-slate-600" />
                                <p className="text-slate-400 text-sm">Black Squares</p>
                                <p className="text-3xl font-bold text-white">{blackSquares}</p>
                            </div>
                            <div className="bg-slate-800 rounded-xl p-4">
                                <div className="w-6 h-6 bg-slate-100 rounded-lg mx-auto mb-2 border-2 border-slate-300" />
                                <p className="text-slate-400 text-sm">White Squares</p>
                                <p className="text-3xl font-bold text-white">{whiteSquares}</p>
                            </div>
                        </motion.div>

                        {/* Domino Requirement */}
                        <motion.div
                            className="bg-slate-700/50 rounded-xl p-3 mb-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7 }}
                        >
                            <p className="text-slate-300 text-sm mb-2">Each Domino Covers</p>
                            <div className="flex items-center justify-center gap-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-5 h-5 bg-slate-900 rounded border border-slate-600" />
                                    <span className="text-white font-semibold">1 Black</span>
                                </div>
                                <span className="text-slate-400">+</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-5 h-5 bg-slate-100 rounded border border-slate-300" />
                                    <span className="text-white font-semibold">1 White</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Explanation */}
                        <motion.div
                            className="mb-4 space-y-1"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                        >
                            <p className="text-slate-300 text-sm">
                                We removed <strong className="text-red-400">two white squares</strong> (corners).
                            </p>
                            <p className="text-slate-300 text-sm">
                                Now: <strong className="text-yellow-400">8 black</strong> vs <strong className="text-yellow-400">6 white</strong>
                            </p>
                            <p className="text-slate-300 text-sm">
                                Each domino needs <strong>exactly 1 of each</strong>!
                            </p>
                        </motion.div>

                        {/* Conclusion */}
                        <motion.div
                            className="border-t border-slate-600 pt-4 mb-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1 }}
                        >
                            <p className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                                "Math always wins. Invariance is key."
                            </p>
                        </motion.div>

                        {/* Close Button */}
                        <motion.button
                            className="reveal-button"
                            onClick={onClose}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.2 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            I understand now ✓
                        </motion.button>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
