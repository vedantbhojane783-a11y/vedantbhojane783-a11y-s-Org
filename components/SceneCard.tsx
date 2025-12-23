
import React from 'react';
import { LullabyScene } from '../types';

interface SceneCardProps {
  scene: LullabyScene;
  onGenerate: (id: number) => void;
  isAnyGenerating: boolean;
}

const SceneCard: React.FC<SceneCardProps> = ({ scene, onGenerate, isAnyGenerating }) => {
  const getStatusColor = () => {
    switch (scene.status) {
      case 'generating': return 'border-yellow-500/50 bg-yellow-900/10';
      case 'completed': return 'border-emerald-500/50 bg-emerald-900/10';
      case 'error': return 'border-red-500/50 bg-red-900/10';
      default: return 'border-slate-700 bg-slate-800/50';
    }
  };

  return (
    <div className={`rounded-2xl border p-5 transition-all duration-500 flex flex-col h-full ${getStatusColor()}`}>
      <div className="flex justify-between items-start mb-3">
        <span className="text-indigo-400 font-bold text-xs tracking-widest uppercase">Scene {scene.id}</span>
        {scene.status === 'completed' && (
          <span className="bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">READY</span>
        )}
        {scene.status === 'generating' && (
          <span className="flex items-center gap-1.5 text-yellow-400 text-[10px] font-bold">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
            GENERATING...
          </span>
        )}
      </div>

      <h3 className="text-lg font-semibold text-white mb-2 leading-tight">{scene.title}</h3>
      <p className="text-slate-400 text-xs mb-4 line-clamp-3 leading-relaxed italic">"{scene.visualIdea}"</p>

      <div className="mt-auto pt-4 border-t border-slate-700/50">
        {scene.videoUrl ? (
          <div className="rounded-lg overflow-hidden relative group aspect-video bg-black">
            <video 
              src={scene.videoUrl} 
              className="w-full h-full object-cover" 
              controls={false}
              autoPlay
              loop
              muted
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button 
                  onClick={() => onGenerate(scene.id)}
                  className="bg-white/20 hover:bg-white/40 p-2 rounded-full backdrop-blur-md"
                  title="Regenerate"
                >
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                </button>
            </div>
          </div>
        ) : (
          <button
            disabled={isAnyGenerating || scene.status === 'generating'}
            onClick={() => onGenerate(scene.id)}
            className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all ${
              isAnyGenerating || scene.status === 'generating'
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg'
            }`}
          >
            {scene.status === 'generating' ? 'Processing...' : 'Generate Video'}
          </button>
        )}
      </div>
      
      {scene.error && (
        <p className="mt-2 text-[10px] text-red-400 leading-tight">{scene.error}</p>
      )}
    </div>
  );
};

export default SceneCard;
