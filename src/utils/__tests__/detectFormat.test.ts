import { describe, it, expect } from "vitest";
import { detectFormat } from "../detectFormat";

describe("auto detection", () => {
  it.each([
    ['{"name":"test"}', "json"],
    ["[1,2,3]", "json"],
    ["{}", "json"],
    ["[]", "json"],
    ["true", "json"],
    ["42", "json"],
    ['"hello"', "json"],
    ['{"url":"https://example.com", "tag":"<div>"}', "json"],
    ['{\n// comment\n"name":"test"\n}', "jsonc"],
    ['/* comment */ {"name":"test"}', "jsonc"],
    ["{name: 'test',}", "json5"],
    ['{"name":"test",}', "json5"],
    ["<div>Hello</div>", "html"],
    ["<br />", "html"],
    ["<!DOCTYPE html><html><script>const x=1</script></html>", "html"],
    ["<script>const x=1</script>", "html"],
    ["<style>body{color:red}</style>", "html"],
    [
      '<template><p>{{ message }}</p></template><script setup>const message="hi"</script>',
      "vue",
    ],
    ["const element = <div>Hello</div>;", "babel"],
    ['const tag = "<div>";', "babel"],
    ['const url = "https://example.com";', "babel"],
    ['const value = { color: "red" };', "babel"],
    ["function test() { return true; }", "babel"],
    ["interface Person { name: string }", "typescript"],
    ['const name: string = "test";', "typescript"],
    ["export type Person = { name: string };", "typescript"],
    ["const element: JSX.Element = <div />;", "typescript"],
    ['@Component({selector: "app"})\nclass App {}', "typescript"],
    ['// @flow\nconst name: string = "test";', "flow"],
    [".class { color: red; }", "css"],
    ["#id { color: red; }", "css"],
    ["body { margin: 0; }", "css"],
    ["@media (max-width: 768px) { .class { display: none; } }", "css"],
    ['@import "base.css"; body { color: red; }', "css"],
    ["$color: red; .class { color: $color; }", "scss"],
    ["@mixin theme { color: red; }", "scss"],
    ["@color: red; .class { color: @color; }", "less"],
    ["query Users { users { id name } }", "graphql"],
    ["type User { id: ID! name: String }", "graphql"],
    ["{ users { id } }", "graphql"],
    ["fragment UserFields on User { id }", "graphql"],
    ["name: test\nitems:\n  - one", "yaml"],
    ["---\nname: test", "yaml"],
    ["# Heading", "markdown"],
    ["- list item", "markdown"],
    ["```js\nconst x=1\n```", "markdown"],
    ["# How to import and export code", "markdown"],
    ['import Button from "./Button"\n\n# Hello\n<Button />', "mdx"],
    ["// intro\nconst x = 1", "babel"],
    ["/* comment */ body{color:red}", "css"],
    ['const message = "interface Fake {} : string";', "babel"],
    ["[1, /* comment */ 2]", "jsonc"],
    ['{url: "https://example.com",}', "json5"],
    ["# comment\nquery Users { users { id } }", "graphql"],
    ["interface Node { id: ID! }", "graphql"],
    ["- name: test\n  value: true", "yaml"],
    ["---\ntitle: Hello\n---\n\n# Heading", "markdown"],
    ['console.log("hello")', "babel"],
    ["Hello, world!", "text"],
    ["", "text"],
    ["   ", "text"],
  ] as const)("detects %j as %s", (input, expected) => {
    expect(detectFormat(input)).toBe(expected);
    expect(detectFormat(` \n${input}\n\t`)).toBe(expected);
  });

  it("does not classify incomplete JSON as strict JSON", () => {
    expect(detectFormat('{"name":"test"')).not.toBe("json");
  });
});
