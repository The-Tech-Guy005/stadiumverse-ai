"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sliders, 
  ArrowLeft, 
  Users, 
  Shield, 
  Activity, 
  Car, 
  HeartHandshake, 
  AlertTriangle, 
  BrainCircuit, 
  X, 
  CheckCircle,
  HelpCircle,
  RefreshCw,
  Clock,
  Terminal,
  MapPin,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Bot,
  MessageSquare,
  Send
} from "lucide-react";
import Link from "next/link";
import DigitalTwinStadium from "@/components/DigitalTwinStadium";
import TelemetryInspector from "@/components/TelemetryInspector";

interface TimelineEvent {
  time: string;
  type: "info" | "warning" | "error" | "success";
  badge: string;
  message: string;
}

interface Recommendation {
  title: string;
  confidence: number;
  reasoning: string;
  icon: typeof BrainCircuit;
  color: string;
  expectedImpact: string;
  riskLevel: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  recoveryTime: string;
}

export default function OrganizerDashboard() {
  const [isBooting, setIsBooting] = useState(true);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [selectedRec, setSelectedRec] = useState<Recommendation | null>(null);
  const [currentTime, setCurrentTime] = useState("");
  const [simStage, setSimStage] = useState<"idle" | "stage1" | "stage2" | "stage3" | "stage4" | "stage5" | "stage6" | "stage2_3_4">("idle");
  const [activeActions, setActiveActions] = useState<{ id: string; label: string; status: "pending" | "dispatching" | "active" | "completed" }[]>([]);
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayProgress, setReplayProgress] = useState(0);
  const [replayPaused, setReplayPaused] = useState(false);
  const [isPredictiveMode, setIsPredictiveMode] = useState(false);
  const [predictOffset, setPredictOffset] = useState(0);
  const [predictPaused, setPredictPaused] = useState(false);
  const [liveKpiBackup, setLiveKpiBackup] = useState<any>(null);
  const [liveTimelineBackup, setLiveTimelineBackup] = useState<TimelineEvent[]>([]);
  const [isCoPilotOpen, setIsCoPilotOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [isChatAnalyzing, setIsChatAnalyzing] = useState(false);
  const [lastTopic, setLastTopic] = useState<string | null>(null);
  const [coPilotMessages, setCoPilotMessages] = useState<Array<{
    id: string;
    sender: "user" | "ai";
    text: string;
    isAnalyzing?: boolean;
  }>>([
    {
      id: "welcome",
      sender: "ai",
      text: "Greetings. I am the StadiumVerse AI Chief Operating Officer. I monitor all real-time telemetry, crowd density feeds, bypass controls, and prediction metrics. How can I assist you with stadium operations today?"
    }
  ]);
  const [simSeconds, setSimSeconds] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStartTime, setSimStartTime] = useState<string>("");

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat container to the bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [coPilotMessages, isChatAnalyzing, isCoPilotOpen]);
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setCurrentTime(date.toTimeString().split(" ")[0]);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // 1.5s Boot timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsBooting(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [selectedEntityType, setSelectedEntityType] = useState<"gate" | "station" | "general" | null>(null);

  // Replay Control Handlers
  const handleStartReplay = () => {
    setIsSimulating(false);
    setIsReplaying(true);
    setSimSeconds(0);
    setReplayProgress(0);
    setReplayPaused(false);
    setSimStage("stage1");
    setSimStartTime(new Date().toTimeString().split(" ")[0]);
    setEmergencyActive(false);
    setSelectedEntity(null);
    setSelectedEntityType(null);
  };

  const handleRestartReplay = () => {
    setSimSeconds(0);
    setReplayProgress(0);
    setReplayPaused(false);
    setSimStage("stage1");
    setSimStartTime(new Date().toTimeString().split(" ")[0]);
    setEmergencyActive(false);
    setSelectedEntity(null);
    setSelectedEntityType(null);
  };

  const handleExitReplay = () => {
    setIsReplaying(false);
    setSimStage("idle");
    handleResetSimulator();
  };

  // Predictive Timeline mock events mapping to simulated minutes offset (+0 to +10)
  const getPredictiveData = (offset: number) => {
    const baseTime = new Date();
    const formatTime = (minutesAdded: number) => {
      const d = new Date(baseTime.getTime() + minutesAdded * 60000);
      return d.toTimeString().split(" ")[0];
    };

    if (offset < 2) {
      return {
        kpis: { crowdDensity: 72, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 84, activeVolunteers: 142, venueHealth: 98 },
        timeline: [
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    } else if (offset >= 2 && offset < 4) {
      return {
        kpis: { crowdDensity: 78, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 86, activeVolunteers: 142, venueHealth: 96 },
        timeline: [
          { time: formatTime(2), type: "warning" as const, badge: "T+2M SURGE", message: "Fan bus shuttle arriving at Gate A. Local density projected to rise by 12%." },
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    } else if (offset >= 4 && offset < 6) {
      return {
        kpis: { crowdDensity: 82, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 94, activeVolunteers: 142, venueHealth: 92 },
        timeline: [
          { time: formatTime(4), type: "error" as const, badge: "T+4M PARKING", message: "West Parking Lot bottleneck predicted. Automated smart signage redirecting cars to East Lot." },
          { time: formatTime(2), type: "warning" as const, badge: "T+2M SURGE", message: "Fan bus shuttle arriving at Gate A. Local density projected to rise by 12%." },
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    } else if (offset >= 6 && offset < 8) {
      return {
        kpis: { crowdDensity: 85, securityStatus: "NORMAL", medicalIncidents: 1, parkingOccupancy: 94, activeVolunteers: 142, venueHealth: 85 },
        timeline: [
          { time: formatTime(6), type: "warning" as const, badge: "T+6M THERMAL", message: "Section 106 heat index warning. Localized dehydration anomalies flagged; dispatching Squad M-3." },
          { time: formatTime(4), type: "error" as const, badge: "T+4M PARKING", message: "West Parking Lot bottleneck predicted. Automated smart signage redirecting cars to East Lot." },
          { time: formatTime(2), type: "warning" as const, badge: "T+2M SURGE", message: "Fan bus shuttle arriving at Gate A. Local density projected to rise by 12%." },
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    } else if (offset >= 8 && offset < 10) {
      return {
        kpis: { crowdDensity: 80, securityStatus: "NORMAL", medicalIncidents: 1, parkingOccupancy: 91, activeVolunteers: 150, venueHealth: 89 },
        timeline: [
          { time: formatTime(8), type: "success" as const, badge: "T+8M ROSTER", message: "AI dispatch of 8 reserve volunteers to Gate A check-in complete. Scan delay drops to 8s." },
          { time: formatTime(6), type: "warning" as const, badge: "T+6M THERMAL", message: "Section 106 heat index warning. Localized dehydration anomalies flagged; dispatching Squad M-3." },
          { time: formatTime(4), type: "error" as const, badge: "T+4M PARKING", message: "West Parking Lot bottleneck predicted. Automated smart signage redirecting cars to East Lot." },
          { time: formatTime(2), type: "warning" as const, badge: "T+2M SURGE", message: "Fan bus shuttle arriving at Gate A. Local density projected to rise by 12%." },
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    } else {
      return {
        kpis: { crowdDensity: 71, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 88, activeVolunteers: 150, venueHealth: 96 },
        timeline: [
          { time: formatTime(10), type: "success" as const, badge: "T+10M STABLE", message: "Stadium operations fully stabilized. Projected bottlenecks successfully mitigated." },
          { time: formatTime(8), type: "success" as const, badge: "T+8M ROSTER", message: "AI dispatch of 8 reserve volunteers to Gate A check-in complete. Scan delay drops to 8s." },
          { time: formatTime(6), type: "warning" as const, badge: "T+6M THERMAL", message: "Section 106 heat index warning. Localized dehydration anomalies flagged; dispatching Squad M-3." },
          { time: formatTime(4), type: "error" as const, badge: "T+4M PARKING", message: "West Parking Lot bottleneck predicted. Automated smart signage redirecting cars to East Lot." },
          { time: formatTime(2), type: "warning" as const, badge: "T+2M SURGE", message: "Fan bus shuttle arriving at Gate A. Local density projected to rise by 12%." },
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    }
  };

  // Re-run simulation effect when offset changes
  useEffect(() => {
    if (!isPredictiveMode) return;
    const data = getPredictiveData(predictOffset);
    setKpis(data.kpis);
    setTimeline(data.timeline);
  }, [predictOffset, isPredictiveMode]);

  // Predictive interval progression loop
  useEffect(() => {
    if (!isPredictiveMode || predictPaused) return;

    const interval = setInterval(() => {
      setPredictOffset((prev) => {
        if (prev >= 10) {
          clearInterval(interval);
          setPredictPaused(true);
          return 10;
        }
        return prev + 1;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isPredictiveMode, predictPaused]);

  const handleStartPredictive = () => {
    if (!isPredictiveMode) {
      setLiveKpiBackup(kpis);
      setLiveTimelineBackup(timeline);
    }
    setIsReplaying(false);
    setEmergencyActive(false);
    setSimStage("idle");
    setSelectedEntity(null);
    setSelectedEntityType(null);

    setIsPredictiveMode(true);
    setPredictOffset(0);
    setPredictPaused(false);
  };

  const handleResetPredictive = () => {
    setIsPredictiveMode(false);
    setPredictOffset(0);
    setPredictPaused(false);
    if (liveKpiBackup) {
      setKpis(liveKpiBackup);
    }
    if (liveTimelineBackup.length > 0) {
      setTimeline(liveTimelineBackup);
    }
  };



  // KPIs State
  const [kpis, setKpis] = useState({
    crowdDensity: 72,
    securityStatus: "NORMAL",
    medicalIncidents: 0,
    parkingOccupancy: 84,
    activeVolunteers: 142,
    venueHealth: 98
  });

  // Timeline events
  const [timeline, setTimeline] = useState<TimelineEvent[]>([
    { time: "15:42:01", type: "info", badge: "SYSTEM Initialized", message: "Telemetry sweep complete. CCTV and IoT channels operational." },
    { time: "15:43:12", type: "success", badge: "FLOW Normal", message: "Inflow rates stable across Gates A, B, and C. Average entry delay: 8s." },
    { time: "15:45:30", type: "info", badge: "DRONE Security", message: "Sector 4 drone completed thermal sweep. No perimeter anomalies detected." },
    { time: "15:46:18", type: "success", badge: "VOLUNTEERS Checked", message: "142 field personnel reporting active status. Shift rosters synced." }
  ]);

  const recommendations: Recommendation[] = [
    {
      title: "Redirect Gate B Queue to Gate C",
      confidence: 94,
      reasoning: "CCTV analysis reports ticket-scanner validation slowdown at Gate B. Re-routing 30% of approaching queues to Gate C avoids a predicted 18-minute queue bottleneck.",
      icon: BrainCircuit,
      color: "text-cyan-400",
      expectedImpact: "Reduces queue wait times by 75% at Gate B; balances concourse inflows.",
      riskLevel: "MODERATE",
      recoveryTime: "4.5 Minutes"
    },
    {
      title: "Deploy Medical Unit M-3 to Section 108",
      confidence: 87,
      reasoning: "Predictive thermal index points to local temperature rise and high packing density in Section 108. Deploying unit M-3 proactively mitigates dehydration anomalies.",
      icon: BrainCircuit,
      color: "text-purple-400",
      expectedImpact: "Limits projected heat exhaustion incidents; stabilizes overall field vitals index.",
      riskLevel: "LOW",
      recoveryTime: "2.0 Minutes"
    },
    {
      title: "Activate Standby Volunteer Roster R-2",
      confidence: 91,
      reasoning: "Concurrent surge in traffic detected in East Parking Lot and Gate A. Deploying 8 reserve volunteers prevents check-in queues from exceeding 12 seconds.",
      icon: BrainCircuit,
      color: "text-emerald-400",
      expectedImpact: "Increases check-in speed to 98% scan clearance; clears approach walkways.",
      riskLevel: "LOW",
      recoveryTime: "3.0 Minutes"
    }
  ];

  // Trigger simulated emergency
  const handleSimulateEmergency = () => {
    handleStartSimulation();
  };

  const handleStartSimulation = () => {
    setIsSimulating(true);
    setSimSeconds(0);
    setSimStage("stage1");
    setEmergencyActive(false);
    setShowSummary(false);
    setIsReplaying(false);
    setSelectedEntity(null);
    setSelectedEntityType(null);
  };

  // ONE Central Simulation / Replay Controller Timer
  useEffect(() => {
    if (!isSimulating && !isReplaying) return;
    if (isReplaying && replayPaused) return;

    const intervalTime = isReplaying ? 200 : 1000;

    const interval = setInterval(() => {
      setSimSeconds((prev) => {
        const next = prev + 1;

        if (isReplaying) {
          setReplayProgress(Math.min(100, Math.round((next / 45) * 100)));
        }

        if (next >= 45) {
          clearInterval(interval);
          if (isReplaying) {
            setIsReplaying(false);
            setSimStage("idle");
            handleResetSimulator();
          } else {
            setSimStage("stage6");
            setIsSimulating(false);
          }
          return 45;
        }
        return next;
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isSimulating, isReplaying, replayPaused]);

  // Map 45-second Simulation stages to gradual KPIs, dispatches, and timeline events
  useEffect(() => {
    if (!isSimulating && !isReplaying) return;

    // 1. Stage calculation
    if (simSeconds < 5) {
      setSimStage("stage1");
      setEmergencyActive(false);
    } else if (simSeconds >= 5 && simSeconds < 12) {
      setSimStage("stage2");
      setEmergencyActive(true);
    } else if (simSeconds >= 12 && simSeconds < 22) {
      setSimStage("stage3");
      setEmergencyActive(true);
    } else if (simSeconds >= 22 && simSeconds < 35) {
      setSimStage("stage4");
      setEmergencyActive(true);
    } else {
      setSimStage("stage5");
      setEmergencyActive(true);
    }

    // 2. Coordinated KPIs mapping
    const getSimulatedKpis = (seconds: number) => {
      if (seconds < 5) {
        return { crowdDensity: 72, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 84, activeVolunteers: 142, venueHealth: 98 };
      } else if (seconds >= 5 && seconds < 12) {
        const vHealth = Math.round(98 - (seconds - 5) * (18 / 7));
        return { crowdDensity: 94, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 84, activeVolunteers: 142, venueHealth: vHealth };
      } else if (seconds >= 12 && seconds < 22) {
        const vHealth = Math.round(80 - (seconds - 12) * (38 / 10));
        return { crowdDensity: 94, securityStatus: "CRITICAL ALERT", medicalIncidents: 2, parkingOccupancy: 86, activeVolunteers: 142, venueHealth: vHealth };
      } else if (seconds >= 22 && seconds < 35) {
        const cDensity = Math.round(94 - (seconds - 22) * (12 / 13));
        const vHealth = Math.round(42 + (seconds - 22) * (33 / 13));
        return { crowdDensity: cDensity, securityStatus: "CRITICAL ALERT", medicalIncidents: 2, parkingOccupancy: 88, activeVolunteers: 150, venueHealth: vHealth };
      } else {
        const cDensity = Math.round(82 - (seconds - 35) * (11 / 10));
        const vHealth = Math.round(75 + (seconds - 35) * (19 / 10));
        return { crowdDensity: cDensity, securityStatus: "STABILIZED", medicalIncidents: 0, parkingOccupancy: 88, activeVolunteers: 150, venueHealth: vHealth };
      }
    };

    // 3. Automated Response Checklist (single-state transition progression)
    const getSimulatedActions = (seconds: number) => {
      const getSecStatus = () => {
        if (seconds < 12) return "pending" as const;
        if (seconds < 22) return "dispatching" as const;
        if (seconds < 35) return "active" as const;
        return "completed" as const;
      };
      const getMedStatus = () => {
        if (seconds < 16) return "pending" as const;
        if (seconds < 28) return "dispatching" as const;
        if (seconds < 35) return "active" as const;
        return "completed" as const;
      };
      const getGateStatus = () => {
        if (seconds < 22) return "pending" as const;
        if (seconds < 28) return "dispatching" as const;
        if (seconds < 35) return "active" as const;
        return "completed" as const;
      };
      const getVolStatus = () => {
        if (seconds < 28) return "pending" as const;
        if (seconds < 35) return "dispatching" as const;
        return "completed" as const;
      };

      return [
        { id: "sec", label: "Dispatch Security Patrol S-3", status: getSecStatus() },
        { id: "med", label: "Dispatch Medical Unit M-2", status: getMedStatus() },
        { id: "gate", label: "Open Gate C Bypass Lanes", status: getGateStatus() },
        { id: "vol", label: "Deploy Field Volunteers", status: getVolStatus() }
      ];
    };

    // 4. Progressive Command Center Event Log
    const getSimulatedTimeline = (seconds: number) => {
      const baseTimeline: TimelineEvent[] = [
        { time: "15:42:01", type: "info", badge: "SYSTEM Initialized", message: "Telemetry sweep complete. CCTV and IoT channels operational." },
        { time: "15:43:12", type: "success", badge: "FLOW Normal", message: "Inflow rates stable across Gates A, B, and C. Average entry delay: 8s." },
        { time: "15:45:30", type: "info", badge: "DRONE Security", message: "Sector 4 drone completed thermal sweep. No perimeter anomalies detected." },
        { time: "15:46:18", type: "success", badge: "VOLUNTEERS Checked", message: "142 field personnel reporting active status. Shift rosters synced." }
      ];
      const list = [...baseTimeline];
      const timeStr = simStartTime || new Date().toTimeString().split(" ")[0];

      if (seconds >= 5) {
        list.unshift({ time: timeStr, type: "error", badge: "SURGE Detected", message: "Sensor anomaly: Gate B concourse congestion spike at 91% capacity." });
      }
      if (seconds >= 12) {
        list.unshift({ time: timeStr, type: "warning", badge: "SEC Dispatch", message: "AI COO dispatches Security Patrol Squad S-3 to Gate B." });
      }
      if (seconds >= 16) {
        list.unshift({ time: timeStr, type: "warning", badge: "MEDIC Dispatch", message: "AI COO dispatches Medical squad M-2 to Section 114." });
      }
      if (seconds >= 22) {
        list.unshift({ time: timeStr, type: "info", badge: "BYPASS Active", message: "Autonomous bypass active: Redirecting Gate B crowd to Gate C." });
      }
      if (seconds >= 28) {
        list.unshift({ time: timeStr, type: "info", badge: "VOLUNTEERS", message: "AI dispatches 18 field volunteers to Gate C bypass gates." });
      }
      if (seconds >= 35) {
        list.unshift({ time: timeStr, type: "success", badge: "STABILIZED", message: "Mitigation complete. Gate B crowding returned to safe levels." });
      }
      if (seconds >= 44) {
        list.unshift({ time: timeStr, type: "success", badge: "CLOSED", message: "Incident Closed: All response operations finalized successfully." });
      }

      return list;
    };

    setKpis(getSimulatedKpis(simSeconds));
    setActiveActions(getSimulatedActions(simSeconds));
    setTimeline(getSimulatedTimeline(simSeconds));
  }, [simSeconds, isSimulating, isReplaying, simStartTime]);

  // Predefined operations responses referencing live telemetry states and context memory
  const generateAIResponse = (text: string, prevTopic: string | null): { reply: string; topic: string } => {
    const query = text.toLowerCase();
    
    // Check if it's a follow-up query referencing previous topic context
    const isFollowUp = 
      query.includes("it") || 
      query.includes("that") || 
      query.includes("there") || 
      query.includes("this incident") || 
      query.includes("the crowd") || 
      query.includes("why") || 
      query.includes("explain") || 
      query.includes("more info") ||
      query.includes("tell me more");
      
    // Determine current query topic
    let currentTopic: string | null = null;
    if (query.includes("gate b") || query.includes("gate_b")) {
      currentTopic = "gateB";
    } else if (query.includes("predict") || query.includes("bottleneck")) {
      currentTopic = "bottleneck";
    } else if (query.includes("incident") || query.includes("active")) {
      currentTopic = "incidents";
    } else if (query.includes("safest action") || query.includes("safest") || query.includes("safe") || query.includes("recommend")) {
      currentTopic = "safest";
    } else if (query.includes("decision") || query.includes("explain")) {
      currentTopic = "decision";
    } else if (query.includes("volunteer") || query.includes("supervisors")) {
      currentTopic = "volunteers";
    } else if (query.includes("health") || query.includes("overall")) {
      currentTopic = "health";
    }

    // Resolve active topic to map
    const activeTopic = currentTopic || (isFollowUp ? prevTopic : null) || "general";

    if (activeTopic === "gateB") {
      if (isFollowUp) {
        if (emergencyActive) {
          return {
            reply: "The congestion there is currently caused by a high-rate transit inflow at the entrance queues. Redirecting volunteers to Gate C is helping to bleed off this pressure, causing Gate B density to drop slowly from 91% down to a projected 71%.",
            topic: "gateB"
          };
        }
        return {
          reply: "The queues at Gate B are flowing smoothly. Transit inflow rates match the 8-second average scanner throughput. There are no queue spillages or localized congestion bottlenecks reported there.",
          topic: "gateB"
        };
      } else {
        if (emergencyActive) {
          return {
            reply: `My telemetry indicates a localized crowd surge at Gate B concourse. Congestion is spiking at 91% capacity due to a sudden transit inflow bottleneck. Crowd rerouting has been triggered towards Gate C bypass lanes. Live health is at ${kpis.venueHealth}%.`,
            topic: "gateB"
          };
        }
        return {
          reply: `Gate B congestion is currently normal (${kpis.crowdDensity}% average local density) with entry scan speeds operating at a stable 8s clearance rate. No anomalies detected.`,
          topic: "gateB"
        };
      }
    }

    if (activeTopic === "bottleneck") {
      if (isFollowUp) {
        if (emergencyActive) {
          return {
            reply: "Section 114 is vulnerable because it intersects the medical bay response route and the concourse walking lane. If Gate C bypass is not sustained, this intersection will lock up, creating an active flow gridlock.",
            topic: "bottleneck"
          };
        }
        return {
          reply: "The predicted bottleneck near the West Parking Lot is linked to the fan shuttle arrivals. Inflow rates are expected to peak at 110% of standard walkway capacity. Adjusting the smart signage lanes will prevent this congestion.",
          topic: "bottleneck"
        };
      } else {
        if (emergencyActive) {
          return {
            reply: "Based on active flow rates, Section 114 is experiencing secondary pedestrian friction near the medical bay route. Crowd density is projected to rise to 88% if the bypass flow is not sustained.",
            topic: "bottleneck"
          };
        }
        if (isPredictiveMode) {
          return {
            reply: `Predictive models show offset T+${predictOffset}m. Projected congestion is at ${kpis.crowdDensity}% capacity. The next bottleneck is flagged near the West Parking Lot when shuttle arrivals spike.`,
            topic: "bottleneck"
          };
        }
        return {
          reply: "Predictive models flag a potential bottleneck near the West Parking Lot when the fan shuttle arrivals spike in 10 minutes. Current smart signage controls are managing inflow balance.",
          topic: "bottleneck"
        };
      }
    }

    if (activeTopic === "incidents") {
      if (isFollowUp) {
        if (emergencyActive) {
          return {
            reply: "The medical slips registered in Section 114 are stable but currently active. Medical squad M-2 is on site. The Gate B concourse surge is actively being mitigated with Security Patrol S-3 managing the gate area.",
            topic: "incidents"
          };
        }
        return {
          reply: "Operations are clear. System sensors have audited all security cameras and IoT gates in the last 15 minutes, and no slip-and-falls or perimeter alerts are active.",
          topic: "incidents"
        };
      } else {
        if (emergencyActive) {
          return {
            reply: `There is 1 active High-Severity incident: Crowd Surge at Gate B Concourse (Stage: ${simStage.toUpperCase()}). There are also 2 active medical slip-and-fall incidents registered in Section 114.`,
            topic: "incidents"
          };
        }
        return {
          reply: "All sectors are reporting normal operations. Zero active medical or security incidents reported in the last 15 minutes.",
          topic: "incidents"
        };
      }
    }

    if (activeTopic === "safest") {
      if (isFollowUp) {
        if (emergencyActive) {
          return {
            reply: "Executing this recommendation avoids gate queue spillages into the perimeter parking paths, which would otherwise delay ambulance access routes by up to 3 minutes.",
            topic: "safest"
          };
        }
        return {
          reply: "This operational configuration maintains low gate scan delay (under 8s avg) while minimizing crowd friction index inside Section 4 concourses.",
          topic: "safest"
        };
      } else {
        if (emergencyActive) {
          return {
            reply: "I recommend maintaining the open status of the Gate C Bypass Lanes and keeping security patrol squad S-3 on site at Gate B to coordinate crowd dispersion.",
            topic: "safest"
          };
        }
        return {
          reply: "Operations are stable. Safest path is to maintain the shift rotations of the 142 checked-in field supervisors and standby drone sweeps.",
          topic: "safest"
        };
      }
    }

    if (activeTopic === "decision") {
      if (isFollowUp) {
        if (emergencyActive) {
          return {
            reply: "This decision was modeled against 5 historical congestion vectors. By utilizing Gate C's high-clearance capacity, we bypass the narrow concourse neck near Gate B completely.",
            topic: "decision"
          };
        }
        return {
          reply: "The baseline layout scheduling was chosen to maximize entry velocity (avg 8.2s per scan) and maintain uniform density across all four gates.",
          topic: "decision"
        };
      } else {
        if (emergencyActive) {
          return {
            reply: "The decision to redirect Gate B traffic to Gate C was chosen because Gate C bypass lanes possess 98% clearance capacity, reducing Gate B congestion by an estimated 84% with low overall security risk.",
            topic: "decision"
          };
        }
        return {
          reply: "My last operating decision was standard system synchronization of shifts. This keeps check-in gate processing times low (under 8s avg) with zero operational congestion.",
          topic: "decision"
        };
      }
    }

    if (activeTopic === "volunteers") {
      if (isFollowUp) {
        return {
          reply: `These ${kpis.activeVolunteers} supervisors are currently stationed at Gates A, B, and C to assist with ticket screening and crowd distribution.`,
          topic: "volunteers"
        };
      }
      return {
        reply: `Currently, there are ${kpis.activeVolunteers} safety supervisors and field personnel reporting active status. Shift rosters are synchronized.`,
        topic: "volunteers"
      };
    }

    if (activeTopic === "health") {
      if (isFollowUp) {
        return {
          reply: `The current ${kpis.venueHealth}% health index integrates noise decibels, heat spikes, fire alarm connectivity, and crowd density indexes.`,
          topic: "health"
        };
      }
      return {
        reply: `The overall venue health score is currently at ${kpis.venueHealth}%. Crowd distribution stands at ${kpis.crowdDensity}% average capacity under a ${kpis.securityStatus} operating status.`,
        topic: "health"
      };
    }

    // Default natural diagnostic reply
    return {
      reply: `I have audited all telemetry channels. The stadium is running at ${kpis.crowdDensity}% congestion capacity under a ${kpis.securityStatus} status. What operational parameters would you like me to inspect?`,
      topic: "general"
    };
  };

  const handleSendPrompt = (promptText: string) => {
    if (!promptText.trim()) return;

    // Add user message
    const userMsgId = `user-${Date.now()}`;
    const userMsg = { id: userMsgId, sender: "user" as const, text: promptText };
    
    // Add temp AI placeholder
    const aiMsgId = `ai-${Date.now()}`;
    const tempAiMsg = { id: aiMsgId, sender: "ai" as const, text: "", isAnalyzing: true };

    setCoPilotMessages(prev => [...prev, userMsg, tempAiMsg]);
    setIsChatAnalyzing(true);

    setTimeout(() => {
      const responseObj = generateAIResponse(promptText, lastTopic);
      setLastTopic(responseObj.topic);
      setCoPilotMessages(prev => 
        prev.map(m => m.id === aiMsgId ? { ...m, text: responseObj.reply, isAnalyzing: false } : m)
      );
      setIsChatAnalyzing(false);
    }, 1200);
  };

  const handleResetSimulator = () => {
    setEmergencyActive(false);
    setShowSummary(false);
    setSelectedEntity(null);
    setSelectedEntityType(null);
    setSimStage("idle");
    setIsSimulating(false);
    setSimSeconds(0);
    setKpis({
      crowdDensity: 72,
      securityStatus: "NORMAL",
      medicalIncidents: 0,
      parkingOccupancy: 84,
      activeVolunteers: 142,
      venueHealth: 98
    });
    setTimeline([
      { time: "15:42:01", type: "info", badge: "SYSTEM Initialized", message: "Telemetry sweep complete. CCTV and IoT channels operational." },
      { time: "15:43:12", type: "success", badge: "FLOW Normal", message: "Inflow rates stable across Gates A, B, and C. Average entry delay: 8s." },
      { time: "15:45:30", type: "info", badge: "DRONE Security", message: "Sector 4 drone completed thermal sweep. No perimeter anomalies detected." },
      { time: "15:46:18", type: "success", badge: "VOLUNTEERS Checked", message: "142 field personnel reporting active status. Shift rosters synced." }
    ]);
  };

  return (
    <div className="relative min-h-screen bg-[#030014]">
      {/* Pre-rendered Dashboard Content */}
      <motion.div 
        initial={{ opacity: 1 }}
        className="min-h-screen text-slate-100 flex flex-col justify-between relative overflow-hidden bg-grid-pattern py-8 px-6 md:px-12"
      >
        {/* Background decoration */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[130px] -z-10 animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-cyan-600/5 rounded-full blur-[130px] -z-10 animate-pulse-slow" style={{ animationDelay: "2s" }}></div>

        {/* Top Header */}
        <header className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-white/5 pb-6 mb-10 z-10">
          <div className="flex flex-col gap-2">
            <Link 
              href="/demo" 
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors font-medium group mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
              Back to Simulator Entry
            </Link>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-tr from-purple-600 to-cyan-400 p-[1px] flex items-center justify-center">
                <div className="bg-[#030014] rounded-lg p-1.5 flex items-center justify-center">
                  <Sliders className="w-5 h-5 text-cyan-400" />
                </div>
              </div>
              <div>
                <h1 className="font-display font-black text-2xl tracking-wider text-white">
                  Mission Control
                </h1>
                <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
                  STADIUMVERSE AI // MAIN OPERATING ROOM
                </p>
              </div>
            </div>
          </div>

          {/* Status indicators */}
          <div className="flex flex-wrap items-center gap-6 text-xs font-mono">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{currentTime || "15:46:18"}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>LATENCY: 12ms</span>
            </div>
            <button 
              onClick={() => setIsCoPilotOpen(true)}
              className="px-4 py-1.5 bg-gradient-to-r from-purple-600/20 to-cyan-600/20 hover:from-purple-600/30 hover:to-cyan-600/30 border border-cyan-500/30 text-cyan-400 rounded-lg flex items-center gap-1.5 transition-all font-semibold cursor-pointer select-none"
            >
              <Bot className="w-3.5 h-3.5" />
              AI Co-Pilot
            </button>
            {emergencyActive && (
              <button 
                onClick={handleResetSimulator}
                className="px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-lg flex items-center gap-1.5 transition-all font-semibold"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset Dashboard
              </button>
            )}
          </div>
        </header>

        {/* Row 2: Digital Twin Stadium Section */}
        <section className="max-w-7xl mx-auto w-full mb-10 z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Map visualization on Left (Span 8) */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            <h2 className="font-display font-black text-xs text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-cyan-400 animate-pulse" />
              Digital Twin Stadium Map
            </h2>
            <DigitalTwinStadium 
              emergencyActive={emergencyActive}
              selectedEntity={selectedEntity}
              onSelectEntity={(name, type) => {
                setSelectedEntity(name);
                setSelectedEntityType(type);
              }}
              simStage={simStage}
              simSeconds={simSeconds}
            />
          </div>

          {/* Details Side Panel on Right (Span 4) */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <h2 className="font-display font-black text-xs text-slate-400 uppercase tracking-widest mb-1">
              Telemetry Inspector
            </h2>
            <TelemetryInspector 
              selectedEntity={selectedEntity}
              emergencyActive={emergencyActive}
              onClose={() => {
                setSelectedEntity(null);
                setSelectedEntityType(null);
              }}
            />
          </div>
        </section>

        {/* Main Grid: 3-column Layout */}
        <main className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start flex-grow z-10">
          
          {/* Left Column: KPI metrics (Span 4) */}
          <div className="lg:col-span-4 flex flex-col gap-6 w-full">
            <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-6">
              <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                Telemetry & KPIs
              </h3>

              {/* KPI 1: Crowd Density */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Users className="w-4 h-4 text-cyan-400" />
                    Crowd Density
                  </span>
                  <motion.span 
                    key={kpis.crowdDensity}
                    initial={{ scale: 1.2, color: "#22c55e" }}
                    animate={{ scale: 1, color: kpis.crowdDensity > 85 ? "#ef4444" : "#22c55e" }}
                    className="font-mono font-bold"
                  >
                    {kpis.crowdDensity}%
                  </motion.span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <motion.div 
                    className={`h-full bg-gradient-to-r ${kpis.crowdDensity > 85 ? "from-red-500 to-rose-600" : "from-cyan-500 to-blue-500"}`}
                    initial={{ width: "72%" }}
                    animate={{ width: `${kpis.crowdDensity}%` }}
                    transition={{ type: "spring", stiffness: 80 }}
                  />
                </div>
              </div>

              {/* KPI 2: Security Status */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <Shield className="w-4 h-4 text-purple-400" />
                  Security Status
                </span>
                <motion.span 
                  key={kpis.securityStatus}
                  initial={{ y: -5, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className={`font-mono text-xs font-bold px-2.5 py-1 rounded-md border ${
                    kpis.securityStatus === "NORMAL" 
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                      : "bg-red-500/10 border-red-500/20 text-red-400 animate-pulse"
                  }`}
                >
                  {kpis.securityStatus}
                </motion.span>
              </div>

              {/* KPI 3: Medical Incidents */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  Medical Incidents
                </span>
                <motion.span 
                  key={kpis.medicalIncidents}
                  initial={{ scale: 1.3 }}
                  animate={{ scale: 1 }}
                  className={`font-mono text-xs font-bold px-2.5 py-1 rounded-md border ${
                    kpis.medicalIncidents === 0 
                      ? "bg-slate-900 border-white/5 text-slate-400" 
                      : "bg-red-500/10 border-red-500/20 text-red-400 animate-bounce"
                  }`}
                >
                  {kpis.medicalIncidents} ACTIVE
                </motion.span>
              </div>

              {/* KPI 4: Parking Occupancy */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Car className="w-4 h-4 text-purple-400" />
                    Parking Occupancy
                  </span>
                  <span className="font-mono font-bold text-slate-300">{kpis.parkingOccupancy}%</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                    initial={{ width: "84%" }}
                    animate={{ width: `${kpis.parkingOccupancy}%` }}
                    transition={{ type: "spring", stiffness: 80 }}
                  />
                </div>
              </div>

              {/* KPI 5: Active Volunteers */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <HeartHandshake className="w-4 h-4 text-emerald-400" />
                  Active Volunteers
                </span>
                <motion.span 
                  key={kpis.activeVolunteers}
                  className="font-mono text-xs font-bold text-white"
                >
                  {kpis.activeVolunteers} / 150
                </motion.span>
              </div>

              {/* KPI 6: Venue Health */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    Venue Health
                  </span>
                  <motion.span 
                    key={kpis.venueHealth}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    className={`font-mono text-xs font-bold ${kpis.venueHealth < 50 ? "text-red-400" : "text-emerald-400"}`}
                  >
                    {kpis.venueHealth}%
                  </motion.span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <motion.div 
                    className={`h-full bg-gradient-to-r ${kpis.venueHealth < 50 ? "from-red-500 to-rose-600" : "from-emerald-500 to-teal-500"}`}
                    initial={{ width: "98%" }}
                    animate={{ width: `${kpis.venueHealth}%` }}
                    transition={{ type: "spring", stiffness: 80 }}
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Center Column: Operations Timeline (Span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6 w-full">
            <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-6 h-full min-h-[400px]">
              <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3 flex items-center justify-between">
                AI Operations Timeline
                {isPredictiveMode ? (
                  <span className="text-[10px] text-purple-400 font-mono px-2 py-0.5 rounded bg-purple-950 border border-purple-800 animate-pulse flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-purple-400" />
                    PREDICTIVE (10M PROJECTION)
                  </span>
                ) : (
                  <span className="text-[10px] text-cyan-400 font-mono px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800 animate-pulse">
                    LIVE STREAMING
                  </span>
                )}
              </h3>

              {/* Predictive Timeline Simulator Controller Bar */}
              <div className="flex flex-col gap-3 p-3 rounded-xl bg-white/5 border border-white/5 text-xs font-mono text-slate-300">
                <div className="flex items-center justify-between gap-3">
                  {!isPredictiveMode ? (
                    <button 
                      onClick={handleStartPredictive}
                      className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-purple-200 animate-pulse" />
                      🔮 Run 10M Simulation
                    </button>
                  ) : (
                    <div className="flex items-center justify-between w-full gap-2">
                      <div className="flex items-center gap-2">
                        {predictPaused ? (
                          <button 
                            onClick={() => setPredictPaused(false)}
                            className="p-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                            title="Play Simulation"
                          >
                            <Play className="w-3.5 h-3.5 fill-purple-400" />
                          </button>
                        ) : (
                          <button 
                            onClick={() => setPredictPaused(true)}
                            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                            title="Pause Simulation"
                          >
                            <Pause className="w-3.5 h-3.5 animate-pulse" />
                          </button>
                        )}
                        <button 
                          onClick={() => { setPredictOffset(0); setPredictPaused(false); }}
                          className="p-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                          title="Restart Simulation"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button 
                        onClick={handleResetPredictive}
                        className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg flex items-center justify-center cursor-pointer transition-colors font-bold text-[10px]"
                      >
                        Reset to Live
                      </button>
                    </div>
                  )}
                </div>

                {isPredictiveMode && (
                  <div className="flex flex-col gap-1.5 pt-1.5 border-t border-white/5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span>SIMULATED TIME OFFSET:</span>
                      <span className="font-bold text-purple-400">+{predictOffset} MINUTES</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input 
                        type="range" 
                        min="0" 
                        max="10" 
                        value={predictOffset} 
                        onChange={(e) => {
                          setPredictOffset(parseInt(e.target.value));
                          setPredictPaused(true);
                        }}
                        className="w-full accent-purple-500 cursor-pointer h-1 bg-slate-900 rounded-lg appearance-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-4 overflow-y-auto max-h-[350px] pr-2 scrollbar">
                <AnimatePresence initial={false}>
                  {timeline.map((event, idx) => (
                    <motion.div
                      key={event.time + idx}
                      initial={{ opacity: 0, x: -20, height: 0 }}
                      animate={{ opacity: 1, x: 0, height: "auto" }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="relative flex items-start gap-4 pb-2 border-l border-white/5 pl-4 ml-2"
                    >
                      {/* Bullet node */}
                      <div className={`absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full border border-[#030014] ${
                        event.type === "error" 
                          ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" 
                          : event.type === "warning" 
                          ? "bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.8)]"
                          : event.type === "success"
                          ? "bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                          : "bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]"
                      }`} />

                      <div className="flex flex-col gap-1.5 text-left w-full">
                        <div className="flex items-center justify-between gap-4">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                            event.type === "error"
                              ? "bg-red-500/10 text-red-400 border border-red-500/20"
                              : event.type === "warning"
                              ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                              : event.type === "success"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          }`}>
                            {event.badge}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">{event.time}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {event.message}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right Column: AI Recommendations (Span 3) */}
          <div className="lg:col-span-3 flex flex-col gap-6 w-full">
            <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
              <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                AI Recommendations
              </h3>

              <div className="flex flex-col gap-4">
                {recommendations.map((rec, index) => {
                  const RecIcon = rec.icon;
                  return (
                    <div 
                      key={index}
                      className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col gap-3 text-left relative hover:border-cyan-400/30 transition-all duration-300 group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs text-slate-300 font-bold group-hover:text-cyan-300 transition-colors">
                          {rec.title}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-cyan-400 bg-cyan-950 border border-cyan-800 px-1.5 py-0.5 rounded">
                          {rec.confidence}%
                        </span>
                      </div>
                      
                      <button
                        onClick={() => setSelectedRec(rec)}
                        className="text-[10px] font-semibold text-slate-400 hover:text-cyan-400 transition-colors inline-flex items-center gap-1 cursor-pointer self-start"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        Explain Why
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </main>

        {/* Bottom Simulate Emergency Button Area */}
        <div className="max-w-7xl mx-auto w-full mt-10 mb-6 flex flex-col items-center justify-center z-10">
          <button
            onClick={handleSimulateEmergency}
            disabled={isAnalyzing || emergencyActive}
            className={`w-full max-w-lg py-5 px-8 text-center text-sm font-semibold rounded-xl tracking-wider uppercase border border-red-500/20 transition-all duration-500 cursor-pointer ${
              emergencyActive
                ? "bg-red-950/20 text-red-500/50 cursor-not-allowed border-red-950/10 shadow-none"
                : isAnalyzing
                ? "bg-slate-900 text-yellow-400 cursor-wait shadow-none border-yellow-500/20"
                : "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-[0_0_30px_rgba(239,68,68,0.25)] hover:shadow-[0_0_40px_rgba(244,63,94,0.4)] hover:scale-[1.02] active:scale-[0.98]"
            }`}
          >
            {isAnalyzing 
              ? "AI Operations Analysing Sensor Feeds..." 
              : emergencyActive 
              ? "🚨 Simulated Emergency In Progress" 
              : "🚨 Simulate Emergency Incident"}
          </button>
        </div>

        {/* AI Reasoning Explain Modal */}
        <AnimatePresence>
          {selectedRec && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", stiffness: 100, damping: 15 }}
                className="max-w-lg w-full glassmorphism rounded-2xl border border-white/10 p-6 relative shadow-2xl text-left"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-600 to-purple-600 opacity-5 blur-2xl pointer-events-none"></div>

                <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <BrainCircuit className="w-5 h-5 text-cyan-400 animate-pulse" />
                    <h4 className="font-display font-black text-sm text-white uppercase tracking-widest">
                      AI Decision Analysis Engine
                    </h4>
                  </div>
                  <button 
                    onClick={() => setSelectedRec(null)}
                    className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4 text-xs sm:text-sm">
                  {/* Decision Name */}
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black block mb-1">PROPOSED DECISION</span>
                    <p className="text-white font-bold text-sm leading-relaxed">{selectedRec.title}</p>
                  </div>

                  {/* Telemetry projections parameters grid */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                      <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Confidence</span>
                      <span className="text-cyan-400 font-mono text-xs font-black">{selectedRec.confidence}%</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                      <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Risk Level</span>
                      <span className={`font-mono text-xs font-black uppercase ${
                        selectedRec.riskLevel === "CRITICAL" || selectedRec.riskLevel === "HIGH" 
                          ? "text-red-400" 
                          : selectedRec.riskLevel === "MODERATE"
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }`}>{selectedRec.riskLevel}</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                      <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Est. Recovery</span>
                      <span className="text-purple-400 font-mono text-xs font-black">{selectedRec.recoveryTime}</span>
                    </div>
                  </div>

                  {/* Expected Impact Card */}
                  <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Expected Impact</span>
                    <p className="text-slate-300 font-mono text-[11px] leading-relaxed">
                      {selectedRec.expectedImpact}
                    </p>
                  </div>

                  {/* AI Reasoning (Decision logic) */}
                  <div className="space-y-1 bg-cyan-950/15 border border-cyan-800/10 rounded-xl p-4">
                    <span className="text-[10px] text-cyan-400 uppercase tracking-widest font-black block mb-1">AI Decision Reasoning</span>
                    <p className="text-slate-300 text-xs leading-relaxed font-sans">
                      {selectedRec.reasoning}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button 
                    onClick={() => setSelectedRec(null)}
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white rounded-xl text-xs font-semibold transition-all shadow-lg cursor-pointer"
                  >
                    Acknowledge Projections
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
        {/* Stage 1: Emergency Alert Scanning Modal */}
        <AnimatePresence>
          {simStage === "stage1" && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="max-w-md w-full glassmorphism rounded-2xl border border-red-500/30 p-8 text-center flex flex-col items-center gap-6 shadow-[0_0_50px_rgba(239,68,68,0.25)] relative"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-red-600 to-purple-600 opacity-5 blur-xl pointer-events-none"></div>

                <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center animate-pulse">
                  <AlertTriangle className="w-8 h-8 text-red-500 animate-bounce" />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-display font-black text-xl text-white tracking-wider uppercase text-red-500 animate-pulse">
                    CRITICAL ALERT DETECTED
                  </h3>
                  <p className="text-slate-400 text-xs font-mono uppercase tracking-widest">
                    AI COO TELEMETRY SCANNING STATUS
                  </p>
                </div>
                
                <div className="w-full bg-white/5 border border-white/5 rounded-xl p-4 text-left font-mono text-xs space-y-2.5">
                  <div className="flex justify-between"><span className="text-slate-500">EVENT:</span><span className="text-white font-bold">CROWD SURGE</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">LOCATION:</span><span className="text-red-400 font-bold">GATE B CONCOURSE</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">SEVERITY:</span><span className="text-red-500 font-bold">HIGH (91% density)</span></div>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-center gap-2.5 text-cyan-400 font-mono text-[10px] tracking-widest uppercase animate-pulse">
                    <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                    <span>AI Analysis in Progress...</span>
                  </div>
                  <div className="px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full flex items-center gap-1.5 animate-pulse mt-1 select-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    <span className="text-[9px] font-bold font-mono text-red-400">SPEED: 4× REAL TIME</span>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Stage 4: AI Response Actions console */}
        <AnimatePresence>
          {(simStage === "stage2" || simStage === "stage3" || simStage === "stage4" || simStage === "stage5" || simStage === "stage2_3_4") && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.95 }}
              className="fixed bottom-24 left-6 md:left-12 max-w-sm w-full glassmorphism rounded-2xl border border-cyan-500/30 p-5 shadow-2xl z-40 text-left"
            >
              <div className="flex items-center gap-2 border-b border-cyan-500/20 pb-3 mb-4">
                <BrainCircuit className="w-5 h-5 text-cyan-400 animate-pulse" />
                <h4 className="font-display font-black text-[10px] text-white uppercase tracking-widest">
                  AI Automated Response Actions
                </h4>
              </div>
              <div className="space-y-3 font-mono text-[10px]">
                {activeActions.map((action) => (
                  <div key={action.id} className="flex items-center justify-between gap-3">
                    <span className="text-slate-300">{action.label}</span>
                    <span className={`font-bold px-2 py-0.5 rounded text-[8px] tracking-wider transition-all duration-300 ${
                      action.status === "completed" 
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                        : action.status === "active"
                        ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 animate-pulse"
                        : action.status === "dispatching"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                        : "bg-slate-900 text-slate-500 border border-white/5"
                    }`}>
                      {action.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage 5: Incident Managed Summary Modal */}
        <AnimatePresence>
          {simStage === "stage5" && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-md w-full glassmorphism rounded-2xl border border-emerald-500/30 p-8 text-left shadow-2xl relative"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-600 to-teal-600 opacity-5 blur-xl pointer-events-none"></div>

                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-400 animate-bounce animate-duration-1000" />
                    <h4 className="font-display font-bold text-white text-base">
                      Incident Successfully Managed
                    </h4>
                  </div>
                  <button 
                    onClick={() => setSimStage("idle")}
                    className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4 text-xs sm:text-sm mb-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3.5">
                      <span className="text-[10px] text-slate-500 block uppercase font-semibold">Recovery Time</span>
                      <span className="text-white font-mono text-base font-bold text-cyan-400">12.4 Seconds</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3.5">
                      <span className="text-[10px] text-slate-500 block uppercase font-semibold">AI Confidence</span>
                      <span className="text-white font-mono text-base font-bold text-purple-400">99%</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold block">RESOLUTION ACTION ANALYSIS</span>
                    <p className="text-slate-300 leading-relaxed text-xs">
                      The AI Chief Operating Officer successfully mitigated the concourse congestion at Gate B by opening Gate C bypass turnstiles, dispatching security patrol units, deploying medical squads M-2, and guiding crowd traffic through field volunteers. Crowd flow has stabilized.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <button 
                    onClick={handleStartReplay}
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white rounded-xl text-xs font-semibold transition-all shadow-lg cursor-pointer"
                  >
                    ▶ Replay Incident
                  </button>
                  <button 
                    onClick={() => { setSimStage("idle"); handleResetSimulator(); }}
                    className="px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Acknowledge & Close
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Speed Badge overlay shown during emergency simulation */}
        <AnimatePresence>
          {isSimulating && simStage !== "stage1" && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-6 right-6 z-40 bg-red-500/10 border border-red-500/20 px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-lg select-none"
            >
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              <span className="font-mono text-[9px] text-red-400 font-black uppercase tracking-widest">
                Simulation Speed: 4× Real Time
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage 6: Simulator Realistic Incident Summary Modal */}
        <AnimatePresence>
          {simStage === "stage6" && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-md w-full glassmorphism rounded-2xl border border-emerald-500/30 p-8 text-left shadow-2xl relative"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-600 to-teal-600 opacity-5 blur-xl pointer-events-none"></div>

                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-400 animate-bounce" />
                    <h4 className="font-display font-bold text-white text-base">
                      Incident Summary Report
                    </h4>
                  </div>
                  <button 
                    onClick={() => { setSimStage("idle"); handleResetSimulator(); }}
                    className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4 text-xs font-mono mb-6">
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                      <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Total Response Time</span>
                      <span className="text-white text-xs font-black text-cyan-400">45.0s (Demo) / 3.0m (Real)</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                      <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">AI Confidence</span>
                      <span className="text-white text-xs font-black text-purple-400">99.0% Accuracy</span>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between border-b border-white/5 pb-1.5">
                      <span className="text-slate-400">Security Units Deployed:</span>
                      <span className="text-white font-bold">4 Patrol Squads</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1.5">
                      <span className="text-slate-400">Volunteers Activated:</span>
                      <span className="text-white font-bold">18 Safety Supervisors</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1.5">
                      <span className="text-slate-400">Medical Teams Used:</span>
                      <span className="text-white font-bold">2 Medic Squads</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Estimated Congestion Reduced:</span>
                      <span className="text-emerald-400 font-bold">84% Reduction</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-[10px] font-bold">
                    <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400 animate-pulse" />
                    <span>FINAL STATUS: SITUATION STABILIZED</span>
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <button 
                    onClick={handleStartReplay}
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white rounded-xl text-xs font-semibold transition-all shadow-lg cursor-pointer"
                  >
                    ▶ Replay Incident
                  </button>
                  <button 
                    onClick={() => { setSimStage("idle"); handleResetSimulator(); }}
                    className="px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Acknowledge & Close
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Playback Controls Console for Replay Mode */}
        <AnimatePresence>
          {isReplaying && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 max-w-xl w-full glassmorphism rounded-2xl border border-cyan-500/40 p-4 shadow-[0_0_40px_rgba(6,182,212,0.2)] z-50 flex flex-col gap-3 text-left"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                  <span className="font-mono text-[10px] text-cyan-400 font-bold uppercase tracking-wider">
                    AI COO REPLAY SYSTEM // INCIDENT_LOG_B
                  </span>
                </div>
                <button
                  onClick={handleExitReplay}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-white/5 relative">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-purple-600 h-full rounded-full transition-all duration-100 ease-linear"
                  style={{ width: `${replayProgress}%` }}
                />
              </div>

              {/* Controls Grid */}
              <div className="flex items-center justify-between text-xs font-mono pt-1">
                <div className="flex items-center gap-3">
                  {replayPaused ? (
                    <button 
                      onClick={() => setReplayPaused(false)}
                      className="p-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Play className="w-4 h-4 fill-cyan-400" />
                    </button>
                  ) : (
                    <button 
                      onClick={() => setReplayPaused(true)}
                      className="p-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Pause className="w-4 h-4 fill-purple-400" />
                    </button>
                  )}
                  <button 
                    onClick={handleRestartReplay}
                    className="p-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono">
                  <span>PROGRESS: <strong className="text-white">{Math.round(replayProgress)}%</strong></span>
                  <span>STAGE: <strong className="text-cyan-400 uppercase">
                    {replayProgress < 20 ? "INIT" : replayProgress < 50 ? "ALERT" : replayProgress < 85 ? "MITIGATION" : "STABILIZED"}
                  </strong></span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer copyright */}
        <footer className="max-w-7xl mx-auto w-full text-center text-xs text-slate-600 border-t border-white/5 pt-6 mt-12 z-10">
          <span>© {new Date().getFullYear()} StadiumVerse AI. Simulated Mission Control console.</span>
        </footer>
      </motion.div>

      {/* Fullscreen Loading Overlay overlaying the pre-rendered Dashboard */}
      <AnimatePresence>
        {isBooting && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="fixed inset-0 bg-[#02000d] z-50 flex flex-col items-center justify-center p-6 select-none pointer-events-auto"
          >
            {/* Scanline overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(6,182,212,0.03)_50%,rgba(0,0,0,0.15)_50%)] bg-[length:100%_4px] pointer-events-none"></div>
            
            {/* Background glow spot */}
            <div className="absolute w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[120px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

            <style>{`
              @keyframes loader-progress {
                from { width: 0%; }
                to { width: 100%; }
              }
            `}</style>

            <div className="max-w-md w-full glassmorphism rounded-xl border border-cyan-500/20 p-6 relative overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.1)] text-left">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4 mb-8">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400 animate-pulse" />
                  <span className="font-semibold tracking-wider uppercase text-[10px] text-cyan-400">SV_AI_OPERATING_SYSTEM</span>
                </div>
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
              </div>

              {/* Status */}
              <div className="flex flex-col gap-2 mb-6 text-center">
                <span className="text-sm font-semibold tracking-wide text-cyan-300">
                  Initializing StadiumVerse AI
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  Loading Mission Control Telemetry...
                </span>
              </div>

              {/* Progress bar */}
              <div className="flex flex-col gap-2">
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden p-[1px] border border-cyan-500/10">
                  <div className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full animate-[loader-progress_1.5s_linear_forwards]" />
                </div>
                <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono tracking-widest mt-1">
                  <span>SYS_INIT</span>
                  <span>1.5s SECURE_BOOT</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible AI Co-Pilot Slide-out Drawer Panel */}
      <AnimatePresence>
        {isCoPilotOpen && (
          <>
            {/* Backdrop blur overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCoPilotOpen(false)}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1.5px] cursor-pointer"
            />

            {/* Sidebar container */}
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
              className="fixed right-0 top-0 h-screen w-[380px] sm:w-[420px] bg-[#030014]/90 backdrop-blur-md border-l border-white/10 z-50 flex flex-col p-6 shadow-2xl text-left select-none"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
                  <div>
                    <h3 className="font-display font-black text-sm text-white tracking-wider">
                      AI Co-Pilot
                    </h3>
                    <p className="text-[8px] text-slate-500 font-mono tracking-widest uppercase">
                      StadiumVerse Operating Officer
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCoPilotOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Message Scroll Area */}
              <div className="flex-grow overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-white/10 mb-4">
                {coPilotMessages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex flex-col max-w-[85%] ${msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      {msg.sender === "ai" ? (
                        <>
                          <Bot className="w-3 h-3 text-cyan-400" />
                          <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider">AI_COO</span>
                        </>
                      ) : (
                        <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider">Operator</span>
                      )}
                    </div>

                    <div className={`p-3 rounded-xl border text-[11px] leading-relaxed font-mono ${
                      msg.sender === "user" 
                        ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-200 rounded-tr-none" 
                        : "bg-white/5 border-white/5 text-slate-200 rounded-tl-none"
                    }`}>
                      {msg.isAnalyzing ? (
                        <div className="flex items-center gap-2 text-cyan-400 select-none animate-pulse">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Analyzing Stadium...</span>
                        </div>
                      ) : (
                        msg.text
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Suggested Prompts List */}
              <div className="border-t border-white/5 pt-4 mb-4 flex flex-col gap-2">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold">Suggested Protocols</span>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {[
                    "Why is Gate B congested?",
                    "Predict the next bottleneck.",
                    "Show active incidents.",
                    "Recommend the safest action.",
                    "Explain your previous decision.",
                    "How many volunteers are active?",
                    "Show overall stadium health."
                  ].map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendPrompt(prompt)}
                      disabled={isChatAnalyzing}
                      className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 disabled:opacity-50 text-slate-400 hover:text-white border border-white/5 rounded-lg text-[9px] font-mono text-left transition-colors cursor-pointer select-none truncate max-w-full"
                    >
                      💡 {prompt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Text Input Field */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (chatInput.trim() && !isChatAnalyzing) {
                    handleSendPrompt(chatInput);
                    setChatInput("");
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={isChatAnalyzing}
                  placeholder={isChatAnalyzing ? "AI is reasoning..." : "Ask the AI Chief Operating Officer..."}
                  className="flex-grow bg-slate-900 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/30 font-mono disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isChatAnalyzing || !chatInput.trim()}
                  className="p-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
