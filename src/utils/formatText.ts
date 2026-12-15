import { format } from "prettier/standalone";
import type { Plugin } from "prettier";
import {
  detectFormat,
  type FormatSelection,
  type FormatType,
} from "./detectFormat";

const pluginCache = new Map<string, Promise<Plugin[]>>();

function loadPlugins(parser: FormatType): Promise<Plugin[]> {
  const family = ["css", "scss", "less"].includes(parser)
    ? "postcss"
    : ["html", "vue", "angular", "lwc"].includes(parser)
      ? "html"
      : ["markdown", "mdx"].includes(parser)
        ? "markdown"
        : [
              "json",
              "jsonc",
              "json5",
              "json-stringify",
              "javascript",
              "jsx",
              "babel",
              "babel-flow",
              "babel-ts",
            ].includes(parser)
          ? "babel"
          : ["typescript", "tsx"].includes(parser)
            ? "typescript"
            : ["acorn", "espree"].includes(parser)
              ? "acorn"
              : parser;
  let pending = pluginCache.get(family);
  if (!pending) {
    pending = (async () => {
      const loaders = {
        babel: () => import("prettier/plugins/babel"),
        typescript: () => import("prettier/plugins/typescript"),
        flow: () => import("prettier/plugins/flow"),
        acorn: () => import("prettier/plugins/acorn"),
        meriyah: () => import("prettier/plugins/meriyah"),
        postcss: () => import("prettier/plugins/postcss"),
        html: () => import("prettier/plugins/html"),
        markdown: () => import("prettier/plugins/markdown"),
        graphql: () => import("prettier/plugins/graphql"),
        yaml: () => import("prettier/plugins/yaml"),
        glimmer: () => import("prettier/plugins/glimmer"),
      };
      const load = loaders[family as keyof typeof loaders];
      if (!load) throw new Error(`Unsupported format: ${parser}`);
      // HTML and Markdown can contain embedded CSS, JS, TS, and JSON.
      const modules = await Promise.all([
        load(),
        import("prettier/plugins/estree"),
        ...(["html", "markdown"].includes(family)
          ? [
              import("prettier/plugins/babel"),
              import("prettier/plugins/typescript"),
              import("prettier/plugins/postcss"),
            ]
          : []),
        ...(family === "markdown"
          ? [
              import("prettier/plugins/html"),
              import("prettier/plugins/yaml"),
              import("prettier/plugins/graphql"),
            ]
          : []),
      ]);
      return modules.map((module) => module.default);
    })();
    pluginCache.set(family, pending);
    void pending.catch(() => pluginCache.delete(family));
  }
  return pending;
}

export async function formatText(
  text: string,
  selection: FormatSelection = "auto",
) {
  const detectedFormat = selection === "auto" ? detectFormat(text) : selection;
  if (detectedFormat === "text" || !text.trim())
    return { text, format: detectedFormat };
  const parser =
    detectedFormat === "javascript" || detectedFormat === "jsx"
      ? "babel"
      : detectedFormat === "tsx"
        ? "typescript"
        : detectedFormat;
  const result = await format(text, {
    parser,
    plugins: await loadPlugins(detectedFormat),
    semi: true,
    singleQuote: true,
    // Many JSONC consumers reject trailing commas; Prettier adds them by default.
    ...(parser === "jsonc" ? { trailingComma: "none" as const } : {}),
  });
  return { text: result, format: detectedFormat };
}
