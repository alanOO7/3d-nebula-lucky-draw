
import React, { useState } from 'react';
import { Participant, RoundConfig, AppConfig, HistoryEntry } from '../types';

interface SettingsPanelProps {
  participants: Participant[];
  rounds: RoundConfig[];
  config: AppConfig;
  history: HistoryEntry[];
  onUpdate: (participants: Participant[], rounds: RoundConfig[], config: AppConfig) => void;
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ participants, rounds, config, history, onUpdate, onClose }) => {
  const [activeTab, setActiveTab] = useState<'users' | 'rounds' | 'global'>('users');
  const [userText, setUserText] = useState(participants.map(p => p.name).join('\n'));
  const [roundsList, setRoundsList] = useState<RoundConfig[]>(rounds);
  const [localConfig, setLocalConfig] = useState<AppConfig>(config);

  const handleSave = () => {
    const names = userText.split('\n').map(n => n.trim()).filter(n => n !== '');
    const newParticipants = names.map((name, index) => ({
      id: `${Date.now()}-u-${index}`,
      name
    }));
    onUpdate(newParticipants, roundsList, localConfig);
    onClose();
  };

  const addRound = () => {
    setRoundsList([...roundsList, { 
      id: `r-${Date.now()}`, 
      title: '新奖项', 
      prizes: ['新春好礼'] 
    }]);
  };

  const updateRound = (index: number, field: keyof RoundConfig, value: string) => {
    const newList = [...roundsList];
    if (field === 'title') {
      newList[index].title = value;
    } else if (field === 'prizes') {
      newList[index].prizes = value.split(/[，,、\n]/).map(p => p.trim()).filter(p => p !== '');
    }
    setRoundsList(newList);
  };

  const removeRound = (index: number) => {
    setRoundsList(roundsList.filter((_, i) => i !== index));
  };

  const moveRound = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === roundsList.length - 1) return;
    
    const newList = [...roundsList];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newList[index], newList[targetIndex]] = [newList[targetIndex], newList[index]];
    setRoundsList(newList);
  };

  const updateConfig = (field: keyof AppConfig, value: string) => {
    setLocalConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleDownloadWinners = () => {
    if (history.length === 0) {
      alert("暂无中奖记录可下载");
      return;
    }
    let content = "2026 年会中奖名单\n==========================\n\n";
    history.forEach((entry) => {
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

  // Helper styles based on primary color
  const primaryColor = localConfig.primaryColor;
  const bgColor = localConfig.backgroundColor;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div 
        className="relative w-full max-w-3xl h-[85vh] flex flex-col rounded-3xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)] border border-white/5"
        style={{ backgroundColor: '#0f0f12' }}
      >
        {/* Glow Effects */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full blur-[100px] opacity-20 pointer-events-none" style={{ backgroundColor: primaryColor }}></div>

        {/* Header */}
        <div className="p-6 flex justify-between items-center z-10 bg-white/5 backdrop-blur-xl border-b border-white/5">
          <div className="flex gap-2 p-1 bg-black/40 rounded-xl border border-white/5">
            {['users', 'rounds', 'global'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-6 py-2.5 rounded-lg text-xs font-bold tracking-widest uppercase transition-all duration-300`}
                  style={{
                      backgroundColor: activeTab === tab ? primaryColor : 'transparent',
                      color: activeTab === tab ? '#000' : '#fff',
                      boxShadow: activeTab === tab ? `0 0 20px ${primaryColor}66` : 'none'
                  }}
                >
                  {tab === 'users' ? '人员名单' : tab === 'rounds' ? '抽奖计划' : '全局设置'}
                </button>
            ))}
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
            style={{ color: '#fff' }}
          >
            <i className="fas fa-times text-lg"></i>
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar relative z-10">
          {activeTab === 'users' ? (
            <div className="h-full flex flex-col gap-4">
              <div className="flex justify-between items-end">
                  <p className="text-xs uppercase tracking-widest font-bold text-white/50">名单编辑</p>
                  <span className="text-[10px] bg-white/5 px-2 py-1 rounded text-white/40">当前人数: {userText.split('\n').filter(Boolean).length}</span>
              </div>
              <textarea
                className="flex-1 w-full bg-[#1a1a1e] text-white/90 rounded-xl p-5 focus:outline-none resize-none font-mono text-sm leading-relaxed border border-white/5 focus:border-white/20 transition-colors"
                value={userText}
                onChange={(e) => setUserText(e.target.value)}
                placeholder="张三&#10;李四&#10;王五..."
                spellCheck={false}
              />
            </div>
          ) : activeTab === 'rounds' ? (
            <div className="flex flex-col gap-6">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <p className="text-xs uppercase tracking-widest font-bold text-white/50">轮次管理</p>
                <button 
                    onClick={addRound} 
                    className="text-xs px-5 py-2 rounded-lg font-bold flex items-center transition-all hover:brightness-125"
                    style={{ 
                        backgroundColor: primaryColor, 
                        color: '#000',
                        boxShadow: `0 0 15px ${primaryColor}40`
                    }}
                >
                  <i className="fas fa-plus mr-2"></i>添加轮次
                </button>
              </div>
              
              <div className="flex flex-col gap-4">
                  {roundsList.map((round, idx) => (
                    <div key={round.id} className="group bg-[#1a1a1e] p-5 rounded-xl flex gap-5 border border-white/5 hover:border-white/10 transition-all relative overflow-hidden">
                      {/* Controls */}
                      <div className="flex flex-col justify-center gap-2 border-r border-white/5 pr-4">
                         <button 
                            onClick={() => moveRound(idx, 'up')}
                            disabled={idx === 0}
                            className="w-8 h-8 rounded bg-black/30 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                         >
                             <i className="fas fa-arrow-up text-xs"></i>
                         </button>
                         <button 
                            onClick={() => moveRound(idx, 'down')}
                            disabled={idx === roundsList.length - 1}
                            className="w-8 h-8 rounded bg-black/30 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                         >
                             <i className="fas fa-arrow-down text-xs"></i>
                         </button>
                      </div>

                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-bold uppercase text-white/40">奖项名称</label>
                          <input 
                            type="text" 
                            className="w-full bg-black/30 rounded-lg p-3 text-sm text-white focus:outline-none focus:ring-1 transition-all border border-white/5"
                            style={{ '--tw-ring-color': primaryColor } as any}
                            value={round.title}
                            onChange={(e) => updateRound(idx, 'title', e.target.value)}
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className="text-[10px] font-bold uppercase text-white/40">奖品列表 (逗号分隔)</label>
                          <input 
                            type="text" 
                            className="w-full bg-black/30 rounded-lg p-3 text-sm text-white focus:outline-none focus:ring-1 transition-all border border-white/5"
                            style={{ color: primaryColor, '--tw-ring-color': primaryColor } as any}
                            value={round.prizes.join('，')}
                            onChange={(e) => updateRound(idx, 'prizes', e.target.value)}
                          />
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => removeRound(idx)}
                        className="self-center p-3 text-white/20 hover:text-red-500 transition-colors ml-2"
                        title="删除"
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
             /* Global Settings Tab */
             <div className="flex flex-col gap-6">
                 <div className="p-6 bg-[#1a1a1e] rounded-xl border border-white/5">
                     <h3 className="text-xs font-bold uppercase mb-6 text-white/50 tracking-widest">UI 主题定制</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div>
                             <label className="text-xs text-white/70 block mb-3 font-medium">主题色 (Neon Accent)</label>
                             <div className="flex gap-4 items-center p-2 bg-black/30 rounded-lg border border-white/5">
                                 <input 
                                    type="color" 
                                    value={localConfig.primaryColor}
                                    onChange={(e) => updateConfig('primaryColor', e.target.value)}
                                    className="w-8 h-8 rounded cursor-pointer bg-transparent border-none"
                                 />
                                 <span className="text-sm font-mono text-white/60 uppercase">{localConfig.primaryColor}</span>
                             </div>
                         </div>
                         <div>
                             <label className="text-xs text-white/70 block mb-3 font-medium">背景色 (Deep Space)</label>
                             <div className="flex gap-4 items-center p-2 bg-black/30 rounded-lg border border-white/5">
                                 <input 
                                    type="color" 
                                    value={localConfig.backgroundColor}
                                    onChange={(e) => updateConfig('backgroundColor', e.target.value)}
                                    className="w-8 h-8 rounded cursor-pointer bg-transparent border-none"
                                 />
                                 <span className="text-sm font-mono text-white/60 uppercase">{localConfig.backgroundColor}</span>
                             </div>
                         </div>
                     </div>
                 </div>

                 <div className="p-6 bg-[#1a1a1e] rounded-xl border border-white/5">
                     <h3 className="text-xs font-bold uppercase mb-6 text-white/50 tracking-widest">媒体资源</h3>
                     <div className="flex flex-col gap-5">
                        <div>
                             <label className="text-xs text-white/70 block mb-2 font-medium">背景图片 URL</label>
                             <input 
                                type="text" 
                                className="w-full bg-black/30 rounded-lg p-3 text-xs font-mono text-white/80 focus:outline-none border border-white/5 focus:border-white/20"
                                value={localConfig.bgImageUrl}
                                onChange={(e) => updateConfig('bgImageUrl', e.target.value)}
                             />
                        </div>
                     </div>
                 </div>
             </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="p-6 bg-[#141417] flex gap-4 border-t border-white/5">
          <button 
             onClick={handleDownloadWinners}
             className="px-6 py-4 rounded-xl font-bold text-sm text-white/60 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center gap-2 border border-white/10"
             title="下载中奖结果"
          >
             <i className="fas fa-download"></i> 导出结果
          </button>
          <div className="flex-1 flex gap-4">
            <button 
                onClick={onClose} 
                className="flex-1 px-6 py-4 rounded-xl font-bold text-sm text-white/60 hover:text-white hover:bg-white/5 transition-all"
            >
                取消
            </button>
            <button 
                onClick={handleSave} 
                className="flex-1 px-6 py-4 rounded-xl font-bold text-sm transition-all hover:scale-[1.02] active:scale-95 shadow-lg"
                style={{
                    backgroundColor: primaryColor,
                    color: '#000',
                    boxShadow: `0 0 30px ${primaryColor}40`
                }}
            >
                保存并应用
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
