import React from 'react';
import { motion } from 'framer-motion';
import { Zap, BarChart3, Send } from 'lucide-react';

export default function AuthLayoutLeft() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="hidden lg:flex lg:w-3/5 min-h-screen bg-gradient-to-br from-[#6366F1] to-[#4F46E5] p-12 flex-col justify-between relative overflow-hidden text-white select-none">
      <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-indigo-300/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

      <div className="flex items-center space-x-3 z-10">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg text-primary">
          <svg className="w-6 h-6 text-[#6366F1]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <span className="text-2xl font-bold tracking-tight">InvoiceApp</span>
      </div>

      <div className="my-auto z-10 max-w-lg space-y-12">
        <div className="space-y-6">
          <h2 className="text-4xl font-extrabold leading-tight">
            The easiest way to invoice clients.
          </h2>
          <p className="text-indigo-100 text-lg leading-relaxed">
            Beautifully design, track, and manage all your invoices in real time. Perfect for freelancers, small businesses, and agencies.
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-4"
        >
          <motion.div
            variants={itemVariants}
            className="flex items-center space-x-4 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 hover:bg-white/15 transition-all shadow-md"
          >
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <Zap className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Create invoices in seconds</h3>
              <p className="text-xs text-indigo-100">Simple, sleek builder with instant PDF downloads.</p>
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="flex items-center space-x-4 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 hover:bg-white/15 transition-all shadow-md"
          >
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <BarChart3 className="w-6 h-6 text-green-300" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Track payments easily</h3>
              <p className="text-xs text-indigo-100">Real-time status tracking with instant paid indicators.</p>
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="flex items-center space-x-4 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 hover:bg-white/15 transition-all shadow-md"
          >
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <Send className="w-6 h-6 text-blue-300" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Send via email or WhatsApp</h3>
              <p className="text-xs text-indigo-100">Share clickable invoices directly with your customers.</p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <div className="text-xs text-indigo-200 z-10">
        © 2026 InvoiceApp. All rights reserved.
      </div>
    </div>
  );
}
