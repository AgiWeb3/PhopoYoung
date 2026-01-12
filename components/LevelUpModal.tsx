
import React, { useEffect } from 'react';
import { Language, translations } from '../translations';

interface LevelUpModalProps {
  level: number;
  onClose: () => void;
  lang: Language;
}

const LevelUpModal: React.FC<LevelUpModalProps> = ({ level, onClose, lang }) => {
  const t = translations[lang];

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative w-full max-w-sm bg-slate-900 border-2 border-yellow-500/50 rounded-3xl p-8 text-center shadow-[0_0_100px_rgba(234,179,8,0.3)] animate-in zoom-in-50 slide-in-from-bottom-10 duration-500 overflow-hidden">
        
        {/* Background Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-yellow-500/20 to-transparent pointer-events-none"></div>
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-yellow-500/30 blur-[50px] rounded-full animate-pulse"></div>
        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-blue-500/30 blur-[50px] rounded-full animate-pulse"></div>

        <div className="relative z-10 flex flex-col items-center">
            <div className="w-24 h-24 mb-6 relative">
                <div className="absolute inset-0 bg-yellow-500 rounded-full animate-ping opacity-20"></div>
                <div className="relative w-full h-full bg-gradient-to-br from-yellow-400 to-orange-600 rounded-full flex items-center justify-center shadow-2xl border-4 border-slate-900">
                    <i className="fas fa-crown text-4xl text-white drop-shadow-md"></i>
                </div>
                <div className="absolute -bottom-2 bg-slate-900 border border-yellow-500 text-yellow-500 text-xs font-black px-2 py-0.5 rounded-full uppercase tracking-widest">
                    LV.{level}
                </div>
            </div>

            <h2 className="text-4xl font-black italic text-white mb-2 font-outfit uppercase tracking-tighter drop-shadow-[0_2px_10px_rgba(234,179,8,0.5)] transform -rotate-2">
                {t.levelUp}
            </h2>
            
            <p className="text-white/60 text-sm mb-8 font-medium leading-relaxed">
                {t.levelUpDesc.replace('{level}', level.toString())}
            </p>

            <button 
                onClick={onClose}
                className="w-full py-4 bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 text-white font-black text-lg rounded-xl shadow-lg transform transition-all hover:scale-105 active:scale-95 border border-yellow-300/30"
            >
                {t.continue}
            </button>
        </div>
      </div>
    </div>
  );
};

export default LevelUpModal;
