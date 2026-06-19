import React, { useState, useEffect } from 'react';
import { TabId, AdminTabId, PlatformRole, DocumentItem, LeaveRequest, Employee, DocType, AppNotification } from './types';
import { 
  CURRENT_USER, 
  INITIAL_DOCUMENTS, 
  INITIAL_LEAVE_REQUESTS, 
  EMPLOYEES,
  INITIAL_NOTIFICATIONS
} from './mockData';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import DashboardView from './components/DashboardView';
import DocumentsView from './components/DocumentsView';
import LeaveView from './components/LeaveView';
import OrgView from './components/OrgView';
import ProfileView from './components/ProfileView';
import ContactModal from './components/ContactModal';
import OnboardingModal from './components/OnboardingModal';
import NotificationCenter from './components/NotificationCenter';
import SignatureModal from './components/SignatureModal';

// Importing admin-specific panels
import AdminSidebar from './components/AdminSidebar';
import AdminDashboard from './components/AdminDashboard';
import AdminDocuments from './components/AdminDocuments';
import AdminCollaborators from './components/AdminCollaborators';
import AdminDemandes, { AdminDemandeItem, INITIAL_DEMANDES } from './components/AdminDemandes';
import AdminConges from './components/AdminConges';
import AdminParametres from './components/AdminParametres';

import { 
  Info, 
  Download, 
  X, 
  CheckCircle, 
  FileText, 
  Sparkles,
  Lock,
  ArrowRight,
  ShieldAlert,
  Shield,
  Users
} from 'lucide-react';

export default function App() {
  // Authentication & login testability
  const [isAuthenticated, setIsAuthenticated] = useState(false); // set to false by default for role selection evaluation
  const [authError, setAuthError] = useState('');
  const [authUsername, setAuthUsername] = useState('alex.rivera@entreprise.com');
  const [authPassword, setAuthPassword] = useState('••••••••');
  
  // Dual-role selector state on signIn page
  const [loginRole, setLoginRole] = useState<PlatformRole>('Salarié');

  // Application main state parameters
  const [platformRole, setPlatformRole] = useState<PlatformRole>('Salarié');
  const [activeTab, setActiveTab] = useState<TabId>('accueil');
  const [adminTab, setAdminTab] = useState<AdminTabId>('dashboard');

  const [user, setUser] = useState(CURRENT_USER);
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [employees, setEmployees] = useState<Employee[]>(EMPLOYEES);
  const [demandes, setDemandes] = useState<AdminDemandeItem[]>(INITIAL_DEMANDES);

  // Notifications center state
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Global filters for Screen 2 (Mes Documents) which can be updated from different places
  const [docCategoryFilter, setDocCategoryFilter] = useState<DocType | 'Tous'>('Tous');
  const [docYearFilter, setDocYearFilter] = useState<string>('Tout');
  const [docSearchQuery, setDocSearchQuery] = useState<string>('');

  // Dark mode Selection State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark';
  });

  React.useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Onboarding first launch walkthrough state
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Electronic Signature Modal parameters
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [activeSigningDoc, setActiveSigningDoc] = useState<DocumentItem | null>(null);

  const handleOpenSignatureModal = (docInput: string | DocumentItem) => {
    let targetDoc: DocumentItem | undefined;
    if (typeof docInput === 'string') {
      targetDoc = documents.find(d => d.id === docInput);
    } else {
      targetDoc = docInput;
    }

    if (targetDoc) {
      setActiveSigningDoc(targetDoc);
      setIsSignatureModalOpen(true);
    } else {
      triggerToast("Erreur : document introuvable.");
    }
  };

  const handleSignComplete = (docId: string) => {
    // 1. Mark document as signed
    setDocuments(prev => prev.map(doc => doc.id === docId ? { ...doc, status: 'signe' as const } : doc));
    
    // 2. Mark any related "document à signer" or signature notification as read
    setNotifications(prev => prev.map(n => {
      if (n.action === 'sign') {
        return { ...n, status: 'read' as const };
      }
      return n;
    }));

    triggerToast("Document signé avec succès !");
  };

  useEffect(() => {
    if (isAuthenticated && platformRole === 'Salarié') {
      const isDone = localStorage.getItem('onboarding_done') === 'true';
      if (!isDone) {
        setShowOnboarding(true);
      }
    } else {
      setShowOnboarding(false);
    }
  }, [isAuthenticated, platformRole]);

  const handleUpdateAvatar = (url: string) => {
    setUser(prev => ({
      ...prev,
      avatarUrl: url
    }));
  };

  // Auxiliary overlays parameters
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [contactingEmployee, setContactingEmployee] = useState<Employee | null>(null);
  const [contactInitialType, setContactInitialType] = useState<'email' | 'chat'>('email');
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

  // Saved profile alterations
  const handleSaveUserInfo = (newInfo: {
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
  }) => {
    setUser((prev) => ({
      ...prev,
      ...newInfo,
    }));
  };

  // Add a new leave request workflow
  const handleAddLeaveRequest = (req: Omit<LeaveRequest, 'id' | 'submittedAt'>) => {
    const newRequest: LeaveRequest = {
      ...req,
      id: 'leave-' + Date.now(),
      submittedAt: new Date().toISOString().split('T')[0],
    };

    setLeaveRequests((prev) => [newRequest, ...prev]);
    // Also deduct remaining days for high-fidelity simulation
    setUser((prev) => ({
      ...prev,
      remainingDays: req.remainingDays,
    }));
    triggerToast(`Demande de congé du ${req.startDate} au ${req.endDate} soumise avec succès !`);
  };

  // Interactive download events
  const handleDownloadFile = (docName: string) => {
    triggerToast(`Téléchargement lancé : "${docName}" (simulation complète)`);
  };

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(notif => notif.id === id ? { ...notif, status: 'read' as const } : notif));
  };

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, status: 'read' as const })));
  };

  const handleDownloadAllZip = (filteredDocs: DocumentItem[]) => {
    triggerToast(
      `Archivage de ${filteredDocs.length} documents... Fichier "hr_documents_archive.zip" téléchargé.`
    );
  };

  const handlePreviewFile = (doc: DocumentItem) => {
    setPreviewDoc(doc);
  };

  const handleContactEmployee = (name: string, type: 'email' | 'chat') => {
    const found = employees.find(
      (e) => `${e.firstName} ${e.lastName}`.toLowerCase() === name.toLowerCase()
    );
    if (found) {
      setContactingEmployee(found);
      setContactInitialType(type);
    } else {
      triggerToast(
        type === 'email'
          ? `Ouverture de votre messagerie pour écrire à ${name}...`
          : `Ouverture d'un chat confidentiel et sécurisé avec ${name}...`
      );
    }
  };

  // Administrator specific state manipulators
  const handleAddEmployee = (newEmp: Employee) => {
    setEmployees(prev => [newEmp, ...prev]);
  };

  const handleUpdateEmployee = (updatedEmp: Employee) => {
    setEmployees(prev => prev.map(emp => emp.id === updatedEmp.id ? updatedEmp : emp));
  };

  const handleDeleteEmployee = (id: string) => {
    setEmployees(prev => prev.filter(emp => emp.id !== id));
  };

  const handleDeactivateEmployee = (id: string, reason: string) => {
    setEmployees(prev => prev.map(emp => {
      if (emp.id === id) {
        return {
          ...emp,
          accountStatus: 'Inactif' as const
        };
      }
      return emp;
    }));
  };

  const handleAddAdminDocument = (newDoc: DocumentItem) => {
    setDocuments(prev => [newDoc, ...prev]);
  };

  const handleAdjustLeaveDays = (employeeId: string, days: number, reason: string) => {
    // If referencing current logged in user (Alex Rivera), update their state balance
    if (employeeId === user.id) {
      setUser(prev => ({
        ...prev,
        remainingDays: Math.max(0, prev.remainingDays + days)
      }));
    }
    triggerToast(`Solde de congés ajusté de ${days > 0 ? '+' : ''}${days} jours.`);
  };

  const handleApproveLeave = (id: string) => {
    setLeaveRequests(prev => prev.map(req => {
      if (req.id === id) {
        return { ...req, status: 'Approuvé' as const };
      }
      return req;
    }));
    triggerToast("✓ Demande de congé acceptée.");
  };

  const handleRejectLeave = (id: string) => {
    setLeaveRequests(prev => prev.map(req => {
      if (req.id === id) {
        return { ...req, status: 'Refusée' as const };
      }
      return req;
    }));
    triggerToast("✓ Demande de congé refusée.");
  };

  const handleUpdateDocument = (updatedDoc: DocumentItem) => {
    setDocuments(prev => prev.map(doc => doc.id === updatedDoc.id ? updatedDoc : doc));
  };

  const handleDeleteMultipleDocuments = (ids: string[]) => {
    setDocuments(prev => prev.filter(doc => !ids.includes(doc.id)));
    triggerToast(`✓ ${ids.length} document(s) supprimé(s).`);
  };

  const handleAssignMultipleDocuments = (ids: string[], employeeIds: string[]) => {
    const matchedEmployee = employees.find(emp => employeeIds.includes(emp.id));
    if (!matchedEmployee) return;

    setDocuments(prev => prev.map(doc => {
      if (ids.includes(doc.id)) {
        return {
          ...doc,
          assignedToId: matchedEmployee.id,
          assignedToName: `${matchedEmployee.firstName} ${matchedEmployee.lastName}`,
          adminStatus: 'Transmis' as const
        };
      }
      return doc;
    }));
    triggerToast(`✓ Document(s) assignés avec succès à ${matchedEmployee.firstName} ${matchedEmployee.lastName}.`);
  };

  const handleArchiveMultipleDocuments = (ids: string[]) => {
    setDocuments(prev => prev.map(doc => {
      if (ids.includes(doc.id)) {
        return {
          ...doc,
          adminStatus: 'Archivé' as const
        };
      }
      return doc;
    }));
    triggerToast(`✓ ${ids.length} document(s) déplacés vers les archives.`);
  };

  // Login simulation handlers
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!authUsername.includes('@')) {
      setAuthError('Veuillez introduire une adresse email professionnelle valide.');
      return;
    }
    setPlatformRole(loginRole);
    setIsAuthenticated(true);
    triggerToast(
      loginRole === 'Administrateur' 
        ? "Connexion réussie en tant qu'administrateur. Bienvenue sur votre portail RH."
        : "Connexion réussie. Bienvenue dans votre Espace RH."
    );
  };

  return (
    <div className="min-h-screen bg-[#FFFDFD] text-[#080808] flex flex-col font-sans">
      {/* Toast Alert pop-up pipeline */}
      {toastMessage && (
        <div 
          className="fixed top-4 right-4 bg-[#080808] text-white px-4 py-3 rounded-lg z-50 text-xs font-mono flex items-center gap-2.5 transition-all"
          role="alert"
        >
          <CheckCircle className="w-4 h-4 text-[#E1F5EE]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {!isAuthenticated ? (
        /* Sign-in Portal screen with role-switcher cards */
        <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950">
          <div className="w-full max-w-lg bg-white border-[0.5px] border-[#E5E4E0] rounded-xl p-8 space-y-6 text-left dark:bg-[#18181b] dark:border-zinc-800">
            
            {/* Centered Logo and greetings */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-[#634FFF] flex items-center justify-center text-white font-serif font-bold text-2xl mx-auto">
                IE
              </div>
              <h2 className="font-serif font-bold text-2xl text-[#080808] dark:text-zinc-100">Interface entreprise</h2>
              <p className="text-xs text-[#080808]/60 font-mono uppercase tracking-wider">
                Bienvenue sur votre espace RH
              </p>
            </div>

            {authError && (
              <div className="p-3 bg-[#FFF1F2] border-[0.5px] border-[#E11D48]/30 rounded-lg text-xs text-[#E11D48] flex items-center gap-2 font-mono">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {/* Role selection Cards */}
            <div className="space-y-1.5 text-left">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Choisissez votre espace :</span>
              <div className="grid grid-cols-2 gap-3.5">
                {/* Salarié card selection */}
                <button
                  type="button"
                  onClick={() => setLoginRole('Salarié')}
                  className={`p-4 rounded-lg flex flex-col text-left transition-all cursor-pointer ${
                    loginRole === 'Salarié'
                      ? 'border-2 border-[#634FFF] bg-[#F0EEFF]'
                      : 'border-[0.5px] border-[#E5E4E0] bg-white hover:bg-neutral-50 dark:bg-zinc-900 dark:border-zinc-800'
                  }`}
                >
                  <Users className={`w-5 h-5 mb-2 ${loginRole === 'Salarié' ? 'text-[#634FFF]' : 'text-zinc-500'}`} />
                  <span className="text-xs font-bold text-zinc-850 dark:text-zinc-100 block">Salarié</span>
                  <p className="text-[10px] text-zinc-500 font-sans leading-tight mt-1">
                    Accédez à vos documents et demandes
                  </p>
                </button>

                {/* Administrateur card selection */}
                <button
                  type="button"
                  onClick={() => setLoginRole('Administrateur')}
                  className={`p-4 rounded-lg flex flex-col text-left transition-all cursor-pointer ${
                    loginRole === 'Administrateur'
                      ? 'border-2 border-[#634FFF] bg-[#F0EEFF]'
                      : 'border-[0.5px] border-[#E5E4E0] bg-white hover:bg-neutral-50 dark:bg-zinc-900 dark:border-zinc-800'
                  }`}
                >
                  <Shield className={`w-5 h-5 mb-2 ${loginRole === 'Administrateur' ? 'text-[#634FFF]' : 'text-zinc-500'}`} />
                  <span className="text-xs font-bold text-zinc-850 dark:text-zinc-100 block">Administrateur</span>
                  <p className="text-[10px] text-zinc-500 font-sans leading-tight mt-1">
                    Gérez les collaborateurs et les demandes
                  </p>
                </button>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="auth-email" className="text-xs font-mono text-[#080808]/60 uppercase tracking-widest">
                  Adresse email pro
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  placeholder="nom@entreprise.com"
                  className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none font-mono dark:bg-zinc-800 dark:border-zinc-700"
                  required
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="auth-pass" className="text-xs font-mono text-[#080808]/60 uppercase tracking-widest">
                  Mot de passe
                </label>
                <input
                  id="auth-pass"
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none font-mono dark:bg-zinc-800 dark:border-zinc-700"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#634FFF] text-white font-medium rounded-lg text-sm hover:bg-[#634FFF]/90 hover:scale-[1.01] transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Se connecter</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="text-center">
              <p className="text-[10px] text-[#080808]/40 font-mono leading-relaxed max-w-xs mx-auto">
                Cette session est régie par les chartes de confidentialité interne. Tout accès anormal fait l'objet d'audits systématiques.
              </p>
            </div>
          </div>
        </div>
      ) : platformRole === 'Administrateur' ? (
        /* Administrator Workspace Layout */
        <div className="flex-1 flex max-w-[1440px] mx-auto w-full text-[#080808] dark:text-zinc-100 font-sans">
          
          {/* Admin Sidebar Navigation */}
          <AdminSidebar
            currentTab={adminTab}
            onTabChange={setAdminTab}
            currentUser={{
              id: 'rh-admin',
              firstName: 'Équipe',
              lastName: 'RH',
              role: 'Administrateur',
              department: 'Ressources Humaines',
              email: 'rh@entreprise.com',
              phone: '+33 6 12 34 56 78',
              avatarUrl: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=150',
              entryDate: '2020-01-01',
              contractType: 'CDI',
              accountStatus: 'Actif',
              platformRole: 'Administrateur'
            }}
            onLogout={() => {
              setIsAuthenticated(false);
              triggerToast('Session déconnectée.');
            }}
            onSwitchToEmployeeView={() => {
              setPlatformRole('Salarié');
              triggerToast('Bascule en vue Salarié (mode test).');
            }}
          />

          {/* Admin Core Panels Area */}
          <main className="flex-1 flex flex-col min-w-0 bg-[#FFFDFD] dark:bg-[#09090B]">
            {adminTab === 'dashboard' && (
              <AdminDashboard
                employees={employees}
                documents={documents}
                leaveRequests={leaveRequests}
                demandes={demandes}
                onApproveLeave={handleApproveLeave}
                onRejectLeave={handleRejectLeave}
                onViewEmployeeDetail={(emp) => {
                  setAdminTab('collaborateurs');
                }}
                onNavigateToTab={(tabId) => {
                  setAdminTab(tabId as AdminTabId);
                }}
              />
            )}

            {adminTab === 'documents' && (
              <AdminDocuments
                employees={employees}
                documents={documents}
                onAddDocument={handleAddAdminDocument}
                onUpdateDocument={handleUpdateDocument}
                onDeleteDocument={(id) => {
                  setDocuments(prev => prev.filter(d => d.id !== id));
                  triggerToast('✓ Document supprimé définitivement.');
                }}
                onDeleteMultipleDocuments={handleDeleteMultipleDocuments}
                onAssignMultipleDocuments={handleAssignMultipleDocuments}
                onArchiveMultipleDocuments={handleArchiveMultipleDocuments}
                triggerGlobalToast={triggerToast}
              />
            )}

            {adminTab === 'collaborateurs' && (
              <AdminCollaborators
                employees={employees}
                documents={documents}
                leaveRequests={leaveRequests}
                onAddEmployee={handleAddEmployee}
                onUpdateEmployee={handleUpdateEmployee}
                onDeleteEmployee={handleDeleteEmployee}
                onDeactivateEmployee={handleDeactivateEmployee}
                onAddDocument={handleAddAdminDocument}
                onAdjustLeaveDays={handleAdjustLeaveDays}
                triggerGlobalToast={triggerToast}
              />
            )}

            {adminTab === 'demandes' && (
              <AdminDemandes
                employees={employees}
                triggerGlobalToast={triggerToast}
                demandes={demandes}
                setDemandes={setDemandes}
              />
            )}

            {adminTab === 'conges' && (
              <AdminConges
                employees={employees}
                leaveRequests={leaveRequests}
                onApproveLeave={handleApproveLeave}
                onRejectLeave={handleRejectLeave}
                onAddLeaveRequest={handleAddLeaveRequest}
                triggerGlobalToast={triggerToast}
              />
            )}

            {adminTab === 'parametres' && (
              <AdminParametres
                triggerGlobalToast={triggerToast}
              />
            )}
          </main>
        </div>
      ) : (
        /* Unified Workspace Framework for Salarié */
        <div className="flex-1 flex max-w-[1440px] mx-auto w-full">
          
          {/* Main Desktop Sidebar Navigation */}
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            user={user}
            onLogout={() => {
              setIsAuthenticated(false);
              triggerToast('Session déconnectée.');
            }}
            onSwitchToAdmin={() => {
              setPlatformRole('Administrateur');
              triggerToast('Bascule en vue Administrateur (mode test).');
            }}
          />

          {/* Right Area Vertical Wrapper */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Elegant Global Topbar on mobile & web */}
            <header className="h-14 md:h-16 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 bg-[#FFFFFF] dark:bg-zinc-900 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30 font-sans shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  className="md:hidden p-1 rounded-lg text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white"
                  aria-label="Ouvrir le menu"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-menu">
                    <line x1="4" x2="20" y1="12" y2="12"/>
                    <line x1="4" x2="20" y1="6" y2="6"/>
                    <line x1="4" x2="20" y1="18" y2="18"/>
                  </svg>
                </button>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-[#634FFF] text-white flex items-center justify-center font-serif font-bold text-sm">
                    IE
                  </div>
                  <span className="font-serif font-black text-sm md:text-base text-[#634FFF] tracking-tight">
                    Interface Entreprise
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Notification Bell with Dynamic Red Badge */}
                <button
                  onClick={() => setIsNotificationOpen(true)}
                  className="p-2 hover:bg-[#F8F7FF] dark:hover:bg-zinc-800 rounded-lg border-[0.5px] border-transparent hover:border-[#634FFF]/30 transition-colors relative cursor-pointer"
                  aria-label="Voir les notifications"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#634FFF] opacity-90">
                    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                  </svg>
                  {notifications.filter(n => n.status === 'unread').length > 0 && (
                    <span 
                      className="absolute top-1 right-1 w-4 h-4 bg-[#A32D2D] text-white text-[9px] font-mono font-bold rounded-full flex items-center justify-center leading-none border-[0.5px] border-white"
                      style={{ transform: 'translate(25%, -25%)' }}
                    >
                      {notifications.filter(n => n.status === 'unread').length}
                    </span>
                  )}
                </button>

                {/* Profile Avatar silhouette or user avatar */}
                <button 
                  onClick={() => setActiveTab('profil')}
                  className="w-8 h-8 rounded-full border-[0.5px] border-[#E5E4E0] dark:border-zinc-700 overflow-hidden hover:scale-105 active:scale-95 transition-all flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 cursor-pointer"
                  aria-label="Accéder au profil"
                >
                  <img
                    src={user.avatarUrl}
                    alt={`${user.firstName} ${user.lastName}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              </div>
            </header>

            {/* Core Content Area */}
            <main className="flex-1 min-w-0 px-4 md:px-8 py-6 pb-24 md:pb-6 overflow-y-auto">
              
              {activeTab === 'accueil' && (
                <DashboardView
                  user={user}
                  documents={documents}
                  setActiveTab={setActiveTab}
                  setDocCategoryFilter={setDocCategoryFilter}
                  setDocYearFilter={setDocYearFilter}
                  setDocSearchQuery={setDocSearchQuery}
                  onRequestLeave={() => setActiveTab('conges')}
                  onGenerateAttestation={() => {
                    setActiveTab('documents');
                    setDocCategoryFilter('Attestations');
                    setDocYearFilter('Tout');
                    setDocSearchQuery('');
                    triggerToast("Filtre activé sur vos attestations. Pour en générer une nouvelle, veuillez contacter le secrétariat administratif.");
                  }}
                  onUpdateProfile={() => setActiveTab('profil')}
                  onContactRH={() => {
                    setActiveTab('organigramme');
                    setDocSearchQuery('');
                    handleContactEmployee('Sarah Connor', 'chat');
                  }}
                  onDownloadFile={handleDownloadFile}
                  onPreviewFile={handlePreviewFile}
                  unreadNotificationsCount={notifications.filter(n => n.status === 'unread').length}
                />
              )}

              {activeTab === 'documents' && (
                <div className="space-y-6">
                  {/* Title Segment Screen 2 */}
                  <div className="flex flex-col space-y-1">
                    <h2 className="font-serif font-bold text-2xl text-[#080808]">Coffre-fort de documents</h2>
                    <p className="text-xs text-[#080808]/60 font-mono">Consultez en temps réel vos bulletins de paie, contrats de travail et attestations administratives.</p>
                  </div>

                  <DocumentsView
                    documents={documents}
                    categoryFilter={docCategoryFilter}
                    setCategoryFilter={setDocCategoryFilter}
                    yearFilter={docYearFilter}
                    setYearFilter={setDocYearFilter}
                    searchQuery={docSearchQuery}
                    setSearchQuery={setDocSearchQuery}
                    onPreviewFile={handlePreviewFile}
                    onDownloadFile={handleDownloadFile}
                    onDownloadAllZip={handleDownloadAllZip}
                    onContactRH={() => {
                      setActiveTab('organigramme');
                      setDocSearchQuery('');
                      handleContactEmployee('Sarah Connor', 'chat');
                    }}
                    onSignDocument={handleOpenSignatureModal}
                  />
                </div>
              )}

              {activeTab === 'conges' && (
                <div className="space-y-6">
                  {/* Title Segment Screen 3 */}
                  <div className="flex flex-col space-y-1">
                    <h2 className="font-serif font-bold text-2xl text-[#080808]">Gestion des congés</h2>
                    <p className="text-xs text-[#080808]/60 font-mono">Calculez vos dates d'absence et soumettez vos départs en congés d'un seul point d'entrée.</p>
                  </div>

                  <LeaveView
                    remainingDays={user.remainingDays}
                    managerName={user.managerName}
                    onAddLeaveRequest={handleAddLeaveRequest}
                    leaveRequests={leaveRequests}
                  />
                </div>
              )}

              {activeTab === 'organigramme' && (
                <OrgView
                  employees={employees}
                  onContactEmployee={handleContactEmployee}
                />
              )}

              {activeTab === 'profil' && (
                <ProfileView
                  user={user}
                  onSaveUserInfo={handleSaveUserInfo}
                  onLogout={() => {
                    setIsAuthenticated(false);
                    triggerToast('Session déconnectée.');
                  }}
                  isDarkMode={isDarkMode}
                  onToggleDarkMode={setIsDarkMode}
                  onRestartOnboarding={() => {
                    localStorage.removeItem('onboarding_done');
                    setShowOnboarding(true);
                  }}
                />
              )}

            </main>

            {/* Navigation mobile context bottom bar */}
            <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>
        </div>
      )}

      {/* High-fidelity responsive document previewer modal overlay */}
      {previewDoc && (
        <div 
          className="fixed inset-0 bg-[#080808]/40 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-2xl rounded-xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header toolbar banner */}
            <div className="bg-[#FBFBFA] border-b-[0.5px] border-[#E5E4E0] px-4 py-3.5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#634FFF]" />
                <span className="text-xs font-mono font-bold text-[#080808] uppercase truncate max-w-[340px]">
                  Prévisualisation : {previewDoc.name}
                </span>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1 text-[#080808]/60 hover:text-black hover:bg-[#E5E4E0]/40 rounded transition-colors"
                aria-label="Fermer la prévisualisation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Simulated letterhead paper content */}
            <div className="flex-1 overflow-y-auto p-8 bg-neutral-100 flex justify-center">
              <div className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-[21cm] min-h-[29.7cm] p-12 space-y-8 font-sans text-xs relative text-[#080808]">
                
                {/* Header brand corporate stamp */}
                <div className="flex justify-between border-b-[0.5px] border-[#E5E4E0] pb-6">
                  <div>
                    <p className="font-serif font-bold text-lg text-[#634FFF]">Interface entreprise S.A.</p>
                    <p className="font-mono text-[10px] text-[#080808]/60 mt-0.5">Ressources Humaines &amp; Conformité</p>
                  </div>
                  <div className="text-right font-mono text-[9px] text-[#080808]/50 space-y-0.5">
                    <p>RÉF: {previewDoc.id.toUpperCase()}-2026</p>
                    <p>DATE D'ÉDITION: {previewDoc.date}</p>
                    <p>STATUT: {previewDoc.status.toUpperCase()}</p>
                  </div>
                </div>

                {/* Subject sector */}
                <div className="space-y-2">
                  <p className="text-[10px] font-mono text-[#080808]/50 uppercase tracking-widest">DESTINATAIRE COLLABORATEUR</p>
                  <p className="text-sm font-bold text-[#080808]">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-xs text-[#080808]/60 font-mono">{user.email}</p>
                </div>

                {/* Narrative text block depending on file category */}
                <div className="space-y-4 pt-4 leading-relaxed text-[#080808]/80 text-[11px]">
                  <p className="font-serif font-bold text-[#080808] text-sm mb-2">
                    Objet : Transmission conforme de document d'entreprise
                  </p>
                  <p>
                    Nous vous prions de trouver ci-joint le document intitulé{' '}
                    <span className="font-medium text-[#634FFF]">"{previewDoc.name}"</span>, émis et archivé sous format légal par le secrétariat d'Interface Entreprise.
                  </p>
                  {previewDoc.type === 'Bulletins' ? (
                    <div className="p-4 bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded-lg font-mono space-y-2 text-[10px]">
                      <p className="font-bold text-xs font-sans text-[#080808] mb-1">RÉCAPITULATIF SALARIAL MENSUEL</p>
                      <p>PÉRIODE : Mai 2026</p>
                      <p>TOTAL BRUT : 4&nbsp;250,00 EUR</p>
                      <p>CHARGES SOCIALES : 910,20 EUR</p>
                      <p className="font-bold text-[#634FFF]">NET À PAYER : 3&nbsp;339,80 EUR</p>
                    </div>
                  ) : (
                    <p>
                      Ce document à valeur probatoire est conservé de manière inaltérable au sein de votre coffre-fort numérique personnel. Conformément à la réglementation RGPD, vous disposez d'un droit permanent de consultation et d'export de vos métadonnées administratives.
                    </p>
                  )}
                  <p className="pt-8">
                    Pour toute contestation ou demande de rectification, veuillez introduire une requête auprès de votre responsable hiérarchique :{' '}
                    <span className="font-bold text-[#080808]">{user.managerName}</span>.
                  </p>
                </div>

                {/* Real-time certified security stamp stamp */}
                <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end border-t-[0.5px] border-[#E5E4E0] pt-6">
                  <div>
                    <span className="text-[10px] font-mono text-[#080808]/50 uppercase tracking-widest block">Signature certifiée</span>
                    <span className="font-serif italic text-xs text-[#634FFF] mt-1 block">Ressources Humaines</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-mono text-[#080808]/40 block">Taille de l'archive : {previewDoc.size}</span>
                    <span className="text-[9px] font-mono text-[#080808]/40 block">Technologie : PDF crypté AES-256</span>
                  </div>
                </div>

              </div>
            </div>

            {/* Bottom toolbar footer */}
            <div className="bg-[#FBFBFA] border-t-[0.5px] border-[#E5E4E0] px-4 py-3 flex justify-between items-center shrink-0">
              <span className="text-[10px] font-mono text-[#080808]/50">
                Aperçu sécurisé • Ne pas divulguer
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="px-4 py-1.5 bg-white border-[0.5px] border-[#E5E4E0] rounded-lg text-xs"
                >
                  Fermer
                </button>
                <button
                  onClick={() => {
                    handleDownloadFile(previewDoc.name);
                    setPreviewDoc(null);
                  }}
                  className="px-4 py-1.5 bg-[#634FFF] text-white rounded-lg text-xs font-medium flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* High-fidelity Contact modal */}
      {contactingEmployee && (
        <ContactModal
          employee={contactingEmployee}
          initialType={contactInitialType}
          onClose={() => setContactingEmployee(null)}
          onSendFeedback={(msg) => triggerToast(msg)}
        />
      )}

      {/* Onboarding walk-through modal window */}
      {showOnboarding && (
        <OnboardingModal
          user={user}
          onClose={() => setShowOnboarding(false)}
          onUpdateAvatar={handleUpdateAvatar}
        />
      )}

      {/* Complete Notification Center sliding panel */}
      <NotificationCenter
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkNotificationAsRead}
        onMarkAllAsRead={handleMarkAllNotificationsAsRead}
        onDownloadFile={handleDownloadFile}
        triggerToast={triggerToast}
        onSignDocument={handleOpenSignatureModal}
      />

      {/* Signature Module Modal Flow */}
      {isSignatureModalOpen && activeSigningDoc && (
        <SignatureModal
          isOpen={isSignatureModalOpen}
          onClose={() => {
            setIsSignatureModalOpen(false);
            setActiveSigningDoc(null);
          }}
          documentItem={activeSigningDoc}
          onSignComplete={handleSignComplete}
          triggerToast={triggerToast}
        />
      )}

    </div>
  );
}
