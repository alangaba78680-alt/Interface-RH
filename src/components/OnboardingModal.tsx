import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Check, 
  Camera, 
  User as UserIcon, 
  FileText, 
  Landmark, 
  Asterisk, 
  ArrowRight,
  BookOpen,
  Calendar,
  Layers,
  Heart,
  UploadCloud,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface OnboardingModalProps {
  user: {
    firstName: string;
    lastName: string;
    role: string;
    email: string;
    phone: string;
    address: string;
    avatarUrl: string;
  };
  onClose: () => void;
  onUpdateAvatar?: (url: string) => void;
}

export default function OnboardingModal({ 
  user, 
  onClose,
  onUpdateAvatar 
}: OnboardingModalProps) {
  // 1 = Welcome screen, 2 = Checklist screen, 3 = Guided tour screen
  const [step, setStep] = useState<number>(1);
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [photoUrl, setPhotoUrl] = useState('');
  const [ribUploaded, setRibUploaded] = useState(false);
  const [ribFileName, setRibFileName] = useState('');
  
  // Emergency contact fields
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  // Handle Photo upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotoUrl(reader.result);
          setPhotoUploaded(true);
          if (onUpdateAvatar) {
            onUpdateAvatar(reader.result);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle RIB upload
  const handleRibUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRibFileName(file.name);
      setRibUploaded(true);
    }
  };

  // Checklist items computation
  const isEmergencyFilled = emergencyName.trim().length > 1 && emergencyPhone.trim().length > 1;
  
  // Calculation of total score out of 4 items:
  // Item 1: Photo de profil (Optionnel but counts if uploaded)
  // Item 2: Coordonnées (Pre-filled, compiled from standard user metadata) -> Always completed
  // Item 3: RIB bancaire (Requis)
  // Item 4: Emergency contact (Optionnel)
  const itemsCount = 4;
  const completedCount = 1 // Coordonnées is always prefilled and verified
    + (photoUploaded ? 1 : 0)
    + (ribUploaded ? 1 : 0)
    + (isEmergencyFilled ? 1 : 0);

  const percentage = Math.round((completedCount / itemsCount) * 100);

  // Trigger final closing
  const handleFinish = () => {
    localStorage.setItem('onboarding_done', 'true');
    onClose();
  };

  return (
    <div id="onboarding-overlay" className="fixed inset-0 z-50 bg-[#080808]/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div 
        id="onboarding-card-wrapper" 
        className="bg-white dark:bg-[#18181b] border border-[#E5E4E0]/50 dark:border-zinc-850 w-full max-w-[520px] rounded-xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh] md:max-h-none"
      >
        {/* Custom close button in top right starting from Step 2 onwards */}
        {step >= 2 && (
          <button
            id="onboarding-close-btn"
            type="button"
            onClick={handleFinish}
            className="absolute top-4 right-4 z-20 p-1.5 rounded-full hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            aria-label="Fermer la présentation"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Dynamic Horizontal Page slide views container */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-welcome"
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -25 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="flex flex-col"
              id="onboarding-step-1"
            >
              {/* Top ambient colored background artwork */}
              <div className="bg-[#F5F3FF] dark:bg-zinc-800 py-12 flex items-center justify-center rounded-t-xl relative border-b border-[#E5E4E0]/20">
                <div className="w-28 h-28 bg-white dark:bg-[#18181b] rounded-full flex items-center justify-center shadow-md relative outline outline-4 outline-[#634FFF]/10">
                  {photoUrl || user.avatarUrl ? (
                    <img 
                      src={photoUrl || user.avatarUrl} 
                      alt="Aperçu avatar" 
                      className="w-24 h-24 rounded-full object-cover" 
                    />
                  ) : (
                    <UserIcon className="w-12 h-12 text-[#634FFF]" />
                  )}
                  {/* Plus badge */}
                  <div className="absolute bottom-1 right-1 bg-[#634FFF] text-white p-1 rounded-full shadow-md">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                </div>
              </div>

              {/* Step info section */}
              <div className="p-8 text-center space-y-6">
                <div className="space-y-2">
                  <h3 id="welcome-user-title" className="font-sans font-bold text-2xl text-[#080808] dark:text-zinc-100 tracking-tight">
                    Bienvenue {user.firstName} 👋
                  </h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-normal max-w-[380px] mx-auto">
                    Votre espace RH personnel est prêt. Commençons par configurer votre profil.
                  </p>
                </div>

                {/* Progress Indicators */}
                <div className="flex items-center justify-center gap-2" id="prog-dots-s1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#634FFF]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                </div>

                <div className="space-y-3.5 pt-2">
                  <button
                    id="btn-commencer"
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full py-3 bg-[#634FFF] hover:bg-[#5240E0] active:scale-[0.99] text-white text-sm font-semibold rounded-lg shadow-sm transition-all cursor-pointer font-sans"
                  >
                    Commencer
                  </button>
                  <button
                    id="btn-passer-s1"
                    type="button"
                    onClick={handleFinish}
                    className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors w-full text-center py-1 cursor-pointer block"
                  >
                    Passer pour le moment
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-checklist"
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -25 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="p-6 md:p-8 flex flex-col space-y-6"
              id="onboarding-step-2"
            >
              {/* Header and metadata */}
              <div className="text-center space-y-1">
                <h3 id="step-checklist-title" className="font-sans font-bold text-xl text-[#080808] dark:text-zinc-100 tracking-tight">
                  Complétez votre profil
                </h3>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  3 étapes pour bien démarrer
                </p>
              </div>

              {/* Visual Interactive Progress bar */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-[#634FFF] font-semibold">{completedCount} sur {itemsCount} complété{(completedCount > 1) ? 's' : ''}</span>
                  <span className="text-zinc-400 font-mono">{percentage}%</span>
                </div>
                <div className="w-full bg-neutral-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#634FFF] h-full rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              {/* Items checklist rows form fields */}
              <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1 custom-scrollbar">
                
                {/* ITEM 1: Photo de profil */}
                <div className="p-4 rounded-lg border border-[#E5E4E0]/50 dark:border-zinc-800 flex items-center justify-between gap-4 bg-white dark:bg-[#18181b]/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#F5F3FF] flex items-center justify-center shrink-0 relative">
                      {photoUrl ? (
                        <img src={photoUrl} alt="Aperçu" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <Camera className="w-5 h-5 text-[#634FFF]" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#080808] dark:text-zinc-100">Photo de profil</h4>
                      <label className="text-[10px] text-[#634FFF] hover:underline cursor-pointer block mt-0.5 font-sans font-medium">
                        Ajouter une photo
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handlePhotoUpload} 
                          className="hidden" 
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    {photoUploaded ? (
                      <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 rounded-full text-[10px] font-semibold flex items-center gap-1 font-sans">
                        Complété ✓
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 bg-zinc-50 dark:bg-zinc-800 text-zinc-500 rounded-full text-[10px] font-semibold font-sans">
                        Optionnel
                      </span>
                    )}
                  </div>
                </div>

                {/* ITEM 2: Coordonnées (Pre-filled verified) */}
                <div className="p-4 rounded-lg border border-[#E5E4E0]/50 dark:border-zinc-805 flex items-center justify-between gap-4 bg-white dark:bg-[#18181b]/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#E8F8F5] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-[#0F6E56]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#080808] dark:text-zinc-100">Coordonnées</h4>
                      <p className="text-[10px] text-zinc-400 font-mono mt-0.5 select-all">
                        {user.firstName} {user.lastName} • {user.phone || '+33 6 12 34 56 78'}
                      </p>
                    </div>
                  </div>
                  <div>
                    <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 rounded-full text-[10px] font-semibold flex items-center gap-1 font-sans">
                      Complété ✓
                    </span>
                  </div>
                </div>

                {/* ITEM 3: RIB bancaire */}
                <div className="p-4 rounded-lg border border-[#E5E4E0]/50 dark:border-zinc-800 flex items-center justify-between gap-4 bg-white dark:bg-[#18181b]/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#FFF5F5] flex items-center justify-center shrink-0">
                      <Landmark className="w-5 h-5 text-rose-550" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#080808] dark:text-zinc-100">RIB bancaire</h4>
                      {ribUploaded ? (
                        <span className="text-[10px] text-emerald-500 font-mono truncate max-w-[150px] inline-block pt-0.5">
                          {ribFileName || 'rib_valide.pdf'}
                        </span>
                      ) : (
                        <label className="text-[10px] text-[#634FFF] hover:underline cursor-pointer block mt-0.5 font-sans font-medium">
                          Importer un RIB
                          <input 
                            type="file" 
                            accept=".pdf,.png,.jpg,.jpeg" 
                            onChange={handleRibUpload} 
                            className="hidden" 
                          />
                        </label>
                      )}
                    </div>
                  </div>
                  <div>
                    {ribUploaded ? (
                      <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 rounded-full text-[10px] font-semibold flex items-center gap-1 font-sans">
                        Complété ✓
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40 rounded-full text-[10px] font-semibold font-sans">
                        Requis
                      </span>
                    )}
                  </div>
                </div>

                {/* ITEM 4: Contact d'urgence fields */}
                <div className="p-4 rounded-lg border border-[#E5E4E0]/50 dark:border-zinc-800 flex flex-col gap-3 bg-white dark:bg-[#18181b]/50">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center shrink-0">
                        <Asterisk className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-[#080808] dark:text-zinc-100">Contact d'urgence</h4>
                        <p className="text-[10px] text-zinc-400">Informations de secours</p>
                      </div>
                    </div>
                    <div>
                      {isEmergencyFilled ? (
                        <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 rounded-full text-[10px] font-semibold flex items-center gap-1 font-sans">
                          Complété ✓
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 bg-zinc-50 dark:bg-zinc-800 text-zinc-500 rounded-full text-[10px] font-semibold font-sans">
                          Optionnel
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1.5" id="emergency-fields">
                    <div>
                      <input 
                        type="text" 
                        value={emergencyName}
                        onChange={(e) => setEmergencyName(e.target.value)}
                        placeholder="Nom complet"
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-[#E5E4E0] rounded-md focus:outline-none focus:border-[#634FFF] dark:bg-zinc-900 dark:border-zinc-800 placeholder-zinc-350"
                      />
                    </div>
                    <div>
                      <input 
                        type="tel" 
                        value={emergencyPhone}
                        onChange={(e) => setEmergencyPhone(e.target.value)}
                        placeholder="N° téléphone"
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-[#E5E4E0] rounded-md focus:outline-none focus:border-[#634FFF] dark:bg-zinc-900 dark:border-zinc-800 placeholder-zinc-350 font-mono"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Progress pagination controls */}
              <div className="flex items-center justify-center gap-1.5 py-1" id="prog-dots-s2">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#634FFF]" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center justify-between gap-4 pt-3.5 border-t border-[#E5E4E0]/20">
                <button
                  id="btn-skip-s2"
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-xs font-sans text-zinc-400 font-medium hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  Passer pour l'instant
                </button>
                <button
                  id="btn-continue-s2"
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-2 bg-[#634FFF] hover:bg-[#5240E0] text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer font-sans"
                >
                  Continuer
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-tour"
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -25 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="p-6 md:p-8 flex flex-col space-y-6"
              id="onboarding-step-3"
            >
              <div className="text-center space-y-1">
                <h3 id="step-tour-title" className="font-sans font-bold text-xl text-[#080808] dark:text-zinc-100 tracking-tight">
                  Prenez en main votre espace
                </h3>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  Découvrez les fonctionnalités essentielles de votre portail
                </p>
              </div>

              {/* Three key feature cards list */}
              <div className="space-y-3 pt-1">
                {/* Feature 1: documents */}
                <div className="p-3.5 bg-[#FBFBFA] dark:bg-zinc-850/50 border border-[#E5E4E0]/50 dark:border-zinc-800 rounded-lg flex gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#E1F5EE] dark:bg-emerald-950/35 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4 text-[#0F6E56]" />
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 leading-tight">Mes documents</h4>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-snug">
                      Consultez et signez vos bulletins de salaire, contrats, avenants et attestations de manière totalement sécurisée.
                    </p>
                  </div>
                </div>

                {/* Feature 2: leave requests */}
                <div className="p-3.5 bg-[#FBFBFA] dark:bg-zinc-850/50 border border-[#E5E4E0]/50 dark:border-zinc-800 rounded-lg flex gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#EEECFC] dark:bg-[#634FFF]/10 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-[#634FFF]" />
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 leading-tight">Mes congés et absences</h4>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-snug">
                      Déposez vos demandes de congés en ligne, observez les statuts de validation de l'administration et vérifiez vos soldes.
                    </p>
                  </div>
                </div>

                {/* Feature 3: employee listing */}
                <div className="p-3.5 bg-[#FBFBFA] dark:bg-zinc-850/50 border border-[#E5E4E0]/50 dark:border-zinc-800 rounded-lg flex gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[rgba(235,243,254,1)] dark:bg-blue-950/35 flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4 text-blue-501" />
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 leading-tight">Organigramme &amp; profil</h4>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-snug">
                      Visualisez la structure organisationnelle des équipes de l’entreprise et gérez les coordonnées privées de votre profil personnel.
                    </p>
                  </div>
                </div>
              </div>

              {/* Progress pagination controls */}
              <div className="flex items-center justify-center gap-1.5 py-1" id="prog-dots-s3">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#634FFF]" />
              </div>

              {/* Final button */}
              <button
                id="btn-finish-escape"
                type="button"
                onClick={handleFinish}
                className="w-full py-3 bg-[#634FFF] hover:bg-[#5240E0] text-sm font-semibold text-white rounded-lg shadow-sm transition-all cursor-pointer font-sans"
              >
                Accéder à mon espace
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
