import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Check, 
  Download, 
  FileSignature, 
  Bell, 
  FileText, 
  Calendar, 
  Settings, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDownloadFile: (fileName: string) => void;
  triggerToast: (msg: string) => void;
  onSignDocument?: (docId: string) => void;
}

export default function NotificationCenter({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDownloadFile,
  triggerToast,
  onSignDocument,
}: NotificationCenterProps) {
  const [activeTab, setActiveTab] = useState<'toutes' | 'non_lues' | 'documents' | 'conges' | 'systeme'>('toutes');
  
  // Signature Modal state
  const [signingNotification, setSigningNotification] = useState<AppNotification | null>(null);
  const [signerName, setSignerName] = useState('Alex Rivera');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSigned, setIsSigned] = useState(false);

  // Group notifications dynamically
  const getGroupDate = (dateStr: string) => {
    // Current static reference is 2026-06-18
    if (dateStr === '2026-06-18') return "Aujourd'hui";
    if (dateStr === '2026-06-17') return "Hier";
    return "Cette semaine";
  };

  // Filter notifications based on tab
  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === 'non_lues') return notif.status === 'unread';
    if (activeTab === 'documents') return notif.type === 'document';
    if (activeTab === 'conges') return notif.type === 'conges';
    if (activeTab === 'systeme') return notif.type === 'system';
    return true; // toutes
  });

  // Organize by group
  const groupNotifications = (list: AppNotification[]) => {
    const groups: { [key: string]: AppNotification[] } = {
      "Aujourd'hui": [],
      "Hier": [],
      "Cette semaine": []
    };
    list.forEach(notif => {
      const group = getGroupDate(notif.date);
      groups[group].push(notif);
    });
    return groups;
  };

  const grouped = groupNotifications(filteredNotifications);

  const getIcon = (type: string) => {
    switch (type) {
      case 'document':
        return <FileText className="w-4 h-4 text-[#634FFF]" />;
      case 'conges':
        return <Calendar className="w-4 h-4 text-[#0F6E56]" />;
      case 'system':
        return <Settings className="w-4 h-4 text-[#854F0B]" />;
      default:
        return <Bell className="w-4 h-4 text-[#634FFF]" />;
    }
  };

  const handleSignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted) {
      triggerToast("Veuillez accepter les conditions de signature électronique.");
      return;
    }
    if (!signerName.trim()) {
      triggerToast("Veuillez saisir votre nom complet.");
      return;
    }

    setIsSigned(true);
    setTimeout(() => {
      if (signingNotification) {
        onMarkAsRead(signingNotification.id);
        triggerToast(`Document "${signingNotification.title}" signé électroniquement avec succès.`);
      }
      setSigningNotification(null);
      setIsSigned(false);
    }, 1500);
  };

  return (
    <>
      {/* Sidebar Overlay and Background Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop Click Outside */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.25 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black z-40"
              onClick={onClose}
            />

            {/* Sliding Panel (360px wide) */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', ease: 'easeOut', duration: 0.3 }}
              className="fixed top-0 right-0 h-full w-[360px] bg-white dark:bg-zinc-950 border-l-[0.5px] border-[#E5E4E0] dark:border-zinc-800 shadow-2xl z-50 flex flex-col font-sans text-left"
            >
              {/* Top Header Selector */}
              <div className="p-4 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 flex justify-between items-center bg-[#FFFDFD] dark:bg-zinc-900 shrink-0">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#634FFF]" />
                  <h3 className="font-serif font-bold text-base text-[#080808] dark:text-zinc-100">
                    Centre de notifications
                  </h3>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg text-zinc-500 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  aria-label="Fermer le panneau"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Action Ribbon: Tout marquer comme lu */}
              <div className="px-4 py-2 bg-[#FBFBFA] dark:bg-zinc-900/50 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 flex justify-between items-center shrink-0">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider font-bold">
                  {notifications.filter(u => u.status === 'unread').length} non lues
                </span>
                <button
                  onClick={() => {
                    onMarkAllAsRead();
                    triggerToast("Toutes les notifications ont été marquées comme lues.");
                  }}
                  className="text-xs text-[#634FFF] hover:underline font-medium cursor-pointer"
                >
                  Tout marquer comme lu
                </button>
              </div>

              {/* Filter Tabs Ribbon */}
              <div className="px-3 py-2 bg-white dark:bg-zinc-950 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 flex gap-1 overflow-x-auto custom-scrollbar shrink-0">
                {[
                  { id: 'toutes', label: 'Toutes' },
                  { id: 'non_lues', label: 'Non lues' },
                  { id: 'documents', label: 'Documents' },
                  { id: 'conges', label: 'Congés' },
                  { id: 'systeme', label: 'Système' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-2.5 py-1 text-xs rounded-md whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-[#634FFF] font-medium font-sans'
                        : 'text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-sans'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Scrollable Notifications list content */}
              <div className="flex-1 overflow-y-auto custom-scrollbar bg-zinc-50/50 dark:bg-zinc-950/20 p-2 space-y-4">
                {filteredNotifications.length === 0 ? (
                  <div className="p-12 text-center flex flex-col items-center justify-center h-full">
                    <Bell className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mb-3" />
                    <p className="text-xs text-zinc-500 font-sans">Aucune notification disponible.</p>
                  </div>
                ) : (
                  (['Aujourd\'hui', 'Hier', 'Cette semaine'] as const).map((groupTitle) => {
                    const items = grouped[groupTitle];
                    if (items.length === 0) return null;
                    return (
                      <div key={groupTitle} className="space-y-1.5">
                        {/* Dynamic separator indicator */}
                        <div className="px-2 pt-1 font-mono text-[9px] tracking-widest text-[#080808]/40 dark:text-zinc-500 uppercase font-bold">
                          {groupTitle}
                        </div>
                        
                        <div className="space-y-1">
                          {items.map((notif) => {
                            const isUnread = notif.status === 'unread';
                            return (
                              <div
                                key={notif.id}
                                onClick={() => onMarkAsRead(notif.id)}
                                className={`group p-3 rounded-xl border-[0.5px] border-[#E5E4E0] dark:border-zinc-800 transition-all duration-200 relative text-left flex gap-3 cursor-pointer ${
                                  isUnread 
                                    ? 'bg-[#F8F7FF] dark:bg-[#18182d]' 
                                    : 'bg-[#FFFFFF] dark:bg-zinc-910'
                                }`}
                              >
                                {/* Left side blue dot for non-read notifications */}
                                {isUnread && (
                                  <span className="absolute left-2.5 top-4 w-2 h-2 rounded-full bg-[#634FFF]" />
                                )}

                                {/* Icon container */}
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border-[0.5px] ${
                                  isUnread 
                                    ? 'bg-white dark:bg-zinc-900 border-[#634FFF]/10' 
                                    : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-705'
                                }`}>
                                  {getIcon(notif.type)}
                                </div>

                                {/* Body content */}
                                <div className="flex-1 min-w-0 space-y-1">
                                  <div className="flex justify-between items-start">
                                    <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 pr-4 leading-snug">
                                      {notif.title}
                                    </h4>
                                    {/* Monospace Timestamp standard format */}
                                    <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500 shrink-0">
                                      {notif.date === '2026-06-18' ? 'Aujourd\'hui' : notif.date === '2026-06-17' ? 'Hier' : '15 juin'}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans">
                                    {notif.description}
                                  </p>

                                  {/* Render actionable interactive buttons */}
                                  {notif.action && (
                                    <div className="pt-2 flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                                      {notif.action === 'download' && (
                                        <button
                                          onClick={() => {
                                            onDownloadFile(notif.attachmentName || 'document.pdf');
                                            onMarkAsRead(notif.id);
                                          }}
                                          className="px-2.5 py-1 bg-white hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 border-[0.5px] border-zinc-200 dark:border-zinc-700 rounded-lg text-[10px] font-sans font-medium text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                                        >
                                          <Download className="w-3 h-3" />
                                          <span>Télécharger</span>
                                        </button>
                                      )}
                                      {notif.action === 'sign' && (
                                        <button
                                          onClick={() => {
                                            onMarkAsRead(notif.id);
                                            onSignDocument?.('doc-1');
                                            onClose();
                                          }}
                                          className="px-2.5 py-1 bg-[#634FFF] hover:bg-[#634FFF]/90 text-white rounded-lg text-[10px] font-sans font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                                        >
                                          <FileSignature className="w-3 h-3" />
                                          <span>Signer maintenant</span>
                                        </button>
                                      )}
                                      {notif.action === 'update' && (
                                        <button
                                          onClick={() => {
                                            triggerToast("Mise à jour lancée pour votre profil (RIB)...");
                                            onMarkAsRead(notif.id);
                                          }}
                                          className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-900 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-white rounded-lg text-[10px] font-sans font-medium transition-colors cursor-pointer"
                                        >
                                          <span>Mettre à jour</span>
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
