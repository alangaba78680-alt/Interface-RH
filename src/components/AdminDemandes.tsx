import React, { useState } from 'react';
import { Employee } from '../types';
import { 
  Search, 
  Download, 
  ChevronDown, 
  Check, 
  X, 
  Calendar, 
  AlertCircle,
  Eye,
  CheckCircle,
  XCircle,
  ArrowRight,
  Clock,
  User,
  Plus,
  MessageSquare,
  Sparkles
} from 'lucide-react';

export interface AdminDemandeItem {
  id: string;
  collaboratorName: string;
  collaboratorRole: string;
  collaboratorDept: string;
  collaboratorAvatar: string;
  type: 'Congés Payés' | 'Note de frais' | 'Attestation' | 'RTT' | 'Maladie' | 'Sans solde';
  date: string;
  detail: string;
  priority: 'Urgente' | 'Normale' | 'Basse';
  status: 'En attente' | 'Validée' | 'Refusée';
  startDate?: string;
  endDate?: string;
  motif?: string;
  history: Array<{
    action: string;
    actor: string;
    timestamp: string;
    iconType: 'submit' | 'consult';
  }>;
  adminComment?: string;
}

const INITIAL_DEMANDES: AdminDemandeItem[] = [
  {
    id: 'req-1',
    collaboratorName: 'Marc Lefebvre',
    collaboratorRole: 'Product Designer',
    collaboratorDept: 'Equipe Produit',
    collaboratorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    type: 'Congés Payés',
    date: '12/05/2024',
    detail: 'Demande de repos annuel pour les vacances d\'été.',
    priority: 'Urgente',
    status: 'En attente',
    startDate: '20 Juin 2024',
    endDate: '30 Juin 2024',
    motif: 'Vacances d\'été annuelles. Dossier passation finalisé pour l\'équipe Design. Les maquettes Sprint 4 sont prêtes sur Figma.',
    history: [
      { action: 'Marc Lefebvre a soumis la demande', actor: 'Marc Lefebvre', timestamp: '12 Mai 2024 • 09:30', iconType: 'submit' },
      { action: 'Consulté par Admin RH', actor: 'Admin RH', timestamp: '13 Mai 2024 • 14:15', iconType: 'consult' }
    ],
    adminComment: ''
  },
  {
    id: 'req-2',
    collaboratorName: 'Elena Rodriguez',
    collaboratorRole: 'Account Manager',
    collaboratorDept: 'Equipe Commerciale',
    collaboratorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
    type: 'Note de frais',
    date: '10/05/2024',
    detail: 'Déplacement Client (Paris) - Transport et repas de midi.',
    priority: 'Normale',
    status: 'En attente',
    startDate: '08 Mai 2024',
    endDate: '08 Mai 2024',
    motif: 'Rendez-vous client sur site (lancement de projet). Justificatifs PDF scannés joints au dossier.',
    history: [
      { action: 'Elena Rodriguez a soumis la demande', actor: 'Elena Rodriguez', timestamp: '10 Mai 2024 • 11:10', iconType: 'submit' }
    ],
    adminComment: ''
  },
  {
    id: 'req-3',
    collaboratorName: 'Sophie Martin',
    collaboratorRole: 'Développeuse Front-end',
    collaboratorDept: 'Equipe Engineering',
    collaboratorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    type: 'Attestation',
    date: '09/05/2024',
    detail: 'Attestation employeur (Visa d\'études ou de logement).',
    priority: 'Normale',
    status: 'En attente',
    startDate: 'N/A',
    endDate: 'N/A',
    motif: 'Besoin d\'une attestation de présence signée par le représentant de l\'entreprise pour un dossier d\'appartement.',
    history: [
      { action: 'Sophie Martin a soumis la demande', actor: 'Sophie Martin', timestamp: '09 Mai 2024 • 15:45', iconType: 'submit' }
    ],
    adminComment: ''
  },
  {
    id: 'req-4',
    collaboratorName: 'Thomas Martin',
    collaboratorRole: 'Tech Lead',
    collaboratorDept: 'Equipe Technique',
    collaboratorAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150',
    type: 'RTT',
    date: '05/05/2024',
    detail: 'Pose d\'une demi-journée de RTT.',
    priority: 'Basse',
    status: 'Validée',
    startDate: '14 Mai 2024',
    endDate: '14 Mai 2024',
    motif: 'Rendez-vous médical personnel prévu de longue date.',
    history: [
      { action: 'Thomas Martin a soumis la demande', actor: 'Thomas Martin', timestamp: '05 Mai 2024 • 08:00', iconType: 'submit' },
      { action: 'Validée automatiquement par le manager', actor: 'Sarah Connor', timestamp: '05 Mai 2024 • 17:30', iconType: 'consult' }
    ],
    adminComment: 'Accordé d\'office.'
  },
  {
    id: 'req-5',
    collaboratorName: 'Marc Dubois',
    collaboratorRole: 'Architecte en chef',
    collaboratorDept: 'Equipe Technique',
    collaboratorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    type: 'Maladie',
    date: '04/05/2024',
    detail: 'Arrêt de travail maladie de 2 jours.',
    priority: 'Urgente',
    status: 'Validée',
    startDate: '04 Mai 2024',
    endDate: '05 Mai 2024',
    motif: 'Certificat médical de maladie standard transmis par email au secrétariat.',
    history: [
      { action: 'Marc Dubois a soumis la demande', actor: 'Marc Dubois', timestamp: '04 Mai 2024 • 09:20', iconType: 'submit' }
    ],
    adminComment: ''
  }
];

export interface AdminDemandesProps {
  employees: Employee[];
  triggerGlobalToast: (msg: string) => void;
  demandes: AdminDemandeItem[];
  setDemandes: React.Dispatch<React.SetStateAction<AdminDemandeItem[]>>;
}

export default function AdminDemandes({ 
  employees, 
  triggerGlobalToast,
  demandes,
  setDemandes
}: AdminDemandesProps) {
  
  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'TOUT' | 'CONGÉS' | 'ATTESTATIONS' | 'NOTES DE FRAIS'>('TOUT');
  const [statusFilter, setStatusFilter] = useState<string>('Tous');
  
  // Selection states
  const [selectedDemandeIds, setSelectedDemandeIds] = useState<string[]>([]);
  
  // Detailed sliding panel state
  const [activeDemandeId, setActiveDemandeId] = useState<string | null>(null);
  const [temporaryComment, setTemporaryComment] = useState('');

  const activeDemande = demandes.find(d => d.id === activeDemandeId);

  // Status badge style helper
  const getStatusBadge = (status: 'En attente' | 'Validée' | 'Refusée') => {
    switch (status) {
      case 'En attente':
        return 'bg-[#FAEEDA] text-[#854F0B] border-[0.5px] border-[#854F0B]/10';
      case 'Validée':
        return 'bg-[#E1F5EE] text-[#0F6E56] border-[0.5px] border-[#0F6E56]/10';
      case 'Refusée':
        return 'bg-[#FCEBEB] text-[#A32D2D] border-[0.5px] border-[#A32D2D]/10';
      default:
        return 'bg-zinc-100 text-zinc-800';
    }
  };

  // Type badge colors helper
  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'Congés Payés':
      case 'RTT':
        return 'bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-[#634FFF]/10';
      case 'Note de frais':
        return 'bg-[#F0FDF4] text-[#15803d] border-[0.5px] border-[#15803d]/10';
      case 'Attestation':
        return 'bg-[#EFF6FF] text-[#1d4ed8] border-[0.5px] border-[#1d4ed8]/10';
      case 'Maladie':
        return 'bg-[#FCEBEB] text-[#A32D2D] border-[0.5px] border-[#A32D2D]/10';
      default:
        return 'bg-zinc-100 text-zinc-600 border-[0.5px] border-zinc-200';
    }
  };

  // Quick action: Valider
  const handleApprove = (id: string) => {
    setDemandes(prev => prev.map(d => {
      if (d.id === id) {
        return { 
          ...d, 
          status: 'Validée',
          history: [
            ...d.history,
            { action: 'Validée par l\'Administrateur RH', actor: 'Admin RH', timestamp: 'Aujourd\'hui • ' + new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'}), iconType: 'consult' }
          ]
        };
      }
      return d;
    }));
    triggerGlobalToast('✓ Demande validée avec succès.');
  };

  // Quick action: Refuser
  const handleReject = (id: string) => {
    setDemandes(prev => prev.map(d => {
      if (d.id === id) {
        return { 
          ...d, 
          status: 'Refusée',
          history: [
            ...d.history,
            { action: 'Refusée par l\'Administrateur RH', actor: 'Admin RH', timestamp: 'Aujourd\'hui • ' + new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'}), iconType: 'consult' }
          ]
        };
      }
      return d;
    }));
    triggerGlobalToast('✓ Demande refusée.');
  };

  // Handle slideout validate with comment
  const handleSidePanelAction = (status: 'Validée' | 'Refusée') => {
    if (!activeDemandeId) return;
    setDemandes(prev => prev.map(d => {
      if (d.id === activeDemandeId) {
        return {
          ...d,
          status,
          adminComment: temporaryComment,
          history: [
            ...d.history,
            { action: `${status === 'Validée' ? 'Validée' : 'Refusée'} par l'Administrateur RH`, actor: 'Admin RH', timestamp: 'Aujourd\'hui • ' + new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'}), iconType: 'consult' }
          ]
        };
      }
      return d;
    }));
    triggerGlobalToast(status === 'Validée' ? '✓ Demande validée avec succès.' : '✓ Demande refusée.');
    setTemporaryComment('');
    setActiveDemandeId(null);
  };

  // Select all table elements
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allFilterIds = filteredDemandes.map(d => d.id);
      setSelectedDemandeIds(allFilterIds);
    } else {
      setSelectedDemandeIds([]);
    }
  };

  // Toggle single row element
  const handleToggleRow = (id: string) => {
    if (selectedDemandeIds.includes(id)) {
      setSelectedDemandeIds(prev => prev.filter(item => item !== id));
    } else {
      setSelectedDemandeIds(prev => [...prev, id]);
    }
  };

  // Filter demands logic
  const filteredDemandes = demandes.filter(d => {
    const searchLow = searchQuery.toLowerCase();
    const matchSearch = d.collaboratorName.toLowerCase().includes(searchLow) || 
                        d.collaboratorRole.toLowerCase().includes(searchLow) ||
                        d.detail.toLowerCase().includes(searchLow);
    
    let matchType = true;
    if (typeFilter === 'CONGÉS') matchType = d.type === 'Congés Payés' || d.type === 'RTT' || d.type === 'Maladie';
    else if (typeFilter === 'ATTESTATIONS') matchType = d.type === 'Attestation';
    else if (typeFilter === 'NOTES DE FRAIS') matchType = d.type === 'Note de frais';

    let matchStatus = true;
    if (statusFilter !== 'Tous') {
      matchStatus = d.status === statusFilter;
    }

    return matchSearch && matchType && matchStatus;
  });

  // Calculate real metrics counters
  const countEnAttente = demandes.filter(d => d.status === 'En attente').length;
  const countValidees = demandes.filter(d => d.status === 'Validée').length;
  const countRefusees = demandes.filter(d => d.status === 'Refusée').length;

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#FFFDFD] text-[#080808]">
      
      {/* Top Bar Navigation Frame (identical layout) */}
      <header className="h-16 px-6 border-b-[0.5px] border-[#E5E4E0] flex items-center justify-between shrink-0 bg-[#FFFDFD]">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold font-mono uppercase tracking-tight text-[#080808]">
            Demandes en cours
          </h2>
          <span className="p-1 px-2.5 bg-[#FAEEDA] border-[0.5px] border-amber-200 text-[#854F0B] text-[9px] font-mono rounded font-bold">
            {countEnAttente} {countEnAttente > 1 ? 'DEMANDES EN ATTENTE' : 'DEMANDE EN ATTENTE'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Universal Search in bar */}
          <div className="relative max-w-xs w-60">
            <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-[#888888]">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher..."
              className="w-full pl-8 pr-3 py-1.5 bg-[#F8F7FF] border-[0.5px] border-[#E5E4E0] rounded-lg text-xs font-mono outline-none focus:border-[#634FFF] text-[#080808]"
            />
          </div>

          <button 
            onClick={() => triggerGlobalToast('✓ Exportation des demandes au format CSV lancée.')}
            className="flex items-center gap-1 px-3 py-1.5 border-[0.5px] border-[#E5E4E0] bg-white hover:bg-neutral-50 text-[10px] uppercase font-mono tracking-wider text-[#080808] font-bold rounded-lg transition-all shadow-none duration-150 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>Exporter</span>
          </button>
        </div>
      </header>

      {/* Primary Layout Area with optional slideout panel */}
      <div className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* KPI Dashboard Row */}
          <div className="grid grid-cols-4 gap-4">
            <div className="p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl flex flex-col">
              <span className="text-[10px] text-[#888888] font-mono uppercase tracking-widest font-bold">En attente</span>
              <span className="text-3xl font-bold font-mono mt-1 text-[#634FFF] leading-none">{String(countEnAttente).padStart(2, '0')}</span>
            </div>
            
            <div className="p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl flex flex-col">
              <span className="text-[10px] text-[#888888] font-mono uppercase tracking-widest font-bold">Validées aujourd'hui</span>
              <span className="text-3xl font-bold font-mono mt-1 text-[#0F6E56] leading-none">48</span>
            </div>

            <div className="p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl flex flex-col">
              <span className="text-[10px] text-[#888888] font-mono uppercase tracking-widest font-bold">Refusées ce mois</span>
              <span className="text-3xl font-bold font-mono mt-1 text-[#A32D2D] leading-none">05</span>
            </div>

            <div className="p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl flex flex-col">
              <span className="text-[10px] text-[#888888] font-mono uppercase tracking-widest font-bold">Temps moyen traitement</span>
              <div className="flex items-baseline mt-1 gap-1">
                <span className="text-3xl font-bold font-mono text-[#080808] leading-none">2.4</span>
                <span className="text-[10px] text-[#888888] font-sans font-medium uppercase tracking-wide">jours</span>
              </div>
            </div>
          </div>

          {/* Filtering Layout Box */}
          <div className="flex flex-wrap items-center justify-between p-3.5 bg-[#F8F7FF] border-[0.5px] border-[#E5E4E0] rounded-xl gap-4">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#888888] mr-2">Filtrer :</span>
              {['TOUT', 'CONGÉS', 'ATTESTATIONS', 'NOTES DE FRAIS'].map((f) => {
                const isActive = typeFilter === f;
                return (
                  <button
                    key={f}
                    onClick={() => setTypeFilter(f as any)}
                    className={`px-3 py-1 rounded-full text-[9px] font-mono uppercase font-bold tracking-wider transition ${
                      isActive 
                        ? 'bg-[#634FFF] text-white border-[0.5px] border-[#634FFF]/25' 
                        : 'bg-white hover:bg-[#F0EEFF] text-[#888888] hover:text-[#634FFF] border-[0.5px] border-[#E5E4E0]'
                    }`}
                  >
                    {f}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              {/* Status Select filter */}
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="appearance-none pl-3 pr-8 py-1.5 bg-white border-[0.5px] border-[#E5E4E0] rounded-lg text-[10px] tracking-tight uppercase font-mono font-bold text-[#888888] outline-none focus:border-[#634FFF] cursor-pointer"
                >
                  <option value="Tous">Statut : Tous</option>
                  <option value="En attente">En attente</option>
                  <option value="Validée">Validée</option>
                  <option value="Refusée">Refusée</option>
                </select>
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                  <ChevronDown className="w-3 h-3" />
                </span>
              </div>

              {/* Date Filter Picker Simulation */}
              <button 
                onClick={() => triggerGlobalToast('Filtre calendrier restreint : Mai 2024.')}
                className="flex items-center gap-2 px-3 py-1.5 bg-white border-[0.5px] border-[#E5E4E0] hover:bg-zinc-50 rounded-lg text-[10px] font-mono tracking-tight font-bold text-[#888888]"
              >
                <Calendar className="w-3 h-3 text-[#888888]" />
                <span>01 Jan - 15 Mai 2024</span>
              </button>
            </div>
          </div>

          {/* Core Table Grid layout */}
          <div className="border-[0.5px] border-[#E5E4E0] rounded-xl overflow-hidden bg-white shadow-none">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-sans">
                <thead className="bg-[#FBFBFA] border-b-[0.5px] border-[#E5E4E0] text-[9px] uppercase font-mono text-[#888888] tracking-widest">
                  <tr>
                    <th className="py-3 px-4 w-10">
                      <input 
                        type="checkbox" 
                        onChange={handleSelectAll}
                        checked={filteredDemandes.length > 0 && selectedDemandeIds.length === filteredDemandes.length}
                        className="rounded border-[#E5E4E0] text-[#634FFF] outline-none focus:ring-0 cursor-pointer" 
                      />
                    </th>
                    <th className="py-3 px-4 font-bold">Collaborateur</th>
                    <th className="py-3 px-4 font-bold">Type</th>
                    <th className="py-3 px-4 font-bold">Date</th>
                    <th className="py-3 px-4 font-bold">Détail</th>
                    <th className="py-3 px-4 font-bold">Priorité</th>
                    <th className="py-3 px-4 font-bold">Statut</th>
                    <th className="py-3 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E4E0]">
                  {filteredDemandes.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-16 px-4">
                        <div className="flex flex-col items-center justify-center text-center animate-[fadeIn_200ms_ease-out] max-w-sm mx-auto font-sans">
                          {searchQuery.trim() !== '' || typeFilter !== 'TOUT' || statusFilter !== 'Tous' ? (
                            // Case 1: Search or Filter mismatch
                            <div className="space-y-4 flex flex-col items-center">
                              <div className="w-14 h-14 bg-[#F0EEFF] text-[#634FFF] rounded-full flex items-center justify-center border-[0.5px] border-[#634FFF]/10">
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide text-[#634FFF]">
                                  <line x1="2" y1="2" x2="22" y2="22" />
                                  <circle cx="11" cy="11" r="8" />
                                  <path d="m21 21-4.3-4.3" />
                                </svg>
                              </div>
                              <div>
                                <h3 className="text-sm font-bold text-[#080808]">Aucun résultat trouvé</h3>
                                <p className="text-xs text-[#080808]/50 mt-1.5 leading-relaxed">
                                  Aucune demande ne correspond à vos filtres actifs ou à votre terme de recherche.
                                </p>
                              </div>
                              <button
                                onClick={() => {
                                  setSearchQuery('');
                                  setTypeFilter('TOUT');
                                  setStatusFilter('Tous');
                                }}
                                className="mt-2 px-5 py-2 bg-[#634FFF] text-white rounded-lg text-xs font-bold font-mono tracking-tight transition-all duration-150 hover:bg-[#634FFF]/90 active:scale-95 border-[0.5px] border-transparent cursor-pointer"
                              >
                                Réinitialiser les filtres
                              </button>
                            </div>
                          ) : (
                            // Case 2: Positive treated state (Demandes en cours vides)
                            <div className="space-y-4 flex flex-col items-center">
                              <div className="w-14 h-14 bg-[#E1F5EE] text-[#0F6E56] rounded-full flex items-center justify-center border-[0.5px] border-[#0F6E56]/10">
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#0F6E56]">
                                  <polyline points="20 6 9 17 4 12" />
                                  <polyline points="12 5 19 12" />
                                </svg>
                              </div>
                              <div>
                                <h3 className="text-sm font-bold text-[#080808]">Toutes les demandes sont traitées</h3>
                                <p className="text-xs text-[#080808]/50 mt-1.5 leading-relaxed font-sans">
                                  Excellent ! Aucune demande de validation n'est en attente pour le moment dans cette catégorie.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredDemandes.map((req) => (
                      <tr 
                        key={req.id} 
                        className={`hover:bg-[#F8F7FF] transition-colors cursor-pointer ${
                          activeDemandeId === req.id ? 'bg-[#F0EEFF]/40' : ''
                        }`}
                        onClick={() => {
                          setActiveDemandeId(req.id);
                          setTemporaryComment(req.adminComment || '');
                        }}
                      >
                        <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                          <input 
                            type="checkbox" 
                            checked={selectedDemandeIds.includes(req.id)}
                            onChange={() => handleToggleRow(req.id)}
                            className="rounded border-[#E5E4E0] text-[#634FFF] outline-none focus:ring-0 cursor-pointer" 
                          />
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img 
                              src={req.collaboratorAvatar} 
                              alt="" 
                              className="w-8 h-8 rounded-full border-[0.5px] border-[#E5E4E0] object-cover"
                            />
                            <div>
                              <p className="font-semibold text-[11px] text-[#080808] leading-none">
                                {req.collaboratorName}
                              </p>
                              <span className="text-[9px] text-[#888888] font-mono leading-none pt-0.5 inline-block">
                                {req.collaboratorRole}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-wide uppercase ${getTypeBadge(req.type)}`}>
                            {req.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#888888] font-mono text-[11px]">
                          {req.date}
                        </td>
                        <td className="py-3.5 px-4 text-[11px] text-zinc-600 max-w-xs truncate">
                          {req.detail}
                        </td>
                        <td className="py-3.5 px-4 text-[11px]">
                          <span className={`${
                            req.priority === 'Urgente' ? 'text-[#A32D2D] font-bold' : 'text-zinc-500'
                          } flex items-center gap-1.5`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              req.priority === 'Urgente' ? 'bg-[#A32D2D]' : 'bg-zinc-400'
                            }`} />
                            <span>{req.priority}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] tracking-tight font-bold font-sans ${getStatusBadge(req.status)}`}>
                            {req.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex gap-1.5 items-center justify-end">
                            {req.status === 'En attente' ? (
                              <>
                                <button
                                  onClick={() => handleApprove(req.id)}
                                  className="p-1 text-[#0F6E56] hover:bg-[#E1F5EE] rounded border-[0.5px] border-transparent hover:border-[#0F6E56]/20 transition"
                                  title="Valider la demande"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleReject(req.id)}
                                  className="p-1 text-[#A32D2D] hover:bg-[#FCEBEB] rounded border-[0.5px] border-transparent hover:border-[#A32D2D]/20 transition animate-out duration-150"
                                  title="Refuser la demande"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => {
                                  setActiveDemandeId(req.id);
                                  setTemporaryComment(req.adminComment || '');
                                }}
                                className="p-1 text-zinc-500 hover:text-indigo-600 hover:bg-[#F0EEFF] rounded border border-transparent hover:border-indigo-400/20 transition"
                                title="Voir historique"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Detailed action sliding panel (360px width) */}
        {activeDemande && (
          <div 
            className="w-[360px] border-l-[0.5px] border-[#E5E4E0] bg-[#FFFDFD] flex flex-col justify-between shrink-0 h-full relative z-20 animate-in slide-in-from-right duration-250 p-0"
          >
            {/* Panel Top header */}
            <header className="h-16 px-4 border-b-[0.5px] border-[#E5E4E0] flex items-center justify-between shrink-0">
              <h3 className="text-xs font-bold font-sans uppercase tracking-tight text-[#080808]">
                Détails de la demande
              </h3>
              <button 
                onClick={() => setActiveDemandeId(null)} 
                className="p-1 hover:bg-[#F8F7FF] rounded-full transition cursor-pointer text-[#888888] hover:text-[#080808]"
                aria-label="Fermer le panneau de détails"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            {/* Panel content parameters */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-left text-xs">
              
              {/* Profile Card Header */}
              <div className="flex items-center gap-3 bg-[#F8F7FF] p-3 rounded-xl border-[0.5px] border-[#E5E4E0]">
                <img 
                  src={activeDemande.collaboratorAvatar} 
                  alt="" 
                  className="w-11 h-11 rounded-full border-[0.5px] border-[#E5E4E0] object-cover"
                />
                <div>
                  <h4 className="font-bold text-[13px] text-[#080808] leading-tight">
                    {activeDemande.collaboratorName}
                  </h4>
                  <p className="text-[10px] text-[#888888] font-sans leading-relaxed">
                    {activeDemande.collaboratorRole} • {activeDemande.collaboratorDept}
                  </p>
                </div>
              </div>

              {/* Type segment block */}
              <div className="space-y-1">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium">Type de demande</span>
                <div className="bg-[#F0EEFF]/55 border-[0.5px] border-[#634FFF]/20 p-2.5 rounded-lg text-[11px] font-sans text-zinc-800 font-bold capitalize">
                  {activeDemande.type}
                </div>
              </div>

              {/* Dates grid box */}
              {activeDemande.startDate !== 'N/A' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white border-[0.5px] border-[#E5E4E0] p-2.5 rounded-lg">
                    <span className="text-[8px] font-mono text-[#888888] uppercase tracking-wider block leading-none">Date de début</span>
                    <span className="font-mono text-[#080808] text-[11px] font-bold block pt-1.5">{activeDemande.startDate}</span>
                  </div>
                  <div className="bg-white border-[0.5px] border-[#E5E4E0] p-2.5 rounded-lg">
                    <span className="text-[8px] font-mono text-[#888888] uppercase tracking-wider block leading-none">Date de fin</span>
                    <span className="font-mono text-[#080808] text-[11px] font-bold block pt-1.5">{activeDemande.endDate}</span>
                  </div>
                </div>
              )}

              {/* Motivations block */}
              {activeDemande.motif && (
                <div className="space-y-1">
                  <span className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium">Motif</span>
                  <div className="p-3 bg-neutral-50/70 border-[0.5px] border-[#E5E4E0] text-zinc-600 font-sans leading-relaxed text-[11px] rounded-lg">
                    {activeDemande.motif}
                  </div>
                </div>
              )}

              {/* Activity Timeline tracks */}
              <div className="space-y-3">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">Historique des actions</span>
                <div className="space-y-3 pl-3 relative before:absolute before:inset-y-1 before:left-[4px] before:w-[0.5px] before:bg-[#E5E4E0]">
                  {activeDemande.history.map((hist, idx) => {
                    const SubmitIcon = hist.iconType === 'submit' ? Sparkles : Clock;
                    return (
                      <div key={idx} className="flex gap-2.5 relative items-start">
                        <span className={`w-2.5 h-2.5 rounded-full z-10 -ml-[9px] border-[1.5px] border-white ${
                          hist.iconType === 'submit' ? 'bg-[#634FFF]' : 'bg-indigo-400'
                        }`} />
                        <div className="leading-tight">
                          <p className="text-[11px] font-sans font-medium text-zinc-700">{hist.action}</p>
                          <span className="text-[9px] text-[#888888] font-mono tracking-tight">{hist.timestamp}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Admin Comment parameter Input */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                  Ajouter un commentaire (facultatif)
                </label>
                <textarea
                  value={temporaryComment}
                  onChange={(e) => setTemporaryComment(e.target.value)}
                  placeholder="Rédigez votre message ici..."
                  className="w-full h-24 p-2.5 border-[0.5px] border-[#E5E4E0] rounded-xl text-[11px] outline-none font-sans focus:border-[#634FFF] resize-none text-[#080808] dark:bg-zinc-800"
                />
              </div>

            </div>

            {/* Panel Bottom action block */}
            {activeDemande.status === 'En attente' ? (
              <footer className="p-4 border-t-[0.5px] border-[#E5E4E0] gap-2.5 grid grid-cols-2 shrink-0 bg-[#FBFBFA]">
                <button
                  onClick={() => handleSidePanelAction('Refusée')}
                  className="py-2.5 bg-[#A32D2D] hover:bg-[#8e2323] text-white text-[11px] font-bold font-sans rounded-lg transition text-center cursor-pointer"
                >
                  Refuser
                </button>
                <button
                  onClick={() => handleSidePanelAction('Validée')}
                  className="py-2.5 bg-[#634FFF] hover:bg-[#523ee6] text-white text-[11px] font-bold font-sans rounded-lg transition text-center cursor-pointer"
                >
                  Valider la demande
                </button>
              </footer>
            ) : (
              <footer className="p-4 border-t-[0.5px] border-[#E5E4E0] text-center shrink-0 bg-[#FBFBFA]">
                <div className="p-2 border-[0.5px] border-dashed rounded text-[10px] text-zinc-500 font-mono">
                  Cette demande est clôturée ({activeDemande.status})
                </div>
              </footer>
            )}

          </div>
        )}
      </div>

      {/* Multiple Elements Selection Floating Bar */}
      {selectedDemandeIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 border-[0.5px] border-zinc-700/50 text-white px-5 py-3.5 rounded-xl flex items-center gap-6 shadow-xl z-50 animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center gap-2.5 pr-6 border-r border-zinc-800">
            <div className="w-5 h-5 bg-[#634FFF] rounded flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-xs font-sans font-medium text-zinc-200">
              {selectedDemandeIds.length} demande{selectedDemandeIds.length > 1 ? 's' : ''} sélectionnée{selectedDemandeIds.length > 1 ? 's' : ''}
            </span>
          </div>

          <button 
            onClick={() => {
              triggerGlobalToast(`✓ Exportation lancée pour ${selectedDemandeIds.length} dossiers.`);
              setSelectedDemandeIds([]);
            }}
            className="flex items-center gap-2 text-zinc-300 hover:text-white text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Exporter</span>
          </button>

          <button 
            onClick={() => {
              setDemandes(prev => prev.map(d => selectedDemandeIds.includes(d.id) ? { ...d, status: 'Refusée' } : d));
              triggerGlobalToast(`✓ ${selectedDemandeIds.length} demandes refusées.`);
              setSelectedDemandeIds([]);
            }}
            className="flex items-center gap-2 text-rose-400 hover:text-rose-500 text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <XCircle className="w-4 h-4" />
            <span>Refuser</span>
          </button>

          <button 
            onClick={() => {
              setDemandes(prev => prev.map(d => selectedDemandeIds.includes(d.id) ? { ...d, status: 'Validée' } : d));
              triggerGlobalToast(`✓ ${selectedDemandeIds.length} demandes validées.`);
              setSelectedDemandeIds([]);
            }}
            className="flex items-center gap-2 text-[#E1F5EE] hover:text-[#0F6E56] text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <CheckCircle className="w-4 h-4 text-[#0F6E56]" />
            <span>Valider</span>
          </button>

          <button 
            onClick={() => setSelectedDemandeIds([])}
            className="text-zinc-500 hover:text-zinc-300 transition-colors ml-2"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      )}

    </div>
  );
}
