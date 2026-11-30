import { useState } from "react";
import { AudioLines } from "lucide-react";
import AdaptiveChat from "./components/AdaptiveChat";
import { EMOTIONS } from "./types/study";
import type { Emotion } from "./types/study";

export default function App() {
  const [mode, setMode] = useState<Emotion>("Stressed");
  return (
    <div className={`app-shell mode-app mode-${mode.toLowerCase()}`}>
      <header className="mode-header">
        <a href="./" className="brand" aria-label="Emotive home">
          <span className="brand-symbol">
            <AudioLines size={22} />
          </span>
          emotive
        </a>
        <label className="mode-picker">
          Mode
          <select
            aria-label="Mode"
            value={mode}
            onChange={(event) => setMode(event.target.value as Emotion)}
          >
            {EMOTIONS.map((emotion) => (
              <option key={emotion}>{emotion}</option>
            ))}
          </select>
        </label>
      </header>
      <AdaptiveChat mode={mode} />
    </div>
  );
}
