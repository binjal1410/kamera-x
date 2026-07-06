import React from 'react';
import {
  Sparkles,
  Search,
  Check,
  Lock,
  Star,
  ChevronRight,
  Award,
  Camera,
  Globe,
  Palette,
  Layers,
  Film,
  Sliders,
  X
} from 'lucide-react';
import { CameraFilter, FilterCategory } from '../types';

interface FilterLabProps {
  filters: CameraFilter[];
  selectedFilterId: string;
  isPremiumUser: boolean;
  onSelectFilter: (filterId: string) => void;
  onUpgradeClick: () => void;
}

export default function FilterLab({
  filters,
  selectedFilterId,
  isPremiumUser,
  onSelectFilter,
  onUpgradeClick,
}: FilterLabProps) {
  const [activeCategory, setActiveCategory] = React.useState<FilterCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = React.useState('');

  const categories: (FilterCategory | 'All')[] = ['All', 'Fine Art', 'Materials', 'Cinematic'];

  const filteredFilters = filters.filter((f) => {
    const matchesCategory = activeCategory === 'All' || f.category === activeCategory;
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          f.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div id="filter-lab-container" className="space-y-4 animate-fade-in pb-16">
      {/* Search Input Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          id="search-filters"
          type="text"
          placeholder="Cari gaya seni, krayon, kolase, film..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-10 py-2.5 bg-surface-card border border-border-subtle hover:border-accent-primary focus:border-accent-primary rounded-pill text-xs text-text-primary focus:outline-none shadow-none transition-colors font-medium placeholder-text-muted/65"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1 rounded-full hover:bg-bg-primary transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Categories Horizontal Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-pill text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeCategory === cat
                ? 'bg-accent-primary text-text-primary shadow-low scale-[1.02]'
                : 'bg-surface-card border border-border-subtle text-text-muted hover:border-accent-primary/60 hover:text-text-primary'
            }`}
          >
            {cat === 'All' && <Globe className="w-3.5 h-3.5" />}
            {cat === 'Fine Art' && <Palette className="w-3.5 h-3.5" />}
            {cat === 'Materials' && <Layers className="w-3.5 h-3.5" />}
            {cat === 'Cinematic' && <Film className="w-3.5 h-3.5" />}
            <span>{cat === 'All' ? 'Semua Kategori' : cat}</span>
          </button>
        ))}
      </div>

      {/* Filter list container */}
      <div className="space-y-4">
        {filteredFilters.length === 0 ? (
          <div className="text-center py-10 bg-white border border-border-subtle rounded-[24px]">
            <p className="text-sm text-text-muted">Tidak menemukan filter untuk "{searchQuery}"</p>
            <button
              onClick={() => { setActiveCategory('All'); setSearchQuery(''); }}
              className="mt-3 text-xs text-accent-primary font-bold underline cursor-pointer"
            >
              Reset filter & pencarian
            </button>
          </div>
        ) : (
          filteredFilters.map((filter) => {
            const isSelected = selectedFilterId === filter.id;
            const isLocked = filter.isPremium && !isPremiumUser;

            // Ambient glows matching the filter color category if selected or hovered
            const borderStyle = isSelected
              ? 'border-accent-primary shadow-lavender-glow'
              : 'border-border-subtle hover:border-accent-primary/50 hover:shadow-subtle-card';

            return (
              <div
                key={filter.id}
                className={`bg-surface-card border rounded-[24px] p-5 text-left transition-all duration-300 relative overflow-hidden ${borderStyle}`}
              >
                {/* Visual indicator is represented cleanly by a custom background element or icon boxes, NO LEFT BORDER STRIP */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[9px] uppercase font-mono font-black tracking-wider px-2 py-0.5 bg-bg-primary text-accent-primary/95 rounded-md">
                        {filter.category}
                      </span>
                      {filter.isPremium && (
                        <span className="text-[9px] uppercase font-black text-[#1B1B24] bg-accent-warm px-2 py-0.5 rounded-pill flex items-center gap-0.5 shadow-sm">
                          <Star className="w-2.5 h-2.5 fill-current text-[#1B1B24]" /> Premium
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-black text-text-primary font-sans flex items-center gap-1.5 pt-1">
                      {filter.name}
                      {isSelected && (
                        <span className="w-2 h-2 rounded-circle bg-status-success animate-pulse inline-block" />
                      )}
                    </h4>
                    <p className="text-xs text-text-muted leading-relaxed pt-1">
                      {filter.description}
                    </p>
                  </div>

                  {/* Clean Vector Thumbnail representing the category, NO EMOJIS */}
                  <div
                    className="w-12 h-12 rounded-[16px] shrink-0 border border-border-subtle flex items-center justify-center text-white shadow-md relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${filter.sampleImage}, ${filter.sampleImage}bb)`,
                    }}
                  >
                    {/* Concentric micro orbits behind icon */}
                    <div className="absolute inset-0 bg-white/10 rounded-full scale-110 pointer-events-none border border-white/5" />
                    {filter.category === 'Fine Art' ? (
                      <Palette className="w-5 h-5 text-white drop-shadow-sm" />
                    ) : filter.category === 'Materials' ? (
                      <Layers className="w-5 h-5 text-white drop-shadow-sm" />
                    ) : (
                      <Film className="w-5 h-5 text-white drop-shadow-sm" />
                    )}
                  </div>
                </div>

                {/* Sub-Parameters micro layout, NO EMOJIS */}
                <div className="mt-3.5 pt-3.5 border-t border-border-subtle/50 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="text-[9px] text-text-muted font-black uppercase tracking-wider">Params:</span>
                  {filter.parameters.map((p) => (
                    <span key={p.name} className="inline-flex items-center gap-1 text-[10px] text-text-primary/90 font-mono bg-bg-primary/55 px-2 py-0.5 rounded-md border border-border-subtle/30">
                      <Sliders className="w-2.5 h-2.5 text-accent-primary" />
                      <span>{p.name} ({p.defaultValue}%)</span>
                    </span>
                  ))}
                </div>

                {/* Apply CTA Button Area */}
                <div className="mt-4 pt-2.5 border-t border-border-subtle/30 flex items-center justify-between gap-3">
                  <span className="text-[10px] text-text-muted flex items-center gap-1 font-bold">
                    {isLocked ? (
                      <>
                        <Lock className="w-3 h-3 text-accent-warm" />
                        <span>Premium Only</span>
                      </>
                    ) : isSelected ? (
                      <>
                        <Check className="w-3 h-3 text-status-success" />
                        <span>Aktif di Kamera</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3 text-accent-primary" />
                        <span>Siap Digunakan</span>
                      </>
                    )}
                  </span>

                  {isLocked ? (
                    <button
                      onClick={onUpgradeClick}
                      className="px-3.5 py-1.5 bg-[#1B1B24] hover:bg-black text-white font-black text-xs rounded-pill flex items-center gap-1 shadow-low cursor-pointer transition-all hover:scale-105 active:scale-95"
                    >
                      <Lock className="w-3 h-3 text-accent-warm" />
                      <span>Unlock Filter</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onSelectFilter(filter.id)}
                      className={`px-3.5 py-1.5 font-black text-xs rounded-pill flex items-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-status-success/15 text-status-success border border-status-success/35'
                          : 'bg-accent-primary hover:bg-accent-primary/90 text-text-primary shadow-low hover:scale-105 active:scale-95'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Aktif</span>
                        </>
                      ) : (
                        <>
                          <Camera className="w-3.5 h-3.5" />
                          <span>Gunakan</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
