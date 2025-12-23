
import React, { useState, useEffect, useRef } from 'react';
import { LullabyScene } from '../types';

interface FinalMixPlayerProps {
  scenes: LullabyScene[];
  onClose: () => void;
}

const FinalMixPlayer: React.FC<FinalMixPlayerProps> = ({ scenes, onClose }) => {
  const completedScenes = scenes.filter(s => !!s.videoUrl);
  const [currentIndex, setCurrentIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleEnded = () => {
    setCurrentIndex((prev) => (prev + 1) % completedScenes.length);
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play();
    }
  }, [currentIndex]);

  if (completedScenes.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-4">
      <div className="absolute top-6 right-6 flex items-center gap-4">
          <div className="text-indigo-400 font-bold text-sm bg-indigo-900/30 px-4 py-2 rounded-full border border-indigo-500/30">
            Playing {currentIndex + 1} of {completedScenes.length}
          </div>
          <button 
            onClick={onClose}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
      </div>

      <div className="w-full max-w-5xl aspect-video bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-indigo-500/20 relative group">
        <video
          ref={videoRef}
          src={completedScenes[currentIndex].videoUrl}
          className="w-full h-full object-contain"
          controls
          onEnded={handleEnded}
        />
        
        <div className="absolute bottom-10 left-10 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10">
            <h4 className="text-indigo-300 text-xs font-bold tracking-widest uppercase mb-1">Current Scene</h4>
            <p className="text-white font-semibold">{completedScenes[currentIndex].title}</p>
        </div>
      </div>

      <div className="mt-8 flex gap-3 overflow-x-auto pb-4 max-w-full px-4 scrollbar-hide">
        {completedScenes.map((scene, idx) => (
          <button
            key={scene.id}
            onClick={() => setCurrentIndex(idx)}
            className={`flex-shrink-0 w-32 h-20 rounded-xl overflow-hidden border-2 transition-all ${
              idx === currentIndex ? 'border-indigo-500 scale-105 shadow-lg shadow-indigo-500/20' : 'border-transparent opacity-50'
            }`}
          >
            <video src={scene.videoUrl} className="w-full h-full object-cover" muted />
          </button>
        ))}
      </div>
    </div>
  );
};

export default FinalMixPlayer;
