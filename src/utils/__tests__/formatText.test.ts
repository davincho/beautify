import { describe, expect, it } from "vitest";
import { formatText } from "../formatText";
import { formats, type FormatType } from "../detectFormat";

const samples: Record<FormatType, string> = {
  text: "Hello, world!",
  javascript: "const x={a:1}",
  jsx: 'const x=<div a="b"/>',
  typescript: "const x:number=1",
  tsx: "const x:JSX.Element=<div/>",
  babel: "const x={a:1}",
  "babel-flow": "const x:number=1",
  "babel-ts": "const x:number=1",
  flow: "// @flow\nconst x:number=1",
  acorn: "const x={a:1}",
  espree: "const x={a:1}",
  meriyah: "const x={a:1}",
  json: '{"x":1}',
  jsonc: '{// comment\n"x":1}',
  json5: "{x:1,}",
  "json-stringify": '{"x":1}',
  html: "<div><span>hello</span></div>",
  vue: '<template><div>{{hello}}</div></template><script>const hello="hi"</script>',
  angular: '<div *ngIf="visible">hello</div>',
  lwc: "<template><div>{hello}</div></template>",
  css: "body{color:red}",
  scss: "$color:red;body{color:$color}",
  less: "@color:red;body{color:@color}",
  graphql: "query Users{users{id}}",
  markdown: "# Hello\n\n*   one",
  mdx: "# Hello\n\n<Component/>",
  yaml: "items: [one,two]",
  glimmer: '<div    class="hello">{{hello}}</div>',
};

describe("formatter plugin coverage", () => {
  it.each(formats)(
    "loads the %s parser and produces stable output",
    async (format) => {
      const result = await formatText(samples[format], format);
      expect(result.format).toBe(format);
      expect(result.text.trim()).not.toBe("");
      expect((await formatText(result.text, format)).text).toBe(result.text);
      if (format !== "text") expect(result.text).not.toBe(samples[format]);
    },
  );

  it.each([
    "json",
    "html",
    "vue",
    "css",
    "scss",
    "less",
    "graphql",
    "yaml",
    "typescript",
    "flow",
    "markdown",
  ] as const)("formats auto-detected %s", async (format) => {
    const result = await formatText(samples[format]);
    expect(result.format).toBe(format);
    expect(result.text).not.toBe(samples[format]);
  });

  it("honors explicit format over auto-detection", async () => {
    expect((await formatText("const x=1", "text")).text).toBe("const x=1");
  });
  it("preserves unknown text and whitespace", async () => {
    for (const input of ["Hello, world!", "", "  \n\t"])
      expect((await formatText(input)).text).toBe(input);
  });
  it("reports invalid input instead of pretending it was formatted", async () => {
    await expect(formatText('{"a":', "json")).rejects.toThrow();
  });
  it("formats embedded JavaScript and CSS in HTML", async () => {
    const result = await formatText(
      "<script>const x={a:1}</script><style>body{color:red}</style>",
      "html",
    );
    expect(result.text).toContain("const x = { a: 1 };");
    expect(result.text).toContain("color: red;");
  });
  it("formats embedded HTML, TypeScript, YAML, and GraphQL in Markdown", async () => {
    const input = [
      "```html",
      '<div    class="hello">world</div>',
      "```",
      "",
      "```ts",
      "const x:number=1",
      "```",
      "",
      "```yaml",
      "items: [one,two]",
      "```",
      "",
      "```graphql",
      "query Users{users{id}}",
      "```",
    ].join("\n");
    const result = await formatText(input, "markdown");
    expect(result.text).toContain('<div class="hello">world</div>');
    expect(result.text).toContain("const x: number = 1;");
    expect(result.text).toContain("items: [one, two]");
    expect(result.text).toContain("query Users {");
  });
  it("uses the expected formatting options", async () => {
    expect(
      (await formatText('const person={name:"Ada",age:42}', "babel")).text,
    ).toBe("const person = { name: 'Ada', age: 42 };\n");
    expect((await formatText('{"name":"Ada"}', "json")).text).toBe(
      '{ "name": "Ada" }\n',
    );
  });
  it("keeps plain text with currency or mentions unchanged in auto mode", async () => {
    expect((await formatText("Total: $5")).text).toBe("Total: $5\n");
    expect((await formatText("Ping @bob: done")).text).toBe("Ping @bob: done");
  });
  it("does not add trailing commas to JSONC", async () => {
    expect((await formatText('{\n// c\n"a":1,"b":[1,2]}', "jsonc")).text).toBe(
      '{\n  // c\n  "a": 1,\n  "b": [1, 2]\n}\n',
    );
  });
});
