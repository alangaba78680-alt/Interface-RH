import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  PenTool, 
  Type, 
  Upload, 
  CheckCircle2, 
  Download, 
  Calendar, 
  AlertCircle, 
  ArrowRight,
  RotateCcw,
  Check
} from 'lucide-react';
import { DocumentItem } from '../types';

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentItem: DocumentItem;
  onSignComplete: (docId: string) => void;
  triggerToast: (msg: string) => void;
}

export default function SignatureModal({
  isOpen,
  onClose,
  documentItem,
  onSignComplete,
  triggerToast,
}: SignatureModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [activeTab, setActiveTab] = useState<'draw' | 'type' | 'upload'>('draw');
  const [consentChecked, setConsentChecked] = useState(false);
  const [typedName, setTypedName] = useState('Alex Rivera');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [signatureDone, setSignatureDone] = useState(false);
  const [signatureTime, setSignatureTime] = useState<string>('');

  // Canvas Drawing Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [isCanvasEmpty, setIsCanvasEmpty] = useState(true);

  // Initialize steps and states when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setActiveTab('draw');
      setConsentChecked(false);
      setTypedName('Alex Rivera');
      setUploadedImage(null);
      setSignatureDone(false);
      setIsCanvasEmpty(true);
    }
  }, [isOpen]);

  // Set up touch / mouse listeners for canvas
  useEffect(() => {
    if (activeTab === 'draw' && step === 2 && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#634FFF';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, [activeTab, step]);

  // Handle manual coordinate calculation for canvas (Touch & Mouse)
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return null;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    // Scale factors to account for CSS sizing vs actual resolutions
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    } else {
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords || !canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      isDrawingRef.current = true;
      setIsCanvasEmpty(false);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setIsCanvasEmpty(true);
    }
  };

  // Drag & drop handlers
  const handleFileChange = (file: File) => {
    if (!file.type.match('image.*')) {
      triggerToast("Le fichier doit être une image (PNG ou JPG).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      triggerToast("Le fichier dépasse la taille maximale de 2 Mo.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setUploadedImage(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const isSignatureMethodValid = () => {
    if (activeTab === 'draw') {
      return !isCanvasEmpty;
    }
    if (activeTab === 'type') {
      return typedName.trim().length > 0;
    }
    if (activeTab === 'upload') {
      return uploadedImage !== null;
    }
    return false;
  };

  const handleConfirmSignature = () => {
    if (!isSignatureMethodValid() || !consentChecked) return;

    // Capture French Date & Time
    const frenchDate = new Date().toLocaleString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    setSignatureTime(frenchDate);
    setStep(3);
    onSignComplete(documentItem.id);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          {/* Backdrop Click */}
          <div className="absolute inset-0" onClick={onClose} />

          {/* Modal box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-zinc-900 border-[0.5px] border-zinc-200 dark:border-zinc-800 max-w-[600px] w-full rounded-2xl shadow-2xl relative overflow-hidden flex flex-col font-sans text-left z-10"
          >
            {/* Modal Header */}
            <div className="p-5 border-b-[0.5px] border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-[#FFFDFD] dark:bg-zinc-900">
              <h3 className="font-serif font-bold text-lg text-[#080808] dark:text-zinc-100">
                {step === 3 ? "Document signé avec succès" : "Apposer votre signature"}
              </h3>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-zinc-400 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="Fermer la modale"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Animation Wrapper for Fade transition between steps */}
            <div className="p-6 flex-1 overflow-y-auto">
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    {/* Yellow Warning Ribbon */}
                    <div className="bg-[#FAEEDA] border-[0.5px] border-[#F5E0C2] rounded-xl p-3.5 flex gap-3 text-left">
                      <AlertCircle className="w-4.5 h-4.5 text-[#854F0B] shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-[#854F0B] block">Attention : date limite de signature</span>
                        <p className="text-[11px] text-[#A16207]">
                          Ce document administratif critique doit impérativement être signé et paraphé avant le <strong>{documentItem.dateLimit || "30 juin 2026"}</strong>.
                        </p>
                      </div>
                    </div>

                    {/* Styled High-Fidelity Document Preview Area */}
                    <div className="border-[0.5px] border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/50 dark:bg-zinc-950/40 p-4 relative overflow-hidden flex flex-col">
                      <span className="absolute top-2 right-2 px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 border-[0.5px] border-zinc-200 dark:border-zinc-700 text-[9px] font-mono rounded text-zinc-400">
                        {documentItem.fileFormat} • {documentItem.size}
                      </span>

                      {/* Paper Document Representation */}
                      <div className="bg-white dark:bg-zinc-900 border-[0.5px] border-zinc-150 dark:border-zinc-800 shadow-md rounded-lg p-5 min-h-[220px] relative text-left">
                        {/* Letterhead */}
                        <div className="border-b-[0.5px] border-zinc-100 dark:border-zinc-800 pb-2 mb-3 flex justify-between items-center">
                          <span className="font-serif font-black text-[10px] text-[#634FFF] tracking-tight">INTERFACE ENTREPRISE S.A.</span>
                          <span className="font-mono text-[8px] text-zinc-400">Réf : EXP-{documentItem.id.toUpperCase()}</span>
                        </div>

                        {/* Title of document */}
                        <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-100 font-serif leading-tight">
                          {documentItem.name}
                        </h4>
                        <p className="font-mono text-[9px] text-zinc-400 mt-1">Date d'émission : 15 janvier 2026</p>

                        {/* Faux formal contract body lines content */}
                        <div className="space-y-2 mt-4 text-[10px] text-zinc-500 leading-relaxed font-sans">
                          <p>
                            Entre les soussignés, <strong>Interface Entreprise S.A.</strong> sise au 12 Rue de la Paix, 75002 Paris, d'une part, et le collaborateur désigné d'autre part, il a été convenu d'un commun accord d'apporter un avenant de régularisation administrative.
                          </p>
                          <p>
                            L'avenant définit explicitement les modalités de télétravail hybride adaptées pour l'exercice fiscal en cours. Le collaborateur bénéficie d'une enveloppe de remboursement forfaitaire forfaitisée sur les charges connexes associées à l'activité à domicile sous réserve de conformité.
                          </p>
                          <p className="italic text-[9px]">
                            Le présent document fait foi de validation bilatérale après application conforme de votre paraphe certifié.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Step Action trigger */}
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => setStep(2)}
                        className="px-5 py-2.5 bg-[#634FFF] hover:bg-[#634FFF]/90 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                      >
                        <span>Procéder à la signature</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-5"
                  >
                    {/* Method Selecting Tab Ribbon */}
                    <div className="border-[0.5px] border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden flex bg-zinc-50 dark:bg-zinc-950 shrink-0 select-none">
                      {[
                        { id: 'draw', label: 'Dessiner', icon: <PenTool className="w-3.5 h-3.5" /> },
                        { id: 'type', label: 'Taper', icon: <Type className="w-3.5 h-3.5" /> },
                        { id: 'upload', label: 'Importer', icon: <Upload className="w-3.5 h-3.5" /> },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as any)}
                          className={`flex-1 py-3 text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            activeTab === tab.id
                              ? 'bg-[#634FFF] text-white font-bold'
                              : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-850'
                          }`}
                        >
                          {tab.icon}
                          <span>{tab.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Tab Panels */}
                    <div className="h-48 rounded-xl border-[0.5px] border-zinc-200 dark:border-zinc-800 bg-[#FBFBFA] dark:bg-zinc-950 text-center relative overflow-hidden flex flex-col justify-center items-center">
                      
                      {activeTab === 'draw' && (
                        <div className="absolute inset-0 flex flex-col select-none">
                          <canvas
                            ref={canvasRef}
                            width={540}
                            height={190}
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                            onTouchStart={startDrawing}
                            onTouchMove={draw}
                            onTouchEnd={stopDrawing}
                            className="bg-white dark:bg-zinc-900 w-full h-full cursor-crosshair block"
                          />
                          {/* Clear Button */}
                          <button
                            type="button"
                            onClick={clearCanvas}
                            className="absolute bottom-2 right-2 px-2.5 py-1.5 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800 border-[0.5px] border-zinc-250 dark:border-zinc-700 rounded-lg text-[10px] text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Effacer</span>
                          </button>
                          {isCanvasEmpty && (
                            <span className="absolute inset-0 m-auto h-fit w-fit text-[11px] text-zinc-400 pointer-events-none font-sans">
                              Dessinez votre signature ici avec votre souris ou votre doigt
                            </span>
                          )}
                        </div>
                      )}

                      {activeTab === 'type' && (
                        <div className="w-full p-6 space-y-4">
                          <input
                            type="text"
                            value={typedName}
                            onChange={(e) => setTypedName(e.target.value)}
                            className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border-[0.5px] border-zinc-200 dark:border-zinc-800 rounded-lg text-xs font-mono text-center outline-none focus:border-[#634FFF]"
                            placeholder="Saisissez votre prénom et votre nom"
                          />
                          <div className="h-16 flex items-center justify-center">
                            {/* Live cursive preview box */}
                            <span className="font-serif italic text-3xl text-[#634FFF] tracking-wider select-none" style={{ fontFamily: 'Georgia, serif' }}>
                              {typedName || "Signature vide"}
                            </span>
                          </div>
                        </div>
                      )}

                      {activeTab === 'upload' && (
                        <div
                          onDragOver={onDragOver}
                          onDrop={onDrop}
                          className="absolute inset-0 flex flex-col justify-center items-center p-4 cursor-pointer hover:bg-zinc-100/50 dark:hover:bg-zinc-900/35 transition-colors"
                          onClick={() => {
                            const input = document.getElementById('signature-file-upload');
                            input?.click();
                          }}
                        >
                          <input
                            type="file"
                            id="signature-file-upload"
                            accept="image/png, image/jpeg"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                handleFileChange(e.target.files[0]);
                              }
                            }}
                            className="hidden"
                          />
                          {uploadedImage ? (
                            <div className="h-full w-full flex flex-col items-center justify-center p-2 relative">
                              <img
                                src={uploadedImage}
                                alt="Signature importée"
                                className="max-h-36 object-contain border border-[#634FFF]/25 bg-white rounded"
                              />
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setUploadedImage(null);
                                }}
                                className="absolute top-2 right-2 px-1.5 py-1 bg-white hover:bg-red-50 text-red-500 rounded border border-red-200 text-[10px]"
                              >
                                Supprimer
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-3 flex flex-col items-center">
                              <div className="w-10 h-10 bg-[#F0EEFF] text-[#634FFF] rounded-xl flex items-center justify-center">
                                <Upload className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                                  Glissez votre signature (PNG/JPG)
                                </p>
                                <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                                  TAILLE MAX 2 MO
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                    </div>

                    {/* Checkbox Consent Agreement */}
                    <label className="flex items-start gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={consentChecked}
                        onChange={(e) => setConsentChecked(e.target.checked)}
                        className="mt-0.5 rounded border-zinc-300 text-[#634FFF] focus:ring-[#634FFF]"
                      />
                      <span className="text-[11px] text-zinc-500 leading-relaxed text-left">
                        Je certifie avoir lu ce document et j'accepte de le signer électroniquement conformément aux dispositions légales sur la signature numérique.
                      </span>
                    </label>

                    {/* Step Actions */}
                    <div className="flex justify-between pt-2">
                      <button
                        onClick={() => setStep(1)}
                        className="px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-xs font-medium text-zinc-500 dark:text-zinc-400 transition-colors cursor-pointer"
                      >
                        Précédent
                      </button>
                      <button
                        onClick={handleConfirmSignature}
                        disabled={!consentChecked || !isSignatureMethodValid()}
                        className={`px-5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                          consentChecked && isSignatureMethodValid()
                            ? 'bg-[#634FFF] hover:bg-[#634FFF]/90 text-white cursor-pointer shadow-sm'
                            : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-600 cursor-not-allowed'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        <span>Confirmer la signature</span>
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="py-6 flex flex-col items-center justify-center text-center space-y-5"
                  >
                    {/* Animated success scale circular tick icon */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                      className="w-16 h-16 bg-[#E1F5EE] text-[#0F6E56] rounded-full flex items-center justify-center border-[0.5px] border-[#E1F5EE]/10"
                    >
                      <CheckCircle2 className="w-9 h-9" />
                    </motion.div>

                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-zinc-800 dark:text-zinc-100 font-serif">
                        Signature consignée avec succès
                      </h4>
                      <p className="text-xs text-zinc-500 font-sans max-w-sm">
                        L'avenant administratif d'Interface Entreprise a été paraphé et crypté avec les certificats légaux requis.
                      </p>
                    </div>

                    {/* Metadata Box with Dynamic Signature Code & Time */}
                    <div className="bg-zinc-50 dark:bg-zinc-950/50 rounded-xl p-4 border-[0.5px] border-zinc-200 dark:border-zinc-800 w-full max-w-sm space-y-1.5 text-left font-mono text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-zinc-400">SIGNATAIRE</span>
                        <span className="text-zinc-700 dark:text-zinc-200 font-bold">{activeTab === 'type' ? typedName : "Alex Rivera"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">DATE ET HEURE</span>
                        <span className="text-zinc-700 dark:text-zinc-200">{signatureTime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">CERTIFICAT</span>
                        <span className="text-[#0F6E56] font-bold">VALIDE (SHA-256)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">CODE DE TRANSACTION</span>
                        <span className="text-zinc-500">IE-SIG-{Date.now().toString().slice(-6)}</span>
                      </div>
                    </div>

                    {/* Success actions */}
                    <div className="flex gap-2.5 pt-4 w-full justify-center">
                      <button
                        onClick={() => {
                          triggerToast(`Téléchargement de l'archive "${documentItem.name}_signe.pdf" lancé.`);
                        }}
                        className="px-4 py-2 bg-white dark:bg-zinc-800 border-[0.5px] border-zinc-250 dark:border-zinc-700 rounded-lg text-xs text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Télécharger</span>
                      </button>

                      <button
                        onClick={onClose}
                        className="px-5 py-2 bg-[#634FFF] hover:bg-[#634FFF]/90 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm"
                      >
                        <span>Retour</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
