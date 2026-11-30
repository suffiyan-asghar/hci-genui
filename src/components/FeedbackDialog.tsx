import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ClipboardCheck, X } from "lucide-react";
import { EMOTIONS } from "../types/study";
import type { Emotion } from "../types/study";
import type {
  Evaluation,
  ModeMetrics,
  ReportedEmotion,
} from "../types/research";

const featureOptions: Record<Emotion, [string, string][]> = {
  Stressed: [
    ["one_step", "One step at a time"],
    ["smaller_action", "Make this smaller"],
    ["full_plan", "Optional full plan"],
  ],
  Confused: [
    ["roadmap", "Step navigator"],
    ["examples", "Explanation / example views"],
    ["plain_language", "Plain-language option"],
    ["understanding_check", "Understanding checks"],
  ],
  Happy: [
    ["idea_cards", "Branching idea cards"],
    ["surprise", "Surprise me"],
    ["saved_ideas", "Saved-ideas collection"],
  ],
};
const questions = [
  {
    key: "ease",
    title: "It was easy to use this interface.",
    low: "Strongly disagree",
    high: "Strongly agree",
  },
  {
    key: "clarity",
    title: "I understood what to do next.",
    low: "Strongly disagree",
    high: "Strongly agree",
  },
  {
    key: "comfort",
    title: "The amount of information felt comfortable.",
    low: "Strongly disagree",
    high: "Strongly agree",
  },
  {
    key: "fit",
    title: "This interface suited how I was feeling.",
    low: "Strongly disagree",
    high: "Strongly agree",
  },
] as const;
interface Props {
  mode: Emotion;
  existing?: Evaluation;
  metrics: ModeMetrics;
  sessionId: string;
  onClose: () => void;
  onSave: (evaluation: Evaluation) => void;
}
export default function FeedbackDialog({
  mode,
  existing,
  metrics,
  sessionId,
  onClose,
  onSave,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [emotion, setEmotion] = useState<ReportedEmotion | "">(
    existing?.reportedEmotion || "",
  );
  const [ratings, setRatings] = useState({
    ease: existing?.ease || 0,
    clarity: existing?.clarity || 0,
    comfort: existing?.comfort || 0,
    fit: existing?.fit || 0,
  });
  const [outcome, setOutcome] = useState(existing?.outcome || "");
  const [feature, setFeature] = useState(existing?.helpfulFeature || "");
  const [comment, setComment] = useState(existing?.comment || "");
  const [friction, setFriction] = useState(existing?.friction || "");
  const [error, setError] = useState("");
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="study-dialog"
      aria-labelledby="feedback-title"
      onCancel={onClose}
    >
      <div className="dialog-top">
        <span>
          <ClipboardCheck size={17} />
          MODE FEEDBACK
        </span>
        <button
          className="icon-button"
          aria-label="Close feedback"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      <h2 id="feedback-title">How was {mode.toLowerCase()} mode?</h2>
      <p className="dialog-description">
        Think about the controls and layout you just tried. There are no right
        answers.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (
            !emotion ||
            !outcome ||
            !feature ||
            Object.values(ratings).some((value) => !value) ||
            comment.trim().length < 3
          ) {
            setError(
              "Answer each question and add a few words about your experience.",
            );
            return;
          }
          onSave({
            id: `${sessionId}:${mode}`,
            mode,
            reportedEmotion: emotion,
            ...ratings,
            outcome: outcome as Evaluation["outcome"],
            helpfulFeature: feature,
            comment: comment.trim(),
            friction: friction.trim(),
            metrics,
            submittedAt: new Date().toISOString(),
          });
        }}
      >
        <div className="feedback-two-columns">
          <label className="field-label">
            How were you actually feeling?
            <select
              required
              value={emotion}
              onChange={(event) =>
                setEmotion(event.target.value as ReportedEmotion)
              }
            >
              <option value="" disabled>
                Select your feeling
              </option>
              {[...EMOTIONS, "Neutral", "Other"].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="field-label">
            How did your task go?
            <select
              required
              value={outcome}
              onChange={(event) =>
                setOutcome(event.target.value as Evaluation["outcome"])
              }
            >
              <option value="" disabled>
                Select an outcome
              </option>
              <option value="completed">I completed what I wanted</option>
              <option value="partly">I made some progress</option>
              <option value="not_completed">I could not complete it</option>
              <option value="exploring">I was just exploring</option>
            </select>
          </label>
        </div>
        <div className="rating-questions">
          {questions.map((question) => (
            <fieldset key={question.key} className="rating-question">
              <legend>{question.title}</legend>
              <div className="rating-options">
                {[1, 2, 3, 4, 5].map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name={question.key}
                      value={value}
                      required
                      checked={ratings[question.key] === value}
                      onChange={() =>
                        setRatings((previous) => ({
                          ...previous,
                          [question.key]: value,
                        }))
                      }
                    />
                    <span>{value}</span>
                    <span className="sr-only">
                      {question.title} {value} of 5
                    </span>
                  </label>
                ))}
              </div>
              <div className="rating-anchors">
                <span>1 · {question.low}</span>
                <span>5 · {question.high}</span>
              </div>
            </fieldset>
          ))}
        </div>
        <label className="field-label">
          Which feature helped most?
          <select
            value={feature}
            required
            onChange={(event) => setFeature(event.target.value)}
          >
            <option value="" disabled>
              Choose one
            </option>
            {[
              ...featureOptions[mode],
              ["none", "None of these"],
              ["other", "Something else"],
            ].map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="field-label">
          Why did this mode work—or not work—for you?
          <textarea
            required
            minLength={3}
            maxLength={2000}
            rows={3}
            placeholder="The interaction that helped, what you preferred, or what you would change…"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </label>
        <label className="field-label">
          Anything annoying or difficult?{" "}
          <span className="optional-label">Optional</span>
          <input
            value={friction}
            onChange={(event) => setFriction(event.target.value)}
            maxLength={1000}
            placeholder="A confusing control, too much information, too few options…"
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-footer">
          <p>This saves on your device. Download your CSV when you finish.</p>
          <button className="primary-button" type="submit">
            <CheckCircle2 size={16} />
            {existing ? "Update feedback" : "Save feedback"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
