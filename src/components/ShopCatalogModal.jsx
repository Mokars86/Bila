import React, { useState } from 'react';
import { X, Plus, QrCode, Send, ShoppingBag, CheckCircle2, Camera, ZoomIn, Pencil, Trash2 } from 'lucide-react';
import { Avatar, VerifiedBadge, BilaPhoneBadge } from './Common';

export default function ShopCatalogModal({
  shop,
  initialShowAdd = false,
  onClose,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onPayItem,
  onOpenItemQr,
  onZoomItem,
}) {
  const [showAddForm, setShowAddForm] = useState(initialShowAdd);
  const [title, setTitle] = useState('');
  const [priceStr, setPriceStr] = useState('');
  const [note, setNote] = useState('');
  const [imageData, setImageData] = useState('');
  const [addedToast, setAddedToast] = useState(false);

  const [editingItemId, setEditingItemId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editOutOfStock, setEditOutOfStock] = useState(false);

  if (!shop) return null;

  const items = shop.items || [];

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const price = Math.max(1, parseFloat(priceStr) || 0);
    if (!title.trim() || price <= 0) return;

    onAddItem(shop.id, {
      id: `item-${Date.now()}`,
      title: title.trim(),
      price,
      note: note.trim() || 'In stock • Instant MoMo checkout',
      image: imageData || undefined,
    });

    setTitle('');
    setPriceStr('');
    setNote('');
    setImageData('');
    setShowAddForm(false);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/45 animate-fade-in">
      <div className="flex-1" onClick={onClose} />

      <div className="bg-white rounded-t-3xl px-4 sm:px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl animate-slide-up max-h-[90dvh] overflow-y-auto">
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" />

        {/* Shop Header */}
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-gray-100">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              initials={shop.initials}
              color={shop.color}
              size="md"
              verified={shop.verified}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-base font-bold text-[#111827] truncate">
                  {shop.name}
                </h3>
                {shop.verified && <VerifiedBadge size={15} />}
              </div>
              <div className="text-[11px] text-[#6B7280] mt-0.5">
                <BilaPhoneBadge phone={shop.phone} isBilaUser={true} compact />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 cursor-pointer shrink-0"
            aria-label="Close catalog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Catalog Actions Bar */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            Shop Catalog ({items.length})
          </p>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="px-3 py-1.5 rounded-full bg-[#F0FDFA] border border-[#0F766E]/25 text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1] flex items-center gap-1 cursor-pointer"
          >
            {showAddForm ? <X size={13} /> : <Plus size={13} />}
            <span>{showAddForm ? 'Cancel' : 'Add Item'}</span>
          </button>
        </div>

        {addedToast && (
          <div className="mt-2.5 px-3 py-2 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-xs font-semibold text-[#047857] flex items-center gap-1.5 animate-fade-in">
            <CheckCircle2 size={14} />
            <span>Item added to shop catalog!</span>
          </div>
        )}

        {/* Add Item Form */}
        {showAddForm && (
          <form
            onSubmit={handleAdd}
            className="mt-3 p-3.5 rounded-2xl bg-[#F8F9FA] border border-gray-200 space-y-2.5 animate-fade-in"
          >
            <p className="text-xs font-bold text-[#111827]">
              Add Item &amp; Price to {shop.name}
            </p>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Item name (e.g., Wireless Earbuds Pro)"
              required
              className="w-full min-h-[42px] px-3 rounded-xl border border-gray-300 bg-white text-xs font-medium text-[#111827] focus:outline-none focus:border-[#0F766E]"
            />
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#6B7280]">
                  GH₵
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={priceStr}
                  onChange={(e) => setPriceStr(e.target.value)}
                  placeholder="0.00"
                  required
                  className="w-full min-h-[42px] pl-10 pr-3 rounded-xl border border-gray-300 bg-white text-xs font-bold text-[#111827] focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Size / stock note"
                className="w-full min-h-[42px] px-3 rounded-xl border border-gray-300 bg-white text-xs text-[#111827] focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            {/* Item Picture Picker */}
            <div className="flex items-center gap-3">
              {imageData ? (
                <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-gray-200 shrink-0">
                  <img
                    src={imageData}
                    alt="Item preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImageData('')}
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                    aria-label="Remove item image"
                  >
                    <X size={11} />
                  </button>
                </div>
              ) : null}

              <label className="flex-1 min-h-[42px] px-3 rounded-xl border border-dashed border-[#0F766E]/40 bg-white hover:bg-[#F0FDFA] text-xs font-semibold text-[#0F766E] flex items-center justify-center gap-2 cursor-pointer transition">
                <Camera size={15} />
                <span>{imageData ? 'Change Item Picture' : 'Add Item Picture (Optional)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D655E] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} />
              <span>Save Item to Shop</span>
            </button>
          </form>
        )}

        {/* Catalog Items List */}
        <div className="mt-3 space-y-2.5">
          {items.length === 0 ? (
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-dashed border-gray-200 text-center text-xs text-[#6B7280]">
              No items yet. Tap <strong>Add Item</strong> above to add products and prices.
            </div>
          ) : (
            items.map((item) => {
              const isEditing = editingItemId === item.id;
              if (isEditing) {
                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#0F766E]/30 space-y-2 animate-fade-in"
                  >
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full min-h-[38px] px-3 rounded-xl border border-gray-300 bg-white text-xs font-semibold text-[#111827]"
                      placeholder="Item name"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        step="0.01"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className="w-full min-h-[38px] px-3 rounded-xl border border-gray-300 bg-white text-xs font-bold text-[#111827]"
                        placeholder="Price"
                      />
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        className="w-full min-h-[38px] px-3 rounded-xl border border-gray-300 bg-white text-xs text-[#111827]"
                        placeholder="Note"
                      />
                    </div>
                    <label className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-[#374151] cursor-pointer">
                      <span>Mark as Out of Stock</span>
                      <input
                        type="checkbox"
                        checked={editOutOfStock}
                        onChange={(e) => setEditOutOfStock(e.target.checked)}
                        className="w-4 h-4 accent-[#0F766E]"
                      />
                    </label>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingItemId(null)}
                        className="flex-1 min-h-[36px] rounded-xl border border-gray-300 bg-white text-xs font-semibold text-[#4B5563] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateItem?.(shop.id, item.id, {
                            title: editTitle.trim() || item.title,
                            price: Math.max(1, parseFloat(editPrice) || item.price),
                            note: editNote.trim(),
                            outOfStock: editOutOfStock,
                          });
                          setEditingItemId(null);
                        }}
                        className="flex-1 min-h-[36px] rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-white border border-gray-200 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.image ? (
                      <button
                        type="button"
                        onClick={() => onZoomItem?.(item, shop)}
                        className="relative w-12 h-12 rounded-xl overflow-hidden border border-gray-200 shrink-0 cursor-zoom-in group"
                        title="Tap to zoom picture"
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                        <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-black/60 text-white flex items-center justify-center">
                          <ZoomIn size={9} />
                        </span>
                      </button>
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center shrink-0">
                        <ShoppingBag size={18} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-[#111827] truncate">
                          {item.title}
                        </p>
                        {item.outOfStock && (
                          <span className="px-1.5 py-0.5 rounded bg-red-50 text-[#DC2626] text-[9px] font-bold shrink-0">
                            Out of Stock
                          </span>
                        )}
                      </div>
                      {item.note && (
                        <p className="text-[11px] text-[#6B7280] truncate">
                          {item.note}
                        </p>
                      )}
                      <p className="mt-0.5 text-sm font-extrabold text-[#0F766E]">
                        GH₵ {item.price.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItemId(item.id);
                        setEditTitle(item.title);
                        setEditPrice(String(item.price));
                        setEditNote(item.note || '');
                        setEditOutOfStock(!!item.outOfStock);
                      }}
                      className="w-8 h-9 rounded-xl border border-gray-200 bg-[#F8F9FA] text-[#4B5563] hover:text-[#111827] flex items-center justify-center cursor-pointer"
                      title="Edit item"
                      aria-label="Edit item"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem?.(shop.id, item.id)}
                      className="w-8 h-9 rounded-xl border border-gray-200 bg-[#F8F9FA] text-[#EF4444] hover:bg-red-50 flex items-center justify-center cursor-pointer"
                      title="Delete item"
                      aria-label="Delete item"
                    >
                      <Trash2 size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenItemQr({
                          ...shop,
                          featuredItem: item.title,
                          price: item.price,
                        })
                      }
                      className="w-8 h-9 rounded-xl border border-gray-200 bg-[#F8F9FA] text-[#374151] hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                      title="Item QR Code"
                    >
                      <QrCode size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={item.outOfStock}
                      onClick={() => onPayItem(shop.chatId, item.price, item.title)}
                      className="min-h-[36px] px-2.5 rounded-xl bg-[#0F766E] hover:bg-[#0D655E] disabled:bg-gray-300 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Send size={11} />
                      <span>Pay</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
