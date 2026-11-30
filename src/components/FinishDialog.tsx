import { useEffect, useRef, useState } from "react";
import { Check, Download, X } from "lucide-react";
import { EMOTIONS } from "../types/study";
import type { Emotion } from "../types/study";
import type { ParticipantRecord } from "../types/research";
import { downloadCsv, participantRows } from "../lib/research";

export default function FinishDialog({
  participant,
  onUpdate,
  onClose,
  onTryMode,
}: {
  participant: ParticipantRecord;
  onUpdate: (record: ParticipantRecord) => void;
  onClose: () => void;
  onTryMode: (mode: Emotion) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [preferred, setPreferred] = useState<Emotion | "">(
    participant.overallPreference,
  );
  const [reason, setReason] = useState(participant.preferenceReason);
  const [downloaded, setDownloaded] = useState(false);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  const count = participant.evaluations.length;
  return (
    <dialog
      ref={dialog}
      className="study-dialog finish-dialog"
      aria-labelledby="finish-title"
      onCancel={onClose}
    >
      <div className="dialog-top">
        <span>
          <Download size={17} />
          YOUR RESPONSE FILE
        </span>
        <button
          className="icon-button"
          aria-label="Close download"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      <h2 id="finish-title">
        {count === 3
          ? "One last thought, then you’re done."
          : "Your feedback, ready to share."}
      </h2>
      <p className="dialog-description">
        ERP <strong>{participant.erp}</strong> · {count} of 3 modes reviewed.
      </p>
      <div className="completion-list">
        {EMOTIONS.map((mode) => {
          const done = participant.evaluations.some((e) => e.mode === mode);
          return (
            <button key={mode} onClick={() => onTryMode(mode)}>
              <span className={done ? "complete-dot complete" : "complete-dot"}>
                {done && <Check size={12} />}
              </span>
              <span>{mode}</span>
              <small>{done ? "Feedback saved · edit" : "Try this mode"}</small>
            </button>
          );
        })}
      </div>
      {!count ? (
        <p className="export-warning">
          Try a mode and save its feedback first. Then this page will offer your
          CSV.
        </p>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const updated = {
              ...participant,
              overallPreference: preferred,
              preferenceReason: reason.trim(),
            };
            onUpdate(updated);
            downloadCsv(
              participantRows(updated),
              `emotive-${participant.erp}-${participant.sessionId.slice(0, 8)}.csv`,
            );
            setDownloaded(true);
          }}
        >
          <label className="field-label">
            Which mode would you choose overall?{" "}
            {count < 3 && (
              <span className="optional-label">
                Optional until you try all 3
              </span>
            )}
            <select
              required={count === 3}
              value={preferred}
              onChange={(event) => {
                setPreferred(event.target.value as Emotion);
                setDownloaded(false);
              }}
            >
              <option value="" disabled>
                Choose your overall preference
              </option>
              {EMOTIONS.map((mode) => (
                <option key={mode}>{mode}</option>
              ))}
            </select>
          </label>
          <label className="field-label">
            What made you choose it?{" "}
            <span className="optional-label">Optional</span>
            <textarea
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setDownloaded(false);
              }}
              maxLength={1000}
              rows={2}
              placeholder="A feature, a feeling, or an interaction that made the difference…"
            />
          </label>
          {count < 3 && (
            <p className="export-warning">
              This file will contain {count} reviewed{" "}
              {count === 1 ? "mode" : "modes"}. You can finish the others and
              download an updated file later.
            </p>
          )}
          <button type="submit" className="primary-button download-response">
            <Download size={17} />
            {downloaded ? "Download CSV again" : "Download my response CSV"}
          </button>
          {downloaded && (
            <div className="download-success" role="status">
              <Check size={19} />
              <div>
                <strong>Your download has started.</strong>
                <p>
                  Send the downloaded CSV to your researcher using the method
                  they gave you. Downloading does not send it automatically.
                </p>
              </div>
            </div>
          )}
        </form>
      )}
      <p className="file-privacy">
        Your file includes your ERP, reported feelings, ratings, comments,
        active time, and interaction counts. It does not include chat messages.
      </p>
    </dialog>
  );
}
