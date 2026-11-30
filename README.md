# Emotive — HCI interaction prototype

Select **Stressed**, **Confused**, or **Happy** from the Mode dropdown. The selection changes the workspace structure and interactions immediately. Typed text does not infer or change the mode. The same task and conversation carry across modes so participants can compare how they work.

## Three different interaction designs

| Mode     | Interaction model                                                                                                                                                                                                                    | Design intent                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Stressed | One actionable step at a time. **Make this smaller** provides a smaller action. **Done. Next small step** advances at the participant's pace. The full plan and conversation history stay collapsed until requested.                 | Explore reduced choice, progressive disclosure, and user-controlled pacing. |
| Confused | A visible roadmap, navigable steps, explanation/example tabs, a plain-language toggle, and an understanding check. **Not quite yet** shows an example and smaller action. **Got it. Continue** marks a step understood and advances. | Explore orientation, scaffolding, examples, and explicit feedback.          |
| Happy    | An exploration sidebar, bento prompt starters, three branching idea cards, expanded direction details, **Surprise me**, and a saved-ideas collection.                                                                                | Explore discovery, choice, branching, and lightweight collection.           |

These are testable design hypotheses rather than established claims that all people with an emotion want the same interface. No research claims or automatic emotion recognition are built into the product. The participant-facing app stays focused on choosing a mode and using that workspace; it does not include a survey or dashboard.

## Run locally

Use Node.js 22 LTS (22.12+) or 24 LTS.

```sh
npm install
npm run dev
```

Open http://localhost:5391. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

```sh
npm run build
npm test
npm run test:e2e # Requires Google Chrome; uses its own port, 5187
```

Enter sends a prompt; Shift+Enter adds a line. Responses are simulated locally. No API key or external backend is needed. Scenarios cover planning, writing, learning, brainstorming, troubleshooting, overwhelm, and a general fallback. The structured content is intentionally limited rather than a general-purpose LLM.

Mode switching preserves the active task, transcript, step progress, and saved ideas. A new completed question resets that question's focused and guided steps; the saved-ideas collection carries across questions. **New conversation** clears the current session's conversation, step progress, and saved ideas while preserving the chosen mode. Reloading starts a new session. No chat data is transmitted or written to localStorage. Earlier prototype study data is left untouched in browser storage. Fonts load from Google Fonts with local fallbacks.

## Source

- `src/App.tsx`: the shared mode selector.
- `src/components/AdaptiveChat.tsx`: conversation, transcript, composer, and mode routing.
- `src/components/ModeWorkspaces.tsx`: distinct focused, guided, and exploratory workspaces with functional local state.
- `src/data/mockResponses.ts`: structured scenarios, small actions, rationales, examples, and transcript responses.
- `src/types/study.ts`: shared emotion and message types.
- `src/styles.css`: responsive layouts, readable palettes, focus states, and reduced-motion support.
- `tests/study.spec.ts`: browser tests for step progression, comprehension controls, idea saving, mode switching, and mobile layouts.

## Small course-study exercise

Use the same task in each mode, such as “Help me plan my day.” Let participants try the actual controls rather than rating screenshots alone. You can observe whether they uncover the full plan, ask for smaller steps, revisit explanations, use examples, or save ideas. Ask which interaction helped, which got in the way, and what they would change. Keep observations separately in your study notes and vary mode order across participants if comparing them. The prototype does not automatically collect research data.
