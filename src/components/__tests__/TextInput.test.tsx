// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TextInput } from "../TextInput";

afterEach(cleanup);

describe("TextInput", () => {
  it("detects an initial value and updates when the parent replaces it", () => {
    const { rerender } = render(
      <TextInput value='{"x":1}' onChange={vi.fn()} />,
    );
    expect(screen.getByRole("option", { name: "Auto (JSON)" })).toBeTruthy();
    rerender(<TextInput value="body{color:red}" onChange={vi.fn()} />);
    expect(screen.getByRole("option", { name: "Auto (CSS)" })).toBeTruthy();
  });
  it("notifies the parent immediately when the format changes", () => {
    const onChange = vi.fn();
    render(<TextInput value="const x=1" onChange={onChange} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "text" },
    });
    expect(onChange).toHaveBeenLastCalledWith("const x=1", "text");
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "new input" },
    });
    expect(onChange).toHaveBeenLastCalledWith("new input", "text");
  });
  it("keeps auto mode on submit so detection continues after navigation", () => {
    const onFormat = vi.fn();
    render(
      <TextInput value='{"x":1}' onChange={vi.fn()} onFormat={onFormat} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Beautify json" }));
    expect(onFormat).toHaveBeenCalledWith('{"x":1}', "auto");
  });
  it("follows a controlled selection after navigation", () => {
    const { rerender } = render(
      <TextInput value="x" selection="css" onChange={vi.fn()} />,
    );
    expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe(
      "css",
    );
    rerender(<TextInput value="x" selection="auto" onChange={vi.fn()} />);
    expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe(
      "auto",
    );
  });
});
