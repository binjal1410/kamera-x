import React from 'react';
import { Sparkles, Award, Flame, Image, ChevronRight, Share2, Trash2, Calendar, Star, Info, CheckCircle2, Layers } from 'lucide-react';
import { UserProfile, CapturedWork } from '../types';

interface ProfileViewProps {
  profile: UserProfile;
  works: CapturedWork[];
  onSelectWork: (work: CapturedWork) => void;
  onDeleteWork: (workId: string) => void;
  onUpgradeClick: () => void;
}

export default function ProfileView({
  profile,
  works,
  onSelectWork,
  onDeleteWork,
  onUpgradeClick,
}: ProfileViewProps) {
  // Calendar days mock for streak
  const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const activeDays = [true, true, true, true, true, true, false]; // Last day is today/empty

  return (
    <div id="profile-container" className="space-y-6 animate-fade-in pb-16">
      {/* 1. Header Card - Elegant Dark Style */}
      <div
        id="profile-header-card"
        className="bg-surface-dark text-white p-5 rounded-[24px] border border-white/5 shadow-dark-glow relative overflow-hidden"
      >
        {/* Background ambient light */}
        <div className="absolute top-[-50px] right-[-50px] w-36 h-36 bg-accent-primary/20 rounded-circle blur-2xl pointer-events-none" />
        <div className="absolute bottom-[-30px] left-[-30px] w-28 h-28 bg-accent-warm/15 rounded-circle blur-xl pointer-events-none" />

        {/* Decorative Moon & Stars micro-details - Critic #5 */}
        <div className="absolute top-4 right-4 text-accent-warm/40 pointer-events-none select-none flex items-center gap-1">
          <svg className="w-5 h-5 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" fill="currentColor" opacity="0.4"/>
          </svg>
          <svg className="w-2.5 h-2.5 text-white/50 animate-bounce" style={{ animationDuration: '3s' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" fill="currentColor" />
          </svg>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120"
              alt="Avatar"
              className="w-16 h-16 rounded-circle border-2 border-accent-primary object-cover shadow-low"
              referrerPolicy="no-referrer"
            />
            {profile.isPremiumUser ? (
              <span className="absolute bottom-0 right-0 bg-accent-warm text-[#1B1B24] p-1 rounded-circle text-[9px] font-extrabold shadow-low flex items-center justify-center border border-surface-dark">
                <Star className="w-2.5 h-2.5 fill-current text-[#1B1B24]" />
              </span>
            ) : (
              <button
                onClick={onUpgradeClick}
                className="absolute -bottom-1.5 -right-1.5 bg-accent-primary hover:bg-accent-primary/90 text-[#1B1B24] px-2 py-0.5 rounded-pill text-[9px] font-black shadow-low border border-surface-dark cursor-pointer transition-colors"
              >
                FREE
              </button>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black font-sans text-white truncate tracking-tight">{profile.name}</h2>
              {profile.isPremiumUser && (
                <span className="text-[9px] font-black text-[#1B1B24] bg-accent-warm px-1.5 py-0.5 rounded-pill uppercase tracking-wider flex items-center gap-0.5 shrink-0">
                  <Star className="w-2 h-2 fill-current" /> Pro
                </span>
              )}
            </div>
            <p className="text-[11px] text-text-muted font-medium truncate">ID: kax_38927 | Member since July</p>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="text-[10px] bg-white/10 px-2.5 py-0.5 rounded-pill text-accent-primary border border-white/5 font-mono font-medium">
                Fav: {profile.favoriteFilter}
              </span>
            </div>
          </div>
        </div>

        {/* Premium CTA banner if free */}
        {!profile.isPremiumUser && (
          <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs relative z-10">
            <span className="text-text-muted text-[11px] flex items-center gap-1 font-medium">
              <Info className="w-3.5 h-3.5 text-accent-primary" />
              Akses Basquiat & Cubisme Pro!
            </span>
            <button
              onClick={onUpgradeClick}
              className="px-3.5 py-1 bg-accent-warm hover:bg-accent-warm/95 text-[#1B1B24] font-black rounded-pill text-[10px] uppercase tracking-wide transition-all cursor-pointer hover:scale-105"
            >
              Coba Pro
            </button>
          </div>
        )}
      </div>

      {/* 2. Streak / Calendar Row (Karina Bondarenko Dribbble aesthetic) */}
      <div
        id="streak-card"
        className="p-5 bg-gradient-to-br from-accent-warm to-[#F7C078] text-[#1B1B24] rounded-[24px] shadow-warm-glow flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 relative overflow-hidden"
      >
        {/* Sunburst radial micro-decorative accent - Critic #5 */}
        <div className="absolute right-[-24px] top-[-24px] w-48 h-48 pointer-events-none select-none opacity-20 z-0">
          <svg className="w-full h-full text-[#1B1B24]/40 animate-spin" style={{ animationDuration: '40s' }} viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="12" fill="none" stroke="currentColor" strokeWidth="1" />
            <circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" />
            <circle cx="50" cy="50" r="32" fill="none" stroke="currentColor" strokeWidth="0.6" />
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x2 = 50 + Math.cos(angle) * 45;
              const y2 = 50 + Math.sin(angle) * 45;
              return <line key={i} x1="50" y1="50" x2={x2} y2={y2} stroke="currentColor" strokeWidth="0.6" />;
            })}
          </svg>
        </div>

        <div className="flex items-center gap-3.5 relative z-10">
          <div className="relative">
            {/* White soft glow ring */}
            <div className="absolute inset-0 bg-white/40 rounded-circle blur-sm scale-110 pointer-events-none" />
            <div className="w-12 h-12 bg-white text-[#F5A947] rounded-circle flex items-center justify-center shadow-md relative z-10">
              <Flame className="w-6 h-6 fill-current animate-pulse" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black font-sans tracking-tight flex items-baseline gap-1 text-[#1B1B24]">
              {profile.streak}{' '}
              <span className="text-xs font-bold uppercase tracking-wide opacity-80">Hari Streak</span>
            </div>
            <p className="text-[11px] font-medium opacity-90 leading-normal">Kreativitasmu membara! Jepret 1 foto lagi hari ini.</p>
          </div>
        </div>

        {/* Miniature Calendar Ticks */}
        <div className="flex items-center justify-between gap-2.5 bg-white/20 p-2.5 rounded-xl border border-white/10 self-center relative z-10">
          {daysOfWeek.map((day, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1">
              <span className="text-[9px] font-black opacity-75">{day}</span>
              <div
                className={`w-6 h-6 rounded-circle flex items-center justify-center text-[10px] font-black shadow-sm transition-all ${
                  activeDays[idx]
                    ? 'bg-white text-accent-warm scale-105'
                    : 'bg-[#1B1B24]/10 text-[#1B1B24]/40'
                }`}
              >
                {activeDays[idx] ? <CheckCircle2 className="w-4 h-4 text-accent-warm fill-white" /> : day}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Achievements & Badges Panel */}
      <div className="bg-surface-card border border-border-subtle p-5 rounded-[24px] shadow-subtle-card">
        <h3 className="text-xs font-black uppercase tracking-wider text-text-muted mb-4.5 flex items-center gap-1.5">
          <Award className="w-4 h-4 text-accent-primary" />
          <span>Prestasi & Badge Kreatif</span>
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {profile.achievements.map((ach) => (
            <div
              key={ach.id}
              className={`p-3 rounded-[16px] border flex items-start gap-2.5 transition-all ${
                ach.isUnlocked
                  ? 'bg-bg-primary/30 border-accent-primary/20'
                  : 'bg-surface-card border-border-subtle/40 opacity-60'
              }`}
            >
              <div
                className={`p-2 rounded-[12px] flex items-center justify-center shrink-0 ${
                  ach.isUnlocked ? 'bg-accent-primary/25 text-accent-primary' : 'bg-border-subtle/50 text-text-muted'
                }`}
              >
                {ach.iconName === 'Flame' ? (
                  <Flame className="w-4.5 h-4.5 fill-current" />
                ) : ach.iconName === 'Grid' ? (
                  <Layers className="w-4.5 h-4.5" />
                ) : ach.iconName === 'Sparkles' ? (
                  <Sparkles className="w-4.5 h-4.5" />
                ) : (
                  <Award className="w-4.5 h-4.5" />
                )}
              </div>
              <div className="text-left min-w-0">
                <h4 className="text-xs font-extrabold text-text-primary truncate">{ach.title}</h4>
                <p className="text-[10px] text-text-muted leading-tight mt-1">{ach.description}</p>
                {ach.isUnlocked && (
                  <span className="text-[9px] text-status-success font-bold flex items-center gap-0.5 mt-1.5">
                    <CheckCircle2 className="w-3 h-3" /> Unlocked
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. My Works Polaroid Gallery Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
            <Image className="w-4 h-4 text-accent-primary" />
            <span>Karya Saya ({works.length})</span>
          </h3>
          <span className="text-[10px] text-text-muted">Klik untuk melihat detail / mengedit ulang</span>
        </div>

        {works.length === 0 ? (
          <div className="text-center py-10 bg-white border-2 border-dashed border-border-subtle rounded-lg">
            <p className="text-sm text-text-muted">Belum ada karya tersimpan.</p>
            <p className="text-xs text-text-muted mt-1">Kembali ke kamera untuk mulai menjepret!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5">
            {works.map((work) => (
              <div
                key={work.id}
                onClick={() => onSelectWork(work)}
                className="group bg-white p-3 rounded-[16px] border border-border-subtle shadow-subtle-card hover:shadow-lavender-glow cursor-pointer transition-all duration-300 hover:scale-[1.03] flex flex-col justify-between"
              >
                {/* Polaroid Frame Container */}
                <div className="aspect-square bg-surface-dark rounded-[12px] overflow-hidden relative border border-border-subtle/40">
                  <img
                    src={work.imageUrl}
                    alt={work.filterName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  {/* Floating badge for filter */}
                  <span className="absolute bottom-1.5 left-1.5 bg-surface-dark/85 text-white backdrop-blur-xs text-[8px] font-mono font-bold px-2 py-0.5 rounded-md uppercase border border-white/10 tracking-wider">
                    {work.filterName}
                  </span>
                </div>
                {/* Polaroid bottom caption */}
                <div className="pt-2.5 text-left">
                  <p className="text-[11px] font-extrabold text-text-primary truncate">Artpiece #{work.id.split('_')[1] || '1'}</p>
                  <p className="text-[9px] text-text-muted font-mono tracking-tight mt-0.5">{work.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
