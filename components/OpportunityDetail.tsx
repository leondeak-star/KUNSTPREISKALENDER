import React, { useState, useEffect } from 'react';
import { Opportunity, OpportunityType, ScheduleStep } from '../types';
import { Icons } from './Icons';
import { generateApplicationSchedule } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface Props {
  data: Opportunity;
  onBack: () => void;
  isLocked?: boolean;
  onSubscribe?: () => void;
}

const OpportunityDetail: React.FC<Props> = ({ data, onBack, isLocked, onSubscribe }) => {
  const { t, language } = useLanguage();
  const [schedule, setSchedule] = useState<ScheduleStep[] | null>(null);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);

  const storageKey = `kunstkalender_schedule_${data.id}_${language}`;

  const deadlineDate = new Date(data.deadline);
  const today = new Date();
  today.setHours(0,0,0,0);
  const localDeadline = new Date(new Date(data.deadline).setHours(0,0,0,0));
  
  const isPast = localDeadline < today;
  
  const translatedType = t.types[data.type] || data.type;

  const formattedDeadline = deadlineDate.toLocaleDateString(language === 'de' ? 'de-DE' : language === 'en' ? 'en-US' : 'fr-FR', { 
    day: '2-digit', 
    month: 'long', 
    year: 'numeric' 
  });

  // Load from local storage
  useEffect(() => {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
          try {
              const parsed = JSON.parse(saved);
              if (parsed.steps && Array.isArray(parsed.steps)) {
                  setSchedule(parsed.steps);
              }
              if (parsed.completed && Array.isArray(parsed.completed)) {
                  setCompletedTasks(new Set(parsed.completed));
              }
          } catch (e) {
              console.error("Failed to load schedule", e);
          }
      } else {
        setSchedule(null);
        setCompletedTasks(new Set());
      }
  }, [storageKey]);

  const saveState = (steps: ScheduleStep[], completed: Set<string>) => {
      localStorage.setItem(storageKey, JSON.stringify({
          steps,
          completed: Array.from(completed)
      }));
  };

  const handleCreateSchedule = async () => {
      setLoadingSchedule(true);
      const steps = await generateApplicationSchedule(data, language);
      setSchedule(steps);
      const newCompleted = new Set<string>();
      setCompletedTasks(newCompleted);
      saveState(steps, newCompleted);
      setLoadingSchedule(false);
  };

  const handleResetSchedule = () => {
      if (window.confirm('Reset schedule?')) {
          localStorage.removeItem(storageKey);
          setSchedule(null);
          setCompletedTasks(new Set());
      }
  };

  const toggleTask = (stepIdx: number, taskIdx: number) => {
      const taskId = `${stepIdx}-${taskIdx}`;
      const newCompleted = new Set<string>(completedTasks);
      if (newCompleted.has(taskId)) {
          newCompleted.delete(taskId);
      } else {
          newCompleted.add(taskId);
      }
      setCompletedTasks(newCompleted);
      if (schedule) {
          saveState(schedule, newCompleted);
      }
  };

  const handleCopy = () => {
    const text = `${data.title}\n${data.organizer}\n${t.detail.deadline}: ${formattedDeadline}\nLink: ${data.url || ''}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Calculate Progress
  const totalTasks = schedule ? schedule.reduce((acc, step) => acc + step.tasks.length, 0) : 0;
  const doneTasks = completedTasks.size;
  const progressPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  // --- THEME LOGIC (FARBEN) ---
  // Standard (Grau)
  let theme = {
      headerBg: "bg-art-50",
      headerText: "text-art-900",
      badge: "bg-art-200 text-art-700",
      icon: "text-art-400",
      button: "bg-art-900 text-white hover:bg-art-800",
      accentText: "text-art-900",
      progressColor: "bg-art-900"
  };

  // Wettbewerbe (Indigo/Blau)
  if (data.type === OpportunityType.COMPETITION && !isPast) {
      theme = {
          headerBg: "bg-indigo-50",
          headerText: "text-indigo-900",
          badge: "bg-indigo-100 text-indigo-800 border-indigo-200",
          icon: "text-indigo-600",
          button: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200",
          accentText: "text-indigo-700",
          progressColor: "bg-indigo-500"
      };
  } 
  // Kunstpreise (Smaragdgrün - Wichtig für Geldpreise!)
  else if (data.type === OpportunityType.ART_PRIZE && !isPast) {
       theme = {
          headerBg: "bg-emerald-50",
          headerText: "text-emerald-900",
          badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
          icon: "text-emerald-600",
          button: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200",
          accentText: "text-emerald-700",
          progressColor: "bg-emerald-500"
      };
  }
  // Stipendien (Blau/Cyan)
  else if (data.type === OpportunityType.SCHOLARSHIP && !isPast) {
      theme = {
         headerBg: "bg-sky-50",
         headerText: "text-sky-900",
         badge: "bg-sky-100 text-sky-800 border-sky-200",
         icon: "text-sky-600",
         button: "bg-sky-600 text-white hover:bg-sky-700 shadow-sky-200",
         accentText: "text-sky-700",
         progressColor: "bg-sky-500"
     };
 }

  // Locked View
  if (isLocked) {
      return (
          <div className="mx-auto max-w-4xl animate-fade-in relative pt-8">
              <button onClick={onBack} className="mb-8 flex items-center gap-2 text-sm font-semibold text-art-500 hover:text-art-900 transition-colors">
                  <Icons.ArrowRight className="h-4 w-4 rotate-180" /> {t.detail.back}
              </button>
              <div className="rounded-2xl border border-art-200 bg-white p-12 text-center shadow-xl">
                  <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full bg-art-50 border border-art-100">
                      <Icons.Lock className="h-8 w-8 text-art-400" />
                  </div>
                  <h2 className="font-serif text-3xl font-bold text-art-900 mb-2">{t.detail.premiumTitle}</h2>
                  <div className="w-16 h-1 bg-accent-gold mx-auto mb-6 rounded-full"></div>
                  <p className="mx-auto mt-4 max-w-md text-lg text-art-600 leading-relaxed">
                      {t.detail.premiumText.replace('{title}', data.title)}
                  </p>
                  <button 
                    onClick={onSubscribe}
                    className="mt-8 rounded-xl bg-art-900 px-8 py-4 text-lg font-bold text-white shadow-xl hover:bg-art-800 transition-all hover:scale-[1.02]"
                  >
                    {t.detail.getAccess}
                  </button>
              </div>
          </div>
      )
  }

  return (
    <div className="mx-auto max-w-6xl animate-fade-in pb-12">
      {/* Navigation Top */}
      <button 
        onClick={onBack} 
        className="group mb-6 flex items-center gap-2 text-sm font-bold text-art-500 hover:text-art-900 transition-colors"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm border border-art-200 group-hover:border-art-400 transition-colors">
            <Icons.ArrowRight className="h-4 w-4 rotate-180" />
        </div>
        {t.detail.back}
      </button>

      <div className="grid gap-8 lg:grid-cols-3 items-start">
        
        {/* LEFT COLUMN: Main Content */}
        <div className="lg:col-span-2 space-y-8">
            
            {/* Header Card */}
            <div className={`rounded-3xl border border-art-200 bg-white overflow-hidden shadow-sm relative group`}>
                <div className={`h-32 w-full ${theme.headerBg} relative overflow-hidden`}>
                     <div className="absolute top-0 right-0 p-20 bg-white/10 rounded-full blur-3xl transform translate-x-10 -translate-y-10"></div>
                     
                     <div className="absolute top-4 right-4 flex gap-2">
                        <button 
                            onClick={handleCopy}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/50 hover:bg-white text-art-600 backdrop-blur-sm transition-all shadow-sm"
                            title={t.card.copy}
                        >
                            {copied ? <Icons.Check className="h-4 w-4 text-green-600" /> : <Icons.Copy className="h-4 w-4" />}
                        </button>
                     </div>
                </div>
                
                <div className="px-8 pb-8 relative">
                    <div className="relative -mt-12 mb-6">
                        <div className="bg-white p-1.5 rounded-2xl shadow-sm inline-block">
                             <div className={`h-20 w-20 rounded-xl flex items-center justify-center ${theme.headerBg}`}>
                                <Icons.Trophy className={`h-10 w-10 ${theme.icon}`} />
                             </div>
                        </div>
                    </div>

                    <div className="flex items-start justify-between gap-4 flex-col md:flex-row">
                        <div>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide border ${theme.badge}`}>
                                    {translatedType}
                                </span>
                                {data.isPremium && (
                                    <span className="flex items-center gap-1 text-xs font-bold text-accent-gold bg-amber-50 border border-amber-100 px-2 py-1 rounded-lg">
                                        <Icons.Sparkles className="h-3 w-3" /> Premium
                                    </span>
                                )}
                            </div>
                            <h1 className="font-serif text-3xl md:text-4xl font-bold text-art-900 leading-tight mb-2">
                                {data.title}
                            </h1>
                            <div className="text-lg font-medium text-art-500">
                                {data.organizer}
                            </div>
                        </div>

                        {!isPast && (
                            <div className="flex-shrink-0 w-full md:w-auto mt-4 md:mt-0">
                                <a 
                                    href={data.url || '#'} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className={`w-full md:w-auto rounded-xl px-6 py-3.5 text-center font-bold shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 ${theme.button}`}
                                >
                                    {t.detail.website}
                                    <Icons.ArrowRight className="h-4 w-4" />
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Description */}
            <div className="rounded-3xl border border-art-200 bg-white p-8 shadow-sm">
                <h3 className="flex items-center gap-2 font-bold text-lg text-art-900 mb-6">
                    <Icons.FileText className="h-5 w-5 text-art-400" />
                    {t.detail.about}
                </h3>
                <div className="prose prose-sm md:prose-base prose-slate max-w-none text-art-700 leading-relaxed whitespace-pre-line">
                    {data.description}
                </div>
                
                {data.tags && data.tags.length > 0 && (
                     <div className="mt-8 pt-6 border-t border-art-100 flex flex-wrap gap-2">
                        {data.tags.map(tag => (
                            <span key={tag} className="text-xs font-medium text-art-500 bg-art-50 px-3 py-1.5 rounded-full border border-art-100">
                                #{tag}
                            </span>
                        ))}
                     </div>
                )}
            </div>

            {/* AI Schedule Generator */}
            {!isPast && (
                <div className={`rounded-3xl border p-8 shadow-sm transition-all overflow-hidden relative ${theme.headerBg.replace('bg-', 'bg-').replace('50', '50/50')} border-art-100`}>
                    {/* Background decor */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-white to-transparent opacity-50 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-xl shadow-sm bg-white border border-art-100 text-art-900`}>
                                    <Icons.Calendar className={`h-6 w-6 ${theme.icon}`} />
                                </div>
                                <div>
                                    <h3 className="font-serif text-xl font-bold text-art-900">{t.detail.scheduleTitle}</h3>
                                    <p className="text-sm text-art-500 max-w-md leading-snug mt-1">
                                        {schedule ? t.detail.scheduleActive : t.detail.scheduleSub}
                                    </p>
                                </div>
                            </div>
                            {schedule && (
                                <button onClick={handleResetSchedule} className="p-2 text-art-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                    <Icons.Trash2 className="h-5 w-5" />
                                </button>
                            )}
                        </div>

                        {!schedule ? (
                            <button 
                                onClick={handleCreateSchedule}
                                disabled={loadingSchedule}
                                className={`w-full py-5 rounded-2xl border-2 border-dashed font-bold transition-all flex items-center justify-center gap-3 disabled:opacity-50 text-sm md:text-base border-art-300 bg-white text-art-600 hover:border-art-400 hover:bg-white/80`}
                            >
                                {loadingSchedule ? (
                                    <>
                                        <Icons.Loader2 className="h-5 w-5 animate-spin" />
                                        {t.detail.generating}
                                    </>
                                ) : (
                                    <>
                                        <Icons.Sparkles className="h-5 w-5" />
                                        {t.detail.createSchedule}
                                    </>
                                )}
                            </button>
                        ) : (
                            <div className="space-y-8 animate-fade-in">
                                {/* Progress Bar */}
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold text-art-500 uppercase tracking-wider">
                                        <span>{t.detail.progress}</span>
                                        <span>{progressPercent}%</span>
                                    </div>
                                    <div className="bg-white rounded-full h-3 w-full overflow-hidden border border-art-100">
                                        <div 
                                            className={`h-full transition-all duration-500 ease-out rounded-full ${progressPercent === 100 ? 'bg-green-500' : theme.progressColor}`}
                                            style={{ width: `${progressPercent}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="relative space-y-8">
                                    {/* Vertical Line */}
                                    <div className="absolute left-3.5 top-4 bottom-4 w-0.5 bg-art-200/50"></div>

                                    {schedule.map((step, stepIdx) => (
                                        <div key={stepIdx} className="relative pl-12">
                                            {/* Dot */}
                                            <div className={`absolute left-0 top-1.5 h-7 w-7 rounded-full border-4 border-white shadow-sm z-10 flex items-center justify-center text-[10px] font-bold ${
                                                completedTasks.size > 0 && step.tasks.every((_, tIdx) => completedTasks.has(`${stepIdx}-${tIdx}`))
                                                ? 'bg-green-500 text-white'
                                                : 'bg-art-100 text-art-500'
                                            }`}>
                                                {stepIdx + 1}
                                            </div>
                                            
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
                                                <h4 className="font-bold text-art-900 text-base">{step.phase}</h4>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-art-500 bg-white border border-art-200 px-2 py-0.5 rounded-md w-fit shadow-sm">
                                                    {step.timeframe}
                                                </span>
                                            </div>

                                            <div className="space-y-2">
                                                {step.tasks.map((task, taskIdx) => {
                                                    const isDone = completedTasks.has(`${stepIdx}-${taskIdx}`);
                                                    return (
                                                        <div 
                                                            key={taskIdx} 
                                                            onClick={() => toggleTask(stepIdx, taskIdx)}
                                                            className={`group flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer select-none ${
                                                                isDone 
                                                                ? 'bg-green-50/50 border-green-100' 
                                                                : 'bg-white border-art-100 hover:border-art-300 hover:shadow-sm'
                                                            }`}
                                                        >
                                                            <div className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center transition-all flex-shrink-0 ${
                                                                isDone 
                                                                ? 'bg-green-500 border-green-500 text-white' 
                                                                : 'border-art-300 bg-white text-transparent group-hover:border-art-400'
                                                            }`}>
                                                                <Icons.Check className="h-3.5 w-3.5" strokeWidth={3} />
                                                            </div>
                                                            <span className={`text-sm transition-all ${isDone ? 'text-art-400 line-through decoration-art-300' : 'text-art-700'}`}>
                                                                {task}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            {step.tips && (
                                                <div className="mt-3 flex gap-3 items-start text-xs text-art-500 bg-white/50 p-3 rounded-lg border border-art-100/50 italic">
                                                    <Icons.Sparkles className="h-4 w-4 text-accent-gold flex-shrink-0" />
                                                    <p>{step.tips}</p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>

        {/* RIGHT COLUMN: Sidebar (Key Facts) */}
        <div className="space-y-6">
            
            {/* Status Card (Deadline) */}
            <div className={`rounded-3xl p-6 border text-center ${isPast ? 'bg-red-50 border-red-100' : 'bg-white border-art-200 shadow-sm'}`}>
                 <p className="text-xs font-bold uppercase tracking-widest text-art-400 mb-1">{t.detail.deadline}</p>
                 <p className={`font-serif text-2xl font-bold ${isPast ? 'text-red-500 line-through decoration-2' : 'text-art-900'}`}>
                    {formattedDeadline}
                 </p>
                 {isPast && <p className="text-xs font-bold text-red-500 mt-2 uppercase bg-red-100 inline-block px-2 py-1 rounded">Abgelaufen</p>}
            </div>

            {/* Key Facts List */}
            <div className="rounded-3xl bg-white border border-art-200 shadow-sm p-6 space-y-6">
                <h3 className="font-bold text-art-900 flex items-center gap-2 border-b border-art-100 pb-4">
                    <Icons.LayoutGrid className="h-5 w-5 text-art-400" />
                    {t.detail.facts}
                </h3>

                <div className="space-y-5">
                    <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-full bg-art-50 flex items-center justify-center flex-shrink-0 text-art-500 border border-art-100">
                            <Icons.MapPin className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase text-art-400 tracking-wider mb-0.5">{t.detail.location}</p>
                            <p className="font-medium text-art-900 leading-tight">{data.location}</p>
                        </div>
                    </div>

                    {data.prizeMoney && (
                         <div className="flex items-start gap-4">
                            <div className={`h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 border ${theme.headerBg} ${theme.icon} border-art-100`}>
                                <Icons.Trophy className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase text-art-400 tracking-wider mb-0.5">{t.detail.prize}</p>
                                <p className={`font-bold leading-tight ${theme.accentText}`}>{data.prizeMoney}</p>
                            </div>
                        </div>
                    )}

                    {data.entryFee && (
                         <div className="flex items-start gap-4">
                            <div className="h-10 w-10 rounded-full bg-art-50 flex items-center justify-center flex-shrink-0 text-art-500 border border-art-100">
                                <Icons.ThumbsDown className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase text-art-400 tracking-wider mb-0.5">Gebühr</p>
                                <p className="font-medium text-art-900 leading-tight">{data.entryFee}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

             {/* AI Help Promo */}
             {!isPast && (
                <div className="rounded-3xl bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white text-center shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                    
                    <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-white/20">
                        <Icons.Sparkles className="h-6 w-6 text-white" />
                    </div>
                    <h4 className="font-bold text-lg mb-2">{t.detail.aiHelpTitle}</h4>
                    <p className="text-blue-100 text-sm mb-6 leading-relaxed opacity-90">{t.detail.aiHelpText}</p>
                    <button className="w-full bg-white text-blue-600 font-bold py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-sm text-sm">
                        {t.detail.aiHelpBtn}
                    </button>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default OpportunityDetail;