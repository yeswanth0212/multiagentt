import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Terminal, Brain, CheckCircle, Clock, Zap, Target, AlertTriangle, RotateCcw, ShieldCheck, HeartPulse } from 'lucide-react';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -20 }
};

export default function LiveTimeline() {
  const [events, setEvents] = useState([]);
  const [connected, setConnected] = useState(false);
  
  // Analytics State
  const [totalErrors, setTotalErrors] = useState(0);
  const [recoveries, setRecoveries] = useState(0);
  
  const endOfListRef = useRef(null);

  useEffect(() => {
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsHost = import.meta.env.DEV ? 'localhost:8000' : window.location.host;
    const ws = new WebSocket(`${wsProtocol}//${wsHost}/ws/dashboard`);

    ws.onopen = () => {
      setConnected(true);
      setEvents(prev => [...prev, {
        timestamp: new Date().toLocaleTimeString(),
        agent_name: 'Omium System',
        agent_id: 'SYS-000',
        task: 'WebSocket Telemetry Connected',
        status: 'Completed',
        isSystem: true
      }]);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setEvents(prev => [...prev, data]);
        
        if (data.status === 'Tool Error' || data.status === 'Failed') {
          setTotalErrors(prev => prev + 1);
        }
        if (data.status === 'Workflow Restored') {
          setRecoveries(prev => prev + 1);
        }
      } catch (e) {
        console.error('WebSocket parse error', e);
      }
    };

    ws.onclose = () => setConnected(false);

    return () => ws.close();
  }, []);

  useEffect(() => {
    endOfListRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  const getStatusConfig = (status) => {
    switch(status) {
      case 'Running':
      case 'Initializing': return { icon: Zap, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' };
      case 'Tool Error':
      case 'Failed': return { icon: AlertTriangle, color: 'text-rose-500', bg: 'bg-rose-500/10 border-rose-500/50 text-rose-400 animate-pulse' };
      case 'Retrying': return { icon: RotateCcw, color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/40 text-amber-400' };
      case 'Recovery Activated': return { icon: ShieldCheck, color: 'text-purple-400', bg: 'bg-purple-500/20 border-purple-500/50 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.4)]' };
      case 'Workflow Restored': return { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' };
      default: return { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/5 border-emerald-500/20' }; // Completed
    }
  };

  const healthScore = totalErrors === 0 ? 100 : Math.max(0, Math.round(((totalErrors - (totalErrors - recoveries)) / totalErrors) * 100));

  return (
    <motion.div initial="initial" animate="in" exit="out" variants={pageVariants} className="h-full flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Activity className="w-8 h-8 text-indigo-500" />
            Autonomous Operations
          </h2>
          <p className="text-zinc-400 mt-1">Real-time telemetry, tool error handling, and recovery orchestration.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 glass-morphism rounded-full">
          <div className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
          <span className="text-sm font-bold text-zinc-300">{connected ? 'Live Stream Active' : 'Disconnected'}</span>
        </div>
      </header>

      {/* Analytics Row */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <div className="glass-morphism rounded-2xl p-5 border border-white/5 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl"><HeartPulse className="w-6 h-6 text-emerald-400" /></div>
          <div><p className="text-xs text-zinc-400 uppercase tracking-wider font-bold">System Health</p><h3 className="text-2xl font-bold text-white">{healthScore}%</h3></div>
        </div>
        <div className="glass-morphism rounded-2xl p-5 border border-white/5 flex items-center gap-4">
          <div className="p-3 bg-rose-500/10 rounded-xl"><AlertTriangle className="w-6 h-6 text-rose-400" /></div>
          <div><p className="text-xs text-zinc-400 uppercase tracking-wider font-bold">Tool Failures</p><h3 className="text-2xl font-bold text-white">{totalErrors}</h3></div>
        </div>
        <div className="glass-morphism rounded-2xl p-5 border border-white/5 flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 rounded-xl"><ShieldCheck className="w-6 h-6 text-purple-400" /></div>
          <div><p className="text-xs text-zinc-400 uppercase tracking-wider font-bold">Autonomous Recoveries</p><h3 className="text-2xl font-bold text-white">{recoveries}</h3></div>
        </div>
        <div className="glass-morphism rounded-2xl p-5 border border-white/5 flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 rounded-xl"><Activity className="w-6 h-6 text-indigo-400" /></div>
          <div><p className="text-xs text-zinc-400 uppercase tracking-wider font-bold">Total Operations</p><h3 className="text-2xl font-bold text-white">{events.length}</h3></div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Timeline Panel */}
        <div className="col-span-2 glass-morphism rounded-[2rem] p-8 border border-indigo-500/10 flex flex-col overflow-hidden relative">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 blur-[100px] pointer-events-none" />
          
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-white/90">
            <Terminal className="w-5 h-5 text-indigo-400" />
            Execution Timeline
          </h3>
          
          <div className="flex-1 overflow-y-auto pr-4 space-y-4 custom-scrollbar">
            <AnimatePresence initial={false}>
              {events.map((ev, i) => {
                const config = getStatusConfig(ev.status);
                const StatusIcon = config.icon;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    className={`p-5 rounded-2xl border ${ev.isSystem ? 'bg-white/5 border-white/10' : config.bg} transition-colors duration-500`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`px-2 py-1 rounded text-[10px] font-mono font-bold ${ev.status.includes('Error') ? 'bg-rose-500 text-white' : 'bg-black/40 text-white/80'}`}>
                          {ev.agent_id}
                        </div>
                        <span className="font-bold text-white">{ev.agent_name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
                        <Clock className="w-3 h-3" />
                        [{ev.timestamp}]
                      </div>
                    </div>
                    
                    <p className="text-white/80 text-sm mb-3 font-medium">
                      <span className="text-white/50 font-normal">Task:</span> {ev.task}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wider">
                      <span className={`flex items-center gap-1.5 ${config.color}`}>
                        <StatusIcon className="w-4 h-4" />
                        {ev.status}
                      </span>
                      {ev.duration > 0 && (
                        <span className="text-zinc-500 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {ev.duration}s
                        </span>
                      )}
                      {ev.tool_used && ev.tool_used !== 'None' && (
                        <span className="text-purple-300 flex items-center gap-1 bg-purple-500/20 px-2 py-1 rounded">
                          <Activity className="w-3.5 h-3.5" /> Tool: {ev.tool_used}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <div ref={endOfListRef} />
          </div>
        </div>

        {/* Reasoning Panel */}
        <div className="col-span-1 glass-morphism rounded-[2rem] p-8 border border-emerald-500/10 flex flex-col">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-white/90">
            <Brain className="w-5 h-5 text-emerald-400" />
            AI Reasoning Feed
          </h3>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-6 custom-scrollbar">
            <AnimatePresence>
              {events.filter(e => e.result_summary && !e.isSystem).reverse().map((ev, i) => (
                <motion.div
                  key={`reasoning-${i}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`relative pl-6 border-l-2 ${ev.status.includes('Error') ? 'border-rose-500/50' : ev.status.includes('Recovery') ? 'border-purple-500/50' : 'border-emerald-500/30'} pb-6 last:pb-0`}
                >
                  <div className={`absolute left-[-5px] top-0 w-2 h-2 rounded-full ${ev.status.includes('Error') ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]' : ev.status.includes('Recovery') ? 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.8)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]'}`} />
                  
                  <div className="flex justify-between items-center mb-2">
                    <span className={`text-xs font-bold ${ev.status.includes('Error') ? 'text-rose-400' : ev.status.includes('Recovery') ? 'text-purple-400' : 'text-emerald-400'}`}>{ev.agent_name}</span>
                    {ev.confidence > 0 && (
                      <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-400 bg-black/20 px-2 py-1 rounded">
                        <Target className="w-3 h-3 text-emerald-500" />
                        Conf: {ev.confidence}%
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                    <p className="text-sm text-zinc-300 italic">"{ev.result_summary}"</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
