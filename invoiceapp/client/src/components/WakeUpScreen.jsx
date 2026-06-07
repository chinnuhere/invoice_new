import React from 'react';
import { motion } from 'framer-motion';

export default function WakeUpScreen() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-[#6366F1] via-[#8B5CF6] to-[#A855F7] text-white z-50 p-4"
    >
      <div className="flex flex-col items-center max-w-md w-full text-center space-y-8">
        <motion.div
          animate={{
            rotate: 360,
            scale: [1, 1.08, 1],
          }}
          transition={{
            rotate: { duration: 4, repeat: Infinity, ease: "linear" },
            scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
          }}
          className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 shadow-2xl"
        >
          <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </motion.div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">Starting up...</h1>
          <p className="text-white/70 text-sm max-w-xs mx-auto">
            Our server is waking up, this takes ~30 seconds on first visit
          </p>
        </div>

        <div className="w-64 h-2 bg-white/20 rounded-full overflow-hidden relative shadow-inner">
          <motion.div
            initial={{ left: "-100%" }}
            animate={{ left: "100%" }}
            transition={{
              repeat: Infinity,
              duration: 1.5,
              ease: "linear"
            }}
            className="absolute top-0 bottom-0 w-1/2 bg-white rounded-full shadow"
          />
        </div>

        <div className="flex space-x-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -10, 0]
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.15,
                ease: "easeInOut"
              }}
              className="w-3.5 h-3.5 bg-white rounded-full shadow-md"
            />
          ))}
        </div>
      </div>

      <div className="absolute bottom-6 text-xs text-white/50">
        Built with ❤️ — Thanks for your patience
      </div>
    </motion.div>
  );
}
