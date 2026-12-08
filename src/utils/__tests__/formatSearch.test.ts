import { expect, it } from "vitest";
import { formatSearchSchema } from "../formatSearch";
import { formats } from "../detectFormat";

it("defaults missing or unsupported URL formats to auto", () => {
  for (const value of [{}, { format: "nonsense" }, { format: null }]) {
    expect(formatSearchSchema.parse(value)).toEqual({ format: "auto" });
  }
});
it("accepts auto and every supported manual format", () => {
  for (const format of ["auto", ...formats])
    expect(formatSearchSchema.parse({ format })).toEqual({ format });
});
