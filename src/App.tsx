import React from 'react';
import {
  Camera,
  Compass,
  User,
  Sparkles,
  Lock,
  X,
  Check,
  AlertCircle,
  HelpCircle,
  Smartphone,
  Flame,
  Award,
  Crown,
  Heart,
  Star,
  Layers,
  Aperture
} from 'lucide-react';

import { AppTab, CameraFilter, CapturedWork, UserProfile } from './types';
import { INITIAL_FILTERS, INITIAL_PROFILE, MOCK_SCENES } from './data';

// Capacitor App Plugin
import { App as CapApp } from '@capacitor/app';

// Component imports
import DemoPanel from './components/DemoPanel';
import PaywallSheet from './components/PaywallSheet';
import CameraView from './components/CameraView';
import FilterLab from './components/FilterLab';
import ProfileView from './components/ProfileView';
import WorkDetailModal from './components/WorkDetailModal';

export default function App() {
  // 1. Core States
  const [activeTab, setActiveTab] = React.useState<AppTab>('camera');
  const [hasPermission, setHasPermission] = React.useState(true);
  const [isPremium, setIsPremium] = React.useState(false);
  const [isOnline, setIsOnline] = React.useState(true);
  const [simulatedError, setSimulatedError] = React.useState(false);

  const [filters, setFilters] = React.useState<CameraFilter[]>(INITIAL_FILTERS);
  const [selectedFilterId, setSelectedFilterId] = React.useState<string>('filter_basquiat');

  // Pre-load some initial captured works for immediate visual gratification
  const [works, setWorks] = React.useState<CapturedWork[]>([
    {
      id: 'work_982301',
      filterId: 'filter_basquiat',
      filterName: 'Basquiat Art',
      timestamp: '11:42 - Yesterday',
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600',
      intensity: 70,
      parameters: [
        { name: 'Scribble Density', value: 70 },
        { name: 'Color Contrast', value: 85 },
        { name: 'Graffiti Overlay', value: 50 }
      ]
    },
    {
      id: 'work_492102',
      filterId: 'filter_retro_film',
      filterName: 'Retro 35mm',
      timestamp: '16:05 - 2 days ago',
      imageUrl: 'https://images.unsplash.com/photo-1514924013411-cbf25faa35bb?auto=format&fit=crop&q=80&w=600',
      intensity: 55,
      parameters: [
        { name: 'Film Grain', value: 55 },
        { name: 'Warm Light Leak', value: 40 },
        { name: 'Dust & Scratches', value: 20 }
      ]
    }
  ]);

  const [profile, setProfile] = React.useState<UserProfile>(INITIAL_PROFILE);
  const [activeWorkDetail, setActiveWorkDetail] = React.useState<CapturedWork | null>(null);
  const [paywallOpen, setPaywallOpen] = React.useState(false);

  // Handle Android physical back button event via Capacitor App plugin
  React.useEffect(() => {
    let handler: Promise<{ remove: () => Promise<void> }> | null = null;
    try {
      handler = CapApp.addListener('backButton', () => {
        if (paywallOpen) {
          setPaywallOpen(false);
        } else if (activeWorkDetail) {
          setActiveWorkDetail(null);
        } else {
          // If no sheets/modals are open, exit/minimize the application
          CapApp.minimizeApp().catch(e => {
            console.warn("Could not minimize application:", e);
          });
        }
      });
    } catch (e) {
      console.warn("CapApp backButton listener is only supported on mobile Android/iOS:", e);
    }

    return () => {
      if (handler) {
        handler.then(h => h.remove()).catch(e => {
          console.warn("Failed to remove backButton listener:", e);
        });
      }
    };
  }, [paywallOpen, activeWorkDetail]);

  // Quick settings states (shared down to viewfinder)
  const [aspectRatio, setAspectRatio] = React.useState<'1:1' | '4:3' | '16:9'>('4:3');
  const [showGrid, setShowGrid] = React.useState(false);
  const [flashOn, setFlashOn] = React.useState(false);

  // Success Toast banners
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  // Find active filter object
  const activeFilter = filters.find(f => f.id === selectedFilterId) || filters[0];

  // Helper trigger for premium actions
  const triggerPaywall = () => {
    setPaywallOpen(true);
  };

  const handleSelectFilter = (filterId: string) => {
    const f = filters.find(x => x.id === filterId);
    if (!f) return;

    if (f.isPremium && !isPremium) {
      triggerPaywall();
      return;
    }

    setSelectedFilterId(filterId);
    // Auto switch to camera view if chosen from filter lab catalog
    if (activeTab !== 'camera') {
      setActiveTab('camera');
      showToast(`Filter "${f.name}" berhasil diaktifkan!`);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleSubscribeSuccess = () => {
    setIsPremium(true);
    setProfile(prev => ({
      ...prev,
      isPremiumUser: true
    }));
    setPaywallOpen(false);
    showToast("Selamat! Kamera X Premium Aktif. Nikmati akses tanpa batas.");
  };

  const handlePhotoCaptured = (newWork: CapturedWork) => {
    setWorks(prev => [newWork, ...prev]);
    // Increment total works count in profile
    setProfile(prev => ({
      ...prev,
      totalWorks: prev.totalWorks + 1,
      // Randomly unlock achievement for gamification if user takes several photos
      achievements: prev.achievements.map(ach => {
        if (ach.id === 'ach_all_categories' && prev.totalWorks >= 2) {
          return { ...ach, isUnlocked: true };
        }
        return ach;
      })
    }));

    showToast("Karya seni berhasil tersimpan ke Album!");
  };

  const handleDeleteWork = (workId: string) => {
    setWorks(prev => prev.filter(w => w.id !== workId));
    setProfile(prev => ({
      ...prev,
      totalWorks: Math.max(0, prev.totalWorks - 1)
    }));
    showToast("Karya seni dihapus dari album lokal.");
  };

  const resetAppToDefaults = () => {
    setWorks([
      {
        id: 'work_982301',
        filterId: 'filter_basquiat',
        filterName: 'Basquiat Art',
        timestamp: '11:42 - Yesterday',
        imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600',
        intensity: 70,
        parameters: [
          { name: 'Scribble Density', value: 70 },
          { name: 'Color Contrast', value: 85 },
          { name: 'Graffiti Overlay', value: 50 }
        ]
      }
    ]);
    setProfile({
      ...INITIAL_PROFILE,
      isPremiumUser: false
    });
    setIsPremium(false);
    setHasPermission(true);
    setIsOnline(true);
    setSimulatedError(false);
    setSelectedFilterId('filter_basquiat');
    showToast("Data dan pengaturan disimulasikan ulang.");
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col items-center justify-start p-4 relative font-sans overflow-x-hidden antialiased select-none">
      
      {/* 1. Simulator HUD panel */}
      <DemoPanel
        hasPermission={hasPermission}
        setHasPermission={setHasPermission}
        isPremium={isPremium}
        setIsPremium={(val) => {
          setIsPremium(val);
          setProfile(prev => ({ ...prev, isPremiumUser: val }));
        }}
        isOnline={isOnline}
        setIsOnline={setIsOnline}
        triggerError={() => {
          setSimulatedError(true);
          showToast("Simulated API Error triggered!");
        }}
        resetApp={resetAppToDefaults}
      />

      {/* 2. Custom Top Notification Toast Banner */}
      {toastMessage && (
        <div id="toast-banner" className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-surface-dark text-white text-xs font-bold px-4 py-2.5 rounded-pill shadow-high animate-fade-in flex items-center gap-2 border border-white/10">
          <Check className="w-4 h-4 text-accent-warm" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 3. Global Network Connection Warning Banner */}
      {!isOnline && (
        <div id="offline-warning" className="w-full max-w-md bg-accent-warm text-text-primary px-4 py-2 rounded-md mb-3 text-xs font-bold text-center flex items-center justify-center gap-2 shadow-low animate-fade-in border border-accent-warm/40">
          <AlertCircle className="w-4 h-4" />
          <span>Koneksi Offline. Filter Cloud AI (Basquiat/Cubisme) terkunci sementara.</span>
        </div>
      )}

      {/* 4. Simulated Server Error Banner */}
      {simulatedError && (
        <div id="api-error-alert" className="w-full max-w-md bg-status-error text-white p-3 rounded-md mb-3 text-xs font-bold text-left flex items-start gap-2.5 shadow-low animate-fade-in">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div className="flex-1">
            <strong className="block text-sm">Error 500: Server GPU Terlalu Padat</strong>
            <p className="text-[11px] font-medium opacity-90 mt-0.5">
              Sistem gagal memproses antrean pipeline generative art. Nonaktifkan mode error pada simulator atau hubungi tim bantuan.
            </p>
          </div>
          <button
            onClick={() => setSimulatedError(false)}
            className="p-1 hover:bg-white/10 rounded-full text-white cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* 5. Mobile Phone Frame Container Mockup */}
      <div
        id="phone-frame-container"
        className="relative w-full max-w-md bg-white border-8 border-surface-dark rounded-[36px] shadow-high flex flex-col overflow-hidden min-h-[780px] bg-bg-primary/30"
      >
        {/* Simulated iPhone Speaker/Notch Ear Piece */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-6 bg-surface-dark rounded-b-xl z-50 flex items-center justify-center">
          <div className="w-12 h-1.5 bg-zinc-800 rounded-full" />
          <div className="w-2.5 h-2.5 bg-zinc-900 rounded-circle ml-2 border border-zinc-800" />
        </div>

        {/* Simulated iOS Status Bar */}
        <div className="flex items-center justify-between px-6 pt-3 pb-1 bg-white text-text-primary text-[11px] font-bold z-40">
          <span className="font-mono">09:41</span>
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-accent-primary" />
            <span className="text-[9px] bg-accent-warm text-text-primary px-1 rounded-sm uppercase tracking-wider font-extrabold">LTE</span>
            <div className="flex items-center gap-1 text-[10px] text-text-primary/80 font-mono">
              <span>98%</span>
              <svg className="w-5 h-2.5 text-text-primary/70" viewBox="0 0 24 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="1" y="1" width="18" height="10" rx="2" />
                <path d="M20 4v4" strokeLinecap="round" />
                <rect x="3" y="3" width="12" height="6" rx="1" fill="currentColor" />
              </svg>
            </div>
          </div>
        </div>

        {/* Application Navigation Header */}
        <div className="px-5 py-3 border-b border-border-subtle flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[10px] bg-accent-primary/20 flex items-center justify-center text-accent-primary">
              <Aperture className="w-5 h-5 animate-spin" style={{ animationDuration: '16s' }} />
            </div>
            <div className="text-left">
              <h1 className="text-md font-extrabold tracking-tight text-text-primary flex items-center gap-1 font-sans">
                Kamera X
                {isPremium && (
                  <span className="text-[8px] bg-accent-warm text-[#1B1B24] px-1.5 py-0.2 rounded-pill font-extrabold uppercase shrink-0">PRO</span>
                )}
              </h1>
              <p className="text-[10px] text-text-muted">Generative Art & Retro Film</p>
            </div>
          </div>

          {/* Premium trigger on right */}
          {!isPremium && (
            <button
              onClick={triggerPaywall}
              className="flex items-center gap-1 px-3 py-1 bg-accent-warm hover:bg-accent-warm/95 text-[#1B1B24] rounded-pill text-[10px] font-bold shadow-low hover:scale-105 active:scale-95 transition-all cursor-pointer font-sans"
            >
              <Crown className="w-3 h-3 fill-current" />
              <span>Dapatkan Pro</span>
            </button>
          )}
        </div>

        {/* 6. Active Viewport Render Container */}
        <div id="screen-viewport" className="flex-1 overflow-y-auto p-4 max-h-[620px] scrollbar-none">
          {activeTab === 'camera' && (
            <CameraView
              filter={activeFilter}
              hasPermission={hasPermission}
              onRequestPermission={() => setHasPermission(true)}
              isPremiumUser={isPremium}
              onPremiumTrigger={triggerPaywall}
              isOnline={isOnline}
              onPhotoCaptured={handlePhotoCaptured}
              aspectRatio={aspectRatio}
              setAspectRatio={setAspectRatio}
              showGrid={showGrid}
              setShowGrid={setShowGrid}
              flashOn={flashOn}
              setFlashOn={setFlashOn}
            />
          )}

          {activeTab === 'lab' && (
            <FilterLab
              filters={filters}
              selectedFilterId={selectedFilterId}
              isPremiumUser={isPremium}
              onSelectFilter={handleSelectFilter}
              onUpgradeClick={triggerPaywall}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              profile={profile}
              works={works}
              onSelectWork={(work) => setActiveWorkDetail(work)}
              onDeleteWork={handleDeleteWork}
              onUpgradeClick={triggerPaywall}
            />
          )}
        </div>

        {/* 7. Bottom App Navigation Tab Bar (Floating design) */}
        <div
          id="app-bottom-tabbar"
          className="bg-white border-t border-border-subtle py-2 px-6 flex items-center justify-between relative z-40 shadow-high pb-4"
        >
          {/* Camera Tab Button */}
          <button
            id="tab-btn-camera"
            onClick={() => setActiveTab('camera')}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-md transition-all cursor-pointer ${
              activeTab === 'camera'
                ? 'text-accent-primary scale-105 font-bold'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <Camera className={`w-5 h-5 ${activeTab === 'camera' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Kamera</span>
          </button>

          {/* Filter Lab Tab Button */}
          <button
            id="tab-btn-lab"
            onClick={() => setActiveTab('lab')}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-md transition-all cursor-pointer ${
              activeTab === 'lab'
                ? 'text-accent-primary scale-105 font-bold'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <Compass className={`w-5 h-5 ${activeTab === 'lab' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Katalog</span>
          </button>

          {/* Profile/Works Tab Button */}
          <button
            id="tab-btn-profile"
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-md transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'text-accent-primary scale-105 font-bold'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <div className="relative">
              <User className={`w-5 h-5 ${activeTab === 'profile' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              {works.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-accent-warm text-[#1B1B24] text-[8px] font-bold w-4 h-4 rounded-circle flex items-center justify-center border border-white">
                  {works.length}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider">Karya</span>
          </button>
        </div>
      </div>

      {/* Bottom Legal Credits */}
      <p className="text-[11px] text-text-muted mt-5 max-w-sm text-center leading-relaxed">
        Kamera X © 2026. Built with a warm, soft-lavender & orange creative camera aesthetic. All assets simulated locally.
      </p>

      {/* 8. Paywall Bottom Sheet Component */}
      <PaywallSheet
        isOpen={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        onSubscribeSuccess={handleSubscribeSuccess}
      />

      {/* 9. Artwork Detail Polaroid Modal Box */}
      <WorkDetailModal
        work={activeWorkDetail}
        onClose={() => setActiveWorkDetail(null)}
        onDelete={handleDeleteWork}
      />
    </div>
  );
}
