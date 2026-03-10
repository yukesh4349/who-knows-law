
export enum UserRole {
  PUBLIC = 'public',
  LAWYER = 'lawyer'
}

export enum Severity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  SERIOUS = 'Serious'
}

export enum ReportStatus {
  PENDING = 'Pending',
  UNDER_REVIEW = 'Under Review',
  RESOLVED = 'Resolved',
  ESCALATED = 'Escalated'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Report {
  id: string;
  userId: string;
  userName: string;
  title: string;
  description: string;
  location: string;
  severity: Severity;
  imageUrl: string;
  status: ReportStatus;
  createdAt: string;
  isEmergency: boolean;
  // New fields
  reporterName?: string;
  reporterEmail?: string;
  reporterContact?: string;
  evidenceType?: 'image' | 'audio' | 'none';
  assignedLawyerId?: string;
}

export interface LegalQuery {
  id: string;
  userId: string;
  userName?: string;
  question: string;
  aiResponse: string;
  lawyerResponse?: string;
  visibility: 'private' | 'public';
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
}
