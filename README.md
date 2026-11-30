# Emotive — HCI study and CSV collection

Select **Stressed**, **Confused**, or **Happy** from the Mode dropdown. The selection changes the workspace structure and interactions immediately. Typed text does not infer or change the mode. The same task and conversation carry across modes so participants can compare how they work.

## Three different interaction designs

| Mode     | Interaction model                                                                                                                                                                                                                    | Design intent                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Stressed | One actionable step at a time. **Make this smaller** provides a smaller action. **Done. Next small step** advances at the participant's pace. The full plan and conversation history stay collapsed until requested.                 | Explore reduced choice, progressive disclosure, and user-controlled pacing. |
| Confused | A visible roadmap, navigable steps, explanation/example tabs, a plain-language toggle, and an understanding check. **Not quite yet** shows an example and smaller action. **Got it. Continue** marks a step understood and advances. | Explore orientation, scaffolding, examples, and explicit feedback.          |
| Happy    | An exploration sidebar, bento prompt starters, three branching idea cards, expanded direction details, **Surprise me**, and a saved-ideas collection.                                                                                | Explore discovery, choice, branching, and lightweight collection.           |

These are testable design hypotheses rather than established claims that all people with an emotion want the same interface. There is no automatic emotion detection. Participants choose the mode, try its interactions, and complete a short feedback form.

## Zero-setup data collection

No database, server, credentials, or environment variables are required. **Nothing is sent to the researcher automatically.** Participants must send their downloaded CSV files to you.

1. Share the deployed study URL. Participants enter their ERP, agree to the data-use statement, and enter the study. No password is requested. ERP is a self-reported identifier, not verified university authentication.
2. Each participant tries a mode and selects **Give mode feedback**. The form records their actual feeling (separate from the mode), four 1–5 ratings, task outcome, most helpful feature, a short comment, and optional friction.
3. They repeat for Stressed, Confused, and Happy. The progress strip shows which modes have saved feedback. **Edit mode feedback** updates the existing response for that mode rather than adding a duplicate.
4. They select **Finish & download**, choose their overall preferred mode, and download the response CSV. After the third review this dialog opens automatically. Partial downloads are also allowed and clearly labeled.
5. Tell participants where to send their CSV, for example through your normal course submission channel. Downloading the file does not deliver it to you.
6. Open **`https://YOUR-VERCEL-SITE/researcher`**. Drop all received CSVs onto the page or choose multiple files. Select **Download combined CSV**. If everyone used your computer, **Include responses collected on this device** imports those saved responses directly.

The combined CSV has one row per participant session and mode. Reimporting a response or importing an updated file keeps the latest feedback. For unchanged feedback with an updated overall preference, the later export wins. Genuinely separate sessions with the same ERP remain separate and are identified in the overview. Imported files are validated before merging; unrelated or malformed files show an error. Download the combined result before closing the researcher page, as its imported-file list is kept in memory only.

Participant feedback is saved in this browser under `emotive-participant-responses-v1`; the active ERP is kept in sessionStorage under `emotive-current-participant-v1`. A reload or signing back in with the same ERP on that browser resumes saved feedback. This is browser-local storage, not a remote backup. Another device or browser has its own separate data. Clearing site storage removes the local copy. Storage errors are shown and in-memory responses remain downloadable. Earlier prototype storage keys are left untouched.

### CSV columns

- Study version, stable response ID, ERP, session ID, consent time, and mode order.
- Tested mode and separately reported actual emotion.
- Ease, clarity, comfort, and emotion fit: 1 = strongly disagree, 5 = strongly agree.
- Task outcome, helpful feature, comment, optional friction, overall preferred mode, and preference reason.
- Active seconds and interaction counts: prompts sent, smaller actions, completed steps, opened full plans, examples, plain-language toggles, help requests, understanding confirmations, idea exploration, idea saving, surprise actions, and history opens.
- Feedback submission time and CSV export time (ISO timestamps).

Chat messages and assistant transcripts are **not included**. Counts are button activations rather than independent usability measures. Active time pauses while the tab is hidden or a feedback/download dialog is open. Counts and time are captured when feedback opens; further use is included when feedback is reopened and saved. Unsaved activity since the last saved feedback is not restored after reload. Times and counts are descriptive browser measurements and should not be treated as validated performance measures. For ERP values with leading zeroes, choose a text column when importing into spreadsheet software; the CSV parser itself preserves the identifier as text. Free-text spreadsheet formulas are neutralized on export, including through repeated import/export cycles.

## Existing Vercel deployment

Redeploy the updated repository to your existing Vercel project. Keep the **Vite** framework preset, **`npm run build`** build command, and **`dist`** output directory. `vercel.json` includes the `/researcher` SPA rewrite. No new hosting service or backend configuration is required. [Vercel’s Vite documentation](https://vercel.com/docs/frameworks/frontend/vite) describes static deployment and SPA routing.

After redeploying, smoke-test ERP sign-in, save one feedback response, download its CSV, open `/researcher` directly, import that file, and download the combined CSV. Do this with a test ERP and keep test files separate from your actual study dataset.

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

Mode switching preserves the active task, transcript, step progress, and saved ideas. A new completed question resets that question's focused and guided steps; the saved-ideas collection carries across questions. **New conversation** clears chat, step progress, and saved ideas while preserving the selected mode and saved feedback. Chat content resets on reload or sign-out. No chat data is transmitted or written to localStorage. Fonts load from Google Fonts with local fallbacks.

## Source

- `src/App.tsx`: ERP session, saved study responses, progress, mode selector, and feedback flow.
- `src/components/ParticipantLogin.tsx`: ERP-only sign-in and data-use statement.
- `src/components/FeedbackDialog.tsx`: per-mode evaluation.
- `src/components/FinishDialog.tsx`: overall preference and response download.
- `src/components/ResearcherPanel.tsx`: multi-file CSV import, deduplication, overview, and final export.
- `src/components/AdaptiveChat.tsx`: conversation, transcript, composer, and mode routing.
- `src/components/ModeWorkspaces.tsx`: distinct focused, guided, and exploratory workspaces with functional local state.
- `src/data/mockResponses.ts`: structured scenarios, small actions, rationales, examples, and transcript responses.
- `src/types/study.ts`: shared emotion and message types.
- `src/types/research.ts`: participant, evaluation, metric, and export schemas.
- `src/lib/research.ts`: validation, browser persistence loading, safe CSV parsing/export, and merging.
- `src/hooks/useStudyActivity.ts`: active-time and interaction counts without collecting chat content.
- `src/styles.css`: responsive layouts, readable palettes, focus states, and reduced-motion support.
- `src/research.css`: sign-in, study progress, accessible feedback dialogs, and CSV collection page.
- `tests/study.spec.ts`: browser tests for step progression, comprehension controls, idea saving, mode switching, and mobile layouts.

## Small course-study exercise

Use the same task in each mode, such as “Help me plan my day.” Let participants try the actual controls rather than rating screenshots alone. Ask which interaction helped, which got in the way, and what they would change. The selected mode is a design condition; participants separately report how they actually felt. Record any additional observations in your notes and vary mode order across participants if comparing conditions. The app records first-visited mode order and defaults to Stressed. Its feedback form is a short custom course-study questionnaire, not a validated usability scale. No statistical conclusions are calculated automatically.
