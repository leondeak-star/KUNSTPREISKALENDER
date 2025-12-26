export type Language = 'de' | 'en' | 'fr';

export enum OpportunityType {
  ART_PRIZE = 'Kunstpreise',
  COMPETITION = 'Wettbewerbe',
  SCHOLARSHIP = 'Stipendien',
  RESIDENCY = 'Residenzen',
  GRANT = 'Förderungen',
  EXHIBITION = 'Ausstellungen'
}

export interface Opportunity {
  id: string;
  title: string;
  organizer: string;
  deadline: string; // ISO Date string
  type: OpportunityType;
  prizeMoney?: string;
  entryFee?: string;
  location: string;
  description: string;
  tags: string[];
  isPremium: boolean;
  url?: string;
}

export interface UserSubscription {
  isActive: boolean;
  tier: 'free' | 'pro' | 'patron';
}

export interface FilterState {
  type: OpportunityType | 'Alle';
  search: string;
  location: string;
  region: 'all' | 'dach' | 'international';
  access: 'all' | 'free' | 'premium';
}

export interface ScheduleStep {
  phase: string;
  timeframe: string;
  tasks: string[];
  tips: string;
}