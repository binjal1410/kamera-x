export interface FilterParameter {
  name: string;
  min: number;
  max: number;
  defaultValue: number;
  currentValue: number;
}

export type FilterCategory = 'Fine Art' | 'Materials' | 'Cinematic';

export interface CameraFilter {
  id: string;
  name: string;
  category: FilterCategory;
  description: string;
  isPremium: boolean;
  sampleImage: string; // Background color or sample representation
  parameters: FilterParameter[];
  visualEffectClass: string; // CSS style or custom visual filter simulation
}

export interface CapturedWork {
  id: string;
  filterId: string;
  filterName: string;
  timestamp: string;
  imageUrl: string; // Data URL or mock image reference
  intensity: number;
  parameters: { name: string; value: number }[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  isUnlocked: boolean;
  iconName: string; // Lucide icon identifier
}

export interface UserProfile {
  name: string;
  streak: number;
  totalWorks: number;
  favoriteFilter: string;
  isPremiumUser: boolean;
  achievements: Achievement[];
}

export type AppTab = 'camera' | 'lab' | 'profile';
