import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  History,
  Leaf,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { generateResponse } from "../data/mockResponses";
import type { Emotion, Message, Variant } from "../types/study";
import { STUDY_EVENTS } from "../types/research";
import type { StudyEvent } from "../types/research";
import {
  ExploreWorkspace,
  FocusWorkspace,
  getWorkspaceScenario,
  GuidedWorkspace,
} from "./ModeWorkspaces";

const configs: Record<
  Emotion,
  { label: string; placeholder: string; variant: Variant; icon: typeof Leaf }
> = {
  Stressed: {
    label: "A quieter place to focus",
    placeholder: "What feels like a lot right now?",
    variant: "calm",
    icon: Leaf,
  },
  Confused: {
    label: "A little structure goes a long way",
    placeholder: "What would you like to understand?",
    variant: "guided",
    icon: Lightbulb,
  },
  Happy: {
    label: "A space for your next good idea",
    placeholder: "An idea, a question, a what-if…",
    variant: "vibrant",
    icon: Sparkles,
  },
};

export default function AdaptiveChat({
  mode,
  onActivity,
}: {
  mode: Emotion;
  onActivity?: (event: StudyEvent) => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [task, setTask] = useState("");
  const [questionVersion, setQuestionVersion] = useState(0);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const sending = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const config = configs[mode];
  const Icon = config.icon;
  const history = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content);
  const scenario = getWorkspaceScenario(task);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending.current) return;
    onActivity?.("prompt_sent");
    sending.current = true;
    setBusy(true);
    setPrompt("");
    setMessages((previous) => [
      ...previous,
      { id: crypto.randomUUID(), role: "user", content: trimmed },
    ]);
    timer.current = setTimeout(() => {
      setMessages((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: generateResponse(trimmed, configs[modeRef.current].variant),
        },
      ]);
      setTask(trimmed);
      setQuestionVersion((version) => version + 1);
      setBusy(false);
      sending.current = false;
      input.current?.focus();
    }, 450);
  };
  const reset = () => {
    if (timer.current) clearTimeout(timer.current);
    setMessages([]);
    setTask("");
    setPrompt("");
    setBusy(false);
    sending.current = false;
    setHistoryOpen(false);
    setResetVersion((v) => v + 1);
  };
  const taskId = `${resetVersion}:${questionVersion}`;
  const props = {
    task,
    taskId,
    scenario,
    history,
    onSend: send,
    busy,
    onActivity,
  };

  return (
    <main
      className={`interaction-shell interaction-${mode.toLowerCase()}`}
      data-mode={mode}
      onClickCapture={(event) => {
        const target =
          event.target instanceof Element
            ? event.target.closest<HTMLButtonElement>(
                "button[data-study-event]",
              )
            : null;
        const action = target?.dataset.studyEvent as StudyEvent | undefined;
        if (action && STUDY_EVENTS.includes(action)) onActivity?.(action);
      }}
    >
      <div className="workspace-toolbar">
        <span>
          <Icon size={16} />
          {config.label}
        </span>
        <div>
          <button
            className="subtle-button"
            aria-label="Conversation history"
            aria-expanded={historyOpen}
            onClick={() => {
              if (!historyOpen) onActivity?.("history_opened");
              setHistoryOpen(!historyOpen);
            }}
            disabled={!messages.length}
          >
            <History size={16} />
            <span>History</span>
          </button>
          <button
            className="subtle-button"
            onClick={reset}
            disabled={!messages.length}
          >
            <RotateCcw size={14} />
            <span>New conversation</span>
          </button>
        </div>
      </div>
      {historyOpen && (
        <section className="transcript" aria-label="Conversation history">
          <h2>Your conversation</h2>
          {messages.map((m) => (
            <article key={m.id}>
              <strong>{m.role === "user" ? "You" : "Emotive"}</strong>
              <p>{m.content}</p>
            </article>
          ))}
        </section>
      )}
      <div className="workspace-body">
        <div hidden={mode !== "Stressed"}>
          <FocusWorkspace key={taskId} {...props} />
        </div>
        <div hidden={mode !== "Confused"}>
          <GuidedWorkspace key={taskId} {...props} />
        </div>
        <div hidden={mode !== "Happy"}>
          <ExploreWorkspace key={resetVersion} {...props} />
        </div>
      </div>
      <div className="composer-dock">
        <div className="composer-container">
          {busy && (
            <div className="reply-status" role="status">
              <Icon size={15} />
              Putting a little help together…
            </div>
          )}
          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              send(prompt);
            }}
          >
            <textarea
              ref={input}
              aria-label="Message Emotive"
              placeholder={config.placeholder}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  send(prompt);
                }
              }}
              rows={2}
              maxLength={4000}
            />
            <div className="composer-bottom">
              <span>
                {mode === "Stressed"
                  ? "No rush. Just start anywhere."
                  : mode === "Confused"
                    ? "Ask it in your own words. We’ll work through it."
                    : "Follow the idea. You can change direction anytime."}
              </span>
              <button
                className="send-button"
                aria-label="Send message"
                type="submit"
                disabled={!prompt.trim() || busy}
              >
                <ArrowUp size={18} />
              </button>
            </div>
          </form>
          <div className="composer-caption">
            <span>
              Simulated assistant · Your conversation stays in this session
            </span>
            <span>Enter to send · Shift + Enter for a new line</span>
          </div>
        </div>
      </div>
    </main>
  );
}
