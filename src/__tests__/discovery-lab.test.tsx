import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import ActivityExperiment from "@/features/discovery-lab/components/ActivityExperiment";
import DiscoveryLabPlayer from "@/features/discovery-lab/components/DiscoveryLabPlayer";
import { activities } from "@/features/discovery-lab/content/activities";
import { checkNumber, checkShape, runSequence, testExamples } from "@/features/discovery-lab/lib/evaluate";

const [discover, explore, build, create] = activities;

describe("Discovery Lab evaluation", () => {
  it("repeats pairs and checks both the prediction and the addition rule", () => {
    expect(checkShape(discover, "Circle").correct).toBe(true);
    expect(checkShape(discover, "Square").correct).toBe(false);
    expect(checkNumber(explore, 9, 2).correct).toBe(false);
    expect(checkNumber(explore, 10, 1).correct).toBe(false);
    expect(checkNumber(explore, 10, 2).correct).toBe(true);
  });

  it("executes both instructions in the selected order on every run", () => {
    expect(runSequence(build, 0)).toMatchObject({ correct: true, message: expect.stringContaining("2 + 3 = 5. 5 × 2 = 10.") });
    expect(runSequence(build, 1)).toMatchObject({ correct: false, message: expect.stringContaining("2 × 2 = 4. 4 + 3 = 7.") });
    expect(runSequence(build, 0)).toEqual(runSequence(build, 0));
  });

  it("checks the coverage of distinct colours including empty and redundant example baskets", () => {
    expect(testExamples(create, []).message).toContain("0 of 3");
    expect(testExamples(create, ["Small red apple", "Large red apple"]).message).toContain("1 of 3");
    expect(testExamples(create, ["Green apple", "Yellow apple", "Small red apple"]).correct).toBe(true);
  });
});

describe("misconception-targeted feedback", () => {
  it("names the finished-sequence misconception for Square and the second-of-pair misconception for Triangle", () => {
    const square = checkShape(discover, "Square");
    expect(square.correct).toBe(false);
    expect(square.message).toMatch(/pair that repeats/i);
    const triangle = checkShape(discover, "Triangle");
    expect(triangle.correct).toBe(false);
    expect(triangle.message).toMatch(/second shape of the pair/i);
  });

  it("names the order misconception for the wrong instruction order", () => {
    const wrong = runSequence(build, 1);
    expect(wrong.correct).toBe(false);
    expect(wrong.message).toContain("2 × 2 = 4. 4 + 3 = 7.");
    expect(wrong.message).toMatch(/order matters/i);
  });

  it("names the coverage misconception for an incomplete basket", () => {
    const incomplete = testExamples(create, ["Small red apple", "Large red apple"]);
    expect(incomplete.correct).toBe(false);
    expect(incomplete.message).toMatch(/same colour/i);
    expect(incomplete.message).toMatch(/missing colour: green, yellow/i);
  });

  it("leaves the correct-answer branches unchanged", () => {
    expect(checkShape(discover, "Circle").message).toBe(
      "The pair repeats: circle, then triangle. A circle starts the next pair.",
    );
    expect(checkNumber(explore, 10, 2).message).toBe(
      "Add 2 each time. From 8, one more jump of 2 lands on 10.",
    );
    expect(runSequence(build, 0).message).toBe(
      "2 + 3 = 5. 5 × 2 = 10. You reached the target. The second instruction uses the result of the first. Swap them to see what changes.",
    );
    expect(testExamples(create, ["Green apple", "Yellow apple", "Small red apple"]).message).toBe(
      "Every test apple matched. Your basket covered each test colour. A second red apple alone would still leave other colours out.",
    );
  });
});

describe("activity controls and feedback", () => {
  const scenarios = [
    { activity: discover, wrong: ["Triangle"], right: ["Circle"], submit: "Check answer", success: /starts the next pair/i },
    { activity: explore, wrong: ["9", "Add 2"], right: ["10"], submit: "Check answer", success: /lands on 10/i },
    { activity: build, wrong: ["Multiply by 2, then add 3"], right: ["Add 3, then multiply by 2"], submit: "Run machine", success: /5 × 2 = 10/i },
    { activity: create, wrong: ["Small red apple"], right: ["Green apple", "Yellow apple"], submit: "Test basket", success: /every test apple matched/i },
  ];
  it.each(scenarios)("supports an attempt, a revised answer and a full reset in $activity.title", async ({ activity, wrong, right, submit, success }) => {
    const user = userEvent.setup();
    render(<ActivityExperiment activity={activity} />);
    const role = activity.id === "create" ? "checkbox" : "radio";
    for (const name of wrong) await user.click(screen.getByRole(role, { name }));
    const run = screen.getByRole("button", { name: submit });
    await user.click(run);
    expect(screen.getByRole("status")).toHaveTextContent(/try this/i);
    for (const name of right) await user.click(screen.getByRole(role, { name }));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await user.click(run);
    expect(screen.getByRole("status")).toHaveTextContent(success);
    await user.click(screen.getByRole("button", { name: "Start again" }));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    for (const option of screen.getAllByRole(role)) expect(option).not.toBeChecked();
  });
});

describe("three-tier hints", () => {
  it("reveals hints one tier at a time in order", async () => {
    const user = userEvent.setup();
    render(<ActivityExperiment activity={explore} />);

    expect(screen.queryByText("Hint 1")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Need a hint?" }));
    expect(screen.getByText("Hint 1")).toBeVisible();
    expect(screen.queryByText("Hint 2")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Show hint 2" }));
    expect(screen.getByText("Hint 2")).toBeVisible();
    expect(screen.queryByText("Hint 3")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Show hint 3" }));
    expect(screen.getByText("Hint 3")).toBeVisible();
    expect(screen.queryByRole("button", { name: /hint/i })).toBeNull();
  });

  it("never states the answer in the final hint", () => {
    expect(discover.hints[2]).not.toMatch(/\bCircle\b/);
    expect(explore.hints[2]).not.toMatch(/\b10\b/);
    expect(build.hints[2]).not.toMatch(/10/);
    expect(create.hints[2]).not.toMatch(/green|yellow/i);
  });

  it("does not clear or penalise feedback when a hint is shown", async () => {
    const user = userEvent.setup();
    render(<ActivityExperiment activity={discover} />);

    await user.click(screen.getByRole("radio", { name: "Square" }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.getByRole("status")).toHaveTextContent(/try this/i);

    await user.click(screen.getByRole("button", { name: "Need a hint?" }));
    expect(screen.getByRole("status")).toHaveTextContent(/try this/i);
    expect(screen.getByText("Hint 1")).toBeVisible();
  });

  it("resets the hint ladder with the form", async () => {
    const user = userEvent.setup();
    render(<ActivityExperiment activity={discover} />);

    await user.click(screen.getByRole("button", { name: "Need a hint?" }));
    expect(screen.getByText("Hint 1")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Start again" }));
    expect(screen.queryByText("Hint 1")).toBeNull();
    expect(screen.getByRole("button", { name: "Need a hint?" })).toBeVisible();
  });
});

describe("narrative brief", () => {
  it("is collapsed by default and skippable in the player", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    const summary = screen.getByText(/Story brief:/i);
    expect(summary).toBeVisible();
    const details = summary.closest("details")!;
    expect(details.open).toBe(false);

    await user.click(summary);
    expect(details.open).toBe(true);
  });
});

describe("accessible representations", () => {
  it("describes the explore number line from its own numbers", () => {
    render(<ActivityExperiment activity={explore} />);

    const caption = screen.getByText(/A number line/);
    expect(caption.tagName).toBe("FIGCAPTION");
    for (const n of explore.numbers) expect(caption).toHaveTextContent(String(n));
  });

  it("describes the build number machine from its own fields", () => {
    render(<ActivityExperiment activity={build} />);

    const caption = screen.getByText(/A number machine/);
    expect(caption.tagName).toBe("FIGCAPTION");
    expect(caption).toHaveTextContent(`start at ${build.start}`);
    expect(caption).toHaveTextContent("add 3, multiply by 2");
    expect(caption).toHaveTextContent(`target ${build.target}`);
  });

  it("renders no representation figcaption for discover or create", () => {
    const { container: discoverContainer } = render(<ActivityExperiment activity={discover} />);
    expect(discoverContainer.querySelector("figcaption")).toBeNull();

    const { container: createContainer } = render(<ActivityExperiment activity={create} />);
    expect(createContainer.querySelector("figcaption")).toBeNull();
  });

  it("keeps the form described by the instruction id", () => {
    const { container } = render(<ActivityExperiment activity={explore} />);

    expect(container.querySelector("form")).toHaveAttribute("aria-describedby", "explore-instruction");
  });
});

describe("Kiswahili evaluator messages", () => {
  it("returns a Kiswahili squash message for the Square misconception", () => {
    const sw = checkShape(discover, "Square", "sw");
    expect(sw.correct).toBe(false);
    expect(sw.message).toMatch(/Mraba/);
    expect(checkShape(discover, "Square").message).toMatch(/square hasn't appeared/i);
  });

  it("keeps the arithmetic while translating the order diagnostic", () => {
    const sw = runSequence(build, 1, "sw");
    expect(sw.correct).toBe(false);
    expect(sw.message).toContain("2 × 2 = 4. 4 + 3 = 7.");
    expect(sw.message).toMatch(/Mpangilio ni muhimu/);
  });

  it("translates the coverage message for an incomplete basket", () => {
    const sw = testExamples(create, ["Small red apple", "Large red apple"], "sw");
    expect(sw.correct).toBe(false);
    expect(sw.message).toMatch(/kati ya 3/);
    expect(sw.message).toMatch(/rangi inayokosekana: green, yellow/);
  });
});
