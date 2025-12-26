import React, { useState } from 'react';
import { Opportunity, OpportunityType } from '../types';
import { Icons } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface Props {
  data: Opportunity;
  locked: boolean;
  onSubscribe: () => void;
  viewMode?: 'grid' | 'list';
}

const OpportunityCard: React.FC<Props> = ({ data, locked, onSubscribe, viewMode = 'grid' }) => {
  const { t, language } = useLanguage();
  const [copied, setCopied] = useState(false);
  
  const deadlineDate = new Date(data.deadline);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const [y, m, d] = data.deadline.split('-').map(Number);
  const localDeadline = new Date(y, m - 1, d);
  const isPast = localDeadline < today;
  
  const now = new Date();
  const diffTime = Math.abs(deadlineDate.getTime() - now.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const isUrgent = diffDays < 14 && !isPast;

  const day = deadlineDate.getDate();
  const month = deadlineDate.toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US', { month: 'short' }).toUpperCase();
  const year = deadlineDate.getFullYear();

  const translatedType = t.types[data.type] || data.type;
  // @ts-ignore
  const translateTag = (germanTag: string) => (t.tags && t.tags[germanTag]) ? t.tags[germanTag] : germanTag;

  const getDiscipline = () => {
      const disciplines = ['Malerei', 'Skulptur', 'Fotografie', 'Installation', 'Alle Medien', 'Keramik', 'Grafik', 'Performance'];
      const found = data.tags.find(tag => disciplines.some(d => tag.includes(d)));
      return found ? translateTag(found) : translateTag('Alle Medien');
  };

  const getTypeConfig = (type: OpportunityType) => {
    switch (type) {
        case OpportunityType.COMPETITION: return { border: "border-l-indigo-500", text: "text-indigo-600", bg: "bg-indigo-50" };
        case OpportunityType.ART_PRIZE: return { border: "border-l-emerald-500", text: "text-emerald-600", bg: "bg-emerald-50" };
        case OpportunityType.RESIDENCY: return { border: "border-l-blue-500", text: "text-blue-600", bg: "bg-blue-50" };
        case OpportunityType.SCHOLARSHIP: return { border: "border-l-sky-500", text: "text-sky-600", bg: "bg-sky-50" };
        case OpportunityType.GRANT: return { border: "border-l-amber-500", text: "text-amber-600", bg: "bg-amber-50" };
        case OpportunityType.EXHIBITION: return { border: "border-l-rose-500", text: "text-rose-600", bg: "bg-rose-50" };
        default: return { border: "border-l-gray-400", text: "text-gray-600", bg: "bg-gray-50" };
    }
  };

  const theme = getTypeConfig(data.type);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `${data.title}\n${data.organizer}\nLink: ${data.url || ''}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // --- LIST VIEW ---
  if (viewMode === 'list') {
      if (locked) {
          return (
            <div onClick={(e) => { e.stopPropagation(); onSubscribe(); }} className="relative bg-white rounded-lg border border-art-200 shadow-sm p-4 flex items-center justify-between hover:shadow-md cursor-pointer group overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-art-200"></div>
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
                    <div className="bg-art-900 text-white px-3 py-1.5 rounded shadow text-xs font-bold flex items-center gap-1 group-hover:scale-105 transition-transform">
                        <Icons.Lock className="h-3 w-3 text-accent-gold"/> {t.card.unlock}
                    </div>
                </div>
                <div className="flex gap-4 items-center w-full opacity-30">
                     <div className="w-16 h-12 bg-art-100 rounded"></div>
                     <div className="flex-1 space-y-2">
                        <div className="h-4 bg-art-200 rounded w-1/3"></div>
                        <div className="h-3 bg-art-100 rounded w-1/4"></div>
                     </div>
                </div>
            </div>
          )
      }

      return (
        <div className={`group relative bg-white rounded-lg border border-art-200 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col md:flex-row md:items-center p-4 gap-4 ${theme.border} border-l-4`}>
             {/* Date Box Left */}
             <div className="flex items-center md:flex-col md:items-center gap-3 md:gap-1 md:w-24 flex-shrink-0 border-b md:border-b-0 md:border-r border-art-100 pb-3 md:pb-0 md:pr-4">
                <div className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-lg border ${isUrgent ? 'bg-red-50 border-red-200' : (isPast ? 'bg-gray-100 border-gray-200' : 'bg-white border-art-200 shadow-sm')}`}>
                    <span className={`text-[9px] font-bold uppercase leading-none ${isUrgent ? 'text-red-600' : 'text-art-500'}`}>{month}</span>
                    <span className={`text-xl font-serif font-bold leading-none ${isUrgent ? 'text-red-700' : (isPast ? 'text-art-400 line-through' : 'text-art-900')}`}>{day}</span>
                </div>
                <div className="md:hidden flex-1">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${theme.bg} ${theme.text}`}>{translatedType}</span>
                </div>
                <div className="hidden md:block text-center">
                     <span className={`text-[9px] uppercase font-bold tracking-tight text-art-400`}>{year}</span>
                </div>
             </div>

             {/* Main Content */}
             <div className="flex-1 min-w-0">
                 <div className="flex items-center gap-2 mb-1">
                    <span className={`hidden md:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${theme.bg} ${theme.text}`}>{translatedType}</span>
                    {data.isPremium && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-accent-gold"><Icons.Sparkles className="h-3 w-3" /> Premium</span>}
                 </div>
                 <h3 className="font-serif text-lg font-bold text-art-900 truncate group-hover:text-accent-blue transition-colors">{data.title}</h3>
                 <div className="flex flex-wrap items-center gap-3 text-xs text-art-500 mt-1">
                    <span className="flex items-center gap-1 font-medium text-art-700"><Icons.Building className="h-3 w-3"/> {data.organizer}</span>
                    <span className="hidden md:inline-block w-1 h-1 bg-art-300 rounded-full"></span>
                    <span className="flex items-center gap-1"><Icons.MapPin className="h-3 w-3"/> {data.location}</span>
                    <span className="hidden md:inline-block w-1 h-1 bg-art-300 rounded-full"></span>
                    <span className="flex items-center gap-1"><Icons.PenTool className="h-3 w-3"/> {getDiscipline()}</span>
                 </div>
             </div>

             {/* Right Info */}
             <div className="flex items-center justify-between md:flex-col md:items-end md:gap-2 md:w-32 flex-shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-art-100">
                  <div className="text-left md:text-right">
                      {data.prizeMoney ? <span className="block text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">{data.prizeMoney}</span> : <span className="text-xs text-art-400">-</span>}
                  </div>
                  <div className="text-xs text-art-500 font-medium">
                      {data.entryFee && data.entryFee !== 'Keine' ? data.entryFee : <span className="text-green-600">{t.card.freeLabel}</span>}
                  </div>
             </div>
             
             <div className="hidden md:flex items-center justify-center w-8">
                <Icons.ArrowRight className="h-5 w-5 text-art-300 group-hover:text-art-900 transition-colors" />
             </div>
        </div>
      );
  }

  // --- GRID VIEW (Standard) ---
  if (locked) {
    return (
      <div onClick={(e) => { e.stopPropagation(); onSubscribe(); }} className="group relative h-full flex flex-col bg-white rounded-xl border border-art-200 shadow-sm hover:shadow-xl hover:border-accent-gold/50 transition-all duration-300 cursor-pointer overflow-hidden">
        <div className="absolute top-3 left-3 z-20">
             <div className="bg-art-900/90 backdrop-blur text-accent-gold text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 shadow-sm"><Icons.Lock className="h-3 w-3" /> PREMIUM</div>
        </div>
        <div className="p-5 flex-1 relative flex flex-col">
           <div className="flex flex-col gap-4 opacity-40 blur-[3px] select-none filter grayscale">
                <div className="flex justify-between items-start"><div className="h-4 w-20 bg-art-200 rounded"></div><div className="h-12 w-10 bg-art-100 rounded border border-art-200"></div></div>
                <div className="space-y-2 mt-2"><div className="h-6 w-3/4 bg-art-800 rounded"></div><div className="h-4 w-1/2 bg-art-300 rounded"></div></div>
           </div>
           <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/10 group-hover:bg-white/5 transition-colors">
                <div className="bg-white/95 backdrop-blur-md p-5 rounded-2xl shadow-2xl border border-white/50 text-center transform transition-all duration-300 group-hover:scale-110">
                    <Icons.Lock className="h-8 w-8 text-accent-gold mx-auto mb-2" />
                    <h3 className="font-serif font-bold text-art-900 text-base">{t.card.premium}</h3>
                    <p className="text-[10px] text-art-500 mb-3">{t.card.premiumSub}</p>
                    <button className="text-xs font-bold text-white bg-art-900 px-4 py-2 rounded-lg hover:bg-accent-gold hover:text-art-900 transition-colors flex items-center gap-1 mx-auto">{t.card.unlock} <Icons.ArrowRight className="h-3 w-3" /></button>
                </div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`group relative flex flex-col h-full bg-white rounded-xl border border-art-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer ${theme.border} border-l-4`}>
       <button onClick={handleCopy} className="absolute top-3 right-3 p-1.5 rounded-md bg-white text-art-400 hover:text-art-900 hover:bg-art-50 border border-art-100 transition-all z-20 opacity-0 group-hover:opacity-100">
         {copied ? <Icons.Check className="h-3.5 w-3.5 text-green-500" /> : <Icons.Copy className="h-3.5 w-3.5" />}
       </button>
       <div className="flex flex-col flex-1 p-5">
        <div className="flex justify-between items-start mb-3">
            <div className="flex flex-col gap-1.5">
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${theme.bg} ${theme.text}`}>{translatedType}</span>
                {data.isPremium && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-accent-gold"><Icons.Sparkles className="h-3 w-3" /> Premium</span>}
            </div>
            <div className={`flex flex-col items-center justify-center w-12 h-12 rounded-lg border ${isUrgent ? 'bg-red-50 border-red-200' : (isPast ? 'bg-gray-100 border-gray-200' : 'bg-white border-art-200 shadow-sm')}`}>
                <span className={`text-[9px] font-bold uppercase leading-none ${isUrgent ? 'text-red-600' : 'text-art-500'}`}>{month}</span>
                <span className={`text-lg font-serif font-bold leading-none ${isUrgent ? 'text-red-700' : (isPast ? 'text-art-400 line-through' : 'text-art-900')}`}>{day}</span>
                {isPast && <span className="text-[8px] font-bold text-red-500 mt-0.5">{t.card.expired}</span>}
            </div>
        </div>
        <div className="mb-4">
            <h3 className="font-serif text-xl font-bold text-art-900 leading-tight group-hover:text-accent-blue transition-colors mb-1 line-clamp-2" title={data.title}>{data.title}</h3>
            <p className="text-xs font-medium text-art-500 truncate flex items-center gap-1">{data.organizer}</p>
        </div>
        <div className="grid grid-cols-2 gap-y-3 gap-x-4 mt-auto pt-4 border-t border-dashed border-art-100">
            <div className="flex flex-col"><span className="text-[10px] text-art-400 uppercase font-bold tracking-wide">{t.detail.location}</span><div className="flex items-center gap-1 text-xs text-art-700 font-medium truncate"><Icons.MapPin className="h-3 w-3 text-art-400" /> {data.location}</div></div>
            <div className="flex flex-col"><span className="text-[10px] text-art-400 uppercase font-bold tracking-wide">{t.detail.prize}</span><div className="flex items-center gap-1 text-xs font-bold text-art-900 truncate">{data.prizeMoney ? <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">{data.prizeMoney}</span> : <span className="text-art-400">-</span>}</div></div>
            <div className="flex flex-col"><span className="text-[10px] text-art-400 uppercase font-bold tracking-wide">Sparte</span><div className="flex items-center gap-1 text-xs text-art-700 font-medium truncate"><Icons.PenTool className="h-3 w-3 text-art-400" /> {getDiscipline()}</div></div>
            <div className="flex flex-col"><span className="text-[10px] text-art-400 uppercase font-bold tracking-wide">{t.card.feeLabel}</span><div className="flex items-center gap-1 text-xs font-medium truncate">{data.entryFee && data.entryFee !== 'Keine' ? <span className="text-red-700 font-bold">{data.entryFee}</span> : <span className="text-emerald-600 font-bold">{t.card.freeLabel}</span>}</div></div>
        </div>
      </div>
      <div className="h-1 w-full bg-art-100 group-hover:bg-accent-gold transition-colors duration-500"></div>
    </div>
  );
};

export default OpportunityCard;