import React, { useState } from 'react';
import { X, Store, CheckCircle2, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { BilaPhoneBadge } from './Common';

const CATEGORIES = [
  'Gadgets & Audio',
  'Textiles & Fashion',
  'Food & Catering',
  'Services & Repairs',
  'Wholesale & Trade',
  'Custom',
];

export default function CreateShopModal({
  user,
  rails,
  ownedShopCount = 0,
  onClose,
  onCreateShop,
}) {
  const maxShops = 3;
  const limitReached = ownedShopCount >= maxShops;
  const [step, setStep] = useState(1); // 1: Identity, 2: Payout, 3: First Product
  const [shopName, setShopName] = useState(
    ownedShopCount > 0
      ? `${user.name.split(' ')[0]}'s Shop #${ownedShopCount + 1}`
      : `${user.name.split(' ')[0]}'s Market Stall`
  );
  const [category, setCategory] = useState(CATEGORIES[1]);
  const [customCategory, setCustomCategory] = useState('');
  const [location, setLocation] = useState('Makola, Accra');
  const [selectedRail, setSelectedRail] = useState(
    user.primaryRail || rails.find((r) => r.linked)?.name || 'MTN MoMo'
  );
  const [requestKyc, setRequestKyc] = useState(true);

  const resolvedCategory =
    category === 'Custom'
      ? customCategory.trim() || 'General'
      : category;

  const handlePublish = (e) => {
    e.preventDefault();
    onCreateShop({
      name: shopName.trim() || `${user.name}'s Shop`,
      category: resolvedCategory,
      location: location.trim() || 'Accra',
      rail: selectedRail,
      requestKyc,
    });
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/45 animate-fade-in">
      <div className="flex-1" onClick={onClose} />

      <div className="bg-white rounded-t-3xl px-4 sm:px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl animate-slide-up max-h-[90dvh] overflow-y-auto">
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center">
              <Store size={18} />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#111827]">
                Open a Market Shop
              </h3>
              <p className="text-[11px] text-[#6B7280]">
                {limitReached
                  ? `Limit reached (${ownedShopCount}/${maxShops} shops)`
                  : `Shop ${ownedShopCount + 1} of ${maxShops} • Step ${step} of 3`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {limitReached ? (
          <div className="mt-5 space-y-4 animate-fade-in">
            <div className="p-4 rounded-2xl bg-[#FEF3C7] border border-[#F59E0B]/30 text-xs text-[#92400E] leading-relaxed">
              <p className="font-bold text-sm mb-1">Maximum 3 Shops Reached</p>
              <p>
                Each Bila account can manage up to {maxShops} shops with separate payout rails and QR codes. Use the{' '}
                <strong>My Shops</strong> filter in Market to manage your existing shops.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] rounded-xl bg-[#0F766E] text-white font-semibold text-sm cursor-pointer"
            >
              Got It
            </button>
          </div>
        ) : (
          <>
        {/* Progress Bar */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-colors ${
                s <= step ? 'bg-[#0F766E]' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        <form onSubmit={handlePublish} className="mt-4 space-y-4">
          {step === 1 && (
            <div className="space-y-3.5 animate-fade-in">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Shop / Business Name
                </label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="e.g., Ama's Kente & Fabrics"
                  required
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Category
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition ${
                        category === cat
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-[#F8F9FA] text-[#4B5563] border-gray-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {category === 'Custom' && (
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="Enter custom category (e.g., Beauty & Salon)"
                    required
                    autoFocus
                    className="mt-2.5 w-full min-h-[44px] px-3.5 rounded-xl border border-[#0F766E]/40 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E] animate-fade-in"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1">
                  Pickup / Delivery Area
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Circle, Accra"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-gray-300 bg-white text-sm font-medium text-[#111827] focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3.5 animate-fade-in">
              <div className="p-3 rounded-2xl bg-[#F8F9FA] border border-gray-200">
                <p className="text-[11px] font-medium text-[#6B7280]">
                  Linked Bila Account
                </p>
                <p className="text-sm font-bold text-[#111827] mt-0.5">
                  {user.name}
                </p>
                <div className="mt-1 text-xs text-[#4B5563]">
                  <BilaPhoneBadge phone={user.phone} isBilaUser={true} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-2">
                  Primary Payout Wallet
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {rails.map((rail) => {
                    const active = selectedRail === rail.name;
                    return (
                      <button
                        key={rail.id}
                        type="button"
                        onClick={() => setSelectedRail(rail.name)}
                        className={`min-h-[48px] px-3 rounded-xl border text-left flex items-center justify-between cursor-pointer transition ${
                          active
                            ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                            : 'bg-white border-gray-200 text-[#111827]'
                        }`}
                      >
                        <span className="text-xs font-bold">{rail.name}</span>
                        {active && <CheckCircle2 size={15} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3.5 animate-fade-in">
              <div className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-gray-200">
                <p className="text-xs font-bold text-[#111827]">
                  Ready to open your shop
                </p>
                <p className="mt-1 text-[11px] text-[#4B5563]">
                  Your shop card will have no price attached. After publishing, tap{' '}
                  <strong>Add Item / Catalog</strong> on your shop card to add products and prices.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-[#F0FDFA] border border-[#0F766E]/20 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck size={18} className="text-[#0F766E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-[#111827]">
                      Apply for KYC Verified Badge
                    </p>
                    <p className="text-[11px] text-[#4B5563]">
                      Uses your Tier 2 Ghana Card on file for buyer trust
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRequestKyc((v) => !v)}
                  className={`w-11 h-6 rounded-full p-0.5 transition shrink-0 cursor-pointer ${
                    requestKyc ? 'bg-[#0F766E]' : 'bg-gray-300'
                  }`}
                  aria-label="Toggle KYC badge request"
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      requestKyc ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-2 flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="min-h-[48px] px-4 rounded-xl border border-gray-300 bg-white text-sm font-semibold text-[#374151] flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft size={16} />
                <span>Back</span>
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="flex-1 min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="submit"
                className="flex-1 min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 size={16} />
                <span>Publish to Market</span>
              </button>
            )}
          </div>
        </form>
          </>
        )}
      </div>
    </div>
  );
}
