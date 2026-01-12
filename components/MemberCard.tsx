
import React from 'react';
import { FamilyMember, ThemeId } from '../types';

interface MemberCardProps {
  member: FamilyMember;
  onClick: (id: string) => void;
  x: number;
  y: number;
  isSelected?: boolean;
  theme?: ThemeId;
  isMe?: boolean;
  meLabel?: string;
}

const MemberCard: React.FC<MemberCardProps> = ({ 
  member, onClick, x, y, isSelected, theme = 'origin', isMe, meLabel = "PLAYER" 
}) => {
  const isMale = member.gender === 'male';
  
  // Gamification: "Shrouded" logic
  // If name contains "?" or is "Unknown", or explicit status is shrouded, treat as locked.
  const isShrouded = member.status === 'shrouded' || member.name.includes('?') || member.name.toLowerCase() === 'unknown';

  const getDisplayYear = () => {
    if (isShrouded) return 'LOCKED';
    if (!member.birthDate) return '----';
    const str = member.birthDate.toString().trim();
    if (str.toLowerCase() === 'null' || str.toLowerCase() === 'undefined' || str === '') return '----';
    return str.split('-')[0];
  };

  const themeStyles = {
    origin: {
      // Dark Space/RPG Theme
      card: `backdrop-blur-xl transition-all duration-300 ${isShrouded 
        ? 'bg-black/40 border border-white/5 ring-1 ring-white/10 grayscale opacity-80' 
        : isMe 
          ? 'bg-slate-900/90 border border-yellow-500/50 ring-2 ring-yellow-400 shadow-[0_0_40px_rgba(234,179,8,0.2)]' 
          : isSelected 
            ? 'bg-blue-950/90 border border-blue-400/50 ring-2 ring-blue-400 shadow-[0_0_40px_rgba(96,165,250,0.3)]' 
            : 'bg-slate-900/80 border border-white/10 ring-1 ring-white/5 hover:bg-slate-800/90 hover:border-white/30 hover:ring-white/20 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]'}`,
      shape: 'rounded-xl',
      avatarBorder: isShrouded ? 'ring-2 ring-white/10 bg-black' : isMale ? 'ring-2 ring-blue-500/80 bg-blue-950' : 'ring-2 ring-pink-500/80 bg-pink-950',
      textColor: isShrouded ? 'text-white/30 font-mono' : 'text-white font-bold font-outfit tracking-wide',
      subTextColor: 'text-blue-200/40 font-mono text-[9px]',
      genderBadge: isShrouded ? 'hidden' : isMale ? 'bg-blue-600 text-white' : 'bg-pink-600 text-white',
      meBadge: 'bg-yellow-400 text-black font-black',
      depthColor: 'bg-black',
      tooltip: 'bg-slate-950 border border-white/20 shadow-2xl'
    },
    // ... keep other themes for compatibility, mapped roughly
    standard: { card: 'bg-slate-900/90 ring-1 ring-white/30', shape: 'rounded-2xl', avatarBorder: 'ring-2 ring-blue-500', textColor: 'text-white', subTextColor: 'text-gray-400', genderBadge: 'bg-blue-500', meBadge: 'bg-yellow-400', depthColor: 'bg-slate-950', tooltip: 'bg-slate-900' },
    minimalist: { card: 'bg-white ring-2 ring-black', shape: 'rounded-lg', avatarBorder: 'ring-2 ring-gray-200', textColor: 'text-black', subTextColor: 'text-gray-500', genderBadge: 'bg-black text-white', meBadge: 'bg-black text-white', depthColor: 'bg-gray-300', tooltip: 'bg-white text-black border-black' },
    cartoon: { card: 'bg-yellow-50 ring-4 ring-black', shape: 'rounded-xl', avatarBorder: 'ring-2 ring-black', textColor: 'text-black', subTextColor: 'text-black/60', genderBadge: 'bg-blue-400 border border-black', meBadge: 'bg-red-500 text-white border-2 border-black', depthColor: 'bg-black', tooltip: 'bg-yellow-100 border-black text-black' },
    cyberpunk: { card: 'bg-black/90 border-2 border-fuchsia-600 shadow-[0_0_10px_#d946ef]', shape: 'rounded-none', avatarBorder: 'border-2 border-cyan-500', textColor: 'text-cyan-400 font-mono', subTextColor: 'text-fuchsia-500', genderBadge: 'bg-yellow-400 text-black', meBadge: 'bg-yellow-400 text-black', depthColor: 'bg-fuchsia-900/50', tooltip: 'bg-black border-cyan-500 text-cyan-500' },
    nature: { card: 'bg-emerald-950/80 ring-1 ring-emerald-400/30', shape: 'rounded-3xl', avatarBorder: 'ring-2 ring-emerald-400/50', textColor: 'text-emerald-50', subTextColor: 'text-emerald-200/60', genderBadge: 'bg-emerald-600', meBadge: 'bg-yellow-500', depthColor: 'bg-emerald-950', tooltip: 'bg-emerald-950' },
    royal: { card: 'bg-purple-950 ring-1 ring-yellow-600/40', shape: 'rounded-xl', avatarBorder: 'ring-2 ring-yellow-500', textColor: 'text-yellow-50 font-serif', subTextColor: 'text-yellow-500/80', genderBadge: 'bg-purple-600 text-yellow-400', meBadge: 'bg-yellow-500', depthColor: 'bg-purple-950', tooltip: 'bg-purple-950 border-yellow-500' },
    blueprint: { card: 'bg-blue-900 border border-white/60', shape: 'rounded-sm', avatarBorder: 'border border-white/50', textColor: 'text-white font-mono', subTextColor: 'text-white/70', genderBadge: 'bg-white text-blue-900', meBadge: 'bg-white text-blue-900', depthColor: 'bg-blue-950', tooltip: 'bg-blue-900 border-white' },
    handdrawn: { card: 'bg-[#fdf6e3] ring-2 ring-[#8b4513]', shape: 'rounded-md', avatarBorder: 'ring-2 ring-[#8b4513]', textColor: 'text-[#8b4513] font-serif', subTextColor: 'text-[#8b4513]/60', genderBadge: 'bg-[#8b4513] text-[#fdf6e3]', meBadge: 'bg-[#d33682] text-white', depthColor: 'bg-[#8b4513]', tooltip: 'bg-[#fdf6e3] border-[#8b4513] text-[#8b4513]' },
    flat: { card: 'bg-slate-800 ring-0 shadow-lg', shape: 'rounded-lg', avatarBorder: 'ring-0', textColor: 'text-white', subTextColor: 'text-slate-400', genderBadge: 'bg-indigo-500', meBadge: 'bg-rose-500', depthColor: 'bg-slate-900', tooltip: 'bg-slate-800' },
    vintage: { card: 'bg-[#f5f5dc] ring-1 ring-[#8b4513]', shape: 'rounded-sm', avatarBorder: 'ring-2 ring-[#8b4513]', textColor: 'text-[#8b4513]', subTextColor: 'text-[#a0522d]', genderBadge: 'bg-[#8b4513] text-[#f5f5dc]', meBadge: 'bg-[#cd853f] text-white', depthColor: 'bg-[#8b4513]', tooltip: 'bg-[#f5f5dc] border-[#8b4513] text-[#8b4513]' }
  };

  const style = (themeStyles as any)[theme] || themeStyles.origin;

  return (
    <div 
      className={`absolute node-card-3d cursor-pointer group select-none ${isMe || isSelected ? 'z-50' : 'z-10 hover:z-50'}`}
      style={{ 
        left: x, 
        top: y,
        width: '240px', // Wider for tags
        height: '90px',
        transform: `translate3d(-50%, -50%, ${isMe ? '20px' : '0px'})`,
      }}
      onClick={() => onClick(member.id)}
    >
      {/* 3D Depth Layer */}
      {theme !== 'minimalist' && theme !== 'blueprint' && (
        <div className={`absolute inset-0 opacity-100 translate-z-[-6px] translate-x-[6px] translate-y-[6px] ${style.shape} ${style.depthColor} transition-colors duration-300`}></div>
      )}
      
      {/* Me Badge / Player Indicator */}
      {isMe && (
        <div className={`
          absolute -top-3 -right-3 z-50 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg transition-transform group-hover:scale-110
          ${style.meBadge}
        `}>
          {meLabel}
        </div>
      )}

      {/* --- Hover Tooltip (Stats Card) --- */}
      <div className={`
        absolute left-[100%] top-0 ml-6 w-80 p-5 
        rounded-2xl shadow-2xl 
        opacity-0 pointer-events-none translate-x-4
        group-hover:opacity-100 group-hover:translate-x-0 group-hover:pointer-events-auto
        transition-all duration-200 ease-out z-[100]
        border backdrop-blur-3xl
        ${style.tooltip || 'bg-black/90 border-white/10 text-white'}
      `}>
        {isShrouded ? (
           <div className="flex flex-col items-center justify-center py-6 text-center">
             <i className="fas fa-lock text-3xl mb-3 opacity-30"></i>
             <h3 className="text-lg font-bold uppercase tracking-widest opacity-50">LOCKED DATA</h3>
             <p className="text-xs opacity-40 mt-2">Unlock this node to reveal ancestry data.</p>
           </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-1 h-5 rounded-full ${isMale ? 'bg-blue-400' : 'bg-pink-400'}`}></div>
              <span className="text-sm font-black uppercase tracking-widest opacity-80">{member.name}</span>
            </div>
            
            {/* Traits Display in Tooltip */}
            {member.traits && member.traits.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {member.traits.map((trait, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-md bg-white/10 border border-white/5 text-[10px] font-bold text-blue-200">
                    #{trait}
                  </span>
                ))}
              </div>
            )}

            <div className="max-h-48 overflow-y-auto custom-scrollbar">
              <p className="text-sm leading-relaxed font-medium opacity-90">
                {member.bio || (
                  <span className="opacity-50 italic font-normal">
                    No logs found. Tap to record legend.
                  </span>
                )}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between opacity-60">
              <span className="text-[10px] font-bold uppercase tracking-tighter">ARRIVAL</span>
              <span className="text-xs font-mono font-bold">{getDisplayYear()}</span>
            </div>
          </>
        )}
      </div>

      {/* Main Surface */}
      <div className={`
        relative h-full w-full p-3.5 flex items-center gap-4 transition-all duration-300
        ${style.card} ${style.shape}
      `}>
        {/* Avatar Container */}
        <div className={`
          relative w-14 h-14 flex items-center justify-center shrink-0 overflow-hidden shadow-sm transition-all
          ${style.avatarBorder} ${style.shape} ${theme === 'origin' || theme === 'standard' ? 'rounded-xl' : ''}
        `}>
          {isShrouded ? (
             <i className="fas fa-question text-xl text-white/20"></i>
          ) : member.photo ? (
            <img src={member.photo} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt={member.name} />
          ) : (
            <i className={`fas ${isMale ? 'fa-user' : 'fa-user-nurse'} text-2xl opacity-70`}></i>
          )}
          
          <div className={`
            absolute bottom-0 right-0 w-5 h-5 rounded-full flex items-center justify-center shadow-md
            ${style.genderBadge}
          `}>
             <i className={`fas ${isMale ? 'fa-mars' : 'fa-venus'} text-[10px]`}></i>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 overflow-hidden min-w-0 flex flex-col justify-center">
          <h3 className={`text-base truncate ${style.textColor}`}>
            {isShrouded ? 'UNKNOWN' : member.name}
          </h3>
          
          {/* Tag/Trait Mini Display on Card (Origin Theme Only) */}
          {(theme === 'origin' || theme === 'cyberpunk') && !isShrouded && member.traits && member.traits.length > 0 ? (
            <div className="flex gap-1 mt-1.5 overflow-hidden">
               {member.traits.slice(0, 2).map((t, i) => (
                 <span key={i} className="px-1.5 py-0.5 rounded-[4px] bg-white/5 text-[9px] font-mono text-blue-200/70 border border-white/5 truncate max-w-[70px]">
                   {t}
                 </span>
               ))}
            </div>
          ) : (
             <p className={`text-[10px] uppercase tracking-[0.15em] mt-1 ${style.subTextColor}`}>
               {getDisplayYear()}
             </p>
          )}
        </div>

        {/* Edit Hint Icon */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${theme === 'minimalist' ? 'bg-gray-100' : 'bg-white/10'}`}>
            <i className={`fas ${isShrouded ? 'fa-lock-open' : 'fa-pencil'} text-[10px] opacity-60 ${style.textColor}`}></i>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberCard;
