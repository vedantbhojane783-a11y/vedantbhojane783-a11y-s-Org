
import React, { useState, useEffect } from 'react';
import { LullabyScene, GenerationResolution, GenerationAspectRatio } from './types';
import { LULLABY_SCENES } from './constants';
import { generateSceneVideo } from './services/videoService';
import ApiKeyGate from './components/ApiKeyGate';
import SceneCard from './components/SceneCard';
import FinalMixPlayer from './components/FinalMixPlayer';

const App: React.FC = () => {
  const [scenes, setScenes] = useState<LullabyScene[]>(LULLABY_SCENES);
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [showMixPlayer, setShowMixPlayer] = useState(false);
  const [resolution, setResolution] = useState(GenerationResolution.P720);
  const [aspectRatio, setAspectRatio] = useState(GenerationAspectRatio.LANDSCAPE);

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    try {
      // @ts-ignore
      const active = await window.aistudio.hasSelectedApiKey();
      if (active) setHasKey(true);
    } catch (e) {
      console.error("API check failed:", e);
    }
  };

  const handleSceneGenerate = async (id: number) => {
    const scene = scenes.find(s => s.id === id);
    if (!scene) return;

    setScenes(prev => prev.map(s => s.id === id ? { ...s, status: 'generating', error: undefined } : s));

    try {
      const url = await generateSceneVideo(scene.prompt, { resolution, aspectRatio });
      setScenes(prev => prev.map(s => s.id === id ? { ...s, status: 'completed', videoUrl: url } : s));
    } catch (err: any) {
      if (err.message === 'API_KEY_EXPIRED') {
        setHasKey(false);
      } else {
        setScenes(prev => prev.map(s => s.id === id ? { ...s, status: 'error', error: err.message } : s));
      }
    }
  };

  const generateAllSequentially = async () => {
    setIsGeneratingAll(true);
    const uncompleted = scenes.filter(s => !s.videoUrl);
    
    for (const scene of uncompleted) {
      await handleSceneGenerate(scene.id);
    }
    setIsGeneratingAll(false);
  };

  const completedCount = scenes.filter(s => !!s.videoUrl).length;
  const isAnyGenerating = scenes.some(s => s.status === 'generating');

  if (!hasKey) {
    return <ApiKeyGate onKeySelected={() => setHasKey(true)} />;
  }

  return (
    <div className="min-h-screen relative">
      {/* Background stars animation handled in CSS */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
         <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white rounded-full animate-pulse" />
         <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-white rounded-full animate-ping" />
         <div className="absolute bottom-1/4 right-1/4 w-1 h-1 bg-white rounded-full animate-pulse" />
      </div>

      <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-xl border-b border-indigo-500/20 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-purple-200">Lullaby Mix Studio</h1>
              <p className="text-xs text-indigo-400/80 font-medium tracking-wide">VEAO GENERATIVE VIDEO SUITE</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-2 bg-slate-800/50 p-1 rounded-xl border border-slate-700">
                <button 
                  onClick={() => setAspectRatio(GenerationAspectRatio.LANDSCAPE)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${aspectRatio === GenerationAspectRatio.LANDSCAPE ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >16:9</button>
                <button 
                  onClick={() => setAspectRatio(GenerationAspectRatio.PORTRAIT)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${aspectRatio === GenerationAspectRatio.PORTRAIT ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >9:16</button>
            </div>

            <div className="h-10 w-[1px] bg-slate-700 hidden lg:block mx-1" />

            <button
              onClick={generateAllSequentially}
              disabled={isAnyGenerating || isGeneratingAll || completedCount === scenes.length}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-lg ${
                isAnyGenerating || isGeneratingAll || completedCount === scenes.length
                  ? 'bg-slate-800 text-slate-500 border border-slate-700'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
              }`}
            >
              {isGeneratingAll ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Generating All ({completedCount}/{scenes.length})
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Generate All Scenes
                </>
              )}
            </button>

            {completedCount > 0 && (
              <button
                onClick={() => setShowMixPlayer(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                Preview Mix
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {scenes.map(scene => (
            <SceneCard 
              key={scene.id} 
              scene={scene} 
              onGenerate={handleSceneGenerate}
              isAnyGenerating={isAnyGenerating && scene.status !== 'generating'}
            />
          ))}
        </div>

        {/* Info Box */}
        <div className="mt-16 bg-slate-800/30 rounded-3xl p-8 border border-slate-700/50 max-w-3xl mx-auto text-center">
            <h2 className="text-xl font-bold text-indigo-300 mb-4">About Your Lullaby Mix</h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              This tool generates a series of cinematic video loops (5-7 seconds each) based on the "Lullaby Mix" animation sequence. 
              Once all scenes are generated, you can use the Mix Previewer to play them in a continuous loop. To reach a 7-8 minute duration, 
              these high-quality loops are designed to be seamless when played back-to-back or in a shuffled playlist.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> 13 Curated Scenes</span>
                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> HD Output</span>
                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Dreamy Aesthetics</span>
            </div>
        </div>
      </main>

      {showMixPlayer && (
        <FinalMixPlayer 
          scenes={scenes} 
          onClose={() => setShowMixPlayer(false)} 
        />
      )}

      <footer className="py-12 text-center text-slate-600 text-xs">
        <p>&copy; 2024 Lullaby Mix Studio &bull; Powered by Gemini Veo 3.1</p>
      </footer>
    </div>
  );
};

export default App;
