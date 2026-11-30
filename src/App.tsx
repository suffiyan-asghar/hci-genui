import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Check,
  ClipboardCheck,
  Download,
  LogOut,
} from "lucide-react";
import AdaptiveChat from "./components/AdaptiveChat";
import ParticipantLogin from "./components/ParticipantLogin";
import FeedbackDialog from "./components/FeedbackDialog";
import FinishDialog from "./components/FinishDialog";
import ResearcherPanel from "./components/ResearcherPanel";
import { EMOTIONS } from "./types/study";
import type { Emotion } from "./types/study";
import { STUDY_VERSION } from "./types/research";
import type {
  Evaluation,
  ModeMetrics,
  ParticipantRecord,
} from "./types/research";
import { readParticipants, SESSION_KEY, STORAGE_KEY } from "./lib/research";
import { useStudyActivity } from "./hooks/useStudyActivity";

function StudySession({
  participant,
  onUpdate,
  onLogout,
}: {
  participant: ParticipantRecord;
  onUpdate: (record: ParticipantRecord) => void;
  onLogout: () => void;
}) {
  const [mode, setMode] = useState<Emotion>("Stressed");
  const [feedbackMetrics, setFeedbackMetrics] = useState<ModeMetrics | null>(
    null,
  );
  const [finishOpen, setFinishOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const [feedbackReturn, setFeedbackReturn] = useState(false);
  const feedbackButton = useRef<HTMLButtonElement>(null);
  const activity = useStudyActivity(
    mode,
    participant,
    !feedbackMetrics && !finishOpen,
  );
  const closeFeedback = () => {
    setFeedbackMetrics(null);
    requestAnimationFrame(() => feedbackButton.current?.focus());
  };
  const selectMode = (next: Emotion) => {
    setMode(next);
    setSavedNotice("");
    if (!participant.modeOrder.includes(next))
      onUpdate({ ...participant, modeOrder: [...participant.modeOrder, next] });
  };
  const save = (evaluation: Evaluation) => {
    const evaluations = [
      ...participant.evaluations.filter((e) => e.mode !== mode),
      evaluation,
    ];
    onUpdate({ ...participant, evaluations });
    closeFeedback();
    setSavedNotice(`${mode} feedback saved on this device.`);
    if (evaluations.length === 3) setFinishOpen(true);
  };
  useEffect(() => {
    if (feedbackReturn) {
      setFeedbackMetrics(activity.snapshot());
      setFeedbackReturn(false);
    }
  }, [feedbackReturn, activity]);
  return (
    <div className={`app-shell mode-app mode-${mode.toLowerCase()}`}>
      <header className="mode-header study-header">
        <a href="./" className="brand" aria-label="Emotive home">
          <span className="brand-symbol">
            <AudioLines size={22} />
          </span>
          emotive
        </a>
        <div className="study-header-controls">
          <span className="erp-tag">
            ERP <strong title={participant.erp}>{participant.erp}</strong>
          </span>
          <label className="mode-picker">
            Mode
            <select
              aria-label="Mode"
              value={mode}
              onChange={(event) => selectMode(event.target.value as Emotion)}
            >
              {EMOTIONS.map((emotion) => (
                <option key={emotion}>{emotion}</option>
              ))}
            </select>
          </label>
          <button
            className="study-header-logout"
            onClick={onLogout}
            aria-label="Sign out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </header>
      <section className="participant-progress" aria-label="Study progress">
        <div className="mode-completion">
          {EMOTIONS.map((emotion) => {
            const done = participant.evaluations.some(
              (e) => e.mode === emotion,
            );
            return (
              <button
                key={emotion}
                aria-label={`Review ${emotion} mode${done ? ", feedback saved" : ""}`}
                onClick={() => selectMode(emotion)}
              >
                <span className={`complete-dot ${done ? "complete" : ""}`}>
                  {done && <Check size={10} />}
                </span>
                <span>{emotion}</span>
              </button>
            );
          })}
          <span className="completion-count">
            {participant.evaluations.length}/3 reviewed
          </span>
        </div>
        <div className="study-progress-actions">
          <button
            ref={feedbackButton}
            className="feedback-button"
            onClick={() => {
              setSavedNotice("");
              setFeedbackMetrics(activity.snapshot());
            }}
          >
            <ClipboardCheck size={15} />
            {participant.evaluations.some((e) => e.mode === mode)
              ? "Edit mode feedback"
              : "Give mode feedback"}
          </button>
          <button className="finish-button" onClick={() => setFinishOpen(true)}>
            <Download size={14} />
            Finish & download
          </button>
        </div>
      </section>
      {savedNotice && (
        <div className="saved-feedback-notice" role="status">
          <Check size={14} />
          {savedNotice}
          <button onClick={() => setFinishOpen(true)}>Download your CSV</button>
        </div>
      )}
      <AdaptiveChat mode={mode} onActivity={activity.track} />
      {feedbackMetrics && (
        <FeedbackDialog
          mode={mode}
          existing={participant.evaluations.find((e) => e.mode === mode)}
          metrics={feedbackMetrics}
          sessionId={participant.sessionId}
          onClose={closeFeedback}
          onSave={save}
        />
      )}
      {finishOpen && (
        <FinishDialog
          participant={participant}
          onUpdate={onUpdate}
          onClose={() => setFinishOpen(false)}
          onTryMode={(next) => {
            setFinishOpen(false);
            selectMode(next);
            setFeedbackReturn(
              participant.evaluations.some((e) => e.mode === next),
            );
          }}
        />
      )}
    </div>
  );
}

function ParticipantApp() {
  const [initial] = useState(readParticipants);
  const [records, setRecords] = useState(initial.records);
  const [storageError, setStorageError] = useState(initial.error);
  const [erp, setErp] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) || "";
    } catch {
      return "";
    }
  });
  const [changed, setChanged] = useState(false);
  useEffect(() => {
    if (!changed || storageError) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      setStorageError(
        "Browser storage is unavailable. Keep this tab open and download your CSV before leaving.",
      );
    }
  }, [records, changed, storageError]);
  const participant = records.find((record) => record.erp === erp);
  const update = (record: ParticipantRecord) => {
    setRecords((previous) => [
      ...previous.filter((p) => p.erp !== record.erp),
      record,
    ]);
    setChanged(true);
  };
  const login = (nextErp: string) => {
    if (!records.some((record) => record.erp === nextErp))
      update({
        version: STUDY_VERSION,
        erp: nextErp,
        sessionId: crypto.randomUUID(),
        consentAt: new Date().toISOString(),
        modeOrder: ["Stressed"],
        evaluations: [],
        overallPreference: "",
        preferenceReason: "",
      });
    setErp(nextErp);
    try {
      sessionStorage.setItem(SESSION_KEY, nextErp);
    } catch {
      /* The current tab can continue without session storage. */
    }
  };
  return (
    <>
      {storageError && (
        <div className="storage-warning" role="alert">
          {storageError}
        </div>
      )}
      {participant ? (
        <StudySession
          key={participant.sessionId}
          participant={participant}
          onUpdate={update}
          onLogout={() => {
            setErp("");
            try {
              sessionStorage.removeItem(SESSION_KEY);
            } catch {
              /* Sign-out still works for the current tab. */
            }
          }}
        />
      ) : (
        <ParticipantLogin onLogin={login} />
      )}
    </>
  );
}

export default function App() {
  return window.location.pathname.replace(/\/$/, "") === "/researcher" ? (
    <ResearcherPanel />
  ) : (
    <ParticipantApp />
  );
}
