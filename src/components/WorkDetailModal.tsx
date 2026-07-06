import React from 'react';
import { X, Share2, Trash2, Download, Calendar, Info, ShieldCheck, Heart } from 'lucide-react';
import { CapturedWork } from '../types';

interface WorkDetailModalProps {
  work: CapturedWork | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}

export default function WorkDetailModal({ work, onClose, onDelete }: WorkDetailModalProps) {
  const [isLiked, setIsLiked] = React.useState(false);
  const [isSharingSimulated, setIsSharingSimulated] = React.useState(false);
  const [isDownloadedSimulated, setIsDownloadedSimulated] = React.useState(false);

  if (!work) return null;

  const handleSimulateShare = () => {
    setIsSharingSimulated(true);
    setTimeout(() => setIsSharingSimulated(false), 2000);
  };

  const handleSimulateDownload = () => {
    setIsDownloadedSimulated(true);
    setTimeout(() => setIsDownloadedSimulated(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1B1B24]/90 backdrop-blur-md flex flex-col justify-between p-5 text-white animate-fade-in font-sans">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-widest text-accent-warm flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>Arsip Karya Seni</span>
        </span>
        <button
          onClick={onClose}
          className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Polaroid Frame Mockup */}
      <div className="my-auto max-w-sm mx-auto bg-white p-3 pb-8 rounded-xs text-[#1B1B24] shadow-high select-none transform hover:rotate-1 transition-all duration-300">
        <div className="aspect-square bg-[#1B1B24] rounded-xs overflow-hidden relative border border-border-subtle">
          <img
            src={work.imageUrl}
            alt={work.filterName}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          {/* Custom style representations overlay */}
          {work.filterId === 'filter_basquiat' && (
            <div className="absolute inset-0 pointer-events-none border border-red-500/25">
              <span className="absolute top-2 left-4 text-[9px] font-mono text-red-500 bg-yellow-300 px-1 py-0.2 rotate-[-4deg] font-black">MAD QUEEN</span>
              <span className="absolute bottom-4 right-4 text-[10px] font-mono text-black bg-white px-1 font-black rotate-[6deg]">ART 1982</span>
            </div>
          )}

          {/* Cubisme layout overlay */}
          {work.filterId === 'filter_cubism' && (
            <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 opacity-30">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="border border-white/45 backdrop-invert-[4%]" />
              ))}
            </div>
          )}

          {/* Mosaic layout overlay */}
          {work.filterId === 'filter_book_mosaic' && (
            <div className="absolute inset-0 pointer-events-none grid grid-cols-10 grid-rows-10 gap-[1px] opacity-60">
              {Array.from({ length: 100 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-xs"
                  style={{
                    backgroundColor: i % 3 === 0 ? '#B4B6F0' : i % 5 === 0 ? '#F5A947' : '#1B1B24',
                    opacity: 0.5 + (i % 4) * 0.1
                  }}
                />
              ))}
            </div>
          )}

          {/* Retro layout lightleak */}
          {work.filterId === 'filter_retro_film' && (
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-red-500/30 to-transparent mix-blend-screen" />
          )}
        </div>

        {/* Polaroid stamp metadata */}
        <div className="pt-3 flex items-center justify-between px-1.5 border-b pb-2 mb-2 border-border-subtle/40">
          <span className="font-mono text-[10px] font-bold tracking-widest text-[#1B1B24] uppercase">KAX_{work.filterId.split('_')[1]?.toUpperCase()}</span>
          <span className="font-mono text-[9px] text-[#8A8AA3]">{work.timestamp}</span>
        </div>

        {/* Saved intensity parameters checklist */}
        <div className="px-1.5 flex flex-wrap gap-1.5">
          {work.parameters.map(p => (
            <span key={p.name} className="text-[8.5px] font-mono font-semibold bg-bg-primary text-accent-primary/95 px-1 rounded-sm">
              {p.name}: {p.value}%
            </span>
          ))}
        </div>
      </div>

      {/* Floating Action HUD Controls */}
      <div className="space-y-4">
        {isSharingSimulated && (
          <div className="bg-status-success/15 border border-status-success/35 text-status-success p-2 rounded-md text-xs font-semibold animate-fade-in flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Tautan karya seni berhasil disalin ke clipboard!</span>
          </div>
        )}

        {isDownloadedSimulated && (
          <div className="bg-status-success/15 border border-status-success/35 text-status-success p-2 rounded-md text-xs font-semibold animate-fade-in flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Simpan Berhasil! Foto full-res diunduh ke rol kamera perangkat.</span>
          </div>
        )}

        <div className="grid grid-cols-4 gap-2.5">
          {/* Favorite heart */}
          <button
            onClick={() => setIsLiked(!isLiked)}
            className={`py-3 bg-white/10 hover:bg-white/15 rounded-md flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
              isLiked ? 'text-accent-warm' : 'text-white'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            <span className="text-[9px] font-bold uppercase tracking-wider">Favorit</span>
          </button>

          {/* Simulated System Share */}
          <button
            onClick={handleSimulateShare}
            className="py-3 bg-white/10 hover:bg-white/15 text-white rounded-md flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <Share2 className="w-5 h-5" />
            <span className="text-[9px] font-bold uppercase tracking-wider">Bagikan</span>
          </button>

          {/* Download */}
          <button
            onClick={handleSimulateDownload}
            className="py-3 bg-white/10 hover:bg-white/15 text-white rounded-md flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <Download className="w-5 h-5" />
            <span className="text-[9px] font-bold uppercase tracking-wider">Download</span>
          </button>

          {/* Delete Artwork */}
          <button
            onClick={() => {
              if (confirm("Apakah Anda yakin ingin menghapus karya seni retro ini dari arsip lokal?")) {
                onDelete(work.id);
                onClose();
              }
            }}
            className="py-3 bg-status-error/15 hover:bg-status-error/25 text-status-error rounded-md flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors border border-status-error/15"
          >
            <Trash2 className="w-5 h-5" />
            <span className="text-[9px] font-bold uppercase tracking-wider">Hapus</span>
          </button>
        </div>
      </div>
    </div>
  );
}
