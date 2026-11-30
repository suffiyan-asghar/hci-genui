import { useEffect, useRef } from "react";
import { emptyMetrics } from "../types/research";
import type {
  ModeMetrics,
  ParticipantRecord,
  StudyEvent,
} from "../types/research";
import type { Emotion } from "../types/study";

export function useStudyActivity(
  mode: Emotion,
  participant: ParticipantRecord,
  enabled = true,
) {
  const metrics = useRef(emptyMetrics());
  const initialized = useRef(false);
  if (!initialized.current) {
    participant.evaluations.forEach((e) => {
      metrics.current[e.mode] = structuredClone(e.metrics);
    });
    initialized.current = true;
  }
  const active = useRef<{ mode: Emotion; since: number } | null>(null);
  const accrue = () => {
    if (active.current) {
      const { mode: previous, since } = active.current;
      metrics.current[previous].activeSeconds += Math.max(
        0,
        (performance.now() - since) / 1000,
      );
      active.current.since = performance.now();
    }
  };
  useEffect(() => {
    if (enabled && !document.hidden)
      active.current = { mode, since: performance.now() };
    const visibility = () => {
      accrue();
      active.current =
        !enabled || document.hidden ? null : { mode, since: performance.now() };
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      accrue();
      active.current = null;
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [mode, enabled]);
  return {
    track: (event: StudyEvent) => {
      const counts = metrics.current[mode].counts;
      counts[event] = Math.min(100000, (counts[event] || 0) + 1);
    },
    snapshot: (): ModeMetrics => {
      accrue();
      return {
        activeSeconds: Math.min(
          604800,
          Math.round(metrics.current[mode].activeSeconds),
        ),
        counts: { ...metrics.current[mode].counts },
      };
    },
  };
}
