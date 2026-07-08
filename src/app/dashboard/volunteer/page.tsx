"use client";

import { motion as m } from "framer-motion";
import { HeartHandshake, ArrowLeft, Construction } from "lucide-react";
import Link from "next/link";

export default function VolunteerDashboard() {
  return (
    <div className="min-h-screen bg-[#030014] text-slate-100 flex flex-col items-center justify-center relative overflow-hidden bg-grid-pattern py-12 px-6">
      
      {/* Background Glowing Blobs */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-purple-600/10 rounded-full blur-[100px] -z-10 animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-cyan-600/10 rounded-full blur-[100px] -z-10 animate-pulse-slow" style={{ animationDelay: "2s" }}></div>

      <m.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-xl w-full glassmorphism rounded-2xl border border-white/10 p-8 sm:p-12 text-center shadow-2xl relative"
      >
        {/* Decorative corner highlights */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500 to-green-400 opacity-5 blur-xl"></div>

        {/* Icon & Status Row */}
        <div className="flex justify-center mb-6">
          <div className="p-4 rounded-xl bg-gradient-to-tr from-emerald-500 to-green-400 bg-opacity-10 text-emerald-400 flex items-center justify-center shadow-lg relative">
            <HeartHandshake className="w-8 h-8" />
            <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-emerald-400 rounded-full animate-ping"></div>
            <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-emerald-400 rounded-full"></div>
          </div>
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-[10px] font-bold uppercase tracking-widest text-yellow-400 mb-6">
          <Construction className="w-3.5 h-3.5" />
          Volunteer Simulator // Milestone 2
        </div>

        {/* Coming in the next milestone text */}
        <h1 className="font-display font-black text-3xl text-white tracking-tight mb-4">
          Coming in the next milestone.
        </h1>

        <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-8">
          The Volunteer task manager—including dynamic checklist updates, crowd guide notices, and instant coordinator request channels—is scheduled for the next operational release.
        </p>

        {/* Action Button */}
        <Link
          href="/demo"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 w-full sm:w-auto bg-white/5 border border-white/10 hover:bg-white/10 text-white font-semibold rounded-xl backdrop-blur-md transition-all duration-300 hover:scale-[1.02] group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Role Selection
        </Link>
      </m.div>
    </div>
  );
}
