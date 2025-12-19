// Counter Component - Shows dominos placed

import { motion } from 'framer-motion';

interface CounterProps {
    placed: number;
    max: number;
}

export function Counter({ placed, max }: CounterProps) {
    return (
        <motion.div
            className="counter-badge"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            key={placed}
        >
            <span className="text-slate-300">Dominos Placed: </span>
            <motion.span
                className="text-white font-bold"
                key={placed}
                initial={{ scale: 1.3 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500 }}
            >
                {placed}
            </motion.span>
            <span className="text-slate-400">/{max}</span>
        </motion.div>
    );
}
