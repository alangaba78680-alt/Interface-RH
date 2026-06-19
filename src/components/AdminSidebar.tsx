import React from 'react';
import { 
  AdminTabId, 
  Employee 
} from '../types';
import { 
  Building2, 
  LayoutDashboard, 
  Users, 
  Files, 
  ClipboardList, 
  Calendar, 
  Settings, 
  User, 
  ShieldAlert, 
  LogOut 
} from 'lucide-react';

interface AdminSidebarProps {
  currentTab: AdminTabId;
  onTabChange: (tab: AdminTabId) => void;
  currentUser: Employee;
  onSwitchToEmployeeView: () => void;
  onLogout: () => void;
}

export default function AdminSidebar({ 
  currentTab, 
  onTabChange, 
  currentUser, 
  onSwitchToEmployeeView, 
  onLogout 
}: AdminSidebarProps) {
  
  const menuItems = [
    { id: 'dashboard' as const, label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'collaborateurs' as const, label: 'Collaborateurs', icon: Users },
    { id: 'documents' as const, label: 'Documents', icon: Files },
    { id: 'demandes' as const, label: 'Demandes en cours', icon: ClipboardList },
    { id: 'conges' as const, label: 'Congés', icon: Calendar },
    { id: 'parametres' as const, label: 'Paramètres', icon: Settings },
  ];

  return (
    <aside className="w-[80px] md:w-[240px] bg-white border-r-[0.5px] border-[#E5E4E0] h-screen flex flex-col justify-between shrink-0 transition-all duration-200 dark:bg-[#18181B] dark:border-zinc-800">
      {/* Upper Brand Info */}
      <div className="flex flex-col">
        <div className="h-16 px-4 flex items-center gap-3 border-b-[0.5px] border-[#E5E4E0] justify-center md:justify-start dark:border-zinc-800">
          <div className="w-8 h-8 rounded-lg bg-[#634FFF] text-white flex items-center justify-center font-bold">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div className="hidden md:block text-left">
            <h1 className="text-sm font-bold text-[#080808] dark:text-zinc-100 uppercase tracking-wide">
              Admin RH
            </h1>
            <p className="text-[10px] text-[#888888] font-mono leading-none">
              Interface Entreprise
            </p>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-center md:justify-start gap-3 px-3 py-2.5 rounded-lg text-xs font-mono tracking-tight transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-[#F0EEFF] text-[#634FFF] border-[0.5px] border-[#634FFF]/20 font-bold' 
                    : 'text-[#888888] hover:bg-[#F8F7FF] hover:text-[#080808] dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                }`}
                aria-label={`Aller au module ${item.label}`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#634FFF]' : 'text-[#888888]'}`} />
                <span className="hidden md:inline text-left text-[11px] leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Switch Actions */}
      <div className="p-3 border-t-[0.5px] border-[#E5E4E0] space-y-2 dark:border-zinc-800 bg-[#FBFBFA] dark:bg-[#1f1f22]">
        {/* Toggle Mode Button */}
        <button
          onClick={onSwitchToEmployeeView}
          className="w-full flex items-center justify-center md:justify-start gap-2.5 px-3 py-2 border-[0.5px] border-[#E5E4E0] dark:border-zinc-700 bg-white hover:bg-[#F0EEFF] text-[#634FFF] rounded-lg transition-all text-xs font-mono font-bold cursor-pointer dark:bg-zinc-800"
          aria-label="Basculer vers l'affichage Salarié"
        >
          <User className="w-3.5 h-3.5 text-[#634FFF]" />
          <span className="hidden md:inline">Vue salarié</span>
        </button>

        {/* Mini profile widget */}
        <div className="flex items-center gap-2.5 px-1 py-1 text-left justify-center md:justify-start">
          <img 
            src={currentUser.avatarUrl} 
            alt="Profil" 
            className="w-8 h-8 rounded-full border-[0.5px] border-[#E5E4E0] object-cover"
          />
          <div className="hidden md:flex flex-col leading-tight min-w-0">
            <span className="text-xs font-bold text-[#080808] dark:text-zinc-100 truncate">
              {currentUser.firstName} {currentUser.lastName}
            </span>
            <span className="text-[10px] text-[#888888] truncate">
              {currentUser.role}
            </span>
          </div>
        </div>

        {/* Fast logout action */}
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center md:justify-start gap-2.5 px-3 py-2 hover:bg-[#FCEBEB]/60 text-red-600 hover:text-[#A32D2D] rounded-lg transition-all text-xs font-mono cursor-pointer"
          aria-label="Se déconnecter de l'interface d'administration"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Déconnection</span>
        </button>
      </div>
    </aside>
  );
}
