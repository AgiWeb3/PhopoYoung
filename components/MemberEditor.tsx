
import React from 'react';
import { FamilyMember, Gender } from '../types';
import { Language, translations } from '../translations';

interface MemberEditorProps {
  member: FamilyMember;
  members: FamilyMember[];
  onUpdate: (member: FamilyMember) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  lang: Language;
  isMe?: boolean;
  onSetMe?: (id: string | null) => void;
}

const MemberEditor: React.FC<MemberEditorProps> = ({ 
  member, members, onUpdate, onDelete, onClose, lang, isMe, onSetMe 
}) => {
  const t = translations[lang];

  const handleChange = (field: keyof FamilyMember, value: any) => {
    if (field === 'birthDate' && value) {
      const parts = value.split('-');
      if (parts[0] && parts[0].length > 4) return;
    }
    onUpdate({ ...member, [field]: value });
  };

  const handleTraitsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const traits = val.split(',').map(s => s.trim()).filter(Boolean);
    onUpdate({ ...member, traits });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onUpdate({ ...member, photo: reader.result });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed right-0 top-0 h-full w-full sm:w-96 bg-[#020617]/95 backdrop-blur-3xl border-l border-white/10 p-6 sm:p-8 shadow-2xl z-[60] overflow-y-auto animate-in slide-in-from-right duration-300">
      <div className="flex justify-between items-center mb-8">
        <div>
           <h2 className="text-xl sm:text-2xl font-black text-white font-outfit uppercase tracking-wide">{t.details}</h2>
           <p className="text-[10px] text-blue-400 font-mono mt-1">ID: {member.id}</p>
        </div>
        <button onClick={onClose} className="text-white/40 hover:text-white transition-colors p-2 bg-white/5 rounded-full hover:bg-white/10">
          <i className="fas fa-times text-xl"></i>
        </button>
      </div>

      <div className="space-y-6">
        {/* Name Input */}
        <div>
          <label className="block text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">{t.name}</label>
          <input
            type="text"
            value={member.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-white/20 font-bold"
            placeholder={t.namePlaceholder}
          />
        </div>

        {/* Traits Input (New) */}
        <div>
           <label className="block text-xs font-bold text-pink-400 uppercase tracking-widest mb-2 flex items-center gap-2">
             <i className="fas fa-tags"></i> {t.traits}
           </label>
           <input
            type="text"
            value={member.traits ? member.traits.join(', ') : ''}
            onChange={handleTraitsChange}
            className="w-full bg-white/5 border border-pink-500/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-pink-500/50 placeholder:text-white/20 text-sm"
            placeholder={t.traitsPlaceholder}
          />
        </div>

        {/* Photo URL */}
        <div>
          <label className="block text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">{t.photoUrl}</label>
          <div className="flex gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden shadow-inner relative group">
              {member.photo ? (
                <img src={member.photo} className="w-full h-full object-cover" alt="" />
              ) : (
                <i className="fas fa-image text-white/10"></i>
              )}
            </div>
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                value={member.photo || ''}
                onChange={(e) => handleChange('photo', e.target.value)}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-xs placeholder:text-white/20 font-mono"
                placeholder="https://..."
              />
              <label className="px-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl cursor-pointer flex items-center justify-center transition-colors" title={t.uploadLocal}>
                  <i className="fas fa-cloud-upload-alt text-white/50 hover:text-white"></i>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Gender Select */}
          <div>
            <label className="block text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">{t.gender}</label>
            <div className="relative">
              <select
                value={member.gender}
                onChange={(e) => handleChange('gender', e.target.value as Gender)}
                className="w-full bg-slate-900 border border-white/10 rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none cursor-pointer"
              >
                <option value="male" className="bg-slate-900">{t.male}</option>
                <option value="female" className="bg-slate-900">{t.female}</option>
                <option value="other" className="bg-slate-900">{t.other}</option>
              </select>
              <i className="fas fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none text-[10px]"></i>
            </div>
          </div>
          {/* Birth Date Input */}
          <div>
            <label className="block text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">{t.birthDate}</label>
            <input
              type="date"
              value={member.birthDate || ''}
              max={today}
              min="1000-01-01"
              onChange={(e) => handleChange('birthDate', e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none font-mono text-sm"
              style={{ colorScheme: 'dark' }}
            />
          </div>
        </div>

        {/* Relatives Section */}
        <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-4">
           <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Connections</h3>
            {/* Spouse Select */}
            <div>
              <label className="block text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">{t.spouse}</label>
              <div className="relative">
                <select
                  value={member.spouseId || ''}
                  onChange={(e) => handleChange('spouseId', e.target.value)}
                  className="w-full bg-slate-900 border border-emerald-500/20 rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none cursor-pointer text-sm"
                >
                  <option value="" className="bg-slate-900">{t.none}</option>
                  {members.filter(m => m.id !== member.id).map(m => (
                    <option key={m.id} value={m.id} className="bg-slate-900">{m.name}</option>
                  ))}
                </select>
                <i className="fas fa-ring absolute right-4 top-1/2 -translate-y-1/2 text-emerald-400/40 pointer-events-none text-[10px]"></i>
              </div>
            </div>

            {/* Parent 1 Select */}
            <div>
              <label className="block text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">{t.parent1}</label>
              <div className="relative">
                <select
                  value={member.parentId1 || ''}
                  onChange={(e) => handleChange('parentId1', e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none cursor-pointer text-sm"
                >
                  <option value="" className="bg-slate-900">{t.none}</option>
                  {members.filter(m => m.id !== member.id).map(m => (
                    <option key={m.id} value={m.id} className="bg-slate-900">{m.name}</option>
                  ))}
                </select>
                <i className="fas fa-dna absolute right-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none text-[10px]"></i>
              </div>
            </div>

            {/* Parent 2 Select */}
            <div>
              <label className="block text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">{t.parent2}</label>
              <div className="relative">
                <select
                  value={member.parentId2 || ''}
                  onChange={(e) => handleChange('parentId2', e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl pl-4 pr-10 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none cursor-pointer text-sm"
                >
                  <option value="" className="bg-slate-900">{t.none}</option>
                  {members.filter(m => m.id !== member.id).map(m => (
                    <option key={m.id} value={m.id} className="bg-slate-900">{m.name}</option>
                  ))}
                </select>
                <i className="fas fa-dna absolute right-4 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none text-[10px]"></i>
              </div>
            </div>
        </div>

        {/* Bio Textarea */}
        <div>
          <label className="block text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">{t.bio}</label>
          <textarea
            value={member.bio || ''}
            onChange={(e) => handleChange('bio', e.target.value)}
            rows={4}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm placeholder:text-white/20 resize-none"
            placeholder={t.bioPlaceholder}
          />
        </div>

        {/* Set as Me Toggle */}
        {onSetMe && (
           <div className="flex items-center justify-between p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl">
              <div className="flex items-center gap-3">
                <i className={`fas fa-gamepad ${isMe ? 'text-yellow-400' : 'text-white/20'}`}></i>
                <div className="flex flex-col">
                   <span className="text-xs font-bold uppercase tracking-widest text-white">{t.setAsMe}</span>
                   <span className="text-[9px] text-white/50">Main Player Character</span>
                </div>
              </div>
              <button 
                onClick={() => onSetMe(isMe ? null : member.id)}
                className={`w-10 h-6 rounded-full p-1 transition-colors ${isMe ? 'bg-yellow-400' : 'bg-slate-700'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${isMe ? 'translate-x-4' : 'translate-x-0'}`}></div>
              </button>
           </div>
        )}

        {/* Delete Button */}
        <div className="pt-6 border-t border-white/5">
          <button 
            onClick={() => onDelete(member.id)}
            className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold py-4 rounded-xl transition-all text-sm flex items-center justify-center gap-2 group"
          >
            <i className="fas fa-trash-alt opacity-50 group-hover:opacity-100 transition-opacity"></i>
            {t.deleteMember}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MemberEditor;
