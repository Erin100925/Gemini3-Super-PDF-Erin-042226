import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface WowVisualsProps {
  effect: string;
  isActive: boolean;
  onComplete: () => void;
}

export function WowVisuals({ effect, isActive, onComplete }: WowVisualsProps) {
  React.useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 3000);
      return () => clearTimeout(timer);
    }
  }, [isActive, onComplete]);

  if (!isActive) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-black/10 backdrop-blur-[2px]"
      >
        {effect === 'Data Bloom' && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0.5, 1.2, 1], opacity: [0, 1, 0] }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="w-96 h-96 rounded-full bg-[#FF7F50]/30 shadow-[0_0_100px_#FF7F50]"
          />
        )}

        {effect === 'Matrix Rain' && (
          <div className="absolute inset-0 overflow-hidden opacity-20">
            {Array.from({ length: 20 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: -500 }}
                animate={{ y: 1000 }}
                transition={{
                  duration: Math.random() * 2 + 1,
                  repeat: Infinity,
                  ease: "linear",
                  delay: Math.random() * 2
                }}
                className="absolute text-[10px] font-mono text-green-500 whitespace-nowrap"
                style={{ left: `${i * 5}%` }}
              >
                {Array.from({ length: 50 }).map(() => String.fromCharCode(33 + Math.random() * 93)).join('\n')}
              </motion.div>
            ))}
          </div>
        )}

        {effect === 'Holographic Scan' && (
          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: '200%' }}
            transition={{ duration: 2, ease: "easeInOut" }}
            className="absolute inset-x-0 h-40 bg-gradient-to-b from-transparent via-[#FF7F50]/40 to-transparent shadow-[0_0_30px_#FF7F50]"
          />
        )}

        {effect === 'Neural Pulse' && (
          <motion.div
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 4, opacity: 0 }}
            transition={{ duration: 1.5, repeat: 2 }}
            className="w-40 h-40 rounded-full border-4 border-[#FF7F50]"
          />
        )}

        {effect === 'Typing Ghost' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0, 1, 0] }}
            transition={{ duration: 0.5, repeat: 4 }}
            className="text-4xl font-bold text-[#FF7F50]"
          >
            SYNTHESIZING...
          </motion.div>
        )}

        {effect === 'Blueprint Fade' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2 }}
            className="absolute inset-0 bg-[radial-gradient(#FF7F50_1px,transparent_1px)] [background-size:20px_20px] opacity-20"
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
