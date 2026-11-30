import type { ChatAction, Variant } from "../types/study";

type Topic =
  | "overwhelmed"
  | "plan"
  | "write"
  | "learn"
  | "ideas"
  | "technical"
  | "general";
const content: Record<
  Topic,
  { title: string; steps: string[]; example: string }
> = {
  overwhelmed: {
    title: "Let’s make this feel a little more manageable.",
    steps: [
      "Write down everything competing for your attention. You don’t need to organize it yet.",
      "Choose the one thing that would make today feel easier.",
      "Give that task five minutes. Everything else can wait until after that.",
    ],
    example:
      "If an assignment is weighing on you, open the document and write a working title. That’s enough for a first step.",
  },
  plan: {
    title: "Here’s a simple plan for your day.",
    steps: [
      "Pick one essential task and one smaller task.",
      "Set aside a 25-minute block for the essential task, then take a short break.",
      "Leave an open buffer for anything unexpected. Review what’s left at the end of the day.",
    ],
    example:
      "9:00: work on your main task. 9:25: take a break. 9:30: handle one small task. Keep the next block flexible.",
  },
  write: {
    title: "Start with a clear, simple draft.",
    steps: [
      "Name the person you’re writing to and the one thing you need them to know.",
      "State your main point in the first sentence. Add only the context they need.",
      "End with a specific request or next step, then read it once for tone.",
    ],
    example:
      "Hi Alex, could we move our check-in to tomorrow? I need a little more time to finish the draft. Would 10 am work for you?",
  },
  learn: {
    title: "Break the idea into something you can use.",
    steps: [
      "Choose the one concept you want to understand first.",
      "Explain it in your own words, as if you were telling a friend.",
      "Try a tiny example, then check which part still feels unclear.",
    ],
    example:
      "To learn a new concept, write a one-sentence definition, find one everyday example, and ask yourself one question about it.",
  },
  ideas: {
    title: "Here are a few directions to try.",
    steps: [
      "Remix something familiar: take an everyday routine and change one part.",
      "Try a small creative experiment: a photo walk, a sketch, or a ten-minute writing session.",
      "Make it social: invite someone to build on one idea with you.",
    ],
    example:
      "Try a “three colors” photo challenge: choose three colors and find one interesting scene for each on a short walk.",
  },
  technical: {
    title: "Use a short, repeatable troubleshooting loop.",
    steps: [
      "Reproduce the problem once and copy the exact error message.",
      "Check the smallest relevant piece: inputs, configuration, or the most recent change.",
      "Change one thing, rerun, and compare the result. Keep the change only if it helps.",
    ],
    example:
      "If a page won’t load, check the terminal error first, then the browser console. Fix the first reported error before changing anything else.",
  },
  general: {
    title: "Let’s give that a useful starting point.",
    steps: [
      "Write down the result you want in one sentence.",
      "Separate what you know from what you still need to find out.",
      "Choose the smallest action that moves you toward that result.",
    ],
    example:
      "For a new project, start with: “I want to finish ___ by ___.” Then name the first action you can complete in ten minutes.",
  },
};

function topicFor(prompt: string): Topic {
  if (/plan|day|prioriti|schedule|task|organize|focus/i.test(prompt))
    return "plan";
  if (/write|email|message|draft|reply/i.test(prompt)) return "write";
  if (/code|bug|error|fix|debug|technical/i.test(prompt)) return "technical";
  if (/learn|explain|understand|study|concept/i.test(prompt)) return "learn";
  if (/idea|creativ|explor|brainstorm|fun/i.test(prompt)) return "ideas";
  if (/overwhelm|stress|anxious|too much|calm|worry/i.test(prompt))
    return "overwhelmed";
  return "general";
}

export interface ScenarioStep {
  label: string;
  instruction: string;
  micro: string;
  why: string;
  example: string;
}
export interface Scenario {
  title: string;
  steps: ScenarioStep[];
  example: string;
}

const stepLabels: Record<Topic, string[]> = {
  overwhelmed: [
    "Get it out of your head",
    "Choose one priority",
    "Make a small start",
  ],
  plan: [
    "Choose your priorities",
    "Make room to focus",
    "Leave a little flexibility",
  ],
  write: [
    "Find your main point",
    "Build a clear draft",
    "Make the next step obvious",
  ],
  learn: [
    "Choose one concept",
    "Put it in your own words",
    "Try it in practice",
  ],
  ideas: ["Remix the familiar", "Try a small experiment", "Bring someone in"],
  technical: [
    "Reproduce the problem",
    "Narrow down the cause",
    "Test one change",
  ],
  general: [
    "Define the outcome",
    "Find the missing piece",
    "Take a first step",
  ],
};
const microSteps: Record<Topic, string[]> = {
  overwhelmed: [
    "Write down just one thing on your mind.",
    "Circle one item on your list.",
    "Open what you need for that task. That is enough for now.",
  ],
  plan: [
    "Write the name of one task you want to finish.",
    "Find one free 25-minute slot in your day.",
    "Leave one empty slot in your plan.",
  ],
  write: [
    "Write the name of the person you are writing to.",
    "Write one sentence about what you need.",
    "Add one question at the end.",
  ],
  learn: [
    "Write down the name of one concept.",
    "Write one sentence about what you think it means.",
    "Name one place you might use it.",
  ],
  ideas: [
    "Name one everyday thing you could change.",
    "Set aside ten minutes for a tiny experiment.",
    "Think of one person you could share your idea with.",
  ],
  technical: [
    "Copy the exact error into a note.",
    "Name the last thing you changed.",
    "Undo or adjust that one change and try again.",
  ],
  general: [
    "Finish this sentence: “I want to…”",
    "Write one question you need answered.",
    "Open the file, page, or tool you need to begin.",
  ],
};

// Structured content lets each mode use a different interaction model, rather than
// presenting the same paragraph with a different color.
export function getScenario(prompt: string): Scenario {
  const key = topicFor(prompt);
  const topic = content[key];
  return {
    title: topic.title,
    example: topic.example,
    steps: topic.steps.map((instruction, index) => ({
      label: stepLabels[key][index],
      instruction,
      micro: microSteps[key][index],
      why: [
        "A concrete starting point makes it easier to decide what to do. You do not need the whole solution yet.",
        "Working on one part at a time makes it easier to notice what is helping and what still needs attention.",
        "A small attempt gives you something real to review. Use what you learn to decide your next move.",
      ][index],
      example:
        index === 0
          ? topic.example
          : index === 1
            ? `Try this smaller version: ${microSteps[key][index]}`
            : `Check your attempt: what worked, what was difficult, and what would you change next time?`,
    })),
  };
}

// Deterministic local simulations: no prompt is sent to an external service.
export function generateResponse(
  prompt: string,
  variant: Variant,
  action?: ChatAction,
): string {
  const topic = content[topicFor(prompt)];
  if (action === "one-step")
    return `Just one thing for now.\n\n• ${topic.steps[0]}\n\nYou can come back for the next step when you’re ready.`;
  if (action === "summary")
    return topic.steps
      .map((s, i) => `${i + 1}. ${s.split(". ")[0]}`)
      .join("\n");
  if (action === "example")
    return `${variant === "vibrant" ? "Let’s make it concrete!" : "A practical example:"}\n\n${topic.example}`;
  if (action === "explore")
    return `Three ways to take this further\n\n• The quick route: ${topic.steps[0]}\n• The hands-on route: ${topic.example}\n• The reflective route: describe what worked and change one thing for your next attempt.\n\nWhich direction feels interesting to you?`;
  if (variant === "calm")
    return `${topic.title}\n\nSmall next step: ${topic.steps[0]}\n\nWe can take the next step when you’re ready.`;
  if (variant === "vibrant")
    return `${topic.title} There’s more than one way to approach this.\n\n${topic.steps.map((s, i) => `${["Start here", "Try this", "Build on it"][i]}\n${s}`).join("\n\n")}\n\nWant to explore another direction or see a concrete example?`;
  return `Let’s break this down.\n\n${topic.steps.map((s, i) => `Step ${i + 1}\n${s}`).join("\n\n")}\n\nExample\n${topic.example}\n\nWhich step would you like me to explain further?`;
}
