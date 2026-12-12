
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
}

let widget: HTMLElement | null = null;
let previousReminders: boolean | undefined;

function updatePreview(settings: PreviewSettings) {
  const mustRecreate =
    !widget || previousReminders !== settings.reminders;

  if (mustRecreate) {
    widget?.remove();

    widget = document.createElement("hydro-buddy");

    widget.setAttribute("daily-goal", String(settings.goal));
    widget.setAttribute("theme", settings.theme);
    widget.setAttribute("position", settings.position);
    widget.setAttribute("mascot-size", settings.size);
    widget.setAttribute("accent-color", settings.accent);
    widget.setAttribute("title", settings.title);
    widget.setAttribute("subtitle", settings.subtitle);
    widget.setAttribute("reminders", String(settings.reminders));

    document.body.appendChild(widget);
    previousReminders = settings.reminders;
    return;
  }

  widget.setAttribute("daily-goal", String(settings.goal));
  widget.setAttribute("theme", settings.theme);
  widget.setAttribute("position", settings.position);
  widget.setAttribute("mascot-size", settings.size);
  widget.setAttribute("accent-color", settings.accent);
  widget.setAttribute("title", settings.title);
  widget.setAttribute("subtitle", settings.subtitle);
}

window.addEventListener("message", (event: MessageEvent) => {
  if (event.source !== window.parent) return;

  const settings = event.data as PreviewSettings;

  if (
    !settings ||
    typeof settings.goal !== "number" ||
    typeof settings.reminders !== "boolean"
  ) {
    return;
  }

  updatePreview(settings);
});
