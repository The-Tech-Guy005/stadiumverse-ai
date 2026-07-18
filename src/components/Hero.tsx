"use client";

import { motion } from "framer-motion";
import { ArrowRight, Play, Cpu, ShieldAlert, Users } from "lucide-react";
import Link from "next/link";

export default function Hero() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  } as const;

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  } as const;

  return (
    <section
      id="home"
      className="relative min-h-screen pt-28 pb-16 md:pb-24 flex items-center justify-center overflow-hidden bg-grid-pattern"
    >
      {/* Background Glowing Blobs */}
      <div className="absolute top-1/4 left-1/4 w-[350px] md:w-[500px] h-[350px] md:h-[500px] bg-purple-600/10 rounded-full blur-[100px] md:blur-[130px] -z-10 animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[300px] md:w-[450px] h-[300px] md:h-[450px] bg-cyan-600/10 rounded-full blur-[100px] md:blur-[130px] -z-10 animate-pulse-slow" style={{ animationDelay: "2s" }}></div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center z-10">
        
        {/* Left Side: Hero Info */}
        <motion.div
          className="lg:col-span-7 flex flex-col justify-center text-left"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-6 shadow-[0_4px_20px_rgba(6,182,212,0.05)]"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
            </span>
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400 font-display">
              Enterprise AI Solution
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="font-display font-black text-5xl sm:text-6xl md:text-7xl tracking-tight leading-[1.05] mb-4 text-white"
          >
            StadiumVerse{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-[length:200%_auto] animate-pulse-slow">
              AI
            </span>
          </motion.h1>

          {/* Tagline */}
          <motion.h2
            variants={itemVariants}
            className="font-display font-semibold text-lg sm:text-xl md:text-2xl text-purple-300 tracking-wide mb-6"
          >
            The World&apos;s First AI Chief Operating Officer
          </motion.h2>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="text-slate-400 text-base md:text-lg leading-relaxed max-w-xl mb-8"
          >
            An intelligent platform that coordinates fans, security teams, volunteers, medical staff and organizers through one AI-powered operating system. Maximize revenue, minimize incident response times, and elevate event safety.
          </motion.p>

          {/* Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap gap-4 items-center"
          >
            {/* Launch Demo button */}
            <Link
              href="/demo"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-semibold rounded-xl shadow-[0_0_30px_rgba(6,182,212,0.25)] hover:shadow-[0_0_35px_rgba(168,85,247,0.4)] hover:scale-[1.02] transition-all duration-300 group"
            >
              🚀 Launch Mission Control
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* Learn More button */}
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 text-white font-semibold rounded-xl backdrop-blur-md shadow-[0_4px_30px_rgba(0,0,0,0.2)] hover:scale-[1.02] transition-all duration-300 group"
            >
              Learn More
            </a>
          </motion.div>

          {/* Key Quick Stats */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-3 gap-6 pt-12 border-t border-white/5 mt-12 max-w-lg"
          >
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white font-display">99.8%</div>
              <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">Uptime Reliability</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-cyan-400 font-display">-40%</div>
              <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">Response Time</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-purple-400 font-display">80k+</div>
              <div className="text-xs text-slate-500 uppercase tracking-widest mt-1">Concur. Users</div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Side: Futuristic 3D CSS Stadium Illustration */}
        <motion.div
          className="lg:col-span-5 relative w-full aspect-square flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          {/* Main Container with 3D Perspective and Floating Animation */}
          <div className="relative w-[340px] sm:w-[420px] md:w-[450px] aspect-square flex items-center justify-center animate-float">
            
            {/* Holographic light projector base grid */}
            <div className="absolute w-[280px] h-[280px] rounded-full border border-cyan-500/20 bg-gradient-to-t from-cyan-500/5 to-transparent blur-[2px] transform -rotate-x-60 scale-y-50"></div>

            {/* Stadium Layer Stack */}
            <div
              className="relative w-[320px] h-[200px] flex items-center justify-center"
              style={{
                transform: "perspective(1000px) rotateX(60deg) rotateZ(-30deg)",
                transformStyle: "preserve-3d",
              }}
            >
              {/* Layer 1: Ground Overlay/Shadow */}
              <div 
                className="absolute w-[300px] h-[180px] rounded-[50%] bg-purple-950/40 blur-[10px]"
                style={{ transform: "translateZ(-20px)" }}
              ></div>

              {/* Layer 2: Pitch Level (Z = 0) */}
              <div 
                className="absolute w-[240px] h-[130px] rounded-[50%] bg-gradient-to-tr from-[#022c22] via-[#047857] to-[#022c22] border-[2px] border-emerald-400/80 shadow-[0_0_30px_rgba(16,185,129,0.3)] overflow-hidden flex items-center justify-center"
                style={{ transform: "translateZ(0px)" }}
              >
                {/* Field markings (elliptical) */}
                <div className="w-[90%] h-[90%] rounded-[50%] border border-white/20 flex items-center justify-center">
                  <div className="w-[50%] h-[100%] border-r border-white/20"></div>
                  <div className="absolute w-[40px] h-[40px] rounded-full border border-white/20"></div>
                </div>
              </div>

              {/* Layer 3: Seating Bowl Tier 1 (Z = 20px) */}
              <div
                className="absolute w-[275px] h-[155px] rounded-[50%] border-[3px] border-purple-500/20 bg-purple-950/20 backdrop-blur-[2px] shadow-[inset_0_0_20px_rgba(168,85,247,0.3)]"
                style={{ transform: "translateZ(20px)" }}
              >
                {/* Section slices */}
                <div className="absolute inset-0 rounded-[50%] border border-dashed border-purple-400/30"></div>
              </div>

              {/* Layer 4: Seating Bowl Tier 2 (Z = 45px) */}
              <div
                className="absolute w-[305px] h-[180px] rounded-[50%] border-[2px] border-cyan-400/30 bg-indigo-950/20 backdrop-blur-[2px] shadow-[inset_0_0_30px_rgba(6,182,212,0.2)]"
                style={{ transform: "translateZ(45px)" }}
              >
                <div className="absolute inset-0 rounded-[50%] border border-dashed border-cyan-400/40"></div>
              </div>

              {/* Layer 5: Glowing Roof Canopy Ring (Z = 75px) */}
              <div
                className="absolute w-[310px] h-[185px] rounded-[50%] border-[4px] border-t-cyan-400 border-l-purple-500 border-r-purple-500 border-b-cyan-400/30 bg-transparent shadow-[0_0_40px_rgba(6,182,212,0.4),inset_0_0_30px_rgba(168,85,247,0.3)]"
                style={{ transform: "translateZ(75px)" }}
              >
                {/* Dynamic light segments on the roof canopy */}
                <div className="absolute top-[10%] left-[20%] w-[10px] h-[10px] bg-cyan-400 rounded-full animate-ping"></div>
                <div className="absolute bottom-[20%] right-[15%] w-[8px] h-[8px] bg-purple-400 rounded-full animate-ping" style={{ animationDelay: "1s" }}></div>
              </div>

              {/* Layer 6: Dynamic Scanner Rings (Z = 110px) */}
              <div
                className="absolute w-[220px] h-[120px] rounded-[50%] border border-dashed border-cyan-400/60 animate-spin-slow"
                style={{ transform: "translateZ(110px)" }}
              ></div>

              {/* Vertically Standing Light Beams (Spotlights) */}
              {/* To make these stand vertical, they are rotated back along X */}
              <div 
                className="absolute w-[4px] h-[120px] bg-gradient-to-t from-cyan-500 to-transparent opacity-80 blur-[1px]"
                style={{ 
                  transform: "translateZ(0px) rotateX(-90deg)",
                  left: "120px",
                  top: "40px"
                }}
              ></div>
              <div 
                className="absolute w-[4px] h-[140px] bg-gradient-to-t from-purple-500 to-transparent opacity-60 blur-[1px]"
                style={{ 
                  transform: "translateZ(0px) rotateX(-90deg)",
                  left: "200px",
                  top: "60px"
                }}
              ></div>
              <div 
                className="absolute w-[3px] h-[100px] bg-gradient-to-t from-emerald-500 to-transparent opacity-50 blur-[1px]"
                style={{ 
                  transform: "translateZ(0px) rotateX(-90deg)",
                  left: "160px",
                  top: "100px"
                }}
              ></div>
            </div>

            {/* Float HUD Overlays (2D elements overlaying the stadium model) */}
            <div className="absolute top-10 left-4 glassmorphism px-3 py-2 rounded-xl flex items-center gap-2 border-l-[3px] border-l-cyan-400 shadow-xl">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-display">AI System Status</span>
                <span className="text-[11px] text-white font-bold font-mono">STAD-ACTIVE // OPTIMAL</span>
              </div>
            </div>

            <div className="absolute bottom-6 right-0 glassmorphism px-3 py-2 rounded-xl flex items-center gap-2 border-l-[3px] border-l-purple-500 shadow-xl">
              <ShieldAlert className="w-4 h-4 text-purple-400" />
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-display">Safety Patrols</span>
                <span className="text-[11px] text-white font-bold font-mono">DISPATCH: 100% CVRG</span>
              </div>
            </div>

            <div className="absolute top-2/3 left-0 glassmorphism px-3 py-2 rounded-xl flex items-center gap-2 border-l-[3px] border-l-emerald-400 shadow-xl">
              <Users className="w-4 h-4 text-emerald-400" />
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold font-display">Crowd Capacity</span>
                <span className="text-[11px] text-white font-bold font-mono">68,432 / ACTIVE</span>
              </div>
            </div>

            {/* Decorative holographic nodes floating around */}
            <div className="absolute top-1/4 right-[10%] w-3 h-3 rounded-full bg-cyan-400/80 animate-ping"></div>
            <div className="absolute top-1/4 right-[10%] w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,1)]"></div>

            <div className="absolute bottom-1/3 left-[15%] w-3 h-3 rounded-full bg-purple-400/80 animate-ping" style={{ animationDelay: "1.5s" }}></div>
            <div className="absolute bottom-1/3 left-[15%] w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_10px_rgba(168,85,247,1)]"></div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
