
import React, { useState } from 'react';
import { FamilyMember, TimeCapsuleItem } from '../types';
import { Language, translations } from '../translations';
import { generateMemoryStory } from '../services/geminiService';

interface TimeCapsuleProps {
  isOpen: boolean;
  onClose: () => void;
  members: FamilyMember[];
  items: TimeCapsuleItem[];
  onAdd: (item: TimeCapsuleItem) => void;
  onUpdate: (id: string, updates: Partial<TimeCapsuleItem>) => void;
  lang: Language;
}

const TimeCapsule: React.FC<TimeCapsuleProps> = ({ 
  isOpen, onClose, members, items, onAdd, onUpdate, lang 
}) => {
  const t = translations[lang];
  const [selectedItem, setSelectedItem] = useState<TimeCapsuleItem | null>(null);
  
  // Upload State
  const [newUrl, setNewUrl] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newTags, setNewTags] = useState<string[]>([]);
  const [showUpload, setShowUpload] = useState(false);

  if (!isOpen) return null;

  const handleCreate = () => {
    if (!newUrl || !newCaption) return;
    const newItem: TimeCapsuleItem = {
      id: `mem-${Date.now()}`,
      url: newUrl,
      caption: newCaption,
      date: new Date().toISOString().split('T')[0],
      taggedMemberIds: newTags,
    };
    onAdd(newItem);
    setNewUrl('');
    setNewCaption('');
    setNewTags([]);
    setShowUpload(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setNewUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleTag = (id: string) => {
    setNewTags(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };

  const handleAiAnalyze = async (item: TimeCapsuleItem) => {
    if (item.isAnalyzing) return;
    onUpdate(item.id, { isAnalyzing: true });
    
    const taggedMembers = members.filter(m => item.taggedMemberIds.includes(m.id));
    const names = taggedMembers.map(m => m.name);
    const traits = taggedMembers.flatMap(m => m.traits || []);

    try {
      const story = await generateMemoryStory(item.caption, names, traits);
      onUpdate(item.id, { aiStory: story, isAnalyzing: false });
      if (selectedItem?.id === item.id) {
        setSelectedItem({ ...item, aiStory: story });
      }
    } catch (e) {
      console.error(e);
      onUpdate(item.id, { isAnalyzing: false });
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-[#020617] text-white flex flex-col animate-in fade-in slide-in-from-bottom-10 duration-500">
      {/* Header */}
      <div className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-xl">
         <div className="flex items-center gap-4">
             <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                 <i className="fas fa-hourglass-half text-indigo-400"></i>
             </div>
             <div>
                 <h2 className="text-xl font-black font-outfit tracking-wide uppercase">{t.capsuleTitle}</h2>
                 <p className="text-[10px] text-white/40 font-bold uppercase tracking-[0.2em]">{t.capsuleSub}</p>
             </div>
         </div>
         <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors">
             <i className="fas fa-times"></i>
         </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
         {/* Main Gallery Area */}
         <div className="flex-1 overflow-y-auto p-8 relative">
            {items.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full opacity-30">
                  <i className="fas fa-film text-6xl mb-4"></i>
                  <p className="font-outfit font-bold uppercase tracking-widest">{t.emptyCapsule}</p>
               </div>
            ) : (
                <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
                   {items.map(item => (
                       <div 
                         key={item.id} 
                         onClick={() => setSelectedItem(item)}
                         className="break-inside-avoid relative group cursor-pointer rounded-2xl overflow-hidden border border-white/10 bg-slate-900 transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(99,102,241,0.2)]"
                       >
                           <img src={item.url} alt="" className="w-full h-auto object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                           <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/90 to-transparent pt-12">
                               <p className="text-sm font-bold truncate">{item.caption}</p>
                               <p className="text-[10px] text-white/50 font-mono mt-1">{item.date}</p>
                           </div>
                           {item.aiStory && (
                               <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg">
                                   <i className="fas fa-magic text-[10px] text-white"></i>
                               </div>
                           )}
                       </div>
                   ))}
                </div>
            )}

            {/* Add Button */}
            <button 
                onClick={() => setShowUpload(true)}
                className="absolute bottom-8 right-8 w-16 h-16 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110 border border-white/20"
            >
                <i className="fas fa-plus text-xl"></i>
            </button>
         </div>

         {/* Sidebar Detail View */}
         {selectedItem && (
             <div className="w-full md:w-96 bg-slate-900/90 border-l border-white/10 p-6 overflow-y-auto animate-in slide-in-from-right duration-300 relative">
                 <button onClick={() => setSelectedItem(null)} className="absolute top-4 right-4 text-white/30 hover:text-white">
                     <i className="fas fa-chevron-right"></i>
                 </button>

                 <div className="mb-6 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                     <img src={selectedItem.url} alt="" className="w-full object-cover" />
                 </div>

                 <div className="space-y-6">
                     <div>
                         <h3 className="text-xl font-bold font-outfit">{selectedItem.caption}</h3>
                         <div className="flex items-center gap-2 mt-2 text-white/40 text-xs font-mono">
                             <i className="far fa-clock"></i>
                             {selectedItem.date}
                         </div>
                     </div>

                     {/* Tags */}
                     <div>
                         <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-2">{t.tagMembers}</h4>
                         <div className="flex flex-wrap gap-2">
                             {selectedItem.taggedMemberIds.map(mid => {
                                 const m = members.find(mem => mem.id === mid);
                                 return m ? (
                                     <span key={mid} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-blue-200">
                                         {m.name}
                                     </span>
                                 ) : null;
                             })}
                         </div>
                     </div>

                     {/* AI Story Section */}
                     <div className="bg-indigo-900/10 border border-indigo-500/20 rounded-2xl p-5 relative overflow-hidden">
                         <div className="absolute top-0 right-0 p-2 opacity-10">
                             <i className="fas fa-quote-right text-4xl"></i>
                         </div>
                         <h4 className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-3 flex items-center gap-2">
                             <i className="fas fa-sparkles"></i> {t.aiStoryLabel}
                         </h4>
                         
                         {selectedItem.aiStory ? (
                             <p className="text-sm leading-relaxed text-indigo-100/90 font-serif italic">
                                 "{selectedItem.aiStory}"
                             </p>
                         ) : (
                             <div className="text-center py-4">
                                 <button 
                                    onClick={() => handleAiAnalyze(selectedItem)}
                                    disabled={selectedItem.isAnalyzing}
                                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2 mx-auto"
                                 >
                                     {selectedItem.isAnalyzing ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-wand-magic-sparkles"></i>}
                                     {selectedItem.isAnalyzing ? t.analyzing : t.analyzeMemory}
                                 </button>
                             </div>
                         )}
                     </div>
                 </div>
             </div>
         )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
                  <h3 className="text-lg font-bold font-outfit mb-4">{t.uploadPhoto}</h3>
                  
                  <div className="space-y-4">
                      <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={newUrl} 
                            onChange={(e) => setNewUrl(e.target.value)} 
                            placeholder={t.photoTip}
                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                          
                          {/* File Upload Button */}
                          <label className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold border border-white/10 flex items-center justify-center cursor-pointer transition-colors whitespace-nowrap">
                              <i className="fas fa-cloud-upload-alt sm:mr-2"></i>
                              <span className="hidden sm:inline">{t.uploadLocal}</span>
                              <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                          </label>

                          <button onClick={() => setNewUrl(`https://picsum.photos/seed/${Date.now()}/800/600`)} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold border border-white/10 whitespace-nowrap">
                              Random
                          </button>
                      </div>

                      {newUrl && (
                          <div className="h-40 rounded-xl overflow-hidden bg-black/50 border border-white/5">
                              <img src={newUrl} alt="Preview" className="w-full h-full object-contain" />
                          </div>
                      )}

                      <textarea 
                          value={newCaption} 
                          onChange={(e) => setNewCaption(e.target.value)}
                          placeholder={t.uploadPlaceholder}
                          rows={2}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                      />

                      <div>
                          <label className="text-xs font-bold text-white/40 uppercase tracking-widest mb-2 block">{t.tagMembers}</label>
                          <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                              {members.map(m => (
                                  <button 
                                    key={m.id}
                                    onClick={() => toggleTag(m.id)}
                                    className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${newTags.includes(m.id) ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-white/50 hover:text-white'}`}
                                  >
                                      {m.name}
                                  </button>
                              ))}
                          </div>
                      </div>

                      <div className="flex gap-3 pt-4">
                          <button onClick={() => setShowUpload(false)} className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold text-sm">Cancel</button>
                          <button onClick={handleCreate} disabled={!newUrl || !newCaption} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl font-bold text-sm shadow-lg">Save Memory</button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default TimeCapsule;
