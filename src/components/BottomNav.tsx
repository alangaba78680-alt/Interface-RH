import React from 'react';
import { TabId } from '../types';
import { 
  Home, 
  FileText, 
  Calendar, 
  Network, 
  User 
} from 'lucide-react';

interface BottomNavProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
}

export default function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  const navItems = [
    { id: 'accueil', name: 'Accueil', icon: Home },
    { id: 'documents', name: 'Docs', icon: FileText },
    { id: 'conges', name: 'Congés', icon: Calendar },
    { id: 'organigramme', name: 'Org', icon: Network },
    { id: 'profil', name: 'Profil', icon: User },
  ] as const;

  return (
    <nav 
      className="md:hidden fixed bottom-0 left-0 w-full bg-[#FFFFFF] border-t-[0.5px] border-[#E5E4E0] z-50 py-1 flex justify-around items-center"
      role="navigation"
      aria-label="Navigation mobile"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-lg transition-all ${
              isActive 
                ? 'text-[#634FFF] font-medium' 
                : 'text-[#080808]/60 hover:text-[#080808]'
            }`}
            aria-label={`Ouvrir l'onglet ${item.name}`}
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="text-[10px] mt-0.5 tracking-wide font-sans">{item.name}</span>
          </button>
        );
      })}
    </nav>
  );
}
