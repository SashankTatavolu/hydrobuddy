
export interface ReminderOptions {
  enabled: boolean;
  intervalMinutes: number;
  startTime: string;
  endTime: string;
  snoozeMinutes: number;
}

const DEFAULT_OPTIONS: ReminderOptions = {
  enabled: true,
  intervalMinutes: 60,
  startTime: "09:00",
  endTime: "21:00",
  snoozeMinutes: 10
};

export class ReminderScheduler {
  private options: ReminderOptions;
  private timer?: ReturnType<typeof setTimeout>;
  private nextDueAt = 0;
  private paused = false;
  private waitingForAction = false;
  private destroyed = false;

  constructor(
    options: Partial<ReminderOptions>,
    private onReminder: () => void
  ) {
    this.options = {
      ...DEFAULT_OPTIONS,
      ...options
    };

    this.validateOptions();
    this.nextDueAt =
      Date.now() + this.options.intervalMinutes * 60_000;

    document.addEventListener(
      "visibilitychange",
      this.handleVisibility
    );

    this.schedule();
  }

  private validateOptions() {
    const { startTime, endTime } = this.options;

    const validTime = (value: string) =>
      /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

    if (!validTime(startTime) || !validTime(endTime)) {
      throw new Error("Invalid reminder active hours.");
    }

    if (
      !Number.isFinite(this.options.intervalMinutes) ||
      this.options.intervalMinutes < 1
    ) {
      throw new Error("Reminder interval must be at least 1 minute.");
    }

    if (
      !Number.isFinite(this.options.snoozeMinutes) ||
      this.options.snoozeMinutes < 1
    ) {
      throw new Error("Snooze duration must be at least 1 minute.");
    }
  }

  private getMinutes(date: Date): number {
    return date.getHours() * 60 + date.getMinutes();
  }

  private getAllowedTime(now: Date): number {
    const [startHour, startMinute] =
      this.options.startTime.split(":").map(Number);

    const [endHour, endMinute] =
      this.options.endTime.split(":").map(Number);

    const start = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;
    const current = this.getMinutes(now);

    const allowed = (date: Date) => {
      date.setHours(startHour, startMinute, 0, 0);
      return date.getTime();
    };

    // Normal daytime schedule.
    if (start < end) {
      if (current < start) return allowed(new Date(now));

      if (current >= end) {
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return allowed(tomorrow);
      }

      return now.getTime();
    }

    // Overnight schedule, e.g. 22:00–06:00.
    if (current >= start || current < end) {
      return now.getTime();
    }

    return allowed(new Date(now));
  }

  private schedule() {
    this.clearTimer();

    if (
      this.destroyed ||
      this.paused ||
      !this.options.enabled ||
      this.waitingForAction
    ) {
      return;
    }

    const now = new Date();

    const dueAt = Math.max(
      this.nextDueAt,
      this.getAllowedTime(now)
    );

    this.timer = setTimeout(
      () => this.checkReminder(),
      Math.max(0, dueAt - Date.now())
    );
  }

  private checkReminder() {
    if (this.destroyed || this.paused) return;

    if (document.hidden) {
      // Recheck when the tab becomes visible.
      return;
    }

    if (Date.now() < this.nextDueAt) {
      this.schedule();
      return;
    }

    if (Date.now() < this.getAllowedTime(new Date())) {
      this.schedule();
      return;
    }

    this.waitingForAction = true;
    this.onReminder();
  }

  private handleVisibility = () => {
    if (!document.hidden) {
      this.checkReminder();
    }
  };

  private clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }

  // Call when the user logs water.
  recordActivity() {
    if (this.destroyed) return;

    this.waitingForAction = false;
    this.nextDueAt =
      Date.now() + this.options.intervalMinutes * 60_000;

    this.schedule();
  }

  // Postpone the current reminder.
  snooze() {
    if (this.destroyed) return;

    this.waitingForAction = false;
    this.nextDueAt =
      Date.now() + this.options.snoozeMinutes * 60_000;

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
    this.nextDueAt =
      Date.now() + this.options.intervalMinutes * 60_000;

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
}
