
import React, { useEffect, useState } from 'react';
import { WinnerAllocation, AppConfig } from '../types';
import { generateWinningMessage } from '../services/geminiService';

interface WinnerModalProps {
  allocations: WinnerAllocation[];
  roundTitle: string;
  config: AppConfig;
  onClose: () => void;
}

const WinnerModal: React.FC<WinnerModalProps> = ({ allocations, roundTitle, config, onClose }) => {
  const [message, setMessage] = useState('正在生成AI祝福语...');
  
  // Staggered animation state
  const [visibleItems, setVisibleItems] = useState<number>(0);

  useEffect(() => {
    const fetchMessage = async () => {
      const data = allocations.map(a => ({ name: a.participant.name, prize: a.prize }));
      const msg = await generateWinningMessage(data, roundTitle);
      setMessage(msg);
    };
    fetchMessage();

    // Calculate reveal speed based on total items. 
    // If we have 100 items, we want them all revealed within ~3-4 seconds max.
    // Minimum interval 30ms, Max 400ms.
    const revealDurationTarget = 4000; // 4 seconds
    const intervalTime = Math.max(30, Math.min(400, revealDurationTarget / allocations.length));

    // Reveal winners one by one
    const interval = setInterval(() => {
      setVisibleItems(prev => {
        if (prev < allocations.length) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [allocations, roundTitle]);

  const primaryColor = config.primaryColor;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl">
      <div className="absolute inset-0 overflow-hidden">
        {/* Confetti / Particle placeholders */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative w-full max-w-7xl flex flex-col items-center h-full max-h-screen py-10">
        {/* Title */}
        <div className="text-center mb-6 flex-shrink-0 animate-in zoom-in slide-in-from-top duration-700">
           <div className="inline-block px-4 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-[10px] uppercase tracking-[0.4em] text-white/60 mb-4">
             Congratulations
           </div>
           <h2 className="text-5xl md:text-7xl font-black uppercase italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/50 drop-shadow-2xl">
             {roundTitle}
           </h2>
        </div>
        
        {/* Winners Grid - Scrollable Container */}
        <div className="flex-1 w-full overflow-y-auto custom-scrollbar px-4 pb-4">
            <div className="flex flex-wrap justify-center gap-4 w-full perspective-1000">
                {allocations.map((alloc, idx) => (
                  <div 
                    key={alloc.participant.id} 
                    className={`
                      relative group min-w-[200px] bg-white/5 border border-white/10 rounded-2xl p-4 
                      flex flex-col items-center justify-center transition-all duration-500
                      ${idx < visibleItems ? 'opacity-100 translate-y-0 rotate-x-0' : 'opacity-0 translate-y-20 rotate-x-12'}
                    `}
                    style={{ 
                        boxShadow: idx < visibleItems ? `0 10px 30px -5px ${primaryColor}22` : 'none',
                        transitionDelay: `${idx < visibleItems ? 0 : 0}ms`
                    }}
                  >
                    {/* Glow border on hover */}
                    <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" 
                         style={{ boxShadow: `inset 0 0 20px ${primaryColor}40` }}></div>

                    <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3 text-xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 shadow-inner">
                      🎉
                    </div>
                    
                    <div className="text-xl font-black text-white mb-1 tracking-wide truncate max-w-full">
                      {alloc.participant.name}
                    </div>
                    
                    <div className="px-3 py-1 rounded bg-gradient-to-r from-red-600 to-red-500 text-white text-[10px] font-bold uppercase tracking-widest shadow-lg truncate max-w-full">
                      {alloc.prize}
                    </div>
                  </div>
                ))}
            </div>
        </div>
        
        {/* AI Message */}
        <div className={`
             max-w-2xl text-center transition-all duration-1000 delay-500 flex-shrink-0 mt-6
             ${visibleItems === allocations.length ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
        `}>
          <div className="p-4 rounded-2xl bg-black/40 border border-white/5 backdrop-blur-md">
             <i className="fas fa-quote-left text-white/20 text-xl mb-2 block"></i>
             <p className="text-base text-white/80 font-light leading-relaxed font-serif italic">
               {message}
             </p>
          </div>
        </div>
        
        {/* Close Button */}
        <div className={`mt-8 flex-shrink-0 transition-all duration-1000 delay-700 ${visibleItems === allocations.length ? 'opacity-100' : 'opacity-0'}`}>
          <button
            onClick={onClose}
            className="group relative px-10 py-4 bg-white text-black font-black text-lg uppercase tracking-widest hover:scale-105 transition-transform"
          >
            <div className="absolute inset-0 bg-white blur-lg opacity-40 group-hover:opacity-60 transition-opacity"></div>
            <span className="relative z-10">开启下一轮</span>
          </button>
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.05); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.4); }
      `}</style>
    </div>
  );
};

export default WinnerModal;
