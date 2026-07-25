/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface InteractionNote {
  id: string;
  authorName: string;
  authorRole: string;
  type: 'Note' | 'Email' | 'Meeting' | 'Call' | 'Event Attendance';
  content: string;
  timestamp: string;
}

export type ContactStatus = 'Verified' | 'Unverified' | 'Pending Verification';
export type ContactHealth = 'Healthy' | 'Needs Follow-Up' | 'At Risk';

export type RelationshipStage = 
  | 'New Contact' 
  | 'Qualified Lead'
  | 'Initial Conversation' 
  | 'Invitation Sent'
  | 'Invited'
  | 'Event Attendee' 
  | 'Meeting Held'
  | 'Proposal Sent'
  | 'Potential Client' 
  | 'Partnership'
  | 'Active Client';

export const EXECUTIVE_JOURNEY_STAGES: RelationshipStage[] = [
  'New Contact',
  'Qualified Lead',
  'Invited',
  'Event Attendee',
  'Meeting Held',
  'Proposal Sent',
  'Partnership',
  'Active Client'
];

export type ContactSource = 
  | 'LinkedIn' 
  | 'Company Website' 
  | 'Referral' 
  | 'Conference' 
  | 'Webinar' 
  | 'Networking Event' 
  | 'Direct Outreach';

export type CommunicationPreference = 'Email' | 'Phone' | 'LinkedIn' | 'In-Person';

export type BusinessOpportunityStage = 
  | 'New Lead'
  | 'Qualified' 
  | 'Proposal Sent' 
  | 'Negotiation' 
  | 'Won' 
  | 'Lost'
  | 'Closed';

export const OPPORTUNITY_STAGES: BusinessOpportunityStage[] = [
  'New Lead',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
  'Closed'
];

export interface BusinessOpportunity {
  id: string; // e.g. "OPP-001"
  executiveId: string;
  title: string; // e.g. "Cloud ERP Supply Chain Integration"
  value: number; // USD amount
  stage: BusinessOpportunityStage;
  opportunityType: 'Partnership' | 'Consulting' | 'Proposal' | 'Software Licensing' | 'Advisory';
  expectedCloseDate: string; // YYYY-MM-DD
  probability: number; // 0 - 100 percentage
  assignedTeamMember?: string; // Team member handling this deal
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: string; // e.g. "CMP-001"
  name: string;
  industry: string;
  city?: string;
  country: string;
  website: string;
  logoUrl?: string;
  employeeCount?: string;
  annualRevenue?: string;
  description?: string;
  contactCount?: number;
  createdAt?: string;
  accountManager?: {
    name: string;
    title: string;
    email: string;
    avatarUrl?: string;
  };
  tier?: 'Strategic Enterprise' | 'Key Account' | 'Growth Target' | 'Standard';
  documents?: ExecutiveDocument[];
}

export interface NetworkConnection {
  executiveId: string;
  executiveName: string;
  connectionType: 'Referral' | 'Company Colleague' | 'Industry Peer' | 'Event Co-Attendee';
  notes?: string;
}

export interface ExecutiveDocument {
  id: string;
  title: string;
  category: 'Contract' | 'Proposal' | 'NDR' | 'Meeting Brief' | 'Presentation' | 'Other';
  uploadedAt: string;
  size?: string;
}

export interface Executive {
  id: string; // e.g. "EXE-001"
  fullName: string;
  position: string; // Job title / position
  jobTitle?: string; // Backwards compatibility alias
  company: string;
  companyId?: string;
  industry: string;
  department: string;
  city?: string;
  country: string;
  email: string;
  contactNumber: string;
  phoneNumber?: string;
  linkedinProfile: string;
  companyWebsite: string;
  avatarUrl?: string;
  companyLogoUrl?: string;
  contactStatus: ContactStatus;
  verificationDate: string | null;
  relationshipStage: RelationshipStage;
  contactSource: ContactSource;
  communicationPreferences: CommunicationPreference[];
  tags: string[];
  notes: string;
  lastContactDate: string | null;
  followUpDate: string | null; // ISO YYYY-MM-DD
  preferredEventCategories: string[];
  previousEventAttendance: string[];
  status: 'Active' | 'Inactive';
  createdAt: string;
  interactionHistory?: InteractionNote[];
  profileCompleteness?: number; // Calculated percentage 0-100%
  healthScore?: number; // 0 - 100
  healthStatus?: 'Thriving' | 'Moderate' | 'At Risk';
  referredById?: string | null;
  referredByName?: string | null;
  referralNotes?: string;
  opportunities?: BusinessOpportunity[];
  networkConnections?: NetworkConnection[];
  documents?: ExecutiveDocument[];
}

export interface DELCAEvent {
  id: string;
  name: string;
  description: string;
  venue: string;
  date: string;
  time: string;
  registrationDeadline: string;
  targetIndustry: string;
  category: string; 
  targetPersona?: string; 
  maxParticipants: number;
  speakerInfo: string;
  status: 'Upcoming' | 'Completed' | 'Archived' | 'Draft';
  
  speaker?: string;
  targetAudience?: string[];
  attendedExecutiveIds?: string[];
  qrCodeToken?: string;
}

export interface EventRecommendation {
  id: string;
  executiveId: string;
  eventId: string;
  matchScore: number; // 0 - 100
  confidenceScore: number; // Profile data verification score (100% verified)
  recommendationReason: string;
  alignmentReasoning?: string[];
  matchingReasons?: string[];
  breakdown: {
    industryMatch: boolean;
    categoryMatch: boolean;
    positionMatch: boolean;
    locationMatch: boolean;
    pastAttendanceMatch: boolean;
  };
  priorityLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  createdAt: string;
}

export type InvitationStatus = 'Draft' | 'Pending' | 'Sent' | 'Accepted' | 'Declined' | 'Attended';

export interface Invitation {
  id: string;
  executiveId: string;
  eventId: string;
  recommendationId?: string;
  subject: string;
  bodyText: string;
  status: InvitationStatus;
  sentAt: string | null;
  acceptedAt?: string | null;
  createdAt: string;

  subjectLine?: string;
  emailBody?: string;
}

export interface InvitationCopy {
  subjectLine: string;
  emailBody: string;
}

export interface UserSession {
  isAuthenticated: boolean;
  userName: string;
  userRole: 'Administrator' | 'Marketing Team' | 'Sales Team';
  userEmail?: string;
}

export interface ActivityLog {
  id: string;
  userRole: 'Administrator' | 'Marketing Team' | 'Sales Team';
  userName: string;
  action: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  relatedExecutiveId?: string;
}

export interface MatchingWeights {
  industryWeight: number;
  categoryWeight: number;
  positionWeight: number;
  pastAttendanceWeight: number;
}

export interface SystemSettings {
  autoVerifyOnImport: boolean;
  defaultFollowUpDays: number;
  matchingWeights: MatchingWeights;
  exportFormat: 'CSV' | 'JSON';
}

export interface AppStateStore {
  executives: Executive[];
  events: DELCAEvent[];
  recommendations: EventRecommendation[];
  invitations: Invitation[];
  activityLogs: ActivityLog[];
  notifications: NotificationItem[];
  settings: SystemSettings;
  companies?: Company[];
  opportunities?: BusinessOpportunity[];
}
