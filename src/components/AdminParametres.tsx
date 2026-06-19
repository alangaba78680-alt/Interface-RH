import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Globe, 
  Trash2, 
  Upload, 
  Calendar, 
  Eye, 
  EyeOff, 
  Shield, 
  Bell, 
  FolderLock, 
  Palette, 
  Sparkles,
  Check
} from 'lucide-react';

interface AdminParametresProps {
  triggerGlobalToast: (msg: string) => void;
}

type TabType = 'GÉNÉRAL' | 'NOTIFICATIONS' | 'SÉCURITÉ' | 'RÔLES' | 'INTÉGRATIONS' | 'APPARENCE';

export default function AdminParametres({ triggerGlobalToast }: AdminParametresProps) {
  // Navigation
  const [activeTab, setActiveTab] = useState<TabType>('GÉNÉRAL');

  // Général Form states
  const [logoUrl, setLogoUrl] = useState('https://api.dicebear.com/7.x/initials/svg?seed=Interface%20Entreprise&backgroundColor=634fff');
  const [entityName, setEntityName] = useState('Interface Entreprise SAS');
  const [hqAddress, setHqAddress] = useState('12 Avenue des Champs-Élysées, 75008 Paris, France');
  const [siretNumber, setSiretNumber] = useState('123 456 789 00012');
  const [defaultLang, setDefaultLang] = useState('Français (FR)');
  const [timeZone, setTimeZone] = useState('(UTC+01:00) Central European Time');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Notifications states
  const [notiNewLeave, setNotiNewLeave] = useState(true);
  const [notiDocSigned, setNotiDocSigned] = useState(true);
  const [notiTrialEnd, setNotiTrialEnd] = useState(false);
  const [notiWeeklyDigest, setNotiWeeklyDigest] = useState(true);

  // Sécurité Password states
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [passStrength, setPassStrength] = useState({ label: 'Aucun', bg: 'bg-zinc-100', text: 'text-zinc-400', pct: 'w-0' });

  // Compute password strength indicators
  useEffect(() => {
    if (!newPassword) {
      setPassStrength({ label: 'Aucun', bg: 'bg-zinc-200', text: 'text-zinc-400', pct: 'w-0' });
      return;
    }
    if (newPassword.length < 5) {
      setPassStrength({ label: 'Très Faible', bg: 'bg-red-500', text: 'text-red-500', pct: 'w-1/4' });
    } else if (newPassword.length < 8) {
      setPassStrength({ label: 'Moyen', bg: 'bg-amber-500', text: 'text-amber-500', pct: 'w-1/2' });
    } else {
      const hasNumber = /\d/.test(newPassword);
      const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
      if (hasNumber && hasSpecial) {
        setPassStrength({ label: 'Sécurisé • Fort', bg: 'bg-[#0F6E56]', text: 'text-[#0F6E56]', pct: 'w-full' });
      } else {
        setPassStrength({ label: 'Bon', bg: 'bg-blue-500', text: 'text-blue-500', pct: 'w-3/4' });
      }
    }
  }, [newPassword]);

  // Apparence states
  const [primaryColor, setPrimaryColor] = useState('#634FFF');
  const [sidebarCompact, setSidebarCompact] = useState(false);

  // Logo simulate upload
  const handleLogoUploadSimulate = () => {
    const images = [
      'https://api.dicebear.com/7.x/initials/svg?seed=Company%20Inc&backgroundColor=f43f5e',
      'https://api.dicebear.com/7.x/initials/svg?seed=TechCorp&backgroundColor=0ea5e9',
      'https://api.dicebear.com/7.x/initials/svg?seed=Acme&backgroundColor=10b981',
      'https://api.dicebear.com/7.x/initials/svg?seed=Inbound&backgroundColor=8b5cf6'
    ];
    const chosen = images[Math.floor(Math.random() * images.length)];
    setLogoUrl(chosen);
    triggerGlobalToast('✓ Logo d\'entreprise mis à jour (simulation).');
  };

  // Save changes handler
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    triggerGlobalToast('✓ Paramètres enregistrés');
  };

  // Tab Item component helper
  const renderTabTrigger = (tabId: TabType, label: string) => {
    const isCurrent = activeTab === tabId;
    return (
      <button
        key={tabId}
        type="button"
        onClick={() => setActiveTab(tabId)}
        className={`px-4 py-3 text-xs tracking-widest font-mono font-bold border-b-2 transition-all cursor-pointer ${
          isCurrent 
            ? 'border-[#634FFF] text-[#634FFF]' 
            : 'border-transparent text-zinc-500 hover:text-[#080808] hover:border-zinc-300'
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#FFFDFD] text-[#080808]">
      
      {/* Top Header Panel */}
      <header className="h-16 px-6 border-b-[0.5px] border-[#E5E4E0] flex flex-col justify-center shrink-0 bg-[#FFFDFD]">
        <h2 className="text-sm font-bold font-sans tracking-tight text-[#080808] md:text-md">
          Paramètres
        </h2>
        <p className="text-[10px] text-[#888888] font-sans">
          Configurez votre portail RH
        </p>
      </header>

      {/* Horizontal Tab System */}
      <div className="px-6 border-b-[0.5px] border-[#E5E4E0] bg-[#FFFDFD] shrink-0 sticky top-0 z-10 flex gap-1 overflow-x-auto">
        {renderTabTrigger('GÉNÉRAL', 'GÉNÉRAL')}
        {renderTabTrigger('NOTIFICATIONS', 'NOTIFICATIONS')}
        {renderTabTrigger('SÉCURITÉ', 'SÉCURITÉ')}
        {renderTabTrigger('RÔLES', 'RÔLES & PERMISSIONS')}
        {renderTabTrigger('INTÉGRATIONS', 'INTÉGRATIONS')}
        {renderTabTrigger('APPARENCE', 'APPARENCE')}
      </div>

      {/* Main tab context inside custom form */}
      <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 flex flex-col justify-between">
        
        <div className="space-y-6">
          
          {activeTab === 'GÉNÉRAL' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Box: Informations de l'entreprise */}
              <div className="lg:col-span-7 bg-white p-5 border-[0.5px] border-[#E5E4E0] rounded-xl space-y-4">
                <h3 className="text-[11px] font-sans font-bold uppercase tracking-wider text-[#080808]">
                  Informations de l'entreprise
                </h3>

                {/* Logo Editor Frame */}
                <div className="flex items-center gap-4 p-4 border-[0.5px] border-dashed border-[#E5E4E0] rounded-lg">
                  <div className="w-14 h-14 bg-neutral-50 border-[0.5px] border-[#E5E4E0] rounded flex items-center justify-center relative group overflow-hidden shrink-0">
                    <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <p className="text-[10px] leading-relaxed text-[#888888] font-sans">
                      Taille recommandée : 400x400px. formats JPG, PNG ou SVG.
                    </p>
                    <button 
                      type="button"
                      onClick={handleLogoUploadSimulate}
                      className="text-[10px] font-mono font-bold text-[#634FFF] hover:underline hover:text-indigo-800 transition block text-left uppercase"
                    >
                      Modifier le logo
                    </button>
                  </div>
                </div>

                {/* Fields Inputs */}
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                      Nom de l'entité
                    </label>
                    <input
                      type="text"
                      value={entityName}
                      onChange={(e) => setEntityName(e.target.value)}
                      className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] hover:border-zinc-400 focus:border-[#634FFF] rounded-lg text-xs font-sans outline-none text-[#080808]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                      Siège Social
                    </label>
                    <textarea
                      value={hqAddress}
                      onChange={(e) => setHqAddress(e.target.value)}
                      className="w-full h-18 px-3 py-1.5 border-[0.5px] border-[#E5E4E0] hover:border-zinc-400 focus:border-[#634FFF] rounded-lg text-xs font-sans outline-none resize-none text-[#080808]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                      Numéro SIRET
                    </label>
                    <input
                      type="text"
                      value={siretNumber}
                      onChange={(e) => setSiretNumber(e.target.value)}
                      className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] hover:border-zinc-400 focus:border-[#634FFF] rounded-lg text-xs font-mono outline-none text-[#080808]"
                      required
                    />
                  </div>
                </div>

              </div>

              {/* Right Box: Préférences plateforme */}
              <div className="lg:col-span-5 bg-white p-5 border-[0.5px] border-[#E5E4E0] rounded-xl space-y-4">
                <h3 className="text-[11px] font-sans font-bold uppercase tracking-wider text-[#080808]">
                  Préférences plateforme
                </h3>

                <div className="space-y-4">
                  <div className="space-y-1 relative">
                    <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                      Langue par défaut
                    </label>
                    <select
                      value={defaultLang}
                      onChange={(e) => setDefaultLang(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white border-[0.5px] border-[#E5E4E0] rounded-lg text-xs font-sans outline-none focus:border-[#634FFF] text-[#080808]"
                    >
                      <option value="Français (FR)">Français (FR)</option>
                      <option value="English (US)">English (US)</option>
                      <option value="Deutsch (DE)">Deutsch (DE)</option>
                      <option value="Español (ES)">Español (ES)</option>
                    </select>
                  </div>

                  <div className="space-y-1 relative">
                    <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                      Fuseau horaire
                    </label>
                    <select
                      value={timeZone}
                      onChange={(e) => setTimeZone(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white border-[0.5px] border-[#E5E4E0] rounded-lg text-xs font-sans outline-none focus:border-[#634FFF] text-[#080808]"
                    >
                      <option value="(UTC+01:00) Central European Time">(UTC+01:00) Central European Time</option>
                      <option value="(UTC+00:00) Greenwich Mean Time">(UTC+00:00) Greenwich Mean Time</option>
                      <option value="(UTC-05:00) Eastern Standard Time">(UTC-05:00) Eastern Standard Time</option>
                      <option value="(UTC+08:00) China Standard Time">(UTC+08:00) China Standard Time</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-medium block">
                      Format de date
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {['DD/MM/YYYY', 'YYYY-MM-DD'].map((fmt) => {
                        const isChosen = dateFormat === fmt;
                        return (
                          <button
                            key={fmt}
                            type="button"
                            onClick={() => setDateFormat(fmt)}
                            className={`py-2 text-[10px] font-mono font-bold border rounded-lg transition-all ${
                              isChosen 
                                ? 'bg-zinc-900 border-zinc-900 text-white' 
                                : 'bg-white border-[#E5E4E0] text-zinc-600 hover:bg-zinc-50'
                            }`}
                          >
                            {fmt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <hr className="border-t-[0.5px] border-[#E5E4E0] my-2" />

                  {/* Maintenance Mode Toggle Switch */}
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <h4 className="font-bold text-xs text-[#080808] font-sans">Mode de Maintenance</h4>
                      <p className="text-[10px] text-[#888888] font-sans leading-relaxed mt-0.5">
                        Bloquer l'accès à l'interface pour les salariés
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMaintenanceMode(prev => !prev)}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-all duration-200 cursor-pointer ${
                        maintenanceMode ? 'bg-amber-500' : 'bg-zinc-200'
                      }`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-white transition-all transform ${
                        maintenanceMode ? 'translate-x-4.5 shadow' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                </div>

              </div>

            </div>
          )}

          {activeTab === 'NOTIFICATIONS' && (
            <div className="bg-white p-6 border-[0.5px] border-[#E5E4E0] rounded-xl space-y-4 max-w-2xl text-left">
              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-[#080808]">
                Paramètres de notifications
              </h3>
              <p className="text-[11px] text-[#888888] font-sans">
                Définissez les événements système qui déclenchent un envoi d'email automatique à l'équipe RH.
              </p>

              <div className="divide-y divide-[#E5E4E0] pt-2">
                
                <div className="flex items-center justify-between py-4">
                  <div className="space-y-0.5 max-w-md">
                    <p className="font-bold text-xs text-[#080808]">Nouvelles requêtes de congés</p>
                    <span className="text-[10px] text-[#888888] font-sans block leading-normal">
                      Email immédiat à l'équipe RH pour tout nouveau congé ou RTT déposé par un salarié.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotiNewLeave(prev => !prev)}
                    className={`w-10 h-5.5 rounded-full p-0.5 transition-all cursor-pointer ${
                      notiNewLeave ? 'bg-[#634FFF]' : 'bg-neutral-200'
                    }`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full bg-white transition-all transform ${
                      notiNewLeave ? 'translate-x-4.5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between py-4">
                  <div className="space-y-0.5 max-w-md">
                    <p className="font-bold text-xs text-[#080808]">Signature de documents par un tiers</p>
                    <span className="text-[10px] text-[#888888] font-sans block leading-normal">
                      Notification lorsqu'un collaborateur met à jour et signe un document (contrat, attestation).
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotiDocSigned(prev => !prev)}
                    className={`w-10 h-5.5 rounded-full p-0.5 transition-all cursor-pointer ${
                      notiDocSigned ? 'bg-[#634FFF]' : 'bg-neutral-200'
                    }`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full bg-white transition-all transform ${
                      notiDocSigned ? 'translate-x-4.5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between py-4">
                  <div className="space-y-0.5 max-w-md">
                    <p className="font-bold text-xs text-[#080808]">Alerte fin de période d'essai</p>
                    <span className="text-[10px] text-[#888888] font-sans block leading-normal">
                      Alerte automatique transmise 30 jours calendaires avant l'échéance d'une période d'essai.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotiTrialEnd(prev => !prev)}
                    className={`w-10 h-5.5 rounded-full p-0.5 transition-all cursor-pointer ${
                      notiTrialEnd ? 'bg-[#634FFF]' : 'bg-neutral-200'
                    }`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full bg-white transition-all transform ${
                      notiTrialEnd ? 'translate-x-4.5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between py-4">
                  <div className="space-y-0.5 max-w-md">
                    <p className="font-bold text-xs text-[#080808]">Synthèse d'activité hebdomadaire</p>
                    <span className="text-[10px] text-[#888888] font-sans block leading-normal">
                      Réception chaque lundi matin d'un résumé condensé des statistiques de présence et des dossiers reçus.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNotiWeeklyDigest(prev => !prev)}
                    className={`w-10 h-5.5 rounded-full p-0.5 transition-all cursor-pointer ${
                      notiWeeklyDigest ? 'bg-[#634FFF]' : 'bg-neutral-200'
                    }`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full bg-white transition-all transform ${
                      notiWeeklyDigest ? 'translate-x-4.5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

              </div>
            </div>
          )}

          {activeTab === 'SÉCURITÉ' && (
            <div className="bg-white p-6 border-[0.5px] border-[#E5E4E0] rounded-xl space-y-4 max-w-md text-left">
              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-[#080808] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#634FFF]" />
                <span>Sécurité du compte administrateur</span>
              </h3>
              <p className="text-[11px] text-[#888888] font-sans leading-relaxed">
                Mettez à jour vos identifiants d'accès. La modification nécessite de saisir l'ancien mot de passe pour des raisons évidentes de sécurité.
              </p>

              <div className="space-y-3 pt-2">
                
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-bold block">
                    Ancien mot de passe
                  </label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-xs font-mono outline-none"
                  />
                </div>

                <div className="space-y-1 relative">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-bold block">
                      Nouveau mot de passe
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="text-[9px] font-mono text-[#634FFF] uppercase hover:underline cursor-pointer"
                    >
                      {showPass ? 'Masquer' : 'Afficher'}
                    </button>
                  </div>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Saisissez le nouveau mot de passe..."
                    className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-xs font-mono outline-none"
                  />
                  
                  {/* Strength Bar */}
                  {newPassword && (
                    <div className="pt-2.5 space-y-1.5">
                      <div className="w-full h-1 bg-zinc-100 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-300 ${passStrength.bg} ${passStrength.pct}`} />
                      </div>
                      <span className={`text-[9px] font-sans font-bold block ${passStrength.text}`}>
                        Force du mot de passe : {passStrength.label}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-bold block">
                    Confirmer le nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ressaisissez pour confirmer..."
                    className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-xs font-mono outline-none"
                  />
                </div>

              </div>
            </div>
          )}

          {activeTab === 'RÔLES' && (
            <div className="bg-white p-6 border-[0.5px] border-[#E5E4E0] rounded-xl space-y-4 text-left">
              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-[#080808]">
                Matrice des rôles & permissions
              </h3>
              <p className="text-[11px] text-[#888888] font-sans">
                Permissions allouées par défaut dans l'application web d'administration de l'entreprise.
              </p>

              <div className="border-[0.5px] border-[#E5E4E0] rounded-xl overflow-hidden mt-3 max-w-3xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#FBFBFA] border-b-[0.5px] border-[#E5E4E0] font-mono text-[9px] uppercase tracking-wider text-[#888888]">
                    <tr>
                      <th className="py-2.5 px-4">Module Permission</th>
                      <th className="py-2.5 px-3 text-center w-28">Salarié</th>
                      <th className="py-2.5 px-3 text-center w-28">Manager de bloc</th>
                      <th className="py-2.5 px-3 text-center w-28">RH / Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E4E0] text-[11px]">
                    <tr>
                      <td className="py-3 px-4 font-medium text-zinc-700">Consulter son dossier et bulletins</td>
                      <td className="py-3 px-3 text-center"><Check className="w-3.5 h-3.5 text-emerald-600 mx-auto" /></td>
                      <td className="py-3 px-3 text-center"><Check className="w-3.5 h-3.5 text-emerald-600 mx-auto" /></td>
                      <td className="py-3 px-3 text-center"><Check className="w-3.5 h-3.5 text-emerald-600 mx-auto" /></td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-zinc-700">Soumettre congé ou note de frais</td>
                      <td className="py-3 px-3 text-center"><Check className="w-3.5 h-3.5 text-emerald-600 mx-auto" /></td>
                      <td className="py-3 px-3 text-center"><Check className="w-3.5 h-3.5 text-emerald-600 mx-auto" /></td>
                      <td className="py-3 px-3 text-center"><Check className="w-3.5 h-3.5 text-emerald-600 mx-auto" /></td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-zinc-700">Désactiver ou exclure un collaborateur</td>
                      <td className="py-3 px-3 text-center text-zinc-400 font-bold">-</td>
                      <td className="py-3 px-3 text-center text-zinc-400 font-bold">-</td>
                      <td className="py-3 px-3 text-center"><Check className="w-3.5 h-3.5 text-emerald-600 mx-auto" /></td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-zinc-700">Générer, assigner ou supprimer des documents</td>
                      <td className="py-3 px-3 text-center text-zinc-400 font-bold">-</td>
                      <td className="py-3 px-3 text-center text-zinc-400 font-bold">-</td>
                      <td className="py-3 px-3 text-center"><Check className="w-3.5 h-3.5 text-emerald-600 mx-auto" /></td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-zinc-700">Modifier les paramètres généraux entreprise</td>
                      <td className="py-3 px-3 text-center text-zinc-400 font-bold">-</td>
                      <td className="py-3 px-3 text-center text-zinc-400 font-bold">-</td>
                      <td className="py-3 px-3 text-center"><Check className="w-3.5 h-3.5 text-emerald-600 mx-auto" /></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'INTÉGRATIONS' && (
            <div className="bg-white p-6 border-[0.5px] border-[#E5E4E0] rounded-xl space-y-4 text-left max-w-2xl">
              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-[#080808]">
                Intégrations & API externes
              </h3>
              <p className="text-[11px] text-[#888888] font-sans">
                Connectez vos autres outils d'entreprise pour synchroniser les informations RH automatiquement.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                
                <div className="p-4 border-[0.5px] border-[#E5E4E0] rounded-xl flex items-start gap-3 bg-[#F8F7FF]/50">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#080808]">Synchronisation Slack</h4>
                    <p className="text-[10px] text-[#888888] leading-relaxed mt-1">
                      Envoyer les annonces de congés approuvés directement sur un canal d'actualités.
                    </p>
                    <button 
                      type="button"
                      onClick={() => triggerGlobalToast('✓ Module Slack connecté avec succès.')}
                      className="text-[10px] font-mono font-bold text-[#634FFF] uppercase mt-2 hover:underline tracking-wider cursor-pointer"
                    >
                      Connecter
                    </button>
                  </div>
                </div>

                <div className="p-4 border-[0.5px] border-[#E5E4E0] rounded-xl flex items-start gap-3 bg-[#F8F7FF]/50">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#080808]">Google Workspace Integration</h4>
                    <p className="text-[10px] text-[#888888] leading-relaxed mt-1">
                      Enregistrer les congés approuvés directement dans Google Agenda.
                    </p>
                    <button 
                      type="button"
                      onClick={() => triggerGlobalToast('✓ Module Google connecté avec succès.')}
                      className="text-[10px] font-mono font-bold text-[#634FFF] uppercase mt-2 hover:underline tracking-wider cursor-pointer"
                    >
                      Connecter
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {activeTab === 'APPARENCE' && (
            <div className="bg-white p-6 border-[0.5px] border-[#E5E4E0] rounded-xl space-y-4 text-left max-w-md">
              <h3 className="text-xs font-sans font-bold uppercase tracking-wider text-[#080808]">
                Configuration visuelle & thèmes
              </h3>
              <p className="text-[11px] text-[#888888] font-sans">
                Personnalisez les couleurs visuelles de la plateforme pour coller à la charte graphique de l'entreprise.
              </p>

              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono uppercase tracking-widest text-[#888888] font-bold block">
                    Couleur primaire marque
                  </span>
                  <div className="flex gap-4 items-center">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-10 h-10 border border-[#E5E4E0] rounded outline-none cursor-pointer"
                    />
                    <div>
                      <span className="text-xs font-mono font-bold block text-zinc-800 uppercase">{primaryColor}</span>
                      <span className="text-[9px] text-[#888888] block">Valeuer HEX appliquée à l'interface globale</span>
                    </div>
                  </div>
                </div>

                <hr className="border-t-[0.5px] border-[#E5E4E0]" />

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-xs text-[#080808]">Sidebar compacte</h4>
                    <p className="text-[9px] text-[#888888] leading-normal mt-0.5">
                      Réduire la largeur de la navigation pour maximiser l'espace tableux
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSidebarCompact(prev => !prev)}
                    className={`w-10 h-5.5 rounded-full p-0.5 transition-all cursor-pointer ${
                      sidebarCompact ? 'bg-[#634FFF]' : 'bg-neutral-200'
                    }`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full bg-white transition-all transform ${
                      sidebarCompact ? 'translate-x-4.5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer actions bar */}
        <div className="pt-6 border-t-[0.5px] border-[#E5E4E0] bg-[#FFFDFD] shrink-0 flex gap-3 justify-end items-center mt-6">
          <button
            type="button"
            className="px-5 py-2 border-[0.5px] border-[#E5E4E0] text-zinc-600 hover:text-zinc-800 hover:bg-neutral-50 rounded-lg text-xs font-sans font-bold transition shadow-none cursor-pointer"
            onClick={() => triggerGlobalToast('Modifications annulées.')}
          >
            Annuler
          </button>
          
          <button
            type="submit"
            className="px-6 py-2 bg-[#634FFF] text-white hover:bg-[#634FFF]/90 border border-transparent rounded-lg text-xs font-sans font-bold transition duration-150 cursor-pointer shadow-none"
          >
            Enregistrer
          </button>
        </div>

      </form>

    </div>
  );
}
