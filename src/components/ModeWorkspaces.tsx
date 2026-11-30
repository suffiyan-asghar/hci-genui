import { useEffect, useState } from "react";
import {
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Compass,
  Lightbulb,
  ListChecks,
  Plus,
  RotateCcw,
  Sparkles,
  Sprout,
  Users,
  X,
} from "lucide-react";
import { getScenario } from "../data/mockResponses";
import type { Scenario } from "../data/mockResponses";
import type { StudyEvent } from "../types/research";

interface Props {
  task: string;
  taskId: string;
  scenario: Scenario;
  history: string[];
  onSend: (text: string) => void;
  busy: boolean;
  onActivity?: (event: StudyEvent) => void;
}

export function FocusWorkspace({
  task,
  scenario,
  onSend,
  busy,
  onActivity,
}: Props) {
  const [step, setStep] = useState(0);
  const [smaller, setSmaller] = useState(false);
  const [finished, setFinished] = useState(false);
  const current = scenario.steps[step];
  return (
    <section className="focus-workspace" aria-label="Focused workspace">
      {!task ? (
        <div className="focus-welcome">
          <div className="focus-mark" aria-hidden="true">
            <Sprout size={38} strokeWidth={1.2} />
          </div>
          <p className="eyebrow">A LITTLE LESS TO CARRY</p>
          <h1>One thing at a time.</h1>
          <p>
            You don’t have to figure it all out.
            <br />
            Tell me what you need. We’ll start small.
          </p>
          <button
            className="quiet-starter"
            onClick={() => onSend("Help me plan my day")}
            disabled={busy}
          >
            Help me find a starting point
          </button>
        </div>
      ) : (
        <div
          className="focus-answer"
          role="region"
          aria-label="One step at a time"
        >
          <div className="task-caption">ON YOUR MIND</div>
          <p className="task-quote">{task}</p>
          <div className="focus-step-card">
            {finished ? (
              <>
                <span className="completion-mark">
                  <Check size={24} />
                </span>
                <p className="eyebrow">A LITTLE PROGRESS COUNTS</p>
                <h2>You made a start.</h2>
                <p>
                  All three small steps are complete. Take a pause, or bring me
                  the next thing on your mind.
                </p>
                <button
                  className="secondary-button"
                  onClick={() => {
                    setFinished(false);
                    setStep(0);
                    setSmaller(false);
                  }}
                >
                  <RotateCcw size={15} />
                  Revisit the steps
                </button>
              </>
            ) : (
              <>
                <div className="focus-step-header">
                  <span>Just this, for now</span>
                  <span
                    className="step-dots"
                    aria-label={`Step ${step + 1} of 3`}
                  >
                    {scenario.steps.map((_, i) => (
                      <span key={i} className={i <= step ? "filled" : ""} />
                    ))}
                  </span>
                </div>
                <h2>{current.label}</h2>
                <p className="focus-instruction" aria-live="polite">
                  {smaller ? current.micro : current.instruction}
                </p>
                <div className="focus-step-actions">
                  <button
                    data-study-event="step_completed"
                    className="primary-button"
                    onClick={() => {
                      if (step === scenario.steps.length - 1) setFinished(true);
                      else setStep(step + 1);
                      setSmaller(false);
                    }}
                  >
                    <Check size={16} />
                    {step === 2 ? "Done for now" : "Done. Next small step"}
                  </button>
                  <button
                    className="text-button"
                    aria-pressed={smaller}
                    data-study-event={smaller ? undefined : "smaller_step"}
                    onClick={() => setSmaller(!smaller)}
                  >
                    {smaller ? "Show the original step" : "Make this smaller"}
                  </button>
                </div>
                <p className="permission-note">
                  You set the pace. There’s no timer.
                </p>
              </>
            )}
          </div>
          <details
            className="full-plan"
            onToggle={(event) => {
              if (event.currentTarget.open) onActivity?.("full_plan_opened");
            }}
          >
            <summary>
              See the whole plan <ChevronDown size={14} />
            </summary>
            <ol>
              {scenario.steps.map((s) => (
                <li key={s.label}>{s.instruction}</li>
              ))}
            </ol>
          </details>
        </div>
      )}
    </section>
  );
}

export function GuidedWorkspace({
  task,
  scenario,
  history,
  onSend,
  busy,
  onActivity,
}: Props) {
  const [step, setStep] = useState(0);
  const [panel, setPanel] = useState<"explanation" | "example">("explanation");
  const [simple, setSimple] = useState(false);
  const [understood, setUnderstood] = useState<number[]>([]);
  const [needsHelp, setNeedsHelp] = useState(false);
  const current = scenario.steps[step];
  const choose = (index: number) => {
    setStep(index);
    setPanel("explanation");
    setNeedsHelp(false);
  };
  return (
    <div className="guided-layout">
      <aside className="guide-sidebar" aria-label="Learning roadmap">
        <span className="sidebar-kicker">
          <BookOpen size={16} /> YOUR WALKTHROUGH
        </span>
        <h2>A clear path forward.</h2>
        <p>You can revisit any step.</p>
        <ol className="roadmap">
          {scenario.steps.map((s, i) => (
            <li key={s.label}>
              <button
                aria-current={task && step === i ? "step" : undefined}
                disabled={!task}
                onClick={() => choose(i)}
              >
                <span
                  className={`roadmap-number ${understood.includes(i) ? "understood" : ""}`}
                >
                  {understood.includes(i) ? <Check size={14} /> : i + 1}
                </span>
                <span>
                  {s.label}
                  <small>
                    {!task
                      ? "After your question"
                      : understood.includes(i)
                        ? "Understood"
                        : step === i
                          ? "You are here"
                          : "Explore this step"}
                  </small>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="learning-progress">
          <span>{understood.length} of 3 steps understood</span>
          <progress
            value={understood.length}
            max={3}
            aria-label="Understanding progress"
          />
        </div>
        {history.length > 1 && (
          <details className="sidebar-history">
            <summary>Earlier questions ({history.length - 1})</summary>
            {history.slice(0, -1).map((text, i) => (
              <button key={i} disabled={busy} onClick={() => onSend(text)}>
                {text}
              </button>
            ))}
          </details>
        )}
      </aside>
      <section className="guide-content" aria-label="Guided explanation">
        <div className="guide-heading">
          <span className="section-tag">
            <Lightbulb size={14} /> Guided space
          </span>
          <h1>Let’s make it clear.</h1>
          <p>
            {task ||
              "Ask a question, or try a walkthrough to see how it works."}
          </p>
        </div>
        {!task ? (
          <div className="guide-start">
            <div className="outline-icon">
              <ListChecks size={28} />
            </div>
            <h2>You don’t need to know where to start.</h2>
            <p>
              We’ll break your question into manageable parts, explain why each
              part matters, and work through a concrete example.
            </p>
            <button
              className="primary-button"
              onClick={() => onSend("Help me understand how to plan a project")}
              disabled={busy}
            >
              Try a project-planning walkthrough
            </button>
            <div className="guide-promises">
              <span>
                <CheckCircle2 size={15} /> Clear steps
              </span>
              <span>
                <CheckCircle2 size={15} /> Real examples
              </span>
              <span>
                <CheckCircle2 size={15} /> Your pace
              </span>
            </div>
          </div>
        ) : (
          <>
            <div className="lesson-card">
              <div className="lesson-heading">
                <span className="lesson-number">STEP {step + 1} OF 3</span>
                <button
                  className={`simple-toggle ${simple ? "active" : ""}`}
                  data-study-event="plain_language_toggled"
                  aria-pressed={simple}
                  onClick={() => setSimple(!simple)}
                >
                  Plain language {simple ? "on" : "off"}
                </button>
              </div>
              <h2>{current.label}</h2>
              <div
                className="lesson-tabs"
                role="tablist"
                aria-label="Explanation format"
                onKeyDown={(event) => {
                  if (
                    ["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                      event.key,
                    )
                  ) {
                    event.preventDefault();
                    const next =
                      event.key === "Home"
                        ? "explanation"
                        : event.key === "End"
                          ? "example"
                          : panel === "explanation"
                            ? "example"
                            : "explanation";
                    setPanel(next);
                    if (next === "example") onActivity?.("example_opened");
                    event.currentTarget
                      .querySelector<HTMLButtonElement>(`#${next}-tab`)
                      ?.focus();
                  }
                }}
              >
                <button
                  role="tab"
                  id="explanation-tab"
                  aria-selected={panel === "explanation"}
                  aria-controls="lesson-panel"
                  tabIndex={panel === "explanation" ? 0 : -1}
                  onClick={() => setPanel("explanation")}
                >
                  <BookOpen size={15} />
                  Explanation
                </button>
                <button
                  role="tab"
                  id="example-tab"
                  data-study-event="example_opened"
                  aria-selected={panel === "example"}
                  aria-controls="lesson-panel"
                  tabIndex={panel === "example" ? 0 : -1}
                  onClick={() => setPanel("example")}
                >
                  <Lightbulb size={15} />
                  Show an example
                </button>
              </div>
              <div
                id="lesson-panel"
                role="tabpanel"
                aria-labelledby={
                  panel === "explanation" ? "explanation-tab" : "example-tab"
                }
                className="lesson-panel"
                tabIndex={0}
              >
                {panel === "explanation" ? (
                  <>
                    <h3>{simple ? "The small version" : "What to do"}</h3>
                    <p>{simple ? current.micro : current.instruction}</p>
                    <div className="why-box">
                      <span>Why this helps</span>
                      <p>{current.why}</p>
                    </div>
                  </>
                ) : (
                  <>
                    <h3>A concrete example</h3>
                    <p>{current.example}</p>
                    <div className="example-try">
                      <span>Now try it with your question</span>
                      <p>{current.micro}</p>
                    </div>
                  </>
                )}
              </div>
              <div className="understanding-check">
                <span>Does this part make sense?</span>
                <div>
                  <button
                    className="secondary-button"
                    onClick={() => {
                      setNeedsHelp(true);
                      onActivity?.("needs_help");
                      setSimple(true);
                      setPanel("example");
                    }}
                  >
                    <Lightbulb size={14} />
                    Not quite yet
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => {
                      setUnderstood((previous) => [
                        // Repeated activations are counted separately from distinct understood steps.
                        ...new Set([...previous, step]),
                      ]);
                      onActivity?.("understood_step");
                      if (step < 2) choose(step + 1);
                      else setNeedsHelp(false);
                    }}
                  >
                    <Check size={15} />
                    {step === 2 ? "I understand this" : "Got it. Continue"}
                  </button>
                </div>
              </div>
              {needsHelp && (
                <p className="inline-guidance" role="status">
                  No problem. Here’s an example and a smaller action. You can
                  ask a follow-up below.
                </p>
              )}
              {understood.length === 3 && (
                <div className="lesson-complete" role="status">
                  <CheckCircle2 size={18} />
                  All three parts understood. You can revisit any step.
                </div>
              )}
            </div>
            <div className="question-nudge">
              <Circle size={9} /> A follow-up question is always welcome.
            </div>
          </>
        )}
      </section>
    </div>
  );
}

interface SavedIdea {
  id: string;
  title: string;
  text: string;
}
export function ExploreWorkspace({
  task,
  taskId,
  scenario,
  history,
  onSend,
  busy,
}: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [saved, setSaved] = useState<SavedIdea[]>([]);
  const [viewSaved, setViewSaved] = useState(false);
  useEffect(() => {
    setSelected(null);
    setViewSaved(false);
  }, [taskId]);
  const paths = [
    {
      title: "The quick experiment",
      subtitle: "A small idea you can try today",
      text: scenario.steps[0].instruction,
      icon: Sprout,
      className: "peach",
    },
    {
      title: "The unexpected angle",
      subtitle: "See it from somewhere new",
      text: scenario.example,
      icon: Sparkles,
      className: "lilac",
    },
    {
      title: "The shared adventure",
      subtitle: "Make room for another perspective",
      text: `Invite someone to try this with you: ${scenario.steps[1].micro}`,
      icon: Users,
      className: "lime",
    },
  ];
  const save = (index: number) => {
    const p = paths[index];
    const id = `${task}:${index}`;
    setSaved((previous) =>
      previous.some((item) => item.id === id)
        ? previous.filter((item) => item.id !== id)
        : [...previous, { id, title: p.title, text: p.text }],
    );
  };
  return (
    <div className="explore-layout">
      <aside className="explore-rail" aria-label="Exploration sidebar">
        <span className="sidebar-kicker">
          <Compass size={17} /> YOUR PLAYGROUND
        </span>
        <button
          className={`rail-link ${!viewSaved ? "active" : ""}`}
          onClick={() => setViewSaved(false)}
        >
          <Sparkles size={17} />
          Explore
        </button>
        <button
          className={`rail-link ${viewSaved ? "active" : ""}`}
          onClick={() => setViewSaved(true)}
        >
          <Bookmark size={17} />
          Saved ideas<span>{saved.length}</span>
        </button>
        <p className="sidebar-kicker topic-kicker">PICK A DIRECTION</p>
        {[
          {
            label: "Create something",
            prompt: "Brainstorm a creative project",
            icon: Sparkles,
          },
          {
            label: "Discover something",
            prompt: "Help me learn something new",
            icon: Lightbulb,
          },
          {
            label: "Plan an adventure",
            prompt: "Help me plan a fun afternoon",
            icon: Compass,
          },
        ].map(({ label, prompt, icon: Icon }) => (
          <button
            className="topic-link"
            key={label}
            disabled={busy}
            onClick={() => {
              setViewSaved(false);
              setSelected(null);
              onSend(prompt);
            }}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
        <div className="explore-tip">
          <span aria-hidden="true">✳</span>
          <p>
            Good ideas get better
            <br />
            when you follow them.
          </p>
        </div>
        {history.length > 0 && (
          <details className="sidebar-history">
            <summary>Your conversations ({history.length})</summary>
            {history.map((text, i) => (
              <button
                key={i}
                disabled={busy}
                onClick={() => {
                  setViewSaved(false);
                  onSend(text);
                }}
              >
                {text}
              </button>
            ))}
          </details>
        )}
      </aside>
      <section className="explore-content" aria-label="Exploratory workspace">
        {viewSaved ? (
          <>
            <div className="explore-heading">
              <span className="section-tag">
                <Bookmark size={14} /> Your collection
              </span>
              <h1>Keep the good ones.</h1>
              <p>Ideas you’ve saved in this conversation.</p>
            </div>
            {saved.length ? (
              <div className="saved-grid">
                {saved.map((idea) => (
                  <article className="saved-idea" key={idea.id}>
                    <button
                      className="remove-save"
                      aria-label={`Remove ${idea.title}`}
                      onClick={() =>
                        setSaved((previous) =>
                          previous.filter((item) => item.id !== idea.id),
                        )
                      }
                    >
                      <X size={16} />
                    </button>
                    <Bookmark size={19} />
                    <h2>{idea.title}</h2>
                    <p>{idea.text}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="saved-empty">
                <Bookmark size={32} />
                <h2>A home for your next good idea.</h2>
                <p>
                  Explore a direction and save anything you want to come back
                  to.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setViewSaved(false)}
                >
                  Explore some ideas
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="explore-heading">
              <div>
                <span className="section-tag">
                  <Sparkles size={14} /> Open to possibilities
                </span>
                <h1>Follow your curiosity.</h1>
                <p>
                  {task || "A new idea, a different angle, a little “what if?”"}
                </p>
              </div>
              <span className="explore-star" aria-hidden="true">
                ✳
              </span>
            </div>
            {!task ? (
              <div className="discovery-bento">
                <button
                  className="bento-feature"
                  disabled={busy}
                  onClick={() => onSend("Brainstorm a creative project")}
                >
                  <Sparkles size={29} />
                  <span className="bento-kicker">MAKE SOMETHING YOURS</span>
                  <h2>Start with a spark.</h2>
                  <p>Turn a small what-if into your next creative project.</p>
                  <span className="card-cta">
                    <Plus size={15} />
                    Find a fresh idea
                  </span>
                  <span className="bento-decoration" aria-hidden="true">
                    ✳
                  </span>
                </button>
                <button
                  className="bento-learn"
                  disabled={busy}
                  onClick={() => onSend("Help me learn something new")}
                >
                  <Lightbulb size={25} />
                  <h2>
                    Go down
                    <br />a rabbit hole.
                  </h2>
                  <p>Discover something new.</p>
                </button>
                <button
                  className="bento-plan"
                  disabled={busy}
                  onClick={() => onSend("Help me plan a fun afternoon")}
                >
                  <Compass size={25} />
                  <div>
                    <h2>Make room for a little adventure.</h2>
                    <p>Let’s plan something worth looking forward to.</p>
                  </div>
                </button>
              </div>
            ) : (
              <>
                <div className="directions-heading">
                  <h2>Three directions. Your call.</h2>
                  <button
                    className="secondary-button"
                    onClick={() =>
                      setSelected((previous) =>
                        previous === null ? 0 : (previous + 1) % 3,
                      )
                    }
                    data-study-event="surprise_used"
                  >
                    <Sparkles size={14} />
                    Surprise me
                  </button>
                </div>
                <div className="direction-grid">
                  {paths.map((path, index) => {
                    const PathIcon = path.icon;
                    const isSaved = saved.some(
                      (item) => item.id === `${task}:${index}`,
                    );
                    return (
                      <article
                        key={path.title}
                        className={`direction-card ${path.className} ${selected === index ? "chosen" : ""}`}
                      >
                        <PathIcon size={23} />
                        <h3>{path.title}</h3>
                        <p>{path.subtitle}</p>
                        <div>
                          <button
                            className="explore-path"
                            data-study-event="idea_explored"
                            aria-pressed={selected === index}
                            onClick={() => setSelected(index)}
                          >
                            Explore this idea
                          </button>
                          <button
                            className="save-idea"
                            data-study-event={
                              isSaved ? undefined : "idea_saved"
                            }
                            aria-label={`${isSaved ? "Unsave" : "Save"} ${path.title}`}
                            aria-pressed={isSaved}
                            onClick={() => save(index)}
                          >
                            {isSaved ? (
                              <Check size={17} />
                            ) : (
                              <Bookmark size={17} />
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
                {selected !== null && (
                  <div className="expanded-idea" aria-live="polite">
                    <div>
                      <span className="section-tag">
                        LET’S FOLLOW THIS THREAD
                      </span>
                      <button
                        className="icon-button"
                        aria-label="Close idea details"
                        onClick={() => setSelected(null)}
                      >
                        <X size={17} />
                      </button>
                    </div>
                    <h2>{paths[selected].title}</h2>
                    <p>{paths[selected].text}</p>
                    <div className="idea-next">
                      <span>Try it out</span>
                      <p>
                        {selected === 0
                          ? scenario.steps[0].micro
                          : selected === 1
                            ? "Give yourself ten minutes to try this approach. Capture what surprises you."
                            : "Send a friend the idea and ask what they would add or change."}
                      </p>
                    </div>
                    <button
                      className="secondary-button"
                      onClick={() => save(selected)}
                      data-study-event={
                        saved.some((item) => item.id === `${task}:${selected}`)
                          ? undefined
                          : "idea_saved"
                      }
                    >
                      <Bookmark size={15} />
                      {saved.some((item) => item.id === `${task}:${selected}`)
                        ? "Remove from saved ideas"
                        : "Save this direction"}
                    </button>
                  </div>
                )}
              </>
            )}
            <p className="explore-invitation">
              You can also type your own idea below. There’s more than one way
              in.
            </p>
          </>
        )}
      </section>
    </div>
  );
}

export function getWorkspaceScenario(task: string) {
  return getScenario(task || "Help me plan a project");
}
