import { describe, expect, it } from "vitest";
import {
  CSV_HEADERS,
  csvToRows,
  mergeRows,
  normalizeErp,
  parseCsv,
  participantRows,
  rowsToCsv,
  validParticipant,
} from "./research";
import { STUDY_VERSION } from "../types/research";
import type { ParticipantRecord } from "../types/research";

const sample = (): ParticipantRecord => ({
  version: STUDY_VERSION,
  erp: "001234",
  sessionId: "12345678-abcd-1234-abcd-123456789abc",
  consentAt: "2026-11-30T12:00:00.000Z",
  modeOrder: ["Stressed", "Happy"],
  overallPreference: "Happy",
  preferenceReason: "The idea choices helped.",
  evaluations: [
    {
      id: "12345678-abcd-1234-abcd-123456789abc:Stressed",
      mode: "Stressed",
      reportedEmotion: "Confused",
      ease: 4,
      clarity: 3,
      comfort: 5,
      fit: 2,
      outcome: "partly",
      helpfulFeature: "smaller_action",
      comment: 'I liked "one step", but needed\nan example.',
      friction: "",
      metrics: {
        activeSeconds: 62,
        counts: { prompt_sent: 2, smaller_step: 1 },
      },
      submittedAt: "2026-11-30T12:05:00.000Z",
    },
  ],
});

describe("participant records", () => {
  it("validates consent, ERP, ratings and stable response identity", () => {
    const record = sample();
    expect(validParticipant(record)).toBe(true);
    expect(normalizeErp(" p12345 ")).toBe("P12345");
    expect(validParticipant({ ...record, consentAt: "" })).toBe(false);
    expect(
      validParticipant({
        ...record,
        evaluations: [{ ...record.evaluations[0], ease: 6 }],
      }),
    ).toBe(false);
    expect(
      validParticipant({
        ...record,
        evaluations: [
          { ...record.evaluations[0], id: "another-session:Stressed" },
        ],
      }),
    ).toBe(false);
    expect(
      validParticipant({
        ...record,
        evaluations: [...record.evaluations, ...record.evaluations],
      }),
    ).toBe(false);
  });
  it("excludes chat text and includes counts, reported emotion and overall preference", () => {
    const row = participantRows(sample())[0];
    const headers = parseCsv(rowsToCsv([row]))[0];
    expect(headers).toEqual(CSV_HEADERS);
    expect(headers).not.toContain("prompt");
    expect(headers).not.toContain("chat");
    expect(row.reportedEmotion).toBe("Confused");
    expect(row.mode).toBe("Stressed");
    expect(row.metrics.counts.smaller_step).toBe(1);
    expect(row.overallPreference).toBe("Happy");
  });
});
describe("CSV round trips", () => {
  it("preserves leading-zero ERP, unicode, quotes, commas and multiline comments", () => {
    const rows = participantRows(sample());
    rows[0].friction = "“Too much”, they said.\r\nThen tried again.";
    const parsed = csvToRows(rowsToCsv(rows));
    expect(parsed[0].erp).toBe("001234");
    expect(parsed[0].comment).toBe(rows[0].comment);
    expect(parsed[0].friction).toBe(rows[0].friction);
    expect(parsed[0].metrics.counts.prompt_sent).toBe(2);
  });
  it.each([
    "=SUM(1,2)",
    "  @malicious",
    "+1+1",
    "-formula",
    "'An opening quote",
    "''Two quotes",
  ])(
    "protects formulas and leading quotes without changing content: %s",
    (comment) => {
      const rows = participantRows(sample());
      rows[0].comment = comment;
      const csv = rowsToCsv(rows);
      expect(csvToRows(csv)[0].comment).toBe(comment);
      if (/^[=+@-]/.test(comment)) expect(csv).toContain(`"'${comment}`);
      expect(csvToRows(rowsToCsv(csvToRows(csv)))[0].comment).toBe(comment);
    },
  );
  it("rejects malformed, unrelated, empty, oversize and invalid CSVs", () => {
    expect(() => csvToRows("erp,feedback\n1,hello")).toThrow("not an Emotive");
    expect(() => parseCsv('"unfinished')).toThrow();
    expect(() => parseCsv('"closed"garbage')).toThrow();
    expect(() => csvToRows(rowsToCsv([]))).toThrow("no responses");
    expect(() => csvToRows("a".repeat(5_000_001))).toThrow("too large");
    const rows = participantRows(sample());
    rows[0].ease = 9;
    expect(() => csvToRows(rowsToCsv(rows))).toThrow("invalid");
  });
});
describe("combining participant downloads", () => {
  it("keeps the most recent response and most recent export independently of import order", () => {
    const old = participantRows(sample())[0];
    old.exportedAt = "2026-11-30T13:00:00.000Z";
    const updated = {
      ...old,
      comment: "Updated my feedback.",
      submittedAt: "2026-11-30T14:00:00.000Z",
      exportedAt: "2026-11-30T14:01:00.000Z",
    };
    const result = mergeRows([updated], [old]);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].comment).toBe(updated.comment);
    expect(result.duplicates).toBe(1);
    const final = {
      ...updated,
      overallPreference: "Confused" as const,
      exportedAt: "2026-11-30T15:00:00.000Z",
    };
    expect(mergeRows([final], [updated]).rows[0].overallPreference).toBe(
      "Confused",
    );
  });
  it("preserves another participant and a genuinely separate session for the same ERP", () => {
    const row = participantRows(sample())[0];
    const another = {
      ...row,
      erp: "P22222",
      sessionId: "another-session",
      id: "another-session:Stressed",
    };
    const repeat = {
      ...row,
      sessionId: "repeat-session",
      id: "repeat-session:Stressed",
    };
    expect(mergeRows([row], [another, repeat]).rows).toHaveLength(3);
  });
});
