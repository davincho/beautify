import { z } from "zod";
import { formats } from "./detectFormat";

export const formatSearchSchema = z.object({
  format: z.enum(["auto", ...formats]).catch("auto"),
});
