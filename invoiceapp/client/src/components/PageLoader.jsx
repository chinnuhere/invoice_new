import React from 'react';
import { motion } from 'framer-motion';

export default function PageLoader() {
  return (
    <div className="space-y-4 w-full">
      {[1, 2, 3].map((n) => (
        <div
          key={n}
          className="relative overflow-hidden bg-slate-100/80 dark:bg-slate-800/80 rounded-xl p-6 border border-slate-200 dark:border-slate-700 h-28 flex flex-col justify-between"
        >
          <motion.div
            animate={{
              x: ['-100%', '100%']
            }}
            transition={{
              repeat: Infinity,
              duration: 1.5,
              ease: "linear"
            }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-[#6366F1]/10 dark:via-[#6366F1]/20 to-transparent"
          />

          <div className="flex justify-between items-center z-10 relative">
            <div className="h-5 w-32 bg-slate-200 dark:bg-slate-700 rounded-md"></div>
            <div className="h-6 w-20 bg-slate-200 dark:bg-slate-700 rounded-md"></div>
          </div>
          <div className="flex justify-between items-center z-10 relative">
            <div className="h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded-md"></div>
            <div className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded-md"></div>
          </div>
        </div>
      ))}
    </div>
  );
}
