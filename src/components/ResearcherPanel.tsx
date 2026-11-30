import { useRef, useState } from "react";
import {
  AudioLines,
  Check,
  Download,
  FileSpreadsheet,
  FolderOpen,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import {
  csvToRows,
  downloadCsv,
  mergeRows,
  participantRows,
  readParticipants,
} from "../lib/research";
import { EMOTIONS } from "../types/study";
import type { ExportRow } from "../types/research";

export default function ResearcherPanel() {
  const [rows, setRows] = useState<ExportRow[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const importFiles = async (files: File[]) => {
    if (loading) return;
    if (
      files.length > 100 ||
      files.reduce((sum, file) => sum + file.size, 0) > 20_000_000
    ) {
      setErrors(["Choose up to 100 files, totalling no more than 20 MB."]);
      return;
    }
    setLoading(true);
    setErrors([]);
    setNotice("");
    const incoming: ExportRow[] = [];
    const problems: string[] = [];
    let imported = 0;
    for (const file of files) {
      try {
        if (file.size > 5_000_000)
          throw new Error("Maximum file size is 5 MB.");
        incoming.push(...csvToRows(await file.text()));
        imported++;
      } catch (error) {
        problems.push(
          `${file.name}: ${error instanceof Error ? error.message : "Could not read this file."}`,
        );
      }
    }
    const merged = mergeRows(rowsRef.current, incoming);
    setRows(merged.rows);
    setErrors(problems);
    if (imported)
      setNotice(
        `${imported} ${imported === 1 ? "file" : "files"} imported. ${merged.duplicates ? `${merged.duplicates} repeated ${merged.duplicates === 1 ? "response" : "responses"} merged; the latest version is kept.` : "Ready to combine."}`,
      );
    setLoading(false);
    if (input.current) input.current.value = "";
  };
  const groups = [...new Set(rows.map((row) => row.sessionId))].map(
    (session) => {
      const responses = rows.filter((row) => row.sessionId === session);
      const latest = [...responses].sort(
        (a, b) => Date.parse(b.exportedAt) - Date.parse(a.exportedAt),
      )[0];
      return {
        session,
        erp: latest.erp,
        responses,
        preference: latest.overallPreference,
      };
    },
  );
  return (
    <div className="researcher-shell">
      <header className="mode-header">
        <a href="/" className="brand">
          <span className="brand-symbol">
            <AudioLines size={22} />
          </span>
          emotive
        </a>
        <a className="back-study-link" href="/">
          Back to the study
        </a>
      </header>
      <main className="researcher-page">
        <div className="researcher-heading">
          <div>
            <p className="eyebrow">RESEARCHER WORKSPACE</p>
            <h1>Bring the responses together.</h1>
            <p>
              Upload the CSV files your participants sent you. Download one
              combined dataset.
            </p>
          </div>
          <span className="researcher-mark">
            <FileSpreadsheet size={32} />
          </span>
        </div>
        <section
          className="import-zone"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void importFiles([...event.dataTransfer.files]);
          }}
        >
          <span className="upload-mark">
            <Upload size={26} />
          </span>
          <h2>Drop participant CSVs here.</h2>
          <p>
            Choose multiple files. Repeated downloads are merged by response ID.
          </p>
          <button
            className="primary-button"
            onClick={() => input.current?.click()}
            disabled={loading}
          >
            <FolderOpen size={17} />
            {loading ? "Reading files…" : "Choose response files"}
          </button>
          <input
            className="sr-only"
            ref={input}
            type="file"
            accept=".csv,text/csv"
            multiple
            aria-label="Participant response CSV files"
            onChange={(event) =>
              void importFiles([...(event.target.files || [])])
            }
          />
          <button
            className="text-button"
            disabled={loading}
            onClick={() => {
              const local = readParticipants();
              if (local.error) {
                setErrors([local.error]);
                return;
              }
              const incoming = local.records.flatMap(participantRows);
              const merged = mergeRows(rows, incoming);
              setRows(merged.rows);
              setNotice(
                incoming.length
                  ? `${incoming.length} saved responses from this browser added.`
                  : "There are no saved responses in this browser yet.",
              );
            }}
          >
            <Plus size={14} />
            Include responses collected on this device
          </button>
        </section>
        {notice && (
          <p className="import-notice" role="status">
            <Check size={15} />
            {notice}
          </p>
        )}
        {errors.length > 0 && (
          <div className="import-errors" role="alert">
            <strong>Some files could not be imported</strong>
            <ul>
              {errors.map((error, i) => (
                <li key={i}>{error}</li>
              ))}
            </ul>
          </div>
        )}
        <section className="researcher-summary">
          <div>
            <strong>{new Set(rows.map((row) => row.erp)).size}</strong>
            <span>Participant ERPs</span>
          </div>
          <div>
            <strong>{rows.length}</strong>
            <span>Mode evaluations</span>
          </div>
          <div>
            <strong>
              {groups.filter((group) => group.responses.length === 3).length}
            </strong>
            <span>Complete sessions</span>
          </div>
          <button
            className="primary-button"
            disabled={!rows.length || loading}
            onClick={() =>
              downloadCsv(
                rows,
                `emotive-combined-${new Date().toISOString().slice(0, 10)}.csv`,
              )
            }
          >
            <Download size={17} />
            Download combined CSV
          </button>
        </section>
        <section className="response-overview">
          <div>
            <h2>Response overview</h2>
            <button
              className="text-button"
              disabled={!rows.length || loading}
              onClick={() => {
                if (
                  window.confirm(
                    "Clear the imported files from this page? This will not delete the original files or participant feedback.",
                  )
                ) {
                  setRows([]);
                  setNotice("");
                  setErrors([]);
                }
              }}
            >
              <Trash2 size={14} />
              Clear imported data
            </button>
          </div>
          <div className="overview-scroll">
            <table>
              <thead>
                <tr>
                  <th>ERP</th>
                  <th>Session</th>
                  {EMOTIONS.map((mode) => (
                    <th key={mode}>{mode}</th>
                  ))}
                  <th>Overall preference</th>
                </tr>
              </thead>
              <tbody>
                {groups.length ? (
                  groups.map((group) => (
                    <tr key={group.session}>
                      <td>{group.erp}</td>
                      <td>
                        <span className="session-code" title={group.session}>
                          {group.session.slice(0, 8)}
                        </span>
                      </td>
                      {EMOTIONS.map((mode) => (
                        <td key={mode}>
                          {group.responses.some((row) => row.mode === mode) ? (
                            <span className="table-complete">
                              <Check size={13} />
                              Saved
                            </span>
                          ) : (
                            <span className="table-missing">Not included</span>
                          )}
                        </td>
                      ))}
                      <td>{group.preference || "Not provided"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6}>
                      <div className="researcher-empty">
                        <FileSpreadsheet size={27} />
                        <p>Your participants’ responses will appear here.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        <div className="collection-instructions">
          <h2>Your collection workflow</h2>
          <ol>
            <li>
              Ask participants to enter their ERP, try each mode, and save
              feedback.
            </li>
            <li>
              Each participant uses <strong>Finish & download</strong> and sends
              you their CSV.
            </li>
            <li>
              Upload all received files here, then download the combined CSV.
            </li>
          </ol>
          <p>
            One row per participant session and tested mode. The file includes
            ratings, actual feeling, mode order, comments, optional friction,
            active time, interaction counts, and overall preference. Same ERP
            with different session IDs stays separate.
          </p>
          <p>
            Files are processed in this browser. Nothing is uploaded. Download
            the combined CSV before closing or reloading this page.
          </p>
        </div>
      </main>
    </div>
  );
}
