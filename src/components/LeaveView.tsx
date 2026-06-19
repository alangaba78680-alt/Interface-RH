import React, { useState } from 'react';
import { LeaveRequest, LeaveType } from '../types';
import { 
  Calendar, 
  ArrowRight, 
  CheckCircle, 
  Info, 
  CornerDownRight, 
  UserCheck, 
  Inbox, 
  FileCheck,
  RotateCcw,
  Sparkles
} from 'lucide-react';

interface LeaveViewProps {
  remainingDays: number;
  managerName: string;
  onAddLeaveRequest: (req: Omit<LeaveRequest, 'id' | 'submittedAt'>) => void;
  leaveRequests: LeaveRequest[];
}

export default function LeaveView({
  remainingDays,
  managerName,
  onAddLeaveRequest,
  leaveRequests,
}: LeaveViewProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [leaveType, setLeaveType] = useState<LeaveType>('Congés payés');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState('');

  // Local state for tracking latest submitted request for the status tracker in Step 3
  const [lastSubmittedId, setLastSubmittedId] = useState<string | null>(null);

  // Leave types configuration
  const LEAVE_TYPES: LeaveType[] = [
    'Congés payés',
    'RTT',
    'Sans solde',
    'Maladie',
  ];

  const getDurationDays = (startS: string, endS: string) => {
    if (!startS || !endS) return 0;
    const start = new Date(startS);
    const end = new Date(endS);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
    let bDays = 0;
    let cur = new Date(start);
    for (let i = 0; i < diffDays; i++) {
      if (cur.getDay() !== 0 && cur.getDay() !== 6) {
        bDays++;
      }
      cur.setDate(cur.getDate() + 1);
    }
    return bDays;
  };

  const formatDateFr = (dateString: string) => {
    if (!dateString) return '';
    const parts = dateString.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateString;
  };

  const requestedDays = getDurationDays(startDate, endDate);

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!startDate || !endDate) {
      setFormError('Veuillez renseigner les dates de début et de fin.');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      setFormError('La date de fin ne peut pas être antérieure à la date de début.');
      return;
    }

    if (requestedDays <= 0) {
      setFormError('La durée sélectionnée doit contenir au moins 1 jour ouvré.');
      return;
    }

    setStep(2);
  };

  const handleFinalSubmit = () => {
    // Generate UUID/Mock ID
    const mockId = 'leave-' + Date.now();
    onAddLeaveRequest({
      startDate,
      endDate,
      type: leaveType,
      reason,
      status: 'Soumis',
      managerName,
      remainingDays: remainingDays - requestedDays,
    });

    setLastSubmittedId(mockId);
    setStep(3);
  };

  const resetForm = () => {
    setStartDate('');
    setEndDate('');
    setLeaveType('Congés payés');
    setReason('');
    setFormError('');
    setStep(1);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* 3 Step Progress Indicator */}
      <section className="bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded-xl p-4 md:p-6" aria-label="Étapes de la demande">
        <div className="flex items-center justify-around max-w-xl mx-auto">
          {/* Step 1 indicator */}
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`w-8 h-8 rounded-full border-[0.5px] flex items-center justify-center text-xs font-mono font-bold transition-all ${
                step >= 1
                  ? 'bg-[#634FFF] text-white border-[#634FFF]'
                  : 'bg-white text-[#080808]/40 border-[#E5E4E0]'
              }`}
            >
              1
            </div>
            <span
              className={`text-[11px] font-mono uppercase tracking-wider ${
                step >= 1 ? 'text-[#634FFF] font-bold' : 'text-[#080808]/40'
              }`}
            >
              Saisie
            </span>
          </div>

          <div
            className={`flex-1 h-[0.5px] mx-4 transition-all ${
              step >= 2 ? 'bg-[#634FFF]' : 'bg-[#E5E4E0]'
            }`}
          />

          {/* Step 2 indicator */}
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`w-8 h-8 rounded-full border-[0.5px] flex items-center justify-center text-xs font-mono font-bold transition-all ${
                step >= 2
                  ? 'bg-[#634FFF] text-white border-[#634FFF]'
                  : 'bg-white text-[#080808]/40 border-[#E5E4E0]'
              }`}
            >
              2
            </div>
            <span
              className={`text-[11px] font-mono uppercase tracking-wider ${
                step >= 2 ? 'text-[#634FFF] font-bold' : 'text-[#080808]/40'
              }`}
            >
              Vérification
            </span>
          </div>

          <div
            className={`flex-1 h-[0.5px] mx-4 transition-all ${
              step >= 3 ? 'bg-[#634FFF]' : 'bg-[#E5E4E0]'
            }`}
          />

          {/* Step 3 indicator */}
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`w-8 h-8 rounded-full border-[0.5px] flex items-center justify-center text-xs font-mono font-bold transition-all ${
                step >= 3
                  ? 'bg-[#634FFF] text-white border-[#634FFF]'
                  : 'bg-white text-[#080808]/40 border-[#E5E4E0]'
              }`}
            >
              3
            </div>
            <span
              className={`text-[11px] font-mono uppercase tracking-wider ${
                step >= 3 ? 'text-[#634FFF] font-bold' : 'text-[#080808]/40'
              }`}
            >
              Archivage
            </span>
          </div>
        </div>
      </section>

      {/* Main form space split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Step-aware input card (Left 7/12) */}
        <section className="lg:col-span-7 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl p-6 space-y-6">
          
          {step === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-5">
              <h3 className="font-serif font-bold text-lg text-[#080808] border-b-[0.5px] border-[#E5E4E0] pb-2">
                Nouvelle demande d'absence
              </h3>

              {formError && (
                <div className="p-3.5 bg-[#FFF1F2] border-[0.5px] border-[#E11D48]/30 rounded-lg text-xs text-[#E11D48] font-mono">
                  {formError}
                </div>
              )}

              {/* Dates grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="start-date" className="text-xs font-mono text-[#080808]/60 uppercase tracking-widest">
                    Date de début
                  </label>
                  <input
                    id="start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="end-date" className="text-xs font-mono text-[#080808]/60 uppercase tracking-widest">
                    Date de fin
                  </label>
                  <input
                    id="end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none font-mono"
                  />
                </div>
              </div>

              {startDate && endDate && (
                <div className="p-3 bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-[#634FFF]/30 rounded-lg text-xs font-mono flex items-center justify-between dark:bg-[#634FFF]/10 dark:text-violet-300">
                  <span>Nombre de jours utilisés :</span>
                  <span className="font-bold">{requestedDays} {requestedDays > 1 ? 'jours ouvrés' : 'jour ouvré'}</span>
                </div>
              )}

              {/* Types picker selection row */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-[#080808]/60 uppercase tracking-widest">
                  Type de congé
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {LEAVE_TYPES.map((type) => {
                    const isSelected = leaveType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setLeaveType(type)}
                        className={`py-2 px-3 border-[0.5px] rounded-lg text-left text-xs transition-all ${
                          isSelected
                            ? 'bg-[#F0EEFF] text-[#634FFF] border-[#634FFF] font-bold'
                            : 'bg-white text-[#080808]/70 border-[#E5E4E0] hover:border-[#634FFF] hover:bg-[#F8F7FF]'
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Motif / Reason Area input */}
              <div className="space-y-1.5">
                <label htmlFor="reason-field" className="text-xs font-mono text-[#080808]/60 uppercase tracking-widest">
                  Motif de la demande
                </label>
                <textarea
                  id="reason-field"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Expliquez brièvement le motif ouvrant droit à cette absence..."
                  className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none h-24"
                />
              </div>

              {/* Submit to Verification button */}
              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#634FFF] text-white hover:bg-[#634FFF]/90 transition-all rounded-lg text-sm font-medium flex items-center gap-2 hover:scale-[1.01] active:scale-95 border-[0.5px] border-transparent"
                >
                  <span>Suivant</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h3 className="font-serif font-bold text-lg text-[#080808] border-b-[0.5px] border-[#E5E4E0] pb-2">
                Récapitulatif de votre demande
              </h3>

              {/* Detailed specs sheet list element */}
              <div className="space-y-4 font-sans bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded-xl p-4 divide-y-[0.5px] divide-[#E5E4E0]">
                <div className="flex justify-between py-2 text-sm">
                  <span className="text-[#080808]/60 font-mono">Type d'absence :</span>
                  <span className="font-bold text-[#634FFF]">{leaveType}</span>
                </div>
                <div className="flex justify-between py-2 text-sm">
                  <span className="text-[#080808]/60 font-mono">Date de début :</span>
                  <span className="font-bold font-mono">
                    {new Date(startDate).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex justify-between py-2 text-sm">
                  <span className="text-[#080808]/60 font-mono">Date de fin :</span>
                  <span className="font-bold font-mono">
                    {new Date(endDate).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex justify-between py-2 text-sm">
                  <span className="text-[#080808]/60 font-mono">Durée calculée :</span>
                  <span className="font-bold text-[#634FFF] font-mono">
                    {requestedDays} {requestedDays > 1 ? 'jours ouvrés' : 'jour ouvré'}
                  </span>
                </div>
                <div className="flex justify-between py-2 text-sm">
                  <span className="text-[#080808]/60 font-mono">Solde restant estimé :</span>
                  <span className="font-bold text-[#0F6E56] font-mono">
                    {(remainingDays - requestedDays).toFixed(1)} jours
                  </span>
                </div>
                <div className="flex justify-between py-2 text-sm">
                  <span className="text-[#080808]/60 font-mono">Validation requise par :</span>
                  <span className="font-bold text-[#080808]/80">{managerName}</span>
                </div>
                {reason.trim() && (
                  <div className="py-2 text-sm">
                    <p className="text-[#080808]/60 font-mono mb-1">Motif transmis :</p>
                    <p className="text-[#080808]/80 italic">"{reason}"</p>
                  </div>
                )}
              </div>

              {/* CTAs */}
              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 bg-white text-[#080808] border-[0.5px] border-[#E5E4E0] hover:bg-[#FBFBFA] transition-all rounded-lg text-xs font-medium"
                >
                  Retour à la saisie
                </button>
                <button
                  onClick={handleFinalSubmit}
                  className="px-6 py-2.5 bg-[#634FFF] text-white hover:bg-[#634FFF]/90 transition-all rounded-lg text-sm font-medium flex items-center gap-2 hover:scale-[1.01] active:scale-95 border-[0.5px] border-transparent"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Confirmer &amp; Soumettre</span>
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 text-center py-6">
              <div className="w-16 h-16 bg-[#E1F5EE] border-[0.5px] border-[#0F6E56]/30 text-[#0F6E56] rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif font-bold text-xl text-[#080808]">
                  Demande enregistrée avec succès
                </h3>
                <p className="text-sm text-[#080808]/60 max-w-sm mx-auto">
                  Votre demande a été soumise au workflow de validation. Votre manager,{' '}
                  <span className="font-medium text-[#080808]">{managerName}</span>, a été alerté.
                </p>
              </div>

              {/* Confirmation status workflow diagram tracker inside step 3 */}
              <div className="max-w-md mx-auto pt-4 text-left bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded-xl p-4">
                <p className="text-xs font-mono text-[#080808]/60 mb-4 text-center">
                  SUIVI EN TEMPS RÉEL DU FLUX DE TRAVAIL
                </p>
                <div className="space-y-4">
                  {/* Step A: Soumis */}
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-6 h-6 rounded-full bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-[#634FFF] flex items-center justify-center text-xs font-bold">
                        ✓
                      </div>
                      <div className="w-[0.5px] h-6 bg-[#634FFF]" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#634FFF]">Demande soumise</p>
                      <p className="text-xs text-[#080808]/60">Prise en compte par le système (Aujourd'hui)</p>
                    </div>
                  </div>

                  {/* Step B: Validation manager */}
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-6 h-6 rounded-full bg-[#FAEEDA] text-[#854F0B] border-[0.5px] border-[#854F0B] flex items-center justify-center text-xs font-bold">
                        •
                      </div>
                      <div className="w-[0.5px] h-6 bg-[#E5E4E0]" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#854F0B]">Validation manager</p>
                      <p className="text-xs text-[#080808]/60">En attente d'approbation par {managerName}</p>
                    </div>
                  </div>

                  {/* Step C: Transfert RH */}
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-6 h-6 rounded-full bg-white text-[#080808]/30 border-[0.5px] border-[#E5E4E0] flex items-center justify-center text-xs font-bold">
                        •
                      </div>
                      <div className="w-[0.5px] h-6 bg-[#E5E4E0]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#080808]/40">Transfert RH automatique</p>
                      <p className="text-xs text-[#080808]/40">Intégration automatique dans le dossier collaborateur</p>
                    </div>
                  </div>

                  {/* Step D: Archivé */}
                  <div className="flex gap-3">
                    <div className="flex items-center justify-center">
                      <div className="w-6 h-6 rounded-full bg-white text-[#080808]/30 border-[0.5px] border-[#E5E4E0] flex items-center justify-center text-xs font-bold">
                        •
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#080808]/40">Archivage du dossier</p>
                      <p className="text-xs text-[#080808]/40">Archivé de façon hautement sécurisée</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <button
                  onClick={resetForm}
                  className="px-6 py-2 bg-white border-[0.5px] border-[#E5E4E0] hover:bg-[#FBFBFA] text-[#634FFF] hover:scale-[1.01] active:scale-95 transition-all text-xs font-bold rounded-lg flex items-center gap-2 mx-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Saisir une autre absence</span>
                </button>
              </div>
            </div>
          )}

        </section>

        {/* Right Info and Balance Columns (Right 5/12) */}
        <section className="lg:col-span-5 space-y-6">
          {/* Solde restant card Info Block */}
          <div className="bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded-xl p-5 space-y-3">
            <h4 className="text-xs font-mono text-[#080808]/60 uppercase tracking-widest flex items-center gap-2">
              <Info className="w-4 h-4 text-[#634FFF]" />
              <span>Solde de congés actuel</span>
            </h4>
            <div className="space-y-1">
              <p className="font-serif font-bold text-2xl text-[#624FFF]">
                {remainingDays} jours restants
              </p>
              <p className="text-xs text-[#080808]/60 font-sans leading-relaxed">
                Il vous reste {remainingDays} jours cumulés admissibles pour l'année fiscale en cours. Tout congé non pris d'ici la date d'échéance devra faire l'objet d'un report validé.
              </p>
            </div>
          </div>

          {/* Workflow workflow diagram indicator */}
          <div className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl p-5 space-y-4">
            <h4 className="text-xs font-mono text-[#080808]/70 uppercase tracking-widest border-b-[0.5px] border-[#E5E4E0] pb-2">
              Aperçu global du flux
            </h4>
            <div className="space-y-4 font-sans text-xs">
              <div className="flex gap-3 items-center">
                <div className="w-2.5 h-2.5 bg-[#854F0B] rounded-full animate-pulse shrink-0" />
                <div>
                  <p className="font-bold text-[#854F0B]">Statut en cours : Validation managériale</p>
                  <p className="text-[#080808]/50 mt-0.5">En attente d'approbation par {managerName}.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Submitted list history overview */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono text-[#080808]/70 uppercase tracking-widest pl-1">
              Historique de mes demandes
            </h4>
            <div className="space-y-2">
              {leaveRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-6 text-center bg-white border-[0.5px] border-[#E5E4E0] rounded-xl min-h-[320px] animate-[fadeIn_200ms_ease-out] font-sans">
                  <div className="space-y-4 max-w-xs flex flex-col items-center">
                    <div className="w-14 h-14 bg-[#F0EEFF] text-[#634FFF] rounded-full flex items-center justify-center border-[0.5px] border-[#634FFF]/10">
                      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide text-[#634FFF]">
                        <line x1="2" y1="2" x2="22" y2="22" />
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#080808]">Aucune demande de congés</h3>
                      <p className="text-xs text-[#080808]/50 mt-1.5 leading-relaxed">
                        Vous n'avez pas encore effectué de demande de congés d'absence dans votre espace.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setStep(1);
                        setTimeout(() => {
                          const startEl = document.getElementById('start-date');
                          if (startEl) startEl.focus();
                        }, 50);
                      }}
                      className="mt-2 px-5 py-2 bg-[#634FFF] text-white rounded-lg text-xs font-bold font-mono tracking-tight transition-all duration-150 hover:bg-[#634FFF]/90 active:scale-95 border-[0.5px] border-transparent cursor-pointer"
                    >
                      Faire une demande
                    </button>
                  </div>
                </div>
              ) : (
                leaveRequests.map((req) => {
                  const usedDays = getDurationDays(req.startDate, req.endDate);
                  return (
                    <div
                      key={req.id}
                      className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl p-4 flex justify-between items-center hover:border-[#634FFF]/50 transition-all font-sans"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#080808]">{req.type}</span>
                          <span className="text-[10px] font-mono text-[#080808]/40 border-[0.5px] border-[#E5E4E0] px-1.5 rounded">
                            {formatDateFr(req.startDate)} au {formatDateFr(req.endDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[11px] font-mono font-medium text-[#634FFF]">
                            {usedDays} {usedDays > 1 ? 'jours utilisés' : 'jour utilisé'}
                          </span>
                        </div>
                        {req.reason.trim() && (
                          <p className="text-xs text-[#080808]/50 italic mt-1 truncate max-w-[210px]">
                            "{req.reason}"
                          </p>
                        )}
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase ${
                          req.status === 'Soumis'
                            ? 'bg-[#FAEEDA] text-[#854F0B]'
                            : 'bg-[#E1F5EE] text-[#0F6E56]'
                        }`}
                      >
                        {req.status === 'Soumis' ? 'En cours' : 'Archivé'}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </section>

      </div>
    </div>
  );
}
