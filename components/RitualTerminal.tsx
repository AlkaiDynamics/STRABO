import React, { useState, useEffect, useRef } from 'react';
import { RitualLog } from '../types';
// Added missing Zap icon import
import { Zap } from 'lucide-react';

interface RitualTerminalProps {
  logs: RitualLog[];
  onCommand: (cmd: string) => void;
}

export const RitualTerminal: React.FC<RitualTerminalProps> = ({ logs, onCommand }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onCommand(input);
    setInput('');
  };

  const getTypeStyle = (type: RitualLog['type']) => {
    switch (type) {
      case 'error': return 'text-red-500 font-black';
      case 'success': return 'text-emerald-400 font-bold';
      case 'ritual': return 'text-amber-400 font-black italic glow-amber tracking-wider';
      case 'discovery': return 'text-blue-400 glow-blue font-black';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="h-full flex flex-col glass-panel p-8 pt-6 font-mono text-[12px] border-t-0 shadow-[inset_0_5px_15px_rgba(0,0,0,0.5)]">
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto mb-6 space-y-3 pr-6 custom-scrollbar"
      >
        <div className="text-slate-600 border-b border-white/5 pb-4 mb-6 flex justify-between font-black tracking-widest uppercase opacity-40">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></div>
            <span>Strabo_Console.os / core_v3.1</span>
          </div>
          <span>Topology_Status: Active</span>
        </div>
        
        {logs.map((log, i) => (
          <div key={i} className="flex gap-5 items-start group animate-in fade-in slide-in-from-left-4 duration-500">
            <span className="text-slate-700 whitespace-nowrap opacity-50 font-bold tracking-tighter tabular-nums">[{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
            <span className={`${getTypeStyle(log.type)} leading-relaxed tracking-wide`}>
              {log.type === 'ritual' ? '✦' : log.type === 'discovery' ? '👁' : log.type === 'error' ? '✖' : '›'} {log.message}
            </span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-4 bg-black/60 p-4 rounded-xl border border-white/5 group focus-within:border-blue-500/40 transition-all shadow-lg backdrop-blur-xl">
        <span className="text-blue-500 font-black opacity-60 group-focus-within:opacity-100 tracking-tighter select-none">strabo@topology:~$</span>
        <input 
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Command the topology... (Try /ritual map the core)"
          className="flex-1 bg-transparent border-none outline-none text-blue-50 placeholder-slate-700 tracking-wider font-medium"
          autoFocus
        />
        <div className="flex items-center px-2 opacity-20 group-focus-within:opacity-100 transition-opacity">
            <Zap className="w-3 h-3 text-amber-500 animate-pulse" />
        </div>
      </form>
    </div>
  );
};