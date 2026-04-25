import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Activity, ChannelIntegration, Course, DocumentRecord, Lead, LeadSource,
  MigrationService, PipelineStage, ProcessStage, Student, StudentCourse,
  StudentProcess, Task, TeamMember, ID, Payment,
} from "./types";
import {
  seedActivities, seedChannels, seedCourses, seedDocs, seedLeads, seedMigration,
  seedPayments, seedPipeline, seedProcessStages, seedSources, seedStudentCourses, seedStudentProcess,
  seedStudents, seedTasks, seedTeam,
} from "./seed";

const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`;

interface State {
  team: TeamMember[];
  sources: LeadSource[];
  pipeline: PipelineStage[];
  processStages: ProcessStage[];
  leads: Lead[];
  students: Student[];
  courses: Course[];
  migration: MigrationService[];
  studentCourses: StudentCourse[];
  documents: DocumentRecord[];
  studentProcess: StudentProcess[];
  activities: Activity[];
  tasks: Task[];
  channels: ChannelIntegration[];
  payments: Payment[];

  // actions
  addLead: (l: Omit<Lead, "id" | "created_at">) => Lead;
  updateLead: (id: ID, patch: Partial<Lead>) => void;
  setLeadStage: (id: ID, stage_id: ID) => void;
  deleteLead: (id: ID) => void;
  convertLead: (id: ID, extra?: Partial<Student>) => Student;

  addStudent: (s: Omit<Student, "id" | "converted_at">) => Student;
  updateStudent: (id: ID, patch: Partial<Student>) => void;

  addDocument: (d: Omit<DocumentRecord, "id" | "uploaded_at">) => DocumentRecord;
  updateDocument: (id: ID, patch: Partial<DocumentRecord>) => void;
  deleteDocument: (id: ID) => void;

  addStudentCourse: (sc: Omit<StudentCourse, "id" | "enrolled_at">) => StudentCourse;
  updateStudentCourse: (id: ID, patch: Partial<StudentCourse>) => void;

  setProcessStage: (student_id: ID, service_id: ID, stage_id: ID) => void;

  addActivity: (a: Omit<Activity, "id" | "created_at">) => Activity;

  addPayment: (p: Omit<Payment, "id" | "created_at">) => Payment;

  addTask: (t: Omit<Task, "id">) => Task;
  toggleTask: (id: ID) => void;

  addTeam: (t: Omit<TeamMember, "id">) => TeamMember;
  updateTeam: (id: ID, patch: Partial<TeamMember>) => void;
  deleteTeam: (id: ID) => void;

  addSource: (s: Omit<LeadSource, "id">) => LeadSource;
  toggleSource: (id: ID) => void;

  updatePipeline: (stages: PipelineStage[]) => void;

  toggleChannel: (id: ChannelIntegration["id"]) => void;

  resetSeed: () => void;
}

const initial = {
  team: seedTeam,
  sources: seedSources,
  pipeline: seedPipeline,
  processStages: seedProcessStages,
  leads: seedLeads,
  students: seedStudents,
  courses: seedCourses,
  migration: seedMigration,
  studentCourses: seedStudentCourses,
  documents: seedDocs,
  studentProcess: seedStudentProcess,
  activities: seedActivities,
  tasks: seedTasks,
  channels: seedChannels,
  payments: seedPayments,
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial,

      addLead: (l) => {
        const lead: Lead = { ...l, id: uid("ld"), created_at: new Date().toISOString() };
        set((s) => ({ leads: [lead, ...s.leads] }));
        return lead;
      },
      updateLead: (id, patch) =>
        set((s) => ({ leads: s.leads.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
      setLeadStage: (id, stage_id) =>
        set((s) => ({ leads: s.leads.map((l) => (l.id === id ? { ...l, stage_id } : l)) })),
      deleteLead: (id) => set((s) => ({ leads: s.leads.filter((l) => l.id !== id) })),

      convertLead: (id, extra) => {
        const lead = get().leads.find((l) => l.id === id)!;
        const won = get().pipeline.find((p) => p.terminal === "won");
        const student: Student = {
          id: uid("st"),
          lead_id: lead.id,
          full_name: lead.full_name,
          email: lead.email,
          phone: lead.phone,
          converted_at: new Date().toISOString(),
          assigned_to: lead.assigned_to || [],
          ...extra,
        };
        set((s) => ({
          students: [student, ...s.students],
          leads: s.leads.map((l) => (l.id === id && won ? { ...l, stage_id: won.id } : l)),
        }));
        return student;
      },

      addStudent: (s) => {
        const student: Student = { ...s, id: uid("st"), converted_at: new Date().toISOString() };
        set((st) => ({ students: [student, ...st.students] }));
        return student;
      },
      updateStudent: (id, patch) =>
        set((s) => ({ students: s.students.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),

      addDocument: (d) => {
        const doc: DocumentRecord = { ...d, id: uid("d"), uploaded_at: new Date().toISOString() };
        set((s) => ({ documents: [doc, ...s.documents] }));
        return doc;
      },
      updateDocument: (id, patch) =>
        set((s) => ({ documents: s.documents.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
      deleteDocument: (id) => set((s) => ({ documents: s.documents.filter((d) => d.id !== id) })),

      addStudentCourse: (sc) => {
        const row: StudentCourse = { ...sc, id: uid("sc"), enrolled_at: new Date().toISOString() };
        set((s) => ({ studentCourses: [row, ...s.studentCourses] }));
        return row;
      },
      updateStudentCourse: (id, patch) =>
        set((s) => ({ studentCourses: s.studentCourses.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),

      setProcessStage: (student_id, service_id, stage_id) =>
        set((s) => {
          const existing = s.studentProcess.find(
            (sp) => sp.student_id === student_id && sp.service_id === service_id,
          );
          if (existing) {
            return {
              studentProcess: s.studentProcess.map((sp) =>
                sp.id === existing.id ? { ...sp, stage_id, entered_at: new Date().toISOString() } : sp,
              ),
            };
          }
          return {
            studentProcess: [
              ...s.studentProcess,
              { id: uid("sp"), student_id, service_id, stage_id, entered_at: new Date().toISOString() },
            ],
          };
        }),

      addActivity: (a) => {
        const act: Activity = { ...a, id: uid("a"), created_at: new Date().toISOString() };
        set((s) => ({
          activities: [act, ...s.activities],
          leads: a.lead_id
            ? s.leads.map((l) => (l.id === a.lead_id ? { ...l, last_activity_at: act.created_at } : l))
            : s.leads,
        }));
        return act;
      },

      addPayment: (p) => {
        const pay: Payment = { ...p, id: uid("pay"), created_at: new Date().toISOString() };
        set((s) => ({ payments: [pay, ...s.payments] }));
        return pay;
      },

      addTask: (t) => {
        const task: Task = { ...t, id: uid("tk") };
        set((s) => ({ tasks: [task, ...s.tasks] }));
        return task;
      },
      toggleTask: (id) =>
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),

      addTeam: (t) => {
        const m: TeamMember = { ...t, id: uid("tm") };
        set((s) => ({ team: [...s.team, m] }));
        return m;
      },
      updateTeam: (id, patch) =>
        set((s) => ({ team: s.team.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),
      deleteTeam: (id) => set((s) => ({ team: s.team.filter((m) => m.id !== id) })),

      addSource: (s) => {
        const src: LeadSource = { ...s, id: uid("src") };
        set((st) => ({ sources: [...st.sources, src] }));
        return src;
      },
      toggleSource: (id) =>
        set((s) => ({ sources: s.sources.map((x) => (x.id === id ? { ...x, connected: !x.connected } : x)) })),

      updatePipeline: (stages) => set({ pipeline: stages }),

      toggleChannel: (id) =>
        set((s) => ({ channels: s.channels.map((c) => (c.id === id ? { ...c, connected: !c.connected } : c)) })),

      resetSeed: () => set({ ...initial }),
    }),
    { name: "crm-store-v1" },
  ),
);
