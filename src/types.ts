export type TabId = 'accueil' | 'documents' | 'conges' | 'organigramme' | 'profil';

export type AdminTabId = 'dashboard' | 'collaborateurs' | 'documents' | 'demandes' | 'conges' | 'parametres';

export type DocType = 'Bulletins' | 'Contrats' | 'Attestations' | 'Avenants' | 'Formation' | 'Santé';

export type DocStatus = 'nouveau' | 'signe' | 'en_attente';

export type AdminDocStatus = 'Publié' | 'Brouillon' | 'Archivé';

export interface DocumentItem {
  id: string;
  name: string;
  type: DocType;
  fileFormat: string;
  size: string;
  date: string;
  status: DocStatus; // for client
  adminStatus?: AdminDocStatus; // 'Publié' | 'Brouillon' | 'Archivé'
  year: number;
  assignedToId?: string; // employee ID or "all"
  assignedToName?: string; // name of employee or "Tous"
  dateLimit?: string; // e.g. "30 juin 2026"
}

export type LeaveType = 'Congés payés' | 'RTT' | 'Sans solde' | 'Maladie';

export interface LeaveRequest {
  id: string;
  employeeId?: string;
  employeeName?: string;
  startDate: string;
  endDate: string;
  type: LeaveType;
  reason: string;
  status: 'Soumis' | 'Validation manager' | 'Transfert RH' | 'Archivé' | 'Refusé';
  submittedAt: string;
  managerName: string;
  remainingDays?: number;
}

export type ContractType = 'CDI' | 'CDD' | 'Alternance' | 'Intérim' | 'Stage';

export type EmployeeAccountStatus = 'Actif' | 'Inactif' | 'Essai' | 'Congé';

export type PlatformRole = 'Salarié' | 'Administrateur';

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  email: string;
  phone: string;
  avatarUrl: string;
  department: string;
  managerId?: string;
  managerName?: string;
  isExecutive?: boolean;
  
  // New Admin-specific fields
  contractType?: ContractType;
  entryDate?: string; // 'YYYY-MM-DD'
  dateOfBirth?: string; // 'YYYY-MM-DD'
  accountStatus?: EmployeeAccountStatus;
  contractDuration?: string; // e.g., "6 mois"
  platformRole?: PlatformRole;
  temporaryPassword?: string;
  sendCredentials?: boolean;
}

export interface AppNotification {
  id: string;
  type: 'document' | 'conges' | 'system';
  title: string;
  description: string;
  status: 'read' | 'unread';
  date: string;
  action?: 'download' | 'sign' | 'update';
  actionLabel?: string;
  attachmentName?: string;
}


