import { EMOTIONS } from "../types/study";
import type { Emotion } from "../types/study";
import { STUDY_EVENTS, STUDY_VERSION } from "../types/research";
import type {
  Evaluation,
  ExportRow,
  ParticipantRecord,
  ModeMetrics,
} from "../types/research";

export const STORAGE_KEY = "emotive-participant-responses-v1";
export const SESSION_KEY = "emotive-current-participant-v1";
export const normalizeErp = (value: string) => value.trim().toUpperCase();
export const validErp = (value: string) =>
  /^[A-Z0-9][A-Z0-9-]{2,23}$/.test(value);
const isEmotion = (value: unknown): value is Emotion =>
  EMOTIONS.includes(value as Emotion);
const text = (value: unknown, max: number) =>
  typeof value === "string" && value.length <= max;
const validDate = (value: unknown) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}T/.test(value) &&
  Number.isFinite(Date.parse(value));
const validId = (value: unknown) =>
  typeof value === "string" && /^[a-zA-Z0-9:-]{3,100}$/.test(value);
const features = [
  "one_step",
  "smaller_action",
  "full_plan",
  "roadmap",
  "examples",
  "plain_language",
  "understanding_check",
  "idea_cards",
  "surprise",
  "saved_ideas",
  "none",
  "other",
];
export function validMetrics(value: unknown): value is ModeMetrics {
  if (!value || typeof value !== "object") return false;
  const m = value as ModeMetrics;
  return (
    Number.isInteger(m.activeSeconds) &&
    m.activeSeconds >= 0 &&
    m.activeSeconds <= 604800 &&
    !!m.counts &&
    typeof m.counts === "object" &&
    !Array.isArray(m.counts) &&
    Object.entries(m.counts).every(
      ([key, value]) =>
        STUDY_EVENTS.includes(key as (typeof STUDY_EVENTS)[number]) &&
        Number.isInteger(value) &&
        value >= 0 &&
        value <= 100000,
    )
  );
}
export function validEvaluation(value: unknown): value is Evaluation {
  if (!value || typeof value !== "object") return false;
  const e = value as Evaluation;
  return (
    validId(e.id) &&
    isEmotion(e.mode) &&
    [...EMOTIONS, "Neutral", "Other"].includes(e.reportedEmotion) &&
    [e.ease, e.clarity, e.comfort, e.fit].every(
      (rating) => Number.isInteger(rating) && rating >= 1 && rating <= 5,
    ) &&
    ["completed", "partly", "not_completed", "exploring"].includes(e.outcome) &&
    features.includes(e.helpfulFeature) &&
    text(e.comment, 2000) &&
    e.comment.trim().length >= 3 &&
    text(e.friction, 1000) &&
    validMetrics(e.metrics) &&
    validDate(e.submittedAt)
  );
}
export function validParticipant(value: unknown): value is ParticipantRecord {
  if (!value || typeof value !== "object") return false;
  const p = value as ParticipantRecord;
  return (
    p.version === STUDY_VERSION &&
    typeof p.erp === "string" &&
    p.erp === normalizeErp(p.erp) &&
    validErp(p.erp) &&
    validId(p.sessionId) &&
    validDate(p.consentAt) &&
    Array.isArray(p.modeOrder) &&
    p.modeOrder.length >= 1 &&
    p.modeOrder.length <= 3 &&
    p.modeOrder.every(isEmotion) &&
    new Set(p.modeOrder).size === p.modeOrder.length &&
    Array.isArray(p.evaluations) &&
    p.evaluations.length <= 3 &&
    p.evaluations.every(validEvaluation) &&
    new Set(p.evaluations.map((e) => e.mode)).size === p.evaluations.length &&
    p.evaluations.every((e) => e.id === `${p.sessionId}:${e.mode}`) &&
    p.evaluations.every((e) => p.modeOrder.includes(e.mode)) &&
    (p.overallPreference === "" || isEmotion(p.overallPreference)) &&
    text(p.preferenceReason, 1000)
  );
}
export function readParticipants(): {
  records: ParticipantRecord[];
  error: string;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { records: [], error: "" };
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data) || !data.every(validParticipant))
      throw new Error();
    return { records: data, error: "" };
  } catch {
    return {
      records: [],
      error:
        "Saved responses could not be loaded. Keep this tab open and download your CSV before leaving.",
    };
  }
}
export function participantRows(record: ParticipantRecord): ExportRow[] {
  const exportedAt = new Date().toISOString();
  return record.evaluations.map((evaluation) => ({
    ...evaluation,
    exportedAt,
    version: record.version,
    erp: record.erp,
    sessionId: record.sessionId,
    consentAt: record.consentAt,
    modeOrder: [...record.modeOrder],
    overallPreference: record.overallPreference,
    preferenceReason: record.preferenceReason,
  }));
}
export const CSV_HEADERS = [
  "study_version",
  "response_id",
  "erp",
  "session_id",
  "consent_at",
  "mode_order",
  "tested_mode",
  "reported_emotion",
  "ease_1_5",
  "clarity_1_5",
  "comfort_1_5",
  "emotion_fit_1_5",
  "task_outcome",
  "most_helpful_feature",
  "feedback",
  "friction",
  "active_seconds",
  ...STUDY_EVENTS.map((event) => `count_${event}`),
  "overall_preferred_mode",
  "preference_reason",
  "submitted_at",
  "exported_at",
];

// Quote multiline fields and neutralize spreadsheet formulas. The parser reverses
// only this exact protection so importing and exporting does not accumulate prefixes.
const protectCell = (value: string) =>
  /^\s*[=+@\-\t\r]/.test(value) || value.startsWith("'") ? "'" + value : value;
const unprotectCell = (value: string) =>
  value.startsWith("'") &&
  (/^\s*[=+@\-\t\r]/.test(value.slice(1)) || value.startsWith("''"))
    ? value.slice(1)
    : value;
export function rowsToCsv(rows: ExportRow[]): string {
  const data = rows.map((row) =>
    [
      row.version,
      row.id,
      row.erp,
      row.sessionId,
      row.consentAt,
      row.modeOrder.join(" > "),
      row.mode,
      row.reportedEmotion,
      row.ease,
      row.clarity,
      row.comfort,
      row.fit,
      row.outcome,
      row.helpfulFeature,
      row.comment,
      row.friction,
      row.metrics.activeSeconds,
      ...STUDY_EVENTS.map((event) => row.metrics.counts[event] || 0),
      row.overallPreference,
      row.preferenceReason,
      row.submittedAt,
      row.exportedAt,
    ].map(String),
  );
  return (
    "\uFEFF" +
    [CSV_HEADERS, ...data]
      .map((row) =>
        row
          .map((cell) => `"${protectCell(cell).replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\r\n")
  );
}
export function parseCsv(input: string): string[][] {
  const source = input.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  let closed = false;
  const addCell = () => {
    row.push(unprotectCell(cell));
    cell = "";
    closed = false;
  };
  const addRow = () => {
    addCell();
    if (row.some((value) => value !== "")) rows.push(row);
    row = [];
  };
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
        closed = true;
      } else cell += char;
    } else if (char === '"') {
      if (cell || closed) throw new Error("Invalid CSV quote.");
      quoted = true;
    } else if (char === ",") addCell();
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i++;
      addRow();
    } else {
      if (closed) throw new Error("Unexpected text after a quoted field.");
      cell += char;
    }
  }
  if (quoted) throw new Error("An unfinished quoted field was found.");
  if (cell || row.length || closed) addRow();
  return rows;
}
export function csvToRows(input: string): ExportRow[] {
  if (input.length > 5_000_000)
    throw new Error("The file is too large (maximum 5 MB).");
  const [headers, ...lines] = parseCsv(input);
  if (
    !headers ||
    headers.length !== CSV_HEADERS.length ||
    headers.some((value, i) => value !== CSV_HEADERS[i])
  )
    throw new Error(
      "This is not an Emotive response CSV. Use files downloaded from this study.",
    );
  if (!lines.length) throw new Error("This CSV contains no responses.");
  return lines.map((line, i) => {
    if (line.length !== headers.length)
      throw new Error(`Row ${i + 2} has an unexpected number of columns.`);
    const values = Object.fromEntries(headers.map((key, j) => [key, line[j]]));
    const row: ExportRow = {
      version: values.study_version as ExportRow["version"],
      id: values.response_id,
      erp: values.erp,
      sessionId: values.session_id,
      consentAt: values.consent_at,
      modeOrder: values.mode_order
        ? (values.mode_order.split(" > ") as Emotion[])
        : [],
      mode: values.tested_mode as Emotion,
      reportedEmotion: values.reported_emotion as ExportRow["reportedEmotion"],
      ease: Number(values.ease_1_5),
      clarity: Number(values.clarity_1_5),
      comfort: Number(values.comfort_1_5),
      fit: Number(values.emotion_fit_1_5),
      outcome: values.task_outcome as ExportRow["outcome"],
      helpfulFeature: values.most_helpful_feature,
      comment: values.feedback,
      friction: values.friction,
      metrics: {
        activeSeconds: Number(values.active_seconds),
        counts: Object.fromEntries(
          STUDY_EVENTS.map((event) => [
            event,
            Number(values[`count_${event}`]),
          ]),
        ),
      },
      overallPreference: values.overall_preferred_mode as Emotion | "",
      preferenceReason: values.preference_reason,
      submittedAt: values.submitted_at,
      exportedAt: values.exported_at,
    };
    if (
      line.some((value) => value.length > 5000) ||
      !validDate(row.exportedAt) ||
      !validParticipant({ ...row, evaluations: [row] }) ||
      !validEvaluation(row)
    )
      throw new Error(
        `Row ${i + 2} contains invalid or incomplete study data.`,
      );
    return row;
  });
}
export function mergeRows(existing: ExportRow[], incoming: ExportRow[]) {
  const map = new Map<string, ExportRow>();
  let duplicates = 0;
  for (const row of [...existing, ...incoming]) {
    const previous = map.get(row.id);
    if (previous) duplicates++;
    if (
      !previous ||
      Date.parse(row.submittedAt) > Date.parse(previous.submittedAt) ||
      (Date.parse(row.submittedAt) === Date.parse(previous.submittedAt) &&
        Date.parse(row.exportedAt) >= Date.parse(previous.exportedAt))
    )
      map.set(row.id, row);
  }
  return {
    rows: [...map.values()].sort(
      (a, b) =>
        a.erp.localeCompare(b.erp) ||
        a.sessionId.localeCompare(b.sessionId) ||
        EMOTIONS.indexOf(a.mode) - EMOTIONS.indexOf(b.mode),
    ),
    duplicates,
  };
}
export function downloadCsv(rows: ExportRow[], filename: string) {
  const url = URL.createObjectURL(
    new Blob([rowsToCsv(rows)], { type: "text/csv;charset=utf-8;" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
