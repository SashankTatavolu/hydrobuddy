
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi
} from "vitest";

import { ReminderScheduler } from "../src/core/reminders";

describe("ReminderScheduler", () => {
  let onReminder: ReturnType<typeof vi.fn>;
  let scheduler: ReminderScheduler;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 12, 10, 0, 0));

    onReminder = vi.fn();

    // Keep the document visible during tests.
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false
    });
  });

  afterEach(() => {
    scheduler?.destroy();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("triggers a reminder after the configured interval", () => {
    scheduler = new ReminderScheduler(
      {
        intervalMinutes: 5,
        startTime: "09:00",
        endTime: "21:00"
      },
      onReminder
    );

    vi.advanceTimersByTime(5 * 60_000);

    expect(onReminder).toHaveBeenCalledTimes(1);
  });

  it("does not trigger before the configured interval", () => {
    scheduler = new ReminderScheduler(
      { intervalMinutes: 5 },
      onReminder
    );

    vi.advanceTimersByTime(4 * 60_000);

    expect(onReminder).not.toHaveBeenCalled();
  });

  it("waits until active hours begin", () => {
    vi.setSystemTime(new Date(2026, 11, 12, 8, 0, 0));

    scheduler = new ReminderScheduler(
      {
        intervalMinutes: 1,
        startTime: "09:00",
        endTime: "21:00"
      },
      onReminder
    );

    vi.advanceTimersByTime(60 * 60_000);

    expect(onReminder).toHaveBeenCalledTimes(1);
  });

  it("does not repeat while waiting for user action", () => {
    scheduler = new ReminderScheduler(
      { intervalMinutes: 1 },
      onReminder
    );

    vi.advanceTimersByTime(60_000);
    vi.advanceTimersByTime(10 * 60_000);

    expect(onReminder).toHaveBeenCalledTimes(1);
  });

  it("schedules the next reminder after water is logged", () => {
    scheduler = new ReminderScheduler(
      { intervalMinutes: 5 },
      onReminder
    );

    vi.advanceTimersByTime(5 * 60_000);

    scheduler.recordActivity();

    vi.advanceTimersByTime(5 * 60_000);

    expect(onReminder).toHaveBeenCalledTimes(2);
  });

  it("snoozes a reminder for the configured duration", () => {
    scheduler = new ReminderScheduler(
      {
        intervalMinutes: 1,
        snoozeMinutes: 10
      },
      onReminder
    );

    vi.advanceTimersByTime(60_000);

    expect(onReminder).toHaveBeenCalledTimes(1);

    scheduler.snooze();

    vi.advanceTimersByTime(9 * 60_000);

    expect(onReminder).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(60_000);

    expect(onReminder).toHaveBeenCalledTimes(2);
  });

  it("pauses reminders", () => {
    scheduler = new ReminderScheduler(
      { intervalMinutes: 1 },
      onReminder
    );

    scheduler.pause();

    expect(scheduler.isPaused()).toBe(true);

    vi.advanceTimersByTime(5 * 60_000);

    expect(onReminder).not.toHaveBeenCalled();
  });

  it("resumes reminders after a pause", () => {
    scheduler = new ReminderScheduler(
      { intervalMinutes: 1 },
      onReminder
    );

    scheduler.pause();
    scheduler.resume();

    expect(scheduler.isPaused()).toBe(false);

    vi.advanceTimersByTime(60_000);

    expect(onReminder).toHaveBeenCalledTimes(1);
  });

  it("does not trigger reminders when disabled", () => {
    scheduler = new ReminderScheduler(
      {
        enabled: false,
        intervalMinutes: 1
      },
      onReminder
    );

    vi.advanceTimersByTime(5 * 60_000);

    expect(onReminder).not.toHaveBeenCalled();
  });

  it("does not trigger reminders after destroy", () => {
    scheduler = new ReminderScheduler(
      { intervalMinutes: 1 },
      onReminder
    );

    scheduler.destroy();

    vi.advanceTimersByTime(5 * 60_000);

    expect(onReminder).not.toHaveBeenCalled();
  });

  it("rejects an invalid reminder interval", () => {
    expect(() => {
      new ReminderScheduler(
        { intervalMinutes: 0 },
        onReminder
      );
    }).toThrow("Reminder interval must be at least 1 minute.");
  });

  it("rejects invalid active hours", () => {
    expect(() => {
      new ReminderScheduler(
        { startTime: "25:00" },
        onReminder
      );
    }).toThrow("Invalid reminder active hours.");
  });

  it("rejects an invalid snooze duration", () => {
    expect(() => {
      new ReminderScheduler(
        { snoozeMinutes: 0 },
        onReminder
      );
    }).toThrow("Snooze duration must be at least 1 minute.");
  });


  it("allows reminders during overnight active hours", () => {
    vi.setSystemTime(new Date(2026, 11, 12, 22, 0, 0));

    scheduler = new ReminderScheduler(
      {
        intervalMinutes: 5,
        startTime: "22:00",
        endTime: "06:00"
      },
      onReminder
    );

    vi.advanceTimersByTime(5 * 60_000);

    expect(onReminder).toHaveBeenCalledTimes(1);
  });

  it("waits until overnight active hours begin", () => {
    vi.setSystemTime(new Date(2026, 11, 12, 20, 0, 0));

    scheduler = new ReminderScheduler(
      {
        intervalMinutes: 1,
        startTime: "22:00",
        endTime: "06:00"
      },
      onReminder
    );

    vi.advanceTimersByTime(2 * 60 * 60_000);

    expect(onReminder).toHaveBeenCalledTimes(1);
  });

  it("does not trigger while the browser tab is hidden", () => {
    scheduler = new ReminderScheduler(
      { intervalMinutes: 1 },
      onReminder
    );

    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true
    });

    vi.advanceTimersByTime(60_000);

    expect(onReminder).not.toHaveBeenCalled();
  });

  it("checks overdue reminders when the browser tab becomes visible", () => {
    scheduler = new ReminderScheduler(
      { intervalMinutes: 1 },
      onReminder
    );

    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true
    });

    vi.advanceTimersByTime(60_000);

    expect(onReminder).not.toHaveBeenCalled();

    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false
    });

    document.dispatchEvent(new Event("visibilitychange"));

    expect(onReminder).toHaveBeenCalledTimes(1);
  });

});
