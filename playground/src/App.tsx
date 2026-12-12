
import { useEffect, useMemo, useRef, useState } from "react";
import "hydrobuddy";
import "./App.css";

type Theme = "light" | "dark" | "auto";
type Position = "bottom-right" | "bottom-left";
type MascotSize = "small" | "medium" | "large";

function App() {
  const previewRef = useRef<HTMLIFrameElement>(null);

  const [goal, setGoal] = useState(2000);
  const [theme, setTheme] = useState<Theme>("light");
  const [position, setPosition] = useState<Position>("bottom-right");
  const [size, setSize] = useState<MascotSize>("medium");
  const [accent, setAccent] = useState("#299dcc");
  const [title, setTitle] = useState("Hey there!");
  const [subtitle, setSubtitle] = useState("Time to drink some water!");
  const [reminders, setReminders] = useState(true);
  const [copied, setCopied] = useState(false);

  const generatedCode = useMemo(() => {
    return `<hydro-buddy
  daily-goal="${goal}"
  theme="${theme}"
  position="${position}"
  mascot-size="${size}"
  accent-color="${accent}"
  title="${title}"
  subtitle="${subtitle}"
  reminders="${reminders}"
></hydro-buddy>`;
  }, [goal, theme, position, size, accent, title, subtitle, reminders]);

  function sendPreviewSettings() {
    previewRef.current?.contentWindow?.postMessage(
      {
        goal,
        theme,
        position,
        size,
        accent,
        title,
        subtitle,
        reminders,
      },
      window.location.origin
    );
  }

  useEffect(() => {
    sendPreviewSettings();
  }, [
    goal,
    theme,
    position,
    size,
    accent,
    title,
    subtitle,
    reminders,
  ]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      alert("Unable to copy. Please copy the code manually.");
    }
  }

  function resetSettings() {
    setGoal(2000);
    setTheme("light");
    setPosition("bottom-right");
    setSize("medium");
    setAccent("#299dcc");
    setTitle("Hey there!");
    setSubtitle("Time to drink some water!");
    setReminders(true);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-icon">💧</span>
          <span>HydroBuddy</span>
          <span className="brand-tag">PLAYGROUND</span>
        </a>

        <a
          className="github-link"
          href="https://github.com/SashankTatavolu/hydrobuddy"
          target="_blank"
          rel="noreferrer"
        >
          GitHub ↗
        </a>
      </header>

      <section className="hero">
        <span className="eyebrow">YOUR HYDRATION COMPANION</span>
        <h1>
          Meet your website's
          <span> new best buddy.</span>
        </h1>
        <p>
          Customize HydroBuddy, preview it live, and get the code
          you need to add it to your website.
        </p>
      </section>

      <section className="playground">
        <div className="panel settings-panel">
          <div className="panel-heading">
            <div>
              <span className="section-label">CUSTOMIZE</span>
              <h2>Widget settings</h2>
            </div>
            <button className="reset-button" onClick={resetSettings}>
              Reset ↺
            </button>
          </div>

          <div className="control-group">
            <label htmlFor="goal">Daily hydration goal</label>
            <div className="range-heading">
              <strong>{goal.toLocaleString()} ml</strong>
              <span>500–5000 ml</span>
            </div>
            <input
              id="goal"
              type="range"
              min="500"
              max="5000"
              step="100"
              value={goal}
              onChange={(event) => setGoal(Number(event.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Appearance</label>
            <div className="choice-row">
              {(["light", "dark", "auto"] as Theme[]).map((option) => (
                <button
                  key={option}
                  className={`choice-button ${theme === option ? "selected" : ""}`}
                  onClick={() => setTheme(option)}
                >
                  {option === "light" ? "☀️" : option === "dark" ? "🌙" : "⚙️"}
                  <span>{option}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <label htmlFor="accent">Accent color</label>
            <div className="color-control">
              <input
                id="accent"
                type="color"
                value={accent}
                onChange={(event) => setAccent(event.target.value)}
              />
              <span>{accent.toUpperCase()}</span>
            </div>
          </div>

          <div className="control-group">
            <label>Mascot size</label>
            <div className="choice-row">
              {(["small", "medium", "large"] as MascotSize[]).map((option) => (
                <button
                  key={option}
                  className={`choice-button ${size === option ? "selected" : ""}`}
                  onClick={() => setSize(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <label>Widget position</label>
            <div className="choice-row">
              {(["bottom-left", "bottom-right"] as Position[]).map((option) => (
                <button
                  key={option}
                  className={`choice-button ${position === option ? "selected" : ""}`}
                  onClick={() => setPosition(option)}
                >
                  {option === "bottom-left" ? "↙ Left" : "↘ Right"}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <label htmlFor="widget-title">Widget title</label>
            <input
              id="widget-title"
              className="text-input"
              value={title}
              maxLength={40}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="control-group">
            <label htmlFor="widget-subtitle">Subtitle</label>
            <input
              id="widget-subtitle"
              className="text-input"
              value={subtitle}
              maxLength={80}
              onChange={(event) => setSubtitle(event.target.value)}
            />
          </div>

          <div className="control-group toggle-group">
            <div>
              <label htmlFor="reminders">Hydration reminders</label>
              <p>Enable reminder notifications while the page is open.</p>
            </div>
            <input
              id="reminders"
              type="checkbox"
              checked={reminders}
              onChange={(event) => setReminders(event.target.checked)}
            />
          </div>
        </div>

        <div className="right-column">
          <div className="panel preview-panel">
            <div className="panel-heading">
              <div>
                <span className="section-label">LIVE PREVIEW</span>
                <h2>Try your widget</h2>
              </div>
              <span className="live-indicator">● LIVE</span>
            </div>

            <div className="preview-stage">
              <div className="preview-browser">
                <div className="browser-bar">
                  <div className="browser-dots">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span>your-website.com</span>
                </div>
                <div className="browser-content">
                  <span className="demo-logo">YOUR WEBSITE</span>
                  <div className="demo-line long" />
                  <div className="demo-line medium" />
                  <div className="demo-card">
                    <div className="demo-card-line" />
                    <div className="demo-card-line short" />
                    <div className="demo-card-line" />
                  </div>
                  <div className="demo-card second">
                    <div className="demo-card-line" />
                    <div className="demo-card-line short" />
                  </div>
                  <span className="preview-hint">
                    Your HydroBuddy appears in the corner
                  </span>
                </div>
              </div>

              <iframe
                ref={previewRef}
                className="preview-frame"
                src="/preview.html"
                title="Interactive HydroBuddy preview"
                onLoad={sendPreviewSettings}
              />
            </div>

            <p className="preview-note">
              Changes to the settings are reflected in the preview.
            </p>
          </div>

          <div className="panel code-panel">
            <div className="panel-heading">
              <div>
                <span className="section-label">READY TO USE</span>
                <h2>Your configuration</h2>
              </div>
              <button className="copy-button" onClick={copyCode}>
                {copied ? "✓ Copied" : "Copy code"}
              </button>
            </div>

            <pre>
              <code>{generatedCode}</code>
            </pre>
            <p className="code-note">
              Install HydroBuddy using <code>npm install hydrobuddy</code>,
              then import the package in your application.
            </p>
          </div>
        </div>
      </section>

      <footer>
        <span>Made with 💙 for better hydration.</span>
        <span>HydroBuddy v0.1.0</span>
      </footer>
    </main>
  );
}

export default App;
