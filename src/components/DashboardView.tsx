import React, { useState } from 'react';
import { TabId, DocumentItem, DocType } from '../types';
import { 
  Search, 
  Download, 
  FileText, 
  ShieldCheck, 
  Calendar, 
  Heart, 
  ChevronRight, 
  CornerDownRight,
  Sparkles,
  Inbox,
  UserCheck,
  CheckCircle,
  Eye
} from 'lucide-react';

interface DashboardViewProps {
  user: {
    firstName: string;
    lastName: string;
    avatarUrl: string;
    remainingDays: number;
  };
  documents: DocumentItem[];
  setActiveTab: (tab: TabId) => void;
  setDocCategoryFilter: (category: DocType | 'Tous') => void;
  setDocYearFilter: (year: string) => void;
  setDocSearchQuery: (query: string) => void;
  onRequestLeave: () => void;
  onGenerateAttestation: () => void;
  onUpdateProfile: () => void;
  onContactRH: () => void;
  onDownloadFile: (docName: string) => void;
  onPreviewFile: (doc: DocumentItem) => void;
  unreadNotificationsCount?: number;
}

export default function DashboardView({
  user,
  documents,
  setActiveTab,
  setDocCategoryFilter,
  setDocYearFilter,
  setDocSearchQuery,
  onRequestLeave,
  onGenerateAttestation,
  onUpdateProfile,
  onContactRH,
  onDownloadFile,
  onPreviewFile,
  unreadNotificationsCount = 3,
}: DashboardViewProps) {
  const [internalQuery, setInternalQuery] = useState('');
  const [suggestions, setSuggestions] = useState<DocumentItem[]>([]);

  // Find latest payslip for 1-click download simulation
  const latestPayslip = documents.find(
    (d) => d.type === 'Bulletins' && d.year === 2026
  ) || documents[0];

  // Handle live search suggestions for auto-suggestions constraint
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInternalQuery(val);
    
    if (val.trim().length > 1) {
      const filtered = documents.filter((doc) =>
        doc.name.toLowerCase().includes(val.toLowerCase()) ||
        doc.type.toLowerCase().includes(val.toLowerCase())
      ).slice(0, 3);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (doc: DocumentItem) => {
    setActiveTab('documents');
    setDocSearchQuery(doc.name);
    setDocCategoryFilter('Tous');
    setDocYearFilter('Tout');
    setSuggestions([]);
    setInternalQuery('');
  };

  const handleQuickTagClick = (tag: DocType) => {
    setActiveTab('documents');
    setDocCategoryFilter(tag);
    setDocYearFilter('Tout');
    setDocSearchQuery('');
  };

  const handleTileClick = (tile: 'bulletins' | 'contrats' | 'conges' | 'sante') => {
    if (tile === 'bulletins') {
      setActiveTab('documents');
      setDocCategoryFilter('Bulletins');
      setDocYearFilter('Tout');
    } else if (tile === 'contrats') {
      setActiveTab('documents');
      setDocCategoryFilter('Contrats');
      setDocYearFilter('Tout');
    } else if (tile === 'conges') {
      setActiveTab('conges');
    } else if (tile === 'sante') {
      setActiveTab('documents');
      setDocCategoryFilter('Santé');
      setDocYearFilter('Tout');
    }
  };

  const getStatusBadge = (status: DocumentItem['status']) => {
    switch (status) {
      case 'nouveau':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#F0EEFF] text-[#634FFF]">
            Nouveau
          </span>
        );
      case 'signe':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#E1F5EE] text-[#0F6E56]">
            Signé
          </span>
        );
      case 'en_attente':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#FAEEDA] text-[#854F0B]">
            En attente
          </span>
        );
    }
  };

  const getDocTypeIcon = (type: DocType) => {
    switch (type) {
      case 'Bulletins':
        return <FileText className="w-5 h-5 text-[#634FFF]" />;
      case 'Contrats':
        return <ShieldCheck className="w-5 h-5 text-[#0F6E56]" />;
      case 'Santé':
        return <Heart className="w-5 h-5 text-[#E11D48]" />;
      default:
        return <FileText className="w-5 h-5 text-[#854F0B]" />;
    }
  };

  const recentDocs = documents.slice(0, 3);

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner Component */}
      <section className="bg-[#634FFF] text-white p-6 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="space-y-4 z-10 font-sans text-left">
          <p className="font-mono text-xs text-white/80 tracking-wider">PORTAIL COLLABORATEUR</p>
          <h2 className="font-serif font-bold text-3xl md:text-4xl text-white">
            Bonjour {user.firstName}
          </h2>
          <div className="flex flex-col space-y-1">
            <div className="flex items-center gap-2 text-sm text-white/95">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#E1F5EE]"></span>
              <span>Dernier bulletin de paie disponible : Mai 2026</span>
            </div>
            {unreadNotificationsCount > 0 && (
              <div className="flex items-center gap-2 text-xs text-white/80 font-medium">
                <span className="inline-block w-2 h-2 rounded-full bg-[#A32D2D] animate-ping"></span>
                <span>Vous avez {unreadNotificationsCount} notifications en attente aujourd'hui.</span>
              </div>
            )}
          </div>
        </div>
        <button
          onClick={() => onDownloadFile(latestPayslip.name)}
          className="bg-white text-[#634FFF] hover:bg-[#F8F7FF] transition-all hover:scale-[1.02] active:scale-95 px-6 py-2.5 rounded-lg text-sm font-medium shrink-0 flex items-center gap-2 border-[0.5px] border-transparent"
          aria-label="Télécharger le dernier bulletin disponible"
        >
          <Download className="w-4 h-4" />
          <span>Télécharger dernier bulletin</span>
        </button>

        {/* Decorative Watermark */}
        <div className="absolute right-[-10%] bottom-[-20%] opacity-10 hidden md:block">
          <FileText className="w-72 h-72" />
        </div>
      </section>

      {/* Global Search Component with suggestions popup */}
      <section className="relative">
        <div className="flex flex-col space-y-2">
          <label htmlFor="global-search" className="text-xs font-mono text-[#080808]/70">
            Recherche en temps réel de documents RH
          </label>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#080808]/40 group-focus-within:text-[#634FFF] transition-colors" />
            <input
              id="global-search"
              type="text"
              value={internalQuery}
              onChange={handleInputChange}
              placeholder="Rechercher un document (par exemple : 'bulletin', 'avenant', 'mutuelle')..."
              className="w-full pl-12 pr-4 py-3 bg-white border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none transition-all placeholder:text-[#080808]/40"
            />
          </div>
        </div>

        {/* Suggestion dropdown (auto-suggestions) */}
        {suggestions.length > 0 && (
          <div className="absolute left-0 right-0 mt-1 bg-white border-[0.5px] border-[#E5E4E0] rounded-lg z-30 divide-y-[0.5px] divide-[#E5E4E0]">
            <div className="p-2 text-[11px] font-mono text-[#080808]/50 bg-[#FBFBFA] flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#634FFF]" />
              <span>Suggestions de correspondance en temps réel :</span>
            </div>
            {suggestions.map((doc) => (
              <button
                key={doc.id}
                onClick={() => handleSuggestionClick(doc)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#F8F7FF] hover:text-[#634FFF] transition-colors text-left text-sm"
              >
                <div className="flex items-center gap-3">
                  {getDocTypeIcon(doc.type)}
                  <div>
                    <p className="font-medium text-[#080808]">{doc.name}</p>
                    <p className="text-xs text-[#080808]/60 font-mono">
                      {doc.type} • {doc.date}
                    </p>
                  </div>
                </div>
                <CornerDownRight className="w-4 h-4 text-[#080808]/40" />
              </button>
            ))}
          </div>
        )}

        {/* Quick Search Tags */}
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="text-xs font-mono text-[#080808]/60 mr-1">Recherche rapide :</span>
          {(['Bulletins', 'Contrats', 'Attestations', 'Avenants'] as DocType[]).map((tag) => (
            <button
              key={tag}
              onClick={() => handleQuickTagClick(tag)}
              className="text-xs bg-[#FBFBFA] px-3 py-1 rounded-full border-[0.5px] border-[#E5E4E0] hover:border-[#634FFF] hover:bg-[#F8F7FF] hover:text-[#634FFF] transition-all"
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {/* Access Grid 4 Tiles */}
      <section className="space-y-3">
        <h3 className="font-serif font-bold text-lg text-[#080808]">Accès rapide</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => handleTileClick('bulletins')}
            className="p-5 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl hover:border-[#634FFF] hover:bg-[#F8F7FF] transition-all group text-left flex flex-col justify-between h-32"
          >
            <div className="bg-[#F0EEFF] text-[#634FFF] w-8 h-8 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <p className="font-serif font-bold text-sm text-[#080808] group-hover:text-[#634FFF]">
                Mes Bulletins
              </p>
              <p className="text-[11px] font-mono text-[#080808]/50 mt-1">24 documents</p>
            </div>
          </button>

          <button
            onClick={() => handleTileClick('contrats')}
            className="p-5 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl hover:border-[#634FFF] hover:bg-[#F8F7FF] transition-all group text-left flex flex-col justify-between h-32"
          >
            <div className="bg-[#E1F5EE] text-[#0F6E56] w-8 h-8 rounded-lg flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-serif font-bold text-sm text-[#080808] group-hover:text-[#634FFF]">
                Mon Contrat
              </p>
              <p className="text-[11px] font-mono text-[#080808]/50 mt-1">CDI signé</p>
            </div>
          </button>

          <button
            onClick={() => handleTileClick('conges')}
            className="p-5 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl hover:border-[#634FFF] hover:bg-[#F8F7FF] transition-all group text-left flex flex-col justify-between h-32"
          >
            <div className="bg-[#FAEEDA] text-[#854F0B] w-8 h-8 rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <p className="font-serif font-bold text-sm text-[#080808] group-hover:text-[#634FFF]">
                Mes Congés
              </p>
              <p className="text-[11px] font-mono text-[#080808]/50 mt-1">
                {user.remainingDays} jours restants
              </p>
            </div>
          </button>

          <button
            onClick={() => handleTileClick('sante')}
            className="p-5 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl hover:border-[#634FFF] hover:bg-[#F8F7FF] transition-all group text-left flex flex-col justify-between h-32"
          >
            <div className="bg-[#FFF1F2] text-[#E11D48] w-8 h-8 rounded-lg flex items-center justify-center">
              <Heart className="w-4 h-4" />
            </div>
            <div>
              <p className="font-serif font-bold text-sm text-[#080808] group-hover:text-[#634FFF]">
                Santé
              </p>
              <p className="text-[11px] font-mono text-[#080808]/50 mt-1">Assurance active</p>
            </div>
          </button>
        </div>
      </section>

      {/* Main Grid: Recent Documents and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Recent Documents Table List (Left 7/12) */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-serif font-bold text-lg text-[#080808]">Derniers documents récents</h3>
            <button
              onClick={() => {
                setActiveTab('documents');
                setDocCategoryFilter('Tous');
                setDocYearFilter('Tout');
                setDocSearchQuery('');
              }}
              className="text-xs text-[#634FFF] font-mono hover:underline cursor-pointer"
            >
              Voir tout
            </button>
          </div>

          <div className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl divide-y-[0.5px] divide-[#E5E4E0] overflow-hidden">
            {recentDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 flex items-center justify-between hover:bg-[#F8F7FF] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 border-[0.5px] border-[#E5E4E0] rounded-lg bg-[#FBFBFA] flex items-center justify-center shrink-0">
                    {getDocTypeIcon(doc.type)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#080808] truncate hover:text-[#634FFF] transition-colors">
                      {doc.name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] font-mono text-[#080808]/50 uppercase">
                        {doc.fileFormat}
                      </span>
                      <span className="text-[11px] font-mono text-[#080808]/30">•</span>
                      <span className="text-[11px] font-mono text-[#080808]/50">{doc.size}</span>
                      <span className="text-[11px] font-mono text-[#080808]/30">•</span>
                      <span className="text-[11px] font-mono text-[#080808]/50 font-mono">
                        {new Date(doc.date).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  {getStatusBadge(doc.status)}
                  <div className="flex items-center">
                    <button
                      onClick={() => onPreviewFile(doc)}
                      className="p-1 text-[#080808]/60 hover:text-[#634FFF] hover:bg-[#F0EEFF] rounded-md transition-colors mr-1"
                      aria-label={`Visualiser le document ${doc.name}`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDownloadFile(doc.name)}
                      className="p-1 text-[#080808]/60 hover:text-[#634FFF] hover:bg-[#F0EEFF] rounded-md transition-colors"
                      aria-label={`Télécharger le document ${doc.name}`}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions (Right 5/12) */}
        <section className="lg:col-span-5 space-y-3">
          <h3 className="font-serif font-bold text-lg text-[#080808]">Actions rapides</h3>
          <div className="space-y-2">
            <button
              onClick={onRequestLeave}
              className="w-full flex items-center justify-between p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl hover:border-[#634FFF] hover:bg-[#F8F7FF] transition-all text-left"
              aria-label="Faire une nouvelle demande de congé"
            >
              <div className="flex items-center gap-3">
                <div className="text-[#634FFF]">
                  <Calendar className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-[#080808]">Demander un congé</span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#080808]/40" />
            </button>

            <button
              onClick={onGenerateAttestation}
              className="w-full flex items-center justify-between p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl hover:border-[#634FFF] hover:bg-[#F8F7FF] transition-all text-left"
              aria-label="Générer une attestation de travail ou d'emploi"
            >
              <div className="flex items-center gap-3">
                <div className="text-[#0F6E56]">
                  <UserCheck className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-[#080808]">Générer une attestation</span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#080808]/40" />
            </button>

            <button
              onClick={onContactRH}
              className="w-full flex items-center justify-between p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl hover:border-[#634FFF] hover:bg-[#F8F7FF] transition-all text-left"
              aria-label="Contacter le secrétariat des ressources humaines"
            >
              <div className="flex items-center gap-3">
                <div className="text-[#E11D48]">
                  <Inbox className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-[#080808]">Contacter les RH</span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#080808]/40" />
            </button>
          </div>
        </section>

      </div>
    </div>
  );
}
