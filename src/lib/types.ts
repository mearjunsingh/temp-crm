export type ID = string;

export type LeadSourceType = "meta" | "whatsapp" | "webform" | "webhook" | "manual" | "referral";
export interface LeadSource {
  id: ID;
  name: string;
  type: LeadSourceType;
  connected: boolean;
  webhookUrl?: string;
}

export type Role = "admin" | "counselor" | "staff";
export interface TeamMember {
  id: ID;
  name: string;
  email: string;
  role: Role;
  avatarColor: string;
}

export interface PipelineStage {
  id: ID;
  name: string;
  order: number;
  terminal?: "won" | "lost";
  color: string;
}

export interface Lead {
  id: ID;
  full_name: string;
  email: string;
  phone: string;
  country_interest?: string;
  source_id: ID;
  stage_id: ID;
  assigned_to: ID[]; // Changed to array for multiple teammates
  notes?: string;
  created_at: string;
  last_activity_at?: string;
  lost_reason?: string;
}

export interface Student {
  id: ID;
  lead_id?: ID;
  full_name: string;
  email: string;
  phone: string;
  dob?: string;
  nationality?: string;
  address?: string;
  converted_at: string;
  assigned_to: ID[]; // Changed to array
}

export type CourseLevel = "certificate" | "diploma" | "bachelor" | "master" | "phd";
export interface Course {
  id: ID;
  name: string;
  provider: string;
  country: string;
  level: CourseLevel;
  duration_months: number;
  fee: number;
}

export interface MigrationService {
  id: ID;
  name: string;
  country: string;
  description: string;
  base_fee: number;
}

export type EnrollmentStatus = "enquiry" | "applied" | "offer_received" | "accepted" | "enrolled" | "withdrawn";
export interface StudentCourse {
  id: ID;
  student_id: ID;
  course_id?: ID;
  migration_service_id?: ID;
  status: EnrollmentStatus;
  enrolled_at: string;
  notes?: string;
}

export type DocumentType = "passport" | "transcript" | "visa" | "ielts" | "offer_letter" | "financial" | "other";
export type DocumentStatus = "pending" | "verified" | "rejected";
export interface DocumentRecord {
  id: ID;
  student_id: ID;
  type: DocumentType;
  file_name: string;
  status: DocumentStatus;
  issued_on?: string;
  expires_on?: string;
  notes?: string;
  uploaded_at: string;
}

export interface ProcessStage {
  id: ID;
  name: string;
  order: number;
}
export interface StudentProcess {
  id: ID;
  student_id: ID;
  service_id: ID;
  stage_id: ID;
  entered_at: string;
}

export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";
export type PaymentMethod = "cash" | "bank_transfer" | "online" | "cheque";
export interface Payment {
  id: ID;
  student_id: ID;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod;
  reference?: string;
  notes?: string;
  created_at: string;
}

export type ActivityChannel = "whatsapp" | "viber" | "sms" | "email" | "call" | "note";
export type ActivityDirection = "in" | "out";
export interface Activity {
  id: ID;
  lead_id?: ID;
  student_id?: ID;
  channel: ActivityChannel;
  direction: ActivityDirection;
  subject?: string;
  body: string;
  author_id?: ID;
  created_at: string;
}

export interface Task {
  id: ID;
  title: string;
  due_at: string;
  assigned_to?: ID;
  lead_id?: ID;
  student_id?: ID;
  done: boolean;
}

export interface ChannelIntegration {
  id: "whatsapp" | "viber" | "twilio_sms" | "smtp_email";
  name: string;
  connected: boolean;
  config?: Record<string, string>;
}
