
import React from 'react';

interface ApiKeyGateProps {
  onKeySelected: () => void;
}

const ApiKeyGate: React.FC<ApiKeyGateProps> = ({ onKeySelected }) => {
  const handleOpenSelectKey = async () => {
    try {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      onKeySelected();
    } catch (err) {
      console.error("Error opening key selector:", err);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900 bg-opacity-95 flex items-center justify-center z-50 p-6">
      <div className="max-w-md w-full bg-slate-800 rounded-3xl p-8 text-center shadow-2xl border border-slate-700">
        <div className="mb-6 flex justify-center">
          <div className="w-16 h-16 bg-indigo-500 rounded-full flex items-center justify-center animate-pulse">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
        </div>
        <h2 className="text-3xl font-bold mb-4 text-indigo-200">Payment Account Required</h2>
        <p className="text-slate-400 mb-8 leading-relaxed">
          Veo video generation requires an API key from a paid Google Cloud Project. 
          Please select or configure your key to begin creating your lullaby.
        </p>
        <button
          onClick={handleOpenSelectKey}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-3"
        >
          Select Paid API Key
        </button>
        <div className="mt-6 text-xs text-slate-500">
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:text-indigo-400 underline"
          >
            Learn more about billing
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyGate;
