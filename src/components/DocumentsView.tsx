import React, { useState, useMemo } from 'react';
import { DocumentItem, DocType } from '../types';
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  FileText, 
  ShieldCheck, 
  Heart, 
  FileSignature, 
  CheckCircle,
  Archive,
  BookOpen
} from 'lucide-react';

interface DocumentsViewProps {
  documents: DocumentItem[];
  categoryFilter: DocType | 'Tous';
  setCategoryFilter: (category: DocType | 'Tous') => void;
  yearFilter: string;
  setYearFilter: (year: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onPreviewFile: (doc: DocumentItem) => void;
  onDownloadFile: (docName: string) => void;
  onDownloadAllZip: (filteredDocs: DocumentItem[]) => void;
  onContactRH?: () => void;
  onSignDocument?: (doc: DocumentItem) => void;
}

const CATEGORIES: (DocType | 'Tous')[] = [
  'Tous',
  'Bulletins',
  'Contrats',
  'Attestations',
  'Avenants',
  'Formation',
  'Santé',
];

const YEARS = ['2026', '2025', '2024', '2023', 'Tout'];

export default function DocumentsView({
  documents,
  categoryFilter,
  setCategoryFilter,
  yearFilter,
  setYearFilter,
  searchQuery,
  setSearchQuery,
  onPreviewFile,
  onDownloadFile,
  onDownloadAllZip,
  onContactRH,
  onSignDocument,
}: DocumentsViewProps) {
  const [showOptionsFilter, setShowOptionsFilter] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'nouveau' | 'signe' | 'en_attente'>('all');

  // Filter application
  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      // Category match
      const docCategory = doc.type as string;
      const matchCategory =
        categoryFilter === 'Tous' || docCategory === categoryFilter;

      // Year match
      const matchYear =
        yearFilter === 'Tout' || doc.year.toString() === yearFilter;

      // Status match
      const matchStatus = statusFilter === 'all' || doc.status === statusFilter;

      // Search query match
      const cleanQuery = searchQuery.toLowerCase().trim();
      const matchSearch =
        cleanQuery === '' ||
        doc.name.toLowerCase().includes(cleanQuery) ||
        doc.type.toLowerCase().includes(cleanQuery) ||
        doc.fileFormat.toLowerCase().includes(cleanQuery) ||
        doc.year.toString().includes(cleanQuery);

      return matchCategory && matchYear && matchStatus && matchSearch;
    });
  }, [documents, categoryFilter, yearFilter, statusFilter, searchQuery]);

  // Grouped datasets for Screen 2 presentation
  const newDocuments = useMemo(() => {
    return filteredDocuments.filter((d) => d.status === 'nouveau');
  }, [filteredDocuments]);

  const bulletinsDocuments = useMemo(() => {
    return filteredDocuments.filter((d) => d.type === 'Bulletins');
  }, [filteredDocuments]);

  const contractsAndAdminDocuments = useMemo(() => {
    return filteredDocuments.filter((d) => d.type !== 'Bulletins' && d.status !== 'nouveau');
  }, [filteredDocuments]);

  // Calculate sizes for the footer counter
  const totalSizeStats = useMemo(() => {
    let count = filteredDocuments.length;
    let sizeSumMo = 0;
    filteredDocuments.forEach(doc => {
      if (doc.size.includes('Mo')) {
        sizeSumMo += parseFloat(doc.size);
      } else if (doc.size.includes('Ko')) {
        sizeSumMo += parseFloat(doc.size) / 1024;
      }
    });
    return {
      count,
      size: sizeSumMo.toFixed(1) + ' Mo',
    };
  }, [filteredDocuments]);

  const getStatusBadge = (status: DocumentItem['status']) => {
    switch (status) {
      case 'nouveau':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#F0EEFF] text-[#634FFF]">
            Nouveau
          </span>
        );
      case 'signe':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#E1F5EE] text-[#0F6E56]">
            Signé ✓
          </span>
        );
      case 'en_attente':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#FAEEDA] text-[#854F0B]">
            À signer
          </span>
        );
    }
  };

  const getDocTypeColorAndIcon = (type: DocType) => {
    switch (type) {
      case 'Bulletins':
        return {
          bg: 'bg-[#F0EEFF]',
          icon: <FileText className="w-4 h-4 text-[#634FFF]" />,
          borderLeft: 'border-l-[#634FFF]',
        };
      case 'Contrats':
        return {
          bg: 'bg-[#E1F5EE]',
          icon: <ShieldCheck className="w-4 h-4 text-[#0F6E56]" />,
          borderLeft: 'border-l-[#0F6E56]',
        };
      case 'Santé':
        return {
          bg: 'bg-[#FFF1F2]',
          icon: <Heart className="w-4 h-4 text-[#E11D48]" />,
          borderLeft: 'border-l-[#E11D48]',
        };
      case 'Formation':
        return {
          bg: 'bg-[#FEF9C3]',
          icon: <BookOpen className="w-4 h-4 text-[#A16207]" />,
          borderLeft: 'border-l-[#A16207]',
        };
      case 'Avenants':
        return {
          bg: 'bg-[#EFF6FF]',
          icon: <FileSignature className="w-4 h-4 text-[#1D4ED8]" />,
          borderLeft: 'border-l-[#1D4ED8]',
        };
      default:
        return {
          bg: 'bg-[#F4F4F5]',
          icon: <Archive className="w-4 h-4 text-[#71717A]" />,
          borderLeft: 'border-l-[#71717A]',
        };
    }
  };

  const clearAllFilters = () => {
    setCategoryFilter('Tous');
    setYearFilter('Tout');
    setSearchQuery('');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Segment */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Dynamic Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#080808]/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par nom, type, format..."
              className="w-full pl-11 pr-4 py-2.5 bg-white border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none transition-all placeholder:text-[#080808]/40 font-mono"
            />
          </div>

          {/* Option filter toggle */}
          <button
            onClick={() => setShowOptionsFilter(!showOptionsFilter)}
            className={`flex items-center gap-2 px-4 py-2.5 border-[0.5px] rounded-lg text-sm transition-all focus:outline-none ${
              showOptionsFilter || statusFilter !== 'all'
                ? 'border-[#634FFF] bg-[#F8F7FF] text-[#634FFF]'
                : 'border-[#E5E4E0] bg-white text-[#080808]/80 hover:bg-[#FBFBFA]'
            }`}
            aria-label="Options avancées de filtrage"
          >
            <Filter className="w-4 h-4" />
            <span>Options de filtre</span>
          </button>
        </div>

        {/* Expandable Advanced Options Filter */}
        {showOptionsFilter && (
          <div className="p-4 bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded-lg space-y-3 animation-fade-in">
            <p className="text-xs font-mono text-[#080808]/60 uppercase tracking-wider">
              Statuts administratifs
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1 text-xs border-[0.5px] rounded-full transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-[#634FFF] text-white border-[#634FFF]'
                    : 'bg-white text-[#080808]/70 border-[#E5E4E0] hover:bg-[#FBFBFA]'
                }`}
              >
                Tous les statuts
              </button>
              <button
                onClick={() => setStatusFilter('nouveau')}
                className={`px-3 py-1 text-xs border-[0.5px] rounded-full transition-colors ${
                  statusFilter === 'nouveau'
                    ? 'bg-[#634FFF] text-white border-[#634FFF]'
                    : 'bg-white text-[#080808]/70 border-[#E5E4E0] hover:bg-[#FBFBFA]'
                }`}
              >
                Nouveau
              </button>
              <button
                onClick={() => setStatusFilter('signe')}
                className={`px-3 py-1 text-xs border-[0.5px] rounded-full transition-colors ${
                  statusFilter === 'signe'
                    ? 'bg-[#634FFF] text-white border-[#634FFF]'
                    : 'bg-white text-[#080808]/70 border-[#E5E4E0] hover:bg-[#FBFBFA]'
                }`}
              >
                Signé
              </button>
              <button
                onClick={() => setStatusFilter('en_attente')}
                className={`px-3 py-1 text-xs border-[0.5px] rounded-full transition-colors ${
                  statusFilter === 'en_attente'
                    ? 'bg-[#634FFF] text-white border-[#634FFF]'
                    : 'bg-white text-[#080808]/70 border-[#E5E4E0] hover:bg-[#FBFBFA]'
                }`}
              >
                En attente
              </button>
            </div>
          </div>
        )}

        {/* Horizontally scrollable filter chips (Categories) */}
        <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-1.5 scrollbar-hide">
          {CATEGORIES.map((cat) => {
            const isSelected = categoryFilter === cat;
            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-mono border-[0.5px] whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-[#080808] text-[#FFFFFF] border-[#080808] font-bold'
                    : 'bg-white text-[#080808]/70 border-[#E5E4E0] hover:border-[#634FFF] hover:bg-[#F8F7FF]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Year picker selector */}
        <div className="flex border-b-[0.5px] border-[#E5E4E0]" role="tablist">
          {YEARS.map((yr) => {
            const isSelected = yearFilter === yr;
            return (
              <button
                key={yr}
                role="tab"
                aria-selected={isSelected}
                onClick={() => setYearFilter(yr)}
                className={`px-4 py-2 text-xs font-mono transition-all border-b-2 hover:text-[#080808] ${
                  isSelected
                    ? 'border-[#634FFF] text-[#634FFF] font-bold'
                    : 'border-transparent text-[#080808]/50'
                }`}
              >
                {yr === 'Tout' ? 'Toute la période' : yr}
              </button>
            );
          })}
        </div>
      </section>

      {/* Structured Document List Canvas */}
      <section className="space-y-8">
        
        {/* State placeholder if database result is empty */}
        {filteredDocuments.length === 0 && (
          <div className="flex flex-col items-center justify-center p-8 text-center bg-white border-[0.5px] border-[#E5E4E0] rounded-xl min-h-[320px] animate-[fadeIn_200ms_ease-out] font-sans">
            {documents.length === 0 ? (
              // Case 1: No documents at all (Enterprise Vault Empty)
              <div className="space-y-4 max-w-sm flex flex-col items-center">
                <div className="w-14 h-14 bg-[#F0EEFF] text-[#634FFF] rounded-full flex items-center justify-center border-[0.5px] border-[#634FFF]/10">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide text-[#634FFF]">
                    <line x1="2" y1="2" x2="22" y2="22" />
                    <path d="M15 2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                    <path d="M14 2v6h6" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#080808]">Aucun document disponible</h3>
                  <p className="text-xs text-[#080808]/50 mt-1.5 leading-relaxed">
                    Votre coffre-fort numérique est vide. Vos fiches de paie, contrats et autres justificatifs de l'équipe RH y seront déposés très prochainement.
                  </p>
                </div>
                <button
                  onClick={onContactRH}
                  className="mt-2 px-5 py-2 bg-[#634FFF] text-white rounded-lg text-xs font-bold font-mono tracking-tight transition-all duration-150 hover:bg-[#634FFF]/90 active:scale-95 border-[0.5px] border-transparent cursor-pointer"
                >
                  Contacter les RH
                </button>
              </div>
            ) : searchQuery.trim() !== '' ? (
              // Case 3: Empty Search (Global)
              <div className="space-y-5 max-w-md flex flex-col items-center w-full">
                <div className="w-14 h-14 bg-[#F0EEFF] text-[#634FFF] rounded-full flex items-center justify-center border-[0.5px] border-[#634FFF]/10">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide text-[#634FFF]">
                    <line x1="2" y1="2" x2="22" y2="22" />
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#080808]">Aucun résultat pour "{searchQuery}"</h3>
                  <p className="text-xs text-[#080808]/50 mt-1.5 leading-relaxed">
                    Essayez avec d'autres mots-clés, vérifiez l'orthographe du fichier recherché ou utilisez nos thèmes suggérés.
                  </p>
                </div>
                <div className="flex flex-col items-center gap-3 w-full animate-fade-in">
                  <button
                    onClick={() => setSearchQuery('')}
                    className="px-5 py-2 bg-[#634FFF] text-white rounded-lg text-xs font-bold font-mono tracking-tight transition-all duration-150 hover:bg-[#634FFF]/90 active:scale-95 border-[0.5px] border-transparent cursor-pointer"
                  >
                    Effacer la recherche
                  </button>
                  <button
                    onClick={clearAllFilters}
                    className="text-xs text-[#634FFF] hover:underline font-mono cursor-pointer"
                  >
                    Parcourir tous les documents &rarr;
                  </button>
                </div>
                
                {/* SUGGESTED SEARCHES */}
                <div className="border-t-[0.5px] border-[#E5E4E0] w-full pt-4 mt-2">
                  <p className="text-[9px] font-mono tracking-widest text-[#080808]/40 uppercase mb-2">RECHERCHES SUGGÉRÉES</p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {['Politique RH', 'Organigramme', 'Fiche de paie'].map((term) => (
                      <button
                        key={term}
                        onClick={() => setSearchQuery(term)}
                        className="px-2.5 py-1 bg-[#F8F7FF] hover:bg-[#F0EEFF] text-[#634FFF] text-[10px] font-mono font-semibold rounded-md border-[0.5px] border-[#634FFF]/10 transition-colors cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              // Case 2: Filter match failure (year/category)
              <div className="space-y-4 max-w-sm flex flex-col items-center">
                <div className="w-14 h-14 bg-[#F0EEFF] text-[#634FFF] rounded-full flex items-center justify-center border-[0.5px] border-[#634FFF]/10">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide text-[#634FFF]">
                    <line x1="2" y1="2" x2="22" y2="22" />
                    <path d="M15 2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                    <path d="M14 2v6h6" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#080808]">Aucun document trouvé</h3>
                  <p className="text-xs text-[#080808]/50 mt-1.5 leading-relaxed">
                    Aucun document ne correspond à vos filtres catégoriels ou annuels actifs pour le moment.
                  </p>
                </div>
                <button
                  onClick={clearAllFilters}
                  className="mt-2 px-5 py-2 bg-[#634FFF] text-white rounded-lg text-xs font-bold font-mono tracking-tight transition-all duration-150 hover:bg-[#634FFF]/90 active:scale-95 border-[0.5px] border-transparent cursor-pointer"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        )}

        {/* Category Section 1: Nouveaux documents */}
        {newDocuments.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <h3 className="font-serif font-bold text-sm text-[#634FFF]">Nouveaux documents</h3>
              <span className="flex-1 h-[0.5px] bg-[#634FFF]/20"></span>
            </div>
            <div className="bg-[#F8F7FF] border-[0.5px] border-[#634FFF]/30 rounded-xl divide-y-[0.5px] divide-[#634FFF]/10 overflow-hidden">
              {newDocuments.map((doc) => {
                const styleObj = getDocTypeColorAndIcon(doc.type);
                return (
                  <div
                    key={doc.id}
                    className={`flex items-center justify-between px-4 py-3 border-l-4 ${styleObj.borderLeft} hover:bg-[#F0EEFF] transition-colors`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white border-[0.5px] border-[#E5E4E0] rounded flex items-center justify-center shrink-0">
                        {styleObj.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#080808] truncate hover:text-[#634FFF] transition-colors">
                          {doc.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-mono text-[#080808]/60 uppercase bg-[#F0EEFF] px-1 rounded">
                            {doc.fileFormat}
                          </span>
                          <span className="text-[10px] font-mono text-[#080808]/30">•</span>
                          <span className="text-[10px] font-mono text-[#080808]/60">{doc.size}</span>
                          <span className="text-[10px] font-mono text-[#080808]/30">•</span>
                          <span className="text-[10px] font-mono text-[#080808]/60">
                            {new Date(doc.date).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {getStatusBadge(doc.status)}
                      <div className="flex items-center">
                        <button
                          onClick={() => onPreviewFile(doc)}
                          className="p-1.5 text-[#080808]/60 hover:text-[#634FFF] hover:bg-white rounded-md transition-colors mr-1"
                          aria-label={`Visualiser le document ${doc.name}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDownloadFile(doc.name)}
                          className="p-1.5 text-[#080808]/60 hover:text-[#634FFF] hover:bg-white rounded-md transition-colors"
                          aria-label={`Télécharger le document ${doc.name}`}
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Category Section 2: Bulletins [Année] (Only displays if "Bulletins" category filter is matches) */}
        {bulletinsDocuments.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <h3 className="font-serif font-bold text-sm text-[#080808]">
                Bulletins de paie {yearFilter !== 'Tout' ? yearFilter : ''}
              </h3>
              <span className="flex-1 h-[0.5px] bg-[#E5E4E0]"></span>
            </div>
            <div className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl divide-y-[0.5px] divide-[#E5E4E0] overflow-hidden">
              {bulletinsDocuments.map((doc) => {
                const styleObj = getDocTypeColorAndIcon(doc.type);
                return (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between px-4 py-3 hover:bg-[#F8F7FF] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded flex items-center justify-center shrink-0">
                        {styleObj.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#080808] truncate hover:text-[#634FFF] transition-colors">
                          {doc.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-mono text-[#080808]/60 uppercase bg-neutral-100 px-1 rounded">
                            {doc.fileFormat}
                          </span>
                          <span className="text-[10px] font-mono text-[#080808]/30">•</span>
                          <span className="text-[10px] font-mono text-[#080808]/60">{doc.size}</span>
                          <span className="text-[10px] font-mono text-[#080808]/30">•</span>
                          <span className="text-[10px] font-mono text-[#080808]/60">
                            {new Date(doc.date).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {getStatusBadge(doc.status)}
                      <div className="flex items-center gap-1">
                        {doc.status === 'en_attente' && (
                          <button
                            onClick={() => onSignDocument?.(doc)}
                            className="px-3 py-1 bg-[#F8F7FF] hover:bg-[#634FFF] border-[0.5px] border-[#634FFF]/25 text-[#634FFF] hover:text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <FileSignature className="w-3.5 h-3.5" />
                            <span>Signer maintenant</span>
                          </button>
                        )}
                        <button
                          onClick={() => onPreviewFile(doc)}
                          className="p-1.5 text-[#080808]/60 hover:text-[#634FFF] hover:bg-[#F0EEFF] rounded-md transition-colors"
                          aria-label={`Visualiser le document ${doc.name}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDownloadFile(doc.name)}
                          className="p-1.5 text-[#080808]/60 hover:text-[#634FFF] hover:bg-[#F0EEFF] rounded-md transition-colors"
                          aria-label={`Télécharger le document ${doc.name}`}
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Category Section 3: Contrats & administratif */}
        {contractsAndAdminDocuments.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <h3 className="font-serif font-bold text-sm text-[#080808]">Contrats &amp; administratif</h3>
              <span className="flex-1 h-[0.5px] bg-[#E5E4E0]"></span>
            </div>
            <div className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl divide-y-[0.5px] divide-[#E5E4E0] overflow-hidden">
              {contractsAndAdminDocuments.map((doc) => {
                const styleObj = getDocTypeColorAndIcon(doc.type);
                return (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between px-4 py-3 hover:bg-[#F8F7FF] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded flex items-center justify-center shrink-0">
                        {styleObj.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#080808] truncate hover:text-[#634FFF] transition-colors">
                          {doc.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-mono text-[#080808]/60 uppercase bg-neutral-100 px-1 rounded">
                            {doc.fileFormat}
                          </span>
                          <span className="text-[10px] font-mono text-[#080808]/30">•</span>
                          <span className="text-[10px] font-mono text-[#080808]/60">{doc.size}</span>
                          <span className="text-[10px] font-mono text-[#080808]/30">•</span>
                          <span className="text-[10px] font-mono text-[#080808]/60">
                            {new Date(doc.date).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {getStatusBadge(doc.status)}
                      <div className="flex items-center gap-1">
                        {doc.status === 'en_attente' && (
                          <button
                            onClick={() => onSignDocument?.(doc)}
                            className="px-3 py-1 bg-[#F8F7FF] hover:bg-[#634FFF] border-[0.5px] border-[#634FFF]/25 text-[#634FFF] hover:text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <FileSignature className="w-3.5 h-3.5" />
                            <span>Signer maintenant</span>
                          </button>
                        )}
                        <button
                          onClick={() => onPreviewFile(doc)}
                          className="p-1.5 text-[#080808]/60 hover:text-[#634FFF] hover:bg-[#F0EEFF] rounded-md transition-colors"
                          aria-label={`Visualiser le document ${doc.name}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDownloadFile(doc.name)}
                          className="p-1.5 text-[#080808]/60 hover:text-[#634FFF] hover:bg-[#F0EEFF] rounded-md transition-colors"
                          aria-label={`Télécharger le document ${doc.name}`}
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </section>

      {/* Footer statistics counter and ZIP action selection */}
      <footer className="bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded-xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 mt-8">
        <div className="flex items-center gap-8">
          <div>
            <p className="text-[10px] font-mono text-[#080808]/50 uppercase tracking-widest">
              Sélection totale
            </p>
            <p className="text-sm font-bold text-[#080808] mt-0.5 font-mono">
              {totalSizeStats.count} fichiers / {totalSizeStats.size}
            </p>
          </div>
          <div className="hidden md:block w-[0.5px] h-8 bg-[#E5E4E0]" />
          <div className="hidden md:block">
            <p className="text-[10px] font-mono text-[#080808]/50 uppercase tracking-widest">
              Dernière synchronisation
            </p>
            <p className="text-sm text-[#080808]/80 mt-0.5 font-mono">
              Il y a 2 minutes
            </p>
          </div>
        </div>

        <button
          onClick={() => onDownloadAllZip(filteredDocuments)}
          disabled={filteredDocuments.length === 0}
          className={`w-full md:w-auto px-6 py-2.5 rounded-lg text-sm font-medium transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2 ${
            filteredDocuments.length === 0
              ? 'bg-[#E5E4E0] text-[#080808]/40 cursor-not-allowed'
              : 'bg-[#634FFF] text-white hover:bg-[#634FFF]/90'
          }`}
          aria-label="Tout télécharger sous format compressé ZIP"
        >
          <Archive className="w-4 h-4" />
          <span>Tout télécharger (ZIP)</span>
        </button>
      </footer>
    </div>
  );
}
