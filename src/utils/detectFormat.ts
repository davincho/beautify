export const formats = [
  "text",
  "javascript",
  "jsx",
  "typescript",
  "tsx",
  "babel",
  "babel-flow",
  "babel-ts",
  "flow",
  "acorn",
  "espree",
  "meriyah",
  "json",
  "jsonc",
  "json5",
  "json-stringify",
  "html",
  "vue",
  "angular",
  "lwc",
  "css",
  "scss",
  "less",
  "graphql",
  "markdown",
  "mdx",
  "yaml",
  "glimmer",
] as const;

export type FormatType = (typeof formats)[number];
export type FormatSelection = "auto" | FormatType;

/** Best-effort detection. Ambiguous snippets can always be overridden manually. */
export function detectFormat(text: string): FormatType {
  const source = text.trim();
  if (!source) return "text";

  // Parse JSON before looking for syntax inside strings (URLs, tags, and so on).
  try {
    JSON.parse(source);
    return "json";
  } catch {
    /* Continue with languages that are not strict JSON. */
  }

  // Keep quoted URLs and comment markers intact while removing real comments.
  const uncommented = source
    .replace(
      /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
      (token) => (token.startsWith("/") ? " " : token),
    )
    .trim();
  const hasComments = uncommented !== source;
  if (/(?:^|\n)\s*(?:\/\/|\/\*)\s*@flow\b/.test(source)) return "flow";
  if (hasComments) {
    try {
      JSON.parse(uncommented);
      return "jsonc";
    } catch {
      /* JSON5 may allow trailing commas and unquoted keys. */
    }
  }
  if (
    /^[{[]/.test(uncommented) &&
    (/^\{\s*(?:["'][^"']+["']|[\w$]+)\s*:/.test(uncommented) ||
      /^\[\s*(?:["'\d{[]|true\b|false\b|null\b)/.test(uncommented))
  ) {
    return hasComments &&
      !/(?:^|[{,])\s*(?:'[^']+'|[a-zA-Z_$][\w$]*)\s*:/.test(uncommented)
      ? "jsonc"
      : "json5";
  }
  // Mask literal contents so text inside strings cannot look like type syntax.
  const syntax = uncommented.replace(
    /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`/g,
    '""',
  );

  const graphqlSource = uncommented.replace(/^#[^\n]*(?:\n|$)/gm, "").trim();
  if (
    /^(?:query|mutation|subscription|fragment|input|schema|scalar|directive|extend)\b/.test(
      graphqlSource,
    ) ||
    /^type\s+\w+\s*(?:implements[^{}]+)?\{/.test(graphqlSource) ||
    /^interface\s+\w+\s*\{[^}]*\b[A-Z]\w*!/.test(graphqlSource) ||
    /^\{\s*\w+(?:\s*\([^)]*\))?\s*(?:\{|\})/.test(graphqlSource)
  )
    return "graphql";

  // Executable code comes before markup so JSX and string literals are not HTML.
  if (
    /^(?:import\b|export\b|(?:async\s+)?function\b|(?:const|let|var|class|interface|enum|namespace|declare)\s|type\s+\w+\s*(?:<[^>]+>\s*)?=|@[A-Z]\w*\s*\()/.test(
      syntax,
    )
  ) {
    if (/^(?:import|export)\b/m.test(source) && /(?:^|\n)#{1,6}\s/.test(source))
      return "mdx";
    if (
      /\b(?:interface|enum|namespace|declare)\s+\w+|\btype\s+\w+\s*(?:<[^>]+>\s*)?=|:\s*(?:string|number|boolean|unknown|never|any|void|[A-Z]\w*)\b|@[A-Z]\w*\s*\(/.test(
        syntax,
      )
    )
      return "typescript";
    return "babel";
  }
  if (
    /^(?:query|mutation|subscription|fragment|type|input|interface|enum|schema|scalar|directive|extend)\b/.test(
      source,
    ) ||
    /^\{\s*\w+(?:\s*\([^)]*\))?\s*(?:\{|\})/.test(uncommented)
  )
    return "graphql";

  if (
    /<template(?:\s[^>]*)?>[\s\S]*<\/(?:template)>/i.test(source) &&
    /<(?:script|style)\b|\bv-[\w-]+|\{\{/.test(source)
  )
    return "vue";
  if (
    /^(?:<!doctype\s+html|<!--[\s\S]*?-->|<\/?[a-z][\w:-]*(?:\s[^>]*|\s*\/?)>)/i.test(
      source,
    )
  )
    return "html";

  // Variables alone (e.g. "Total: $5", "Ping @bob: done") are not enough:
  // require a rule block or a line-leading variable declaration.
  const hasStylesheetShape =
    /\{[\s\S]*\}/.test(syntax) || /^\s*[$@][\w-]+\s*:[^\n;]*;/m.test(syntax);
  if (
    hasStylesheetShape &&
    /\$[\w-]+|@(?:mixin|include|use|forward)\b/.test(syntax)
  )
    return "scss";
  if (hasStylesheetShape && /@[\w-]+\s*:/.test(syntax)) return "less";
  if (
    /^(?:[.#][\w-]|[a-z][\w-]*(?=\s|[.#:[{])|\*|:|@(?:media|import|supports|font-face|keyframes|layer)\b)[\s\S]*\{/.test(
      syntax,
    ) ||
    /^@import\s/.test(syntax)
  )
    return "css";

  if (/^---\s*\n[\s\S]+?\n---(?:\s*\n|$)/.test(source)) return "markdown";
  if (/^-\s+[\w.-]+:\s/.test(source)) return "yaml";
  if (/^(?:#{1,6}\s|[-*+]\s|\d+\.\s|```|~~~|>\s|\[[^\]]+\]\(|!\[)/.test(source))
    return "markdown";
  if (
    /^(?:---\s*\n)?\s*(?:[\w.-]+:\s|[\w.-]+:$|[\w.-]+:\n|[\w.-]+:\s*[|>]|-\s+[\w.-]+:)/m.test(
      source,
    )
  )
    return "yaml";
  if (/=>|\breturn\b|\bconsole\.|;\s*$|^(?:[\w$]+\.)*[\w$]+\s*\(/.test(syntax))
    return "babel";
  return "text";
}
