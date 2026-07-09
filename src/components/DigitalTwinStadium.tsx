"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  Shield, 
  Activity, 
  Car, 
  Utensils, 
  MapPin 
} from "lucide-react";

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  zone: "concourse" | "parking" | "food" | "gateB" | "gateC";
}

interface DigitalTwinStadiumProps {
  emergencyActive: boolean;
  selectedEntity: string | null;
  onSelectEntity: (name: string, type: "gate" | "station" | "general") => void;
  simStage?: string;
  simSeconds?: number;
}

export default function DigitalTwinStadium({
  emergencyActive,
  selectedEntity,
  onSelectEntity,
  simStage = "idle",
  simSeconds = 0
}: DigitalTwinStadiumProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const containerRef = useRef<SVGSVGElement | null>(null);

  // Dynamic unit positions coordinates based on simulation stage
  let secX = 130;
  let secY = 175;
  if (simStage === "stage3" || simStage === "stage4" || simStage === "stage5" || simStage === "stage6") {
    secX = 440;
    secY = 175;
  }

  let volX = 250;
  let volY = 55;
  if (simStage === "stage4" || simStage === "stage5" || simStage === "stage6") {
    volX = 250;
    volY = 295;
  }

  // Initialize particles once on mount
  useEffect(() => {
    const initialParticles: Particle[] = [];
    
    // Concourse particles (wander inside stadium ring)
    for (let i = 0; i < 20; i++) {
      initialParticles.push({
        id: i,
        x: 150 + Math.random() * 200,
        y: 110 + Math.random() * 130,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        zone: "concourse"
      });
    }

    // Parking particles (wander outside on the left inside the box [10, 95] x [10, 80])
    for (let i = 20; i < 35; i++) {
      initialParticles.push({
        id: i,
        x: 15 + Math.random() * 70,
        y: 15 + Math.random() * 55,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        zone: "parking"
      });
    }

    // Food Court particles (top-right plaza)
    for (let i = 35; i < 45; i++) {
      initialParticles.push({
        id: i,
        x: 320 + Math.random() * 60,
        y: 80 + Math.random() * 60,
        vx: (Math.random() - 0.5) * 1.0,
        vy: (Math.random() - 0.5) * 1.0,
        zone: "food"
      });
    }

    // Gate queues (initially distributed, then cluster on emergency)
    for (let i = 45; i < 55; i++) {
      initialParticles.push({
        id: i,
        x: 230 + Math.random() * 40,
        y: 270 + Math.random() * 30,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        zone: Math.random() > 0.5 ? "gateB" : "gateC"
      });
    }

    setParticles(initialParticles);
  }, []);

  // Particle Physics and Drift Simulation Loop
  useEffect(() => {
    if (particles.length === 0) return;

    const interval = setInterval(() => {
      setParticles((prevParticles) =>
        prevParticles.map((p) => {
          let vx = p.vx;
          let vy = p.vy;
          let x = p.x;
          let y = p.y;

          // If emergency active, apply gravitational pull towards Gate B and Gate C
          if (emergencyActive) {
            let targetX = 250;
            let targetY = 175;

            if (p.zone === "gateB" || p.zone === "concourse") {
              // Pull towards Gate B (East)
              targetX = 420;
              targetY = 175;
            } else if (p.zone === "gateC" || p.zone === "parking") {
              // Pull towards Gate C (South)
              targetX = 250;
              targetY = 285;
            }

            const dx = targetX - x;
            const dy = targetY - y;
            
            // Accelerate slightly towards target
            vx += dx * 0.006;
            vy += dy * 0.006;

            // Cap max speed to keep movement natural
            const speed = Math.sqrt(vx * vx + vy * vy);
            const maxSpeed = 1.6;
            if (speed > maxSpeed) {
              vx = (vx / speed) * maxSpeed;
              vy = (vy / speed) * maxSpeed;
            }
          }

          // Move
          x += vx;
          y += vy;

          // Boundary constraints based on zones (bouncing box physics)
          if (p.zone === "parking") {
            // Parking box limits
            if (x < 10 || x > 95) vx = -vx;
            if (y < 10 || y > 80) vy = -vy;
          } else if (p.zone === "food") {
            // Top right region
            if (x < 300 || x > 430) vx = -vx;
            if (y < 60 || y > 150) vy = -vy;
          } else {
            // Main concourse and gates area
            // Clamp to total screen boundaries
            if (x < 30 || x > 470) vx = -vx;
            if (y < 30 || y > 320) vy = -vy;

            // Simple collision with inner pitch field (x: 180-320, y: 120-230)
            if (x > 180 && x < 320 && y > 120 && y < 230) {
              // Bounce away
              if (Math.abs(x - 250) > Math.abs(y - 175)) {
                vx = -vx;
              } else {
                vy = -vy;
              }
              x += vx * 2;
              y += vy * 2;
            }
          }

          // Add a minor brownian drift (random noise) to keep movement organic
          vx += (Math.random() - 0.5) * 0.2;
          vy += (Math.random() - 0.5) * 0.2;

          return { ...p, x, y, vx, vy };
        })
      );
    }, 40); // ~25 FPS

    return () => clearInterval(interval);
  }, [particles.length, emergencyActive]);

  // Color mappings for Gate Statuses based on Emergency State
  const getGateColor = (gate: string) => {
    if (simStage === "stage2" || simStage === "stage3") {
      if (gate === "Gate B") return "stroke-red-500 fill-red-500/20 filter drop-shadow-[0_0_12px_rgba(239,68,68,0.8)] animate-pulse";
    }
    if (simStage === "stage4") {
      if (gate === "Gate B") return "stroke-amber-500 fill-amber-500/15 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]";
      if (gate === "Gate C") return "stroke-cyan-400 fill-cyan-400/15 filter drop-shadow-[0_0_10px_rgba(6,182,212,0.6)] animate-pulse";
    }
    if (simStage === "stage5") {
      if (gate === "Gate B") return "stroke-yellow-400 fill-yellow-400/10 filter drop-shadow-[0_0_6px_rgba(234,179,8,0.4)]";
      if (gate === "Gate C") return "stroke-cyan-500 fill-cyan-500/10 filter drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]";
    }

    if (emergencyActive) {
      if (gate === "Gate B") return "stroke-red-500 fill-red-500/10 filter drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]";
      if (gate === "Gate C") return "stroke-amber-500 fill-amber-500/10 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.7)]";
    }
    if (gate === "Gate B") return "stroke-yellow-400 fill-yellow-400/10 filter drop-shadow-[0_0_6px_rgba(234,179,8,0.4)]";
    return "stroke-emerald-400 fill-emerald-400/10 filter drop-shadow-[0_0_6px_rgba(52,211,153,0.4)]";
  };

  const getEntityGlow = (name: string, defaultColor: string) => {
    return selectedEntity === name 
      ? "stroke-cyan-400 stroke-[3px] filter drop-shadow-[0_0_12px_rgba(6,182,212,1)]" 
      : defaultColor;
  };

  return (
    <div className="w-full relative bg-slate-950/40 rounded-2xl border border-white/5 p-4 overflow-hidden flex flex-col justify-between">
      
      {/* Map utilities bar */}
      <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mb-4 border-b border-white/5 pb-2">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
          2D_TACTICAL_HEATMAP // ONLINE
        </span>
        <span>SCANNING RATE: 60Hz</span>
      </div>

      {/* Main SVG Map Canvas */}
      <div className="relative w-full aspect-[500/350] flex items-center justify-center">
        <svg 
          ref={containerRef}
          viewBox="0 0 500 350" 
          className="w-full h-full text-slate-700 select-none"
        >
          {/* Definitions for gradients & sweeps */}
          <defs>
            <radialGradient id="stadiumGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#08071a" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#030014" stopOpacity="1" />
            </radialGradient>
          </defs>

          {/* Grid Background sweep circles */}
          <circle cx="250" cy="175" r="160" fill="none" stroke="rgba(6,182,212,0.03)" strokeWidth="1" strokeDasharray="5,5" />
          <circle cx="250" cy="175" r="220" fill="none" stroke="rgba(168,85,247,0.03)" strokeWidth="1" />

          {/* Connector Roads / Pedestrian Pathways */}
          <path 
            d="M 95 45 Q 130 45 150 90" 
            fill="none" 
            className="stroke-purple-500/30 stroke-[1.5px] stroke-dasharray-[4,4] pointer-events-none" 
          />
          <path 
            d="M 52.5 80 Q 52.5 120 90 150" 
            fill="none" 
            className="stroke-cyan-500/20 stroke-[1.5px] stroke-dasharray-[4,4] pointer-events-none" 
          />

          {/* PARKING ZONES (Outer limits) */}
          {/* North-West Parking */}
          <g 
            onClick={() => onSelectEntity("Parking", "station")}
            className="cursor-pointer group"
          >
            <rect 
              x="10" y="10" width="85" height="70" rx="6" 
              fill="rgba(255,255,255,0.01)" 
              className={`transition-all duration-300 ${getEntityGlow("Parking", "stroke-purple-500/20 stroke-[1px] hover:stroke-purple-400/40")}`}
            />
            <text x="52" y="48" className="fill-purple-400/60 font-mono text-[9px] text-center font-bold tracking-wider pointer-events-none" textAnchor="middle">PARKING ZONE</text>
          </g>

          {/* STADIUM HULL (Concourse Outer Wall) */}
          <ellipse 
            cx="250" cy="175" rx="190" ry="120" 
            fill="url(#stadiumGlow)" 
            className="stroke-purple-500/30 stroke-[1.5px]" 
          />

          {/* SEATING BOWL WALL */}
          <ellipse 
            cx="250" cy="175" rx="140" ry="85" 
            fill="none" 
            className="stroke-purple-900/40 stroke-[2px] stroke-dasharray-[10,5]" 
          />

          {/* INNER FIELD / PITCH */}
          <rect 
            x="190" y="135" width="120" height="80" rx="4"
            fill="#031b14" 
            className="stroke-emerald-500/30 stroke-[1.5px] shadow-inner" 
          />
          <line x1="250" y1="135" x2="250" y2="215" className="stroke-emerald-500/20" />
          <circle cx="250" cy="175" r="20" fill="none" className="stroke-emerald-500/20" />

          {/* STATS HUBS & STATIONS */}
          {/* Food Court (Top Right) */}
          <g 
            onClick={() => onSelectEntity("Food Court", "station")}
            className="cursor-pointer group"
          >
            <ellipse 
              cx="360" cy="100" rx="40" ry="25" 
              className={`transition-all duration-300 ${getEntityGlow("Food Court", "stroke-cyan-500/30 fill-cyan-500/5 hover:stroke-cyan-400/50")}`}
            />
            <text x="360" y="103" className="fill-cyan-400/80 font-mono text-[8px] font-bold tracking-wide pointer-events-none" textAnchor="middle">FOOD COURT</text>
          </g>

          {/* Medical Bay (Bottom Right) */}
          <g 
            onClick={() => onSelectEntity("Medical Bay", "station")}
            className="cursor-pointer group"
          >
            <rect 
              x="320" y="225" width="80" height="50" rx="6" 
              className={`transition-all duration-300 ${getEntityGlow("Medical Bay", "stroke-cyan-500/30 fill-cyan-500/5 hover:stroke-cyan-400/50")}`}
            />
            {/* Red Cross Symbol */}
            <path d="M 360 240 L 360 260 M 350 250 L 370 250" className="stroke-cyan-400 stroke-[3px]" />
            <text x="360" y="270" className="fill-cyan-400/80 font-mono text-[8px] font-bold tracking-wide pointer-events-none" textAnchor="middle">MED_BAY</text>
          </g>

          {/* Security Office (Left Center Field Concourse) */}
          <g 
            onClick={() => onSelectEntity("Security Office", "station")}
            className="cursor-pointer group"
          >
            <rect 
              x="100" y="150" width="60" height="50" rx="6" 
              className={`transition-all duration-300 ${getEntityGlow("Security Office", "stroke-purple-500/30 fill-purple-500/5 hover:stroke-purple-400/50")}`}
            />
            <text x="130" y="178" className="fill-purple-400/80 font-mono text-[8px] font-bold tracking-wide pointer-events-none" textAnchor="middle">SEC_OFFICE</text>
          </g>

          {/* GATES click triggers */}
          {/* Gate A (North) */}
          <g 
            onClick={() => onSelectEntity("Gate A", "gate")}
            className="cursor-pointer"
          >
            <circle cx="250" cy="55" r="16" className={`transition-all duration-300 ${getGateColor("Gate A")} ${selectedEntity === "Gate A" ? "stroke-cyan-400 stroke-[3px]" : "stroke-[1.5px]"}`} />
            <text x="250" y="58" className="fill-white font-mono text-[8px] font-bold pointer-events-none" textAnchor="middle">A</text>
          </g>

          {/* Gate B (East) */}
          <g 
            onClick={() => onSelectEntity("Gate B", "gate")}
            className="cursor-pointer"
          >
            <circle cx="440" cy="175" r="16" className={`transition-all duration-300 ${getGateColor("Gate B")} ${selectedEntity === "Gate B" ? "stroke-cyan-400 stroke-[3px]" : "stroke-[1.5px]"}`} />
            <text x="440" y="178" className="fill-white font-mono text-[8px] font-bold pointer-events-none" textAnchor="middle">B</text>
          </g>

          {/* Gate C (South) */}
          <g 
            onClick={() => onSelectEntity("Gate C", "gate")}
            className="cursor-pointer"
          >
            <circle cx="250" cy="295" r="16" className={`transition-all duration-300 ${getGateColor("Gate C")} ${selectedEntity === "Gate C" ? "stroke-cyan-400 stroke-[3px]" : "stroke-[1.5px]"}`} />
            <text x="250" y="298" className="fill-white font-mono text-[8px] font-bold pointer-events-none" textAnchor="middle">C</text>
          </g>

          {/* Gate D (West) */}
          <g 
            onClick={() => onSelectEntity("Gate D", "gate")}
            className="cursor-pointer"
          >
            <circle cx="60" cy="175" r="16" className={`transition-all duration-300 ${getGateColor("Gate D")} ${selectedEntity === "Gate D" ? "stroke-cyan-400 stroke-[3px]" : "stroke-[1.5px]"}`} />
            <text x="60" y="178" className="fill-white font-mono text-[8px] font-bold pointer-events-none" textAnchor="middle">D</text>
          </g>

          {/* Render Crowd Particles */}
          {particles.map((p) => (
            <circle 
              key={p.id}
              cx={p.x}
              cy={p.y}
              r="2"
              fill={
                emergencyActive && (p.zone === "gateB" || p.zone === "concourse" && p.x > 320)
                  ? "#ef4444" // red during bottleneck emergency
                  : emergencyActive && (p.zone === "gateC" || p.zone === "parking" && p.y > 220)
                  ? "#f59e0b" // orange
                  : "#10b981" // green normal
              }
              className="transition-all duration-300 opacity-80 filter drop-shadow-[0_0_3px_currentColor]"
            />
          ))}
          {/* Simulation Overlay Paths & Markers */}
          <style>{`
            @keyframes path-flow {
              to {
                stroke-dashoffset: -20;
              }
            }
            .animate-flow-arrow {
              animation: path-flow 1.5s linear infinite;
            }
          `}</style>

          {/* Redirection Arrows (Stage 4 rerouting active) */}
          <AnimatePresence>
            {simStage === "stage4" && (
              <motion.path
                d="M 440 175 Q 380 240 250 295"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2"
                strokeDasharray="6,4"
                className="animate-flow-arrow pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                exit={{ opacity: 0 }}
              />
            )}
          </AnimatePresence>

          {/* Security Squad S-3 dot */}
          {(simStage === "stage3" || simStage === "stage4" || simStage === "stage5" || simStage === "stage6") && (
            <motion.g
              initial={{ x: 130, y: 175 }}
              animate={{ x: secX, y: secY }}
              transition={{ type: "spring", stiffness: 60, damping: 15 }}
              className="pointer-events-none"
            >
              <circle r="6" fill="#06b6d4" className="stroke-white stroke-[1px] shadow-lg animate-pulse" />
              <text y="-8" className="fill-cyan-400 font-mono text-[8px] font-bold text-center" textAnchor="middle">S-3</text>
            </motion.g>
          )}

          {/* Volunteer Squad V-1 dot */}
          {(simStage === "stage4" || simStage === "stage5" || simStage === "stage6") && (
            <motion.g
              initial={{ x: 250, y: 55 }}
              animate={{ x: volX, y: volY }}
              transition={{ type: "spring", stiffness: 50, damping: 14 }}
              className="pointer-events-none"
            >
              <circle r="6" fill="#10b981" className="stroke-white stroke-[1px] shadow-lg animate-pulse" />
              <text y="-8" className="fill-emerald-400 font-mono text-[8px] font-bold text-center" textAnchor="middle">V-1</text>
            </motion.g>
          )}
        </svg>
      </div>

      {/* Map labels footer */}
      <div className="grid grid-cols-4 gap-2 text-[8px] text-slate-500 font-mono mt-4 border-t border-white/5 pt-3">
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          <span>LOW DENS. (&lt;50%)</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-400"></span>
          <span>MODERATE (50-75%)</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
          <span>HIGH (75-90%)</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
          <span>CRITICAL (&gt;90%)</span>
        </div>
      </div>

    </div>
  );
}
