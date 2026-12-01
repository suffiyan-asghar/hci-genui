import { useState } from "react";
import {
  AudioLines,
  Check,
  ClipboardCheck,
  Download,
  Layers3,
} from "lucide-react";
import { normalizeErp, validErp } from "../lib/research";

export default function ParticipantLogin({
  onLogin,
}: {
  onLogin: (erp: string) => void;
}) {
  const [erp, setErp] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  return (
    <main className="study-entry">
      <div className="entry-intro">
        <a href="./" className="brand">
          <span className="brand-symbol">
            <AudioLines size={22} />
          </span>
          emotive
        </a>
        <p className="eyebrow">EMOTION & INTERFACE · HCI COURSE STUDY</p>
        <h1>
          Different feelings.
          <br />
          Different ways to interact.
        </h1>
        <p>
          Try three chat workspaces and tell us which interactions work for you.
        </p>
        <div className="entry-steps">
          <span>
            <Layers3 size={19} />
            <div>
              <strong>Explore the three modes</strong>
              <small>
                Stressed, Confused, and Happy. Choose your own pace.
              </small>
            </div>
          </span>
          <span>
            <ClipboardCheck size={19} />
            <div>
              <strong>Share a little feedback</strong>
              <small>
                Rate each experience and tell us what you would change.
              </small>
            </div>
          </span>
          <span>
            <Download size={19} />
            <div>
              <strong>Download and send your CSV</strong>
              <small>
                Your researcher needs the file to include your responses.
              </small>
            </div>
          </span>
        </div>
        <section className="project-team" aria-labelledby="project-team-title">
          <h2 id="project-team-title">Group project</h2>
          <dl>
            <div>
              <dt>Suffiyan Asghar Ali</dt>
              <dd>ERP 29182</dd>
            </div>
            <div>
              <dt>Rashid Hussain</dt>
              <dd>ERP 29152</dd>
            </div>
            <div>
              <dt>Uzair Ahmed</dt>
              <dd>ERP 29173</dd>
            </div>
          </dl>
        </section>
      </div>
      <section className="entry-card">
        <span className="entry-label">PARTICIPANT SIGN-IN</span>
        <h2>Start with your ERP.</h2>
        <p>No password or account registration needed.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const normalized = normalizeErp(erp);
            if (!validErp(normalized)) {
              setError("Use 3–24 letters, digits, or hyphens for your ERP.");
              return;
            }
            if (consent) onLogin(normalized);
          }}
        >
          <label className="field-label">
            ERP / Student ID
            <input
              autoComplete="off"
              autoCapitalize="characters"
              value={erp}
              onChange={(event) => {
                setErp(event.target.value);
                setError("");
              }}
              placeholder="e.g. 12345"
              maxLength={24}
              required
            />
          </label>
          <p className="identity-note">
            ERP labels your study responses; it does not verify your university
            account.
          </p>
          <label className="consent-label">
            <input
              type="checkbox"
              required
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
            />
            <span>
              I agree to share my ERP, reported feelings, ratings, comments, and
              basic usage data (time and button counts) for this course study.
              Chat messages are not included in my response file.
            </span>
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="primary-button entry-submit" type="submit">
            <Check size={17} />
            Enter the study
          </button>
        </form>
        <div className="entry-local-note">
          <strong>Your data stays on this device.</strong>
          <p>
            Nothing is uploaded automatically. At the end, download your CSV and
            send it to the researcher.
          </p>
        </div>
        <a className="researcher-link" href="/researcher">
          Researcher? Combine response files
        </a>
      </section>
    </main>
  );
}
