// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { CodeFormatter } from "../CodeFormatter";
import { formatText } from "../../utils/formatText";

vi.mock("../../utils/formatText", () => ({ formatText: vi.fn() }));
const formatter = vi.mocked(formatText);

beforeEach(() => {
  formatter.mockReset();
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
});
afterEach(cleanup);

describe("CodeFormatter", () => {
  it("passes the explicit format through and reformats when selection changes", async () => {
    formatter.mockResolvedValue({ text: "formatted", format: "text" });
    const { rerender } = render(
      <CodeFormatter inputText="source" format="text" />,
    );
    await screen.findByText("formatted");
    expect(formatter).toHaveBeenLastCalledWith("source", "text");
    rerender(<CodeFormatter inputText="source" format="css" />);
    await waitFor(() =>
      expect(formatter).toHaveBeenLastCalledWith("source", "css"),
    );
  });
  it("ignores a stale result that resolves after newer input", async () => {
    let resolveOld!: (result: { text: string; format: "text" }) => void;
    formatter
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveOld = resolve;
          }),
      )
      .mockResolvedValueOnce({ text: "new output", format: "text" });
    const { rerender } = render(<CodeFormatter inputText="old" />);
    rerender(<CodeFormatter inputText="new" />);
    await screen.findByText("new output");
    await act(async () => resolveOld({ text: "stale output", format: "text" }));
    expect(screen.queryByText("stale output")).toBeNull();
    expect(screen.getByText("new output")).toBeTruthy();
  });
  it("shows parser errors and preserves the original input", async () => {
    formatter.mockRejectedValue(new Error("Invalid JSON"));
    render(<CodeFormatter inputText="bad input" format="json" />);
    expect((await screen.findByRole("alert")).textContent).toContain(
      "Invalid JSON",
    );
    expect(screen.getByText("bad input")).toBeTruthy();
  });
  it("copies just the output and reports clipboard rejection", async () => {
    formatter.mockResolvedValue({ text: "formatted", format: "text" });
    render(<CodeFormatter inputText="source" />);
    await screen.findByText("formatted");
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    await screen.findByRole("button", { name: "Copied!" });
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("formatted");
    vi.mocked(navigator.clipboard.writeText).mockRejectedValue(
      new Error("Denied"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Copied!" }));
    await screen.findByRole("button", { name: "Copy failed" });
  });
  it("clears output when input becomes empty", async () => {
    formatter
      .mockResolvedValueOnce({ text: "old output", format: "text" })
      .mockResolvedValueOnce({ text: "", format: "text" });
    const { rerender } = render(<CodeFormatter inputText="old" />);
    await screen.findByText("old output");
    rerender(<CodeFormatter inputText="" />);
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Copy" }).hasAttribute("disabled"),
      ).toBe(true),
    );
    expect(screen.queryByText("old output")).toBeNull();
  });
});
