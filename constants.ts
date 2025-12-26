import { Opportunity, OpportunityType } from './types';

const addDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

export const MOCK_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'comp-sony', 
    title: 'Sony World Photography Awards',
    organizer: 'World Photography Organisation',
    type: OpportunityType.COMPETITION, 
    deadline: addDays(14),
    location: 'London, UK',
    prizeMoney: '$25.000',
    entryFee: 'ab $30', 
    description: 'Einer der führenden Fotowettbewerbe der Welt. Kategorien für Profis, Studenten und Jugend. Internationale Ausstellung im Somerset House.',
    tags: ['Fotografie', 'Global', 'Wettbewerb'],
    isPremium: false,
    url: 'https://www.worldphoto.org',
  },
  {
    id: 'prize-hopper',
    title: 'The Hopper Prize',
    organizer: 'The Hopper Prize',
    type: OpportunityType.ART_PRIZE,
    deadline: addDays(30),
    location: 'USA / Online',
    prizeMoney: '$3,500 (Grants)',
    entryFee: '$40',
    description: 'Direkte Künstlerförderung durch Grants. Offen für alle Medien. Internationale Jury aus Kuratoren renommierter Museen.',
    tags: ['USA', 'Grant', 'Online'],
    isPremium: true,
    url: 'https://hopperprize.org',
  },
  {
    id: 'res-villa',
    title: 'Villa Aurora Residenz',
    organizer: 'Villa Aurora & Thomas Mann House',
    type: OpportunityType.RESIDENCY,
    deadline: addDays(60),
    location: 'Los Angeles, USA',
    prizeMoney: '2.500 €/Monat',
    entryFee: 'Keine',
    description: 'Residenzprogramm für Schriftsteller, bildende Künstler und Komponisten. Inklusive Reise und Unterkunft in der historischen Villa.',
    tags: ['International', 'Residenz', 'Interdisziplinär'],
    isPremium: true,
    url: 'https://www.vatmh.org',
  },
  {
    id: 'stip-kunstfonds',
    title: 'Arbeitsstipendium Stiftung Kunstfonds',
    organizer: 'Stiftung Kunstfonds',
    type: OpportunityType.SCHOLARSHIP,
    deadline: addDays(10),
    location: 'Deutschland (Bundesweit)',
    prizeMoney: '22.000 €',
    entryFee: 'Keine',
    description: 'Das begehrteste Arbeitsstipendium für bildende Künstler in Deutschland. Ermöglicht ein Jahr freies künstlerisches Schaffen.',
    tags: ['High Profile', 'Bundesweit', 'Alle Medien'],
    isPremium: true,
    url: 'https://www.kunstfonds.de',
  }
];