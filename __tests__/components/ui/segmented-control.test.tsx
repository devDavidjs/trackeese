// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SegmentedControl } from "@/components/ui/segmented-control";

const THEME_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Auto" },
] as const;

const WEEK_OPTIONS = [
  { value: 1, label: "Monday" },
  { value: 0, label: "Sunday" },
] as const;

describe("SegmentedControl", () => {
  it("renders all option labels", () => {
    render(
      <SegmentedControl options={THEME_OPTIONS} value="light" onChange={() => {}} />
    );
    expect(screen.getByText("Light")).toBeInTheDocument();
    expect(screen.getByText("Dark")).toBeInTheDocument();
    expect(screen.getByText("Auto")).toBeInTheDocument();
  });

  it("marks the active option with the primary background class", () => {
    render(
      <SegmentedControl options={THEME_OPTIONS} value="dark" onChange={() => {}} />
    );
    expect(screen.getByText("Dark")).toHaveClass("bg-primary");
  });

  it("does not apply the active class to inactive options", () => {
    render(
      <SegmentedControl options={THEME_OPTIONS} value="dark" onChange={() => {}} />
    );
    expect(screen.getByText("Light")).not.toHaveClass("bg-primary");
    expect(screen.getByText("Auto")).not.toHaveClass("bg-primary");
  });

  it("calls onChange with the correct string value when an option is clicked", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <SegmentedControl options={THEME_OPTIONS} value="light" onChange={onChange} />
    );
    await user.click(screen.getByText("Dark"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("dark");
  });

  it("calls onChange even when clicking the already-active option", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <SegmentedControl options={THEME_OPTIONS} value="light" onChange={onChange} />
    );
    await user.click(screen.getByText("Light"));
    expect(onChange).toHaveBeenCalledWith("light");
  });

  it("works with number values", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <SegmentedControl options={WEEK_OPTIONS} value={1} onChange={onChange} />
    );
    expect(screen.getByText("Monday")).toHaveClass("bg-primary");
    await user.click(screen.getByText("Sunday"));
    expect(onChange).toHaveBeenCalledWith(0);
  });

  it("renders buttons of type button (not submit) so they don't submit forms", () => {
    render(
      <SegmentedControl options={THEME_OPTIONS} value="light" onChange={() => {}} />
    );
    const buttons = screen.getAllByRole("button");
    for (const btn of buttons) {
      expect(btn).toHaveAttribute("type", "button");
    }
  });
});
