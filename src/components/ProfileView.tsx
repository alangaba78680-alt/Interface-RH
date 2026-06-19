import React, { useState } from 'react';
import { 
  User, 
  ShieldCheck, 
  Settings, 
  Key, 
  History, 
  LogOut, 
  CheckCircle,
  Mail,
  Smartphone,
  MapPin,
  Lock,
  Globe,
  Bell,
  Check,
  CornerDownRight
} from 'lucide-react';

interface ProfileViewProps {
  user: {
    firstName: string;
    lastName: string;
    role: string;
    email: string;
    phone: string;
    address: string;
    avatarUrl: string;
  };
  onSaveUserInfo: (newInfo: any) => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: (value: boolean) => void;
  onRestartOnboarding?: () => void;
}

export default function ProfileView({ 
  user, 
  onSaveUserInfo, 
  onLogout,
  isDarkMode,
  onToggleDarkMode,
  onRestartOnboarding
}: ProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [phone, setPhone] = useState(user.phone);
  const [address, setAddress] = useState(user.address);

  // Security toggles state
  const [twoFactor, setTwoFactor] = useState(true);
  const [systemLang, setSystemLang] = useState('Français');
  const themeClair = !isDarkMode;
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(true);

  // Notification overlays helper
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveUserInfo({
      firstName,
      lastName,
      phone,
      address,
    });
    setIsEditing(false);
    triggerToast('Informations personnelles enregistrées avec succès !');
  };

  const currentThemeHex = themeClair ? 'CLAIR' : 'SOMBRE';

  return (
    <div className="space-y-8 pb-12">
      {/* Dynamic Toast Feedback Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 bg-[#080808] text-white px-4 py-3 rounded-lg z-50 text-xs font-mono flex items-center gap-2.5 shadow-none border-[0.5px] border-[#E5E4E0]/20">
          <CheckCircle className="w-4 h-4 text-[#E1F5EE]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header profiling summary banner */}
      <section className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
          <img
            src={user.avatarUrl}
            alt={`${user.firstName} ${user.lastName}`}
            className="w-16 h-16 rounded-full border-[0.5px] border-[#E5E4E0] object-cover"
          />
          <div className="space-y-1">
            <h2 className="font-serif font-bold text-2xl text-[#080808]">
              {user.firstName} {user.lastName}
            </h2>
            <div className="flex items-center justify-center md:justify-start gap-2 text-xs font-mono text-[#080808]/60">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0F6E56]" />
              <span>Profil Collaborateur Validé</span>
            </div>
          </div>
        </div>

        <div className="text-center md:text-right">
          <p className="text-xs font-mono text-[#080808]/50 uppercase tracking-widest">Rôle d'accès</p>
          <p className="text-sm font-bold text-[#634FFF] mt-0.5">{user.role}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Profile/Personal Information section (Left 7/12) */}
        <section className="lg:col-span-7 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl p-6 space-y-6">
          <div className="flex justify-between items-center border-b-[0.5px] border-[#E5E4E0] pb-2">
            <p className="text-xs font-mono text-[#080808]/60 uppercase tracking-widest">
              Informations personnelles
            </p>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="text-xs font-bold text-[#634FFF] hover:underline"
              >
                MODIFIER
              </button>
            ) : null}
          </div>

          {!isEditing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b-[0.5px] border-[#E5E4E0] pb-4">
                <div>
                  <p className="text-xs font-mono text-[#080808]/50 uppercase">Nom Complet</p>
                  <p className="text-sm font-bold text-[#080808] mt-1">
                    {user.firstName} {user.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-mono text-[#080808]/50 uppercase">Poste Actuel</p>
                  <p className="text-sm font-bold text-[#080808] mt-1">{user.role}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b-[0.5px] border-[#E5E4E0] pb-4">
                <div>
                  <p className="text-xs font-mono text-[#080808]/50 uppercase">Email professionnel</p>
                  <p className="text-sm text-[#080808]/80 mt-1 font-mono">{user.email}</p>
                </div>
                <div>
                  <p className="text-xs font-mono text-[#080808]/50 uppercase">Téléphone</p>
                  <p className="text-sm text-[#080808]/80 mt-1 font-mono">{user.phone}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-mono text-[#080808]/50 uppercase">Adresse physique</p>
                <p className="text-sm text-[#080808]/80 mt-1 leading-relaxed">{user.address}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="p-first" className="text-xs font-mono text-[#080808]/60">Prénom</label>
                  <input
                    id="p-first"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="p-last" className="text-xs font-mono text-[#080808]/60">Nom</label>
                  <input
                    id="p-last"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="p-phone" className="text-xs font-mono text-[#080808]/60">Téléphone portable</label>
                <input
                  id="p-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="p-address" className="text-xs font-mono text-[#080808]/60">Adresse principale</label>
                <input
                  id="p-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFirstName(user.firstName);
                    setLastName(user.lastName);
                    setPhone(user.phone);
                    setAddress(user.address);
                  }}
                  className="px-4 py-2 bg-white border-[0.5px] border-[#E5E4E0] rounded-lg text-xs"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#634FFF] text-white rounded-lg text-xs font-medium"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Security & Access plus Paramètres (Right 5/12) */}
        <section className="lg:col-span-5 space-y-6">
          {/* Security details and access logs */}
          <div className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl p-6 space-y-4">
            <h3 className="text-xs font-mono text-[#080808]/60 uppercase tracking-widest border-b-[0.5px] border-[#E5E4E0] pb-2">
              Sécurité &amp; Accès
            </h3>

            <div className="space-y-3">
              {/* Reset password button */}
              <button
                type="button"
                onClick={() => triggerToast('Lien de changement de mot de passe transmis à votre adresse email !')}
                className="w-full px-3 py-2.5 border-[0.5px] border-[#E5E4E0] hover:border-[#634FFF] hover:bg-[#F8F7FF] rounded-lg text-left text-xs transition-colors flex items-center justify-between group"
              >
                <div className="flex items-center gap-2.5">
                  <Key className="w-4 h-4 text-[#080808]/50 group-hover:text-[#634FFF]" />
                  <span className="font-sans font-medium">Changer le mot de passe</span>
                </div>
                <span className="text-xs text-[#080808]/40 group-hover:text-[#634FFF] font-mono">Envoyer lien</span>
              </button>

              {/* 2-Factor switch toggle */}
              <div className="flex items-center justify-between p-3 border-[0.5px] border-[#E5E4E0] rounded-lg text-xs bg-[#FBFBFA]">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="w-4 h-4 text-[#0F6E56]" />
                  <div>
                    <p className="font-bold text-[#080808]">Authentification à deux facteurs</p>
                    <p className="text-[10px] text-[#080808]/50 font-sans mt-0.5">Forte protection active</p>
                  </div>
                </div>

                {/* Simulated standard iOS switch */}
                <button
                  type="button"
                  onClick={() => {
                    setTwoFactor(!twoFactor);
                    triggerToast(
                      twoFactor 
                        ? 'Authentification à double facteur désactivée. Attention !' 
                        : 'Double facteur réactivé pour votre sécurité commerciale.'
                    );
                  }}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                    twoFactor ? 'bg-[#0F6E56]' : 'bg-[#E5E4E0]'
                  }`}
                  aria-label="Basculer l'authentification double facteur"
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full transition-all transform ${
                      twoFactor ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Access history log overview */}
              <button
                type="button"
                onClick={() => triggerToast('Historique : Session active le 18/06/2026 à Paris, France (Adresse IP : 192.168.1.18)')}
                className="w-full px-3 py-2.5 border-[0.5px] border-[#E5E4E0] hover:border-[#634FFF] hover:bg-[#F8F7FF] rounded-lg text-left text-xs transition-colors flex items-center justify-between group"
              >
                <div className="flex items-center gap-2.5">
                  <History className="w-4 h-4 text-[#080808]/50 group-hover:text-[#634FFF]" />
                  <span className="font-sans font-medium">Historique de connexion</span>
                </div>
                <CornerDownRight className="w-4 h-4 text-[#080808]/30 group-hover:text-[#634FFF]" />
              </button>

              {/* Reset onboarding walkthrough presentation */}
              <button
                id="btn-restart-presentation"
                type="button"
                onClick={() => {
                  if (onRestartOnboarding) {
                    onRestartOnboarding();
                    triggerToast('Présentation générale réactivée !');
                  }
                }}
                className="w-full px-3 py-2.5 border-[0.5px] border-[#E5E4E0] hover:border-[#634FFF] hover:bg-[#F8F7FF] rounded-lg text-left text-xs transition-colors flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-[#080808]/50 group-hover:text-[#634FFF]" />
                  <span className="font-sans font-semibold">Présentation générale</span>
                </div>
                <span className="text-xs text-[#634FFF] group-hover:underline font-mono font-bold">Revoir la présentation</span>
              </button>
            </div>
          </div>

          {/* Preferences and App Settings */}
          <div className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl p-6 space-y-4">
            <h3 className="text-xs font-mono text-[#080808]/60 uppercase tracking-widest border-b-[0.5px] border-[#E5E4E0] pb-2">
              Paramètres généraux
            </h3>

            <div className="space-y-4">
              {/* Dropdown Langue */}
              <div className="space-y-1">
                <label htmlFor="sys-lang" className="text-[11px] font-mono text-[#080808]/60 uppercase tracking-wider">
                  Langue du système
                </label>
                <select
                  id="sys-lang"
                  value={systemLang}
                  onChange={(e) => {
                    setSystemLang(e.target.value);
                    triggerToast(`Langue système configurée sur : ${e.target.value}`);
                  }}
                  className="w-full bg-white border-[0.5px] border-[#E5E4E0] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#634FFF]"
                >
                  <option value="Français">Français</option>
                  <option value="English">English</option>
                  <option value="Deutsch">Deutsch</option>
                </select>
              </div>

              {/* Theme Selector triggers clair/sombre */}
              <div className="space-y-1">
                <span className="text-[11px] font-mono text-[#080808]/60 uppercase tracking-wider block">Thème</span>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onToggleDarkMode(false);
                      triggerToast('Mode Clair sélectionné.');
                    }}
                    className={`flex-1 py-1.5 border-[0.5px] rounded-lg font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      themeClair
                        ? 'bg-[#F8F7FF] text-[#634FFF] border-[#634FFF] font-bold'
                        : 'bg-white border-[#E5E4E0] text-[#080808]/60'
                    }`}
                  >
                    {themeClair && <Check className="w-3.5 h-3.5" />}
                    <span>CLAIR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onToggleDarkMode(true);
                      triggerToast('Mode Sombre sélectionné.');
                    }}
                    className={`flex-1 py-1.5 border-[0.5px] rounded-lg font-mono flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      !themeClair
                        ? 'bg-[#F8F7FF] text-[#634FFF] border-[#634FFF] font-bold'
                        : 'bg-white border-[#E5E4E0] text-[#080808]/60 hover:border-[#634FFF]'
                    }`}
                  >
                    {!themeClair && <Check className="w-3.5 h-3.5" />}
                    <span>SOMBRE</span>
                  </button>
                </div>
              </div>

              {/* Notifications parameters checkboxes */}
              <div className="space-y-2.5 pt-2 border-t-[0.5px] border-[#E5E4E0]">
                <span className="text-[11px] font-mono text-[#080808]/60 uppercase tracking-wider block">
                  Canaux de Notifications
                </span>
                <div className="space-y-2 text-xs">
                  <label htmlFor="chk-mail" className="flex items-center gap-2 cursor-pointer">
                    <input
                      id="chk-mail"
                      type="checkbox"
                      checked={emailNotif}
                      onChange={(e) => {
                        setEmailNotif(e.target.checked);
                        triggerToast(e.target.checked ? 'Alertes emails activées.' : 'Alertes emails désactivées.');
                      }}
                      className="rounded border-[#E5E4E0] text-[#634FFF] focus:ring-[#634FFF]"
                    />
                    <span className="text-[#080808]/80">Recevoir de nouvelles alertes par email</span>
                  </label>

                  <label htmlFor="chk-sms" className="flex items-center gap-2 cursor-pointer">
                    <input
                      id="chk-sms"
                      type="checkbox"
                      checked={smsNotif}
                      onChange={(e) => {
                        setSmsNotif(e.target.checked);
                        triggerToast(e.target.checked ? 'Option SMS configurée.' : 'Canal SMS désactivé.');
                      }}
                      className="rounded border-[#E5E4E0] text-[#634FFF] focus:ring-[#634FFF]"
                    />
                    <span className="text-[#080808]/80">Recevoir des rappels par SMS</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={onLogout}
              className="px-6 py-2 bg-white border-[0.5px] border-[#E11D48] text-[#E11D48] hover:bg-[#FFF1F2] transition-colors font-mono rounded-lg text-xs font-bold leading-none flex items-center gap-2"
              aria-label="Se déconnecter de votre portail et quitter l'espace"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>SE DÉCONNECTER</span>
            </button>
          </div>

        </section>

      </div>
    </div>
  );
}
