import React from 'react';
import { TabId } from '../types';
import { 
  Home, 
  FileText, 
  Calendar, 
  Network, 
  User, 
  LogOut,
  Shield
} from 'lucide-react';

interface SidebarProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  user: {
    firstName: string;
    lastName: string;
    role: string;
    avatarUrl: string;
  };
  onLogout: () => void;
  onSwitchToAdmin?: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, user, onLogout, onSwitchToAdmin }: SidebarProps) {
  const navItems = [
    { id: 'accueil', name: 'Accueil', icon: Home },
    { id: 'documents', name: 'Documents', icon: FileText },
    { id: 'conges', name: 'Congés', icon: Calendar },
    { id: 'organigramme', name: 'Organigramme', icon: Network },
    { id: 'profil', name: 'Profil', icon: User },
  ] as const;

  return (
    <aside 
      className="hidden md:flex flex-col h-screen sticky top-0 bg-[#FFFFFF] border-r-[0.5px] border-[#E5E4E0] w-[260px] p-4 shrink-0 justify-between font-sans"
    >
      <div className="space-y-6">
        {/* Company Header */}
        <div className="flex items-center gap-3 px-2 py-3 border-b-[0.5px] border-[#E5E4E0] pb-4">
          <div className="w-8 h-8 rounded-lg bg-[#634FFF] flex items-center justify-center text-white font-serif font-bold text-lg">
            IE
          </div>
          <span className="font-serif font-bold text-lg text-[#080808]">Interface entreprise</span>
        </div>

        {/* Navigation List */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 text-left ${
                  isActive
                    ? 'bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-[#634FFF] font-medium'
                    : 'text-[#080808]/70 hover:bg-[#F8F7FF] hover:text-[#634FFF] hover:border-[#634FFF] border-[0.5px] border-transparent'
                }`}
                aria-label={`Visualiser l'onglet ${item.name}`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#634FFF]' : 'text-[#080808]/60'}`} />
                <span className="truncate">{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Information & Logout */}
      <div className="border-t-[0.5px] border-[#E5E4E0] pt-4 space-y-3">
        {onSwitchToAdmin && (
          <button
            onClick={onSwitchToAdmin}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[#634FFF] bg-[#F8F7FF] hover:bg-[#F0EEFF] rounded-lg transition-colors duration-200 font-mono text-left border-[0.5px] border-[#634FFF]/25"
            aria-label="Basculer vers l'espace administrateur"
          >
            <Shield className="w-3.5 h-3.5 text-[#634FFF]" />
            <span className="font-bold">Espace Admin</span>
          </button>
        )}

        <div className="flex items-center gap-3 px-2">
          <img
            src={user.avatarUrl}
            alt={`${user.firstName} ${user.lastName}`}
            className="w-10 h-10 rounded-full border-[0.5px] border-[#E5E4E0] object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#080808] truncate">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-[11px] font-mono text-[#080808]/60 truncate">
              {user.role}
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#E11D48] hover:bg-[#FFF1F2] rounded-lg transition-colors duration-200 font-mono text-left border-[0.5px] border-transparent"
          aria-label="Se déconnecter de votre espace"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Se déconnecter</span>
        </button>
      </div>
    </aside>
  );
}
