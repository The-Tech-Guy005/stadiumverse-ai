"use client";

import { motion } from "framer-motion";
import { 
  Users, 
  Compass, 
  ShieldAlert, 
  HandHelping, 
  Smile, 
  Layers, 
  ArrowUpRight 
} from "lucide-react";

export default function Features() {
  const features = [
    {
      title: "Crowd Intelligence",
      description: "Analyze fan distribution, predict bottlenecks at entry gates, and dynamic flow routing in real-time to avoid congestion.",
      icon: Users,
      color: "from-cyan-400 to-blue-500",
      glowColor: "rgba(6,182,212,0.15)",
      badge: "Real-time Density"
    },
    {
      title: "Navigation AI",
      description: "Direct fans, security teams, and emergency responders through dynamic pathways designed to avoid bottlenecks.",
      icon: Compass,
      color: "from-blue-400 to-indigo-500",
      glowColor: "rgba(59,130,246,0.15)",
      badge: "Dynamic Routing"
    },
    {
      title: "Emergency AI",
      description: "Instantly detect anomalies (slip-and-falls, fires, safety issues) and automate responder dispatches within seconds.",
      icon: ShieldAlert,
      color: "from-red-400 to-purple-500",
      glowColor: "rgba(239,68,68,0.15)",
      badge: "Safety Automations"
    },
    {
      title: "Volunteer Copilot",
      description: "Empower volunteers with automated task distribution, checklist updates, and direct notifications for immediate assistance.",
      icon: HandHelping,
      color: "from-emerald-400 to-teal-500",
      glowColor: "rgba(16,185,129,0.15)",
      badge: "Staff Coordination"
    },
    {
      title: "Fan Assistant",
      description: "Interactive AI agent answering queries on parking, seating, catering orders, and personalized event schedules.",
      icon: Smile,
      color: "from-yellow-400 to-orange-500",
      glowColor: "rgba(234,179,8,0.15)",
      badge: "Fan Experience"
    },
    {
      title: "Digital Twin",
      description: "Full real-time 3D simulation of stadium load, weather conditions, utilities, and emergency statuses.",
      icon: Layers,
      color: "from-purple-400 to-pink-500",
      glowColor: "rgba(168,85,247,0.15)",
      badge: "3D Virtualization"
    }
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { y: 40, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  } as const;

  return (
    <section id="features" className="py-24 relative bg-[#030014]">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-cyan-600/5 rounded-full blur-[120px] -z-10"></div>
      
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="inline-block px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-cyan-400 uppercase tracking-widest mb-4"
          >
            Capabilities
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-display font-bold text-4xl md:text-5xl text-white tracking-tight mb-6"
          >
            Operational Powerhouses
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-slate-400 text-lg leading-relaxed"
          >
            Six foundational components tailored to synchronize every stakeholder, resource, and physical space in the stadium environment.
          </motion.p>
        </div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {features.map((feat, idx) => {
            const IconComponent = feat.icon;
            return (
              <motion.div
                key={feat.title}
                variants={cardVariants}
                className="glassmorphism-card group relative p-8 rounded-2xl overflow-hidden flex flex-col justify-between"
                style={{
                  boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.37), 0 0 0px 0px transparent`
                }}
                whileHover={{
                  y: -5,
                  boxShadow: `0 12px 40px 0 rgba(0,0,0,0.5), 0 0 20px ${feat.glowColor}`,
                }}
              >
                {/* Neon glow hover gradient corner */}
                <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${feat.color} opacity-0 group-hover:opacity-10 blur-xl transition-all duration-500`}></div>

                <div>
                  {/* Badge & Icon Row */}
                  <div className="flex items-center justify-between mb-6">
                    <div className={`p-3 rounded-xl bg-gradient-to-tr ${feat.color} bg-opacity-10 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 bg-white/5 border border-white/5 px-2.5 py-1 rounded-full">
                      {feat.badge}
                    </span>
                  </div>

                  {/* Heading */}
                  <h3 className="font-display font-bold text-xl text-white mb-3 group-hover:text-cyan-300 transition-colors">
                    {feat.title}
                  </h3>

                  {/* Description */}
                  <p className="text-slate-400 text-sm leading-relaxed mb-6">
                    {feat.description}
                  </p>
                </div>

                {/* Learn More link */}
                <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 group-hover:text-cyan-300 transition-colors cursor-pointer mt-auto">
                  <span>Explore Module</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
