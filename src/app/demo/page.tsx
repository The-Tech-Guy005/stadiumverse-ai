"use client";

import { motion } from "framer-motion";
import { 
  Shield, 
  Activity, 
  Sliders, 
  ArrowLeft,
  Cpu,
  Car,
  Briefcase
} from "lucide-react";
import Link from "next/link";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
} as const;

const cardVariants = {
  hidden: { y: 30, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: "easeOut" },
  },
} as const;

export default function DemoPage() {
  const roles = [
    {
      title: "Organizer",
      emoji: "🏟",
      icon: Sliders,
      description: "Access the full Mission Control dashboard controlling the entire stadium.",
      buttonText: "Launch Organizer",
      href: "/dashboard/organizer?role=organizer",
      color: "from-purple-600 to-pink-500",
      glowColor: "rgba(168,85,247,0.3)"
    },
    {
      title: "Security Commander",
      emoji: "🛡",
      icon: Shield,
      description: "Monitor crowd density, active incidents, and coordinate response patrols.",
      buttonText: "Launch Security",
      href: "/dashboard/organizer?role=security",
      color: "from-red-500 to-purple-500",
      glowColor: "rgba(239,68,68,0.25)"
    },
    {
      title: "Medical Commander",
      emoji: "🚑",
      icon: Activity,
      description: "Track medical emergencies, locate cases, and monitor squad response times.",
      buttonText: "Launch Medical",
      href: "/dashboard/organizer?role=medical",
      color: "from-cyan-400 to-teal-400",
      glowColor: "rgba(6,182,212,0.25)"
    },
    {
      title: "Transport Manager",
      emoji: "🚌",
      icon: Car,
      description: "Monitor parking occupancy, traffic heatmaps, and shuttle coordinates.",
      buttonText: "Launch Transport",
      href: "/dashboard/organizer?role=transport",
      color: "from-emerald-500 to-green-400",
      glowColor: "rgba(16,185,129,0.25)"
    },
    {
      title: "Executive",
      emoji: "👔",
      icon: Briefcase,
      description: "View financial protection, AI accuracy metrics, and safety briefing status.",
      buttonText: "Launch Executive",
      href: "/dashboard/organizer?role=executive",
      color: "from-yellow-500 to-amber-500",
      glowColor: "rgba(245,158,11,0.25)"
    }
  ];

  return (
    <div className="min-h-screen bg-[#030014] text-slate-100 flex flex-col justify-between relative overflow-hidden bg-grid-pattern py-12 px-6 md:px-12">
      
      {/* Background Glowing Blobs */}
      <div className="absolute top-10 left-10 w-[300px] h-[300px] bg-purple-600/10 rounded-full blur-[100px] -z-10 animate-pulse-slow"></div>
      <div className="absolute bottom-10 right-10 w-[350px] h-[350px] bg-cyan-600/10 rounded-full blur-[100px] -z-10 animate-pulse-slow" style={{ animationDelay: "2s" }}></div>

      {/* Header Bar */}
      <div className="max-w-7xl mx-auto w-full mb-12">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-cyan-400 transition-colors font-medium text-sm group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </Link>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto w-full flex-grow flex flex-col justify-center items-center">
        
        {/* Headings */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-4 shadow-[0_4px_20px_rgba(6,182,212,0.05)]">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400 font-display">
              Simulator Entry
            </span>
          </div>

          <h1 className="font-display font-black text-4xl sm:text-5xl tracking-tight text-white mb-4">
            Choose Your Role
          </h1>
          
          <p className="text-slate-400 text-base sm:text-lg">
            Experience StadiumVerse AI from the perspective of different stakeholders.
          </p>
        </div>

        {/* Roles Grid */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 w-full max-w-7xl mb-12"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {roles.map((role) => {
            const IconComponent = role.icon;
            
            return (
              <motion.div
                key={role.title}
                variants={cardVariants}
                className="glassmorphism-card rounded-2xl p-6 flex flex-col justify-between group relative overflow-hidden h-full"
                style={{
                  boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.37), 0 0 0px 0px transparent`
                }}
                whileHover={{
                  y: -8,
                  boxShadow: `0 12px 40px 0 rgba(0, 0, 0, 0.5), 0 0 20px ${role.glowColor}`
                }}
              >
                {/* Gradient background corner on hover */}
                <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${role.color} opacity-0 group-hover:opacity-10 blur-xl transition-all duration-500`}></div>

                <div>
                  {/* Icon Section */}
                  <div className="flex items-center justify-between mb-6">
                    <div className={`p-4 rounded-xl bg-gradient-to-tr ${role.color} bg-opacity-10 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <IconComponent className="w-7 h-7 text-white" />
                    </div>
                    <span className="text-2xl" role="img" aria-label={role.title}>
                      {role.emoji}
                    </span>
                  </div>

                  {/* Role Title */}
                  <h2 className="font-display font-bold text-xl text-white mb-3 group-hover:text-cyan-300 transition-colors">
                    {role.title}
                  </h2>

                  {/* Description */}
                  <p className="text-slate-400 text-sm leading-relaxed mb-8">
                    {role.description}
                  </p>
                </div>

                {/* Navigation Button */}
                <Link
                  href={role.href}
                  className={`w-full py-3 text-center text-sm font-semibold rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:text-white group-hover:bg-gradient-to-r group-hover:${role.color} hover:border-transparent transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.15)] group-hover:shadow-[0_0_15px_${role.glowColor}]`}
                >
                  {role.buttonText}
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Footer copyright */}
      <div className="max-w-7xl mx-auto w-full text-center text-xs text-slate-600 border-t border-white/5 pt-6 mt-12">
        <span>© {new Date().getFullYear()} StadiumVerse AI. Simulated Environment.</span>
      </div>
    </div>
  );
}
