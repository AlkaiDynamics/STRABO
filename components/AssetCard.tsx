import React from 'react';
import { STRABOAsset, AssetKind } from '../types';
import { FileText, Cpu, Code, Package, Hash, Clock, Navigation, GitBranch, ShieldCheck, Database } from 'lucide-react';

interface AssetCardProps {
  asset: STRABOAsset;
  onClose: () => void;
}

export const AssetCard: React.FC<AssetCardProps> = ({ asset, onClose }) => {
  const getKindIcon = () => {
    switch (asset.kind) {
      case AssetKind.BLOB: return <FileText className="w-6 h-6 text-blue-400" />;
      case AssetKind.TENSOR: return <Cpu className="w-6 h-6 text-blue-500" />;
      case AssetKind.EMBED: return <Code className="w-6 h-6 text-indigo-400" />;
      case AssetKind.ARTIFACT: return <Package className="w-6 h-6 text-emerald-400" />;
    }
  };

  const getThemeColor = () => {
    switch (asset.kind) {
      case AssetKind.BLOB: return 'border-blue-500/50';
      case AssetKind.TENSOR: return 'border-blue-700/50';
      case AssetKind.EMBED: return 'border-indigo-500/50';
      case AssetKind.ARTIFACT: return 'border-emerald-500/50';
    }
  };

  return (
    <div className={`glass-panel-heavy p-10 rounded-2xl border-t-2 ${getThemeColor()} shadow-[0_30px_60px_rgba(0,0,0,0.9)] animate-in slide-in-from-right-20 fade-in duration-700`}>
      <div className="flex justify-between items-start mb-10">
        <div className="flex items-center gap-6">
          <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center backdrop-blur-md">
            {getKindIcon()}
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-black text-white occult-text tracking-widest leading-none">{asset.metadata.name}</h2>
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,1)]"></div>
                <p className="text-[11px] text-blue-400/80 mono-text font-black tracking-[0.25em] uppercase">{asset.kind}</p>
            </div>
          </div>
        </div>
        <button 
          onClick={onClose} 
          className="text-slate-600 hover:text-white transition-all p-2 hover:bg-white/5 rounded-lg"
          aria-label="Close station"
        >
          ✕
        </button>
      </div>

      <div className="space-y-8 text-sm">
        <div className="relative">
            <p className="text-slate-300 italic text-lg leading-relaxed font-light border-l-2 border-white/10 pl-6">
              {asset.metadata.description}
            </p>
        </div>

        {asset.content_preview && (
          <div className="bg-black/60 p-6 rounded-xl border border-white/5 mono-text text-[12px] leading-relaxed relative overflow-hidden group shadow-inner">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-100 transition-opacity">
                <Database className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-slate-600 mb-4 flex justify-between uppercase tracking-widest text-[10px] font-bold border-b border-white/5 pb-2">
                <span>Buffer_Output</span>
                <span>{asset.size.toLocaleString()} bytes</span>
            </div>
            <div className="text-blue-100/80 whitespace-pre-wrap selection:bg-blue-500/30">
              {asset.content_preview}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-8">
          <div className="bg-white/5 p-5 rounded-xl border border-white/10 transition-all hover:bg-white/10">
            <div className="flex items-center gap-2 text-slate-500 text-[10px] mb-3 font-black uppercase tracking-[0.2em]">
                <Navigation className="w-4 h-4 text-blue-500/70" /> Latent Coordinates
            </div>
            <div className="text-blue-400 mono-text text-base font-bold tabular-nums">
              Φ {asset.coordinates.phi.toFixed(5)}<br/>
              Θ {asset.coordinates.theta.toFixed(5)}
            </div>
          </div>
          <div className="bg-white/5 p-5 rounded-xl border border-white/10 transition-all hover:bg-white/10">
            <div className="flex items-center gap-2 text-slate-500 text-[10px] mb-3 font-black uppercase tracking-[0.2em]">
                <Clock className="w-4 h-4 text-blue-500/70" /> Discovery Epoch
            </div>
            <div className="text-slate-300 mono-text text-base font-bold tabular-nums">
              {new Date(asset.created_at).toLocaleDateString()}<br/>
              {new Date(asset.created_at).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>

        <div className="group">
          <div className="flex items-center gap-2 text-slate-500 text-[10px] mb-2 font-black uppercase tracking-[0.2em]">
            <Hash className="w-4 h-4 text-blue-500/70" /> Content_Digest_Blake3
          </div>
          <div className="bg-black/80 p-4 rounded-xl border border-white/5 mono-text text-[11px] break-all text-blue-400/50 group-hover:text-blue-400 transition-colors select-all leading-tight shadow-md">
            {asset.id}
          </div>
        </div>

        {asset.lineage && (
            <div className="pt-10 mt-2 border-t border-white/10">
                <div className="flex items-center gap-2 text-amber-500 text-[11px] font-black mb-4 uppercase tracking-[0.3em]">
                    <GitBranch className="w-4 h-4" /> Causality_Chain
                </div>
                <div className="bg-amber-500/5 p-6 rounded-xl border border-amber-500/10 relative overflow-hidden group shadow-md">
                    <div className="absolute inset-y-0 left-0 w-1.5 bg-amber-500/40"></div>
                    <div className="text-amber-500 font-black text-base occult-text tracking-[0.2em] mb-2">{asset.lineage.ritual_name}</div>
                    <div className="text-[10px] mono-text text-amber-600/60 truncate font-bold uppercase select-none">Auth_Key: {asset.lineage.ritual_hash}</div>
                </div>
            </div>
        )}

        <div className="pt-12 mt-4 border-t border-white/5 text-center">
          <span className="text-[10px] text-slate-600 font-serif tracking-[0.5em] uppercase font-bold opacity-60">As in the observed, so in the latent</span>
        </div>
      </div>
    </div>
  );
};