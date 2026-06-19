import React, { useState } from 'react';
import { 
  List, 
  Calendar as CalendarIcon, 
  Download, 
  Plus, 
  Check, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  AlertCircle,
  HelpCircle,
  Clock,
  User,
  CheckCircle,
  XCircle,
  Sparkles
} from 'lucide-react';
import { Employee, LeaveRequest } from '../types';

interface AdminCongesProps {
  employees: Employee[];
  leaveRequests: LeaveRequest[];
  onApproveLeave: (id: string) => void;
  onRejectLeave: (id: string) => void;
  onAddLeaveRequest?: (req: Omit<LeaveRequest, 'id' | 'submittedAt'>) => void;
  triggerGlobalToast: (msg: string) => void;
}

export default function AdminConges({
  employees,
  leaveRequests: initialLeaveRequests,
  onApproveLeave,
  onRejectLeave,
  onAddLeaveRequest,
  triggerGlobalToast
}: AdminCongesProps) {
  const [viewMode, setViewMode] = useState<'Liste' | 'Calendrier'>('Liste');
  const [localRequests, setLocalRequests] = useState<LeaveRequest[]>(initialLeaveRequests);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Year/Month for calendar navigation (Default June 2026)
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(5); // 0-indexed (5 represents June)

  // Leave Form Modale State
  const [showAddModal, setShowAddModal] = useState(false);
  const [formDataEmployeeId, setFormDataEmployeeId] = useState(employees[0]?.id || '');
  const [formDataStartDate, setFormDataStartDate] = useState('2026-06-15');
  const [formDataEndDate, setFormDataEndDate] = useState('2026-06-20');
  const [formDataType, setFormDataType] = useState('Congés payés');
  const [formDataReason, setFormDataReason] = useState('Voyage estival');

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  // Colors mapping for Leave type
  const getTypeBadgeClass = (type: string) => {
    switch (type) {
      case 'Congés payés':
      case 'Congés Payés':
        return 'bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-[#634FFF]/10';
      case 'RTT':
        return 'bg-[#E1F5EE] text-[#0F6E56] border-[0.5px] border-[#0F6E56]/10';
      case 'Maladie':
        return 'bg-[#FCEBEB] text-[#A32D2D] border-[0.5px] border-[#A32D2D]/10';
      default:
        return 'bg-[#F1EFE8] text-[#5F5E5A] border-[0.5px] border-[#5F5E5A]/10';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Soumis':
      case 'En attente':
        return 'bg-[#FAEEDA] text-[#854F0B] border-[0.5px] border-[#854F0B]/10';
      case 'Approuvé':
      case 'Validé':
        return 'bg-[#E1F5EE] text-[#0F6E56] border-[0.5px] border-[#0F6E56]/10';
      case 'Rejeté':
      case 'Refusé':
        return 'bg-[#FCEBEB] text-[#A32D2D] border-[0.5px] border-[#A32D2D]/10';
      case 'En cours':
        return 'bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-[#634FFF]/10';
      default:
        return 'bg-zinc-100 text-zinc-600';
    }
  };

  // Actions
  const handleApprove = (id: string) => {
    setLocalRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'Approuvé' as const } : r));
    onApproveLeave(id);
    triggerGlobalToast('✓ Demande de congé validée.');
  };

  const handleReject = (id: string) => {
    setLocalRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'Rejeté' as const } : r));
    onRejectLeave(id);
    triggerGlobalToast('✓ Demande de congé refusée.');
  };

  // Handle Multi selection
  const handleToggleCheck = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(item => item !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(localRequests.map(r => r.id));
    } else {
      setSelectedIds([]);
    }
  };

  // KPI computations
  const totalEnAttente = localRequests.filter(r => r.status === 'Soumis').length;
  const totalEnCours = 8; // high fidelity fixed indicator
  const totalPoses = '45.5';
  const averageDays = '18.2';

  // Submitting Leave Request Add Dialog
  const handleAddNewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const currentEmp = employees.find(emp => emp.id === formDataEmployeeId);
    if (!currentEmp) return;

    // Estimate duration
    const start = new Date(formDataStartDate);
    const end = new Date(formDataEndDate);
    const durationDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 3600 * 24)) + 1);

    const newReq: LeaveRequest = {
      id: 'leave-admin-' + Date.now(),
      employeeId: formDataEmployeeId,
      employeeName: `${currentEmp.firstName} ${currentEmp.lastName}`,
      startDate: formDataStartDate,
      endDate: formDataEndDate,
      type: formDataType as any,
      reason: formDataReason,
      status: 'Soumis',
      submittedAt: new Date().toISOString().split('T')[0],
      managerName: currentEmp.managerName || 'Sarah Connor',
      remainingDays: 25 - durationDays
    };

    setLocalRequests(prev => [newReq, ...prev]);
    if (onAddLeaveRequest) {
      onAddLeaveRequest(newReq);
    }
    setShowAddModal(false);
    triggerGlobalToast(`✓ Demande de congé de ${newReq.employeeName} ajoutée.`);
  };

  // Calendar parameters helpers
  const handleMonthPrev = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleMonthNext = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  // Core Calendar Cell computation for June 2026
  const getCalendarDays = () => {
    // Determine start day of June 2026 (or selected month)
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // Sun is 0, Mon is 1
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Shift days index to Lundi (1), Mardi (2)... Dimanche (0 becomes 7)
    const adjustedFirstDay = firstDayIndex === 0 ? 7 : firstDayIndex;
    
    const cells: Array<{ dayNum: number | null; dateStr: string | null }> = [];
    
    // Empty cells before the 1st
    for (let i = 1; i < adjustedFirstDay; i++) {
      cells.push({ dayNum: null, dateStr: null });
    }
    
    // Real days
    for (let day = 1; day <= totalDays; day++) {
      const monthStr = String(currentMonth + 1).padStart(2, '0');
      const dayStr = String(day).padStart(2, '0');
      cells.push({
        dayNum: day,
        dateStr: `${currentYear}-${monthStr}-${dayStr}`
      });
    }

    return cells;
  };

  // Map requests to a single calendar day
  const getLeavesForDate = (dateStr: string) => {
    return localRequests.filter(req => {
      if (req.status === 'Rejeté' || req.status === 'Refusé') return false;
      const start = new Date(req.startDate);
      const end = new Date(req.endDate);
      const cellDate = new Date(dateStr);
      return cellDate >= start && cellDate <= end;
    });
  };

  // Helper color dot for calendar leaves
  const getDotColor = (type: string) => {
    switch (type) {
      case 'Congés payés':
      case 'Congés Payés':
        return 'bg-[#634FFF]';
      case 'RTT':
        return 'bg-[#0F6E56]';
      case 'Maladie':
        return 'bg-[#A32D2D]';
      default:
        return 'bg-zinc-400';
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#FFFDFD] text-[#080808]">
      
      {/* Top Header Panel */}
      <header className="h-16 px-6 border-b-[0.5px] border-[#E5E4E0] flex items-center justify-between shrink-0 bg-[#FFFDFD]">
        <h2 className="text-sm font-bold font-mono uppercase tracking-tight text-[#080808]">
          Gestion des congés
        </h2>

        {/* Action controls */}
        <div className="flex items-center gap-3">
          {/* List vs Grid switch tab */}
          <div className="flex bg-[#F8F7FF] rounded-lg p-0.5 border-[0.5px] border-[#E5E4E0]">
            <button
              onClick={() => setViewMode('Liste')}
              className={`p-1.5 px-3 rounded text-[10px] uppercase font-mono tracking-tight font-bold transition flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'Liste' 
                  ? 'bg-zinc-900 text-white shadow-none' 
                  : 'text-zinc-500 hover:text-black hover:bg-[#F0EEFF]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Liste</span>
            </button>
            <button
              onClick={() => setViewMode('Calendrier')}
              className={`p-1.5 px-3 rounded text-[10px] uppercase font-mono tracking-tight font-bold transition flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'Calendrier' 
                  ? 'bg-zinc-900 text-white shadow-none' 
                  : 'text-zinc-500 hover:text-black hover:bg-[#F0EEFF]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Calendrier</span>
            </button>
          </div>

          <button 
            onClick={() => triggerGlobalToast('✓ Exportation des soldes lancée.')}
            className="flex items-center gap-1 px-3 py-1.5 border-[0.5px] border-[#E5E4E0] bg-white hover:bg-neutral-50 text-[10px] font-mono tracking-wide uppercase text-[#080808] font-bold rounded-lg transition-all duration-150 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>Exporter</span>
          </button>

          <button 
            onClick={() => {
              if (employees.length > 0) {
                setFormDataEmployeeId(employees[0].id);
              }
              setShowAddModal(true);
            }}
            className="flex items-center gap-1 px-3 py-1.5 bg-[#634FFF] hover:bg-[#523ee6] text-white text-[10px] font-mono tracking-wide uppercase font-bold rounded-lg transition-all duration-150 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nouvelle demande</span>
          </button>
        </div>
      </header>

      {/* Main Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* KPI Row widgets */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-[9px] text-[#888888] font-mono uppercase tracking-widest font-bold">En attente</span>
              <p className="text-3xl font-bold font-mono mt-1 text-[#634FFF] leading-none">{String(totalEnAttente).padStart(2, '0')}</p>
            </div>
            <span className="text-[9px] text-amber-600 font-mono mt-2 flex items-center gap-1 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> ACTION REQUISE
            </span>
          </div>

          <div className="p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-[9px] text-[#888888] font-mono uppercase tracking-widest font-bold">En cours</span>
              <p className="text-3xl font-bold font-mono mt-1 text-zinc-800 leading-none">{String(totalEnCours).padStart(2, '0')}</p>
            </div>
            <span className="text-[9px] text-indigo-500 font-mono mt-2 flex items-center gap-1 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#634FFF]" /> AUJOURD'HUI
            </span>
          </div>

          <div className="p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-[9px] text-[#888888] font-mono uppercase tracking-widest font-bold">Jours posés (médian)</span>
              <p className="text-3xl font-bold font-mono mt-1 text-[#0F6E56] leading-none">{totalPoses}</p>
            </div>
            <span className="text-[9px] text-zinc-400 font-mono mt-2 flex items-center gap-1 font-bold">
              ↗ +12% VS M-1
            </span>
          </div>

          <div className="p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl flex flex-col justify-between">
            <div>
              <span className="text-[9px] text-[#888888] font-mono uppercase tracking-widest font-bold">Solde moyen</span>
              <p className="text-3xl font-bold font-mono mt-1 text-zinc-800 leading-none">{averageDays}</p>
            </div>
            <span className="text-[9px] text-zinc-400 font-mono mt-2 font-bold uppercase tracking-wide">
              Jours / sal.
            </span>
          </div>
        </div>

        {/* View Mode content switcher */}
        {viewMode === 'Liste' ? (
          <div className="space-y-6">
            
            {/* Table 1 : Demandes de congé */}
            <div className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl overflow-hidden shadow-none">
              <div className="p-4 border-b-[0.5px] border-[#E5E4E0] bg-[#FBFBFA]">
                <h3 className="text-xs font-bold font-mono uppercase text-zinc-700">Demandes de congés déposées</h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-sans text-left">
                  <thead className="bg-zinc-50 border-b-[0.5px] border-[#E5E4E0] text-[9px] font-mono uppercase tracking-widest text-[#888888]">
                    <tr>
                      <th className="py-2.5 px-4 w-10">
                        <input 
                          type="checkbox" 
                          onChange={handleSelectAll}
                          checked={localRequests.length > 0 && selectedIds.length === localRequests.length}
                          className="rounded border-[#E5E4E0] text-[#634FFF] outline-none focus:ring-0 cursor-pointer" 
                        />
                      </th>
                      <th className="py-2.5 px-4 font-bold">Collaborateur</th>
                      <th className="py-2.5 px-4 font-bold">Type</th>
                      <th className="py-2.5 px-4 font-bold">Dates</th>
                      <th className="py-2.5 px-4 font-bold">Durée</th>
                      <th className="py-2.5 px-4 font-bold">Statut</th>
                      <th className="py-2.5 px-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E4E0]">
                    {localRequests.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-[#888888] font-mono text-xs">
                          Aucune demande de congé enregistrée.
                        </td>
                      </tr>
                    ) : (
                      localRequests.map((req) => {
                        const targetEmp = employees.find(e => e.id === req.employeeId);
                        
                        // Calculate duration
                        const dateStart = new Date(req.startDate);
                        const dateEnd = new Date(req.endDate);
                        const duration = Math.max(1, Math.round((dateEnd.getTime() - dateStart.getTime()) / (1000 * 3600 * 24)) + 1);

                        return (
                          <tr key={req.id} className="hover:bg-[#F8F7FF] transition-colors">
                            <td className="py-3 px-4">
                              <input 
                                type="checkbox" 
                                checked={selectedIds.includes(req.id)}
                                onChange={() => handleToggleCheck(req.id)}
                                className="rounded border-[#E5E4E0] text-[#634FFF] outline-none focus:ring-0 cursor-pointer" 
                              />
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img 
                                  src={targetEmp?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'} 
                                  alt="" 
                                  className="w-8 h-8 rounded-full border-[0.5px] border-[#E5E4E0] object-cover"
                                />
                                <div>
                                  <p className="font-semibold text-[11px] text-[#080808] leading-none">{req.employeeName}</p>
                                  <span className="text-[9px] text-[#888888] font-sans leading-none mt-0.5 inline-block">{targetEmp?.role || 'Collaborateur'}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase font-bold tracking-wide ${getTypeBadgeClass(req.type)}`}>
                                {req.type}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-[#888888] text-[11px]">
                              {req.startDate.split('-').reverse().join('/')} - {req.endDate.split('-').reverse().join('/')}
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-zinc-700 text-[11px]">
                              {duration}.0 j
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold font-sans ${getStatusBadge(req.status)}`}>
                                {req.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              {req.status === 'Soumis' ? (
                                <div className="flex gap-1.5 justify-end">
                                  <button
                                    onClick={() => handleApprove(req.id)}
                                    className="p-1 text-[#0F6E56] hover:bg-[#E1F5EE] border-[0.5px] border-transparent hover:border-[#0F6E56]/20 rounded transition"
                                    title="Valider"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleReject(req.id)}
                                    className="p-1 text-[#A32D2D] hover:bg-[#FCEBEB] border-[0.5px] border-transparent hover:border-[#A32D2D]/20 rounded transition"
                                    title="Refuser"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[10px] text-zinc-400 font-mono italic">Traité</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Table 2 : Balance des soldes */}
            <div className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl overflow-hidden shadow-none">
              <div className="p-4 border-b-[0.5px] border-[#E5E4E0] bg-[#FBFBFA] flex items-center justify-between">
                <h3 className="text-xs font-bold font-mono uppercase text-zinc-700">Soldes des collaborateurs</h3>
                <span className="text-[9px] text-[#888888] font-mono">
                  Mise à jour: Aujourd'hui, 09:12
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-sans text-left">
                  <thead className="bg-zinc-50 border-b-[0.5px] border-[#E5E4E0] text-[9px] font-mono uppercase tracking-widest text-[#888888]">
                    <tr>
                      <th className="py-2.5 px-4 font-bold">Collaborateur Name</th>
                      <th className="py-2.5 px-4 font-bold text-center w-40">Congés payés</th>
                      <th className="py-2.5 px-4 font-bold text-center w-40">RTT</th>
                      <th className="py-2.5 px-4 font-bold text-center w-40">Récup.</th>
                      <th className="py-2.5 px-4 font-bold text-right w-44">Statut solde</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E4E0]">
                    {employees.map((emp) => {
                      const balanceCrit = emp.id === 'emp-5' || emp.id === 'emp-6';
                      const balanceOpt = emp.isExecutive;
                      
                      return (
                        <tr key={emp.id} className="hover:bg-neutral-50/70 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img 
                                src={emp.avatarUrl} 
                                alt="" 
                                className="w-7 h-7 rounded-full border-[0.5px] border-[#E5E4E0] object-cover"
                              />
                              <span className="font-semibold text-zinc-800 text-[11px]">
                                {emp.firstName} {emp.lastName}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center font-mono text-[11px] text-zinc-700 font-bold">
                            {balanceCrit ? '2.5 j' : '18.5 j'}
                          </td>
                          <td className="py-3 px-4 text-center font-mono text-[11px] text-zinc-700 font-bold">
                            {balanceCrit ? '0.0 j' : '4.0 j'}
                          </td>
                          <td className="py-3 px-4 text-center font-mono text-[11px] text-zinc-700 font-bold">
                            {balanceCrit ? '0.5 j' : '2.0 j'}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {balanceCrit ? (
                              <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-tight bg-[#FCEBEB] text-[#A32D2D] border-[0.5px] border-[#A32D2D]/10">
                                SOLDE CRITIQUE
                              </span>
                            ) : balanceOpt ? (
                              <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-tight bg-[#E1F5EE] text-[#0F6E56] border-[0.5px] border-[#0F6E56]/10 animate-pulse">
                                OPTIMAL
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-tight bg-zinc-100 text-[#5F5E5A] border-[0.5px] border-[#E5E4E0]">
                                NORMAL
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        ) : (
          
          /* Calendar monthly representation view container */
          <div className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl p-6 space-y-4">
            
            {/* Calendar Controls */}
            <div className="flex justify-between items-center bg-[#F8F7FF] p-3 rounded-lg border-[0.5px] border-[#E5E4E0]">
              <h3 className="text-xs font-mono font-bold uppercase tracking-tight text-zinc-700 flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-[#634FFF]" />
                <span>Calendrier : {monthNames[currentMonth]} {currentYear}</span>
              </h3>

              <div className="flex items-center gap-2">
                <button 
                  onClick={handleMonthPrev}
                  className="p-1 border-[0.5px] border-[#E5E4E0] bg-white hover:bg-neutral-50 rounded cursor-pointer"
                  aria-label="Mois précédent"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={handleMonthNext}
                  className="p-1 border-[0.5px] border-[#E5E4E0] bg-white hover:bg-neutral-50 rounded cursor-pointer"
                  aria-label="Mois suivant"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Calendar grid mon-sun */}
            <div className="grid grid-cols-7 gap-1 border-t-[0.5px] border-l-[0.5px] border-[#E5E4E0]">
              
              {/* Mon-Sun Header */}
              {['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'].map((day) => (
                <div key={day} className="py-2.5 bg-[#FBFBFA] border-r-[0.5px] border-b-[0.5px] border-[#E5E4E0] text-center text-[9px] font-mono font-bold uppercase tracking-widest text-[#888888]">
                  {day}
                </div>
              ))}

              {/* Day cells */}
              {getCalendarDays().map((cell, idx) => {
                const dayLeaves = cell.dateStr ? getLeavesForDate(cell.dateStr) : [];
                return (
                  <div 
                    key={idx} 
                    className={`min-h-[85px] p-2 bg-white border-r-[0.5px] border-b-[0.5px] border-[#E5E4E0] relative flex flex-col justify-between ${
                      !cell.dayNum ? 'bg-zinc-50/40' : ''
                    }`}
                  >
                    {/* Day Number text */}
                    <span className={`text-[11px] font-mono leading-none font-bold ${
                      cell.dayNum ? 'text-zinc-700' : 'text-zinc-300'
                    }`}>
                      {cell.dayNum || ''}
                    </span>

                    {/* Dots leave representation with hover Tooltips */}
                    {cell.dayNum && dayLeaves.length > 0 && (
                      <div className="flex flex-col gap-1 mt-2.5">
                        {dayLeaves.map((leave) => (
                          <div 
                            key={leave.id}
                            className="flex items-center gap-1 bg-[#F8F7FF] border border-transparent hover:border-[#634FFF]/20 p-1 rounded cursor-pointer group relative"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getDotColor(leave.type)}`} />
                            
                            <span className="text-[9px] font-sans truncate tracking-tight text-[#080808] w-full block">
                              {leave.employeeName.split(' ')[0]}
                            </span>

                            {/* Hover detailed tooltip */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-zinc-900 border border-zinc-700 text-zinc-100 p-2.5 rounded-lg text-[10px] hidden group-hover:block z-50 shadow-xl leading-relaxed">
                              <p className="font-bold underline text-white font-sans">{leave.employeeName}</p>
                              <p className="font-mono text-[9px] text-[#634FFF] pt-0.5">{leave.type}</p>
                              <p className="font-mono pt-1 text-zinc-400 font-medium">Dates: {leave.startDate.split('-').reverse().join('/')} au {leave.endDate.split('-').reverse().join('/')}</p>
                              <p className="italic text-zinc-400 font-sans mt-1">"{leave.reason}"</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                );
              })}

            </div>

            {/* Captions */}
            <div className="p-3 bg-[#F8F7FF] rounded-lg border-[0.5px] border-[#E5E4E0] flex flex-wrap gap-4 text-[9px] font-mono font-bold uppercase tracking-wider text-[#888888]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#634FFF]" /> Congés paysés
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0F6E56]" /> RTT
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#A32D2D]" /> Maladie
              </span>
            </div>

          </div>

        )}

      </div>

      {/* Floating Action Bar for list select actions */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 border-[0.5px] border-zinc-700/50 text-white px-5 py-3.5 rounded-xl flex items-center gap-6 shadow-xl z-50 animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center gap-2.5 pr-6 border-r border-zinc-800">
            <div className="w-5 h-5 bg-[#634FFF] rounded flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-xs font-sans font-medium text-zinc-200">
              {selectedIds.length} dossier{selectedIds.length > 1 ? 's' : ''} sélectionné{selectedIds.length > 1 ? 's' : ''}
            </span>
          </div>

          <button 
            onClick={() => {
              triggerGlobalToast(`✓ Exportation lancée pour  dossiers.`);
              setSelectedIds([]);
            }}
            className="flex items-center gap-2 text-zinc-300 hover:text-white text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Exporter</span>
          </button>

          <button 
            onClick={() => {
              setLocalRequests(prev => prev.map(r => selectedIds.includes(r.id) ? { ...r, status: 'Rejeté' } : r));
              triggerGlobalToast(`✓ ${selectedIds.length} demandes de congés refusées.`);
              setSelectedIds([]);
            }}
            className="flex items-center gap-2 text-rose-400 hover:text-rose-500 text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            <span>Refuser</span>
          </button>

          <button 
            onClick={() => {
              setLocalRequests(prev => prev.map(r => selectedIds.includes(r.id) ? { ...r, status: 'Approuvé' } : r));
              triggerGlobalToast(`✓ ${selectedIds.length} demandes de congés validées.`);
              setSelectedIds([]);
            }}
            className="flex items-center gap-2 text-[#E1F5EE] hover:text-[#0F6E56] text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <CheckCircle className="w-4 h-4 text-[#0F6E56]" />
            <span>Valider</span>
          </button>

          <button 
            onClick={() => setSelectedIds([])}
            className="text-zinc-500 hover:text-zinc-300 transition-colors ml-2"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      )}

      {/* NEW DISALOG MODALE: Nouvelle demande de congé */}
      {showAddModal && (
        <div 
          className="fixed inset-0 bg-[#080808]/40 z-50 flex items-center justify-center p-4 text-left font-sans"
          onClick={() => setShowAddModal(false)}
        >
          <div 
            className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-[420px] rounded-xl overflow-hidden flex flex-col p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center pb-2 border-b-[0.5px] border-[#E5E4E0]">
              <h3 className="text-xs font-mono font-bold uppercase text-[#080808]">Nouvelle demande</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4 text-zinc-400" />
              </button>
            </div>

            <form onSubmit={handleAddNewSubmit} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                  Collaborateur
                </label>
                <select
                  value={formDataEmployeeId}
                  onChange={(e) => setFormDataEmployeeId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-xs font-sans outline-none text-[#080808] cursor-pointer"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 w-full">
                  <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                    Date de début
                  </label>
                  <input
                    type="date"
                    value={formDataStartDate}
                    onChange={(e) => setFormDataStartDate(e.target.value)}
                    className="w-full px-3 py-1.5 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-xs font-mono outline-none text-[#080808]"
                    required
                  />
                </div>
                <div className="space-y-1 w-full">
                  <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                    Date de fin
                  </label>
                  <input
                    type="date"
                    value={formDataEndDate}
                    onChange={(e) => setFormDataEndDate(e.target.value)}
                    className="w-full px-3 py-1.5 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-xs font-mono outline-none text-[#080808]"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                  Type de absence
                </label>
                <select
                  value={formDataType}
                  onChange={(e) => setFormDataType(e.target.value)}
                  className="w-full px-3 py-2 bg-white border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-xs font-sans outline-none text-[#080808] cursor-pointer"
                >
                  <option value="Congés payés">Congés payés</option>
                  <option value="RTT">RTT</option>
                  <option value="Maladie">Maladie</option>
                  <option value="Sans solde">Sans solde</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                  Motif de la demande
                </label>
                <textarea
                  value={formDataReason}
                  onChange={(e) => setFormDataReason(e.target.value)}
                  placeholder="Expliquez brièvement le motif..."
                  className="w-full h-20 p-2.5 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-xs font-sans outline-none resize-none text-[#080808]"
                  required
                />
              </div>

              <div className="pt-2 border-t-[0.5px] border-[#E5E4E0] flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-1.5 border rounded-lg text-xs font-mono font-bold hover:bg-zinc-50 transition cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 bg-[#634FFF] hover:bg-[#523ee6] text-white rounded-lg text-xs font-sans font-bold transition cursor-pointer"
                >
                  Enregistrer la demande
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
