import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, Send } from 'lucide-react';

export default function ImageZoomModal({ item, shopName, onClose, onPay }) {
  const [zoomed, setZoomed] = useState(false);

  if (!item || !item.image) return null;

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col bg-black/92 text-white animate-fade-in"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="px-4 pt-4 pb-2 flex items-center justify-between gap-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-xs text-white/70 truncate">{shopName}</p>
          <h3 className="font-display text-sm sm:text-base font-bold truncate">
            {item.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
          >
            {zoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            aria-label="Close image preview"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Zoomable Image Canvas */}
      <div
        className="flex-1 min-h-0 flex items-center justify-center p-4 overflow-auto"
        onClick={(e) => {
          e.stopPropagation();
          setZoomed((z) => !z);
        }}
      >
        <img
          src={item.image}
          alt={item.title}
          className={`max-h-[72dvh] max-w-full object-contain rounded-2xl transition-transform duration-200 cursor-zoom-in ${
            zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
          }`}
        />
      </div>

      {/* Bottom Price & Pay Bar */}
      <div
        className="px-4 py-3 pb-[max(1rem,env(safe-area-inset-bottom))] bg-black/60 border-t border-white/10 flex items-center justify-between gap-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <p className="text-[11px] text-white/70">Item Price</p>
          <p className="font-display text-lg font-extrabold text-[#34D399]">
            GH₵ {item.price.toFixed(2)}
          </p>
        </div>

        {onPay && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onPay();
            }}
            className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Send size={14} />
            <span>Pay GH₵ {item.price.toFixed(2)}</span>
          </button>
        )}
      </div>
    </div>
  );
}
