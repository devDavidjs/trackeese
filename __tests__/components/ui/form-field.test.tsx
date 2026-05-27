// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FormField } from "@/components/ui/form-field";

describe("FormField", () => {
  it("renders its children", () => {
    render(
      <FormField>
        <input data-testid="child" />
      </FormField>
    );
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("renders a label when the label prop is provided", () => {
    render(
      <FormField label="Email">
        <input />
      </FormField>
    );
    expect(screen.getByText("Email")).toBeInTheDocument();
  });

  it("does not render a label element when the prop is omitted", () => {
    render(
      <FormField>
        <input />
      </FormField>
    );
    expect(screen.queryByRole("label")).not.toBeInTheDocument();
  });

  it("links the label to the input via htmlFor", () => {
    render(
      <FormField label="Username" htmlFor="username-input">
        <input id="username-input" />
      </FormField>
    );
    // getByLabelText finds the input via the associated label
    expect(screen.getByLabelText("Username")).toBeInTheDocument();
  });

  it("renders the error message when provided", () => {
    render(
      <FormField error="This field is required">
        <input />
      </FormField>
    );
    expect(screen.getByText("This field is required")).toBeInTheDocument();
  });

  it("applies destructive text color to the error message", () => {
    render(
      <FormField error="Invalid value">
        <input />
      </FormField>
    );
    const errorEl = screen.getByText("Invalid value");
    expect(errorEl).toHaveClass("text-destructive");
  });

  it("renders the hint when provided and there is no error", () => {
    render(
      <FormField hint="Must be at least 8 characters">
        <input />
      </FormField>
    );
    expect(screen.getByText("Must be at least 8 characters")).toBeInTheDocument();
  });

  it("hides the hint when an error is also provided", () => {
    render(
      <FormField error="Too short" hint="Must be at least 8 characters">
        <input />
      </FormField>
    );
    expect(screen.getByText("Too short")).toBeInTheDocument();
    expect(screen.queryByText("Must be at least 8 characters")).not.toBeInTheDocument();
  });

  it("accepts a ReactNode as label (e.g. with optional marker)", () => {
    render(
      <FormField label={<>Description <span>optional</span></>}>
        <input />
      </FormField>
    );
    expect(screen.getByText("optional")).toBeInTheDocument();
  });
});
