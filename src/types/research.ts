import type { Emotion } from "./study";

export const STUDY_VERSION = "emotive-hci-v1" as const;
export const STUDY_EVENTS = [
  "prompt_sent",
  "smaller_step",
  "step_completed",
  "full_plan_opened",
  "example_opened",
  "plain_language_toggled",
  "needs_help",
  "understood_step",
  "idea_explored",
  "idea_saved",
  "surprise_used",
  "history_opened",
] as const;
export type StudyEvent = (typeof STUDY_EVENTS)[number];
export type ReportedEmotion = Emotion | "Neutral" | "Other";
export interface ModeMetrics {
  activeSeconds: number;
  counts: Partial<Record<StudyEvent, number>>;
}
export type Metrics = Record<Emotion, ModeMetrics>;
export interface Evaluation {
  id: string;
  mode: Emotion;
  reportedEmotion: ReportedEmotion;
  ease: number;
  clarity: number;
  comfort: number;
  fit: number;
  outcome: "completed" | "partly" | "not_completed" | "exploring";
  helpfulFeature: string;
  comment: string;
  friction: string;
  metrics: ModeMetrics;
  submittedAt: string;
}
export interface ParticipantRecord {
  version: typeof STUDY_VERSION;
  erp: string;
  sessionId: string;
  consentAt: string;
  modeOrder: Emotion[];
  evaluations: Evaluation[];
  overallPreference: Emotion | "";
  preferenceReason: string;
}
export interface ExportRow extends Evaluation {
  exportedAt: string;
  version: typeof STUDY_VERSION;
  erp: string;
  sessionId: string;
  consentAt: string;
  modeOrder: Emotion[];
  overallPreference: Emotion | "";
  preferenceReason: string;
}
export const emptyMetrics = (): Metrics => ({
  Stressed: { activeSeconds: 0, counts: {} },
  Confused: { activeSeconds: 0, counts: {} },
  Happy: { activeSeconds: 0, counts: {} },
});
