import React from 'react';
import { Lock, Sparkles, Check, Flame, Star, ShieldCheck, X } from 'lucide-react';

interface PaywallSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSubscribeSuccess: () => void;
}

export default function PaywallSheet({ isOpen, onClose, onSubscribeSuccess }: PaywallSheetProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B1B24]/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-surface-dark border-t-2 border-accent-primary/30 rounded-t-lg p-6 text-white text-left shadow-high transform translate-y-0 transition-transform duration-300 max-h-[90vh] overflow-y-auto">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 hover:bg-white/10 rounded-full transition-colors text-text-muted hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mt-2 mb-6">
          <div className="inline-flex items-center justify-center p-3 bg-accent-warm/20 text-accent-warm rounded-circle mb-3 border border-accent-warm/35">
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-white flex items-center justify-center gap-2">
            Unlock <span className="text-accent-warm font-sans font-bold">Kamera X</span> Premium
          </h3>
          <p className="text-xs text-text-muted mt-1 max-w-[280px] mx-auto">
            Hasilkan foto generative art bernilai estetika tinggi tanpa batasan resolusi.
          </p>
        </div>

        {/* Benefits List */}
        <div className="space-y-3 mb-6 bg-white/5 p-4 rounded-md border border-white/10">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-accent-primary flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5" /> Premium Perks
          </h4>
          <div className="grid grid-cols-1 gap-2.5 pt-1">
            <div className="flex items-start gap-2.5 text-xs text-white">
              <div className="w-4 h-4 rounded-circle bg-status-success/20 text-status-success flex items-center justify-center mt-0.5">
                <Check className="w-3 h-3" />
              </div>
              <div>
                <strong className="text-white">Akses Semua Filter Generative Art</strong>
                <p className="text-[11px] text-text-muted">Buka Basquiat, Kubisme Grid, Mozaik Buku, & filter anyar.</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-white">
              <div className="w-4 h-4 rounded-circle bg-status-success/20 text-status-success flex items-center justify-center mt-0.5">
                <Check className="w-3 h-3" />
              </div>
              <div>
                <strong className="text-white">Proses Cloud AI Instan (Ultra Fast)</strong>
                <p className="text-[11px] text-text-muted">Bypass antrean rendering dengan server GPU prioritas.</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-white">
              <div className="w-4 h-4 rounded-circle bg-status-success/20 text-status-success flex items-center justify-center mt-0.5">
                <Check className="w-3 h-3" />
              </div>
              <div>
                <strong className="text-white">Simpan Full Resolution & Tanpa Watermark</strong>
                <p className="text-[11px] text-text-muted">Metadata kamera murni dengan grain analog kualitas cetak.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison mini table */}
        <div className="mb-6 overflow-hidden border border-white/10 rounded-md text-xs">
          <div className="grid grid-cols-3 bg-white/10 p-2 font-bold text-text-muted text-[11px]">
            <div>FITUR</div>
            <div className="text-center">FREE</div>
            <div className="text-center text-accent-warm">PREMIUM</div>
          </div>
          <div className="grid grid-cols-3 p-2 border-b border-white/5">
            <div className="text-text-muted text-[11px]">Filter Dasar</div>
            <div className="text-center text-status-success">✓</div>
            <div className="text-center text-status-success">✓</div>
          </div>
          <div className="grid grid-cols-3 p-2 border-b border-white/5">
            <div className="text-text-muted text-[11px]">Fine Art (Basquiat, dll)</div>
            <div className="text-center text-status-error">✕</div>
            <div className="text-center text-status-success">✓ Unlimited</div>
          </div>
          <div className="grid grid-cols-3 p-2 border-b border-white/5">
            <div className="text-text-muted text-[11px]">Impor Galeri</div>
            <div className="text-center text-status-success">✓ (Biasa)</div>
            <div className="text-center text-status-success">✓ (Priority)</div>
          </div>
          <div className="grid grid-cols-3 p-2">
            <div className="text-text-muted text-[11px]">Cloud Rendering</div>
            <div className="text-center text-text-muted">Standar</div>
            <div className="text-center text-accent-warm font-bold">10x Lebih Cepat</div>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={onSubscribeSuccess}
          className="w-full py-3 px-4 bg-accent-warm hover:bg-accent-warm/90 text-[#1B1B24] font-bold text-center rounded-pill cursor-pointer hover:scale-[1.02] active:scale-95 transition-all shadow-low flex items-center justify-center gap-2 mb-3 font-sans"
        >
          <Flame className="w-4 h-4 fill-current animate-bounce" />
          <span>Langganan Kamera X Premium</span>
          <span className="text-[11px] bg-white/25 px-2 py-0.5 rounded-pill font-mono">Rp 29K / bln</span>
        </button>

        {/* Free trial button */}
        <button
          onClick={onSubscribeSuccess}
          className="w-full py-2.5 px-4 bg-white/10 hover:bg-white/15 text-white font-medium text-xs text-center rounded-pill cursor-pointer transition-colors mb-4 border border-white/15"
        >
          Mulai 3 Hari Trial Gratis, Baru Bayar Rp 29.000 / bln
        </button>

        {/* Footers */}
        <div className="flex items-center justify-between text-[11px] text-text-muted px-2 border-t border-white/5 pt-3">
          <button
            onClick={onSubscribeSuccess}
            className="hover:text-white transition-colors cursor-pointer flex items-center gap-1"
          >
            <ShieldCheck className="w-3 h-3 text-status-success" />
            <span>Pulihkan Pembelian (Restore)</span>
          </button>
          <span>Batal kapan saja.</span>
        </div>
      </div>
    </div>
  );
}
