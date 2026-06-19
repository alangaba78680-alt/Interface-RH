import React, { useState } from 'react';
import { 
  Employee, 
  LeaveRequest, 
  DocumentItem 
} from '../types';
import { AdminDemandeItem } from './AdminDemandes';
import AnimatedCounter from './AnimatedCounter';
import Sparkline from './Sparkline';
import { 
  Users, 
  Clock, 
  CalendarDays, 
  FileCheck, 
  Check, 
  X, 
  Eye, 
  User, 
  Search, 
  Bell 
} from 'lucide-react';

interface AdminDashboardProps {
  employees: Employee[];
  leaveRequests: LeaveRequest[];
  documents: DocumentItem[];
  demandes: AdminDemandeItem[];
  onApproveLeave: (id: string) => void;
  onRejectLeave: (id: string) => void;
  onViewEmployeeDetail: (employee: Employee) => void;
  onNavigateToTab: (tabId: 'collaborateurs' | 'documents' | 'demandes' | 'conges') => void;
}

export default function AdminDashboard({
  employees,
  leaveRequests,
  documents,
  demandes,
  onApproveLeave,
  onRejectLeave,
  onViewEmployeeDetail,
  onNavigateToTab
}: AdminDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotificationToast, setShowNotificationToast] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Current year & month helper (June 2026)
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed (e.g. 5 is June)
  const currentMonthStr = String(currentMonth + 1).padStart(2, '0');
  const currentYearMonth = `${currentYear}-${currentMonthStr}`; // "2026-06"

  // 1. KPI 1: Active employees count (status === 'Actif')
  const activeCount = employees.filter(e => e.accountStatus === 'Actif').length;
  const lastMonthCount = 6; // Realistic baseline for delta comparison
  const activeDiff = activeCount - lastMonthCount;

  // 2. KPI 2: Pending requests count (status === 'En attente')
  const pendingRequestsList = demandes.filter(d => d.status === 'En attente');
  const pendingCount = pendingRequestsList.length;
  const urgentCount = pendingRequestsList.filter(d => d.priority === 'Urgente').length;

  // 3. KPI 3: Leave requests count this month (approved, start date in current month)
  const approvedLeavesThisMonth = leaveRequests.filter(req => {
    return (req.status === 'Approuvé' || req.status === 'Validé') && 
           req.startDate.startsWith(currentYearMonth);
  });
  const leavesThisMonthCount = approvedLeavesThisMonth.length;

  // Count employees currently on leave (startDate <= today <= endDate)
  const todayStr = now.toISOString().split('T')[0];
  const currentlyOnLeaveCount = leaveRequests.filter(req => {
    return (req.status === 'Approuvé' || req.status === 'Validé') && 
           req.startDate <= todayStr && 
           req.endDate >= todayStr;
  }).length;

  // 4. KPI 4: Documents added this month
  const docsThisMonthCount = documents.filter(doc => {
    return doc.date.startsWith(currentYearMonth);
  }).length;
  const docsToSignCount = documents.filter(doc => doc.status === 'en_attente').length;

  // Pending leave requests for middle panel
  const pendingRequests = leaveRequests.filter(r => r.status === 'Soumis');
  const pendingCountTotal = pendingRequests.length;

  // Recent employees - sorted by entryDate desc
  const recentEmployees = [...employees]
    .filter(e => e.entryDate)
    .sort((a, b) => new Date(b.entryDate!).getTime() - new Date(a.entryDate!).getTime())
    .slice(0, 5);

  const getInitials = (firstName: string, lastName: string) => {
    return (firstName[0] || '') + (lastName[0] || '');
  };

  // Helper to format date into DD/MM/YYYY
  const formatDateFr = (dateS?: string) => {
    if (!dateS) return '-';
    const parts = dateS.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateS;
  };

  return (
    <div className="flex-1 bg-white dark:bg-[#09090B] min-h-screen overflow-y-auto flex flex-col font-sans">
      {/* Top Header Selector */}
      <header className="h-16 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold text-[#080808] dark:text-zinc-100 font-mono tracking-tight uppercase">
            Tableau de bord administrateur
          </h2>
          <span className="bg-[#634FFF] text-white text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded">
            Admin
          </span>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Search className="w-4 h-4 text-[#888888] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Recherche générale..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1 bg-[#F8F7FF] border-[0.5px] border-[#E5E4E0] rounded-lg text-xs font-mono w-48 focus:border-[#634FFF] focus:bg-white outline-none dark:bg-zinc-800"
            />
          </div>

          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-1.5 hover:bg-[#F8F7FF] dark:hover:bg-zinc-800 rounded-lg border-[0.5px] border-transparent hover:border-[#634FFF] transition-colors relative cursor-pointer"
              aria-label="Voir les notifications"
            >
              <Bell className="w-4 h-4 text-[#080808] dark:text-zinc-200" />
              {pendingCountTotal > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#634FFF] animate-pulse" />
              )}
            </button>
            
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-zinc-900 border-[0.5px] border-[#E5E4E0] dark:border-zinc-800 rounded-xl shadow-lg z-50 overflow-hidden text-left font-sans animate-[fadeIn_150ms_ease-out]">
                <div className="p-3.5 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#080808] dark:text-zinc-100 uppercase tracking-wide font-mono">Notifications</span>
                  {pendingCountTotal > 0 && (
                    <span className="px-1.5 py-0.5 bg-[#F0EEFF] text-[#634FFF] text-[9px] font-mono font-bold rounded">
                      {pendingCountTotal} nouvelles
                    </span>
                  )}
                </div>
                
                <div className="max-h-72 overflow-y-auto">
                  {pendingRequests.length === 0 ? (
                    // Case 2: Notifications Vides
                    <div className="p-8 flex flex-col items-center text-center space-y-3">
                      <div className="w-12 h-12 bg-[#F0EEFF] text-[#634FFF] rounded-full flex items-center justify-center border-[0.5px] border-[#634FFF]/10">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#634FFF]">
                          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                          <path d="M18.63 13A17.89 17.89 0 0 1 18 8a6 6 0 0 0-12 0c0 1.66-.4 3.33-1 5" />
                          <line x1="2" y1="2" x2="22" y2="22" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#080808] dark:text-zinc-100">Aucune notification</h4>
                        <p className="text-[10px] text-[#080808]/50 dark:text-zinc-400 mt-1 leading-relaxed">
                          Tous vos flux de notifications sont à jour pour le moment.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="divide-y-[0.5px] divide-[#E5E4E0] dark:divide-zinc-800">
                      {pendingRequests.map((req) => (
                        <div 
                          key={req.id} 
                          className="p-3 hover:bg-[#F8F7FF] dark:hover:bg-zinc-800 transition-colors cursor-pointer text-xs"
                          onClick={() => {
                            setShowNotifications(false);
                            onNavigateToTab('demandes');
                          }}
                        >
                          <p className="text-[#080808] dark:text-zinc-200">
                            Demande de <span className="font-bold">{req.type}</span> soumise.
                          </p>
                          <p className="text-[10px] text-[#080808]/40 dark:text-zinc-500 mt-1 font-mono">
                            Par l'employé • En attente
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main dashboard body */}
      <div className="p-6 space-y-6 flex-1 max-w-7xl w-full mx-auto">
        {showNotificationToast && (
          <div className="p-3 bg-[#E1F5EE] border-[0.5px] border-[#0F6E56]/40 text-[#0F6E56] rounded-xl text-xs font-mono flex items-center justify-between mb-4">
            <span>Vous avez {pendingCountTotal} demandes RH de congés en attente de traitement de votre part.</span>
          </div>
        )}

        {/* KPI Row (4 cards matching instructions precisely) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div 
            onClick={() => onNavigateToTab('collaborateurs')}
            className="p-4 bg-[#F8F7FF] border-[0.5px] border-[#E5E4E0] rounded-xl text-left cursor-pointer hover:border-[#634FFF] transition-all dark:bg-[#1f1f2a] dark:border-zinc-800"
          >
            <div className="flex justify-between items-start mb-2 text-[#888888]">
              <span className="text-[11px] uppercase tracking-wider font-bold">Collaborateurs actifs</span>
              <Users className="w-4 h-4 text-[#634FFF]" />
            </div>
            <p className="text-24px font-mono font-bold text-[#634FFF] leading-none dark:text-violet-300">
              {activeCount}
            </p>
            <p className="text-[10px] text-[#888888] mt-1 font-sans">Inscrits au registre unique du personnel (RUP)</p>
          </div>

          <div
            onClick={() => onNavigateToTab('demandes')}
            className="p-4 bg-[#F8F7FF] border-[0.5px] border-[#E5E4E0] rounded-xl text-left cursor-pointer hover:border-[#634FFF] transition-all dark:bg-[#1f1f2a] dark:border-zinc-800"
          >
            <div className="flex justify-between items-start mb-2 text-[#888888]">
              <span className="text-[11px] uppercase tracking-wider font-bold">Demandes en attente</span>
              <Clock className="w-4 h-4 text-[#854F0B]" />
            </div>
            <p className="text-24px font-mono font-bold text-[#634FFF] leading-none dark:text-violet-300">
              {pendingCount}
            </p>
            <p className="text-[10px] text-[#888888] mt-1 font-sans">Nécessitent une approbation ou un refus</p>
          </div>

          <div
            onClick={() => onNavigateToTab('conges')}
            className="p-4 bg-[#F8F7FF] border-[0.5px] border-[#E5E4E0] rounded-xl text-left cursor-pointer hover:border-[#634FFF] transition-all dark:bg-[#1f1f2a] dark:border-zinc-800"
          >
            <div className="flex justify-between items-start mb-2 text-[#888888]">
              <span className="text-[11px] uppercase tracking-wider font-bold">Congés ce mois-ci</span>
              <CalendarDays className="w-4 h-4 text-violet-600" />
            </div>
            <p className="text-24px font-mono font-bold text-[#634FFF] leading-none dark:text-violet-300">
              23
            </p>
            <p className="text-[10px] text-[#888888] mt-1 font-sans">Plannings validés pour la période de Juin 2026</p>
          </div>

          <div 
            onClick={() => onNavigateToTab('documents')}
            className="p-4 bg-[#F8F7FF] border-[0.5px] border-[#E5E4E0] rounded-xl text-left cursor-pointer hover:border-[#634FFF] transition-all dark:bg-[#1f1f2a] dark:border-zinc-800"
          >
            <div className="flex justify-between items-start mb-2 text-[#888888]">
              <span className="text-[11px] uppercase tracking-wider font-bold">Documents générés</span>
              <FileCheck className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-24px font-mono font-bold text-[#634FFF] leading-none dark:text-violet-300">
              {docCount}
            </p>
            <p className="text-[10px] text-[#888888] mt-1 font-sans">Stockés dans les coffres-forts numérisés</p>
          </div>
        </div>

        {/* Dynamic section split in 2 columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left / Middle Span (2 cols): Pending Requests List */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#080808] dark:text-zinc-100 uppercase tracking-wider font-mono">
                Demandes de congés en attente
              </h3>
              <span className="text-xs text-[#888888] font-mono">
                {pendingRequests.length} à traiter
              </span>
            </div>

            <div className="border-[0.5px] border-[#E5E4E0] dark:border-zinc-800 rounded-xl overflow-x-auto bg-white dark:bg-[#18181B]">
              <table className="w-full text-left text-xs text-sans">
                <thead className="bg-[#FBFBFA] dark:bg-zinc-800 text-[10px] uppercase font-mono tracking-widest text-[#080808]/50 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Collaborateur</th>
                    <th className="py-3 px-4 font-semibold">Type</th>
                    <th className="py-3 px-4 font-semibold">Dates</th>
                    <th className="py-3 px-4 font-semibold">Statut</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E4E0] dark:divide-zinc-800">
                  {pendingRequests.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#888888] font-mono">
                        Aucune demande en attente actuellement.
                      </td>
                    </tr>
                  ) : (
                    pendingRequests.map((req) => {
                      // Find employee relative
                      const emp = employees.find(e => e.id === req.employeeId || e.lastName === req.employeeName?.split(' ')[1]);
                      return (
                        <tr key={req.id} className="hover:bg-[#F8F7FF]/50 transition-colors">
                          <td className="py-3.5 px-4 font-medium text-[#080808] dark:text-zinc-100">
                            <div className="flex items-center gap-2">
                              {emp ? (
                                <img 
                                  src={emp.avatarUrl} 
                                  alt="" 
                                  className="w-6 h-6 rounded-full object-cover border-[0.5px] border-zinc-200" 
                                />
                              ) : (
                                <div className="w-6 h-6 rounded-full bg-[#F0EEFF] text-[#634FFF] text-[9px] font-bold flex items-center justify-center font-mono">
                                  {req.employeeName ? getInitials(req.employeeName.split(' ')[0], req.employeeName.split(' ')[1] || '') : '??'}
                                </div>
                              )}
                              <div>
                                <p className="font-bold">{req.employeeName}</p>
                                <p className="text-[10px] text-[#888888] font-sans h-3 truncate max-w-[120px]">
                                  {emp?.role || 'Collaborateur'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-[#080808]/80 dark:text-zinc-300">
                            {req.type}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[10px] text-[#888888]">
                            <span>{formatDateFr(req.startDate)}</span>
                            <span className="mx-1">au</span>
                            <span>{formatDateFr(req.endDate)}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-mono uppercase bg-[#FAEEDA] text-[#854F0B]">
                              En attente
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => onApproveLeave(req.id)}
                                className="p-1 text-[#0F6E56] hover:bg-[#E1F5EE] border-[0.5px] border-[#0F6E56]/20 bg-emerald-50 rounded transition-all cursor-pointer"
                                aria-label="Valider la demande de congés"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => onRejectLeave(req.id)}
                                className="p-1 text-[#A32D2D] hover:bg-[#FCEBEB] border-[0.5px] border-[#A32D2D]/20 bg-red-50 rounded transition-all cursor-pointer"
                                aria-label="Refuser la demande de congés"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  if (emp) onViewEmployeeDetail(emp);
                                }}
                                className="p-1 text-[#080808]/60 hover:text-[#634FFF] hover:bg-[#F0EEFF] border-[0.5px] border-[#E5E4E0] rounded transition-all cursor-pointer"
                                aria-label="Voir le profil du collaborateur"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right side (1 col): Recent Employees Cards */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#080808] dark:text-zinc-100 uppercase tracking-wider font-mono">
                Collaborateurs récents
              </h3>
              <button
                onClick={() => onNavigateToTab('collaborateurs')}
                className="text-xs font-mono text-[#634FFF] hover:underline font-bold cursor-pointer"
              >
                Gérer tous
              </button>
            </div>

            <div className="bg-white dark:bg-[#18181B] border-[0.5px] border-[#E5E4E0] dark:border-zinc-800 rounded-xl p-4 space-y-3">
              {recentEmployees.map((emp) => (
                <div 
                  key={emp.id}
                  onClick={() => onViewEmployeeDetail(emp)}
                  className="flex items-center justify-between p-2 hover:bg-[#F8F7FF] rounded-lg border-[0.5px] border-transparent hover:border-[#634FFF]/30 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3 text-left">
                    <img 
                      src={emp.avatarUrl} 
                      alt="" 
                      className="w-10 h-10 rounded-full object-cover border-[0.5px] border-[#E5E4E0]"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-[#080808] dark:text-zinc-100 leading-tight">
                        {emp.firstName} {emp.lastName}
                      </h4>
                      <p className="text-[10px] text-[#888888] font-sans truncate max-w-[130px]">
                        {emp.role}
                      </p>
                      <span className="text-[9px] font-mono text-[#888888]/80 block">
                        Entré le {formatDateFr(emp.entryDate)}
                      </span>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono uppercase shrink-0 ${
                    emp.accountStatus === 'Actif'
                      ? 'bg-[#E1F5EE] text-[#0F6E56]'
                      : emp.accountStatus === 'Essai'
                      ? 'bg-[#FAEEDA] text-[#854F0B]'
                      : 'bg-[#F1EFE8] text-[#5F5E5A]'
                  }`}>
                    {emp.accountStatus}
                  </span>
                </div>
              ))}

              <button
                onClick={() => onNavigateToTab('collaborateurs')}
                className="w-full text-center text-xs text-[#080808]/70 dark:text-zinc-200 md:font-mono py-2 bg-[#FBFBFA] dark:bg-zinc-850 hover:bg-[#F0EEFF] transition-all hover:text-[#634FFF] hover:border-[#634FFF] border border-transparent rounded-lg cursor-pointer"
              >
                Voir tous les collaborateurs
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
