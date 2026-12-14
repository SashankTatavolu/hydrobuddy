
import "hydrobuddy";

interface PreviewSettings {
  goal: number;
  theme: string;
  position: string;
  size: string;
  accent: string;
  title: string;
  subtitle: string;
  reminders: boolean;
  reminderInterval: number;
  reminderMessage: string;
  amounts: string;
  startTime: string;
  endTime: string;
}

let widget: HTMLElement | null = null;
let previousConnectionSettings = "";

function updatePreview(settings: PreviewSettings) {
  const connectionSettings = JSON.stringify({
    reminders: settings.reminders,
    reminderInterval: settings.reminderInterval,
    startTime: settings.startTime,
    endTime: settings.endTime,
  });

  const mustRecreate =
    !widget || previousConnectionSettings !== connectionSettings;

  if (mustRecreate) {
    widget?.remove();

    const newWidget = document.createElement("hydro-buddy");

    newWidget.setAttribute("reminders", String(settings.reminders));
    newWidget.setAttribute(
      "reminder-interval",
      String(settings.reminderInterval)
    );
    newWidget.setAttribute("start-time", settings.startTime);
    newWidget.setAttribute("end-time", settings.endTime);

    // Set the remaining attributes before connecting.
    applyDynamicSettings(newWidget, settings);

    document.body.appendChild(newWidget);

    widget = newWidget;
    previousConnectionSettings = connectionSettings;

    return;
  }

  if (!widget) return;

  applyDynamicSettings(widget, settings);
}

function applyDynamicSettings(
  element: HTMLElement,
  settings: PreviewSettings
) {
  element.setAttribute("daily-goal", String(settings.goal));
  element.setAttribute("theme", settings.theme);
  element.setAttribute("position", settings.position);
  element.setAttribute("mascot-size", settings.size);
  element.setAttribute("accent-color", settings.accent);
  element.setAttribute("title", settings.title);
  element.setAttribute("subtitle", settings.subtitle);
  element.setAttribute("reminder-message", settings.reminderMessage);
  element.setAttribute("amounts", settings.amounts);
}

window.addEventListener("message", (event: MessageEvent) => {
  // Accept messages only from the parent playground window.
  if (event.source !== window.parent) return;

  const settings = event.data as PreviewSettings;

  if (
    !settings ||
    typeof settings.goal !== "number" ||
    typeof settings.reminders !== "boolean" ||
    typeof settings.reminderInterval !== "number" ||
    typeof settings.reminderMessage !== "string" ||
    typeof settings.amounts !== "string" ||
    typeof settings.startTime !== "string" ||
    typeof settings.endTime !== "string"
  ) {
    return;
  }

  updatePreview(settings);
});
