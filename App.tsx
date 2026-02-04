
import React, { useState, useMemo } from 'react';
import { Participant, LotteryState, HistoryEntry, WinnerAllocation, RoundConfig, AppConfig } from './types';
import LotterySphere from './components/LotterySphere';
import SettingsPanel from './components/SettingsPanel';
import WinnerModal from './components/WinnerModal';

const INITIAL_PARTICIPANTS: Participant[] = [
  "张志斌", "张宝科", "沈利优", "许勇", "周世鹏", "彭文文", "王燕明", "田雪荣", "刘敏", "黎莉",
  "占兆华", "肖宗勇", "谢锐", "陆振源", "王莹梦", "薛文刚", "陈广财", "张晓敏", "刘春辉", "张盼婷",
  "周明军", "陈建宇", "曾庆辉", "胡玉龙", "杨林", "曾洪彬", "王炳信", "郑健强", "李长江", "范慧",
  "李文远", "黄晓丽", "孟德伟", "严婷", "李文棠", "陈杰", "陈海斌", "邝翰敏", "赵龙斌", "黄志军",
  "时彬总", "郭光辉总", "沈剑慧总", "方晟总", "陈逸峰总", "陈洪钊"
].map((name, i) => ({ id: `p-${i}`, name }));

const INITIAL_ROUNDS: RoundConfig[] = [
  { id: 'r1', title: '六等奖', prizes: ['电动搅拌加热杯', '电动搅拌加热杯', '电动搅拌加热杯', '养生壶', '养生壶', '养生壶', '吹风筒', '吹风筒', '电煮锅', '煮锅'] },
  { id: 'r2', title: '五等奖', prizes: ['零食大礼包', '零食大礼包', '零食大礼包', '零食大礼包', '零食大礼包', '零食大礼包', '露营装备桌椅', '露营装备桌椅'] },
  { id: 'r3', title: '四等奖', prizes: ['破壁机', '华为手环10', '华为手环10', '华为手环10', '车载汽车香水香氛', '腰靠', '腰靠'] },
  { id: 'r4', title: '三等奖', prizes: ['电磁炉', 'SKG按摩仪', 'SKG按摩仪'] },
  { id: 'r5', title: '二等奖', prizes: ['耳机', '智能音箱'] },
  { id: 'r6', title: '一等奖', prizes: ['Vivo智能手表'] },
  { id: 'r7', title: '幸运普照奖', prizes: ['抱枕', '抱枕', '抱枕', '抱枕', '抱枕', '抱枕', '抱枕', '抱枕', '抱枕', '抱枕', '抱枕', '真空杯', '真空杯', '真空杯', '真空杯', '真空杯', '真空杯', '无线鼠标', '无线鼠标', '无线鼠标', '无线鼠标', '无线鼠标', '大米', '大米', '大米', '大米', '大米', '大米', '大米', '大米', '电脑支架', '电脑支架', '电脑支架', '电脑支架', '电脑支架', '联想双肩背', '联想双肩背', '联想双肩背', '联想双肩背', '联想双肩背', '联想双肩背', '耳机', '耳机', '耳机', '耳机', '耳机'] },
];

const DEFAULT_CONFIG: AppConfig = {
  // Using a darker, more abstract tech background
  bgImageUrl: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=3272&auto=format&fit=crop',
  primaryColor: '#fbbf24', // Amber/Gold still works great for Year of Horse, but we will style it neon
  backgroundColor: '#050505', // Almost black
};

// Helper to hex to rgb
const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)} ${parseInt(result[2], 16)} ${parseInt(result[3], 16)}` : '251 191 36';
};

const App: React.FC = () => {
  const [config, setConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [state, setState] = useState<LotteryState>({
    participants: INITIAL_PARTICIPANTS,
    alreadyWonIds: [],
    isSpinning: false,
    currentAllocations: null,
    history: [],
    rounds: INITIAL_ROUNDS,
    currentRoundIndex: 0
  });
  
  const [showSettings, setShowSettings] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  const availableParticipants = useMemo(() => {
    return state.participants.filter(p => !state.alreadyWonIds.includes(p.id));
  }, [state.participants, state.alreadyWonIds]);

  const currentRound = state.rounds[state.currentRoundIndex] || null;
  const primaryRgb = hexToRgb(config.primaryColor);
  
  const toggleSpin = () => {
    if (!currentRound) {
      alert("全场大奖已抽完，祝大家新年快乐！");
      return;
    }

    if (state.isSpinning) {
      // Calculate how many people we can actually draw
      // It's the minimum of available people AND available prizes
      const countToDraw = Math.min(availableParticipants.length, currentRound.prizes.length);

      if (countToDraw === 0) {
        alert("池中已无人员可抽！");
        setState(prev => ({ ...prev, isSpinning: false }));
        return;
      }

      // Shuffle participants
      const shuffledWinners = [...availableParticipants].sort(() => 0.5 - Math.random());
      const selectedWinners = shuffledWinners.slice(0, countToDraw);
      
      // Shuffle prizes and take the same amount
      const shuffledPrizes = [...currentRound.prizes].sort(() => 0.5 - Math.random());
      const selectedPrizes = shuffledPrizes.slice(0, countToDraw);

      const allocations: WinnerAllocation[] = selectedWinners.map((participant, index) => ({
        participant,
        prize: selectedPrizes[index]
      }));
      
      const newHistoryEntry: HistoryEntry = {
        id: `h-${Date.now()}`,
        allocations,
        roundTitle: currentRound.title,
        timestamp: Date.now()
      };

      setState(prev => ({
        ...prev,
        isSpinning: false,
        currentAllocations: allocations,
        alreadyWonIds: [...prev.alreadyWonIds, ...selectedWinners.map(w => w.id)],
        history: [newHistoryEntry, ...prev.history],
        currentRoundIndex: Math.min(prev.currentRoundIndex + 1, prev.rounds.length)
      }));
    } else {
       if (availableParticipants.length === 0) {
          alert("池中已无人员！");
          return;
       }
       // Only alert if we have NO ONE. If we have fewer than prizes, we still allow drawing (partial draw).
      setState(prev => ({ ...prev, isSpinning: true, currentAllocations: null }));
    }
  };

  const updateGlobalConfig = (newParticipants: Participant[], newRounds: RoundConfig[], newConfig: AppConfig) => {
    setState(prev => ({ 
      ...prev, 
      participants: newParticipants, 
      rounds: newRounds,
      alreadyWonIds: [], 
      history: [],
      currentRoundIndex: 0 
    }));
    setConfig(newConfig);
  };

  const handleDownloadWinners = () => {
    if (state.history.length === 0) {
      alert("暂无中奖记录可下载");
      return;
    }
    let content = "2026 年会中奖名单\n==========================\n\n";
    state.history.forEach((entry) => {
      content += `【${entry.roundTitle}】\n`;
      entry.allocations.forEach(alloc => {
        content += `${alloc.participant.name} : ${alloc.prize}\n`;
      });
      content += "\n--------------------------\n\n";
    });
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lottery_winners_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div 
      className="relative w-screen h-screen flex flex-col overflow-hidden font-sans"
      style={{
        backgroundColor: config.backgroundColor,
        color: config.primaryColor,
        '--primary-rgb': primaryRgb,
        '--theme-primary': config.primaryColor
      } as React.CSSProperties}
    >
      {/* Background Image with animated overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 mix-blend-screen pointer-events-none"
        style={{ backgroundImage: `url('${config.bgImageUrl}')` }}
      ></div>
      
      {/* Cyber Grid & Vignette */}
      <div className="absolute inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000_100%)]"></div>
      <div className="absolute inset-0 pointer-events-none z-0" 
           style={{ 
             backgroundImage: `linear-gradient(rgba(${primaryRgb}, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(${primaryRgb}, 0.03) 1px, transparent 1px)`,
             backgroundSize: '40px 40px',
             maskImage: 'radial-gradient(circle at center, black 40%, transparent 100%)'
           }}>
      </div>

      {/* Header */}
      <header className="relative z-30 p-6 flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
             <div className="w-2 h-8 rounded-full shadow-[0_0_10px_currentColor]" style={{ backgroundColor: config.primaryColor }}></div>
             <h1 className="text-3xl font-black tracking-[0.2em] uppercase italic bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-transparent drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
               2026 LUCKY DRAW
             </h1>
          </div>
          <p className="text-xs font-bold tracking-[0.5em] ml-5 text-white/50 uppercase">Year of the Horse</p>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[9px] font-bold uppercase tracking-widest text-white/40">奖池状态</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black tabular-nums" style={{ textShadow: `0 0 20px ${config.primaryColor}` }}>{availableParticipants.length}</span>
              <span className="text-[10px] text-white/40">剩余人数</span>
            </div>
          </div>
          
          <button 
            onClick={() => setShowSettings(true)} 
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 text-white transition-all backdrop-blur-sm"
            title="设置"
          >
            <i className="fas fa-cog"></i>
          </button>
        </div>
      </header>

      <main className="flex-1 relative z-10 flex flex-col lg:flex-row overflow-hidden">
        {/* Sphere Container */}
        <div className="flex-1 relative flex items-center justify-center">
          <div className="w-full h-full scale-100 lg:scale-110">
            <LotterySphere 
                participants={availableParticipants} 
                isSpinning={state.isSpinning} 
                onWin={() => {}} 
                primaryColor={config.primaryColor}
            />
          </div>

          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-6 w-full max-w-lg px-4">
            {currentRound ? (
              <div className="w-full text-center relative group">
                {/* Decoration Lines */}
                <div className="absolute top-1/2 left-0 w-12 h-[1px] bg-gradient-to-r from-transparent to-white/30"></div>
                <div className="absolute top-1/2 right-0 w-12 h-[1px] bg-gradient-to-l from-transparent to-white/30"></div>

                <h3 className="text-4xl lg:text-5xl font-black tracking-tighter uppercase italic drop-shadow-2xl" 
                    style={{ 
                        color: '#fff',
                        textShadow: `0 0 30px ${config.primaryColor}`
                    }}>
                    {currentRound.title}
                </h3>
                <p className="mt-2 text-sm font-bold tracking-[0.3em] uppercase text-white/60">
                    <span style={{color: config.primaryColor}}>{currentRound.prizes.length}</span> 位幸运儿
                </p>
              </div>
            ) : (
              <div className="text-center">
                 <h3 className="text-3xl font-black text-white/20 uppercase tracking-widest">抽奖结束</h3>
              </div>
            )}
            
            {currentRound && (
              <button
                onClick={toggleSpin}
                disabled={state.isSpinning && availableParticipants.length === 0}
                className={`
                  relative px-16 py-5 rounded-none skew-x-[-12deg] font-black text-xl transition-all duration-300
                  uppercase tracking-widest group overflow-hidden
                `}
                style={{
                    backgroundColor: state.isSpinning ? '#ff003c' : config.primaryColor,
                    color: '#000',
                    boxShadow: `0 0 40px ${state.isSpinning ? '#ff003c' : config.primaryColor}66`,
                }}
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                <span className="relative z-10 block skew-x-[12deg]">{state.isSpinning ? '停止' : '开始抽奖'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Floating Sidebar */}
        <div className={`absolute right-0 top-20 bottom-0 flex flex-col transition-all duration-500 z-40 pointer-events-none ${isSidebarCollapsed ? 'translate-x-[calc(100%-3rem)]' : 'translate-x-0'}`}>
             <div className="pointer-events-auto h-full flex">
                 <div className="w-12 h-full flex items-center justify-center">
                    <button 
                        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                        className="w-8 h-16 rounded-l-xl bg-white/5 backdrop-blur-md flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-all border-y border-l border-white/5"
                    >
                        <i className={`fas fa-chevron-${isSidebarCollapsed ? 'left' : 'right'} text-xs`}></i>
                    </button>
                 </div>
                 
                 <div className={`w-80 h-full bg-black/80 backdrop-blur-xl border-l border-white/5 flex flex-col p-6 gap-6 shadow-2xl`}>
                    <div className="flex items-center justify-between">
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/50">中奖记录</h3>
                        <button 
                           onClick={handleDownloadWinners}
                           className="text-[10px] text-white/40 hover:text-white transition-colors uppercase tracking-widest border border-white/10 px-2 py-1 rounded"
                        >
                          <i className="fas fa-download mr-1"></i>下载名单
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-4">
                        {state.history.length === 0 && (
                            <div className="flex-1 flex flex-col items-center justify-center opacity-20">
                                <i className="fas fa-trophy text-4xl mb-4"></i>
                                <span className="text-[10px] uppercase tracking-widest">暂无记录</span>
                            </div>
                        )}
                        {state.history.map((entry) => (
                          <div key={entry.id} className="relative pl-4 py-1">
                             <div className="absolute left-0 top-0 bottom-0 w-[2px] rounded-full bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
                             <div className="flex justify-between items-baseline mb-2">
                                <span className="text-sm font-bold text-white">{entry.roundTitle}</span>
                                <span className="text-[10px] font-mono text-white/30">{new Date(entry.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                             </div>
                             <div className="flex flex-col gap-2">
                                {entry.allocations.map(alloc => (
                                    <div key={alloc.participant.id} className="flex items-center justify-between bg-white/5 p-2 rounded-lg border border-white/5">
                                        <span className="text-xs font-bold text-white/90">{alloc.participant.name}</span>
                                        <span className="text-[10px] text-white/50">{alloc.prize}</span>
                                    </div>
                                ))}
                             </div>
                          </div>
                        ))}
                    </div>
                    
                    {/* Upcoming */}
                    <div className="pt-6 border-t border-white/5">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-3">下轮预告</h4>
                        <div className="flex flex-col gap-2">
                           {state.rounds.slice(state.currentRoundIndex + 1, state.currentRoundIndex + 4).map((r, i) => (
                             <div key={r.id} className="flex justify-between items-center text-xs text-white/60">
                               <span>{r.title}</span>
                               <span className="opacity-50">{r.prizes.length} 人</span>
                             </div>
                           ))}
                           {state.rounds.slice(state.currentRoundIndex + 1).length === 0 && (
                               <span className="text-[10px] italic text-white/20">所有轮次已结束</span>
                           )}
                        </div>
                    </div>
                 </div>
             </div>
        </div>
      </main>

      {showSettings && (
        <SettingsPanel 
          participants={state.participants} 
          rounds={state.rounds}
          config={config}
          history={state.history}
          onUpdate={updateGlobalConfig} 
          onClose={() => setShowSettings(false)} 
        />
      )}
      
      {state.currentAllocations && (
        <WinnerModal 
          allocations={state.currentAllocations} 
          roundTitle={state.history[0]?.roundTitle || '恭喜中奖'} 
          config={config}
          onClose={() => setState(prev => ({ ...prev, currentAllocations: null }))} 
        />
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.3); }
      `}</style>
    </div>
  );
};

export default App;
