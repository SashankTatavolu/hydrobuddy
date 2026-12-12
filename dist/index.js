// src/mascot/mascot.ts
function createMascot() {
  const mascot = document.createElement("button");
  mascot.className = "hb-mascot hb-greeting";
  mascot.type = "button";
  mascot.setAttribute("aria-label", "Open HydroBuddy hydration tracker");
  mascot.setAttribute("aria-expanded", "false");
  mascot.innerHTML = `
    <svg viewBox="0 0 140 150" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="hb-water" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#B5F0FF"/>
          <stop offset="40%" stop-color="#53C9F1"/>
          <stop offset="100%" stop-color="#087BB8"/>
        </linearGradient>

        <linearGradient id="hb-arm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#76DFFF"/>
          <stop offset="100%" stop-color="#168FC5"/>
        </linearGradient>

        <filter id="hb-glow">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
      </defs>

      <!-- Ground shadow -->
      <ellipse cx="70" cy="140" rx="29" ry="5"
        fill="#62B6D5" opacity=".2" filter="url(#hb-glow)"/>

      <!-- Arms behind body -->
      <g class="hb-arms">
        <path class="hb-arm hb-arm-left"
          d="M35 87 Q17 83 13 101"
          fill="none" stroke="url(#hb-arm)"
          stroke-width="9" stroke-linecap="round"/>

        <path class="hb-arm hb-arm-right"
          d="M105 87 Q123 83 127 101"
          fill="none" stroke="url(#hb-arm)"
          stroke-width="9" stroke-linecap="round"/>

        <circle class="hb-hand hb-hand-left"
          cx="13" cy="101" r="6" fill="#36BCEB"/>

        <circle class="hb-hand hb-hand-right"
          cx="127" cy="101" r="6" fill="#36BCEB"/>
      </g>

      <!-- Main droplet -->
      <path
        d="M70 5 C57 30 25 65 25 96
        C25 122 45 137 70 137
        C95 137 115 122 115 96
        C115 65 83 30 70 5Z"
        fill="url(#hb-water)"
        stroke="#168FC5"
        stroke-width="2"
      />

      <!-- Glossy highlight -->
      <ellipse cx="49" cy="53" rx="10" ry="21"
        fill="white" opacity=".38"
        transform="rotate(-35 49 53)"/>

      <ellipse cx="91" cy="42" rx="4" ry="9"
        fill="white" opacity=".25"/>

      <!-- Eyes -->
      <g class="hb-eyes">
        <g class="hb-eye-left">
          <ellipse cx="54" cy="91" rx="6" ry="8" fill="#123D61"/>
          <circle cx="56" cy="88" r="2" fill="white"/>
        </g>

        <g class="hb-eye-right">
          <ellipse cx="86" cy="91" rx="6" ry="8" fill="#123D61"/>
          <circle cx="88" cy="88" r="2" fill="white"/>
        </g>
      </g>

      <!-- Smile -->
      <path d="M59 108 Q70 119 81 108"
        fill="none"
        stroke="#123D61"
        stroke-width="3"
        stroke-linecap="round"/>

      <!-- Blush -->
      <ellipse cx="39" cy="105" rx="8" ry="5"
        fill="#FF9DAF" opacity=".65"/>

      <ellipse cx="101" cy="105" rx="8" ry="5"
        fill="#FF9DAF" opacity=".65"/>

      <!-- Feet -->
      <ellipse cx="56" cy="135" rx="8" ry="4"
        fill="#168FC5"/>

      <ellipse cx="84" cy="135" rx="8" ry="4"
        fill="#168FC5"/>
    </svg>
  `;
  return mascot;
}

// src/core/reminders.ts
var DEFAULT_OPTIONS = {
  enabled: true,
  intervalMinutes: 60,
  startTime: "09:00",
  endTime: "21:00",
  snoozeMinutes: 10
};
var ReminderScheduler = class {
  constructor(options, onReminder) {
    this.onReminder = onReminder;
    this.options = {
      ...DEFAULT_OPTIONS,
      ...options
    };
    this.validateOptions();
    this.nextDueAt = Date.now() + this.options.intervalMinutes * 6e4;
    document.addEventListener(
      "visibilitychange",
      this.handleVisibility
    );
    this.schedule();
  }
  onReminder;
  options;
  timer;
  nextDueAt = 0;
  paused = false;
  waitingForAction = false;
  destroyed = false;
  validateOptions() {
    const { startTime, endTime } = this.options;
    const validTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
    if (!validTime(startTime) || !validTime(endTime)) {
      throw new Error("Invalid reminder active hours.");
    }
    if (!Number.isFinite(this.options.intervalMinutes) || this.options.intervalMinutes < 1) {
      throw new Error("Reminder interval must be at least 1 minute.");
    }
    if (!Number.isFinite(this.options.snoozeMinutes) || this.options.snoozeMinutes < 1) {
      throw new Error("Snooze duration must be at least 1 minute.");
    }
  }
  getMinutes(date) {
    return date.getHours() * 60 + date.getMinutes();
  }
  getAllowedTime(now) {
    const [startHour, startMinute] = this.options.startTime.split(":").map(Number);
    const [endHour, endMinute] = this.options.endTime.split(":").map(Number);
    const start = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;
    const current = this.getMinutes(now);
    const allowed = (date) => {
      date.setHours(startHour, startMinute, 0, 0);
      return date.getTime();
    };
    if (start < end) {
      if (current < start) return allowed(new Date(now));
      if (current >= end) {
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return allowed(tomorrow);
      }
      return now.getTime();
    }
    if (current >= start || current < end) {
      return now.getTime();
    }
    return allowed(new Date(now));
  }
  schedule() {
    this.clearTimer();
    if (this.destroyed || this.paused || !this.options.enabled || this.waitingForAction) {
      return;
    }
    const now = /* @__PURE__ */ new Date();
    const dueAt = Math.max(
      this.nextDueAt,
      this.getAllowedTime(now)
    );
    this.timer = setTimeout(
      () => this.checkReminder(),
      Math.max(0, dueAt - Date.now())
    );
  }
  checkReminder() {
    if (this.destroyed || this.paused) return;
    if (document.hidden) {
      return;
    }
    if (Date.now() < this.nextDueAt) {
      this.schedule();
      return;
    }
    if (Date.now() < this.getAllowedTime(/* @__PURE__ */ new Date())) {
      this.schedule();
      return;
    }
    this.waitingForAction = true;
    this.onReminder();
  }
  handleVisibility = () => {
    if (!document.hidden) {
      this.checkReminder();
    }
  };
  clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = void 0;
    }
  }
  // Call when the user logs water.
  recordActivity() {
    if (this.destroyed) return;
    this.waitingForAction = false;
    this.nextDueAt = Date.now() + this.options.intervalMinutes * 6e4;
    this.schedule();
  }
  // Postpone the current reminder.
  snooze() {
    if (this.destroyed) return;
    this.waitingForAction = false;
    this.nextDueAt = Date.now() + this.options.snoozeMinutes * 6e4;
    this.schedule();
  }
  pause() {
    this.paused = true;
    this.clearTimer();
  }
  resume() {
    if (this.destroyed) return;
    this.paused = false;
    this.waitingForAction = false;
    this.nextDueAt = Date.now() + this.options.intervalMinutes * 6e4;
    this.schedule();
  }
  isPaused() {
    return this.paused;
  }
  destroy() {
    this.destroyed = true;
    this.clearTimer();
    document.removeEventListener(
      "visibilitychange",
      this.handleVisibility
    );
  }
};

// src/widget/hydro-buddy.ts
var HydroBuddyElement = class extends HTMLElement {
  static get observedAttributes() {
    return [
      "daily-goal",
      "position",
      "theme",
      "accent-color",
      "reminder-message",
      "amounts",
      "mascot-size",
      "title",
      "subtitle"
    ];
  }
  dailyGoal = 2e3;
  entries = [];
  isOpen = false;
  isCelebrating = false;
  progressFill;
  progressText;
  remainingText;
  totalText;
  entriesText;
  mascot;
  panel;
  reminderScheduler;
  reminderBubble;
  liveRegion;
  storageKey = "hydrobuddy:daily";
  connectedCallback() {
    if (!this.shadowRoot) {
      this.dailyGoal = this.readGoal();
      this.storageKey = this.getStorageKey();
      this.loadData();
      this.render();
    }
    if (!this.reminderScheduler) {
      this.startReminderScheduler();
    }
  }
  disconnectedCallback() {
    this.reminderScheduler?.destroy();
    this.reminderScheduler = void 0;
    this.systemThemeQuery?.removeEventListener(
      "change",
      this.handleSystemThemeChange
    );
    this.systemThemeQuery = void 0;
  }
  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue || !this.shadowRoot) return;
    const container = this.shadowRoot.querySelector(
      ".hb-container"
    );
    if (!container) return;
    switch (name) {
      case "daily-goal": {
        this.dailyGoal = this.readGoal();
        this.updateProgress();
        break;
      }
      case "position": {
        container.classList.remove(
          "hb-bottom-left",
          "hb-bottom-right"
        );
        const position = newValue === "bottom-left" ? "bottom-left" : "bottom-right";
        container.classList.add(`hb-${position}`);
        break;
      }
      case "theme": {
        this.updateTheme();
        break;
      }
      case "reminder-message": {
        this.updateReminderMessage();
        break;
      }
      case "amounts": {
        this.renderQuickAmounts();
        break;
      }
      case "mascot-size": {
        this.updateMascotSize();
        break;
      }
      case "title": {
        this.updateBranding();
        break;
      }
      case "subtitle": {
        this.updateBranding();
        break;
      }
      case "accent-color": {
        if (newValue && CSS.supports("color", newValue)) {
          container.style.setProperty("--hb-accent", newValue);
        } else {
          container.style.removeProperty("--hb-accent");
        }
        break;
      }
    }
  }
  startReminderScheduler() {
    const enabled = this.getAttribute("reminders") !== "false";
    if (!enabled) return;
    const intervalMinutes = Number(
      this.getAttribute("reminder-interval") ?? 60
    );
    this.reminderScheduler = new ReminderScheduler(
      {
        enabled: true,
        intervalMinutes,
        startTime: this.getAttribute("start-time") ?? "09:00",
        endTime: this.getAttribute("end-time") ?? "21:00",
        snoozeMinutes: 10
      },
      () => this.showReminder()
    );
  }
  showReminder() {
    this.playMascotAnimation("hb-reminding");
    this.reminderBubble.hidden = false;
    this.liveRegion.textContent = this.reminderBubble.querySelector(
      ".hb-reminder-message"
    )?.textContent ?? "Time for a water break!";
    this.dispatchEvent(
      new CustomEvent("hydro:reminder", {
        detail: {
          message: this.reminderBubble.querySelector(".hb-reminder-message")?.textContent ?? "\u{1F4A7} Hey! Time for a little water break!",
          timestamp: Date.now()
        },
        bubbles: true,
        composed: true
      })
    );
  }
  hideReminder() {
    this.reminderBubble.hidden = true;
  }
  updateReminderMessage() {
    const messageElement = this.reminderBubble?.querySelector(
      ".hb-reminder-message"
    );
    if (!messageElement) return;
    const customMessage = this.getAttribute("reminder-message")?.trim();
    messageElement.textContent = customMessage || "\u{1F4A7} Hey! Time for a little water break!";
  }
  updateBranding() {
    if (!this.panel) return;
    const titleElement = this.panel.querySelector(".hb-title");
    const subtitleElement = this.panel.querySelector(".hb-subtitle");
    if (titleElement) {
      titleElement.textContent = this.getAttribute("title")?.trim() || "Hey, hydrate! \u{1F4A7}";
    }
    if (subtitleElement) {
      subtitleElement.textContent = this.getAttribute("subtitle")?.trim() || "A little water goes a long way.";
    }
  }
  updateMascotSize() {
    if (!this.mascot) return;
    this.mascot.classList.remove(
      "hb-mascot-small",
      "hb-mascot-medium",
      "hb-mascot-large"
    );
    const value = this.getAttribute("mascot-size");
    const size = value === "small" || value === "large" ? value : "medium";
    this.mascot.classList.add(`hb-mascot-${size}`);
  }
  snoozeReminder() {
    this.hideReminder();
    this.reminderScheduler?.snooze();
  }
  readGoal() {
    const value = Number(this.getAttribute("daily-goal") ?? 2e3);
    return Number.isFinite(value) && value > 0 ? value : 2e3;
  }
  readAmounts() {
    const value = this.getAttribute("amounts");
    if (!value) {
      return [150, 250, 500];
    }
    const amounts = [
      ...new Set(
        value.split(",").map((item) => Number(item.trim())).filter(
          (amount) => Number.isInteger(amount) && amount > 0 && amount <= 1e4
        )
      )
    ];
    return amounts.length > 0 ? amounts.slice(0, 6) : [150, 250, 500];
  }
  renderQuickAmounts() {
    const container = this.panel?.querySelector(
      ".hb-amounts"
    );
    if (!container) return;
    container.replaceChildren();
    const amounts = this.readAmounts();
    amounts.forEach((amount) => {
      const button = document.createElement("button");
      button.className = "hb-amount";
      button.type = "button";
      button.dataset.amount = String(amount);
      button.textContent = `${amount} ml`;
      button.addEventListener("click", () => {
        this.drink(amount);
      });
      container.appendChild(button);
    });
  }
  getStorageKey() {
    const date = this.getLocalDate();
    return `hydrobuddy:daily:${date}`;
  }
  getLocalDate() {
    const now = /* @__PURE__ */ new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  loadData() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) {
        this.entries = [];
        return;
      }
      const data = JSON.parse(raw);
      this.entries = Array.isArray(data.entries) ? data.entries.filter(
        (entry) => typeof entry.amount === "number" && entry.amount > 0 && Number.isFinite(entry.amount) && typeof entry.timestamp === "number"
      ) : [];
    } catch {
      this.entries = [];
    }
  }
  saveData() {
    try {
      const data = {
        date: this.getLocalDate(),
        entries: this.entries
      };
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(data)
      );
    } catch {
      this.dispatchEvent(
        new CustomEvent("hydro:storage-error", {
          bubbles: true,
          composed: true
        })
      );
    }
  }
  getConsumed() {
    return this.entries.reduce(
      (total, entry) => total + entry.amount,
      0
    );
  }
  playMascotAnimation(animation) {
    if (!this.mascot) return;
    this.mascot.classList.remove(
      "hb-excited",
      "hb-celebrate",
      "hb-reminding"
    );
    void this.mascot.offsetWidth;
    this.mascot.classList.add(animation);
    const duration = animation === "hb-celebrate" ? 2200 : 1400;
    window.setTimeout(() => {
      this.mascot?.classList.remove(animation);
    }, duration);
  }
  systemThemeQuery;
  handleSystemThemeChange = (event) => {
    const container = this.shadowRoot?.querySelector(
      ".hb-container"
    );
    if (this.getAttribute("theme") === "auto") {
      container?.classList.toggle("hb-dark", event.matches);
    }
  };
  updateTheme() {
    const container = this.shadowRoot?.querySelector(
      ".hb-container"
    );
    if (!container) return;
    this.systemThemeQuery?.removeEventListener(
      "change",
      this.handleSystemThemeChange
    );
    this.systemThemeQuery = void 0;
    const theme = this.getAttribute("theme");
    if (theme === "auto") {
      const query = window.matchMedia("(prefers-color-scheme: dark)");
      this.systemThemeQuery = query;
      container.classList.toggle("hb-dark", query.matches);
      query.addEventListener(
        "change",
        this.handleSystemThemeChange
      );
    } else {
      container.classList.toggle("hb-dark", theme === "dark");
    }
  }
  render() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: "open" });
    root.addEventListener("keydown", (event) => {
      const keyboardEvent = event;
      if (keyboardEvent.key === "Escape" && this.isOpen) {
        keyboardEvent.preventDefault();
        keyboardEvent.stopPropagation();
        this.setOpen(false);
      }
    });
    const style = document.createElement("style");
    style.textContent = `
      :host {
        all: initial;
        font-family: Inter, system-ui, sans-serif;
      }

      * {
        box-sizing: border-box;
      }

      .hb-container {
        --hb-accent: #299dcc;

        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 999999;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        color: #172b3a;
      }

      .hb-sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
        border: 0;
      }

      .hb-container.hb-bottom-left {
        left: 24px;
        right: auto;
        align-items: flex-start;
      }

      .hb-container.hb-bottom-right {
        right: 24px;
        left: auto;
        align-items: flex-end;
      }

      .hb-mascot {
        width: 88px;
        height: 100px;
        padding: 0;
        border: none;
        background: transparent;
        cursor: pointer;
        animation: hb-float 3s ease-in-out infinite;
        filter: drop-shadow(0 8px 10px rgba(25, 130, 180, .18));
      }
      
      .hb-mascot.hb-mascot-small {
        width: 64px;
        height: 73px;
      }

      .hb-mascot.hb-mascot-medium {
        width: 88px;
        height: 100px;
      }

      .hb-mascot.hb-mascot-large {
        width: 112px;
        height: 127px;
      }

      .hb-mascot svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }

      .hb-mascot:focus-visible,
      button:focus-visible,
      input:focus-visible {
        outline: 3px solid var(--hb-accent);
        outline-offset: 4px;
      }

      .hb-mascot:hover {
        animation-play-state: paused;
        transform: scale(1.06);
      }

      @keyframes hb-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-9px); }
      }

      .hb-panel {
        width: 320px;
        margin-bottom: 12px;
        padding: 22px;
        background: #fff;
        border: 1px solid #e5edf2;
        border-radius: 24px;
        box-shadow: 0 15px 55px rgba(20, 70, 100, .16);
        animation: hb-open 200ms ease-out;
      }

      .hb-panel[hidden] {
        display: none;
      }

      @keyframes hb-open {
        from {
          opacity: 0;
          transform: translateY(10px) scale(.98);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      .hb-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .hb-title {
        font-size: 19px;
        font-weight: 750;
        color: #17374d;
      }

      .hb-subtitle {
        margin-top: 5px;
        color: #718096;
        font-size: 13px;
      }

      .hb-close {
        border: none;
        background: #f0f7fa;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        cursor: pointer;
        color: #526777;
        font-size: 18px;
      }

      .hb-progress-section {
        margin-top: 23px;
      }

      .hb-progress-heading {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 8px;
      }

      .hb-progress-label {
        font-size: 13px;
        font-weight: 600;
        color: #526777;
      }

      .hb-percentage {
        font-size: 13px;
        font-weight: 700;
        color: var(--hb-accent);
      }

      .hb-progress {
        height: 12px;
        margin-top: 10px;
        overflow: hidden;
        background: #e5f5fc;
        border-radius: 20px;
      }

      .hb-progress-fill {
        height: 100%;
        width: 0%;
        background: var(--hb-accent);
        border-radius: inherit;
        transition: width 350ms ease;
      }

      .hb-stats {
        display: flex;
        justify-content: space-between;
        margin-top: 9px;
        color: #718096;
        font-size: 12px;
      }

      .hb-section-title {
        margin: 23px 0 12px;
        font-size: 13px;
        font-weight: 700;
        color: #344b5e;
      }

      .hb-amounts {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }

      .hb-amount {
        padding: 12px 4px;
        border: 1px solid #dcecf4;
        border-radius: 13px;
        background: #f4fbfe;
        color: #167da8;
        cursor: pointer;
        font-weight: 700;
        font-size: 13px;
      }

      .hb-amount:hover {
        background: #e3f5fc;
        border-color: #8bcde6;
      }

      .hb-custom {
        display: flex;
        gap: 8px;
        margin-top: 9px;
      }

      .hb-input {
        min-width: 0;
        width: 100%;
        padding: 11px;
        border: 1px solid #dce7ed;
        border-radius: 11px;
        font-size: 13px;
      }

      .hb-add {
        padding: 0 15px;
        border: none;
        border-radius: 11px;
        background: var(--hb-accent);
        color: white;
        font-weight: 700;
        cursor: pointer;
      }

      .hb-reminder-toggle {
        width: 100%;
        margin-top: 12px;
        padding: 9px;
        border: 1px solid #dcecf4;
        border-radius: 10px;
        background: white;
        color: #526777;
        font-size: 12px;
        cursor: pointer;
      }

      .hb-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 19px;
        padding-top: 14px;
        border-top: 1px solid #edf2f5;
      }

      .hb-entries {
        color: #718096;
        font-size: 12px;
      }

      .hb-undo {
        border: none;
        background: none;
        color: var(--hb-accent);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }

      .hb-undo:disabled {
        color: #b0bdc7;
        cursor: not-allowed;
      }

      .hb-celebration {
        margin-top: 12px;
        padding: 10px;
        border-radius: 12px;
        background: #eaf9f1;
        color: #21875b;
        font-size: 13px;
        text-align: center;
        font-weight: 650;
      }

      .hb-reminder-bubble {
        width: 260px;
        margin-bottom: 12px;
        padding: 15px;
        background: white;
        border: 1px solid #dceef6;
        border-radius: 18px;
        box-shadow: 0 10px 35px rgba(20, 70, 100, .15);
        animation: hb-open 200ms ease-out;
      }

      .hb-reminder-bubble[hidden] {
        display: none;
      }

      .hb-reminder-message {
        font-size: 14px;
        line-height: 1.5;
        font-weight: 650;
        color: #17374d;
        margin-bottom: 12px;
      }

      .hb-reminder-actions {
        display: flex;
        gap: 8px;
      }

      .hb-reminder-actions button {
        flex: 1;
        padding: 9px 6px;
        border: none;
        border-radius: 10px;
        background: #eaf7fc;
        color: #167da8;
        font-size: 12px;
        font-weight: 650;
        cursor: pointer;
      }

      .hb-reminder-actions .hb-reminder-drink {
        background: var(--hb-accent);
        color: white;
      }

      /* Natural blinking */
      .hb-eyes {
        transform-origin: center;
        animation: hb-blink 4s infinite;
      }

      @keyframes hb-blink {
        0%, 44%, 48%, 100% {
          transform: scaleY(1);
        }
        46% {
          transform: scaleY(0.08);
        }
      }

      /* Greeting wave */
      .hb-greeting .hb-arm-right {
        transform-box: fill-box;
        transform-origin: left center;
        animation: hb-wave 700ms ease-in-out 3;
      }

      @keyframes hb-wave {
        0%, 100% { transform: rotate(0); }
        25% { transform: rotate(-65deg); }
        50% { transform: rotate(-15deg); }
        75% { transform: rotate(-65deg); }
      }

      /* Excited jumping */
      .hb-excited {
        animation: hb-jump 650ms ease-in-out 2 !important;
      }

      @keyframes hb-jump {
        0%, 100% { transform: translateY(0) scale(1); }
        35% { transform: translateY(-22px) scale(1.06); }
        65% { transform: translateY(-10px) scale(.98); }
      }

      /* Celebration */
      .hb-celebrate {
        animation: hb-celebrate 500ms ease-in-out 4 !important;
      }

      @keyframes hb-celebrate {
        0%, 100% {
          transform: translateY(0) rotate(0);
        }
        25% {
          transform: translateY(-20px) rotate(-12deg);
        }
        50% {
          transform: translateY(-5px) rotate(0);
        }
        75% {
          transform: translateY(-20px) rotate(12deg);
        }
      }

      /* Reminder bounce */
      .hb-reminding {
        animation: hb-reminder-bounce 700ms ease-in-out 2 !important;
      }

      @keyframes hb-reminder-bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-14px); }
      }

      /* Respect accessibility preferences */
      @media (prefers-reduced-motion: reduce) {
        .hb-eyes,
        .hb-greeting .hb-arm-right {
          animation: none !important;
        }

        .hb-excited,
        .hb-celebrate,
        .hb-reminding {
          animation: none !important;
        }
      }

      @media (max-width: 480px) {
        .hb-container {
          bottom: 14px;
        }

        .hb-container.hb-bottom-left {
          left: 14px;
          right: auto;
          bottom: 14px;
        }

        .hb-container.hb-bottom-right {
          right: 14px;
          left: auto;
          bottom: 14px;
        }

        .hb-panel {
          width: min(320px, calc(100vw - 28px));
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .hb-mascot {
          animation: none;
        }

        .hb-panel,
        .hb-reminder-bubble,
        .hb-progress-fill {
          animation: none;
          transition: none;
        }
      }


      /* Dark theme */
      .hb-container.hb-dark {
        color: #E5EDF5;
      }

      .hb-container.hb-dark .hb-panel,
      .hb-container.hb-dark .hb-reminder-bubble {
        background: #17212F;
        border-color: #29384A;
        color: #E5EDF5;
        box-shadow: 0 15px 55px rgba(0, 0, 0, .35);
      }

      .hb-container.hb-dark .hb-title,
      .hb-container.hb-dark .hb-reminder-message {
        color: #F1F5F9;
      }

      .hb-container.hb-dark .hb-subtitle,
      .hb-container.hb-dark .hb-stats,
      .hb-container.hb-dark .hb-entries {
        color: #A0AEC0;
      }

      .hb-container.hb-dark .hb-close {
        background: #29384A;
        color: #E5EDF5;
      }

      .hb-container.hb-dark .hb-progress-label,
      .hb-container.hb-dark .hb-section-title {
        color: #CBD5E1;
      }

      .hb-container.hb-dark .hb-progress {
        background: #29384A;
      }

      .hb-container.hb-dark .hb-amount {
        background: #243448;
        border-color: #354B61;
        color: #8EDBFA;
      }

      .hb-container.hb-dark .hb-amount:hover {
        background: #30465D;
      }

      .hb-container.hb-dark .hb-input {
        background: #243448;
        border-color: #354B61;
        color: #F1F5F9;
      }

      .hb-container.hb-dark .hb-input::placeholder {
        color: #94A3B8;
      }

      .hb-container.hb-dark .hb-reminder-toggle {
        background: #243448;
        border-color: #354B61;
        color: #CBD5E1;
      }

      .hb-container.hb-dark .hb-reminder-actions button {
        background: #243448;
        color: #8EDBFA;
      }

      .hb-container.hb-dark .hb-reminder-actions .hb-reminder-drink {
        background: var(--hb-accent, #299dcc);
        color: white;
      }

      .hb-container.hb-dark .hb-footer {
        border-color: #29384A;
      }

      .hb-container.hb-dark .hb-celebration {
        background: #173B32;
        color: #86E0B5;
      }

    `;
    const container = document.createElement("div");
    const position = this.getAttribute("position") === "bottom-left" ? "bottom-left" : "bottom-right";
    container.className = `hb-container hb-${position}`;
    const accentColor = this.getAttribute("accent-color");
    if (accentColor && CSS.supports("color", accentColor)) {
      container.style.setProperty("--hb-accent", accentColor);
    }
    this.panel = document.createElement("div");
    this.panel.className = "hb-panel";
    this.panel.hidden = true;
    this.panel.setAttribute("aria-label", "Hydration tracker");
    this.panel.innerHTML = `
      <div class="hb-header">
        <div>
          <div class="hb-title">Hey, hydrate! \u{1F4A7}</div>
          <div class="hb-subtitle">
            A little water goes a long way.
          </div>
        </div>
        <button class="hb-close" aria-label="Close tracker">
          \xD7
        </button>
      </div>

      <div class="hb-progress-section">
        <div class="hb-progress-heading">
          <span class="hb-progress-label">Today's progress</span>
          <span class="hb-percentage" aria-hidden="true">0%</span>
        </div>

        <div
          class="hb-progress"
          role="progressbar"
          aria-label="Daily hydration progress"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="0"
          aria-valuetext="0 ml consumed out of 2000 ml. 2000 ml remaining."
        >
          <div class="hb-progress-fill"></div>
        </div>

        <div class="hb-stats">
          <span class="hb-total">
            <span class="hb-sr-only">Water consumed: </span>
            0 ml consumed
          </span>
          <span class="hb-remaining">
            <span class="hb-sr-only">Water remaining: </span>
            2000 ml remaining
          </span>
        </div>
      </div>

      <div class="hb-section-title">
        Add your water intake
      </div>

      <div class="hb-amounts"></div>

      <form class="hb-custom">
        <input
          class="hb-input"
          type="number"
          min="1"
          max="10000"
          step="1"
          placeholder="Custom amount (ml)"
          aria-label="Custom water amount in millilitres"
        />
        <button class="hb-add" type="submit">Add</button>
      </form>

      <button class="hb-reminder-toggle">
        Pause reminders
      </button>

      <div class="hb-footer">
        <span class="hb-entries">0 drinks logged</span>
        <button class="hb-undo" disabled>Undo last</button>
      </div>

      <div class="hb-celebration" hidden>
        \u{1F389} Daily goal reached! Amazing!
      </div>
    `;
    this.updateBranding();
    this.renderQuickAmounts();
    this.progressFill = this.panel.querySelector(
      ".hb-progress-fill"
    );
    this.progressText = this.panel.querySelector(
      ".hb-percentage"
    );
    this.totalText = this.panel.querySelector(
      ".hb-total"
    );
    this.remainingText = this.panel.querySelector(
      ".hb-remaining"
    );
    this.entriesText = this.panel.querySelector(
      ".hb-entries"
    );
    this.reminderBubble = document.createElement("div");
    this.reminderBubble.className = "hb-reminder-bubble";
    this.reminderBubble.hidden = true;
    this.reminderBubble.innerHTML = `
      <div class="hb-reminder-message">
        \u{1F4A7} Hey! Time for a little water break!
      </div>

      <div class="hb-reminder-actions">
        <button class="hb-reminder-drink">
          Drink 250 ml
        </button>

        <button class="hb-reminder-snooze">
          Snooze
        </button>
      </div>
    `;
    this.updateReminderMessage();
    this.reminderBubble.querySelector(".hb-reminder-drink").addEventListener("click", () => {
      this.drink(250);
      this.hideReminder();
    });
    this.reminderBubble.querySelector(".hb-reminder-snooze").addEventListener("click", () => {
      this.snoozeReminder();
    });
    this.mascot = createMascot();
    this.liveRegion = document.createElement("div");
    this.liveRegion.className = "hb-sr-only";
    this.liveRegion.setAttribute("role", "status");
    this.liveRegion.setAttribute("aria-live", "polite");
    this.liveRegion.setAttribute("aria-atomic", "true");
    this.updateMascotSize();
    window.setTimeout(() => {
      this.mascot?.classList.remove("hb-greeting");
    }, 2200);
    this.mascot.addEventListener("click", () => {
      this.setOpen(!this.isOpen);
    });
    this.panel.querySelector(".hb-close").addEventListener("click", () => this.setOpen(false));
    this.panel.querySelector("form").addEventListener("submit", (event) => {
      event.preventDefault();
      const input = this.panel.querySelector(
        ".hb-input"
      );
      const amount = Number(input.value);
      if (!Number.isFinite(amount) || amount <= 0 || amount > 1e4) {
        input.setCustomValidity(
          "Enter an amount between 1 and 10000 ml."
        );
        input.reportValidity();
        return;
      }
      input.setCustomValidity("");
      this.drink(amount);
      input.value = "";
    });
    this.panel.querySelector(
      ".hb-input"
    ).addEventListener("input", (event) => {
      event.currentTarget.setCustomValidity("");
    });
    this.panel.querySelector(".hb-undo").addEventListener("click", () => this.undoLastDrink());
    const reminderToggle = this.panel.querySelector(
      ".hb-reminder-toggle"
    );
    reminderToggle.addEventListener("click", () => {
      const paused = this.reminderScheduler?.isPaused() ?? false;
      if (paused) {
        this.reminderScheduler?.resume();
        reminderToggle.textContent = "Pause reminders";
      } else {
        this.reminderScheduler?.pause();
        this.hideReminder();
        reminderToggle.textContent = "Resume reminders";
      }
    });
    container.append(
      this.panel,
      this.reminderBubble,
      this.mascot,
      this.liveRegion
    );
    root.append(style, container);
    this.updateTheme();
    this.updateProgress();
  }
  setOpen(open) {
    this.isOpen = open;
    this.panel.hidden = !open;
    this.mascot.setAttribute("aria-expanded", String(open));
    if (open) {
      this.panel.querySelector(
        ".hb-close"
      )?.focus();
    } else {
      this.mascot.focus();
    }
    this.dispatchEvent(
      new CustomEvent("hydro:widget-toggle", {
        detail: { open },
        bubbles: true,
        composed: true
      })
    );
  }
  drink(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    const previousConsumed = this.getConsumed();
    const entry = {
      id: crypto.randomUUID(),
      amount,
      timestamp: Date.now()
    };
    this.entries.push(entry);
    this.saveData();
    this.reminderScheduler?.recordActivity();
    this.hideReminder();
    this.updateProgress();
    this.playMascotAnimation("hb-excited");
    const consumed = this.getConsumed();
    const goalReached = previousConsumed < this.dailyGoal && consumed >= this.dailyGoal;
    if (goalReached) {
      this.liveRegion.textContent = `Congratulations! Your daily hydration goal of ${this.dailyGoal} ml has been reached. Total intake: ${consumed} ml.`;
    } else {
      this.liveRegion.textContent = `${amount} ml added. Your total water intake is ${consumed} ml out of ${this.dailyGoal} ml.`;
    }
    this.dispatchEvent(
      new CustomEvent("hydro:drink", {
        detail: {
          amount,
          consumed,
          previousConsumed,
          goal: this.dailyGoal
        },
        bubbles: true,
        composed: true
      })
    );
    if (previousConsumed < this.dailyGoal && consumed >= this.dailyGoal) {
      this.playMascotAnimation("hb-celebrate");
      this.dispatchEvent(
        new CustomEvent("hydro:goal-reached", {
          detail: { goal: this.dailyGoal, consumed },
          bubbles: true,
          composed: true
        })
      );
    }
  }
  undoLastDrink() {
    const entry = this.entries.pop();
    if (!entry) return;
    this.saveData();
    this.updateProgress();
    const consumed = this.getConsumed();
    const remaining = Math.max(0, this.dailyGoal - consumed);
    this.liveRegion.textContent = `Last entry removed: ${entry.amount} ml. Your updated water intake is ${consumed} ml out of ${this.dailyGoal} ml. ${remaining} ml remaining.`;
    this.dispatchEvent(
      new CustomEvent("hydro:undo", {
        detail: {
          amount: entry.amount,
          consumed
        },
        bubbles: true,
        composed: true
      })
    );
  }
  updateProgress() {
    const consumed = this.getConsumed();
    const remaining = Math.max(0, this.dailyGoal - consumed);
    const percentage = consumed / this.dailyGoal * 100;
    const visualPercentage = Math.min(100, percentage);
    this.progressFill.style.width = `${visualPercentage}%`;
    this.progressText.textContent = `${Math.round(percentage)}%`;
    this.totalText.textContent = `${consumed} ml consumed`;
    this.remainingText.textContent = `${remaining} ml remaining`;
    this.entriesText.textContent = `${this.entries.length} ${this.entries.length === 1 ? "drink" : "drinks"} logged`;
    const progressbar = this.panel.querySelector(
      '[role="progressbar"]'
    );
    progressbar.setAttribute(
      "aria-valuenow",
      String(Math.round(visualPercentage))
    );
    progressbar.setAttribute(
      "aria-valuetext",
      `${consumed} ml consumed out of ${this.dailyGoal} ml. ${remaining} ml remaining. ${Math.round(percentage)}% completed.`
    );
    const undoButton = this.panel.querySelector(
      ".hb-undo"
    );
    undoButton.disabled = this.entries.length === 0;
    const celebration = this.panel.querySelector(
      ".hb-celebration"
    );
    const reached = consumed >= this.dailyGoal;
    celebration.hidden = !reached;
    if (reached && !this.isCelebrating) {
      this.isCelebrating = true;
      this.mascot.classList.add("hb-goal-reached");
    } else if (!reached) {
      this.isCelebrating = false;
      this.mascot.classList.remove("hb-goal-reached");
    }
  }
};
if (typeof customElements !== "undefined" && !customElements.get("hydro-buddy")) {
  customElements.define("hydro-buddy", HydroBuddyElement);
}
export {
  HydroBuddyElement,
  createMascot
};
