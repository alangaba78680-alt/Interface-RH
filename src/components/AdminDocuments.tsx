import React, { useState, useRef } from 'react';
import { 
  DocumentItem, 
  Employee, 
  DocType, 
  AdminDocStatus 
} from '../types';
import { 
  Search, 
  Plus, 
  Filter, 
  ChevronDown, 
  Check, 
  X, 
  Download, 
  Trash2, 
  Eye, 
  Edit3, 
  UserPlus, 
  ArrowUpDown, 
  Upload, 
  FileText, 
  Database,
  Briefcase,
  Paperclip,
  HeartPulse,
  Award
} from 'lucide-react';

interface AdminDocumentsProps {
  documents: DocumentItem[];
  employees: Employee[];
  onAddDocument: (doc: DocumentItem) => void;
  onUpdateDocument: (doc: DocumentItem) => void;
  onDeleteDocument: (id: string) => void;
  onDeleteMultipleDocuments: (ids: string[]) => void;
  onAssignMultipleDocuments: (ids: string[], employeeIds: string[]) => void;
  onArchiveMultipleDocuments: (ids: string[]) => void;
  triggerGlobalToast: (msg: string) => void;
}

export default function AdminDocuments({
  documents,
  employees,
  onAddDocument,
  onUpdateDocument,
  onDeleteDocument,
  onDeleteMultipleDocuments,
  onAssignMultipleDocuments,
  onArchiveMultipleDocuments,
  triggerGlobalToast
}: AdminDocumentsProps) {
  // State variables for search, filters, sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('Tous');
  const [selectedYear, setSelectedYear] = useState<string>('Tout');
  const [sortBy, setSortBy] = useState<string>('date-desc'); // date-desc, date-asc, name-asc

  // Document selection states
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);

  // Modals state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // File details for upload modal
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{name: string, size: string} | null>(null);
  const [uploadDocName, setUploadDocName] = useState('');
  const [uploadCategory, setUploadCategory] = useState<DocType>('Bulletins');
  const [uploadAssignee, setUploadAssignee] = useState<string>('emp-alex');
  const [uploadPeriodMonth, setUploadPeriodMonth] = useState('06');
  const [uploadPeriodYear, setUploadPeriodYear] = useState('2026');
  const [uploadStatus, setUploadStatus] = useState<AdminDocStatus>('Publié');
  const [isUploadSuccess, setIsUploadSuccess] = useState(false);

  // Assignment Modal States
  const [assignSearchQuery, setAssignSearchQuery] = useState('');
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState<string[]>([]);
  
  // Edit Modal States
  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);

  // File Input Ref for drag and drop
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories: string[] = ['Tous', 'Bulletins', 'Contrats', 'Attestations', 'Avenants', 'Formation', 'Santé'];

  // Handle Drag Events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle Drop and select
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setUploadedFile({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + ' Mo'
      });
      // Prefill document name
      setUploadDocName(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFile({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + ' Mo'
      });
      setUploadDocName(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  // Filter and sort computation
  const filteredDocs = documents.filter((doc) => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Tous' || doc.type === selectedCategory;
    const matchesEmployee = selectedEmployeeId === 'Tous' || doc.assignedToId === selectedEmployeeId;
    const matchesYear = selectedYear === 'Tout' || doc.year.toString() === selectedYear;
    return matchesSearch && matchesCategory && matchesEmployee && matchesYear;
  }).sort((a, b) => {
    if (sortBy === 'date-desc') {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    } else if (sortBy === 'date-asc') {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    } else if (sortBy === 'name-asc') {
      return a.name.localeCompare(b.name);
    }
    return 0;
  });

  const getDocTypeIcon = (type: DocType) => {
    switch (type) {
      case 'Bulletins':
        return <Database className="w-4 h-4 text-emerald-600 shrink-0" />;
      case 'Contrats':
        return <Briefcase className="w-4 h-4 text-[#634FFF] shrink-0" />;
      case 'Avenants':
        return <Paperclip className="w-4 h-4 text-amber-600 shrink-0" />;
      case 'Santé':
        return <HeartPulse className="w-4 h-4 text-red-600 shrink-0" />;
      case 'Formation':
        return <Award className="w-4 h-4 text-blue-600 shrink-0" />;
      default:
        return <FileText className="w-4 h-4 text-[#080808]/50 shrink-0" />;
    }
  };

  // Multiple selections triggers
  const handleToggleSelectDoc = (id: string) => {
    setSelectedDocIds((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllDocs = () => {
    if (selectedDocIds.length === filteredDocs.length) {
      setSelectedDocIds([]);
    } else {
      setSelectedDocIds(filteredDocs.map((d) => d.id));
    }
  };

  // Submits
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadDocName.trim()) return;

    const assignedEmployee = employees.find((v) => v.id === uploadAssignee);
    const newDoc: DocumentItem = {
      id: 'doc-' + Date.now(),
      name: uploadDocName,
      type: uploadCategory,
      fileFormat: 'PDF',
      size: uploadedFile ? uploadedFile.size : '1.4 Mo',
      date: `${uploadPeriodYear}-${uploadPeriodMonth}-01`,
      status: 'nouveau',
      adminStatus: uploadStatus,
      year: parseInt(uploadPeriodYear),
      assignedToId: uploadAssignee,
      assignedToName: assignedEmployee ? `${assignedEmployee.firstName} ${assignedEmployee.lastName}` : 'Tous',
    };

    onAddDocument(newDoc);
    setIsUploadSuccess(true);
    triggerGlobalToast(`✓ Document "${newDoc.name}" ajouté avec succès.`);
    
    // Clear state
    setUploadedFile(null);
    setUploadDocName('');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;

    const assignedEmployee = employees.find((v) => v.id === editingDoc.assignedToId);
    const updated: DocumentItem = {
      ...editingDoc,
      assignedToName: assignedEmployee ? `${assignedEmployee.firstName} ${assignedEmployee.lastName}` : 'Tous'
    };

    onUpdateDocument(updated);
    setIsEditModalOpen(false);
    setEditingDoc(null);
    triggerGlobalToast(`✓ Document "${updated.name}" mis à jour.`);
  };

  const handleConfirmAssignment = () => {
    if (selectedAssigneeIds.length === 0) return;
    
    // Assign either multi-selected or open
    const targetDocIds = selectedDocIds.length > 0 ? selectedDocIds : (editingDoc ? [editingDoc.id] : []);
    if (targetDocIds.length === 0) return;

    onAssignMultipleDocuments(targetDocIds, selectedAssigneeIds);
    setIsAssignModalOpen(false);
    setSelectedDocIds([]);
    setSelectedAssigneeIds([]);
    triggerGlobalToast(`✓ Assignation effectuée pour ${selectedAssigneeIds.length} collaborateur(s).`);
  };

  // Multiple Actions
  const handleBulkArchive = () => {
    onArchiveMultipleDocuments(selectedDocIds);
    setSelectedDocIds([]);
    triggerGlobalToast(`✓ ${selectedDocIds.length} document(s) archivé(s).`);
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer définitivement ces ${selectedDocIds.length} document(s) ?`)) {
      onDeleteMultipleDocuments(selectedDocIds);
      setSelectedDocIds([]);
      triggerGlobalToast(`✓ ${selectedDocIds.length} document(s) supprimé(s).`);
    }
  };

  const filteredEmployeesForAssignment = employees.filter(e => 
    `${e.firstName} ${e.lastName}`.toLowerCase().includes(assignSearchQuery.toLowerCase()) ||
    e.role.toLowerCase().includes(assignSearchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 bg-white dark:bg-[#09090B] min-h-screen flex flex-col font-sans overflow-x-hidden">
      {/* Top bar header */}
      <header className="h-16 border-b-[0.5px] border-[#E5E4E0] px-6 flex items-center justify-between shrink-0 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-bold text-[#080808] dark:text-zinc-100 font-mono uppercase tracking-tight">
            Gestion documentaire
          </h2>
          <span className="text-xs text-[#888888] font-mono">
            {documents.length} fichiers numérisés
          </span>
        </div>

        <button
          onClick={() => {
            setIsUploadSuccess(false);
            setIsUploadModalOpen(true);
          }}
          className="px-3 py-1.5 bg-[#634FFF] hover:bg-[#F0EEFF] text-white hover:text-[#634FFF] hover:border-[#634FFF] border border-transparent rounded-lg font-mono text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          aria-label="Ajouter et uploader un nouveau document"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ajouter un document</span>
        </button>
      </header>

      {/* Main search and filter suite */}
      <div className="p-6 space-y-4 flex-1 max-w-7xl w-full mx-auto flex flex-col overflow-y-auto">
        
        {/* Row 1: Search + Filters Grid */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between shrink-0">
          
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher par nom de fichier..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-2 bg-[#F8F7FF] border-[0.5px] border-[#E5E4E0] rounded-xl text-xs w-full focus:border-[#634FFF] focus:bg-white outline-none dark:bg-zinc-800 dark:border-zinc-700 placeholder-zinc-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Employee dropdown */}
            <div className="flex items-center gap-1.5 border-[0.5px] border-[#E5E4E0] rounded-lg px-2.5 py-1.5 bg-white font-mono dark:bg-zinc-800 dark:border-zinc-700">
              <span className="text-[#888888]">Assigné :</span>
              <select
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                className="outline-none bg-transparent cursor-pointer font-bold text-[#080808] dark:text-zinc-100 h-4 leading-none"
              >
                <option value="Tous">Tous</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                ))}
              </select>
            </div>

            {/* Year selector */}
            <div className="flex items-center gap-1.5 border-[0.5px] border-[#E5E4E0] rounded-lg px-2.5 py-1.5 bg-white font-mono dark:bg-zinc-800 dark:border-zinc-700">
              <span className="text-[#888888]">Année :</span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="outline-none bg-transparent cursor-pointer font-bold text-[#080808] dark:text-zinc-100 h-4 leading-none"
              >
                <option value="Tout">Tout</option>
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
              </select>
            </div>

            {/* Sort selector */}
            <div className="flex items-center gap-1.5 border-[0.5px] border-[#E5E4E0] rounded-lg px-2.5 py-1.5 bg-white font-mono dark:bg-zinc-800 dark:border-zinc-700">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#888888]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="outline-none bg-transparent cursor-pointer font-bold text-[#080808] dark:text-zinc-100 h-4 leading-none"
              >
                <option value="date-desc">Date ↓</option>
                <option value="date-asc">Date ↑</option>
                <option value="name-asc">Nom A-Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Row 2: Category Chips (horizontal chips) */}
        <div className="flex flex-wrap gap-1.5 items-center shrink-0">
          <span className="text-[10px] font-mono text-[#888888] uppercase tracking-widest mr-2">Catégorie :</span>
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 font-mono text-[10px] uppercase font-bold tracking-tight border-[0.5px] transition-all rounded px-2.5 cursor-pointer ${
                  isActive
                    ? 'bg-[#F0EEFF] text-[#634FFF] border-[#634FFF]'
                    : 'bg-white text-[#888888] border-[#E5E4E0] hover:text-[#080808] dark:bg-zinc-800 dark:border-zinc-700 dark:hover:text-zinc-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Content Box: Table of documents */}
        <div className="flex-1 min-h-[300px] border-[0.5px] border-[#E5E4E0] dark:border-zinc-800 rounded-xl overflow-x-auto bg-white dark:bg-[#18181B] flex flex-col">
          <table className="w-full text-left text-xs text-sans flex-1">
            <thead className="bg-[#FBFBFA] dark:bg-zinc-800 text-[10px] uppercase font-mono tracking-widest text-[#080808]/50 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800 sticky top-0 z-10 shrink-0">
              <tr>
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={filteredDocs.length > 0 && selectedDocIds.length === filteredDocs.length}
                    onChange={handleSelectAllDocs}
                    className="rounded text-[#634FFF]"
                  />
                </th>
                <th className="py-3 px-4 font-semibold w-12">Type</th>
                <th className="py-3 px-4 font-semibold">Nom du document</th>
                <th className="py-3 px-4 font-semibold">Collaborateur</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Date d'ajout</th>
                <th className="py-3 px-4 font-semibold w-24">Taille</th>
                <th className="py-3 px-4 font-semibold w-24">Statut</th>
                <th className="py-3 px-4 font-semibold text-right max-w-[120px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E4E0] dark:divide-zinc-800">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-[#888888] font-mono">
                    Aucun document ne correspond aux filtres appliqués.
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => {
                  const isChecked = selectedDocIds.includes(doc.id);
                  return (
                    <tr 
                      key={doc.id} 
                      className={`hover:bg-[#F8F7FF]/50 transition-colors ${isChecked ? 'bg-[#F0EEFF]/20' : ''}`}
                    >
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelectDoc(doc.id)}
                          className="rounded text-[#634FFF]"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <div className="w-8 h-8 rounded-lg bg-[#F8F7FF] dark:bg-zinc-800 flex items-center justify-center border-[0.5px] border-[#E5E4E0] dark:border-zinc-700">
                          {getDocTypeIcon(doc.type)}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-[#080808] dark:text-zinc-100 max-w-[220px] truncate">
                        {doc.name}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#080808]/70 dark:text-zinc-300">
                        {doc.assignedToName || 'Tous'}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-[#634FFF]/10 dark:bg-zinc-800 dark:text-zinc-300">
                          {doc.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-[#888888]">
                        {doc.date ? doc.date.split('-').reverse().join('/') : '-'}
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px] text-[#888888]">
                        {doc.size}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono uppercase ${
                          doc.adminStatus === 'Publié' 
                            ? 'bg-[#E1F5EE] text-[#0F6E56]' 
                            : doc.adminStatus === 'Brouillon'
                            ? 'bg-[#FAEEDA] text-[#854F0B]'
                            : 'bg-[#F1EFE8] text-[#5F5E5A]'
                        }`}>
                          {doc.adminStatus || 'Publié'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setSelectedDocIds([doc.id]);
                              setIsAssignModalOpen(true);
                            }}
                            className="p-1 text-[#634FFF] hover:bg-[#F0EEFF] border-[0.5px] border-transparent hover:border-[#634FFF]/20 rounded transition-all cursor-pointer"
                            aria-label="Assigner le document à des collaborateurs"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingDoc(doc);
                              setIsEditModalOpen(true);
                            }}
                            className="p-1 text-[#080808]/60 hover:text-black hover:bg-[#F8F7FF] border-[0.5px] border-transparent hover:border-zinc-300 rounded transition-all cursor-pointer dark:text-zinc-300 dark:hover:text-zinc-100"
                            aria-label="Modifier le nom ou les informations"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Voulez-vous supprimer définitivement "${doc.name}" ?`)) {
                                onDeleteDocument(doc.id);
                                triggerGlobalToast(`✓ Document "${doc.name}" supprimé.`);
                              }
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 hover:border-red-200 border-[0.5px] border-transparent rounded transition-all cursor-pointer"
                            aria-label="Supprimer définitivement le document"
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
        </div>

        {/* Selected count FLOATING bottom bar (as requested precisely) */}
        {selectedDocIds.length > 0 && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#080808]/90 text-white px-5 py-3 rounded-xl flex items-center gap-6 z-40 animate-in slide-in-from-bottom-4 shadow-none font-mono text-xs border-[0.5px] border-zinc-700">
            <span>
              <strong className="text-[#634FFF] text-sm">{selectedDocIds.length}</strong> document(s) sélectionné(s)
            </span>
            <div className="h-4 w-[0.5px] bg-zinc-650" />
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsAssignModalOpen(true)}
                className="px-2.5 py-1 text-[11px] font-bold bg-white text-black hover:bg-[#F0EEFF] hover:text-[#634FFF] rounded transition-all cursor-pointer"
              >
                Assigner
              </button>
              <button
                onClick={() => {
                  triggerGlobalToast(`Téléchargement de ${selectedDocIds.length} fichiers ZIP lancé.`);
                  setSelectedDocIds([]);
                }}
                className="px-2.5 py-1 text-[11px] font-bold border border-zinc-700 hover:bg-zinc-800 rounded transition-all cursor-pointer"
              >
                Télécharger
              </button>
              <button
                onClick={handleBulkArchive}
                className="px-2.5 py-1 text-[11px] font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-350 rounded transition-all cursor-pointer"
              >
                Archiver
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-2.5 py-1 text-[11px] font-bold bg-[#A32D2D]/95 hover:bg-[#A32D2D] text-white rounded transition-all cursor-pointer"
              >
                Supprimer
              </button>
              <button
                onClick={() => setSelectedDocIds([])}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Annuler la sélection multiple"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODALE 1: DRAG & DROP UPLOAD DOCUMENT MODAL */}
      {isUploadModalOpen && (
        <div 
          className="fixed inset-0 bg-[#080808]/40 z-50 flex items-center justify-center p-4"
          onClick={() => setIsUploadModalOpen(false)}
        >
          <div 
            className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-[460px] rounded-xl overflow-hidden flex flex-col dark:bg-[#18181B]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-3 bg-[#FBFBFA] dark:bg-zinc-850 border-b-[0.5px] border-[#E5E4E0] dark:border-zinc-800">
              <h3 className="text-xs font-bold font-mono uppercase text-[#080808] dark:text-zinc-100">
                Téléverser un nouveau document
              </h3>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-black cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto max-h-[80vh]">
              {isUploadSuccess ? (
                <div className="space-y-4 py-6 text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-[#E1F5EE] border-[0.5px] border-[#0F6E56]/30 text-[#0F6E56] flex items-center justify-center font-bold text-lg font-mono">
                    ✓
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#0F6E56]">Document ajouté avec succès</h4>
                    <p className="text-xs text-[#080808]/50 dark:text-zinc-450 mt-1">
                      Le fichier est désormais disponible dans les coffres-forts documentaires.
                    </p>
                  </div>
                  <div className="pt-2 flex gap-2">
                    <button
                      onClick={() => setIsUploadSuccess(false)}
                      className="flex-1 py-2 bg-[#634FFF] text-white rounded font-mono text-xs font-bold cursor-pointer"
                    >
                      Ajouter un autre fichier
                    </button>
                    <button
                      onClick={() => setIsUploadModalOpen(false)}
                      className="flex-1 py-2 border border-[#E5E4E0] text-[#080808]/70 rounded font-mono text-xs font-bold cursor-pointer"
                    >
                      Terminer
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleUploadSubmit} className="space-y-4 text-left">
                  {/* Drag and drop zone */}
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[120px] ${
                      dragActive 
                        ? 'border-[#634FFF] bg-[#F0EEFF]' 
                        : uploadedFile 
                        ? 'border-[#0F6E56] bg-[#E1F5EE]/20' 
                        : 'border-zinc-300 hover:border-[#634FFF] bg-[#F8F7FF]'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="upload-file-input"
                      className="hidden"
                      accept=".pdf,.docx"
                      onChange={handleFileSelect}
                    />
                    <Upload className={`w-8 h-8 ${uploadedFile ? 'text-[#0F6E56]' : 'text-[#634FFF]'} mb-2`} />
                    {uploadedFile ? (
                      <div>
                        <p className="text-xs font-bold text-[#0F6E56] truncate max-w-[280px]">
                          {uploadedFile.name}
                        </p>
                        <p className="text-[10px] text-[#0F6E56]/75 mt-0.5">
                          Fichier prêt ({uploadedFile.size}) — Cliquez pour modifier
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs font-semibold text-[#080808] dark:text-zinc-200">
                          Glissez-déposez votre document PDF ou DOCX ici
                        </p>
                        <p className="text-[10px] text-[#888888] mt-1 space-x-1">
                          <span>ou parcourez votre machine. Taille max :</span>
                          <strong className="text-zinc-600">10 Mo</strong>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Form fields */}
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-[#888888] uppercase tracking-wider block">
                        Nom du document
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Contrat de travail initial réajusté"
                        value={uploadDocName}
                        onChange={(e) => setUploadDocName(e.target.value)}
                        className="w-full px-3 py-1.5 border-[0.5px] border-[#E5E4E0] rounded text-xs outline-none bg-white focus:border-[#634FFF] dark:bg-zinc-800 dark:border-zinc-700"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-[#888888] uppercase tracking-wider block">
                          Catégorie
                        </label>
                        <select
                          value={uploadCategory}
                          onChange={(e) => setUploadCategory(e.target.value as DocType)}
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-[#E5E4E0] rounded text-xs outline-none bg-white cursor-pointer dark:bg-zinc-800"
                        >
                          <option value="Bulletins">Bulletins</option>
                          <option value="Contrats">Contrats</option>
                          <option value="Attestations">Attestations</option>
                          <option value="Avenants">Avenants</option>
                          <option value="Formation">Formation</option>
                          <option value="Santé">Santé</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-[#888888] uppercase tracking-wider block">
                          Assigner à
                        </label>
                        <select
                          value={uploadAssignee}
                          onChange={(e) => setUploadAssignee(e.target.value)}
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-[#E5E4E0] rounded text-xs outline-none bg-white cursor-pointer dark:bg-zinc-800"
                        >
                          <option value="tous">Tous (Public)</option>
                          {employees.map((v) => (
                            <option key={v.id} value={v.id}>{v.firstName} {v.lastName}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-[#888888] uppercase tracking-wider block">
                          Mois
                        </label>
                        <select
                          value={uploadPeriodMonth}
                          onChange={(e) => setUploadPeriodMonth(e.target.value)}
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-[#E5E4E0] rounded text-xs outline-none bg-white cursor-pointer dark:bg-zinc-800"
                        >
                          {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-[#888888] uppercase tracking-wider block">
                          Année
                        </label>
                        <select
                          value={uploadPeriodYear}
                          onChange={(e) => setUploadPeriodYear(e.target.value)}
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-[#E5E4E0] rounded text-xs outline-none bg-white cursor-pointer dark:bg-zinc-800"
                        >
                          <option value="2026">2026</option>
                          <option value="2025">2025</option>
                          <option value="2024">2024</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-[#888888] uppercase tracking-wider block">
                          Statut initial
                        </label>
                        <select
                          value={uploadStatus}
                          onChange={(e) => setUploadStatus(e.target.value as AdminDocStatus)}
                          className="w-full px-2.5 py-1.5 border-[0.5px] border-[#E5E4E0] rounded text-xs outline-none bg-white cursor-pointer dark:bg-zinc-800"
                        >
                          <option value="Publié">Publier</option>
                          <option value="Brouillon">Brouillon</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t-[0.5px] border-[#E5E4E0] flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsUploadModalOpen(false)}
                      className="px-4 py-2 border border-[#E5E4E0] rounded text-xs font-mono font-bold cursor-pointer hover:bg-zinc-50"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#634FFF] text-white rounded text-xs font-mono font-bold cursor-pointer hover:bg-indigo-750"
                    >
                      Ajouter le document
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODALE 2: CONFIRMER L'ASSIGNATION MULTIPLE */}
      {isAssignModalOpen && (
        <div 
          className="fixed inset-0 bg-[#080808]/40 z-50 flex items-center justify-center p-4"
          onClick={() => setIsAssignModalOpen(false)}
        >
          <div 
            className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-[440px] rounded-xl overflow-hidden flex flex-col dark:bg-[#18181B] text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center px-4 py-3 bg-[#FBFBFA] border-b-[0.5px] border-[#E5E4E0] dark:bg-zinc-850 dark:border-zinc-800">
              <h3 className="text-xs font-bold font-mono uppercase text-[#080808] dark:text-zinc-100">
                Assigner le document
              </h3>
              <button onClick={() => setIsAssignModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4 text-zinc-400" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">Aperçu du traitement</span>
              <p className="text-xs text-[#080808] dark:text-zinc-100 font-medium">
                Vous assignez <strong className="text-[#634FFF]">{selectedDocIds.length > 0 ? selectedDocIds.length : '1'}</strong> document(s) aux employés sélectionnés ci-dessous :
              </p>

              {/* Research */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filtrer les collaborateurs..."
                  value={assignSearchQuery}
                  onChange={(e) => setAssignSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 border-[0.5px] border-zinc-200 rounded text-xs outline-none focus:border-[#634FFF] dark:bg-zinc-800"
                />
              </div>

              {/* Checkbox Employees scroll container */}
              <div className="h-[160px] overflow-y-auto border-[0.5px] border-zinc-200 rounded p-2 space-y-1 bg-zinc-50 dark:bg-zinc-900">
                {filteredEmployeesForAssignment.map((emp) => {
                  const isChecked = selectedAssigneeIds.includes(emp.id);
                  return (
                    <label 
                      key={emp.id}
                      className="flex items-center gap-2.5 p-1.5 rounded hover:bg-white dark:hover:bg-zinc-800 cursor-pointer text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          setSelectedAssigneeIds((prev) => 
                            prev.includes(emp.id) ? prev.filter(i => i !== emp.id) : [...prev, emp.id]
                          );
                        }}
                        className="rounded text-[#634FFF]"
                      />
                      <img src={emp.avatarUrl} alt="" className="w-6 h-6 rounded-full object-cover border-[0.5px]" />
                      <div>
                        <span className="font-bold">{emp.firstName} {emp.lastName}</span>
                        <span className="text-[10px] text-zinc-400 ml-2 font-mono">{emp.role}</span>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="pt-3 border-t-[0.5px] border-[#E5E4E0] dark:border-zinc-800 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-4 py-2 border border-zinc-200 text-xs font-mono font-bold rounded cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  onClick={handleConfirmAssignment}
                  disabled={selectedAssigneeIds.length === 0}
                  className="px-5 py-2 bg-[#634FFF] hover:bg-indigo-700 text-white text-xs font-mono font-bold rounded disabled:opacity-50 cursor-pointer"
                >
                  Confirmer l'assignation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODALE 3: EDIT SELECTION */}
      {isEditModalOpen && editingDoc && (
        <div 
          className="fixed inset-0 bg-[#080808]/40 z-50 flex items-center justify-center p-4"
          onClick={() => {
            setIsEditModalOpen(false);
            setEditingDoc(null);
          }}
        >
          <div 
            className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-[400px] rounded-xl overflow-hidden text-left dark:bg-[#18181B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center px-4 py-3 bg-[#FBFBFA] border-b-[0.5px] border-zinc-200 dark:bg-zinc-850">
              <h3 className="text-xs font-bold font-mono uppercase text-[#080808] dark:text-zinc-100">
                Modifier le document
              </h3>
              <button 
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingDoc(null);
                }} 
                className="p-1 cursor-pointer"
              >
                <X className="w-4 h-4 text-zinc-400" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-4 space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#888888] uppercase block">Nom du fichier</label>
                <input
                  type="text"
                  value={editingDoc.name}
                  onChange={(e) => setEditingDoc({...editingDoc, name: e.target.value})}
                  className="w-full px-3 py-1.5 border-[0.5px] border-zinc-200 text-xs rounded outline-none dark:bg-zinc-800"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-[#888888] uppercase block">Type</label>
                  <select
                    value={editingDoc.type}
                    onChange={(e) => setEditingDoc({...editingDoc, type: e.target.value as DocType})}
                    className="w-full p-1.5 border-[0.5px] border-zinc-200 rounded text-xs dark:bg-zinc-800"
                  >
                    <option value="Bulletins">Bulletins</option>
                    <option value="Contrats">Contrats</option>
                    <option value="Attestations">Attestations</option>
                    <option value="Avenants">Avenants</option>
                    <option value="Formation">Formation</option>
                    <option value="Santé">Santé</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-[#888888] uppercase block">Collaborateur</label>
                  <select
                    value={editingDoc.assignedToId || ''}
                    onChange={(e) => setEditingDoc({...editingDoc, assignedToId: e.target.value})}
                    className="w-full p-1.5 border-[0.5px] border-zinc-200 rounded text-xs dark:bg-zinc-800"
                  >
                    <option value="Tous">Tous</option>
                    {employees.map(e => (
                      <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-[#888888] uppercase block">Statut</label>
                  <select
                    value={editingDoc.adminStatus || 'Publié'}
                    onChange={(e) => setEditingDoc({...editingDoc, adminStatus: e.target.value as AdminDocStatus})}
                    className="w-full p-1.5 border-[0.5px] border-zinc-200 rounded text-xs dark:bg-zinc-800"
                  >
                    <option value="Publié">Publié</option>
                    <option value="Brouillon">Brouillon</option>
                    <option value="Archivé">Archivé</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-[#888888] uppercase block">Taille</label>
                  <input
                    type="text"
                    value={editingDoc.size}
                    onChange={(e) => setEditingDoc({...editingDoc, size: e.target.value})}
                    className="w-full px-3 py-1.5 border-[0.5px] border-zinc-200 text-xs rounded outline-none dark:bg-zinc-800 font-mono text-[11px]"
                    required
                  />
                </div>
              </div>

              <div className="pt-3 border-t-[0.5px] border-zinc-200 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingDoc(null);
                  }}
                  className="px-4 py-2 border border-zinc-200 text-xs font-mono font-bold rounded cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#634FFF] text-white text-xs font-mono font-bold rounded cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
