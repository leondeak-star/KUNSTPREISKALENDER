import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Icons } from './components/Icons';
import OpportunityCard from './components/OpportunityCard';
import OpportunityDetail from './components/OpportunityDetail';
import AIConsultant from './components/AIConsultant';
import CookieBanner from './components/CookieBanner';
import { opportunityService } from './services/opportunityService'; 
import { OpportunityType, FilterState, Opportunity } from './types';
import { useLanguage } from './contexts/LanguageContext';

function App() {
  const { t, language, setLanguage } = useLanguage();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [currentView, setCurrentView] = useState('home');
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [allOpportunities, setAllOpportunities] = useState<Opportunity[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    type: 'Alle' as any, search: '', location: '', region: 'all', access: 'all'
  });

  useEffect(() => { setAllOpportunities(opportunityService.getAll()); }, []);
  useEffect(() => { if(localStorage.getItem('kunstkalender_is_subscribed') === 'true') setIsSubscribed(true); }, []);

  const handleNavigate = (view: string, id?: string) => {
      setCurrentView(view);
      if (id) setSelectedOpportunityId(id);
      window.scrollTo(0, 0);
  };
  
  const today = new Date();
  today.setHours(0,0,0,0);
  const sorted = [...allOpportunities].sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  const future = sorted.filter(opp => new Date(opp.deadline) >= today);
  const past = sorted.filter(opp => new Date(opp.deadline) < today).sort((a, b) => new Date(b.deadline).getTime() - new Date(a.deadline).getTime()); 
  const listToFilter = currentView === 'archive' ? past : future;

  const filteredList = listToFilter.filter(opp => {
    const matchesType = filters.type === 'Alle' || opp.type === filters.type;
    const matchesSearch = opp.title.toLowerCase().includes(filters.search.toLowerCase()) || opp.tags.some(t => t.toLowerCase().includes(filters.search.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const selectedOpportunity = allOpportunities.find(o => o.id === selectedOpportunityId);
  const handleSubscribe = () => { setIsSubscribed(true); setShowPaywall(false); localStorage.setItem('kunstkalender_is_subscribed', 'true'); };

  return (
    <div className="min-h-screen font-sans text-art-900 bg-[#f9fafb]">
       {/* Header */}
       <header className="sticky top-0 z-50 border-b border-white/40 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          <button onClick={() => handleNavigate('home')} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-art-900 text-white shadow-lg"><span className="font-serif text-xl font-bold">K</span></div>
            <span className="font-serif text-xl font-bold tracking-tight text-art-900">Kunstpreiskalender<span className="text-accent-gold">.de</span></span>
          </button>
          <div className="flex items-center gap-4">
             <button onClick={() => setShowLangMenu(!showLangMenu)} className="font-bold text-sm uppercase">{language}</button>
             {showLangMenu && <div className="absolute top-16 right-20 bg-white p-2 shadow-xl border rounded-lg flex flex-col">{['de','en','fr'].map(l => <button key={l} onClick={() => {setLanguage(l as any); setShowLangMenu(false)}} className="p-2 hover:bg-gray-100 uppercase">{l}</button>)}</div>}
             {!isSubscribed && <button onClick={handleSubscribe} className="rounded-full bg-art-900 px-6 py-2.5 text-sm font-medium text-white shadow-lg hover:bg-art-800">Pro werden</button>}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">
        {currentView === 'detail' && selectedOpportunity ? (
             <OpportunityDetail data={selectedOpportunity} onBack={() => handleNavigate('home')} isLocked={!isSubscribed && selectedOpportunity.isPremium} onSubscribe={handleSubscribe} />
        ) : (
            <>
                {currentView === 'home' && !isSubscribed && (
                    <div className="mb-24 text-center">
                        <span className="inline-block py-1 px-3 rounded-full bg-accent-gold/10 text-accent-gold text-xs font-bold uppercase tracking-widest mb-6 border border-accent-gold/20">{t.hero.badge}</span>
                        <h1 className="font-serif text-4xl font-bold leading-tight md:text-6xl text-art-900 mb-6 tracking-tight max-w-5xl mx-auto">{t.hero.title_start} <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-gold to-yellow-600">{t.hero.title_highlight}</span> {t.hero.title_end}</h1>
                    </div>
                )}
                {isSubscribed && <div className="mb-12"><AIConsultant /></div>}
                
                {/* Filter Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-4 mb-8">
                     <button onClick={() => setFilters(p => ({...p, type: 'Alle'}))} className={`px-4 py-2 rounded-xl text-sm font-bold ${filters.type === 'Alle' ? 'bg-art-900 text-white' : 'bg-white border'}`}>Alle</button>
                     {Object.values(OpportunityType).map(t => (
                         <button key={t} onClick={() => setFilters(p => ({...p, type: t}))} className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap ${filters.type === t ? 'bg-art-900 text-white' : 'bg-white border'}`}>{t}</button>
                     ))}
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredList.map((opp) => (
                        <div key={opp.id} onClick={() => handleNavigate('detail', opp.id)}><OpportunityCard data={opp} locked={!isSubscribed && opp.isPremium} onSubscribe={handleSubscribe}/></div>
                    ))}
                </div>
            </>
        )}
      </main>
      <CookieBanner />
    </div>
  );
}

export default App;