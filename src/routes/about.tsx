import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({ component: About });

function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 text-slate-700">
      <h1 className="text-4xl font-bold text-slate-900">About BeautifyMe</h1>
      <p>
        Paste code or structured text, let automatic detection choose a format,
        and copy the formatted result. You can also select a format yourself
        when a snippet is ambiguous.
      </p>
      <h2 className="text-2xl font-semibold text-slate-900">
        Formatting stays in your browser
      </h2>
      <p>
        BeautifyMe uses Prettier locally to format JavaScript, TypeScript, JSON,
        HTML, stylesheets, GraphQL, Markdown, YAML, and more. Plain text stays
        as you entered it. If code cannot be parsed, the original text and an
        error remain visible.
      </p>
      <h2 className="text-2xl font-semibold text-slate-900">
        Links restore your work
      </h2>
      <p>
        The format is saved in the URL query and the input is compressed into
        its fragment. The fragment is not sent to the server, but anyone with
        the full link can read the input. Compression is not encryption, and
        your browser may retain the link in its history.
      </p>
      <Link
        to="/"
        className="inline-block text-blue-700 underline underline-offset-2"
      >
        Open the formatter
      </Link>
    </div>
  );
}
