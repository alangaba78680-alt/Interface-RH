import React, { useState, useRef, useEffect } from 'react';
import { Employee } from '../types';
import { X, Send } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'them';
  time: string;
}

interface ContactModalProps {
  employee: Employee;
  initialType: 'email' | 'chat';
  onClose: () => void;
  onSendFeedback?: (message: string) => void;
}

export default function ContactModal({ employee, initialType, onClose, onSendFeedback }: ContactModalProps) {
  const [activeTab, setActiveTab] = useState<'email' | 'chat'>(initialType);
  
  // Email states
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [isEmailSent, setIsEmailSent] = useState(false);
  
  // Chat states
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize chat messages with high fidelity tailored to the employee
  useEffect(() => {
    const greeting = getGreetingMessage(employee);
    setMessages([
      {
        id: 'msg-init',
        text: greeting,
        sender: 'them',
        time: 'Aujourd\'hui, ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      }
    ]);
  }, [employee]);

  // Handle active tab switching
  useEffect(() => {
    setActiveTab(initialType);
  }, [initialType]);

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'chat') {
      scrollToBottom();
    }
  }, [messages, activeTab, isTyping]);

  const getGreetingMessage = (emp: Employee) => {
    switch (emp.lastName) {
      case 'Picard':
        return `Bonjour Alex. En tant que directeur des opérations, je gère le flux global. Avez-vous besoin d'une validation urgente ?`;
      case 'Connor':
        return `Bonjour Alex. En tant que responsable RH, je suis disponible pour aborder vos sujets confidentiels de carrière, d'évaluation ou d'équipe.`;
      case 'Doe':
        return `Bonjour Alex ! C'est John du recrutement. Si vous avez des questions sur un candidat en cours de processus d'entretien, dites-le moi !`;
      case 'Belova':
        return `Bonjour Alex. Elena ici, responsable de la paie. Avez-vous repéré une anomalie sur votre dernier bulletin de paie de février ?`;
      case 'Rosso':
        return `Hello Alex, c'est Marc. Besoin de statistiques RH ou de rapports d'effectifs pour votre département ?`;
      case 'Sky':
        return `Bienvenue Alex ! C'est Lana à l'intégration. Tu as bien reçu ton kit de bienvenue et tes accès informatiques d'onboarding ?`;
      default:
        return `Bonjour Alex. Comment puis-je vous aider aujourd'hui ?`;
    }
  };

  const getAutoReplyMessage = (emp: Employee, userText: string) => {
    const lower = userText.toLowerCase();
    if (lower.includes('merci') || lower.includes('ok') || lower.includes('super')) {
      return `Avec plaisir ! N'hésitez pas si vous avez d'autres questions.`;
    }
    
    switch (emp.lastName) {
      case 'Picard':
        return `Bien reçu. Je valide la situation et je vous fais un retour rapide au besoin. Merci pour l'information.`;
      case 'Connor':
        return `C'est bien noté. Je planifie un créneau d'échange dans notre calendrier pour aborder cela plus en détail.`;
      case 'Doe':
        return `Parfait, je transmets directement l'information à l'équipe de recrutement et je vous tiens au courant !`;
      case 'Belova':
        return `Je regarde cela immédiatement dans notre progiciel de paie pour vérifier l'état de votre dossier et je vous recontacte.`;
      case 'Rosso':
        return `Je prépare une simulation des données et je vous envoie le récapitulatif Excel dès que possible.`;
      case 'Sky':
        return `C'est super ! Je reste disponible si un point bloque dans ton parcours d'intégration hebdomadaire.`;
      default:
        return `Entendu, je traite votre demande dans les plus brefs délais et je reviens vers vous par ce fil de discussion si besoin.`;
    }
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSubject.trim() || !emailMessage.trim()) return;
    
    // Simulate API delay
    setTimeout(() => {
      setIsEmailSent(true);
      if (onSendFeedback) {
        onSendFeedback(`✓ Email envoyé à ${employee.firstName} ${employee.lastName}`);
      }
      // Re-initialize email fields
      setEmailSubject('');
      setEmailMessage('');
    }, 400);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsgText = chatInput;
    const userMsg: Message = {
      id: 'msg-me-' + Date.now(),
      text: userMsgText,
      sender: 'me',
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');

    // Trigger typing indicator and auto-reply
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const replyText = getAutoReplyMessage(employee, userMsgText);
      const replyMsg: Message = {
        id: 'msg-reply-' + Date.now(),
        text: replyText,
        sender: 'them',
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, replyMsg]);
    }, 1200);
  };

  return (
    <div 
      className="fixed inset-0 bg-[#080808]/40 z-50 flex items-center justify-center p-4 transition-opacity duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-white border-[0.5px] border-[#E5E4E0] w-full max-w-[400px] h-[340px] flex flex-col rounded-xl overflow-hidden shadow-none transition-transform duration-200 scale-100 dark:bg-[#18181B]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
      >
        {/* Header toolbar */}
        <div className="flex justify-between items-center px-4 py-3 bg-[#FBFBFA] dark:bg-[#202023] border-b-[0.5px] border-[#E5E4E0]">
          <div className="flex items-center gap-3">
            <img 
              src={employee.avatarUrl} 
              alt={`${employee.firstName} ${employee.lastName}`} 
              className="w-10 h-10 rounded-full object-cover border-[0.5px] border-[#E5E4E0]"
            />
            <div className="text-left">
              <h3 id="contact-modal-title" className="text-sm font-bold text-[#080808] leading-tight dark:text-zinc-100">
                {employee.firstName} {employee.lastName}
              </h3>
              <p className="text-xs text-[#080808]/60 dark:text-zinc-400 font-sans">
                {employee.role}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#080808]/60 hover:text-black hover:bg-[#E5E4E0]/40 rounded transition-colors dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
            aria-label="Fermer le dialogue de contact"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab triggers */}
        <div className="flex border-b-[0.5px] border-[#E5E4E0] text-xs font-mono bg-white dark:bg-[#18181B] shrink-0">
          <button
            onClick={() => {
              setActiveTab('email');
              setIsEmailSent(false);
            }}
            className={`flex-1 py-2.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer ${
              activeTab === 'email'
                ? 'border-[#634FFF] text-[#634FFF]'
                : 'border-transparent text-[#888888] hover:text-[#080808]/80 dark:hover:text-zinc-200'
            }`}
          >
            Email
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-2.5 text-center font-bold tracking-tight border-b-2 transition-all cursor-pointer ${
              activeTab === 'chat'
                ? 'border-[#634FFF] text-[#634FFF]'
                : 'border-transparent text-[#888888] hover:text-[#080808]/80 dark:hover:text-zinc-200'
            }`}
          >
            Discussion en direct
          </button>
        </div>

        {/* Outer content container */}
        <div className="flex-1 overflow-hidden flex flex-col bg-white dark:bg-[#18181B]">
          {activeTab === 'email' ? (
            <div className="p-4 flex-1 flex flex-col justify-between overflow-y-auto">
              {isEmailSent ? (
                <div className="flex-1 flex flex-col items-center justify-center space-y-2 text-center py-6">
                  <div className="text-[#0F6E56] text-sm font-mono font-medium flex items-center gap-1.5 px-3 py-1.5 bg-[#E1F5EE] border-[0.5px] border-[#0F6E56]/30 rounded-lg dark:bg-[#0F6E56]/15">
                    ✓ Email envoyé
                  </div>
                  <p className="text-xs text-[#080808]/50 dark:text-zinc-400">
                    Votre message a bien été transmis à {employee.firstName}.
                  </p>
                  <button
                    onClick={() => setIsEmailSent(false)}
                    className="text-xs font-mono font-bold text-[#634FFF] hover:underline cursor-pointer"
                  >
                    Envoyer un nouvel email
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSendEmail} className="flex-1 flex flex-col justify-between">
                  {/* Fields container */}
                  <div className="space-y-2.5">
                    <div className="space-y-1">
                      <label htmlFor="email-subject" className="text-[10px] font-mono text-[#080808]/60 uppercase tracking-widest block dark:text-zinc-400">
                        Objet
                      </label>
                      <input
                        id="email-subject"
                        type="text"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                        placeholder="Ex: Question concernant mes avantages sociaux"
                        className="w-full px-2.5 py-1.5 text-xs border-[0.5px] border-[#E5E4E0] rounded focus:border-[#634FFF] focus:ring-0 outline-none font-sans bg-white dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-100"
                        required
                        autoFocus
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="email-message" className="text-[10px] font-mono text-[#080808]/60 uppercase tracking-widest block dark:text-zinc-400">
                        Message
                      </label>
                      <textarea
                        id="email-message"
                        rows={3}
                        value={emailMessage}
                        onChange={(e) => setEmailMessage(e.target.value)}
                        placeholder="Rédigez votre demande ici..."
                        className="w-full px-2.5 py-1.5 text-xs border-[0.5px] border-[#E5E4E0] rounded focus:border-[#634FFF] focus:ring-0 outline-none font-sans bg-white dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-100 resize-none h-[72px]"
                        required
                      />
                    </div>
                  </div>

                  {/* Submit section */}
                  <div className="mt-3 text-center space-y-1">
                    <button
                      type="submit"
                      className="w-full py-2 bg-[#634FFF] hover:bg-[#F0EEFF] text-white hover:text-[#634FFF] hover:border-[#634FFF] border border-transparent font-bold text-xs rounded transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      Envoyer l'email
                    </button>
                    <p className="text-[10px] text-[#AAAAAA] font-sans">
                      Réponse attendue sous 48h
                    </p>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between overflow-hidden">
              {/* Messages container list - exactly 160px height */}
              <div className="h-[160px] overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] ${
                      msg.sender === 'me' ? 'ml-auto items-end' : 'mr-auto items-start'
                    }`}
                  >
                    <div
                      className={`px-3 py-1.5 rounded-lg text-xs leading-relaxed font-sans ${
                        msg.sender === 'me'
                          ? 'bg-[#634FFF] text-white'
                          : 'bg-[#F0EEFF] text-[#634FFF] dark:bg-zinc-800 dark:text-zinc-100'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-[#AAAAAA] mt-0.5 px-0.5 font-mono">
                      {msg.time}
                    </span>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex flex-col max-w-[85%] mr-auto items-start">
                    <div className="bg-[#F0EEFF] text-[#634FFF] dark:bg-zinc-800 dark:text-zinc-100 px-3 py-1.5 rounded-lg text-xs font-mono italic animate-pulse">
                      {employee.firstName} est en train d'écrire...
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Chat Send bottom bar */}
              <form 
                onSubmit={handleSendChat} 
                className="p-2 border-t-[0.5px] border-[#E5E4E0] bg-[#FBFBFA] dark:bg-[#1c1c1f] flex gap-2 items-center"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Écrivez votre message..."
                  className="flex-1 px-2.5 py-1.5 text-xs border-[0.5px] border-[#E5E4E0] rounded focus:border-[#634FFF] focus:ring-0 outline-none font-sans bg-white dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-100"
                  required
                  aria-label="Saisie du message de chat"
                />
                <button
                  type="submit"
                  className="p-1.5 bg-[#634FFF] hover:bg-[#F0EEFF] hover:border-[#634FFF] border border-transparent text-white hover:text-[#634FFF] rounded transition-all cursor-pointer"
                  aria-label="Envoyer le message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
