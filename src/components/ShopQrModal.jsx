import React, { useState } from 'react';
import { X, Share2, ScanLine, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Avatar, VerifiedBadge, BilaPhoneBadge } from './Common';

// Deterministic 21x21 QR-style matrix from shop ID so each shop has a unique pattern
function generateQrMatrix(seedStr) {
  const size = 21;
  const grid = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r0, c0) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      const inCenterLogo = r >= 8 && r <= 12 && c >= 8 && c <= 12;
      if (inTopLeft || inTopRight || inBottomLeft || inCenterLogo) continue;

      hash ^= r * 31 + c * 17;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash & 1) === 1;
    }
  }

  return grid;
}

export default function ShopQrModal({ shop, onClose, onSimulateScanPay }) {
  const hasFixedPrice = shop && Number(shop.price) > 0;
  const [qrMode, setQrMode] = useState(hasFixedPrice ? 'fixed' : 'flexible'); // 'flexible' | 'fixed'
  const [shared, setShared] = useState(false);

  if (!shop) return null;

  const matrix = generateQrMatrix(`${shop.id}-${qrMode}`);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-4 animate-fade-in">
      <div className="w-full max-w-sm max-h-[92dvh] overflow-y-auto bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="px-4 pt-4 pb-2 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-1.5">
            <img src="/bila-logo.png" alt="Bila" className="w-5 h-5 object-contain" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
              Bila Shop Pay QR
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
            aria-label="Close Shop QR"
          >
            <X size={18} />
          </button>
        </div>

        {/* Printable Poster Body */}
        <div className="px-5 pt-4 pb-5 text-center bg-gradient-to-b from-white to-[#F8FAFC]">
          <div className="flex flex-col items-center">
            <Avatar
              initials={shop.initials}
              color={shop.color}
              size="md"
              verified={shop.verified}
            />
            <div className="mt-2 flex items-center justify-center gap-1.5">
              <h3 className="font-display text-lg font-extrabold text-[#111827]">
                {shop.name}
              </h3>
              {shop.verified && <VerifiedBadge size={17} />}
            </div>
            <div className="mt-1 text-xs text-[#4B5563]">
              <BilaPhoneBadge phone={shop.phone} isBilaUser={true} />
            </div>
          </div>

          {/* Amount Mode Toggle (only shown when opened for an item with a price) */}
          {hasFixedPrice && (
            <div className="mt-3.5 p-1 rounded-xl bg-gray-100 grid grid-cols-2 gap-1 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setQrMode('flexible')}
                className={`py-1.5 rounded-lg cursor-pointer transition ${
                  qrMode === 'flexible'
                    ? 'bg-white text-[#0F766E] shadow-2xs'
                    : 'text-[#6B7280]'
                }`}
              >
                Any Amount (Counter)
              </button>
              <button
                type="button"
                onClick={() => setQrMode('fixed')}
                className={`py-1.5 rounded-lg cursor-pointer transition ${
                  qrMode === 'fixed'
                    ? 'bg-white text-[#0F766E] shadow-2xs'
                    : 'text-[#6B7280]'
                }`}
              >
                Fixed: GH₵ {shop.price.toFixed(0)}
              </button>
            </div>
          )}

          {/* QR Code Frame */}
          <div className="mt-4 mx-auto w-52 h-52 p-3 rounded-2xl bg-white border-2 border-[#0F766E]/25 shadow-sm relative flex items-center justify-center">
            <svg
              viewBox="0 0 21 21"
              className="w-full h-full"
              shapeRendering="crispEdges"
              aria-label={`QR Code for ${shop.name}`}
            >
              {matrix.map((row, r) =>
                row.map((on, c) =>
                  on ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c}
                      y={r}
                      width={1}
                      height={1}
                      fill="#111827"
                    />
                  ) : null
                )
              )}
            </svg>

            {/* Centered Bila Logo Emblem */}
            <div className="absolute w-11 h-11 rounded-xl bg-white border border-gray-200 shadow-xs flex items-center justify-center p-1.5">
              <img
                src="/bila-logo.png"
                alt="Bila"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Verified Payout Banner */}
          <div className="mt-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 text-[11px] font-semibold text-[#047857]">
            <ShieldCheck size={14} />
            <span>
              Scan with Bila • Pays via {shop.rail}
              {qrMode === 'fixed' ? ` • GH₵ ${shop.price.toFixed(2)}` : ''}
            </span>
          </div>

          {/* Actions */}
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={() =>
                onSimulateScanPay(
                  shop.chatId,
                  qrMode === 'fixed' ? shop.price : '',
                  qrMode === 'fixed' ? shop.featuredItem : `Counter payment to ${shop.name}`
                )
              }
              className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <ScanLine size={17} />
              <span>
                {qrMode === 'fixed'
                  ? `Scan & Pay GH₵ ${shop.price.toFixed(2)}`
                  : 'Scan & Enter Amount'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShared(true)}
              className="w-full min-h-[44px] rounded-xl border border-gray-300 bg-white hover:bg-[#F8F9FA] text-[#111827] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {shared ? (
                <>
                  <CheckCircle2 size={15} className="text-[#10B981]" />
                  <span>QR Poster Saved &amp; Ready to Share!</span>
                </>
              ) : (
                <>
                  <Share2 size={15} />
                  <span>Save / Share Printable QR Poster</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
