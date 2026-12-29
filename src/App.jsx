import React, { useState, useEffect } from 'react';
import { MessageCircle, Wallet, Store, User } from 'lucide-react';
import {
  PAYMENT_RAILS,
  INITIAL_CHATS,
  INITIAL_TRANSACTIONS,
  MARKET_SELLERS,
} from './data/mockData';
import { OfflineBanner } from './components/Common';
import Onboarding from './components/Onboarding';
import ChatsTab from './components/ChatsTab';
import PayTab from './components/PayTab';
import MarketTab from './components/MarketTab';
import ProfileTab from './components/ProfileTab';
import ChatThread from './components/ChatThread';
import PaymentSheet from './components/PaymentSheet';
import ReceiptModal from './components/ReceiptModal';
import CreateShopModal from './components/CreateShopModal';
import CreateGroupModal from './components/CreateGroupModal';
import ShopQrModal from './components/ShopQrModal';
import ShopCatalogModal from './components/ShopCatalogModal';
import ImageZoomModal from './components/ImageZoomModal';
import MarketPayWarningModal from './components/MarketPayWarningModal';
import PayHubActionModal from './components/PayHubActionModal';
import NewChatModal from './components/NewChatModal';
import PinLockModal from './components/PinLockModal';
import GroupCollectionModal from './components/GroupCollectionModal';
import SusuModal from './components/SusuModal';

function usePersistentState(key, defaultValue) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(`bila_v1_${key}`);
      return raw !== null ? JSON.parse(raw) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(`bila_v1_${key}`, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, state]);

  return [state, setState];
}

const TABS = [
  { id: 'chats', label: 'Chats', icon: MessageCircle },
  { id: 'pay', label: 'Pay', icon: Wallet },
  { id: 'market', label: 'Market', icon: Store },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function App() {
  const [onboarded, setOnboarded] = usePersistentState('onboarded', false);
  const [user, setUser] = usePersistentState('user', {
    name: 'Ama Serwaa',
    phone: '+233 24 412 4821',
    primaryRail: 'MTN MoMo',
    avatar: null,
  });

  const [activeTab, setActiveTab] = useState('chats');
  const [activeChatId, setActiveChatId] = useState(null);
  const [chats, setChats] = usePersistentState('chats', INITIAL_CHATS);
  const [sellers, setSellers] = usePersistentState('sellers', MARKET_SELLERS);
  const [rails, setRails] = usePersistentState('rails', PAYMENT_RAILS);
  const [transactions, setTransactions] = usePersistentState(
    'transactions',
    INITIAL_TRANSACTIONS
  );
  const [isOffline, setIsOffline] = useState(false);

  const [pinLockEnabled, setPinLockEnabled] = usePersistentState(
    'pinLockEnabled',
    true
  );
  const [appPin, setAppPin] = usePersistentState('appPin', '1234');
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [showPinGate, setShowPinGate] = useState(false);

  const [paySheetState, setPaySheetState] = useState(null); // { chatId, amount, note, messageId }
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [createShopOpen, setCreateShopOpen] = useState(false);
  const [createGroupForChat, setCreateGroupForChat] = useState(null);
  const [activeShopQr, setActiveShopQr] = useState(null);
  const [activeCatalogState, setActiveCatalogState] = useState(null); // { shopId, initialShowAdd }
  const [zoomedItemState, setZoomedItemState] = useState(null); // { item, shop }
  const [marketPayWarning, setMarketPayWarning] = useState(null); // { shop, amount, itemTitle }
  const [payHubActionMode, setPayHubActionMode] = useState(null); // 'send' | 'request' | 'qr'
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [collectionForGroup, setCollectionForGroup] = useState(null);
  const [susuForGroup, setSusuForGroup] = useState(null);

  const activeChat = chats.find((c) => c.id === activeChatId) || null;
  const totalUnread = chats.reduce((sum, c) => sum + c.unreadCount, 0);

  const handleOpenChat = (chatId) => {
    setActiveChatId(chatId);
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
    );
  };

  const handleSendMessage = (chatId, msg) => {
    const newMsg =
      msg.sender === 'me' && !msg.status
        ? { ...msg, status: isOffline ? 'sent' : 'delivered' }
        : msg;
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              lastTimestamp: 'Just now',
              messages: [...c.messages, newMsg],
            }
          : c
      )
    );
  };

  const handleToggleReaction = (chatId, messageId, emoji) => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== chatId) return c;
        return {
          ...c,
          messages: c.messages.map((m) => {
            if (m.id !== messageId) return m;
            const current = m.reactions || [];
            const exists = current.includes(emoji);
            return {
              ...m,
              reactions: exists
                ? current.filter((e) => e !== emoji)
                : [...current, emoji],
            };
          }),
        };
      })
    );
  };

  const handleSetDisappearing = (chatId, timerLabel) => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== chatId) return c;
        return {
          ...c,
          disappearingTimer: timerLabel,
          messages: [
            ...c.messages,
            {
              id: `sys-${Date.now()}`,
              sender: 'system',
              type: 'system',
              text:
                timerLabel === 'Off'
                  ? 'You turned off disappearing messages.'
                  : `Disappearing messages set to ${timerLabel}. New messages will auto-delete.`,
              timestamp: 'Just now',
            },
          ],
        };
      })
    );
  };

  const handleOpenViewOnce = (chatId, messageId) => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== chatId) return c;
        return {
          ...c,
          messages: c.messages.map((m) =>
            m.id === messageId ? { ...m, opened: true } : m
          ),
        };
      })
    );
  };

  const handleTogglePinChat = (chatId) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, pinned: !c.pinned } : c))
    );
  };

  const handleUpdateGroupInfo = (chatId, patch) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, ...patch } : c))
    );
  };

  const handleStartChatWithNewNumber = ({ phone, name }) => {
    const newId = `chat-${Date.now()}`;
    const initials = name
      .replace(/[^a-zA-Z0-9 ]/g, '')
      .trim()
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newChat = {
      id: newId,
      name,
      resolvedName: name.toUpperCase(),
      phone,
      rail: 'MTN MoMo',
      accountMask: `•••• ${phone.slice(-4) || '0000'}`,
      avatarInitials: initials || 'BU',
      avatarColor: '#0F766E',
      verified: false,
      isGroup: false,
      unreadCount: 0,
      lastTimestamp: 'Just now',
      paymentStatus: 'none',
      paymentAmount: 0,
      country: phone.startsWith('+234') ? 'NG' : 'GH',
      messages: [
        {
          id: `sys-${Date.now()}`,
          sender: 'system',
          type: 'system',
          text: `Connected with ${phone} on Bila. Messages and payments are secured.`,
          timestamp: 'Just now',
        },
      ],
    };

    setChats((prev) => [newChat, ...prev]);
    setNewChatOpen(false);
    setActiveChatId(newId);
  };

  const handlePaymentConfirmed = ({ amount, fee, note, rail }) => {
    if (!paySheetState) return;
    const { chatId, messageId } = paySheetState;
    const targetChat = chats.find((c) => c.id === chatId);
    if (!targetChat) return;

    const txId = `#TX${Math.floor(9400 + Math.random() * 599)}`;
    const timestamp = 'Just now';

    // 1. Update chat messages (mark product paid + insert Verified Receipt bubble)
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== chatId) return c;
        const updatedMessages = c.messages.map((m) => {
          if (!messageId || m.id !== messageId) return m;
          if (m.type === 'collection') {
            return {
              ...m,
              paid: true,
              contributors: (m.contributors || []).map((contrib) =>
                contrib.isMe ? { ...contrib, paid: true } : contrib
              ),
            };
          }
          if (m.type === 'susu') {
            return {
              ...m,
              paid: true,
              members: (m.members || []).map((mem) =>
                mem.isMe ? { ...mem, paid: true } : mem
              ),
            };
          }
          return { ...m, paid: true };
        });
        return {
          ...c,
          paymentStatus: 'paid',
          paymentAmount: amount,
          lastTimestamp: timestamp,
          messages: [
            ...updatedMessages,
            {
              id: `rcpt-${Date.now()}`,
              sender: 'system',
              type: 'receipt',
              txId,
              amount,
              recipient: c.name,
              rail,
              timestamp: 'Today, Just now',
            },
          ],
        };
      })
    );

    // 2. Add to Pay Hub Transaction History
    setTransactions((prev) => [
      {
        id: txId,
        type: 'sent',
        counterparty: targetChat.name,
        resolvedName: targetChat.resolvedName,
        rail,
        amount,
        fee,
        status: 'completed',
        timestamp: 'Today, Just now',
        note,
      },
      ...prev,
    ]);

    setPaySheetState(null);
  };

  const handleToggleRail = (railId) => {
    setRails((prev) =>
      prev.map((r) => (r.id === railId ? { ...r, linked: !r.linked } : r))
    );
  };

  const handleCreateShop = ({
    name,
    category,
    location,
    rail,
    requestKyc,
  }) => {
    const idSlug = `shop-${Date.now()}`;
    const initials = name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newSeller = {
      id: idSlug,
      chatId: idSlug,
      name,
      phone: user.phone,
      isBilaUser: true,
      isOwner: true,
      category,
      location,
      verified: requestKyc,
      rail,
      featuredItem: '',
      price: 0,
      items: [],
      rating: '5.0',
      initials: initials || 'MS',
      color: '#0F766E',
    };

    const newChat = {
      id: idSlug,
      name,
      resolvedName: user.name.toUpperCase(),
      phone: user.phone,
      rail,
      accountMask: '•••• 4821',
      avatarInitials: initials || 'MS',
      avatarColor: '#0F766E',
      verified: requestKyc,
      isGroup: false,
      unreadCount: 0,
      lastTimestamp: 'Just now',
      paymentStatus: 'none',
      paymentAmount: 0,
      country: 'GH',
      messages: [
        {
          id: `sys-${Date.now()}`,
          sender: 'system',
          type: 'system',
          text: `${name} is open on Bila Market. Add items to your catalog or pay via Shop QR.`,
          timestamp: 'Just now',
        },
      ],
    };

    setSellers((prev) => [newSeller, ...prev]);
    setChats((prev) => [newChat, ...prev]);
    setCreateShopOpen(false);
    setActiveTab('market');
    setActiveShopQr(newSeller);
  };

  const handleAddShopItem = (shopId, newItem) => {
    setSellers((prev) =>
      prev.map((s) => {
        if (s.id !== shopId) return s;
        const existing = s.items || [];
        return {
          ...s,
          items: [newItem, ...existing],
        };
      })
    );
  };

  const handleUpdateShopItem = (shopId, itemId, patch) => {
    setSellers((prev) =>
      prev.map((s) => {
        if (s.id !== shopId) return s;
        return {
          ...s,
          items: (s.items || []).map((it) =>
            it.id === itemId ? { ...it, ...patch } : it
          ),
        };
      })
    );
  };

  const handleDeleteShopItem = (shopId, itemId) => {
    setSellers((prev) =>
      prev.map((s) => {
        if (s.id !== shopId) return s;
        return {
          ...s,
          items: (s.items || []).filter((it) => it.id !== itemId),
        };
      })
    );
  };

  const handleCreateGroup = ({
    name,
    members,
    rail,
    requestAmount,
    frequency,
    endDate,
  }) => {
    const groupId = `grp-${Date.now()}`;
    const initials = name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const memberNames = members.map((m) => m.name.split(' ')[0]).join(', ');
    const messages = [
      {
        id: `sys-${Date.now()}`,
        sender: 'system',
        type: 'system',
        text: `You created "${name}" with ${memberNames}`,
        timestamp: 'Just now',
      },
    ];

    if (requestAmount > 0) {
      messages.push({
        id: `col-${Date.now() + 1}`,
        sender: 'me',
        type: 'collection',
        title: `${name} Contribution`,
        subtitle: `${frequency || 'Weekly'} • Ends ${endDate || 'TBD'}`,
        frequency: frequency || 'Weekly',
        endDate: endDate || '',
        amount: requestAmount,
        paid: false,
        contributors: [
          { name: `${user.name} (You)`, paid: false, isMe: true },
          ...members.map((m) => ({ name: m.name, paid: false })),
        ],
        timestamp: 'Just now',
      });
    }

    const newGroup = {
      id: groupId,
      name,
      resolvedName: name.toUpperCase(),
      phone: `Group · ${members.length + 1} members`,
      rail: rail || 'MTN MoMo',
      accountMask: '•••• 9012',
      avatarInitials: initials || 'GR',
      avatarColor: '#0369A1',
      verified: true,
      isGroup: true,
      unreadCount: 0,
      lastTimestamp: 'Just now',
      paymentStatus: requestAmount > 0 ? 'pending' : 'none',
      paymentAmount: requestAmount,
      country: 'GH',
      messages,
    };

    setChats((prev) => [newGroup, ...prev]);
    setCreateGroupForChat(null);
    setActiveTab('chats');
    setActiveChatId(groupId);
  };

  const handleQuickSendFromHub = () => {
    setPayHubActionMode('send');
  };

  const handlePayHubSendComplete = ({
    chatId,
    recipientName,
    resolvedName,
    rail,
    amount,
    note,
  }) => {
    const txId = `#TX${Math.floor(9400 + Math.random() * 599)}`;
    if (chatId) {
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? {
                ...c,
                paymentStatus: 'paid',
                paymentAmount: amount,
                lastTimestamp: 'Just now',
                messages: [
                  ...c.messages,
                  {
                    id: `rcpt-${Date.now()}`,
                    sender: 'system',
                    type: 'receipt',
                    txId,
                    amount,
                    recipient: c.name,
                    rail,
                    timestamp: 'Today, Just now',
                  },
                ],
              }
            : c
        )
      );
    }

    setTransactions((prev) => [
      {
        id: txId,
        type: 'sent',
        counterparty: recipientName,
        resolvedName,
        rail,
        amount,
        fee: 0,
        status: 'completed',
        timestamp: 'Today, Just now',
        note,
      },
      ...prev,
    ]);
    setPayHubActionMode(null);
  };

  const handlePayHubRequestComplete = ({
    chatId,
    fromName,
    resolvedName,
    rail,
    amount,
    note,
  }) => {
    const txId = `#REQ${Math.floor(400 + Math.random() * 599)}`;
    if (chatId) {
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? {
                ...c,
                paymentStatus: 'pending',
                paymentAmount: amount,
                lastTimestamp: 'Just now',
                messages: [
                  ...c.messages,
                  {
                    id: `req-${Date.now()}`,
                    sender: 'me',
                    type: 'request',
                    title: note,
                    subtitle: `Requested from ${c.name}`,
                    amount,
                    paid: false,
                    timestamp: 'Just now',
                  },
                ],
              }
            : c
        )
      );
    }

    setTransactions((prev) => [
      {
        id: txId,
        type: 'received',
        counterparty: fromName,
        resolvedName,
        rail,
        amount,
        fee: 0,
        status: 'pending',
        timestamp: 'Today, Just now',
        note: `Requested: ${note}`,
      },
      ...prev,
    ]);
    setPayHubActionMode(null);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-[#F8FAFC] via-[#F1F5F9] to-[#ECFDF5]/60 flex justify-center">
      <div className="relative w-full max-w-[480px] h-[100dvh] bg-white sm:border-x sm:border-gray-200/80 sm:shadow-xl overflow-hidden flex flex-col">
        {!onboarded ? (
          <Onboarding
            onComplete={(profile) => {
              const { pin, ...userProfile } = profile;
              setUser(userProfile);
              if (pin) setAppPin(pin);
              setPinUnlocked(false);
              setOnboarded(true);
            }}
          />
        ) : (
          <>
            <OfflineBanner
              isOffline={isOffline}
              onToggleOnline={() => setIsOffline(false)}
            />

            {/* Main Viewport */}
            <main className="flex-1 min-h-0 relative overflow-hidden">
              {activeChat ? (
                <ChatThread
                  chat={activeChat}
                  allChats={chats}
                  isOffline={isOffline}
                  onBack={() => setActiveChatId(null)}
                  onSendMessage={handleSendMessage}
                  onOpenPaySheet={({ amount, note, messageId }) =>
                    setPaySheetState({
                      chatId: activeChat.id,
                      amount,
                      note,
                      messageId,
                    })
                  }
                  onViewReceipt={(tx) => setActiveReceipt(tx)}
                  onCreateGroupFromChat={(c) => setCreateGroupForChat(c)}
                  onStartGroupCollection={(g) => setCollectionForGroup(g)}
                  onStartGroupSusu={(g) => setSusuForGroup(g)}
                  onToggleReaction={handleToggleReaction}
                  onSetDisappearing={handleSetDisappearing}
                  onOpenViewOnce={handleOpenViewOnce}
                  onTogglePinChat={handleTogglePinChat}
                  onUpdateGroupInfo={handleUpdateGroupInfo}
                />
              ) : (
                <>
                  {activeTab === 'chats' && (
                    <ChatsTab
                      chats={chats}
                      onOpenChat={handleOpenChat}
                      onTogglePinChat={handleTogglePinChat}
                      onQuickSendMoney={handleQuickSendFromHub}
                      onNewChat={() => setNewChatOpen(true)}
                      onCreateGroup={() =>
                        setCreateGroupForChat(
                          chats.find((c) => !c.isGroup) || chats[0]
                        )
                      }
                    />
                  )}
                  {activeTab === 'pay' && (
                    <PayTab
                      rails={rails}
                      transactions={transactions}
                      isOffline={isOffline}
                      onSelectTransaction={(tx) => setActiveReceipt(tx)}
                      onOpenAction={(mode) => setPayHubActionMode(mode)}
                      onLinkRail={() => setActiveTab('profile')}
                    />
                  )}
                  {activeTab === 'market' && (
                    <MarketTab
                      sellers={sellers}
                      onOpenCreateShop={() => setCreateShopOpen(true)}
                      onOpenShopQr={(seller) => setActiveShopQr(seller)}
                      onOpenCatalog={(seller, showAdd) =>
                        setActiveCatalogState({
                          shopId: seller.id,
                          initialShowAdd: showAdd,
                        })
                      }
                      onZoomItem={(item, shop) =>
                        setZoomedItemState({ item, shop })
                      }
                      onOpenChat={(chatId) => {
                        setActiveTab('chats');
                        handleOpenChat(chatId);
                      }}
                      onPaySeller={(chatId, price, item) => {
                        const shop = sellers.find((s) => s.chatId === chatId);
                        setMarketPayWarning({
                          shop,
                          amount: price,
                          itemTitle: item,
                        });
                      }}
                    />
                  )}
                  {activeTab === 'profile' && (
                    <ProfileTab
                      user={user}
                      rails={rails}
                      appPin={appPin}
                      pinLockEnabled={pinLockEnabled}
                      onTogglePinLock={() => {
                        setPinLockEnabled((v) => !v);
                        setPinUnlocked(false);
                      }}
                      onChangePin={(newPin) => {
                        setAppPin(newPin);
                        setPinUnlocked(false);
                      }}
                      onUpdateUser={(patch) =>
                        setUser((prev) => ({ ...prev, ...patch }))
                      }
                      onToggleRail={handleToggleRail}
                      isOffline={isOffline}
                      onToggleOffline={() => setIsOffline((v) => !v)}
                      onOpenCreateShop={() => setCreateShopOpen(true)}
                      onOpenMyQr={() => setPayHubActionMode('qr')}
                      onResetOnboarding={() => {
                        setActiveChatId(null);
                        setOnboarded(false);
                      }}
                    />
                  )}
                </>
              )}
            </main>

            {/* 4-Tab Bottom Navigation Bar (hidden when inside a chat thread) */}
            {!activeChat && (
              <nav className="min-h-[66px] pb-[env(safe-area-inset-bottom)] bg-white/95 backdrop-blur-md border-t border-gray-200/80 grid grid-cols-4 shrink-0 px-2">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        if (tab.id === 'pay' && pinLockEnabled && !pinUnlocked) {
                          setShowPinGate(true);
                          return;
                        }
                        setActiveTab(tab.id);
                      }}
                      className={`relative flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
                        active ? 'text-[#0F766E]' : 'text-[#6B7280] hover:text-[#111827]'
                      }`}
                    >
                      <div
                        className={`relative px-3.5 py-1 rounded-full transition-colors ${
                          active ? 'bg-[#F0FDFA]' : 'bg-transparent'
                        }`}
                      >
                        <Icon size={20} strokeWidth={active ? 2.4 : 2} />
                        {tab.id === 'chats' && totalUnread > 0 && (
                          <span className="absolute -top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#0F766E] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                            {totalUnread}
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[11px] ${
                          active ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </nav>
            )}

            {/* In-Chat Payment Bottom Sheet */}
            {paySheetState && activeChat && (
              <PaymentSheet
                chat={activeChat}
                rails={rails}
                initialAmount={paySheetState.amount}
                initialNote={paySheetState.note}
                onClose={() => setPaySheetState(null)}
                onPaymentConfirmed={handlePaymentConfirmed}
              />
            )}

            {/* Shareable Digital Receipt Modal */}
            {activeReceipt && (
              <ReceiptModal
                transaction={activeReceipt}
                onClose={() => setActiveReceipt(null)}
              />
            )}

            {/* Open a Market Shop Modal */}
            {createShopOpen && (
              <CreateShopModal
                user={user}
                rails={rails}
                ownedShopCount={sellers.filter((s) => s.isOwner).length}
                onClose={() => setCreateShopOpen(false)}
                onCreateShop={handleCreateShop}
              />
            )}

            {/* Create Group from 1-on-1 Chat Modal */}
            {createGroupForChat && (
              <CreateGroupModal
                initialContact={createGroupForChat}
                allChats={chats}
                onClose={() => setCreateGroupForChat(null)}
                onCreateGroup={handleCreateGroup}
              />
            )}

            {/* Shop QR Poster & Scan-to-Pay Modal */}
            {activeShopQr && (
              <ShopQrModal
                shop={activeShopQr}
                onClose={() => setActiveShopQr(null)}
                onSimulateScanPay={(chatId, amount, note) => {
                  setActiveShopQr(null);
                  setActiveTab('chats');
                  handleOpenChat(chatId);
                  setPaySheetState({
                    chatId,
                    amount,
                    note,
                  });
                }}
              />
            )}

            {/* Shop Catalog & Add Item Modal */}
            {activeCatalogState && (
              <ShopCatalogModal
                shop={sellers.find((s) => s.id === activeCatalogState.shopId)}
                initialShowAdd={activeCatalogState.initialShowAdd}
                onClose={() => setActiveCatalogState(null)}
                onAddItem={handleAddShopItem}
                onUpdateItem={handleUpdateShopItem}
                onDeleteItem={handleDeleteShopItem}
                onPayItem={(chatId, price, itemTitle) => {
                  const shop = sellers.find((s) => s.chatId === chatId);
                  setActiveCatalogState(null);
                  setMarketPayWarning({
                    shop,
                    amount: price,
                    itemTitle,
                  });
                }}
                onOpenItemQr={(shopWithItem) => {
                  setActiveCatalogState(null);
                  setActiveShopQr(shopWithItem);
                }}
                onZoomItem={(item, shop) =>
                  setZoomedItemState({ item, shop })
                }
              />
            )}

            {/* Full-Screen Item Picture Zoom Lightbox */}
            {zoomedItemState && (
              <ImageZoomModal
                item={zoomedItemState.item}
                shopName={zoomedItemState.shop?.name}
                onClose={() => setZoomedItemState(null)}
                onPay={() => {
                  const { item, shop } = zoomedItemState;
                  setZoomedItemState(null);
                  setActiveCatalogState(null);
                  if (shop) {
                    setMarketPayWarning({
                      shop,
                      amount: item.price,
                      itemTitle: item.title,
                    });
                  }
                }}
              />
            )}

            {/* Anti-Fraud Verify Shop Warning Modal before Market Payment */}
            {marketPayWarning && (
              <MarketPayWarningModal
                shop={marketPayWarning.shop}
                amount={marketPayWarning.amount}
                itemTitle={marketPayWarning.itemTitle}
                onCancel={() => setMarketPayWarning(null)}
                onChatFirst={() => {
                  const chatId = marketPayWarning.shop?.chatId;
                  setMarketPayWarning(null);
                  if (chatId) {
                    setActiveTab('chats');
                    handleOpenChat(chatId);
                  }
                }}
                onConfirmProceed={() => {
                  const { shop, amount, itemTitle } = marketPayWarning;
                  setMarketPayWarning(null);
                  if (shop?.chatId) {
                    setActiveTab('chats');
                    handleOpenChat(shop.chatId);
                    setPaySheetState({
                      chatId: shop.chatId,
                      amount,
                      note: itemTitle,
                    });
                  }
                }}
              />
            )}
            {/* Pay Hub Send / Request / Scan QR Modal */}
            {payHubActionMode && (
              <PayHubActionModal
                mode={payHubActionMode}
                user={user}
                chats={chats}
                rails={rails}
                onClose={() => setPayHubActionMode(null)}
                onCompleteSend={handlePayHubSendComplete}
                onCompleteRequest={handlePayHubRequestComplete}
              />
            )}

            {/* New 1-on-1 Chat / Connect by Phone Number Modal */}
            {newChatOpen && (
              <NewChatModal
                chats={chats}
                marketSellers={sellers}
                onClose={() => setNewChatOpen(false)}
                onStartChatWithExisting={(chatId) => {
                  setNewChatOpen(false);
                  handleOpenChat(chatId);
                }}
                onStartChatWithNewNumber={handleStartChatWithNewNumber}
              />
            )}

            {/* 4-Digit App PIN Lock Gate for Pay Hub */}
            {showPinGate && (
              <PinLockModal
                expectedPin={appPin}
                onUnlock={() => {
                  setPinUnlocked(true);
                  setShowPinGate(false);
                  setActiveTab('pay');
                }}
                onCancel={() => setShowPinGate(false)}
              />
            )}

            {/* Start New Group Collection Modal */}
            {collectionForGroup && (
              <GroupCollectionModal
                groupName={collectionForGroup.name}
                onClose={() => setCollectionForGroup(null)}
                onCreateCollection={({ title, amount, frequency, endDate, dueNote }) => {
                  const newCollection = {
                    id: `col-${Date.now()}`,
                    sender: 'me',
                    type: 'collection',
                    title,
                    subtitle: dueNote,
                    frequency,
                    endDate,
                    amount,
                    paid: false,
                    contributors: [
                      { name: `${user.name} (You)`, paid: false, isMe: true },
                      { name: 'Kofi Mensah', paid: false },
                      { name: 'Kwame Mensah', paid: false },
                      { name: 'Adwoa Boateng', paid: false },
                    ],
                    timestamp: 'Just now',
                  };
                  setChats((prev) =>
                    prev.map((c) =>
                      c.id === collectionForGroup.id
                        ? {
                            ...c,
                            paymentStatus: 'pending',
                            paymentAmount: amount,
                            lastTimestamp: 'Just now',
                            messages: [...c.messages, newCollection],
                          }
                        : c
                    )
                  );
                  setCollectionForGroup(null);
                }}
              />
            )}

            {/* Start Group Susu Modal */}
            {susuForGroup && (
              <SusuModal
                groupName={susuForGroup.name}
                userName={user.name}
                onClose={() => setSusuForGroup(null)}
                onCreateSusu={({ title, amount, frequency, endDate, members }) => {
                  const newSusu = {
                    id: `susu-${Date.now()}`,
                    sender: 'me',
                    type: 'susu',
                    title,
                    frequency,
                    endDate,
                    currentRound: 1,
                    amount,
                    paid: false,
                    members,
                    timestamp: 'Just now',
                  };
                  setChats((prev) =>
                    prev.map((c) =>
                      c.id === susuForGroup.id
                        ? {
                            ...c,
                            paymentStatus: 'pending',
                            paymentAmount: amount,
                            lastTimestamp: 'Just now',
                            messages: [...c.messages, newSusu],
                          }
                        : c
                    )
                  );
                  setSusuForGroup(null);
                }}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
