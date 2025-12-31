import React, { useState, useCallback } from 'react';
import { Compass, Database, ShieldCheck, Activity, Search, Eye, Share2, Hexagon, Zap, Layers, Cpu } from 'lucide-react';
import { DataPlanet } from './components/DataPlanet';
import { AssetCard } from './components/AssetCard';
import { RitualTerminal } from './components/RitualTerminal';
import { STRABOAsset, Coordinates, RitualLog, AssetKind } from './types';
import { GeminiService } from './services/gemini';
import { INITIAL_ASSETS } from './constants';

const gemini = new GeminiService();

export default function App() {
  const [assets, setAssets] = useState<STRABOAsset[]>(INITIAL_ASSETS);
  const [selectedAsset, setSelectedAsset] = useState<STRABOAsset | null>(null);
  const [currentView, setCurrentView] = useState<Coordinates>({ phi: 0, theta: 0 });
  const [logs, setLogs] = useState<RitualLog[]>([
    { timestamp: Date.now(), type: 'info', message: 'Topology Navigator stabilized. Awaiting human intent.' },
    { timestamp: Date.now(), type: 'info', message: 'Atmospheric density optimal for semantic retrieval.' }
  ]);
  const [isRitualActive, setIsRitualActive] = useState(false);

  const addLog = useCallback((message: string, type: RitualLog['type'] = 'info') => {
    setLogs(prev => [...prev, { timestamp: Date.now(), type, message }].slice(-100));
  }, []);

  const smoothPanTo = useCallback((target: Coordinates) => {
    const start = { ...currentView };
    const duration = 2000;
    const startTime = performance.now();

    const animate = (time: number) => {
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 5); // Smooth quintic ease

        setCurrentView({
            phi: start.phi + (target.phi - start.phi) * ease,
            theta: start.theta + (target.theta - start.theta) * ease
        });

        if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [currentView]);

  const handleCommand = async (cmd: string) => {
    const args = cmd.trim().split(' ');
    const command = args[0].toLowerCase();

    if (command === '/nav') {
      const phi = parseFloat(args[1]);
      const theta = parseFloat(args[2]);
      if (!isNaN(phi) && !isNaN(theta)) {
        smoothPanTo({ phi, theta });
        addLog(`Orbital adjustment to: Φ ${phi.toFixed(4)} / Θ ${theta.toFixed(4)}`, 'success');
      }
    } else if (command === '/ritual' || command === '/search') {
      const intent = args.slice(1).join(' ');
      if (!intent) return addLog('The ritual demands an intent string.', 'error');
      
      setIsRitualActive(true);
      addLog(`Invoking semantic alignment for: "${intent}"`, 'ritual');
      
      try {
        const result = await gemini.locateByIntent(intent);
        addLog(`Ritual Chant: ${result.ritual_chant}`, 'ritual');
        addLog(`Geographer's Insight: ${result.observation}`, 'discovery');
        smoothPanTo({ phi: result.phi, theta: result.theta });
      } catch (err) {
        addLog('The planetary topology resisted the invocation.', 'error');
      } finally {
        setIsRitualActive(false);
      }
    } else if (command === '/distill' || command === '/summarize') {
        if (!selectedAsset) return addLog('Alchemy failed: No topological anchor selected.', 'error');
        
        setIsRitualActive(true);
        addLog(`Beginning distillation of artifact: [${selectedAsset.metadata.name}]`, 'ritual');

        try {
            const content = selectedAsset.content_preview || selectedAsset.metadata.description;
            const result = await gemini.transformAsset(content, command.slice(1));

            const newAsset: STRABOAsset = {
                id: crypto.randomUUID(),
                kind: AssetKind.EMBED,
                size: result.distillate.length,
                created_at: Date.now(),
                metadata: {
                    name: `Distillate_${selectedAsset.metadata.name}`,
                    description: result.summary,
                    tags: ['distilled', ...(selectedAsset.metadata.tags || [])]
                },
                coordinates: {
                    phi: (selectedAsset.coordinates.phi + result.dPhi) % (Math.PI * 2),
                    theta: Math.min(Math.PI, Math.max(0, selectedAsset.coordinates.theta + result.dTheta))
                },
                lineage: {
                    ritual_name: command.slice(1),
                    ritual_hash: 'b3:sig:' + Math.random().toString(36).substring(7),
                    input_assets: [selectedAsset.id],
                    timestamp: Date.now()
                },
                content_preview: result.distillate
            };

            setAssets(prev => [...prev, newAsset]);
            addLog(`Manifestation complete. Asset anchored at ΔΦ:${result.dPhi.toFixed(2)} ΔΘ:${result.dTheta.toFixed(2)}`, 'success');
            setSelectedAsset(newAsset);
            smoothPanTo(newAsset.coordinates);
        } catch (err) {
            addLog('The binary substrate rejected the transformation.', 'error');
        } finally {
            setIsRitualActive(false);
        }
    } else {
      addLog('Invalid invocation. Try /nav [phi] [theta] or /ritual [intent].', 'error');
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden select-none">
      {/* HUD Station Header */}
      <header className="flex items-center justify-between px-10 py-6 glass-panel border-b border-blue-500/20 z-30">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full group-hover:bg-amber-500/20 transition-all duration-1000"></div>
            <div className="w-14 h-14 border border-blue-400/40 rounded-full flex items-center justify-center bg-blue-950/20 relative z-10 shadow-[inset_0_0_10px_rgba(59,130,246,0.3)]">
              <Compass className="w-8 h-8 text-blue-400 glow-blue animate-[spin_120s_linear_infinite]" />
            </div>
          </div>
          <div className="flex flex-col">
            <h1 className="text-3xl font-black occult-text text-white tracking-[0.3em] leading-none mb-1">S.T.R.A.B.O.</h1>
            <p className="text-[10px] text-blue-500/80 mono-text tracking-[0.35em] font-bold uppercase">Latent Space Geographer • v3.1.0-Obsidian</p>
          </div>
        </div>
        
        <div className="flex gap-12 items-center">
          <div className="flex gap-3 items-center px-4 py-2 bg-blue-500/5 border border-blue-500/20 rounded-md status-box">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-[10px] mono-text text-emerald-400/90 font-bold tracking-widest">SYNCHRONIZED_WITH_VOID</span>
          </div>
          <nav className="flex items-center gap-10">
            <button className="flex items-center gap-2 text-[11px] font-bold hover:text-white text-slate-500 transition-all uppercase tracking-widest group">
              <Database className="w-4 h-4 group-hover:text-blue-400 transition-colors" /> <span className="group-hover:glow-blue">Disk_Topology</span>
            </button>
            <button className="flex items-center gap-2 text-[11px] font-bold hover:text-white text-slate-500 transition-all uppercase tracking-widest group">
              <ShieldCheck className="w-4 h-4 group-hover:text-emerald-400 transition-colors" /> <span className="group-hover:text-emerald-400">Validated_Root</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Occult Navigation Sidebar */}
        <aside className="w-24 border-r border-white/5 flex flex-col items-center py-12 gap-10 glass-panel-heavy z-20">
          <div className="w-14 h-14 flex items-center justify-center text-blue-400 bg-blue-500/5 rounded-2xl border border-blue-500/10 cursor-help shadow-lg transition-all hover:border-blue-400/40">
            <Compass className="w-7 h-7" />
          </div>
          <button className="w-12 h-12 flex items-center justify-center text-slate-600 hover:text-blue-400 transition-all hover:scale-110">
            <Eye className="w-7 h-7" />
          </button>
          <button className="w-12 h-12 flex items-center justify-center text-slate-600 hover:text-blue-400 transition-all hover:scale-110">
            <Search className="w-7 h-7" />
          </button>
          <button className="w-12 h-12 flex items-center justify-center text-slate-600 hover:text-blue-400 transition-all hover:scale-110 mt-auto">
            <Layers className="w-7 h-7" />
          </button>
          <button className="w-12 h-12 flex items-center justify-center text-slate-600 hover:text-blue-400 transition-all hover:scale-110">
            <Share2 className="w-7 h-7" />
          </button>
        </aside>

        {/* The Great Geo-Proximity Viewport */}
        <section className="flex-1 relative">
          {/* Coordinates HUD Overlay */}
          <div className="absolute top-10 left-10 z-10 pointer-events-none">
            <div className="glass-panel-heavy p-8 rounded-xl shadow-2xl mono-text text-[12px] min-w-[300px] border-l-4 border-blue-500">
              <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
                <span className="text-slate-500 font-bold uppercase tracking-[0.2em]">System_Coordinates</span>
                <div className="flex items-center gap-2">
                    <span className="text-blue-400 text-[10px] font-black tracking-widest animate-pulse">LOCKED</span>
                </div>
              </div>
              <div className="space-y-5">
                <div className="flex justify-between items-center group">
                  <span className="text-slate-500 uppercase tracking-widest text-[10px]">Longitude (Φ)</span>
                  <span className="text-white glow-blue font-medium text-lg tracking-wider">{(currentView.phi % (Math.PI * 2)).toFixed(6)}</span>
                </div>
                <div className="flex justify-between items-center group">
                  <span className="text-slate-500 uppercase tracking-widest text-[10px]">Latitude (Θ)</span>
                  <span className="text-white glow-blue font-medium text-lg tracking-wider">{currentView.theta.toFixed(6)}</span>
                </div>
                <div className="pt-5 mt-2 border-t border-white/5 flex justify-between items-center">
                  <span className="text-slate-500 uppercase tracking-widest text-[10px]">Identified_Assets</span>
                  <span className="text-amber-500 font-black text-xl">{assets.length}</span>
                </div>
              </div>
              {isRitualActive && (
                <div className="mt-8 flex flex-col gap-4 p-5 bg-amber-500/5 border border-amber-500/20 rounded-lg animate-in fade-in zoom-in duration-700">
                   <div className="flex items-center gap-3 text-amber-500">
                        <Zap className="w-4 h-4 animate-bounce" />
                        <span className="uppercase font-black tracking-[0.25em] text-[9px] glow-amber">Manifesting Ritual...</span>
                   </div>
                   <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                       <div className="h-full bg-amber-500/80 animate-[loading_2s_infinite_linear]"></div>
                   </div>
                </div>
              )}
            </div>
          </div>

          <DataPlanet 
            assets={assets} 
            selectedAssetId={selectedAsset?.id}
            onSelect={setSelectedAsset}
            currentView={currentView}
          />

          {/* Floating Asset Detail Overlay */}
          {selectedAsset && (
            <div className="absolute right-12 top-10 bottom-10 w-[500px] pointer-events-none flex flex-col justify-start z-20 overflow-y-auto">
               <div className="pointer-events-auto pb-10">
                <AssetCard asset={selectedAsset} onClose={() => setSelectedAsset(null)} />
               </div>
            </div>
          )}
        </section>
      </main>

      {/* Alchemical Ritual Terminal */}
      <footer className={`h-80 glass-panel border-t-0 z-30 transition-all duration-1000 ${isRitualActive ? 'ritual-active' : ''}`}>
        <RitualTerminal logs={logs} onCommand={handleCommand} />
      </footer>

      <style>{`
        @keyframes loading {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(59, 130, 246, 0.2); border-radius: 10px; }
      `}</style>
    </div>
  );
}