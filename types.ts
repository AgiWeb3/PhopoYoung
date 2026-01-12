
export type Gender = 'male' | 'female' | 'other';

export type ThemeId = 
  | 'origin' // Renamed/New default
  | 'minimalist' 
  | 'cartoon' 
  | 'handdrawn' 
  | 'flat' 
  | 'vintage' 
  | 'cyberpunk' 
  | 'nature' 
  | 'royal' 
  | 'blueprint';

export interface FamilyMember {
  id: string;
  name: string;
  gender: Gender;
  birthDate?: string;
  deathDate?: string; // Kept for logic, but might be hidden in UI
  photo?: string;
  bio?: string; // Now acts as "Backstory"
  traits?: string[]; // New: Personality tags (e.g., "Night Owl", "Introvert")
  status?: 'unlocked' | 'shrouded'; // New: Gamification status
  parentId1?: string; 
  parentId2?: string; 
  spouseId?: string;
}

export interface TimeCapsuleItem {
  id: string;
  url: string;
  caption: string;
  date: string;
  taggedMemberIds: string[]; // Who is in this memory?
  aiStory?: string; // The AI generated narrative
  isAnalyzing?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  provider: 'local' | 'google' | 'github';
}

export interface AppState {
  members: FamilyMember[];
  user: User | null;
  meId?: string;
}
