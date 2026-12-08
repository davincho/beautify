// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";
import userEvent from "@testing-library/user-event";
import { routeTree } from "../routeTree.gen";

afterEach(cleanup);

async function openFormatter(entry: string) {
  const history = createMemoryHistory({ initialEntries: [entry] });
  const router = createRouter({ routeTree, history, defaultPendingMinMs: 0 });
  render(<RouterProvider router={router} />);
  await screen.findByRole("textbox");
  return { router, history };
}

describe("formatter URL state", () => {
  it("opens a link without a format and detects the decoded input", async () => {
    await openFormatter(
      `/format#${compressToEncodedURIComponent("body{color:red}")}`,
    );
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe(
      "body{color:red}",
    );
    await waitFor(() =>
      expect(screen.getByLabelText("Formatted output").textContent).toContain(
        "color: red;",
      ),
    );
  });
  it("honors the URL parser and changing it immediately formats existing input", async () => {
    const { router } = await openFormatter(
      `/format?format=text#${compressToEncodedURIComponent("const x=1")}`,
    );
    await waitFor(() =>
      expect(screen.getByLabelText("Formatted output").textContent).toContain(
        "const x=1",
      ),
    );
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "babel" },
    });
    await waitFor(() =>
      expect(screen.getByLabelText("Formatted output").textContent).toContain(
        "const x = 1;",
      ),
    );
    expect(router.state.location.search.format).toBe("babel");
  });
  it("keeps auto mode and replaces URL entries while typing", async () => {
    const { router, history } = await openFormatter("/format");
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: '{"x":1}' },
    });
    await waitFor(() =>
      expect(router.state.location.search.format).toBe("auto"),
    );
    expect(decompressFromEncodedURIComponent(router.state.location.hash)).toBe(
      '{"x":1}',
    );
    expect(history.length).toBe(1);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "body{color:red}" },
    });
    await waitFor(() =>
      expect(screen.getByLabelText("Formatted output").textContent).toContain(
        "color: red;",
      ),
    );
    expect(router.state.location.search.format).toBe("auto");
  });
  it("preserves every keystroke while updating the URL", async () => {
    const user = userEvent.setup();
    const { router } = await openFormatter("/format");
    await user.type(screen.getByRole("textbox"), 'const greeting = "hello";');
    await waitFor(() =>
      expect(
        decompressFromEncodedURIComponent(router.state.location.hash),
      ).toBe('const greeting = "hello";'),
    );
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe(
      'const greeting = "hello";',
    );
  });
  it("updates both input and parser when navigating between links and going back", async () => {
    const { router, history } = await openFormatter(
      `/format?format=text#${compressToEncodedURIComponent("first")}`,
    );
    await act(async () => {
      await router.navigate({
        to: "/format",
        search: { format: "json" },
        hash: compressToEncodedURIComponent('{"x":1}'),
      });
    });
    await waitFor(() =>
      expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe(
        '{"x":1}',
      ),
    );
    expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe(
      "json",
    );
    await act(async () => {
      history.back();
    });
    await waitFor(() =>
      expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe(
        "first",
      ),
    );
    expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe(
      "text",
    );
  });
  it("recovers from unsupported formats and malformed compressed data", async () => {
    await openFormatter("/format?format=invalid#%invalid");
    expect((screen.getByRole("combobox") as HTMLSelectElement).value).toBe(
      "auto",
    );
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("");
  });
});
