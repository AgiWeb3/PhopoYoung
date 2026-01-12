
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { FamilyMember, User, ThemeId, TimeCapsuleItem } from './types';
import TreeRenderer, { TreeRendererRef } from './components/TreeRenderer';
import MemberEditor from './components/MemberEditor';
import AuthModal from './components/AuthModal';
import ShareModal from './components/ShareModal';
import LandingPage from './components/LandingPage';
import TimeCapsule from './components/TimeCapsule';
import LevelUpModal from './components/LevelUpModal';
import { parseFamilyText, ParsedFamilyMember } from './services/geminiService';
import { Language, translations } from './translations';
import { api } from './services/api';
import { generateShareLink } from './services/persistenceService';

const App: React.FC = () => {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [meId, setMeId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [lang, setLang] = useState<Language>('zh');
  // Changed default theme to 'origin'
  const [currentTheme, setCurrentTheme] = useState<ThemeId>('origin');
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [isViewingShared, setIsViewingShared] = useState(false);
  
  // Time Capsule State
  const [showCapsule, setShowCapsule] = useState(false);
  const [capsuleItems, setCapsuleItems] = useState<TimeCapsuleItem[]>([]);
  
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Level Up State
  const [showLevelUp, setShowLevelUp] = useState(false);
  
  const treeRef = useRef<TreeRendererRef>(null);
  const t = translations[lang];

  // Logic to calculate Exploration Progress (RPG XP System)
  // Instead of an average (which drops when you add new empty nodes), 
  // we use a cumulative XP system that always grows.
  const calculateExplorationStats = () => {
     let totalXP = 0;
     
     members.forEach(m => {
       // 1. Basic Discovery (Finding a node)
       if (m.status === 'shrouded' || m.name.includes('?')) return;
       totalXP += 20; 

       // 2. Visual Evidence (Photo)
       if (m.photo && m.photo.length > 5) totalXP += 30;

       // 3. Backstory (Bio)
       if (m.bio && m.bio.length > 2) totalXP += 30;

       // 4. CORE OBJECTIVE: Trait Detective (High reward)
       if (m.traits && m.traits.length > 0) {
         // 20 XP per trait, encouraging detail
         totalXP += (m.traits.length * 20);
       }

       // 5. Connection Bonus
       if (m.spouseId) totalXP += 10;
       if (m.parentId1 || m.parentId2) totalXP += 10;
     });

     // Level scaling: 
     // Lvl 1: 0-500 XP
     // Lvl 2: 500-1000 XP
     const XP_PER_LEVEL = 500;
     const level = Math.floor(totalXP / XP_PER_LEVEL) + 1;
     const currentLevelXP = totalXP % XP_PER_LEVEL;
     const progressPercent = Math.min(100, Math.round((currentLevelXP / XP_PER_LEVEL) * 100));

     return { level, progressPercent, totalXP };
  };

  const { level, progressPercent, totalXP } = calculateExplorationStats();
  const prevLevelRef = useRef<number | null>(null);

  // Effect to detect level up
  useEffect(() => {
    if (isLoading) return; // Don't trigger on initial load or while fetching

    // Sync ref on first valid load
    if (prevLevelRef.current === null) {
      prevLevelRef.current = level;
      return;
    }

    // Trigger only on increase
    if (level > prevLevelRef.current) {
      setShowLevelUp(true);
    }
    
    prevLevelRef.current = level;
  }, [level, isLoading]);

  useEffect(() => {
    const initApp = async () => {
      setIsLoading(true);
      try {
        const currentUser = await api.getCurrentUser();
        setUser(currentUser);
        const params = new URLSearchParams(window.location.search);
        const encoded = params.get('tree');
        if (encoded) {
          const shared = await api.getSharedTree(encoded);
          setMembers(shared);
          setIsViewingShared(true);
          window.history.replaceState({}, document.title, window.location.pathname);
        } else {
          const data = await api.getMembers();
          setMembers(data.length > 0 ? data : []);
          
          const storedMeId = localStorage.getItem('phopo_me_id');
          if (storedMeId) setMeId(storedMeId);
        }
      } catch (e) { console.error("Initialization Failed", e); } finally { setIsLoading(false); }
    };
    initApp();
  }, []);

  useEffect(() => {
    if (!user || isViewingShared || (members.length === 0 && !meId)) return;
    const timer = setTimeout(async () => {
      setIsSyncing(true);
      try { 
        await api.saveMembers(members); 
        if (meId) localStorage.setItem('phopo_me_id', meId);
        else localStorage.removeItem('phopo_me_id');
      } catch (e) { console.error("Sync Error", e); } finally { setIsSyncing(false); }
    }, 1500);
    return () => clearTimeout(timer);
  }, [members, user, isViewingShared, meId]);

  const handleLogin = async (u: User) => {
    const loggedUser = await api.login(u.email, u.provider);
    setUser(loggedUser);
    setShowAuth(false);
    const data = await api.getMembers();
    if (data.length > 0) setMembers(data);
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setIsViewingShared(false);
    setMembers([]);
    setMeId(null);
    localStorage.removeItem('phopo_me_id');
  };

  const handleShare = () => { setShareUrl(generateShareLink(members)); };
  const handleResetView = () => { treeRef.current?.resetView(); };

  // Time Capsule Handlers
  const handleAddCapsuleItem = (item: TimeCapsuleItem) => {
    setCapsuleItems(prev => [item, ...prev]);
  };
  const handleUpdateCapsuleItem = (id: string, updates: Partial<TimeCapsuleItem>) => {
    setCapsuleItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const selectedMember = members.find(m => m.id === selectedId);

  const handleAddMember = useCallback(() => {
    if (!user) { setShowAuth(true); return; }
    const newId = `m-${Date.now()}`;
    const newMember: FamilyMember = { 
      id: newId, 
      name: lang === 'zh' ? '未知节点' : 'Unknown Node', 
      gender: 'male',
      status: 'unlocked'
    };
    setMembers(prev => [...prev, newMember]);
    setSelectedId(newId);
  }, [lang, user]);

  const handleCreateSelf = useCallback(() => {
    if (!user) return;
    const newId = `m-self-${Date.now()}`;
    setMembers([{ 
      id: newId, 
      name: user.name, 
      gender: 'male', 
      photo: user.avatar, 
      bio: lang === 'zh' ? '这是我，一切的开始。' : 'The Player Character.',
      status: 'unlocked',
      traits: ['Explorer']
    }]);
    setMeId(newId);
    setSelectedId(newId);
    setTimeout(() => handleResetView(), 500);
  }, [user, lang]);

  const handleUpdateMember = useCallback((updated: FamilyMember) => {
    if (!user) return;
    setMembers(prev => {
      let nextMembers = prev.map(m => m.id === updated.id ? updated : m);
      // Bi-directional spouse linkage logic
      if (updated.spouseId) {
        nextMembers = nextMembers.map(m => {
          if (m.id === updated.spouseId) return { ...m, spouseId: updated.id };
          if (m.spouseId === updated.id && m.id !== updated.spouseId) return { ...m, spouseId: undefined };
          return m;
        });
      } else {
        nextMembers = nextMembers.map(m => { if (m.spouseId === updated.id) return { ...m, spouseId: undefined }; return m; });
      }
      return nextMembers;
    });
  }, [user]);

  const handleDeleteMember = useCallback((id: string) => {
    if (!user) return;
    setMembers(prev => prev.filter(m => m.id !== id));
    if (meId === id) setMeId(null);
    setSelectedId(null);
  }, [user, meId]);

  const handleAiParsing = async () => {
    if (!aiInput.trim() || !user) return;
    setIsAiLoading(true);
    try {
      const parsedData: ParsedFamilyMember[] = await parseFamilyText(aiInput, members);
      
      setMembers(prev => {
        const nameToIdMap = new Map<string, string>();
        prev.forEach(m => nameToIdMap.set(m.name, m.id));
        
        const timestamp = Date.now();
        let workingMembers = [...prev];

        // PHASE 1: CREATE/UPDATE
        parsedData.forEach((data, idx) => {
          if (!data.name) return;
          const trimmedName = data.name.trim();
          
          if (!nameToIdMap.has(trimmedName)) {
            const newId = `ai-${timestamp}-${idx}`;
            nameToIdMap.set(trimmedName, newId);
            workingMembers.push({
              id: newId,
              name: trimmedName,
              gender: (data.gender as any) || 'male',
              birthDate: data.birthDate,
              bio: data.bio,
              traits: data.traits, // Added traits
              status: 'unlocked' // AI found them, so they are unlocked
            });
          } else {
            const id = nameToIdMap.get(trimmedName)!;
            workingMembers = workingMembers.map(m => {
              if (m.id !== id) return m;
              return {
                ...m,
                gender: data.gender ? (data.gender as any) : m.gender,
                birthDate: data.birthDate || m.birthDate,
                bio: data.bio ? (m.bio ? `${m.bio} ${data.bio}` : data.bio) : m.bio,
                traits: data.traits ? [...(m.traits || []), ...data.traits] : m.traits
              };
            });
          }
        });

        // PHASE 2 & 3: RELATIONS (Simplified logic for brevity, keeping existing logic)
        workingMembers = workingMembers.map(m => {
          const aiData = parsedData.find(d => d.name?.trim() === m.name);
          if (!aiData) return m;
          const updated = { ...m };
          if (aiData.spouseName) {
            const sId = nameToIdMap.get(aiData.spouseName.trim());
            if (sId) updated.spouseId = sId;
          }
          if (aiData.parentNames && aiData.parentNames.length > 0) {
             aiData.parentNames.forEach(pName => {
                const pId = nameToIdMap.get(pName.trim());
                if(pId) {
                    const pObj = workingMembers.find(pm => pm.id === pId);
                    if (pObj?.gender === 'male') updated.parentId1 = pId;
                    else if (pObj?.gender === 'female') updated.parentId2 = pId;
                    else if (!updated.parentId1) updated.parentId1 = pId;
                    else if (!updated.parentId2) updated.parentId2 = pId;
                }
             });
          }
          return updated;
        });
        
        // Relationship cleanup loop (same as before)
        for(let i=0; i<2; i++) {
            workingMembers = workingMembers.map(m => {
                if(!m.spouseId) {
                    const claimer = workingMembers.find(o => o.spouseId === m.id);
                    if(claimer) return {...m, spouseId: claimer.id};
                }
                return m;
            });
        }

        return workingMembers;
      });

      setAiInput('');
    } catch (e) { 
      console.error("AI Error:", e); 
    } finally { 
      setIsAiLoading(false); 
    }
  };

  if (isLoading) return <div className="h-screen w-screen bg-[#020617] flex items-center justify-center animate-pulse"><div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl"><i className="fas fa-atom text-white text-2xl animate-spin"></i></div></div>;

  if (!user && !isViewingShared) return <div className="h-screen w-screen bg-[#020617]"><LandingPage onStart={() => setShowAuth(true)} lang={lang} />{showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={handleLogin} lang={lang} />}</div>;

  return (
    <div className={`h-screen w-screen overflow-hidden flex flex-col font-outfit text-white transition-colors duration-1000 ${currentTheme === 'minimalist' ? 'bg-white' : 'bg-[#020617]'}`}>
      <header className={`fixed top-0 left-0 right-0 z-40 h-16 sm:h-20 px-4 sm:px-8 flex items-center justify-between border-b transition-all duration-1000 ${currentTheme === 'minimalist' ? 'bg-white/80 border-gray-100 text-gray-900' : 'bg-[#020617]/40 border-white/5 text-white'} backdrop-blur-xl`}>
        <div className="flex items-center gap-4 sm:gap-8">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-lg transition-colors bg-gradient-to-br from-blue-600 to-purple-600`}><i className="fas fa-infinity text-white text-xs sm:text-sm"></i></div>
            <div className="hidden xs:block">
                <h1 className="text-lg sm:text-xl font-black tracking-tighter leading-none uppercase">{t.appName}</h1>
                <p className="text-[8px] sm:text-[10px] font-bold opacity-30 uppercase tracking-[0.2em] mt-1">{t.subtitle}</p>
            </div>
          </div>
          
          {/* Exploration Progress HUD (Level System) */}
          {members.length > 0 && (
             <div className="hidden md:flex flex-col w-32 gap-1 group cursor-help" title={`Total XP: ${totalXP}`}>
                <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest opacity-80">
                   <span className="text-blue-300">{t.exploration} <span className="text-white">LV.{level}</span></span>
                   <span className="font-mono">{progressPercent}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden relative">
                   {/* Background pulse for effect */}
                   <div className="absolute inset-0 bg-blue-500/20 animate-pulse"></div>
                   <div 
                      className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-1000 ease-out relative" 
                      style={{ width: `${progressPercent}%` }}
                   >
                      <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/50 shadow-[0_0_10px_white]"></div>
                   </div>
                </div>
             </div>
          )}

          <div className="hidden lg:flex items-center bg-white/5 rounded-2xl border border-white/10 p-1">
            {(['zh', 'en', 'ja'] as Language[]).map(l => (
              <button 
                key={l} 
                onClick={() => setLang(l)} 
                className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all ${lang === l ? 'bg-white/10 text-white' : 'opacity-40 hover:opacity-100'}`}
              >
                {{ zh: '中文', en: 'English', ja: '日本語' }[l]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          
          {/* Time Capsule Button */}
          {!isViewingShared && (
            <button 
              onClick={() => setShowCapsule(true)} 
              className={`p-2 sm:px-4 sm:py-2.5 rounded-2xl text-[11px] font-bold border transition-all flex items-center gap-2 group ${currentTheme === 'minimalist' ? 'bg-gray-100 border-gray-200 text-gray-600' : 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 hover:text-white'}`}
              title={t.capsuleTitle}
            >
               <i className="fas fa-hourglass-half group-hover:animate-pulse"></i>
               <span className="hidden sm:inline">{t.capsuleTitle}</span>
            </button>
          )}

          <div className="relative">
             <button onClick={() => setShowThemeMenu(!showThemeMenu)} className={`flex items-center gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-2xl text-[11px] font-bold border transition-all ${currentTheme === 'minimalist' ? 'bg-gray-100 border-gray-200 text-gray-600' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                <i className="fas fa-layer-group text-blue-400"></i>
                <span className="hidden sm:inline">{t.theme}</span>
             </button>
             {showThemeMenu && (
               <div className="absolute top-full right-0 mt-3 w-56 bg-slate-900 border border-white/10 rounded-3xl shadow-2xl p-2 z-[60] overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="grid grid-cols-1 gap-1 max-h-[400px] overflow-y-auto custom-scrollbar">
                    {(Object.keys(t.themes) as ThemeId[]).map(themeId => (
                      <button 
                        key={themeId} 
                        onClick={() => { setCurrentTheme(themeId); setShowThemeMenu(false); }}
                        className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left ${currentTheme === themeId ? 'bg-blue-600 text-white' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
                      >
                         <div className={`w-3 h-3 rounded-full ${themeId === 'origin' ? 'bg-blue-500' : 'bg-slate-400'}`}></div>
                         {t.themes[themeId]}
                      </button>
                    ))}
                  </div>
               </div>
             )}
          </div>

          <button onClick={handleResetView} className={`p-2 sm:px-5 sm:py-2.5 rounded-2xl text-[11px] font-bold border transition-all ${currentTheme === 'minimalist' ? 'bg-gray-100 border-gray-200 text-gray-600' : 'bg-white/5 border-white/10'}`} title={t.resetView}><i className="fas fa-crosshairs text-blue-400"></i><span className="hidden sm:inline ml-2">{t.resetView}</span></button>
          <button onClick={handleShare} className={`p-2 sm:px-5 sm:py-2.5 rounded-2xl text-[11px] font-bold border transition-all ${currentTheme === 'minimalist' ? 'bg-gray-100 border-gray-200 text-gray-600' : 'bg-white/5 border-white/10'}`}><i className="fas fa-globe-asia text-indigo-400"></i><span className="hidden sm:inline ml-2">{t.share}</span></button>

          <div className="flex items-center gap-2 sm:gap-3 bg-white/5 border border-white/10 p-1 rounded-2xl">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl overflow-hidden border border-white/10"><img src={user?.avatar || `https://i.pravatar.cc/150?u=${user?.email}`} alt="" className="w-full h-full object-cover" /></div>
            <button onClick={handleLogout} className="opacity-40 hover:opacity-100 text-[10px] sm:text-xs font-bold pr-2 sm:pr-3 transition-colors"><span className="hidden sm:inline">{t.logout}</span><i className="fas fa-power-off sm:hidden"></i></button>
          </div>
        </div>
      </header>

      <main className="flex-1 relative">
        <TreeRenderer 
          ref={treeRef} 
          members={members} 
          onMemberSelect={setSelectedId} 
          selectedId={selectedId || undefined} 
          lang={lang} 
          onInitialize={handleCreateSelf} 
          isReadOnly={isViewingShared} 
          theme={currentTheme} 
          meId={meId}
        />

        {!isViewingShared && (
          <div className="absolute bottom-8 left-0 right-0 px-8 z-40 pointer-events-none">
            <div className="max-w-4xl mx-auto flex items-end gap-4 pointer-events-auto">
              <button 
                onClick={handleAddMember} 
                className="h-16 w-16 bg-blue-600 hover:bg-blue-500 text-white rounded-[24px] shadow-2xl flex items-center justify-center transition-all active:scale-90 group shrink-0 border border-white/10"
                title={t.addMember}
              >
                <i className="fas fa-plus text-xl transition-transform group-hover:rotate-90"></i>
              </button>

              <div className="flex-1">
                <div className="h-16 bg-slate-900/80 backdrop-blur-2xl border border-white/10 rounded-[24px] p-2 flex items-center gap-2 shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-600/10 shrink-0">
                       <i className="fas fa-dna text-blue-400 text-sm"></i>
                    </div>
                    <input 
                      type="text" 
                      value={aiInput} 
                      onChange={(e) => setAiInput(e.target.value)} 
                      onKeyDown={(e) => e.key === 'Enter' && handleAiParsing()} 
                      placeholder={t.aiPlaceholder} 
                      className="flex-1 bg-transparent border-none focus:outline-none text-white text-sm px-2 placeholder:text-white/20" 
                      disabled={isAiLoading} 
                    />
                    <button 
                      onClick={handleAiParsing} 
                      disabled={isAiLoading || !aiInput.trim()} 
                      className="h-full px-8 bg-blue-600 hover:bg-blue-500 disabled:bg-white/5 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 shrink-0"
                    >
                      {isAiLoading ? t.parsing : t.aiButton}
                    </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {selectedMember && (
        <MemberEditor 
          member={selectedMember} 
          members={members} 
          onUpdate={handleUpdateMember} 
          onDelete={handleDeleteMember} 
          onClose={() => setSelectedId(null)} 
          lang={lang} 
          isMe={meId === selectedMember.id}
          onSetMe={setMeId}
        />
      )}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={handleLogin} lang={lang} />}
      {shareUrl && <ShareModal url={shareUrl} members={members} onClose={() => setShareUrl(null)} lang={lang} />}
      
      {/* TIME CAPSULE OVERLAY */}
      <TimeCapsule 
        isOpen={showCapsule}
        onClose={() => setShowCapsule(false)}
        members={members}
        items={capsuleItems}
        onAdd={handleAddCapsuleItem}
        onUpdate={handleUpdateCapsuleItem}
        lang={lang}
      />

      {/* Level Up Modal */}
      {showLevelUp && (
        <LevelUpModal 
          level={level} 
          onClose={() => setShowLevelUp(false)} 
          lang={lang} 
        />
      )}
    </div>
  );
};

export default App;
