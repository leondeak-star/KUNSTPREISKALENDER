import { Opportunity, OpportunityType } from '../types';
import { MOCK_OPPORTUNITIES } from '../constants';

const STORAGE_KEY = 'kunstkalender_custom_opportunities';
const DELETED_KEY = 'kunstkalender_deleted_ids';

export const opportunityService = {
  getAll: (): Opportunity[] => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        let customOpps: Opportunity[] = [];
        if (saved) { customOpps = JSON.parse(saved); }
        const deleted = localStorage.getItem(DELETED_KEY);
        const deletedIds = new Set(deleted ? JSON.parse(deleted) : []);
        const activeMocks = MOCK_OPPORTUNITIES.filter(o => !deletedIds.has(o.id));
        return [...customOpps, ...activeMocks];
    } catch (e) { return MOCK_OPPORTUNITIES; }
  },
  add: (opp: Opportunity) => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const customOpps: Opportunity[] = saved ? JSON.parse(saved) : [];
        localStorage.setItem(STORAGE_KEY, JSON.stringify([opp, ...customOpps]));
    } catch (e) { alert("Fehler beim Speichern!"); }
  },
  delete: (id: string) => {
    const isMock = MOCK_OPPORTUNITIES.some(o => o.id === id);
    if (isMock) {
        const deleted = localStorage.getItem(DELETED_KEY);
        const deletedIds: string[] = deleted ? JSON.parse(deleted) : [];
        deletedIds.push(id);
        localStorage.setItem(DELETED_KEY, JSON.stringify(deletedIds));
    } else {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const customOpps: Opportunity[] = JSON.parse(saved);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(customOpps.filter(o => o.id !== id)));
        }
    }
  },
  createNewTemplate: (): Opportunity => ({
    id: `custom-${Date.now()}`,
    title: '', organizer: '', deadline: new Date().toISOString().split('T')[0],
    type: OpportunityType.COMPETITION,
    prizeMoney: '', location: '', description: '', tags: [], isPremium: true, url: ''
  }),
  generateConstantsFile: (): string => {
      return `import { Opportunity, OpportunityType } from './types';\nexport const MOCK_OPPORTUNITIES: Opportunity[] = ${JSON.stringify(opportunityService.getAll(), null, 2)};`;
  }
};