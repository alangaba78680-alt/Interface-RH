import React, { useState, useMemo } from 'react';
import { Employee } from '../types';
import { 
  Search, 
  Mail, 
  MessageSquare, 
  GitCommit, 
  CornerDownRight, 
  Workflow,
  Globe,
  Contact,
  ChevronsDown
} from 'lucide-react';

interface OrgViewProps {
  employees: Employee[];
  onContactEmployee: (name: string, type: 'email' | 'chat') => void;
}

export default function OrgView({ employees, onContactEmployee }: OrgViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Distribute employees logically
  const hierarchyGrandManager = useMemo(() => {
    return employees.find((e) => e.lastName === 'Picard');
  }, [employees]);

  const hierarchyManager = useMemo(() => {
    return employees.find((e) => e.lastName === 'Connor');
  }, [employees]);

  const teamMembers = useMemo(() => {
    // Current user's direct peers or team members (HR Dept)
    return employees.filter(
      (e) => e.department === 'Ressources Humaines'
    );
  }, [employees]);

  // Dynamic Full Directory search filter
  const filteredDepartments = useMemo(() => {
    const cleanQuery = searchQuery.toLowerCase().trim();
    
    // Group other departments
    const groups: { [dept: string]: Employee[] } = {};

    employees.forEach((emp) => {
      // Filter out if search queries do not match
      const matchesSearch =
        cleanQuery === '' ||
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(cleanQuery) ||
        emp.role.toLowerCase().includes(cleanQuery) ||
        emp.department.toLowerCase().includes(cleanQuery);

      if (matchesSearch) {
        if (!groups[emp.department]) {
          groups[emp.department] = [];
        }
        groups[emp.department].push(emp);
      }
    });

    return groups;
  }, [employees, searchQuery]);

  return (
    <div className="space-y-8 pb-12">
      {/* Title & Real-time Search input */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-serif font-bold text-2xl text-[#080808]">Organigramme de l'entreprise</h2>
          <p className="text-xs text-[#080808]/60 font-mono">Consultez la ligne hiérarchique directe et l'annuaire de vos collègues</p>
        </div>

        <div className="relative max-w-xl group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#080808]/40 group-focus-within:text-[#634FFF] transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un collègue (par nom, fonction, département)..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border-[0.5px] border-[#E5E4E0] focus:border-[#634FFF] rounded-lg text-sm outline-none font-mono placeholder:text-[#080808]/40 transition-all font-sans"
          />
        </div>
      </section>

      {/* Hierarchy tree diagram */}
      {searchQuery.trim() === '' && (
        <section className="space-y-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl p-6 relative overflow-hidden">
          <div className="flex items-center gap-2 border-b-[0.5px] border-[#E5E4E0] pb-3 mb-4">
            <Workflow className="w-4 h-4 text-[#634FFF]" />
            <h3 className="font-serif font-bold text-sm text-[#080808]">Ma Ligne Hiérarchique</h3>
          </div>

          <div className="pl-2 space-y-6 relative">
            {/* Grand Manager Card */}
            {hierarchyGrandManager && (
              <div className="flex items-center justify-between p-4 bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded-xl max-w-md relative z-10 hover:border-[#634FFF] transition-all">
                <div className="flex items-center gap-3">
                  <img
                    src={hierarchyGrandManager.avatarUrl}
                    alt={`${hierarchyGrandManager.firstName} ${hierarchyGrandManager.lastName}`}
                    className="w-12 h-12 rounded-lg object-cover border-[0.5px] border-[#E5E4E0]"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-[#080808]">
                      {hierarchyGrandManager.firstName} {hierarchyGrandManager.lastName}
                    </h4>
                    <p className="text-xs text-[#080808]/60 font-sans">{hierarchyGrandManager.role}</p>
                    <p className="text-[10px] font-mono text-[#080808]/40 uppercase mt-0.5">{hierarchyGrandManager.department}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#E1F5EE] text-[#0F6E56] font-bold">
                  DIRECTEUR
                </span>
              </div>
            )}

            {/* Connecting Tree-Line */}
            <div className="absolute left-[26px] top-[48px] bottom-[30px] w-[0.5px] bg-[#E5E4E0]" />

            {/* Direct Manager Card */}
            {hierarchyManager && (
              <div className="flex items-center justify-between p-4 bg-[#FBFBFA] border-[0.5px] border-[#E5E4E0] rounded-xl max-w-md relative z-10 ml-10 hover:border-[#634FFF] transition-all">
                {/* Visual indicator corner link */}
                <CornerDownRight className="absolute left-[-24px] top-6 w-5 h-5 text-[#E5E4E0]" />

                <div className="flex items-center gap-3">
                  <img
                    src={hierarchyManager.avatarUrl}
                    alt={`${hierarchyManager.firstName} ${hierarchyManager.lastName}`}
                    className="w-12 h-12 rounded-lg object-cover border-[0.5px] border-[#E5E4E0]"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-[#080808]">
                      {hierarchyManager.firstName} {hierarchyManager.lastName}
                    </h4>
                    <p className="text-xs text-[#080808]/60 font-sans">{hierarchyManager.role}</p>
                    <p className="text-[10px] font-mono text-[#080808]/40 uppercase mt-0.5">{hierarchyManager.department}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F0EEFF] text-[#634FFF] font-bold">
                  MANAGER N+1
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Mon Équipe peers card grid */}
      {searchQuery.trim() === '' && (
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <h3 className="font-serif font-bold text-sm text-[#080808]">Mon Équipe RH</h3>
            <span className="flex-1 h-[0.5px] bg-[#E5E4E0]"></span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {teamMembers.map((emp) => (
              <div
                key={emp.id}
                className="p-4 bg-white border-[0.5px] border-[#E5E4E0] rounded-xl text-center flex flex-col items-center justify-between hover:border-[#634FFF] hover:bg-[#F8F7FF] transition-all group duration-200"
              >
                <div className="relative">
                  <img
                    src={emp.avatarUrl}
                    alt={`${emp.firstName} ${emp.lastName}`}
                    className="w-16 h-16 rounded-full border-[0.5px] border-[#E5E4E0] object-cover group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute bottom-0 right-1 w-3.0 h-3.0 bg-[#22C55E] border-2 border-white rounded-full"></span>
                </div>
                <div className="mt-3 space-y-0.5">
                  <h4 className="text-sm font-bold text-[#080808]">
                    {emp.firstName} {emp.lastName}
                  </h4>
                  <p className="text-xs text-[#080808]/60">{emp.role}</p>
                </div>

                <div className="flex gap-2 mt-4 w-full">
                  <button
                    onClick={() => onContactEmployee(`${emp.firstName} ${emp.lastName}`, 'email')}
                    className="flex-1 py-1.5 border-[0.5px] border-[#E5E4E0] hover:border-[#634FFF] hover:bg-white text-[#080808]/70 hover:text-[#634FFF] rounded-lg text-xs flex justify-center items-center transition-colors"
                    aria-label={`Envoyer un email à ${emp.firstName}`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onContactEmployee(`${emp.firstName} ${emp.lastName}`, 'chat')}
                    className="flex-1 py-1.5 border-[0.5px] border-[#E5E4E0] hover:border-[#634FFF] hover:bg-white text-[#080808]/70 hover:text-[#634FFF] rounded-lg text-xs flex justify-center items-center transition-colors"
                    aria-label={`Ouvrir un chat avec ${emp.firstName}`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Directory department groupings complete roster */}
      <section className="space-y-4">
        <div className="flex justify-between items-center bg-[#FBFBFA] p-3 rounded-lg border-[0.5px] border-[#E5E4E0]">
          <h3 className="text-xs font-mono text-[#080808]/70 uppercase tracking-widest flex items-center gap-1.5">
            <Contact className="w-4 h-4 text-[#634FFF]" />
            <span>Annuaire complet des effectifs</span>
          </h3>
          <span className="text-[11px] font-mono text-[#080808]/50">
            {(Object.values(filteredDepartments) as Employee[][]).flat().length} collègues trouvés
          </span>
        </div>

        <div className="space-y-6">
          {(Object.entries(filteredDepartments) as [string, Employee[]][]).map(([deptName, deptEmps]) => {
            if (deptEmps.length === 0) return null;
            return (
              <div
                key={deptName}
                className="bg-white border-[0.5px] border-[#E5E4E0] rounded-xl overflow-hidden"
              >
                {/* Department Header */}
                <div className="px-4 py-3 bg-[#FBFBFA] border-b-[0.5px] border-[#E5E4E0] flex justify-between items-center">
                  <span className="text-xs font-serif font-bold text-[#080808]">{deptName}</span>
                  <span className="text-[10px] font-mono bg-[#E5E4E0]/40 text-[#080808]/70 px-2.5 py-0.5 rounded-full">
                    {deptEmps.length} {deptEmps.length > 1 ? 'membres' : 'membre'}
                  </span>
                </div>

                {/* Employees rows list */}
                <div className="divide-y-[0.5px] divide-[#E5E4E0]">
                  {deptEmps.map((emp) => (
                    <div
                      key={emp.id}
                      className="px-4 py-3 flex items-center justify-between hover:bg-[#F8F7FF] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={emp.avatarUrl}
                          alt={`${emp.firstName} ${emp.lastName}`}
                          className="w-10 h-10 rounded-lg object-cover border-[0.5px] border-[#E5E4E0]"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#080808]">
                            {emp.firstName} {emp.lastName}
                          </p>
                          <p className="text-xs text-[#080808]/60">{emp.role}</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => onContactEmployee(`${emp.firstName} ${emp.lastName}`, 'email')}
                          className="p-2 border-[0.5px] border-[#E5E4E0] hover:border-[#634FFF] hover:bg-white text-[#080808]/60 hover:text-[#634FFF] rounded-lg transition-colors"
                          aria-label={`Contacter par email ${emp.firstName}`}
                        >
                          <Mail className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onContactEmployee(`${emp.firstName} ${emp.lastName}`, 'chat')}
                          className="p-2 border-[0.5px] border-[#E5E4E0] hover:border-[#634FFF] hover:bg-white text-[#080808]/60 hover:text-[#634FFF] rounded-lg transition-colors"
                          aria-label={`Ouvrir un salon de discussion avec ${emp.firstName}`}
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
