import { CameraFilter, UserProfile, Achievement } from './types';

export interface MockScene {
  id: string;
  name: string;
  url: string;
  author: string;
}

export const MOCK_SCENES: MockScene[] = [
  {
    id: 'scene_portrait',
    name: 'Studio Portrait',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600',
    author: 'Christopher Campbell'
  },
  {
    id: 'scene_street',
    name: 'Street Graffiti',
    url: 'https://images.unsplash.com/photo-1514924013411-cbf25faa35bb?auto=format&fit=crop&q=80&w=600',
    author: 'Lerone Pieters'
  },
  {
    id: 'scene_cafe',
    name: 'Cozy Coffee Shop',
    url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=600',
    author: 'Nathan Dumlao'
  },
  {
    id: 'scene_architecture',
    name: 'Minimalist Geometry',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600',
    author: 'R-Architecture'
  }
];

export const INITIAL_FILTERS: CameraFilter[] = [
  {
    id: 'filter_basquiat',
    name: 'Basquiat Art',
    category: 'Fine Art',
    description: 'Raw, energetic sketches, high-contrast color strokes, and text overlays inspired by neo-expressionist street paintings.',
    isPremium: true,
    sampleImage: '#E5484D', // Reddish accent
    visualEffectClass: 'filter-basquiat',
    parameters: [
      { name: 'Scribble Density', min: 0, max: 100, defaultValue: 70, currentValue: 70 },
      { name: 'Color Contrast', min: 0, max: 100, defaultValue: 85, currentValue: 85 },
      { name: 'Graffiti Overlay', min: 0, max: 100, defaultValue: 50, currentValue: 50 }
    ]
  },
  {
    id: 'filter_cubism',
    name: 'Cubisme Grid',
    category: 'Fine Art',
    description: 'Deconstructs the camera view into faceted geometric planes, rendering multiple facets from distinct perspectives.',
    isPremium: true,
    sampleImage: '#F5A947', // Warm Orange accent
    visualEffectClass: 'filter-cubism',
    parameters: [
      { name: 'Grid Facets', min: 4, max: 24, defaultValue: 12, currentValue: 12 },
      { name: 'Edge Distortion', min: 0, max: 100, defaultValue: 60, currentValue: 60 },
      { name: 'Abstract Depth', min: 10, max: 100, defaultValue: 45, currentValue: 45 }
    ]
  },
  {
    id: 'filter_expressionism',
    name: 'Expressionist',
    category: 'Fine Art',
    description: 'Dynamic painterly brushstrokes responding to speed, expressing intense subjective emotions through high chroma colors.',
    isPremium: false,
    sampleImage: '#B4B6F0', // Lavender accent
    visualEffectClass: 'filter-expressionism',
    parameters: [
      { name: 'Brush Stroke Size', min: 5, max: 50, defaultValue: 25, currentValue: 25 },
      { name: 'Color Vibrancy', min: 0, max: 100, defaultValue: 80, currentValue: 80 },
      { name: 'Paint Thickness', min: 0, max: 100, defaultValue: 40, currentValue: 40 }
    ]
  },
  {
    id: 'filter_book_mosaic',
    name: 'Book Mosaic',
    category: 'Materials',
    description: 'Maps pixel brightness ranges in real-time to generate a collage made of hundreds of cute micro book covers.',
    isPremium: true,
    sampleImage: '#1B1B24', // Contrast Dark
    visualEffectClass: 'filter-mosaic',
    parameters: [
      { name: 'Tile Resolution', min: 10, max: 50, defaultValue: 32, currentValue: 32 },
      { name: 'Brightness Mapping', min: 0, max: 100, defaultValue: 65, currentValue: 65 },
      { name: 'Cover Variety', min: 1, max: 5, defaultValue: 3, currentValue: 3 }
    ]
  },
  {
    id: 'filter_collage',
    name: 'Magazine Collage',
    category: 'Materials',
    description: 'Creates retro newspaper/magazine cutting effects with ransom note letter overlays and half-tone printing grain.',
    isPremium: false,
    sampleImage: '#8A8AA3', // Muted
    visualEffectClass: 'filter-collage',
    parameters: [
      { name: 'Paper Tear', min: 0, max: 100, defaultValue: 50, currentValue: 50 },
      { name: 'Ransom Letters', min: 0, max: 100, defaultValue: 75, currentValue: 75 },
      { name: 'Halftone Dot Size', min: 2, max: 16, defaultValue: 6, currentValue: 6 }
    ]
  },
  {
    id: 'filter_retro_film',
    name: 'Retro 35mm',
    category: 'Cinematic',
    description: 'Classic silver halide film emulsion replication featuring warm organic color leaks, dust particles, and beautiful chromatic noise.',
    isPremium: false,
    sampleImage: '#F7C078', // Warm light orange
    visualEffectClass: 'filter-retro',
    parameters: [
      { name: 'Film Grain', min: 0, max: 100, defaultValue: 55, currentValue: 55 },
      { name: 'Warm Light Leak', min: 0, max: 100, defaultValue: 40, currentValue: 40 },
      { name: 'Dust & Scratches', min: 0, max: 100, defaultValue: 20, currentValue: 20 }
    ]
  }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach_basquiat',
    title: 'Basquiat Explorer',
    description: 'Take 5 pictures using Basquiat Mode filter',
    isUnlocked: true,
    iconName: 'Sparkles'
  },
  {
    id: 'ach_cubisme',
    title: 'Kubisme Master',
    description: 'Experiment with Grid Facets above 20',
    isUnlocked: true,
    iconName: 'Grid'
  },
  {
    id: 'ach_streak_3',
    title: 'On Fire',
    description: 'Use Kamera X for 3 consecutive days',
    isUnlocked: true,
    iconName: 'Flame'
  },
  {
    id: 'ach_all_categories',
    title: 'Polymath Creator',
    description: 'Unlock and save a photo from all 3 filter categories',
    isUnlocked: false,
    iconName: 'Award'
  }
];

export const INITIAL_PROFILE: UserProfile = {
  name: 'Karina B.',
  streak: 12,
  totalWorks: 47,
  favoriteFilter: 'Basquiat Art',
  isPremiumUser: false, // Starts as free user so they can trigger and see the Paywall flow!
  achievements: INITIAL_ACHIEVEMENTS
};
