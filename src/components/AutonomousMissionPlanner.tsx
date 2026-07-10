"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Shield, Activity, Users, Clock, AlertTriangle, AlertCircle } from "lucide-react";

interface AutonomousMissionPlannerProps {
  emergencyActive: boolean;
  isSimulating: boolean;
  isReplaying: boolean;
  simSeconds: number;
  isPredictiveMode: boolean;
  predictOffset: number;
  simStage: string;
}

export default function AutonomousMissionPlanner({
  emergencyActive,
  isSimulating,
  isReplaying,
  simSeconds,
  isPredictiveMode,
  predictOffset,
  simStage
}: AutonomousMissionPlannerProps) {
  
  // Define tasks for Emergency mode
  const getEmergencyTasks = () => {
    return [
      {
        time: "00:00",
        label: "Detect abnormal crowd density",
        status: simSeconds >= 5 ? "completed" : "in_progress"
      },
      {
        time: "00:20",
        label: "Dispatch Security Team S-3",
        status: simSeconds >= 12 ? "completed" : (simSeconds >= 5 ? "in_progress" : "pending")
      },
      {
        time: "00:45",
        label: "Redirect Gate B traffic to Gate C",
        status: simSeconds >= 22 ? "completed" : (simSeconds >= 12 ? "in_progress" : "pending")
      },
      {
        time: "01:15",
        label: "Deploy Medical Team M-2",
        status: simSeconds >= 28 ? "completed" : (simSeconds >= 22 ? "in_progress" : "pending")
      },
      {
        time: "01:40",
        label: "Activate smart digital signage",
        status: simSeconds >= 35 ? "completed" : (simSeconds >= 28 ? "in_progress" : "pending")
      },
      {
        time: "02:10",
        label: "Increase CCTV monitoring frequency",
        status: simSeconds >= 44 ? "completed" : (simSeconds >= 35 ? "in_progress" : "pending")
      },
      {
        time: "03:00",
        label: "Verify crowd density reduction",
        status: simSeconds >= 45 ? "completed" : (simSeconds >= 44 ? "in_progress" : "pending")
      }
    ];
  };

  // Define tasks for Predictive mode
  const getPredictiveTasks = () => {
    return [
      {
        time: "00:00",
        label: "Model Fan Arrivals Inflow",
        status: predictOffset >= 2 ? "completed" : "in_progress"
      },
      {
        time: "02:00",
        label: "Balance Signage Lanes",
        status: predictOffset >= 5 ? "completed" : (predictOffset >= 2 ? "in_progress" : "pending")
      },
      {
        time: "04:00",
        label: "Dispatch Shuttle Flow Coordinators",
        status: predictOffset >= 7 ? "completed" : (predictOffset >= 5 ? "in_progress" : "pending")
      },
      {
        time: "07:00",
        label: "Activate Standby Drones sweep",
        status: predictOffset >= 9 ? "completed" : (predictOffset >= 7 ? "in_progress" : "pending")
      },
      {
        time: "10:00",
        label: "Verify Inflow Equalization",
        status: predictOffset >= 10 ? "completed" : (predictOffset >= 9 ? "in_progress" : "pending")
      }
    ];
  };

  const isEmergency = emergencyActive || isSimulating || isReplaying;
  const tasks = isEmergency ? getEmergencyTasks() : getPredictiveTasks();

  // Check if current simulation/replay or prediction is complete
  const isComplete = isEmergency ? simSeconds >= 45 : predictOffset >= 10;

  // Calculate completed count
  const completedCount = tasks.filter(t => t.status === "completed").length;
  const progressPercent = Math.round((completedCount / tasks.length) * 100);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
            🟢 Completed
          </span>
        );
      case "in_progress":
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-1.5 py-0.5 rounded animate-pulse">
            🟡 In Progress
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-slate-400 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded">
            ⚪ Pending
          </span>
        );
    }
  };

  return (
    <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col justify-between h-full min-h-[350px] relative overflow-hidden text-left font-mono">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-600 to-purple-600 opacity-5 blur-2xl pointer-events-none"></div>

      <div>
        {/* Banner Indicator */}
        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span className="font-display font-black text-white text-xs tracking-wider uppercase">
              🤖 Autonomous Mission Planner
            </span>
          </div>
          <span className="text-[9px] text-slate-500 uppercase tracking-widest">
            {isEmergency ? "EMERGENCY_LOG" : "FORECAST_LOG"}
          </span>
        </div>

        {isComplete ? (
          /* Mission Summary State */
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0 animate-bounce" />
              <div>
                <h4 className="text-emerald-400 text-xs font-black uppercase tracking-widest">
                  Mission Success
                </h4>
                <p className="text-[10px] text-slate-400">
                  All strategic objectives achieved. Situation stabilized.
                </p>
              </div>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-2.5 text-[11px] leading-relaxed">
              <div className="flex justify-between border-b border-white/5 pb-1.5">
                <span className="text-slate-400">Estimated Risk Reduced:</span>
                <span className="text-emerald-400 font-bold">84%</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-1.5">
                <span className="text-slate-400">Average Response Time:</span>
                <span className="text-white font-bold">{isEmergency ? "28.5s" : "4.0m"}</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-1.5">
                <span className="text-slate-400">Resources Mobilized:</span>
                <span className="text-white font-bold">{isEmergency ? "4 Patrols / 18 Vols" : "2 Signage Hubs"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">AI Decision Confidence:</span>
                <span className="text-cyan-400 font-bold">99.0% Accuracy</span>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Timeline of Actions */
          <div className="space-y-3">
            {/* Progress Track bar */}
            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
              <span>Overall Progress</span>
              <span className="text-cyan-400 font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden border border-white/5 mb-3">
              <div 
                className="bg-gradient-to-r from-cyan-500 to-purple-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="relative pl-4 border-l border-white/10 space-y-3.5 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/10">
              {tasks.map((task, idx) => (
                <div key={idx} className="relative text-[11px] leading-relaxed">
                  {/* Timeline point */}
                  <span className={`absolute -left-[20px] top-1 w-2.5 h-2.5 rounded-full border ${
                    task.status === "completed" 
                      ? "bg-emerald-400 border-emerald-500" 
                      : task.status === "in_progress"
                      ? "bg-yellow-400 border-yellow-500 animate-ping"
                      : "bg-slate-800 border-slate-700"
                  }`} />
                  
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-left">
                      <span className="text-[9px] text-slate-500 block uppercase font-bold">
                        Timestamp: {task.time}
                      </span>
                      <span className={`${
                        task.status === "completed" 
                          ? "text-slate-300" 
                          : task.status === "in_progress"
                          ? "text-white font-bold"
                          : "text-slate-500"
                      }`}>
                        {task.label}
                      </span>
                    </div>
                    <div className="shrink-0">{getStatusBadge(task.status)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
