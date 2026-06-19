import React, { useState } from 'react';
import { 
  Employee, 
  DocumentItem, 
  LeaveRequest, 
  ContractType, 
  EmployeeAccountStatus, 
  PlatformRole 
} from '../types';
import { 
  Search, 
  Plus, 
  ChevronDown, 
  Check, 
  X, 
  Eye, 
  Edit2, 
  Lock, 
  Trash2, 
  FileText, 
  User, 
  CheckCircle,
  AlertTriangle,
  Mail,
  Phone,
  Calendar,
  Building,
  ArrowRight,
  Download,
  DollarSign,
  Activity,
  UserCheck,
  Building2,
  LockOpen
} from 'lucide-react';

interface AdminCollaboratorsProps {
  employees: Employee[];
  documents: DocumentItem[];
  leaveRequests: LeaveRequest[];
  onAddEmployee: (emp: Employee) => void;
  onUpdateEmployee: (emp: Employee) => void;
  onDeleteEmployee: (id: string) => void;
  onDeactivateEmployee: (id: string, reason: string) => void;
  onAddDocument: (doc: DocumentItem) => void;
  onAdjustLeaveDays: (employeeId: string, days: number, reason: string) => void;
  triggerGlobalToast: (msg: string) => void;
}

export default function AdminCollaborators({
  employees,
  documents,
  leaveRequests,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
  onDeactivateEmployee,
  onAddDocument,
  onAdjustLeaveDays,
  triggerGlobalToast
}: AdminCollaboratorsProps) {
  
  // Navigation & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('Tous');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('Tous');
  const [selectedContract, setSelectedContract] = useState<string>('Tous');
  const [sortBy, setSortBy] = useState<string>('name-asc'); // name-asc, date-entry, dept
  
  // Selected Profile state (if null, display cards/table; if an employee is selected, display detailed explorer view)
  const [activeProfileEmployee, setActiveProfileEmployee] = useState<Employee | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'info' | 'docs' | 'conges' | 'activity'>('info');
  const [adjustHistory, setAdjustHistory] = useState<Array<{date: string, diff: number, reason: string}>>([
    { date: '2026-01-05 10:24', diff: 2.5, reason: 'Crédit mensuel automatique' },
    { date: '2026-02-05 09:12', diff: 2.5, reason: 'Crédit mensuel automatique' },
    { date: '2026-03-05 11:30', diff: 2.5, reason: 'Crédit mensuel automatique' },
  ]);

  // Adjust leave balance states
  const [showAdjustDaysModal, setShowAdjustDaysModal] = useState(false);
  const [adjustDaysCount, setAdjustDaysCount] = useState('2.5');
  const [adjustDaysReason, setAdjustDaysReason] = useState('Prime de présence exceptionnelle');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const [selectedDocEmployee, setSelectedDocEmployee] = useState<Employee | null>(null);

  // Focus employee target for action
  const [targetEmployee, setTargetEmployee] = useState<Employee | null>(null);

  // Form states: Add/Edit collaborator (3 sections)
  const [formDataNameFirst, setFormDataNameFirst] = useState('');
  const [formDataNameLast, setFormDataNameLast] = useState('');
  const [formDataEmail, setFormDataEmail] = useState('');
  const [formDataPhone, setFormDataPhone] = useState('');
  const [formDataBirthDate, setFormDataBirthDate] = useState('1992-05-15');
  const [formDataRole, setFormDataRole] = useState('');
  const [formDataDept, setFormDataDept] = useState('RH');
  const [formDataManagerId, setFormDataManagerId] = useState('');
  const [formDataEntryDate, setFormDataEntryDate] = useState('2026-06-18');
  const [formDataContract, setFormDataContract] = useState<ContractType>('CDI');
  const [formDataContractDuration, setFormDataContractDuration] = useState('');
  const [formDataInitialStatus, setFormDataInitialStatus] = useState<EmployeeAccountStatus>('Actif');
  const [formDataPlatformRole, setFormDataPlatformRole] = useState<PlatformRole>('Salarié');
  const [formDataTempPassword, setFormDataTempPassword] = useState('Entreprise2026!');
  const [formDataSendCredentials, setFormDataSendCredentials] = useState(true);
  const [formSuccessMessage, setFormSuccessMessage] = useState(false);

  // Pagination and multiple selection states
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Deactivation modal state
  const [deactivateReason, setDeactivateReason] = useState('Départ de l\'entreprise');
  const [deactivateDate, setDeactivateDate] = useState('2026-06-18');
  const [deactivateArchive, setDeactivateArchive] = useState(true);

  // Elimination modal state
  const [deleteInputName, setDeleteInputName] = useState('');

  // Initial stats
  const departments = ['Tous', 'RH', 'Finance', 'Commercial', 'Technique', 'Direction', 'Marketing', 'Engineering'];
  const contracts = ['Tous', 'CDI', 'CDD', 'Alternance', 'Intérim', 'Stage'];

  // Random password helper
  const handleGeneratePassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let autoPass = "";
    for (let i = 0; i < 12; i++) {
      autoPass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormDataTempPassword(autoPass);
  };

  // Open Add modal with default fields
  const triggerAddModal = () => {
    setFormDataNameFirst('');
    setFormDataNameLast('');
    setFormDataEmail('');
    setFormDataPhone('');
    setFormDataBirthDate('1994-06-18');
    setFormDataRole('');
    setFormDataDept('Technique');
    setFormDataManagerId('emp-1');
    setFormDataEntryDate('2026-06-18');
    setFormDataContract('CDI');
    setFormDataContractDuration('');
    setFormDataInitialStatus('Actif');
    setFormDataPlatformRole('Salarié');
    setFormDataTempPassword('Entreprise2026!');
    setFormDataSendCredentials(true);
    setFormSuccessMessage(false);
    setIsAddModalOpen(true);
  };

  // Open Edit modal with loaded details
  const triggerEditModal = (emp: Employee) => {
    setTargetEmployee(emp);
    setFormDataNameFirst(emp.firstName || '');
    setFormDataNameLast(emp.lastName || '');
    setFormDataEmail(emp.email || '');
    setFormDataPhone(emp.phone || '');
    setFormDataBirthDate(emp.dateOfBirth || '1990-01-01');
    setFormDataRole(emp.role || '');
    setFormDataDept(emp.department || 'Technique');
    setFormDataManagerId(emp.managerId || 'emp-1');
    setFormDataEntryDate(emp.entryDate || '2026-06-18');
    setFormDataContract(emp.contractType || 'CDI');
    setFormDataContractDuration(emp.contractDuration || '');
    setFormDataInitialStatus(emp.accountStatus || 'Actif');
    setFormDataPlatformRole(emp.platformRole || 'Salarié');
    setFormDataTempPassword('*******');
    setFormDataSendCredentials(false);
    setFormSuccessMessage(false);
    setIsEditModalOpen(true);
  };

  // Form submission: Create
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newEmp: Employee = {
      id: 'emp-' + Date.now(),
      firstName: formDataNameFirst,
      lastName: formDataNameLast,
      email: formDataEmail,
      phone: formDataPhone,
      dateOfBirth: formDataBirthDate,
      role: formDataRole,
      department: formDataDept,
      managerId: formDataManagerId,
      managerName: employees.find(v => v.id === formDataManagerId)?.lastName || 'Sarah Connor',
      entryDate: formDataEntryDate,
      contractType: formDataContract,
      contractDuration: formDataContractDuration,
      accountStatus: formDataInitialStatus,
      platformRole: formDataPlatformRole,
      temporaryPassword: formDataTempPassword,
      sendCredentials: formDataSendCredentials,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${formDataNameFirst}%20${formDataNameLast}&backgroundType=gradientLinear`,
    };

    onAddEmployee(newEmp);
    setFormSuccessMessage(true);
    triggerGlobalToast(`✓ Collaborateur ${newEmp.firstName} ${newEmp.lastName} ajouté.`);
  };

  // Form submission: Update
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetEmployee) return;

    const updatedEmp: Employee = {
      ...targetEmployee,
      firstName: formDataNameFirst,
      lastName: formDataNameLast,
      email: formDataEmail,
      phone: formDataPhone,
      dateOfBirth: formDataBirthDate,
      role: formDataRole,
      department: formDataDept,
      managerId: formDataManagerId,
      managerName: employees.find(v => v.id === formDataManagerId)?.lastName || targetEmployee.managerName,
      entryDate: formDataEntryDate,
      contractType: formDataContract,
      contractDuration: formDataContractDuration,
      accountStatus: formDataInitialStatus,
      platformRole: formDataPlatformRole,
    };

    onUpdateEmployee(updatedEmp);
    setIsEditModalOpen(false);
    if (activeProfileEmployee && activeProfileEmployee.id === updatedEmp.id) {
      setActiveProfileEmployee(updatedEmp);
    }
    triggerGlobalToast(`✓ Enregistrement des modifications de ${updatedEmp.firstName} ${updatedEmp.lastName}.`);
  };

  // Action: Deactivate de-authenticates employee
  const handleDeactivateConfirm = () => {
    if (!targetEmployee) return;
    onDeactivateEmployee(targetEmployee.id, deactivateReason);
    setIsDeactivateModalOpen(false);
    
    // update current profile detail if open
    if (activeProfileEmployee && activeProfileEmployee.id === targetEmployee.id) {
      setActiveProfileEmployee({
        ...activeProfileEmployee,
        accountStatus: 'Inactif'
      });
    }

    triggerGlobalToast(`✓ Compte de ${targetEmployee.firstName} ${targetEmployee.lastName} désactivé.`);
  };

  // Action: Destroy permanently
  const handleDeleteConfirm = () => {
    if (!targetEmployee) return;
    onDeleteEmployee(targetEmployee.id);
    setIsDeleteModalOpen(false);
    setActiveProfileEmployee(null); // Close detail if deleting that employee
    triggerGlobalToast(`✓ Compte de ${targetEmployee.firstName} ${targetEmployee.lastName} définitivement supprimé.`);
  };

  // Filter computations
  const filteredEmployees = employees.filter((emp) => {
    const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase()) || emp.role.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesStatus = true;
    if (selectedStatus !== 'Tous') {
      if (selectedStatus === 'Actifs') matchesStatus = emp.accountStatus === 'Actif';
      else if (selectedStatus === 'Inactifs') matchesStatus = emp.accountStatus === 'Inactif';
      else if (selectedStatus === 'En période d\'essai') matchesStatus = emp.accountStatus === 'Essai';
      else if (selectedStatus === 'En congé') matchesStatus = emp.accountStatus === 'Congé';
    }

    const matchesDept = selectedDepartment === 'Tous' || emp.department === selectedDepartment || (selectedDepartment === 'RH' && emp.department === 'Ressources Humaines');
    const matchesContract = selectedContract === 'Tous' || emp.contractType === selectedContract;

    return matchesSearch && matchesStatus && matchesDept && matchesContract;
  }).sort((a, b) => {
    if (sortBy === 'name-asc') {
      return a.lastName.localeCompare(b.lastName);
    } else if (sortBy === 'date-entry') {
      return new Date(b.entryDate || '').getTime() - new Date(a.entryDate || '').getTime();
    } else if (sortBy === 'dept') {
      return a.department.localeCompare(b.department);
    }
    return 0;
  });

  // Pagination computations
  const totalFiltered = filteredEmployees.length;
  const itemsPerPage = 10;
  const totalPages = Math.ceil(totalFiltered / itemsPerPage) || 1;
  const activePage = Math.min(currentPage, totalPages);
  const paginatedEmployees = filteredEmployees.slice((activePage - 1) * itemsPerPage, activePage * itemsPerPage);

  const getStatusBadgeClass = (status?: EmployeeAccountStatus) => {
    switch (status) {
      case 'Actif':
        return 'bg-[#E1F5EE] text-[#0F6E56] border-[0.5px] border-[#0F6E56]/10';
      case 'Inactif':
        return 'bg-[#F1EFE8] text-[#5F5E5A] border-[0.5px] border-[#5F5E5A]/10';
      case 'Essai':
        return 'bg-[#FAEEDA] text-[#854F0B] border-[0.5px] border-[#854F0B]/10';
      case 'Congé':
        return 'bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-[#634FFF]/10';
      default:
        return 'bg-[#F1EFE8] text-[#5F5E5A]';
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return (firstName[0] || '') + (lastName[0] || '');
  };

  // Interactive adjustments within detailed section
  const handleAddLeaveDaysSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfileEmployee) return;
    const diffNum = parseFloat(adjustDaysCount);
    if (isNaN(diffNum)) return;

    onAdjustLeaveDays(activeProfileEmployee.id, diffNum, adjustDaysReason);
    
    // add to log history
    setAdjustHistory(prev => [
      { date: '2026-06-18 12:20', diff: diffNum, reason: adjustDaysReason },
      ...prev
    ]);

    setShowAdjustDaysModal(false);
    triggerGlobalToast(`✓ Solde de congés ajusté de ${diffNum > 0 ? '+' : ''}${diffNum} jours.`);
  };

  // Helper profile stats
  const profileRequests = activeProfileEmployee 
    ? leaveRequests.filter(r => r.employeeId === activeProfileEmployee.id || r.employeeName === `${activeProfileEmployee.firstName} ${activeProfileEmployee.lastName}`)
    : [];

  const profileDocs = activeProfileEmployee
    ? documents.filter(d => d.assignedToId === activeProfileEmployee.id)
    : [];

  // If viewing detailed profile explorer
  if (activeProfileEmployee) {
    const emp = activeProfileEmployee;
    const initials = getInitials(emp.firstName, emp.lastName);
    return (
      <div className="flex-1 bg-white dark:bg-[#09090B] min-h-screen flex flex-col font-sans overflow-x-hidden">
        {/* Navigation Bar */}
        <header className="h-16 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 px-6 flex items-center justify-between shrink-0">
          <button 
            onClick={() => setActiveProfileEmployee(null)}
            className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#634FFF] hover:underline cursor-pointer"
          >
            ← Retour à l'annuaire
          </button>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-[#888888] uppercase tracking-widest">
              Identifiant : {emp.id}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono uppercase ${getStatusBadgeClass(emp.accountStatus)}`}>
              {emp.accountStatus || 'Actif'}
            </span>
          </div>
        </header>

        {/* 2 Column Profile Explorer Grid Layout */}
        <div className="flex-1 p-6 max-w-7xl w-full mx-auto grid grid-cols-1 md:grid-cols-10 gap-6 overflow-y-auto">
          
          {/* Left Column 30% width (md:col-span-3) */}
          <div className="md:col-span-3 space-y-4">
            <div className="border-[0.5px] border-[#E5E4E0] dark:border-zinc-800 rounded-xl p-5 text-center bg-[#FBFBFA] dark:bg-[#18181b] space-y-4">
              <div className="relative inline-block">
                <img 
                  src={emp.avatarUrl} 
                  alt="" 
                  className="w-20 h-20 rounded-full mx-auto object-cover border-[0.5px] border-zinc-200" 
                />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#080808] dark:text-zinc-100">
                  {emp.firstName} {emp.lastName}
                </h3>
                <p className="text-[11px] text-[#888888] font-sans h-4 leading-none truncate mt-0.5">
                  {emp.role}
                </p>
                <p className="text-[10px] text-zinc-400 font-mono mt-1">
                  {emp.department}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 justify-center py-2">
                <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-zinc-200 text-zinc-700">
                  {emp.contractType || 'CDI'}
                </span>
                <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-[#F0EEFF] text-[#634FFF]">
                  {emp.platformRole || 'Salarié'}
                </span>
              </div>

              {/* Administrative Quick Actions */}
              <div className="pt-4 border-t-[0.5px] border-zinc-200 dark:border-zinc-700 flex flex-col gap-2">
                <button
                  onClick={() => triggerEditModal(emp)}
                  className="w-full py-1.5 px-3 bg-[#634FFF] text-white hover:bg-[#F0EEFF] hover:text-[#634FFF] border border-transparent rounded-lg font-mono text-xs font-bold transition-all cursor-pointer"
                >
                  Modifier le profil
                </button>
                <button
                  onClick={() => {
                    setTargetEmployee(emp);
                    setIsDeactivateModalOpen(true);
                  }}
                  className="w-full py-1.5 px-3 border border-red-200 hover:bg-red-50 text-red-600 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer"
                >
                  Désactiver le compte
                </button>
              </div>
            </div>

            {/* Emergency Contacts card */}
            <div className="border-[0.5px] border-[#E5E4E0] dark:border-zinc-800 rounded-xl p-4 bg-white dark:bg-[#18181b] space-y-2.5 text-left text-xs">
              <h4 className="font-semibold font-mono text-[10px] text-zinc-400 uppercase tracking-widest">Hiérarchie</h4>
              <div className="space-y-1 bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded border border-zinc-100">
                <p className="text-zinc-500 text-[10px]">Manager direct :</p>
                <p className="font-bold text-zinc-800 dark:text-zinc-200">{emp.managerName || 'Sarah Connor'}</p>
              </div>
            </div>
          </div>

          {/* Right Column 70% width (md:col-span-7) */}
          <div className="md:col-span-7 flex flex-col space-y-4">
            {/* Tabs selector */}
            <div className="border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 flex items-center shrink-0">
              {[
                { id: 'info' as const, label: 'Informations' },
                { id: 'docs' as const, label: 'Documents' },
                { id: 'conges' as const, label: 'Congés' },
                { id: 'activity' as const, label: 'Activité' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveProfileTab(tab.id)}
                  className={`px-4 py-2 text-xs font-mono font-bold tracking-tight border-b-2 -mb-[1px] transition-all cursor-pointer ${
                    activeProfileTab === tab.id
                      ? 'border-[#634FFF] text-[#634FFF]'
                      : 'border-transparent text-[#888888] hover:text-[#080808]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB CONTENTS */}
            <div className="flex-1 bg-white p-2 text-left">
              
              {/* TAB 1: INFORMATIONS */}
              {activeProfileTab === 'info' && (
                <div className="space-y-4 max-w-lg">
                  <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider">Données contractuelles</h3>
                  
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800 space-y-2.5">
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2 text-[#888888]">
                        <Mail className="w-4 h-4 text-zinc-400" />
                        <span className="text-xs">Email professionnel</span>
                      </div>
                      <span className="text-xs font-medium text-[#080808] dark:text-zinc-200">{emp.email}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2 text-[#888888]">
                        <Phone className="w-4 h-4 text-zinc-400" />
                        <span className="text-xs">Téléphone mobile</span>
                      </div>
                      <span className="text-xs font-medium text-[#080808] dark:text-zinc-200">{emp.phone || '+33 6 12 34 56 78'}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2 text-[#888888]">
                        <Calendar className="w-4 h-4 text-[#634FFF]" />
                        <span className="text-xs">Date d'embauche</span>
                      </div>
                      <span className="text-xs font-mono text-[#080808] dark:text-zinc-200 bg-zinc-50 border px-2 py-0.5 rounded">
                        {emp.entryDate ? emp.entryDate.split('-').reverse().join('/') : '18/06/2026'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2 text-[#888888]">
                        <User className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs">Manager référent</span>
                      </div>
                      <span className="text-xs font-sans text-neutral-800 dark:text-zinc-200 font-bold">
                        {emp.managerName || 'Sarah Connor'}
                      </span>
                    </div>

                    {emp.dateOfBirth && (
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-2 text-[#888888]">
                          <Calendar className="w-4 h-4 text-zinc-400" />
                          <span className="text-xs">Date de naissance</span>
                        </div>
                        <span className="text-xs font-mono text-zinc-800 dark:text-zinc-300">
                          {emp.dateOfBirth.split('-').reverse().join('/')}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2 text-[#888888]">
                        <Building className="w-4 h-4 text-indigo-600" />
                        <span className="text-xs">Rattachement</span>
                      </div>
                      <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded">
                        {emp.department}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ASSIGNED DOCUMENTS */}
              {activeProfileTab === 'docs' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider">Fichiers rattachés</h3>
                    <button
                      onClick={() => {
                        setSelectedDocEmployee(emp);
                        triggerGlobalToast(`Ouverture rapide de l'attribution pour ${emp.firstName}`);
                      }}
                      className="text-xs font-mono font-bold text-[#634FFF] hover:underline"
                    >
                      + Ajouter un document
                    </button>
                  </div>

                  {profileDocs.length === 0 ? (
                    <div className="border border-dashed border-zinc-200 rounded-xl p-6 text-center text-zinc-400 font-mono text-xs">
                      Aucun document n'est actuellement assigné à ce salarié.
                    </div>
                  ) : (
                    <div className="space-y-2 max-w-xl">
                      {profileDocs.map((doc) => (
                        <div 
                          key={doc.id}
                          className="p-3 border-[0.5px] border-zinc-200 rounded-xl flex items-center justify-between bg-zinc-50 hover:bg-white transition-all text-xs"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-[#634FFF]" />
                            <div className="text-left">
                              <p className="font-bold text-zinc-800">{doc.name}</p>
                              <p className="text-[10px] text-zinc-450 font-mono">
                                Type : {doc.type} • Publié le {doc.date}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1.5 font-mono">
                            <span className="text-[10px] text-zinc-400">{doc.size}</span>
                            <button
                              onClick={() => triggerGlobalToast(`✓ Téléchargement du document ${doc.name}...`)}
                              className="p-1 text-zinc-600 hover:text-[#634FFF] cursor-pointer"
                              aria-label="Télécharger le fichier"
                            >
                              <Download className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: CONGES */}
              {activeProfileTab === 'conges' && (
                <div className="space-y-5">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-mono uppercase text-zinc-400 tracking-wider">Solde des congés actuels</h3>
                    <button
                      onClick={() => setShowAdjustDaysModal(true)}
                      className="px-2.5 py-1 text-[11px] font-mono font-bold bg-[#F0EEFF] border border-[#634FFF]/20 text-[#634FFF] rounded cursor-pointer hover:bg-[#634FFF] hover:text-white transition-all"
                    >
                      + Ajouter / Déduire du solde
                    </button>
                  </div>

                  {/* Solde active boxes */}
                  <div className="grid grid-cols-3 gap-3 max-w-sm">
                    <div className="p-3 bg-[#F8F7FF] rounded-xl border border-[#634FFF]/10 text-center">
                      <span className="text-[10px] text-zinc-400 block font-mono">Congés payés</span>
                      <strong className="text-16px text-[#634FFF] font-mono">25.5 j</strong>
                    </div>
                    <div className="p-3 bg-[#F8F7FF] rounded-xl border border-[#634FFF]/10 text-center">
                      <span className="text-[10px] text-zinc-400 block font-mono">RTT</span>
                      <strong className="text-16px text-[#634FFF] font-mono">6.0 j</strong>
                    </div>
                    <div className="p-3 bg-[#F8F7FF] rounded-xl border border-[#634FFF]/10 text-center">
                      <span className="text-[10px] text-zinc-400 block font-mono">Récupération</span>
                      <strong className="text-16px text-emerald-600 font-mono">3.0 j</strong>
                    </div>
                  </div>

                  {/* History of changes */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-mono text-zinc-450 uppercase tracking-wide">Journal des approbations & dotations</h4>
                    <div className="border border-zinc-200 rounded-lg overflow-hidden max-w-md text-xs bg-white">
                      <table className="w-full text-left font-mono">
                        <thead className="bg-zinc-50 border-b text-[9px] text-zinc-450">
                          <tr>
                            <th className="p-2">Date</th>
                            <th className="p-2">Quantité</th>
                            <th className="p-2">Motif</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y text-[11px]">
                          {adjustHistory.map((item, idx) => (
                            <tr key={idx} className="hover:bg-zinc-50">
                              <td className="p-2 text-zinc-400">{item.date}</td>
                              <td className={`p-2 font-bold ${item.diff > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                                {item.diff > 0 ? '+' : ''}{item.diff} j
                              </td>
                              <td className="p-2 text-zinc-800">{item.reason}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: ACTIVITE REGISTRATION */}
              {activeProfileTab === 'activity' && (
                <div className="space-y-4 text-left max-w-xl">
                  <h3 className="text-xs font-mono uppercase text-[#888888] tracking-widest">Journal des actions</h3>
                  
                  <div className="border-l-2 border-zinc-200 pl-4 py-2 space-y-4">
                    <div className="relative">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-[#634FFF] border-2 border-white" />
                      <p className="text-xs font-bold text-zinc-800">Uploade de l'avenant v2</p>
                      <p className="text-[10px] text-zinc-400 font-mono mt-0.5">18/06/2026 à 10:48</p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-[#634FFF] border-2 border-white" />
                      <p className="text-xs font-bold text-zinc-800">Connexion sécurisée réussie</p>
                      <p className="text-[10px] text-zinc-400 font-mono mt-0.5">18/06/2026 à 08:30 • IP : 192.168.1.42</p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-emerald-600 border-2 border-white" />
                      <p className="text-xs font-bold text-zinc-800">Création initiale du compte par Sarah Connor</p>
                      <p className="text-[10px] text-zinc-400 font-mono mt-0.5">15/06/2026 à 14:15</p>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>

        {/* Adjust days quick modal inside detail page */}
        {showAdjustDaysModal && (
          <div 
            className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 text-left"
            onClick={() => setShowAdjustDaysModal(false)}
          >
            <form 
              onSubmit={handleAddLeaveDaysSubmit}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl border p-5 max-w-[340px] w-full space-y-3 dark:bg-[#18181b]"
            >
              <h3 className="text-xs font-mono font-bold uppercase text-zinc-800 dark:text-zinc-250">Ajuster le solde de congés</h3>
              
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-zinc-450 uppercase">Nombre de jours (positif ou négatif)</label>
                <input
                  type="number"
                  step="0.5"
                  className="w-full text-xs px-2.5 py-1.5 border rounded outline-none dark:bg-zinc-800"
                  value={adjustDaysCount}
                  onChange={(e) => setAdjustDaysCount(e.target.value)}
                  placeholder="Ex: 2.5 ou -1"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-zinc-450 uppercase">Motif de l'ajustement</label>
                <input
                  type="text"
                  className="w-full text-xs px-2.5 py-1.5 border rounded outline-none dark:bg-zinc-800"
                  value={adjustDaysReason}
                  onChange={(e) => setAdjustDaysReason(e.target.value)}
                  placeholder="Ex: Prime exceptionnelle"
                  required
                />
              </div>

              <div className="pt-2 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowAdjustDaysModal(false)}
                  className="text-xs px-3 py-1.5 border rounded font-mono cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="text-xs px-4 py-1.5 bg-[#634FFF] text-white rounded font-mono cursor-pointer"
                >
                  Confirmer
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // STANDARD VIEW MODE (Listing Cards and Table of Employees)
  return (
    <div className="flex-1 bg-white dark:bg-[#09090B] min-h-screen flex flex-col font-sans overflow-x-hidden">
      
      {/* Header section with counts and actions */}
      <header className="h-16 border-b-[0.5px] border-[#E5E4E0] px-6 flex items-center justify-between shrink-0 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold text-[#080808] dark:text-zinc-100 font-mono uppercase tracking-tight">
            Collaborateurs
          </h2>
          <span className="text-xs text-[#0F6E56] bg-[#E1F5EE] px-2 py-0.5 rounded font-mono font-bold leading-tight">
            {employees.length} collaborateurs inscrits
          </span>
        </div>

        <button
          onClick={triggerAddModal}
          className="px-3 py-1.5 bg-[#634FFF] hover:bg-[#F0EEFF] text-white hover:text-[#634FFF] hover:border-[#634FFF] border border-transparent rounded-lg font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          aria-label="Enregistrer un nouveau collaborateur"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ajouter un collaborateur</span>
        </button>
      </header>

      {/* Main Container list */}
      <div className="p-6 space-y-4 flex-1 max-w-7xl w-full mx-auto flex flex-col overflow-y-auto">
        
        {/* Toolbar filter */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between shrink-0">
          
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher par nom ou rôle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-[#F8F7FF] border-[0.5px] border-[#E5E4E0] rounded-xl text-xs w-full focus:border-[#634FFF] focus:bg-white outline-none dark:bg-zinc-800"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Department dropdown */}
            <div className="flex items-center gap-1.5 border-[0.5px] border-[#E5E4E0] rounded-lg px-2.5 py-1.5 bg-white font-mono dark:bg-zinc-800 dark:border-zinc-700">
              <span className="text-[#888888]">Service :</span>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="outline-none bg-transparent cursor-pointer font-bold text-[#080808] dark:text-zinc-100 h-4 leading-none"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* Contract type filter */}
            <div className="flex items-center gap-1.5 border-[0.5px] border-[#E5E4E0] rounded-lg px-2.5 py-1.5 bg-white font-mono dark:bg-zinc-800 dark:border-zinc-700">
              <span className="text-[#888888]">Contrat :</span>
              <select
                value={selectedContract}
                onChange={(e) => setSelectedContract(e.target.value)}
                className="outline-none bg-transparent cursor-pointer font-bold text-[#080808] dark:text-zinc-100 h-4 leading-none"
              >
                {contracts.map((contract) => (
                  <option key={contract} value={contract}>{contract}</option>
                ))}
              </select>
            </div>

            {/* Sort criterion */}
            <div className="flex items-center gap-1.5 border-[0.5px] border-[#E5E4E0] rounded-lg px-2.5 py-1.5 bg-white font-mono dark:bg-zinc-800 dark:border-zinc-700">
              <span className="text-[#888888]">Tri :</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="outline-none bg-transparent cursor-pointer font-bold text-[#080808] dark:text-zinc-100 h-4 leading-none"
              >
                <option value="name-asc">Nom A-Z</option>
                <option value="date-entry">Date d'entrée ↓</option>
                <option value="dept">Service</option>
              </select>
            </div>
          </div>
        </div>

        {/* Chips for account statuses */}
        <div className="flex flex-wrap gap-1.5 items-center shrink-0">
          <span className="text-[10px] font-mono text-[#888888] uppercase tracking-widest mr-2">Statut :</span>
          {['Tous', 'Actifs', 'Inactifs', 'En période d\'essai', 'En congé'].map((status) => {
            const isActive = selectedStatus === status;
            return (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-3 py-1 font-mono text-[10px] uppercase font-bold tracking-tight border-[0.5px] rounded transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#F0EEFF] text-[#634FFF] border-[#634FFF]'
                    : 'bg-white text-[#888888] border-[#E5E4E0] hover:text-[#080808] dark:bg-zinc-800 dark:border-zinc-700'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        {/* Tableau des collaborateurs (as requested exactly) */}
        <div className="flex-1 min-h-[300px] border-[0.5px] border-[#E5E4E0] dark:border-zinc-800 rounded-xl overflow-x-auto bg-white dark:bg-[#18181B] flex flex-col justify-between">
          <table className="w-full text-left text-xs text-sans">
            <thead className="bg-[#FBFBFA] dark:bg-zinc-800 text-[10px] uppercase font-mono tracking-widest text-[#080808]/50 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 sticky top-0 z-10">
              <tr>
                <th className="py-3 px-4 w-10">
                  <input 
                    type="checkbox" 
                    checked={paginatedEmployees.length > 0 && paginatedEmployees.every(emp => selectedEmployeeIds.includes(emp.id))}
                    onChange={(e) => {
                      if (e.target.checked) {
                        const pageIds = paginatedEmployees.map(emp => emp.id);
                        setSelectedEmployeeIds(prev => Array.from(new Set([...prev, ...pageIds])));
                      } else {
                        const pageIds = paginatedEmployees.map(emp => emp.id);
                        setSelectedEmployeeIds(prev => prev.filter(id => !pageIds.includes(id)));
                      }
                    }}
                    className="rounded text-[#634FFF] cursor-pointer" 
                  />
                </th>
                <th className="py-3 px-4 font-semibold w-12 text-center">Profil</th>
                <th className="py-3 px-4 font-semibold">Nom complet</th>
                <th className="py-3 px-4 font-semibold">Poste</th>
                <th className="py-3 px-4 font-semibold">Département</th>
                <th className="py-3 px-4 font-semibold">Type contrat</th>
                <th className="py-3 px-4 font-semibold">Date d'entrée</th>
                <th className="py-3 px-4 font-semibold">Statut</th>
                <th className="py-3 px-4 font-semibold text-right max-w-[150px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E4E0] dark:divide-zinc-800">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-16 px-4">
                    <div className="flex flex-col items-center justify-center text-center animate-[fadeIn_200ms_ease-out] max-w-sm mx-auto font-sans">
                      <div className="space-y-4 flex flex-col items-center">
                        <div className="w-14 h-14 bg-[#F0EEFF] text-[#634FFF] rounded-full flex items-center justify-center border-[0.5px] border-[#634FFF]/10">
                          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide text-[#634FFF]">
                            <line x1="2" y1="2" x2="22" y2="22" />
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[#080808] dark:text-zinc-100">Aucun collaborateur trouvé</h3>
                          <p className="text-xs text-[#080808]/50 mt-1.5 leading-relaxed dark:text-zinc-400">
                            Aucun collaborateur ne correspond à vos filtres actifs ou à votre terme de recherche. Le registre du personnel est configuré sur les départements, types de contrats et statuts d'activité.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setSearchQuery('');
                            setSelectedStatus('Tous');
                            setSelectedDepartment('Tous');
                            setSelectedContract('Tous');
                            setCurrentPage(1);
                          }}
                          className="mt-2 px-5 py-2 bg-[#634FFF] text-white rounded-lg text-xs font-bold font-mono tracking-tight transition-all duration-150 hover:bg-[#634FFF]/90 active:scale-95 border-[0.5px] border-transparent cursor-pointer"
                        >
                          Réinitialiser les filtres
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedEmployees.map((emp) => {
                  const initials = getInitials(emp.firstName, emp.lastName);
                  return (
                    <tr key={emp.id} className="hover:bg-[#F8F7FF]/50 transition-colors">
                      <td className="py-3 px-4">
                        <input 
                          type="checkbox" 
                          checked={selectedEmployeeIds.includes(emp.id)}
                          onChange={() => {
                            if (selectedEmployeeIds.includes(emp.id)) {
                              setSelectedEmployeeIds(prev => prev.filter(id => id !== emp.id));
                            } else {
                              setSelectedEmployeeIds(prev => [...prev, emp.id]);
                            }
                          }}
                          className="rounded text-[#634FFF] cursor-pointer" 
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center">
                          <img 
                            src={emp.avatarUrl} 
                            alt="" 
                            className="w-9 h-9 rounded-full object-cover border-[0.5px] border-[#E5E4E0]"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#080808] dark:text-zinc-100 font-sans text-xs">
                          {emp.firstName} {emp.lastName}
                        </p>
                        <p className="text-[10px] text-zinc-400 font-mono select-all">
                          {emp.email}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-[#080808]/80 dark:text-zinc-300 font-sans">
                        {emp.role}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[11px] text-neutral-600 dark:text-zinc-400 font-sans">
                          {emp.department}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-indigo-100">
                          {emp.contractType || 'CDI'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#888888]">
                        {emp.entryDate ? emp.entryDate.split('-').reverse().join('/') : '15/06/2024'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-mono uppercase font-bold tracking-tight ${getStatusBadgeClass(emp.accountStatus)}`}>
                          {emp.accountStatus || 'Actif'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setActiveProfileTab('info');
                              setActiveProfileEmployee(emp);
                            }}
                            className="p-1 text-[#080808]/60 hover:text-[#634FFF] hover:bg-[#F0EEFF] border-[0.5px] border-transparent hover:border-zinc-300 rounded transition"
                            aria-label={`Voir la fiche complète de ${emp.firstName}`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => triggerEditModal(emp)}
                            className="p-1 text-zinc-600 hover:text-black hover:bg-zinc-50 border-[0.5px] border-transparent hover:border-zinc-300 rounded transition"
                            aria-label={`Modifier les informations de ${emp.firstName}`}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setTargetEmployee(emp);
                              setDeactivateReason('Départ de l\'entreprise');
                              setIsDeactivateModalOpen(true);
                            }}
                            className="p-1 text-amber-600 hover:bg-amber-50 hover:border-amber-200 border-[0.5px] border-transparent rounded transition cursor-pointer"
                            aria-label={`Désactiver temporairement ${emp.firstName}`}
                          >
                            <Lock className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setTargetEmployee(emp);
                              setDeleteInputName('');
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 hover:border-red-200 border-[0.5px] border-transparent rounded transition cursor-pointer"
                            aria-label={`Supprimer définitivement ${emp.firstName}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* Table pagination controller feet */}
          <div className="p-4 bg-[#FBFBFA] dark:bg-zinc-850 border-t-[0.5px] border-[#E5E4E0] dark:border-zinc-800 flex items-center justify-between font-sans text-xs">
            <span className="text-zinc-500 font-mono text-[11px]">
              Affichage {totalFiltered === 0 ? 0 : (activePage - 1) * itemsPerPage + 1}-{Math.min(activePage * itemsPerPage, totalFiltered)} sur {totalFiltered}
            </span>
            <div className="flex gap-2.5 items-center">
              <button
                type="button"
                disabled={activePage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="p-1 px-2.5 bg-white border border-[#E5E4E0] hover:bg-neutral-50 text-[11px] font-mono font-bold rounded cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed text-zinc-700"
              >
                &lt;
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                if (totalPages > 5 && pageNum !== 1 && pageNum !== totalPages && Math.abs(pageNum - activePage) > 1) {
                  if (pageNum === 2 || pageNum === totalPages - 1) {
                    return <span key={pageNum} className="text-zinc-400 font-mono text-[11px]">...</span>;
                  }
                  return null;
                }
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`p-1 px-2.5 text-[11px] font-mono font-bold border rounded transition cursor-pointer ${
                      activePage === pageNum 
                        ? 'bg-[#634FFF] border-[#634FFF] text-white' 
                        : 'bg-white border-[#E5E4E0] text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={activePage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="p-1 px-2.5 bg-white border border-[#E5E4E0] hover:bg-neutral-50 text-[11px] font-mono font-bold rounded cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed text-zinc-700"
              >
                &gt;
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODALE 1 : CREER UN NOUVEAU COLLABORATEUR (520px) */}
      {isAddModalOpen && (
        <div 
          className="fixed inset-0 bg-[#080808]/40 z-50 flex items-center justify-center p-4 text-left font-sans"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div 
            className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-[520px] rounded-xl overflow-hidden flex flex-col dark:bg-[#18181B]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 bg-[#FBFBFA] dark:bg-zinc-850 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 shrink-0">
              <h3 className="text-xs font-bold font-mono uppercase text-[#080808] dark:text-zinc-100">
                Ajouter un collaborateur
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4 text-zinc-400" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-5 overflow-y-auto max-h-[75vh]">
              {formSuccessMessage ? (
                <div className="text-center py-6 space-y-4">
                  <div className="mx-auto w-12 h-12 rounded-full bg-[#E1F5EE] border-[0.5px] border-[#0F6E56]/40 text-[#0F6E56] flex items-center justify-center text-lg font-bold">
                    ✓
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#0F6E56]">✓ Collaborateur créé avec succès</h4>
                    <p className="text-xs text-[#888888] mt-1">
                      Un email de bienvenue contenant ses identifiants temporaires a été envoyé avec succès.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={() => setIsAddModalOpen(false)}
                      className="w-full py-2 bg-[#634FFF] text-white font-mono text-xs font-bold rounded cursor-pointer"
                    >
                      Retourner à l'annuaire
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAddSubmit} className="space-y-5">
                  
                  {/* SECTION 1 - INFORMATIONS PERSONNELLES */}
                  <div className="space-y-3 text-left">
                    <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">1. Informations personnelles</span>
                    
                    <div className="flex items-center gap-4 py-2">
                      <div className="w-14 h-14 rounded-full bg-zinc-100 border flex items-center justify-center font-mono text-xs text-zinc-500 font-bold shrink-0">
                        {formDataNameFirst && formDataNameLast ? getInitials(formDataNameFirst, formDataNameLast) : 'PHOTO'}
                      </div>
                      <div className="text-left leading-none">
                        <span className="text-[10px] font-mono text-zinc-400 block pb-1">Avatar</span>
                        <p className="text-xs text-zinc-500 font-sans font-bold">Initiales colorées auto-générées</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">Prénom</label>
                        <input
                          type="text"
                          required
                          value={formDataNameFirst}
                          onChange={(e) => setFormDataNameFirst(e.target.value)}
                          placeholder="Ex: Clara"
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">Nom</label>
                        <input
                          type="text"
                          required
                          value={formDataNameLast}
                          onChange={(e) => setFormDataNameLast(e.target.value)}
                          placeholder="Ex: Morgan"
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">Email professionnel</label>
                      <input
                        type="email"
                        required
                        value={formDataEmail}
                        onChange={(e) => setFormDataEmail(e.target.value)}
                        placeholder="Ex: c.morgan@entreprise.com"
                        className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">Téléphone (Optionnel)</label>
                        <input
                          type="text"
                          value={formDataPhone}
                          onChange={(e) => setFormDataPhone(e.target.value)}
                          placeholder="+33 6 00 00 00 00"
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">Naissance (Optionnel)</label>
                        <input
                          type="date"
                          value={formDataBirthDate}
                          onChange={(e) => setFormDataBirthDate(e.target.value)}
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                        />
                      </div>
                    </div>
                  </div>

                  <hr className="border-t-[0.5px] border-[#E5E4E0] dark:border-zinc-800" />

                  {/* SECTION 2 - INFORMATIONS PROFESSIONNELLES */}
                  <div className="space-y-3 text-left">
                    <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">2. Informations professionnelles</span>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">Intitulé du poste</label>
                        <input
                          type="text"
                          required
                          value={formDataRole}
                          onChange={(e) => setFormDataRole(e.target.value)}
                          placeholder="Ex: Customer Success Representative"
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">Département</label>
                        <select
                          value={formDataDept}
                          onChange={(e) => setFormDataDept(e.target.value)}
                          className="w-full px-2 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none dark:bg-zinc-800 font-sans"
                        >
                          <option value="RH">RH</option>
                          <option value="Finance">Finance</option>
                          <option value="Commercial">Commercial</option>
                          <option value="Technique">Technique</option>
                          <option value="Direction">Direction</option>
                          <option value="Marketing">Marketing</option>
                          <option value="Engineering">Engineering</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">Manager direct</label>
                        <select
                          value={formDataManagerId}
                          onChange={(e) => setFormDataManagerId(e.target.value)}
                          className="w-full px-2 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none dark:bg-zinc-800"
                        >
                          {employees.map(u => (
                            <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">Date d'entrée</label>
                        <input
                          type="date"
                          required
                          value={formDataEntryDate}
                          onChange={(e) => setFormDataEntryDate(e.target.value)}
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-zinc-400 uppercase">Type de contrat</label>
                        <select
                          value={formDataContract}
                          onChange={(e) => setFormDataContract(e.target.value as ContractType)}
                          className="w-full px-2 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none dark:bg-zinc-800"
                        >
                          <option value="CDI">CDI</option>
                          <option value="CDD">CDD</option>
                          <option value="Alternance">Alternance</option>
                          <option value="Intérim">Intérim</option>
                          <option value="Stage">Stage</option>
                        </select>
                      </div>

                      {/* Display contract duration ONLY if CDD/Stage are selected */}
                      {(formDataContract === 'CDD' || formDataContract === 'Stage') ? (
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase">Durée du contrat</label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: 6 mois"
                            value={formDataContractDuration}
                            onChange={(e) => setFormDataContractDuration(e.target.value)}
                            className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                          />
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase block">Statut initial</label>
                          <div className="flex gap-4 pt-1 text-xs">
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input 
                                type="radio" 
                                name="status-init" 
                                checked={formDataInitialStatus === 'Actif'} 
                                onChange={() => setFormDataInitialStatus('Actif')}
                              />
                              <span>Actif</span>
                            </label>
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input 
                                type="radio" 
                                name="status-init" 
                                checked={formDataInitialStatus === 'Essai'} 
                                onChange={() => setFormDataInitialStatus('Essai')}
                              />
                              <span>Période d'essai</span>
                            </label>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <hr className="border-t-[0.5px] border-[#E5E4E0] dark:border-zinc-800" />

                  {/* SECTION 3 - ACCES & SECURITE */}
                  <div className="space-y-3 text-left">
                    <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">3. Accès & sécurité</span>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase block">Rôle plateforme</label>
                      <div className="flex gap-5 text-xs">
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input 
                            type="radio" 
                            name="sec-role" 
                            checked={formDataPlatformRole === 'Salarié'} 
                            onChange={() => setFormDataPlatformRole('Salarié')}
                          />
                          <div>
                            <span className="font-bold">Salarié</span>
                            <span className="text-[10px] text-zinc-400 block font-normal font-sans">Accès interface collaborateur standard</span>
                          </div>
                        </label>
                        <label className="flex items-center gap-1 cursor-pointer">
                          <input 
                            type="radio" 
                            name="sec-role" 
                            checked={formDataPlatformRole === 'Administrateur'} 
                            onChange={() => setFormDataPlatformRole('Administrateur')}
                          />
                          <div>
                            <span className="font-bold">Administrateur</span>
                            <span className="text-[10px] text-zinc-400 block font-normal font-sans">Permissions d'édition et pilotage RH</span>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-zinc-400 uppercase">Mot de passe temporaire</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={formDataTempPassword}
                          onChange={(e) => setFormDataTempPassword(e.target.value)}
                          className="flex-1 px-3 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none bg-zinc-50 dark:bg-zinc-800 tracking-wide font-mono"
                        />
                        <button
                          type="button"
                          onClick={handleGeneratePassword}
                          className="px-3 py-1.5 font-mono text-[10px] font-bold uppercase bg-zinc-100 hover:bg-zinc-200 border rounded cursor-pointer shrink-0"
                        >
                          Générer auto
                        </button>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 pt-1 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={formDataSendCredentials}
                        onChange={(e) => setFormDataSendCredentials(e.target.checked)}
                        className="rounded text-[#634FFF]"
                      />
                      <span>Envoyer les identifiants par email après la création</span>
                    </label>
                  </div>

                  <div className="pt-3 border-t-[0.5px] border-[#E5E4E0] flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="px-4 py-2 border rounded font-mono text-xs font-bold cursor-pointer hover:bg-zinc-50"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#634FFF] text-white rounded font-mono text-xs font-bold cursor-pointer hover:bg-indigo-750"
                    >
                      Créer le collaborateur
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODALE 2 : MODIFIER UN COLLABORATEUR (520px) */}
      {isEditModalOpen && targetEmployee && (
        <div 
          className="fixed inset-0 bg-[#080808]/40 z-50 flex items-center justify-center p-4 text-left font-sans"
          onClick={() => setIsEditModalOpen(false)}
        >
          <div 
            className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-[520px] rounded-xl overflow-hidden flex flex-col dark:bg-[#18181B]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 bg-[#FBFBFA] border-b-[0.5px] border-zinc-200 dark:bg-zinc-850 shrink-0">
              <h3 className="text-xs font-bold font-mono uppercase text-[#080808] dark:text-zinc-100">
                Modifier le collaborateur • {targetEmployee.firstName}
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4 text-zinc-400" />
              </button>
            </div>

            {/* Content Body */}
            <form onSubmit={handleEditSubmit} className="p-5 overflow-y-auto max-h-[75vh] space-y-5">
              
              {/* SECTION 1 - INFORMATIONS PERSONNELLES */}
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">1. Informations personnelles</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">Prénom</label>
                    <input
                      type="text"
                      required
                      value={formDataNameFirst}
                      onChange={(e) => setFormDataNameFirst(e.target.value)}
                      className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">Nom</label>
                    <input
                      type="text"
                      required
                      value={formDataNameLast}
                      onChange={(e) => setFormDataNameLast(e.target.value)}
                      className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 uppercase">Email professionnel</label>
                  <input
                    type="email"
                    required
                    value={formDataEmail}
                    onChange={(e) => setFormDataEmail(e.target.value)}
                    className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">Téléphone</label>
                    <input
                      type="text"
                      value={formDataPhone}
                      onChange={(e) => setFormDataPhone(e.target.value)}
                      className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">Naissance</label>
                    <input
                      type="date"
                      value={formDataBirthDate}
                      onChange={(e) => setFormDataBirthDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                    />
                  </div>
                </div>
              </div>

              <hr className="border-t-[0.5px] border-[#E5E4E0] dark:border-zinc-850" />

              {/* SECTION 2 - INFORMATIONS PROFESSIONNELLES */}
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">2. Informations professionnelles</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">Intitulé du poste</label>
                    <input
                      type="text"
                      required
                      value={formDataRole}
                      onChange={(e) => setFormDataRole(e.target.value)}
                      className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">Département</label>
                    <select
                      value={formDataDept}
                      onChange={(e) => setFormDataDept(e.target.value)}
                      className="w-full px-2 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none dark:bg-zinc-800"
                    >
                      <option value="RH">RH</option>
                      <option value="Finance">Finance</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Technique">Technique</option>
                      <option value="Direction">Direction</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Engineering">Engineering</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">Manager direct</label>
                    <select
                      value={formDataManagerId}
                      onChange={(e) => setFormDataManagerId(e.target.value)}
                      className="w-full px-2 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none dark:bg-zinc-800"
                    >
                      {employees.filter(u => u.id !== targetEmployee.id).map(u => (
                        <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">Date d'entrée</label>
                    <input
                      type="date"
                      required
                      value={formDataEntryDate}
                      onChange={(e) => setFormDataEntryDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">Type de contrat</label>
                    <select
                      value={formDataContract}
                      onChange={(e) => setFormDataContract(e.target.value as ContractType)}
                      className="w-full px-2 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none dark:bg-zinc-800"
                    >
                      <option value="CDI">CDI</option>
                      <option value="CDD">CDD</option>
                      <option value="Alternance">Alternance</option>
                      <option value="Intérim">Intérim</option>
                      <option value="Stage">Stage</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase block">Statut du collaborateur</label>
                    <select
                      value={formDataInitialStatus}
                      onChange={(e) => setFormDataInitialStatus(e.target.value as EmployeeAccountStatus)}
                      className="w-full px-2 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none dark:bg-zinc-800"
                    >
                      <option value="Actif">Actif</option>
                      <option value="Essai">Période d'essai</option>
                      <option value="Congé">En congé</option>
                      <option value="Inactif">Inactif</option>
                    </select>
                  </div>
                </div>
              </div>

              <hr className="border-t-[0.5px] border-[#E5E4E0] dark:border-zinc-850" />

              {/* SECTION 3 - ACCES */}
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">3. Accès de sécurité</span>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 uppercase block">Rôle plateforme</label>
                  <div className="flex gap-4 text-xs pt-1">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input 
                        type="radio" 
                        name="edit-sec-role" 
                        checked={formDataPlatformRole === 'Salarié'} 
                        onChange={() => setFormDataPlatformRole('Salarié')}
                      />
                      <span>Salarié</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input 
                        type="radio" 
                        name="edit-sec-role" 
                        checked={formDataPlatformRole === 'Administrateur'} 
                        onChange={() => setFormDataPlatformRole('Administrateur')}
                      />
                      <span>Administrateur</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t-[0.5px] border-zinc-200 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 border rounded font-mono text-xs font-bold cursor-pointer hover:bg-zinc-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#634FFF] text-white rounded font-mono text-xs font-bold cursor-pointer"
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODALE 3 : DESACTIVER LE COMPTE (alert bicolore #FAEEDA / #854F0B) */}
      {isDeactivateModalOpen && targetEmployee && (
        <div 
          className="fixed inset-0 bg-[#080808]/40 z-50 flex items-center justify-center p-4 text-left font-sans"
          onClick={() => setIsDeactivateModalOpen(false)}
        >
          <div 
            className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-[420px] rounded-xl overflow-hidden flex flex-col dark:bg-[#18181B] text-xs p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#854F0B]" />
              <h3 className="text-xs font-bold font-mono uppercase text-zinc-800 dark:text-zinc-150">Désactiver le compte</h3>
            </div>

            {/* Alert Banner */}
            <div className="p-3 bg-[#FAEEDA] border-[0.5px] border-[#854F0B]/40 text-[#854F0B] rounded-lg">
              <p className="font-sans leading-relaxed">
                Vous allez désactiver le compte de <strong>{targetEmployee.firstName} {targetEmployee.lastName}</strong>. Le collaborateur n'aura plus accès à la plateforme.
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-450 uppercase block">Motif de désactivation</label>
                <select
                  value={deactivateReason}
                  onChange={(e) => setDeactivateReason(e.target.value)}
                  className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 text-xs rounded outline-none cursor-pointer h-8 dark:bg-zinc-800"
                >
                  <option value="Départ de l'entreprise">Départ de l'entreprise</option>
                  <option value="Congé longue durée">Congé longue durée</option>
                  <option value="Suspension conventionnelle">Suspension</option>
                  <option value="Autre">Autre motif administratif</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-450 uppercase block">Date d'effet</label>
                <input
                  type="date"
                  value={deactivateDate}
                  onChange={(e) => setDeactivateDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none dark:bg-zinc-800"
                />
              </div>

              <label className="flex items-center gap-2 pt-1.5 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={deactivateArchive}
                  onChange={(e) => setDeactivateArchive(e.target.checked)}
                  className="rounded text-[#634FFF]"
                />
                <span>Archiver automatiquement l'historique de ses documents</span>
              </label>
            </div>

            <div className="pt-3 border-t-[0.5px] border-[#E5E4E0] flex gap-2 justify-end">
              <button
                onClick={() => setIsDeactivateModalOpen(false)}
                className="px-4 py-1.5 border rounded text-xs font-mono font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleDeactivateConfirm}
                className="px-5 py-1.5 bg-[#A32D2D] hover:bg-red-800 text-white rounded text-xs font-mono font-bold cursor-pointer"
              >
                Désactiver le compte
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODALE 4 : SUPPRIMER DEFINITIVEMENT (alerte rouge contrastante avec double-validation par nom) */}
      {isDeleteModalOpen && targetEmployee && (
        <div 
          className="fixed inset-0 bg-[#080808]/40 z-50 flex items-center justify-center p-4 text-left font-sans animate-in fade-in"
          onClick={() => setIsDeleteModalOpen(false)}
        >
          <div 
            className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-[420px] rounded-xl overflow-hidden flex flex-col dark:bg-[#18181B] text-xs p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#A32D2D]" />
              <h3 className="text-xs font-bold font-mono uppercase text-[#A32D2D]">Suppression définitive</h3>
            </div>

            {/* Alert Banner */}
            <div className="p-3 bg-[#FCEBEB] border-[0.5px] border-[#A32D2D]/40 text-[#A32D2D] rounded-lg">
              <p className="font-sans leading-relaxed">
                Cette action est <strong>irréversible</strong>. Tous les documents associés à <strong>{targetEmployee.firstName} {targetEmployee.lastName}</strong> seront définitivement supprimés et perdus.
              </p>
            </div>

            <div className="space-y-3">
              <p className="font-sans text-[11px] text-zinc-500">
                Pour débloquer la suppression définitive, veuillez saisir le nom complet du collaborateur (<strong>{targetEmployee.firstName} {targetEmployee.lastName}</strong>) ci-dessous :
              </p>
              
              <input
                type="text"
                placeholder={`${targetEmployee.firstName} ${targetEmployee.lastName}`}
                value={deleteInputName}
                onChange={(e) => setDeleteInputName(e.target.value)}
                className="w-full px-3 py-1.5 border-[0.5px] border-red-200 bg-red-50/25 text-xs text-center font-bold font-mono tracking-tight text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100 rounded outline-none focus:border-[#A32D2D]"
              />
            </div>

            <div className="pt-3 border-t-[0.5px] border-[#E5E4E0] flex gap-2 justify-end">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-1.5 border rounded text-xs font-mono font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleteInputName.trim().toLowerCase() !== `${targetEmployee.firstName} ${targetEmployee.lastName}`.toLowerCase()}
                className="px-5 py-1.5 bg-[#A32D2D] hover:bg-rose-900 text-white rounded text-xs font-mono font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Supprimer définitivement
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Dynamic Multi Selection Floating Actions Bar */}
      {selectedEmployeeIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 border-[0.5px] border-zinc-700/50 text-white px-5 py-3.5 rounded-xl flex items-center gap-6 shadow-xl z-50 animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center gap-2.5 pr-6 border-r border-zinc-805">
            <div className="w-5 h-5 bg-[#634FFF] rounded flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-xs font-sans font-medium text-zinc-200">
              {selectedEmployeeIds.length} collaborateur{selectedEmployeeIds.length > 1 ? 's' : ''} sélectionné{selectedEmployeeIds.length > 1 ? 's' : ''}
            </span>
          </div>

          <button 
            type="button"
            onClick={() => {
              triggerGlobalToast(`✓ Exportation lancée pour les ${selectedEmployeeIds.length} profils sélectionnés.`);
              setSelectedEmployeeIds([]);
            }}
            className="flex items-center gap-2 text-zinc-300 hover:text-white text-xs font-[#A32D2D] font-mono font-bold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-zinc-400" />
            <span>Exporter</span>
          </button>

          <button 
            type="button"
            onClick={() => {
              selectedEmployeeIds.forEach(id => {
                onDeactivateEmployee(id, 'Désactivation groupée');
              });
              triggerGlobalToast(`✓ ${selectedEmployeeIds.length} comptes de collaborateurs suspendus.`);
              setSelectedEmployeeIds([]);
            }}
            className="flex items-center gap-2 text-amber-400 hover:text-amber-500 text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <Lock className="w-4 h-4 text-zinc-400" />
            <span>Désactiver</span>
          </button>

          <button 
            type="button"
            onClick={() => {
              selectedEmployeeIds.forEach(id => {
                onDeleteEmployee(id);
              });
              triggerGlobalToast(`✓ ${selectedEmployeeIds.length} comptes de collaborateurs définitivement supprimés.`);
              setSelectedEmployeeIds([]);
            }}
            className="flex items-center gap-2 text-rose-400 hover:text-rose-500 text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4 text-rose-450" />
            <span>Supprimer</span>
          </button>

          <button 
            type="button"
            onClick={() => setSelectedEmployeeIds([])}
            className="text-zinc-500 hover:text-zinc-350 transition-colors ml-2 cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      )}

    </div>
  );
}
