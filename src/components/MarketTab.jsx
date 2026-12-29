import React, { useState } from 'react';
import {
  Search,
  Star,
  MapPin,
  MessageCircle,
  Send,
  Plus,
  QrCode,
  ZoomIn,
  ShieldAlert,
  Store,
  UserPlus,
  Sparkles,
} from 'lucide-react';
import { Avatar, VerifiedBadge, BilaPhoneBadge } from './Common';

const CATEGORY_FILTERS = [
  'All',
  'My Shops',
  'Verified',
  'Gadgets',
  'Fashion',
  'Food',
  'Wholesale',
];

export default function MarketTab({
  sellers: allSellers,
  onOpenCreateShop,
  onOpenShopQr,
  onOpenCatalog,
  onZoomItem,
  onOpenChat,
  onPaySeller,
}) {
  const [query, setQuery] = useState('');
  const [activeChip, setActiveChip] = useState('All');
  const [invitedIds, setInvitedIds] = useState({});

  const toggleInvite = (id) => {
    setInvitedIds((prev) => ({ ...prev, [id]: true }));
  };

  const ownedCount = allSellers.filter((s) => s.isOwner).length;
  const maxShopsReached = ownedCount >= 3;

  const filtered = allSellers.filter((s) => {
    if (activeChip === 'My Shops' && !s.isOwner) return false;
    if (activeChip === 'Verified' && !s.verified) return false;
    if (
      activeChip !== 'All' &&
      activeChip !== 'My Shops' &&
      activeChip !== 'Verified' &&
      !s.category.toLowerCase().includes(activeChip.toLowerCase())
    ) {
      return false;
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      const itemMatch = s.items?.some((it) =>
        it.title.toLowerCase().includes(q)
      );
      return (
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        itemMatch
      );
    }
    return true;
  });

  const bilaShops = filtered.filter((s) => s.isBilaUser);
  const externalContacts = filtered.filter((s) => !s.isBilaUser);

  return (
    <div className="h-full flex flex-col bg-[#F8FAFC]">
      {/* Modern Sticky Header */}
      <header className="px-4 pt-4 pb-3 bg-white/95 backdrop-blur-md border-b border-gray-200/70 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="font-display text-xl font-extrabold tracking-tight text-[#111827]">
                Bila Market
              </h1>
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] text-[10px] font-bold border border-[#0F766E]/20">
                <Sparkles size={10} />
                {bilaShops.length} Shops
              </span>
            </div>
            <p className="text-xs text-[#6B7280] truncate">
              Verified sellers &amp; instant MoMo checkout
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCreateShop}
            className="px-3.5 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#0F766E] to-[#0D9488] hover:brightness-105 text-white shadow-sm shadow-[#0F766E]/25 flex items-center gap-1.5 cursor-pointer shrink-0 transition active:scale-95"
            title={maxShopsReached ? 'Maximum 3 shops per account' : 'Open a new shop'}
          >
            <Plus size={14} />
            <span>{maxShopsReached ? '3/3 Shops' : 'Open Shop'}</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="mt-3 relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search shops, products, or locations..."
            className="w-full min-h-[42px] pl-10 pr-4 rounded-2xl bg-[#F8FAFC] border border-gray-200 text-sm text-[#111827] placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-[#0F766E] transition"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORY_FILTERS.map((chip) => {
            const active = activeChip === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setActiveChip(chip)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer flex items-center gap-1 ${
                  active
                    ? 'bg-[#111827] text-white shadow-2xs'
                    : 'bg-[#F8FAFC] text-[#4B5563] border border-gray-200 hover:bg-gray-100'
                }`}
              >
                <span>{chip}</span>
                {chip === 'My Shops' && ownedCount > 0 && (
                  <span
                    className={`px-1.5 rounded-full text-[10px] font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[#F0FDFA] text-[#0F766E]'
                    }`}
                  >
                    {ownedCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Scrollable Market Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-8">
        {/* Anti-Fraud Safety Strip */}
        <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FEF3C7] to-[#FFFBEB] border border-[#F59E0B]/30 flex items-start gap-2.5 text-xs text-[#92400E] shadow-2xs">
          <div className="w-7 h-7 rounded-xl bg-[#F59E0B]/20 text-[#B45309] flex items-center justify-center shrink-0">
            <ShieldAlert size={15} />
          </div>
          <p className="leading-snug text-[11px] sm:text-xs">
            <strong>Verify before paying:</strong> Confirm the shop exists and check its{' '}
            <strong>KYC badge</strong> &amp; matched MoMo name before sending money.
          </p>
        </div>

        {/* Bila Shops */}
        {bilaShops.length === 0 && externalContacts.length === 0 ? (
          <div className="py-14 px-6 text-center bg-white rounded-3xl border border-gray-200/80">
            <Store size={28} className="mx-auto text-gray-300" />
            <p className="mt-2 text-sm font-bold text-[#111827]">
              No matching shops found
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">
              Try another category or open your own shop above.
            </p>
          </div>
        ) : (
          bilaShops.map((seller) => (
            <div
              key={seller.id}
              className="bg-white rounded-3xl border border-gray-200/80 shadow-xs hover:shadow-md transition overflow-hidden"
            >
              {/* Card Top Band */}
              <div className="px-4 pt-4 pb-3 bg-gradient-to-r from-[#F8FAFC] to-white border-b border-gray-100 flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    initials={seller.initials}
                    color={seller.color}
                    verified={seller.verified}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display font-bold text-[15px] text-[#111827] truncate">
                        {seller.name}
                      </h3>
                      {seller.verified && <VerifiedBadge size={15} />}
                      {seller.isOwner && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[#F0FDFA] text-[#0F766E] border border-[#0F766E]/25 text-[9px] font-extrabold uppercase tracking-wide shrink-0">
                          Owner
                        </span>
                      )}
                    </div>

                    <div className="mt-0.5 text-[11px] text-[#4B5563] font-medium">
                      <BilaPhoneBadge phone={seller.phone} isBilaUser={true} compact />
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="inline-flex items-center gap-1 text-[#6B7280]">
                        <MapPin size={11} className="text-gray-400" />
                        {seller.location}
                      </span>
                      {seller.rating && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-50 text-[#B45309] font-bold">
                          <Star size={10} className="fill-[#F59E0B] text-[#F59E0B]" />
                          {seller.rating}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-white border border-gray-200 text-[10px] font-bold text-[#374151] shadow-2xs shrink-0">
                  {seller.rail}
                </span>
              </div>

              {/* Card Body: Product Items (Only items have prices) */}
              <div className="p-3.5 space-y-3">
                {seller.items && seller.items.length > 0 ? (
                  <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
                    {seller.items.map((item) => (
                      <div
                        key={item.id}
                        className="shrink-0 w-44 rounded-2xl bg-[#F8FAFC] border border-gray-200/80 overflow-hidden flex flex-col justify-between shadow-2xs"
                      >
                        <div>
                          {item.image && (
                            <button
                              type="button"
                              onClick={() => onZoomItem?.(item, seller)}
                              className="relative w-full h-24 overflow-hidden cursor-zoom-in group block bg-white"
                              title="Tap to zoom picture"
                            >
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                              />
                              <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-black/55 backdrop-blur-xs text-white flex items-center justify-center">
                                <ZoomIn size={12} />
                              </span>
                            </button>
                          )}
                          <div className="px-2.5 pt-2">
                            <p className="text-xs font-bold text-[#111827] truncate">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-sm font-extrabold text-[#0F766E]">
                              GH₵ {item.price.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div className="p-2.5 pt-2">
                          <button
                            type="button"
                            disabled={item.outOfStock}
                            onClick={() =>
                              onPaySeller(seller.chatId, item.price, item.title)
                            }
                            className="w-full min-h-[34px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] disabled:bg-gray-300 text-[11px] font-bold text-white flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed transition"
                          >
                            <Send size={11} />
                            <span>{item.outOfStock ? 'Out of Stock' : 'Pay Item'}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-dashed border-gray-200 text-xs text-[#6B7280] text-center">
                    No items listed yet — tap <strong>Add Item</strong> below to attach products &amp; prices.
                  </div>
                )}

                {/* Unified Shop Action Dock */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenCatalog?.(seller, !!seller.isOwner)}
                    className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#0F766E]/25 bg-[#F0FDFA] text-xs font-bold text-[#0F766E] hover:bg-[#CCFBF1]/70 flex items-center justify-center gap-1.5 cursor-pointer transition"
                  >
                    <Plus size={14} />
                    <span className="truncate">
                      {seller.isOwner
                        ? 'Add Item'
                        : `Catalog (${seller.items?.length || 0})`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenShopQr?.(seller)}
                    className="min-h-[40px] px-3 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#111827] hover:bg-gray-50 flex items-center justify-center gap-1 cursor-pointer shrink-0 transition"
                    title="Display Shop Payment QR"
                    aria-label={`Show QR code for ${seller.name}`}
                  >
                    <QrCode size={14} className="text-[#0F766E]" />
                    <span>QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenChat(seller.chatId)}
                    className="min-h-[40px] px-3 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#111827] hover:bg-gray-50 flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition"
                  >
                    <MessageCircle size={14} className="text-[#4B5563]" />
                    <span>Chat</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Synced Contacts Not Yet on Bila */}
        {externalContacts.length > 0 && (
          <div className="pt-2 space-y-2.5">
            <div className="flex items-center gap-1.5 px-1">
              <UserPlus size={14} className="text-[#6B7280]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                Synced Contacts • Invite to Bila
              </h2>
            </div>

            {externalContacts.map((contact) => (
              <div
                key={contact.id}
                className="bg-white rounded-2xl border border-gray-200/80 p-3.5 flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    initials={contact.initials}
                    color={contact.color}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#111827] truncate">
                      {contact.name}
                    </p>
                    <div className="text-[11px] text-[#6B7280]">
                      <BilaPhoneBadge
                        phone={contact.phone}
                        isBilaUser={false}
                        invited={!!invitedIds[contact.id]}
                        onInvite={() => toggleInvite(contact.id)}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleInvite(contact.id)}
                  className="min-h-[38px] px-3.5 rounded-xl bg-[#F8FAFC] hover:bg-gray-100 border border-gray-200 text-xs font-bold text-[#111827] cursor-pointer shrink-0"
                >
                  {invitedIds[contact.id] ? 'Sent ✓' : 'Invite'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
