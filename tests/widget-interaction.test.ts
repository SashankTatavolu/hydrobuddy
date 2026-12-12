
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi
} from "vitest";
import "../src/widget/hydro-buddy";

describe("HydroBuddy widget interactions", () => {
  let widget: HTMLElement;
  let shadow: ShadowRoot;

  beforeEach(() => {
    localStorage.clear();

    widget = document.createElement("hydro-buddy");
    widget.setAttribute("daily-goal", "1000");
    widget.setAttribute("reminders", "false");

    document.body.appendChild(widget);
    shadow = widget.shadowRoot!;
  });

  afterEach(() => {
    widget.remove();
    localStorage.clear();
  });

  it("opens the widget when the mascot is clicked", () => {
    const mascot = shadow.querySelector<HTMLButtonElement>(".hb-mascot")!;
    const panel = shadow.querySelector<HTMLElement>(".hb-panel")!;

    expect(panel.hidden).toBe(true);

    mascot.click();

    expect(panel.hidden).toBe(false);
    expect(mascot.getAttribute("aria-expanded")).toBe("true");
  });

  it("closes the widget when the close button is clicked", () => {
    const mascot = shadow.querySelector<HTMLButtonElement>(".hb-mascot")!;
    const panel = shadow.querySelector<HTMLElement>(".hb-panel")!;

    mascot.click();

    const closeButton =
      shadow.querySelector<HTMLButtonElement>(".hb-close")!;

    closeButton.click();

    expect(panel.hidden).toBe(true);
    expect(mascot.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes the widget when Escape is pressed", () => {
    const mascot = shadow.querySelector<HTMLButtonElement>(".hb-mascot")!;
    const panel = shadow.querySelector<HTMLElement>(".hb-panel")!;

    mascot.click();

    shadow.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true
      })
    );

    expect(panel.hidden).toBe(true);
  });

  it("updates the daily goal dynamically", () => {
    widget.setAttribute("daily-goal", "3000");

    const progressbar = shadow.querySelector('[role="progressbar"]');

    expect(progressbar?.getAttribute("aria-valuetext"))
        .toContain("3000 ml");
  });

  it("updates the accent color dynamically", () => {
    vi.stubGlobal("CSS", {
        supports: () => true
    });

    widget.setAttribute("accent-color", "#7C5CFC");

    const container = shadow.querySelector<HTMLElement>(".hb-container");

    expect(container?.style.getPropertyValue("--hb-accent"))
        .toBe("#7C5CFC");

    vi.unstubAllGlobals();
    });

  it("updates custom water amounts dynamically", () => {
    widget.setAttribute("amounts", "100,200,400");

    const buttons = shadow.querySelectorAll(".hb-amount");

    expect(buttons).toHaveLength(3);
    expect(
      Array.from(buttons).map(button => button.getAttribute("data-amount"))
    ).toEqual(["100", "200", "400"]);
  });


it("applies the dark theme dynamically", () => {
  widget.setAttribute("theme", "dark");

  const container = shadow.querySelector<HTMLElement>(".hb-container")!;

  expect(container.classList.contains("hb-dark")).toBe(true);
});

it("applies the light theme dynamically", () => {
  widget.setAttribute("theme", "light");

  const container = shadow.querySelector<HTMLElement>(".hb-container")!;

  expect(container.classList.contains("hb-dark")).toBe(false);
});

it("updates the widget position dynamically", () => {
  widget.setAttribute("position", "bottom-left");

  const container = shadow.querySelector<HTMLElement>(".hb-container")!;

  expect(container.classList.contains("hb-bottom-left")).toBe(true);
  expect(container.classList.contains("hb-bottom-right")).toBe(false);
});

it("updates mascot size dynamically", () => {
  widget.setAttribute("mascot-size", "large");

  const mascot = shadow.querySelector<HTMLElement>(".hb-mascot")!;

  expect(mascot.classList.contains("hb-mascot-large")).toBe(true);
});

it("updates custom title and subtitle dynamically", () => {
  widget.setAttribute("title", "Stay Hydrated");
  widget.setAttribute("subtitle", "Your daily hydration companion");

  expect(shadow.querySelector(".hb-title")?.textContent)
    .toBe("Stay Hydrated");

  expect(shadow.querySelector(".hb-subtitle")?.textContent)
    .toBe("Your daily hydration companion");
});

it("updates the reminder message dynamically", () => {
  widget.setAttribute("reminder-message", "Time to drink water!");

  expect(
    shadow.querySelector(".hb-reminder-message")?.textContent
  ).toBe("Time to drink water!");
});


it("follows system theme changes in auto mode", () => {
  let themeChangeHandler:
    | ((event: MediaQueryListEvent) => void)
    | undefined;

  const mockMediaQuery = {
    matches: true,
    media: "(prefers-color-scheme: dark)",
    addEventListener: vi.fn(
      (_event: string, handler: (event: MediaQueryListEvent) => void) => {
        themeChangeHandler = handler;
      }
    ),
    removeEventListener: vi.fn()
  };

  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue(mockMediaQuery)
  );

  widget.setAttribute("theme", "auto");

  const container = shadow.querySelector<HTMLElement>(".hb-container")!;

  // Initially, the operating system prefers dark mode.
  expect(container.classList.contains("hb-dark")).toBe(true);

  // Simulate switching to light mode.
  themeChangeHandler?.({
    matches: false
  } as MediaQueryListEvent);

  expect(container.classList.contains("hb-dark")).toBe(false);

  // Simulate switching back to dark mode.
  themeChangeHandler?.({
    matches: true
  } as MediaQueryListEvent);

  expect(container.classList.contains("hb-dark")).toBe(true);

  vi.unstubAllGlobals();
});


});
