import { useEffect, useMemo, useRef, useState } from "react";
import "hydrobuddy";
import "./App.css";

type Theme = "light" | "dark" | "auto";
type Position = "bottom-right" | "bottom-left";
type MascotSize = "small" | "medium" | "large";

const DEFAULT_REMINDER_MESSAGE = "Hey! Time for a little water break!";

// Keeps quotes and angle brackets in user text from breaking the generated HTML
function escapeAttribute(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

type InstallTab = "html" | "vanilla" | "react";

const apiAttributes = [
  {
    name: "daily-goal",
    type: "number",
    default: "2000",
    description: "Sets the daily hydration goal in millilitres.",
  },
  {
    name: "theme",
    type: "string",
    default: "light",
    description: "Controls the widget appearance: light, dark or auto.",
  },
  {
    name: "position",
    type: "string",
    default: "bottom-right",
    description: "Sets the mascot position: bottom-right or bottom-left.",
  },
  {
    name: "mascot-size",
    type: "string",
    default: "medium",
    description: "Controls mascot size: small, medium or large.",
  },
  {
    name: "accent-color",
    type: "string",
    default: "#299dcc",
    description: "Sets the widget's accent colour using a CSS colour value.",
  },
  {
    name: "title",
    type: "string",
    default: "Hey there!",
    description: "Sets the heading displayed in the widget.",
  },
  {
    name: "subtitle",
    type: "string",
    default: "Time to drink some water!",
    description: "Sets the supporting text displayed in the widget.",
  },
  {
    name: "reminders",
    type: "boolean",
    default: "true",
    description: "Enables or disables hydration reminders.",
  },
  {
    name: "reminder-interval",
    type: "number",
    default: "60",
    description: "Sets the reminder interval in minutes.",
  },
  {
    name: "reminder-message",
    type: "string",
    default: "Built-in default",
    description: "Customises the hydration reminder message.",
  },
  {
    name: "amounts",
    type: "string",
    default: "150,250,500",
    description: "Sets up to six comma-separated quick-add amounts in millilitres.",
  },
  {
    name: "start-time",
    type: "string",
    default: "09:00",
    description: "Sets the beginning of the reminder active period.",
  },
  {
    name: "end-time",
    type: "string",
    default: "21:00",
    description: "Sets the end of the reminder active period.",
  },
];

const apiEvents = [
  {
    name: "hydro:drink",
    detail: "{ amount, consumed, previousConsumed, goal }",
    description: "Fires when the user records a water intake.",
  },
  {
    name: "hydro:reminder",
    detail: "{ message, timestamp }",
    description: "Fires when a hydration reminder is triggered.",
  },
  {
    name: "hydro:goal-reached",
    detail: "{ goal, consumed }",
    description: "Fires when the daily hydration goal is reached.",
  },
  {
    name: "hydro:undo",
    detail: "{ amount, consumed }",
    description: "Fires when the most recent water entry is undone.",
  },
  {
    name: "hydro:widget-toggle",
    detail: "{ open }",
    description: "Fires when the widget is opened or closed.",
  },
  {
    name: "hydro:storage-error",
    detail: "No detail",
    description: "Fires when local storage cannot be accessed.",
  },
];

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

  // Advanced settings
  const [reminderInterval, setReminderInterval] = useState(60);
  const [reminderMessage, setReminderMessage] = useState(
    DEFAULT_REMINDER_MESSAGE
  );
  const [amounts, setAmounts] = useState("150,250,500");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("21:00");

  // Installation guide
  const [installTab, setInstallTab] = useState<InstallTab>("vanilla");
  const [installCopied, setInstallCopied] = useState(false);

  // API reference
  const [apiTab, setApiTab] = useState<"attributes" | "events">("attributes");
  const [apiSearch, setApiSearch] = useState("");

  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      question: "What is HydroBuddy?",
      answer:
        "HydroBuddy is a lightweight, animated hydration companion that developers can integrate into their websites using a Web Component.",
    },
    {
      question: "Does HydroBuddy support React?",
      answer:
        "Yes. HydroBuddy works with React, vanilla JavaScript and other frameworks that support custom Web Components.",
    },
    {
      question: "Where is hydration data stored?",
      answer:
        "HydroBuddy stores daily hydration data in the browser's localStorage. A backend account is not required for basic tracking.",
    },
    {
      question: "Do reminders work when the website is closed?",
      answer:
        "No. Reminders currently work while the page is open. Background notifications are not currently supported.",
    },
    {
      question: "Can I customize the mascot?",
      answer:
        "Yes. You can customize its size, position, accent color, theme, title and subtitle using component attributes.",
    },
    {
      question: "Can I disable hydration reminders?",
      answer:
        'Yes. Set the reminders attribute to "false" to disable them.',
    },
  ];

  const query = apiSearch.trim().toLowerCase();
  const filteredAttributes = apiAttributes.filter((item) =>
    `${item.name} ${item.type} ${item.description}`.toLowerCase().includes(query)
  );
  const filteredEvents = apiEvents.filter((item) =>
    `${item.name} ${item.detail} ${item.description}`.toLowerCase().includes(query)
  );

  const generatedCode = useMemo(() => {
    return `<hydro-buddy
  daily-goal="${goal}"
  theme="${theme}"
  position="${position}"
  mascot-size="${size}"
  accent-color="${accent}"
  title="${escapeAttribute(title)}"
  subtitle="${escapeAttribute(subtitle)}"
  reminders="${reminders}"
  reminder-interval="${reminderInterval}"
  reminder-message="${escapeAttribute(reminderMessage)}"
  amounts="${escapeAttribute(amounts)}"
  start-time="${startTime}"
  end-time="${endTime}"
></hydro-buddy>`;
  }, [
    goal,
    theme,
    position,
    size,
    accent,
    title,
    subtitle,
    reminders,
    reminderInterval,
    reminderMessage,
    amounts,
    startTime,
    endTime,
  ]);

  const installExamples: Record<InstallTab, string> = {
    html: `<!-- Add this where you want the widget -->
<hydro-buddy
  daily-goal="2000"
  theme="light"
  position="bottom-right"
></hydro-buddy>

<!-- Needs a bundler such as Vite to resolve the package -->
<script type="module">
  import "hydrobuddy";
</script>`,

    vanilla: `// 1. Install the package
// npm install hydrobuddy

// 2. Import HydroBuddy
import "hydrobuddy";

// 3. Add the widget to your page
const widget = document.createElement("hydro-buddy");

widget.setAttribute("daily-goal", "2000");
widget.setAttribute("theme", "light");
widget.setAttribute("position", "bottom-right");

document.body.appendChild(widget);`,

    react: `// 1. Install the package
// npm install hydrobuddy

// 2. Create HydroBuddy.tsx
import { useEffect } from "react";
import "hydrobuddy";

export default function HydroBuddy() {
  useEffect(() => {
    const widget = document.createElement("hydro-buddy");

    widget.setAttribute("daily-goal", "2000");
    widget.setAttribute("theme", "light");
    widget.setAttribute("position", "bottom-right");

    document.body.appendChild(widget);

    return () => {
      widget.remove();
    };
  }, []);

  return null;
}

// 3. Use <HydroBuddy /> in your React app`,
  };

  async function copyInstallCode() {
    try {
      await navigator.clipboard.writeText(installExamples[installTab]);
      setInstallCopied(true);
      window.setTimeout(() => setInstallCopied(false), 2000);
    } catch {
      alert("Unable to copy. Please copy the code manually.");
    }
  }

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
        reminderInterval,
        reminderMessage,
        amounts,
        startTime,
        endTime,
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
    reminderInterval,
    reminderMessage,
    amounts,
    startTime,
    endTime,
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
    setReminderInterval(60);
    setReminderMessage(DEFAULT_REMINDER_MESSAGE);
    setAmounts("150,250,500");
    setStartTime("09:00");
    setEndTime("21:00");
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-icon">💧</span>
          <span>HydroBuddy</span>
          <span className="brand-tag">PLAYGROUND</span>
        </a>

        <nav className="main-nav">
          <a href="#features">Features</a>
          <a href="#playground">Playground</a>
          <a href="#installation">Installation</a>
          <a href="#api">API</a>
          <a href="#faq">FAQ</a>
        </nav>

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

      <section className="features-section" id="features">
        <div className="features-heading">
          <span className="section-label">WHY HYDROBUDDY</span>
          <h2>More than just a water reminder.</h2>
          <p>
            A tiny hydration companion with everything needed
            to make staying hydrated more engaging.
          </p>
        </div>

        <div className="features-grid">
          <article className="feature-card">
            <div className="feature-icon">💧</div>
            <h3>Interactive Water Mascot</h3>
            <p>
              A friendly animated water droplet that brings
              personality and engagement to your website.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">🥤</div>
            <h3>Daily Hydration Tracking</h3>
            <p>
              Track water intake, monitor daily progress and
              celebrate when hydration goals are reached.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">⏰</div>
            <h3>Smart Reminders</h3>
            <p>
              Configure reminder intervals and active hours
              to encourage visitors to drink water regularly.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">🎨</div>
            <h3>Fully Customizable</h3>
            <p>
              Personalize colors, themes, mascot size,
              position and messages to match your website.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Framework Independent</h3>
            <p>
              Built with Web Components so it can integrate
              into vanilla JavaScript and modern frameworks.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Privacy First</h3>
            <p>
              Hydration data is stored locally in the browser.
              No backend account is required for basic tracking.
            </p>
          </article>
        </div>
      </section>

      <section className="playground" id="playground">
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
                  type="button"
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
                  type="button"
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
                  type="button"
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

          {/* Advanced customization */}
          <div className="advanced-section">
            <h3>Advanced settings</h3>
            <p>Fine-tune how HydroBuddy reminds your visitors.</p>
          </div>

          <div className="control-group">
            <label>Reminder interval</label>
            <div className="choice-row">
              {[30, 60, 90, 120].map((minutes) => (
                <button
                  type="button"
                  key={minutes}
                  className={`choice-button ${
                    reminderInterval === minutes ? "selected" : ""
                  }`}
                  onClick={() => setReminderInterval(minutes)}
                >
                  {minutes} min
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <label htmlFor="reminder-message">Reminder message</label>
            <input
              id="reminder-message"
              className="text-input"
              value={reminderMessage}
              maxLength={100}
              onChange={(event) => setReminderMessage(event.target.value)}
            />
          </div>

          <div className="control-group">
            <label htmlFor="amounts">Quick-add water amounts (ml)</label>
            <input
              id="amounts"
              className="text-input"
              value={amounts}
              placeholder="150,250,500"
              onChange={(event) => setAmounts(event.target.value)}
            />
            <p className="control-help">
              Enter up to 6 comma-separated amounts.
            </p>
          </div>

          <div className="control-group">
            <label>Reminder active hours</label>
            <div className="time-row">
              <div>
                <label htmlFor="start-time">Start time</label>
                <input
                  id="start-time"
                  className="text-input"
                  type="time"
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                />
              </div>

              <div>
                <label htmlFor="end-time">End time</label>
                <input
                  id="end-time"
                  className="text-input"
                  type="time"
                  value={endTime}
                  onChange={(event) => setEndTime(event.target.value)}
                />
              </div>
            </div>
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

      <section className="installation-section" id="installation">
        <div className="installation-heading">
          <span className="section-label">DOCUMENTATION</span>
          <h2>Get started in minutes.</h2>
          <p>
            Integrate HydroBuddy into your website using your preferred
            JavaScript setup.
          </p>
        </div>

        <div className="installation-card">
          <div className="installation-top">
            <div>
              <h3>Installation</h3>
              <p>Choose your development environment.</p>
            </div>

            <button
              type="button"
              className="copy-button"
              onClick={copyInstallCode}
            >
              {installCopied ? "✓ Copied" : "Copy code"}
            </button>
          </div>

          <div className="install-tabs">
            {(["vanilla", "react", "html"] as InstallTab[]).map((tab) => (
              <button
                type="button"
                key={tab}
                className={`install-tab ${installTab === tab ? "active" : ""}`}
                onClick={() => {
                  setInstallTab(tab);
                  setInstallCopied(false);
                }}
              >
                {tab === "html"
                  ? "HTML"
                  : tab === "react"
                    ? "React"
                    : "Vanilla JavaScript"}
              </button>
            ))}
          </div>

          <pre className="install-code">
            <code>{installExamples[installTab]}</code>
          </pre>

          <div className="install-tip">
            <span>💡</span>
            <p>
              After installing the package, import it once in your
              application's JavaScript entry point.
            </p>
          </div>
        </div>
      </section>

      <section className="api-section" id="api">
        <div className="installation-heading">
          <span className="section-label">DEVELOPER REFERENCE</span>
          <h2>Explore the HydroBuddy API.</h2>
          <p>
            Discover configuration attributes and events available
            in the HydroBuddy Web Component.
          </p>
        </div>

        <div className="api-card">
          <div className="api-toolbar">
            <div className="api-tabs">
              <button
                type="button"
                className={`api-tab ${apiTab === "attributes" ? "active" : ""}`}
                onClick={() => {
                  setApiTab("attributes");
                  setApiSearch("");
                }}
              >
                Attributes ({apiAttributes.length})
              </button>

              <button
                type="button"
                className={`api-tab ${apiTab === "events" ? "active" : ""}`}
                onClick={() => {
                  setApiTab("events");
                  setApiSearch("");
                }}
              >
                Events ({apiEvents.length})
              </button>
            </div>

            <input
              className="api-search"
              type="search"
              aria-label="Search the API reference"
              placeholder="Search API..."
              value={apiSearch}
              onChange={(event) => setApiSearch(event.target.value)}
            />
          </div>

          {apiTab === "attributes" ? (
            <div className="api-list">
              {filteredAttributes.map((item) => (
                  <article className="api-item" key={item.name}>
                    <div className="api-item-heading">
                      <code>{item.name}</code>
                      <span className="api-type">{item.type}</span>
                    </div>

                    <p>{item.description}</p>

                    <div className="api-default">
                      Default: <code>{item.default}</code>
                    </div>
                  </article>
                ))}

              {filteredAttributes.length === 0 && (
                <p className="api-empty">No matching attributes found.</p>
              )}
            </div>
          ) : (
            <div className="api-list">
              {filteredEvents.map((item) => (
                  <article className="api-item" key={item.name}>
                    <div className="api-item-heading">
                      <code>{item.name}</code>
                      <span className="api-type">Custom event</span>
                    </div>

                    <p>{item.description}</p>

                    <div className="api-default">
                      Event detail: <code>{item.detail}</code>
                    </div>
                  </article>
                ))}

              {filteredEvents.length === 0 && (
                <p className="api-empty">No matching events found.</p>
              )}
            </div>
          )}
        </div>

        <div className="api-example">
          <h3>Listen to HydroBuddy events</h3>
          <p>
            Connect widget activity to your own application.
          </p>

          <pre>
            <code>{`const widget = document.querySelector("hydro-buddy");

widget?.addEventListener("hydro:drink", (event) => {
  const { amount, consumed, goal } = event.detail;

  console.log("Water added:", amount);
  console.log("Total consumed:", consumed);
  console.log("Daily goal:", goal);
});

widget?.addEventListener("hydro:goal-reached", (event) => {
  console.log("Daily goal reached!", event.detail);
});`}</code>
          </pre>
        </div>
      </section>

      <section className="faq-section" id="faq">
        <div className="features-heading">
          <span className="section-label">GOT QUESTIONS?</span>
          <h2>Frequently asked questions.</h2>
          <p>
            Everything you need to know before integrating HydroBuddy.
          </p>
        </div>

        <div className="faq-list">
          {faqs.map((faq, index) => (
            <article className="faq-item" key={faq.question}>
              <button
                type="button"
                className="faq-question"
                onClick={() =>
                  setOpenFaq(openFaq === index ? null : index)
                }
                aria-expanded={openFaq === index}
              >
                <span>{faq.question}</span>
                <span className="faq-icon">
                  {openFaq === index ? "−" : "+"}
                </span>
              </button>

              {openFaq === index && (
                <div className="faq-answer">
                  {faq.answer}
                </div>
              )}
            </article>
          ))}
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