// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NativeSelect } from "@/components/ui/native-select";

describe("NativeSelect", () => {
  it("renders as a <select> element", () => {
    render(
      <NativeSelect aria-label="Pick one">
        <option value="a">Option A</option>
      </NativeSelect>
    );
    expect(screen.getByRole("combobox", { name: "Pick one" })).toBeInTheDocument();
  });

  it("renders all its option children", () => {
    render(
      <NativeSelect aria-label="Pick one">
        <option value="a">Option A</option>
        <option value="b">Option B</option>
        <option value="c">Option C</option>
      </NativeSelect>
    );
    expect(screen.getByRole("option", { name: "Option A" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Option B" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Option C" })).toBeInTheDocument();
  });

  it("forwards the disabled prop", () => {
    render(
      <NativeSelect aria-label="Pick one" disabled>
        <option value="a">Option A</option>
      </NativeSelect>
    );
    expect(screen.getByRole("combobox")).toBeDisabled();
  });

  it("merges extra classNames with the default styles", () => {
    render(
      <NativeSelect aria-label="Pick one" className="my-custom-class">
        <option value="a">A</option>
      </NativeSelect>
    );
    const select = screen.getByRole("combobox");
    expect(select).toHaveClass("my-custom-class");
    // default design-system classes are also present
    expect(select).toHaveClass("rounded-lg");
    expect(select).toHaveClass("border-input");
  });

  it("calls onChange when the selection changes", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <NativeSelect aria-label="Pick one" onChange={onChange}>
        <option value="a">Option A</option>
        <option value="b">Option B</option>
      </NativeSelect>
    );
    await user.selectOptions(screen.getByRole("combobox"), "b");
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
