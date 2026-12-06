import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  Check,
  Clipboard,
  Download,
  FileAudio,
  FileVideo,
  LoaderCircle,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";
import "./styles.css";

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function App() {
  const fileInput = useRef(null);
  const [file, setFile] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [configured, setConfigured] = useState(null);

  useEffect(() => {
    fetch("/api/health")
      .then((response) => response.json())
      .then((data) => setConfigured(data.configured))
      .catch(() => setConfigured(false));
  }, []);

  function selectFile(nextFile) {
    if (!nextFile) return;
    setFile(nextFile);
    setTranscript("");
    setError("");
    setCopied(false);
  }

  function reset() {
    setFile(null);
    setTranscript("");
    setError("");
    setCopied(false);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function transcribe() {
    if (!file) return;
    setBusy(true);
    setError("");
    setTranscript("");

    const formData = new FormData();
    formData.append("media", file);

    try {
      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Transcription failed.");
      setTranscript(data.transcript);
    } catch (requestError) {
      setError(
        requestError.message || "Could not reach the transcription service.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function copyTranscript() {
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard access is unavailable in this browser.");
    }
  }

  function downloadTranscript() {
    const cleanName = (file?.name || "transcript")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9-_]+/gi, "-");
    const blob = new Blob([transcript], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${cleanName || "transcript"}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const hasTranscript = transcript.length > 0;

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Sonora home">
          <span className="brand-mark">
            <AudioLines size={21} strokeWidth={2.2} />
          </span>
          <span className="brand-name">
            sonora<span>.</span>
          </span>
        </a>
        <div className="topbar-meta">
          <span className={`service-state ${configured ? "is-ready" : ""}`}>
            <span className="state-dot" />
            {configured === null
              ? "CHECKING SERVICE"
              : configured
                ? "SERVICE READY"
                : "SETUP REQUIRED"}
          </span>
          <span className="edition-label">
            TRANSCRIPT STUDIO <span>01</span>
          </span>
        </div>
      </header>

      <main className="workspace">
        <section className="workspace-heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" /> MEDIA WORKSPACE
            </p>
            <h1>
              Make the spoken word <span>searchable.</span>
            </h1>
          </div>
          <p className="heading-note">
            SOURCE LANGUAGE <span className="note-divider" /> PLAIN TEXT
          </p>
        </section>

        <div className="work-area">
          <section className="source-panel" aria-labelledby="source-title">
            <div className="panel-heading">
              <div className="section-index">01</div>
              <div>
                <p className="eyebrow">SOURCE</p>
                <h2 id="source-title">Choose media</h2>
              </div>
              {file && (
                <button
                  className="icon-button clear-button"
                  onClick={reset}
                  title="Clear selected media"
                  aria-label="Clear selected media"
                >
                  <RotateCcw size={16} />
                </button>
              )}
            </div>

            <input
              ref={fileInput}
              className="visually-hidden"
              type="file"
              accept="video/*,audio/*"
              aria-hidden="true"
              tabIndex={-1}
              onChange={(event) => selectFile(event.target.files?.[0])}
            />

            {!file ? (
              <button
                className={`drop-zone ${dragging ? "is-dragging" : ""}`}
                onClick={() => fileInput.current?.click()}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  selectFile(event.dataTransfer.files?.[0]);
                }}
              >
                <span className="upload-symbol">
                  <Upload size={23} strokeWidth={1.8} />
                </span>
                <span className="drop-title">Drop a media file here</span>
                <span className="drop-subtitle">
                  or <span>browse your device</span>
                </span>
                <span className="format-label">
                  VIDEO OR AUDIO <i /> UP TO 2 GB
                </span>
              </button>
            ) : (
              <div className="selected-file">
                <span className="file-type-icon">
                  {file.type.startsWith("audio/") ? (
                    <FileAudio size={21} />
                  ) : (
                    <FileVideo size={21} />
                  )}
                </span>
                <span className="file-details">
                  <strong title={file.name}>{file.name}</strong>
                  <small>
                    {formatBytes(file.size)} <i />{" "}
                    {file.type.startsWith("audio/") ? "AUDIO" : "VIDEO"}
                  </small>
                </span>
                <button
                  className="icon-button remove-file"
                  onClick={reset}
                  title="Remove file"
                  aria-label="Remove file"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            <div className="source-notice">
              <span className="notice-mark">i</span>
              <p>
                Direct YouTube links aren’t fetched. Upload a source file you’re
                authorized to process.
              </p>
            </div>

            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}

            <button
              className="primary-button"
              onClick={transcribe}
              disabled={!file || busy || configured === false}
            >
              {busy ? (
                <>
                  <LoaderCircle className="spin" size={17} /> Transcribing media
                </>
              ) : (
                <>
                  <AudioLines size={18} /> Create transcript{" "}
                  <span className="button-arrow">↗</span>
                </>
              )}
            </button>
            {configured === false && (
              <p className="setup-hint">
                Add <code>GEMINI_API_KEY</code> to <code>.env</code> to enable
                transcription.
              </p>
            )}
            {busy && (
              <p className="processing-note">
                Long recordings can take a few minutes. Keep this tab open.
              </p>
            )}
          </section>

          <section
            className={`transcript-panel ${hasTranscript ? "has-transcript" : ""}`}
            aria-labelledby="transcript-title"
          >
            <div className="panel-heading transcript-heading">
              <div className="section-index section-index-green">02</div>
              <div>
                <p className="eyebrow">TRANSCRIPT</p>
                <h2 id="transcript-title">Your words, in text</h2>
              </div>
              {hasTranscript && (
                <span className="word-count">
                  {transcript.trim().split(/\s+/).length.toLocaleString()} WORDS
                </span>
              )}
            </div>

            {hasTranscript ? (
              <>
                <div className="transcript-content" aria-live="polite">
                  {transcript}
                </div>
                <div className="transcript-actions">
                  <button className="secondary-button" onClick={copyTranscript}>
                    {copied ? <Check size={16} /> : <Clipboard size={16} />}
                    {copied ? "Copied" : "Copy text"}
                  </button>
                  <button
                    className="download-button"
                    onClick={downloadTranscript}
                  >
                    <Download size={16} /> Download .txt
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-transcript">
                <div className="empty-art" aria-hidden="true">
                  <span className="art-ring ring-one" />
                  <span className="art-ring ring-two" />
                  <span className="art-core">
                    <AudioLines size={26} strokeWidth={1.6} />
                  </span>
                  <span className="art-spark spark-one" />
                  <span className="art-spark spark-two" />
                </div>
                <p className="empty-title">The transcript will appear here</p>
                <p className="empty-caption">
                  Choose a video or audio file to begin.
                </p>
                <div className="empty-rule">
                  <span />
                </div>
                <span className="empty-index">
                  READY WHEN YOU ARE <span>02 / 02</span>
                </span>
              </div>
            )}
          </section>
        </div>

        <footer className="workspace-footer">
          <span>
            <span className="footer-pulse" /> YOUR FILE IS PROCESSED TEMPORARILY
          </span>
          <span>
            MADE FOR NOTES THAT STICK <span className="footer-star">✳</span>
          </span>
        </footer>
      </main>
    </div>
  );
}

const root = createRoot(document.getElementById("root"));
root.render(<App />);

if (import.meta.hot) {
  import.meta.hot.dispose(() => root.unmount());
}
