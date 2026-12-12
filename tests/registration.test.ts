
import { describe, it, expect } from "vitest";
import "../src/widget/hydro-buddy";

describe("HydroBuddy registration", () => {
  it("registers the hydro-buddy custom element", () => {
    expect(
      customElements.get("hydro-buddy")
    ).toBeDefined();
  });
});
