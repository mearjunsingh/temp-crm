import type {
  Activity, ChannelIntegration, Course, DocumentRecord, Lead, LeadSource,
  MigrationService, PipelineStage, ProcessStage, Student, StudentCourse,
  StudentProcess, Task, TeamMember, Payment,
} from "./types";

const now = Date.now();
const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();
const daysAhead = (d: number) => new Date(now + d * 86400000).toISOString();

export const seedTeam: TeamMember[] = [
  { id: "tm_1", name: "Amelia Chen", email: "amelia@agency.com", role: "admin", avatarColor: "oklch(0.65 0.16 265)" },
  { id: "tm_2", name: "Ravi Patel", email: "ravi@agency.com", role: "counselor", avatarColor: "oklch(0.65 0.16 150)" },
  { id: "tm_3", name: "Sara Kim", email: "sara@agency.com", role: "counselor", avatarColor: "oklch(0.7 0.15 75)" },
  { id: "tm_4", name: "Jonas Weber", email: "jonas@agency.com", role: "staff", avatarColor: "oklch(0.65 0.15 27)" },
];

export const seedSources: LeadSource[] = [
  { id: "src_meta", name: "Meta (FB/IG) Ads", type: "meta", connected: false },
  { id: "src_wa", name: "WhatsApp Business", type: "whatsapp", connected: false },
  { id: "src_form", name: "Public Lead Form", type: "webform", connected: true },
  { id: "src_hook", name: "Zapier Webhook", type: "webhook", connected: true, webhookUrl: "https://hooks.agency.com/leads/x7f9k2" },
  { id: "src_ref", name: "Referral", type: "referral", connected: true },
  { id: "src_manual", name: "Manual entry", type: "manual", connected: true },
];

export const seedPipeline: PipelineStage[] = [
  { id: "stg_new", name: "New", order: 0, color: "oklch(0.68 0.12 230)" },
  { id: "stg_contact", name: "Contacted", order: 1, color: "oklch(0.7 0.15 75)" },
  { id: "stg_qual", name: "Qualified", order: 2, color: "oklch(0.62 0.17 280)" },
  { id: "stg_prop", name: "Proposal", order: 3, color: "oklch(0.58 0.2 300)" },
  { id: "stg_won", name: "Converted", order: 4, terminal: "won", color: "oklch(0.65 0.16 150)" },
  { id: "stg_lost", name: "Lost", order: 5, terminal: "lost", color: "oklch(0.6 0.08 27)" },
];

export const seedProcessStages: ProcessStage[] = [
  { id: "ps_applied", name: "Applied", order: 0 },
  { id: "ps_vetting", name: "Vetting", order: 1 },
  { id: "ps_submitted", name: "Submitted", order: 2 },
  { id: "ps_biometrics", name: "Biometrics", order: 3 },
  { id: "ps_decision", name: "Decision", order: 4 },
  { id: "ps_granted", name: "Visa Granted", order: 5 },
];

export const seedLeads: Lead[] = [
  { id: "ld_1", full_name: "Priya Shah", email: "priya.s@mail.com", phone: "+91 98200 11122", country_interest: "Canada", source_id: "src_meta", stage_id: "stg_new", assigned_to: ["tm_2"], created_at: daysAgo(1), last_activity_at: daysAgo(1) },
  { id: "ld_2", full_name: "Omar Haddad", email: "omar.h@mail.com", phone: "+971 50 223 9988", country_interest: "UK", source_id: "src_form", stage_id: "stg_new", assigned_to: ["tm_3"], created_at: daysAgo(2) },
  { id: "ld_3", full_name: "Lucia Rossi", email: "lucia@mail.com", phone: "+39 345 112 9988", country_interest: "Australia", source_id: "src_wa", stage_id: "stg_contact", assigned_to: ["tm_2", "tm_1"], created_at: daysAgo(4), last_activity_at: daysAgo(1) },
  { id: "ld_4", full_name: "Daniel Okafor", email: "daniel.o@mail.com", phone: "+234 802 998 1122", country_interest: "Canada", source_id: "src_ref", stage_id: "stg_contact", assigned_to: ["tm_3"], created_at: daysAgo(6), last_activity_at: daysAgo(2) },
  { id: "ld_5", full_name: "Mei Lin", email: "mei.lin@mail.com", phone: "+86 138 0011 9988", country_interest: "USA", source_id: "src_hook", stage_id: "stg_qual", assigned_to: ["tm_2"], created_at: daysAgo(9), last_activity_at: daysAgo(3) },
  { id: "ld_6", full_name: "Hassan Ali", email: "hassan@mail.com", phone: "+92 300 445 9988", country_interest: "UK", source_id: "src_meta", stage_id: "stg_qual", assigned_to: ["tm_3"], created_at: daysAgo(11), last_activity_at: daysAgo(4) },
  { id: "ld_7", full_name: "Anna Müller", email: "anna.m@mail.com", phone: "+49 151 223 9988", country_interest: "Germany", source_id: "src_form", stage_id: "stg_prop", assigned_to: ["tm_2"], created_at: daysAgo(14), last_activity_at: daysAgo(2) },
  { id: "ld_8", full_name: "Carlos Mendes", email: "carlos@mail.com", phone: "+55 11 9988 1122", country_interest: "Portugal", source_id: "src_ref", stage_id: "stg_lost", assigned_to: ["tm_3"], created_at: daysAgo(20), lost_reason: "Chose competitor" },
];

export const seedStudents: Student[] = [
  { id: "st_1", lead_id: undefined, full_name: "Aisha Rahman", email: "aisha.r@mail.com", phone: "+880 171 223 9988", dob: "1999-03-12", nationality: "Bangladeshi", address: "Dhaka, BD", converted_at: daysAgo(60), assigned_to: ["tm_2"] },
  { id: "st_2", full_name: "Jin Park", email: "jin.park@mail.com", phone: "+82 10 2233 9988", dob: "2000-07-22", nationality: "Korean", address: "Seoul, KR", converted_at: daysAgo(45), assigned_to: ["tm_3"] },
  { id: "st_3", full_name: "Noah Silva", email: "noah.s@mail.com", phone: "+55 21 9988 1122", dob: "1998-11-02", nationality: "Brazilian", address: "Rio, BR", converted_at: daysAgo(30), assigned_to: ["tm_2"] },
  { id: "st_4", full_name: "Fatima Zahra", email: "fatima.z@mail.com", phone: "+212 661 998 112", dob: "2001-05-18", nationality: "Moroccan", address: "Casablanca, MA", converted_at: daysAgo(15), assigned_to: ["tm_3"] },
];

export const seedPayments: Payment[] = [
  { id: "pay_1", student_id: "st_1", amount: 500, currency: "USD", status: "completed", method: "online", created_at: daysAgo(30) },
  { id: "pay_2", student_id: "st_1", amount: 1200, currency: "USD", status: "completed", method: "bank_transfer", created_at: daysAgo(10) },
  { id: "pay_3", student_id: "st_2", amount: 1400, currency: "USD", status: "pending", method: "online", created_at: daysAgo(5) },
];

export const seedCourses: Course[] = [
  { id: "c_1", name: "MSc Computer Science", provider: "University of Toronto", country: "Canada", level: "master", duration_months: 24, fee: 42000 },
  { id: "c_2", name: "BBA", provider: "UCL", country: "UK", level: "bachelor", duration_months: 36, fee: 32000 },
  { id: "c_3", name: "MBA", provider: "Melbourne Business School", country: "Australia", level: "master", duration_months: 18, fee: 58000 },
  { id: "c_4", name: "Diploma in Data Analytics", provider: "Seneca College", country: "Canada", level: "diploma", duration_months: 12, fee: 16000 },
  { id: "c_5", name: "MSc Mechanical Eng.", provider: "TU Munich", country: "Germany", level: "master", duration_months: 24, fee: 0 },
];

export const seedMigration: MigrationService[] = [
  { id: "mg_1", name: "Student Visa — Canada", country: "Canada", description: "Study permit processing", base_fee: 1200 },
  { id: "mg_2", name: "Tier 4 Visa — UK", country: "UK", description: "UK student visa package", base_fee: 1400 },
  { id: "mg_3", name: "Subclass 500 — Australia", country: "Australia", description: "Australia student visa", base_fee: 1500 },
];

export const seedStudentCourses: StudentCourse[] = [
  { id: "sc_1", student_id: "st_1", course_id: "c_1", status: "applied", enrolled_at: daysAgo(40) },
  { id: "sc_2", student_id: "st_1", migration_service_id: "mg_1", status: "applied", enrolled_at: daysAgo(40) },
  { id: "sc_3", student_id: "st_2", course_id: "c_2", status: "offer_received", enrolled_at: daysAgo(30) },
  { id: "sc_4", student_id: "st_2", migration_service_id: "mg_2", status: "applied", enrolled_at: daysAgo(30) },
  { id: "sc_5", student_id: "st_3", course_id: "c_3", status: "accepted", enrolled_at: daysAgo(20) },
  { id: "sc_6", student_id: "st_4", course_id: "c_4", status: "enquiry", enrolled_at: daysAgo(10) },
];

export const seedDocs: DocumentRecord[] = [
  { id: "d_1", student_id: "st_1", type: "passport", file_name: "aisha_passport.pdf", status: "verified", issued_on: "2020-01-10", expires_on: daysAhead(20), uploaded_at: daysAgo(40) },
  { id: "d_2", student_id: "st_1", type: "transcript", file_name: "aisha_transcript.pdf", status: "verified", uploaded_at: daysAgo(38) },
  { id: "d_3", student_id: "st_1", type: "ielts", file_name: "aisha_ielts.pdf", status: "pending", expires_on: daysAhead(300), uploaded_at: daysAgo(20) },
  { id: "d_4", student_id: "st_2", type: "passport", file_name: "jin_passport.pdf", status: "verified", expires_on: daysAhead(200), uploaded_at: daysAgo(30) },
  { id: "d_5", student_id: "st_2", type: "visa", file_name: "jin_visa.pdf", status: "pending", expires_on: daysAhead(60), uploaded_at: daysAgo(10) },
  { id: "d_6", student_id: "st_3", type: "passport", file_name: "noah_passport.pdf", status: "rejected", expires_on: daysAhead(5), uploaded_at: daysAgo(15), notes: "Poor scan quality" },
  { id: "d_7", student_id: "st_4", type: "offer_letter", file_name: "fatima_offer.pdf", status: "verified", uploaded_at: daysAgo(8) },
];

export const seedStudentProcess: StudentProcess[] = [
  { id: "sp_1", student_id: "st_1", service_id: "mg_1", stage_id: "ps_submitted", entered_at: daysAgo(10) },
  { id: "sp_2", student_id: "st_2", service_id: "mg_2", stage_id: "ps_vetting", entered_at: daysAgo(8) },
  { id: "sp_3", student_id: "st_3", service_id: "mg_3", stage_id: "ps_biometrics", entered_at: daysAgo(4) },
  { id: "sp_4", student_id: "st_4", service_id: "mg_1", stage_id: "ps_applied", entered_at: daysAgo(2) },
];

export const seedActivities: Activity[] = [
  { id: "a_1", lead_id: "ld_1", channel: "whatsapp", direction: "out", body: "Hi Priya, thanks for your interest in studying in Canada! When are you available for a 15-min call?", author_id: "tm_2", created_at: daysAgo(1) },
  { id: "a_2", lead_id: "ld_3", channel: "call", direction: "out", body: "Discussed Australia options; Lucia prefers Melbourne. Will share MBA brochure.", author_id: "tm_2", created_at: daysAgo(1) },
  { id: "a_3", lead_id: "ld_5", channel: "email", direction: "in", subject: "Re: USA program list", body: "Thanks — can you also include STEM programs?", created_at: daysAgo(3) },
  { id: "a_4", student_id: "st_1", channel: "whatsapp", direction: "in", body: "Got my IELTS result — 7.5 overall!", created_at: daysAgo(20) },
  { id: "a_5", student_id: "st_2", channel: "email", direction: "out", subject: "UCL offer letter", body: "Congrats Jin — conditional offer attached.", author_id: "tm_3", created_at: daysAgo(10) },
  { id: "a_6", student_id: "st_3", channel: "sms", direction: "out", body: "Biometrics appointment booked for next Tuesday 10:00.", author_id: "tm_2", created_at: daysAgo(4) },
  { id: "a_7", student_id: "st_4", channel: "note", direction: "out", body: "Financial docs pending from sponsor.", author_id: "tm_3", created_at: daysAgo(5) },
];

export const seedTasks: Task[] = [
  { id: "tk_1", title: "Call Priya Shah — intro", due_at: daysAhead(0), assigned_to: "tm_2", lead_id: "ld_1", done: false },
  { id: "tk_2", title: "Send UK program brochure to Omar", due_at: daysAhead(1), assigned_to: "tm_3", lead_id: "ld_2", done: false },
  { id: "tk_3", title: "Follow up on Aisha's passport renewal", due_at: daysAhead(2), assigned_to: "tm_2", student_id: "st_1", done: false },
  { id: "tk_4", title: "Review Jin's visa submission", due_at: daysAhead(-1), assigned_to: "tm_3", student_id: "st_2", done: false },
  { id: "tk_5", title: "Biometrics reminder — Noah", due_at: daysAhead(3), assigned_to: "tm_2", student_id: "st_3", done: true },
];

export const seedChannels: ChannelIntegration[] = [
  { id: "whatsapp", name: "WhatsApp Business API", connected: false },
  { id: "viber", name: "Viber Business", connected: false },
  { id: "twilio_sms", name: "Twilio SMS", connected: false },
  { id: "smtp_email", name: "SMTP Email", connected: false },
];
