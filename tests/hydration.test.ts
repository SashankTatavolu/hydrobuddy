
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import "../src/widget/hydro-buddy";

describe("HydroBuddy hydration tracking", () => {
  let widget: HTMLElement;

  beforeEach(() => {
    localStorage.clear();

    vi.stubGlobal("crypto", {
      randomUUID: () => "test-entry-id"
    });

    widget = document.createElement("hydro-buddy");
    widget.setAttribute("daily-goal", "1000");
    widget.setAttribute("reminders", "false");

    document.body.appendChild(widget);
  });

  afterEach(() => {
    widget.remove();
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("adds 250 ml to the daily water intake", () => {
    const shadow = widget.shadowRoot!;

    const button = shadow.querySelector<HTMLButtonElement>(
      '.hb-amount[data-amount="250"]'
    )!;

    button.click();

    expect(
      shadow.querySelector(".hb-total")?.textContent
    ).toBe("250 ml consumed");
  });

  it("calculates the total when multiple drinks are added", () => {
    const shadow = widget.shadowRoot!;

    shadow
      .querySelector<HTMLButtonElement>('.hb-amount[data-amount="250"]')!
      .click();

    shadow
      .querySelector<HTMLButtonElement>('.hb-amount[data-amount="500"]')!
      .click();

    expect(
      shadow.querySelector(".hb-total")?.textContent
    ).toBe("750 ml consumed");
  });

  it("undoes the last water entry", () => {
    const shadow = widget.shadowRoot!;

    shadow
      .querySelector<HTMLButtonElement>('.hb-amount[data-amount="250"]')!
      .click();

    shadow
      .querySelector<HTMLButtonElement>('.hb-amount[data-amount="500"]')!
      .click();

    shadow
      .querySelector<HTMLButtonElement>(".hb-undo")!
      .click();

    expect(
      shadow.querySelector(".hb-total")?.textContent
    ).toBe("250 ml consumed");
  });

  it("updates hydration progress correctly", () => {
    const shadow = widget.shadowRoot!;

    shadow
      .querySelector<HTMLButtonElement>('.hb-amount[data-amount="500"]')!
      .click();

    const progressbar = shadow.querySelector('[role="progressbar"]');

    expect(progressbar?.getAttribute("aria-valuenow")).toBe("50");
  });


  it("saves water intake to localStorage", () => {
    const shadow = widget.shadowRoot!;

    shadow
      .querySelector<HTMLButtonElement>('.hb-amount[data-amount="250"]')!
      .click();

    const date = new Date();
    const localDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");

    const savedData = localStorage.getItem(
      `hydrobuddy:daily:${localDate}`
    );

    expect(savedData).not.toBeNull();

    const parsedData = JSON.parse(savedData!);

    expect(parsedData.entries).toHaveLength(1);
    expect(parsedData.entries[0].amount).toBe(250);
  });

  it("restores previously saved water intake", () => {
    const shadow = widget.shadowRoot!;

    shadow
      .querySelector<HTMLButtonElement>('.hb-amount[data-amount="250"]')!
      .click();

    // Remove the existing widget.
    widget.remove();

    // Create a fresh widget using the same localStorage data.
    widget = document.createElement("hydro-buddy");
    widget.setAttribute("daily-goal", "1000");
    widget.setAttribute("reminders", "false");

    document.body.appendChild(widget);

    expect(
      widget.shadowRoot?.querySelector(".hb-total")?.textContent
    ).toBe("250 ml consumed");
  });

  it("handles corrupted localStorage data safely", () => {
    const date = new Date();
    const localDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");

    const storageKey = `hydrobuddy:daily:${localDate}`;

    // Disconnect the initial widget before injecting corrupted data.
    widget.remove();

    localStorage.setItem(storageKey, "{ invalid JSON");

    widget = document.createElement("hydro-buddy");
    widget.setAttribute("daily-goal", "1000");
    widget.setAttribute("reminders", "false");

    document.body.appendChild(widget);

    expect(
      widget.shadowRoot?.querySelector(".hb-total")?.textContent
    ).toBe("0 ml consumed");
  });

});
