import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Zap, 
  Brain, 
  Database, 
  Globe, 
  ShieldCheck, 
  Send, 
  Cpu, 
  Sparkles,
  Search,
  Settings,
  Terminal,
  Activity
} from "lucide-react";

function ThinkingBrain({ isThinking }: { isThinking: boolean }) {
  const [filterColor, setFilterColor] = useState("hue-rotate(0deg)");

  useEffect(() => {
    let interval: any;
    if (isThinking) {
      interval = setInterval(() => {
        const degrees = Math.floor(Math.random() * 360);
        setFilterColor(`hue-rotate(${degrees}deg)`);
      }, 1000);
    } else {
      setFilterColor("hue-rotate(0deg)");
    }
    return () => clearInterval(interval);
  }, [isThinking]);

  return (
    <div className="relative w-64 h-64 flex items-center justify-center">
      {/* Smoke/Glow Effect Layer */}
      <AnimatePresence>
        {isThinking && (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 0.6, scale: 1.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
              className="absolute inset-0 bg-gradient-to-tr from-cyan-500/30 via-purple-500/20 to-blue-500/30 blur-[60px] rounded-full mix-blend-screen"
            />
            {/* Tiny Flying Particles */}
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  x: Math.random() * 60 - 30, 
                  y: Math.random() * 60 - 30,
                  opacity: 0,
                  scale: 0
                }}
                animate={{ 
                  x: (Math.random() - 0.5) * 300, 
                  y: -Math.random() * 200 - 100,
                  opacity: [0, 1, 0.8, 0],
                  scale: [0, 1.2, 0.8, 0]
                }}
                transition={{ 
                  duration: 2 + Math.random() * 3, 
                  repeat: Infinity, 
                  delay: Math.random() * 2,
                  ease: "easeOut"
                }}
                className="absolute w-1.5 h-1.5 bg-cyan-200 rounded-full shadow-[0_0_12px_rgba(34,211,238,0.8)]"
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {/* The Brain Image */}
      <motion.div
        animate={{ 
          scale: isThinking ? [1, 1.05, 1] : 1,
          filter: isThinking ? `${filterColor} drop-shadow(0 0 20px rgba(6,182,212,0.4))` : "hue-rotate(0deg) drop-shadow(0 0 10px rgba(6,182,212,0.2))"
        }}
        transition={{ 
          scale: { duration: 4, repeat: Infinity, ease: "easeInOut" },
          filter: { duration: 1 }
        }}
        className="relative z-10 w-full h-full flex items-center justify-center p-4"
      >
        <img 
          src="https://i.postimg.cc/x8mH3BHy/DALL-E-2025-03-16-08-55-25-A-futuristic-digital-human-brain-with-neon-effects-glowing-with-elect.webp" 
          alt="Futuristic Brain"
          className="w-full h-full object-contain drop-shadow-2xl"
          referrerPolicy="no-referrer"
        />
        
        {/* Pulsing Core Overlay */}
        {isThinking && (
          <motion.div 
            animate={{ opacity: [0.1, 0.4, 0.1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute inset-0 bg-cyan-400 opacity-20 mix-blend-overlay rounded-full blur-3xl pointer-events-none"
          />
        )}
      </motion.div>
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [status, setStatus] = useState({ core: "", recent: [] });
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await fetch("/api/status");
      const data = await res.json();
      setStatus(data);
    } catch (e) {
      console.warn("Status fetch failed");
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input }),
      });
      const data = await res.json();
      
      const assistantMsg = { 
        role: "assistant", 
        content: data.response,
        action: data.action,
        context: data.contextSummary,
        thinking: "Context integrated. Reasoned response generated via optimal cognitive tier."
      };
      setMessages(prev => [...prev, assistantMsg]);
      fetchStatus();
    } catch (error) {
      setMessages(prev => [...prev, { role: "system", content: "Tier Failure. Cognitive pathways disrupted." }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30">
      {/* Background Ornaments */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-900/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-900/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 flex h-screen max-w-[1600px] mx-auto overflow-hidden">
        {/* Left Sidebar: Cognitive Monitoring */}
        <aside className="w-80 border-r border-slate-800 bg-slate-900/50 backdrop-blur-xl p-6 hidden lg:flex flex-col gap-8">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-white/5 rounded-xl border border-white/10 shadow-xl backdrop-blur-sm">
              <img src="https://i.postimg.cc/59CQJP8v/Spha-Apps-Logo-2.png" alt="Spha Logo" className="w-10 h-10 object-contain" />
            </div>
            <div>
              <h1 className="font-bold tracking-tight text-xl bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                UMSIZI OS
              </h1>
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">Stateful Agent v2.4</span>
            </div>
          </div>

          <div className="space-y-6">
            <section>
              <h2 className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                <Activity className="w-3 h-3" /> System Vitals
              </h2>
              <div className="space-y-3">
                <VitalRow label="UMABONAKUDE Tier" status="Active" color="text-green-400" />
                <VitalRow label="Memory Recall" status="Syncing" color="text-cyan-400" />
                <VitalRow label="Web Dexterity" status="Ready" color="text-indigo-400" />
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                <Database className="w-3 h-3" /> Core Memory (RAM)
              </h2>
              <div className="bg-slate-950/50 rounded-lg p-3 border border-slate-800 text-[11px] font-mono text-cyan-400/80 leading-relaxed max-h-40 overflow-y-auto">
                <p>⛬ {status.core || "Initializing OS layers..."}</p>
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                <Search className="w-3 h-3" /> Recent Recall
              </h2>
              <div className="space-y-2">
                {status.recent.length > 0 ? status.recent.map((m: any, i: number) => (
                  <div key={i} className="text-[10px] p-2 bg-slate-800/30 rounded border border-slate-800/50 hover:bg-slate-800/50 cursor-pointer transition-colors truncate">
                    {m.prompt}
                  </div>
                )) : (
                  <div className="text-[10px] text-slate-600 italic px-2">No recent memories...</div>
                )}
              </div>
            </section>
          </div>

          <div className="mt-auto flex items-center justify-between p-4 bg-slate-800/20 rounded-xl border border-slate-800/50">
            <Settings className="w-4 h-4 text-slate-500 hover:text-white cursor-pointer transition-colors" />
            <Terminal className="w-4 h-4 text-slate-500 hover:text-white cursor-pointer transition-colors" />
            <ShieldCheck className="w-4 h-4 text-cyan-500 hover:text-cyan-400 cursor-pointer transition-colors" />
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 flex flex-col min-w-0 bg-slate-950/50 backdrop-blur-sm">
          {/* Header */}
          <header className="h-16 border-b border-slate-800/50 bg-slate-900/30 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30">
            <div className="flex items-center gap-4">
              <div className="lg:hidden flex items-center gap-2 mr-2">
                <img src="https://i.postimg.cc/59CQJP8v/Spha-Apps-Logo-2.png" alt="Spha Logo" className="w-8 h-8 object-contain" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-xs font-bold text-white flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                  Cognitive Session Active
                </h1>
                <p className="text-[9px] text-slate-500 font-mono uppercase tracking-widest">Core Status: Optimized</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Chat Interface */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 custom-scrollbar">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-12 animate-in fade-in duration-1000">
                <div className="flex flex-col items-center gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="p-3 bg-white/5 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-md"
                  >
                    <img src="https://i.postimg.cc/59CQJP8v/Spha-Apps-Logo-2.png" alt="Spha Logo" className="w-16 h-16 object-contain" />
                  </motion.div>
                  <ThinkingBrain isThinking={isThinking} />
                </div>
                <div className="space-y-4">
                  <h2 className="text-3xl font-bold tracking-tight">I am UMSIZI.</h2>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    Deploy your requirements. I operate with absolute technical certainty, utilizing stateful multi-tiered cognitive logic and persistent memory.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 w-full">
                  <QuickAction icon={<Globe />} label="Web Extraction" sub="Smart DOM Trees" />
                  <QuickAction icon={<Zap />} label="Cognitive Flush" sub="Reset Tiers" />
                </div>
              </div>
            )}

            <AnimatePresence>
              {messages.map((m, idx) => (
                <MessageBubble key={`msg-${idx}`} message={m} />
              ))}
              {isThinking && (
                <div className="flex gap-4 max-w-3xl">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 text-[10px] font-mono text-cyan-500">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                      </span>
                      THINKING: Interleaved Cognition Active...
                    </div>
                    <div className="h-4 bg-slate-800/50 rounded-full w-48 overflow-hidden">
                      <div className="h-full bg-cyan-500/50 w-full animate-[progress_2s_infinite_ease-in-out]" />
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
            <div ref={chatEndRef} />
          </div>

          {/* Input Interface */}
          <div className="p-6 border-t border-slate-800/50 bg-slate-900/30 backdrop-blur-xl">
            <div className="max-w-4xl mx-auto relative">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Instruct UMSIZI..."
                className="w-full bg-slate-800/50 border border-slate-700/50 focus:border-cyan-500/50 focus:outline-none rounded-2xl py-4 pl-6 pr-16 text-sm placeholder:text-slate-500 transition-all font-sans shadow-inner"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isThinking}
                className="absolute right-2 top-2 p-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl text-white shadow-lg shadow-cyan-500/20 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
            <p className="mt-4 text-center text-[10px] text-slate-500 uppercase tracking-widest font-mono">
              Godly Interface Mode: Stateful / Persistent / Native
            </p>
          </div>
        </main>
      </div>
      
      <style>{`
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1e293b;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #334155;
        }
      `}</style>
    </div>
  );
}

function VitalRow({ label, status, color }: { label: string, status: string, color: string }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-slate-400">{label}</span>
      <span className={`${color} font-mono flex items-center gap-1.5`}>
        <span className="w-1 h-1 rounded-full bg-current shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
        {status}
      </span>
    </div>
  );
}

function QuickAction({ icon, label, sub }: { icon: React.ReactNode, label: string, sub: string }) {
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all cursor-pointer group text-left">
      <div className="text-slate-400 mb-2 group-hover:text-cyan-400 transition-colors">{icon}</div>
      <div className="font-semibold text-xs mb-0.5">{label}</div>
      <div className="text-[10px] text-slate-500 uppercase font-mono">{sub}</div>
    </div>
  );
}

const MessageBubble: React.FC<{ message: any }> = ({ message }) => {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-4 max-w-3xl ${isUser ? "ml-auto flex-row-reverse" : ""}`}
    >
      {!isUser && (
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isSystem ? "bg-red-500/10" : "bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20"}`}>
          {isSystem ? <ShieldCheck className="w-4 h-4 text-red-500" /> : <Brain className="w-4 h-4 text-white" />}
        </div>
      )}
      <div className={`space-y-2 ${isUser ? "text-right" : ""}`}>
        {message.thinking && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3 text-[10px] font-mono text-cyan-500 italic max-w-sm ml-0">
            <span className="opacity-50"># INTERLEAVED THINKING:</span> {message.thinking}
          </div>
        )}
        {message.action && message.action !== "Direct Response" && (
          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-3 text-[10px] font-mono text-cyan-400 max-w-sm ml-0 flex items-center gap-2">
            <Globe className="w-3 h-3 animate-pulse" />
            <span>AGENT ACTION: {message.action}</span>
          </div>
        )}
        <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
          isUser 
            ? "bg-slate-800 text-white" 
            : isSystem 
              ? "bg-red-500/10 border border-red-500/20 text-red-400"
              : "bg-slate-900 text-slate-200 border border-slate-800 shadow-sm"
        }`}>
          {message.content}
        </div>
        {message.context && message.context !== "Local Knowledge" && (
          <div className="text-[9px] text-slate-500 font-mono px-2 truncate max-w-xs overflow-hidden">
            [Grounding Info: {message.context}]
          </div>
        )}
      </div>
    </motion.div>
  );
}
