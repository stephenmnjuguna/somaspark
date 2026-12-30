import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import DiscoveryLabPlayer from "@/features/discovery-lab/components/DiscoveryLabPlayer";
import { activities } from "@/features/discovery-lab/content/activities";
import { GuardrailProfileSchema } from "@/features/discovery-lab/guardrails/schema";

function playerZone() {
  return screen.getByRole("tablist").parentElement!;
}

function leaveZone() {
  const zone = playerZone();
  fireEvent.pointerLeave(zone, { pointerType: "mouse" });
  fireEvent.pointerOut(zone, { pointerType: "mouse" });
}

describe("DiscoveryLabPlayer tabs", () => {
  afterEach(() => {
    window.history.pushState({}, "", "/");
  });

  it("renders no panel when idle and previews on mouse enter", async () => {
    const { container } = render(<DiscoveryLabPlayer activities={activities} />);

    expect(screen.queryByRole("tabpanel")).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByText(/Pick an activity above/)).toBeNull();
    expect(container.querySelector("[aria-live]")).toHaveTextContent("");

    fireEvent.pointerEnter(screen.getByRole("tab", { name: /Number steps/i }), { pointerType: "mouse" });
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveAttribute("aria-selected", "true");
    expect(container.querySelector("[aria-live]")).toHaveTextContent("Previewing Number steps. Click to keep it.");
    const form = document.querySelector("form")!;
    expect(form).toHaveAttribute("aria-describedby", "explore-instruction");
    expect(document.getElementById("explore-instruction")).not.toBeNull();

    leaveZone();
    expect(screen.queryByRole("tabpanel")).toBeNull();
    expect(screen.queryByRole("radio", { name: "10" })).toBeNull();
  });

  it("locks on click, persists after leaving, and hides on second click", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    fireEvent.pointerEnter(screen.getByRole("tab", { name: /Number steps/i }), { pointerType: "mouse" });
    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    const lockedTab = screen.getByRole("tab", { name: /Number steps/i });
    expect(lockedTab).toHaveAttribute("data-locked", "true");
    expect(within(lockedTab).getByText("Locked")).toBeVisible();

    leaveZone();
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();

    fireEvent.pointerEnter(screen.getByRole("tab", { name: /Apple sorter/i }), { pointerType: "mouse" });
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
    expect(screen.queryByRole("checkbox", { name: "Large red apple" })).toBeNull();

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    expect(screen.queryByRole("tabpanel")).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("ignores touch enter, moves focus with arrows, and locks with Enter", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    fireEvent.pointerEnter(screen.getByRole("tab", { name: /Apple sorter/i }), { pointerType: "touch" });
    expect(screen.queryByRole("tabpanel")).toBeNull();

    const first = screen.getByRole("tab", { name: /Shape trail/i });
    first.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveFocus();
    expect(screen.queryByRole("tabpanel")).toBeNull();

    await user.keyboard("{Enter}");
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveAttribute("data-locked", "true");
  });

  it("keeps the lock and activity when the form is reset", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    await user.click(screen.getByRole("radio", { name: "10" }));
    await user.click(screen.getByRole("button", { name: "Start again" }));

    expect(screen.getByRole("tab", { name: /Number steps/i })).toHaveAttribute("data-locked", "true");
    expect(screen.getByRole("radio", { name: "10" })).not.toBeChecked();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("shows and locks the hashed activity on mount", () => {
    window.history.pushState({}, "", "/#build");
    render(<DiscoveryLabPlayer activities={activities} />);

    expect(screen.getByRole("radio", { name: "Add 3, then multiply by 2" })).toBeVisible();
    const tab = screen.getByRole("tab", { name: /Number machine/i });
    expect(tab).toHaveAttribute("data-locked", "true");
    expect(within(tab).getByText("Locked")).toBeVisible();
  });

  it("renders only the tabs a guardrail profile allows", async () => {
    const user = userEvent.setup();
    const guardrails = GuardrailProfileSchema.parse({ allowedActivityKinds: ["explore"] });
    render(<DiscoveryLabPlayer activities={activities} guardrails={guardrails} />);

    expect(screen.getAllByRole("tab")).toHaveLength(1);
    expect(screen.getByRole("tab", { name: /Number steps/i })).toBeVisible();
    expect(screen.queryByRole("tab", { name: /Shape trail/i })).toBeNull();

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    expect(screen.getByRole("radio", { name: "10" })).toBeVisible();
  });

  it("hides the hint button when hintPolicy is off", async () => {
    const user = userEvent.setup();
    const guardrails = GuardrailProfileSchema.parse({ hintPolicy: "off" });
    render(<DiscoveryLabPlayer activities={activities} guardrails={guardrails} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    expect(screen.queryByRole("button", { name: "Need a hint?" })).toBeNull();
  });

  it("shows the hint button only after an attempt when hintPolicy is on-request", async () => {
    const user = userEvent.setup();
    const guardrails = GuardrailProfileSchema.parse({ hintPolicy: "on-request" });
    render(<DiscoveryLabPlayer activities={activities} guardrails={guardrails} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    expect(screen.queryByRole("button", { name: "Need a hint?" })).toBeNull();

    await user.click(screen.getByRole("radio", { name: "Square" }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.getByRole("button", { name: "Need a hint?" })).toBeVisible();
  });

  it("shows the discover poster, transcript and no Play button with no guardrails prop", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));

    expect(
      screen.getByAltText("A caregiver and a young child share a laptop and smile together."),
    ).toBeVisible();
    expect(screen.getByText("Read the transcript")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Play" })).toBeNull();
  });

  it("shows the media-off fallback and keeps the transcript when mediaEnabled is false", async () => {
    const user = userEvent.setup();
    const guardrails = GuardrailProfileSchema.parse({ mediaEnabled: false });
    render(<DiscoveryLabPlayer activities={activities} guardrails={guardrails} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));

    expect(
      screen.queryByAltText("A caregiver and a young child share a laptop and smile together."),
    ).toBeNull();
    expect(screen.getByText("Media is turned off.")).toBeVisible();
    expect(screen.getByText("Read the transcript")).toBeVisible();
  });

  it("renders no MediaSlot for an activity without a media slot", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));

    expect(screen.queryByText("Read the transcript")).toBeNull();
    expect(screen.queryByText("Media is turned off.")).toBeNull();
    expect(screen.queryByRole("img")).toBeNull();
  });
});

describe("DiscoveryLabPlayer grown-ups settings", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    window.sessionStorage.clear();
    window.history.pushState({}, "", "/");
  });

  it("keeps today's behaviour with no prop and no stored profile", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    expect(screen.getAllByRole("tab")).toHaveLength(4);
    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    expect(screen.getByRole("button", { name: "Need a hint?" })).toBeVisible();
  });

  it("hides the hint button after an attempt when hintPolicy is set to off", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    const toggle = screen.getByRole("button", { name: "For grown-ups" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    await user.click(screen.getByRole("radio", { name: "Off" }));

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    await user.click(screen.getByRole("radio", { name: "Square" }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.queryByRole("button", { name: "Need a hint?" })).toBeNull();
  });

  it("narrows the tabs to the checked activity kinds", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("button", { name: "For grown-ups" }));
    await user.click(screen.getByRole("checkbox", { name: "explore" }));

    expect(screen.getAllByRole("tab")).toHaveLength(1);
    expect(screen.getByRole("tab", { name: /Number steps/i })).toBeVisible();
  });

  it("returns to all four tabs after clearing saved settings", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("button", { name: "For grown-ups" }));
    await user.click(screen.getByRole("checkbox", { name: "explore" }));
    expect(screen.getAllByRole("tab")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Clear saved settings" }));
    expect(screen.getAllByRole("tab")).toHaveLength(4);
  });
});

describe("DiscoveryLabPlayer session checkpoints", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    window.sessionStorage.clear();
    window.history.pushState({}, "", "/");
  });

  it("shows no session line before any submission", () => {
    render(<DiscoveryLabPlayer activities={activities} />);

    expect(screen.queryByText(/This session:/)).toBeNull();
  });

  it("records a solved activity after a correct answer", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    await user.click(screen.getByRole("radio", { name: "Circle" }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));

    expect(screen.getByText(/This session:/)).toHaveTextContent("Shape trail — solved after 1 try");
  });

  it("shows tries without solved after a wrong answer", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    await user.click(screen.getByRole("radio", { name: "Square" }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));

    const line = screen.getByText(/This session:/);
    expect(line).toHaveTextContent("Shape trail — 1 try");
    expect(line).not.toHaveTextContent("solved");
  });

  it("keeps the session line when switching tabs", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    await user.click(screen.getByRole("radio", { name: "Circle" }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    expect(screen.getByText(/This session:/)).toHaveTextContent("Shape trail — solved after 1 try");
  });

  it("shows talkAbout for discover only", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    expect(screen.getByText("Talk about it: find three things in the room that repeat in a pattern.")).toBeVisible();

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    expect(screen.queryByText(/Talk about it:/)).toBeNull();
  });

  it("writes nothing to sessionStorage when an activity is tried", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    await user.click(screen.getByRole("radio", { name: "Circle" }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));

    expect(window.sessionStorage.length).toBe(0);
  });
});

describe("DiscoveryLabPlayer caregiver notes", () => {
  afterEach(() => {
    window.history.pushState({}, "", "/");
  });

  it("renders the discover note closed by default and opens it on click", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    const summary = screen.getByText("For grown-ups: what the tricky answers mean");
    const details = summary.closest("details")!;
    expect(details.open).toBe(false);

    await user.click(summary);
    expect(details.open).toBe(true);
    expect(details).toHaveTextContent(/finished list/i);
    expect(details).toHaveTextContent(/second shape of the pair/i);
  });

  it("renders a note on explore and create too", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Number steps/i }));
    const exploreNote = screen.getByText("For grown-ups: what the tricky answers mean").closest("details")!;
    expect(exploreNote.open).toBe(false);
    expect(exploreNote).toHaveTextContent(/count the steps from one to the next/i);

    await user.click(screen.getByRole("tab", { name: /Apple sorter/i }));
    const createNote = screen.getByText("For grown-ups: what the tricky answers mean").closest("details")!;
    expect(createNote.open).toBe(false);
    expect(createNote).toHaveTextContent(/no example for/i);
  });
});

describe("DiscoveryLabPlayer Kiswahili toggle", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    window.sessionStorage.clear();
    window.history.pushState({}, "", "/");
  });

  it("switches the shown activity to Kiswahili", async () => {
    const user = userEvent.setup();
    render(<DiscoveryLabPlayer activities={activities} />);

    await user.click(screen.getByRole("tab", { name: /Shape trail/i }));
    await user.click(screen.getByRole("button", { name: "Switch language to Kiswahili" }));

    expect(screen.getByRole("tab", { name: /Njia ya maumbo/i })).toBeVisible();
    expect(screen.getByText("Sema au chora kila umbo. Lipi linalofuata?")).toBeVisible();
    expect(screen.getByRole("button", { name: "Angalia jibu" })).toBeVisible();
  });

  it("persists the chosen locale in sessionStorage across mounts", async () => {
    const user = userEvent.setup();
    const first = render(<DiscoveryLabPlayer activities={activities} />);
    await user.click(screen.getByRole("button", { name: "Switch language to Kiswahili" }));
    expect(window.sessionStorage.getItem("somaspark:locale:v1")).toBe("sw");
    first.unmount();

    render(<DiscoveryLabPlayer activities={activities} />);
    expect(await screen.findByRole("tab", { name: /Njia ya maumbo/i })).toBeVisible();
  });
});
