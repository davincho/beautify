import { useState, useEffect, useRef } from "react";
import { formatText } from "../utils/formatText";
import type { FormatSelection } from "../utils/detectFormat";

interface CodeFormatterProps {
  inputText: string;
  format?: FormatSelection;
}

export function CodeFormatter({
  inputText,
  format = "auto",
}: CodeFormatterProps) {
  const [result, setResult] = useState<{ text: string; error?: string } | null>(
    null,
  );
  const [copyStatus, setCopyStatus] = useState("Copy");
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();
  const copyVersion = useRef(0);

  useEffect(() => {
    let active = true;
    setResult(null);
    setCopyStatus("Copy");
    copyVersion.current++;
    clearTimeout(copyTimer.current);
    void formatText(inputText, format).then(
      (result) => {
        if (active) setResult(result);
      },
      (error) => {
        if (active)
          setResult({
            text: inputText,
            error:
              error instanceof Error
                ? error.message
                : "Unable to format this input.",
          });
      },
    );
    return () => {
      active = false;
    };
  }, [inputText, format]);

  useEffect(
    () => () => {
      copyVersion.current++;
      clearTimeout(copyTimer.current);
    },
    [],
  );

  const handleCopy = async () => {
    const version = ++copyVersion.current;
    clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(result?.text ?? "");
      if (version !== copyVersion.current) return;
      setCopyStatus("Copied!");
    } catch {
      if (version !== copyVersion.current) return;
      setCopyStatus("Copy failed");
    }
    copyTimer.current = setTimeout(() => setCopyStatus("Copy"), 2000);
  };

  return (
    <section
      className="h-full flex flex-col gap-2 min-h-48"
      aria-label="Formatted output"
      aria-busy={!result}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-slate-700 font-medium">Output</h2>
        <button
          type="button"
          onClick={handleCopy}
          disabled={!result?.text}
          className="px-3 py-1 rounded-md bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-200 text-sm"
        >
          {copyStatus}
        </button>
      </div>
      {result?.error && (
        <p role="alert" className="text-red-800 whitespace-pre-wrap">
          Could not format input: {result.error}
        </p>
      )}
      <pre className="flex-1 bg-slate-800 border border-slate-700 rounded-lg p-4 font-mono text-sm text-slate-200 overflow-auto whitespace-pre-wrap">
        <code>{result?.text ?? "Formatting…"}</code>
      </pre>
      <span role="status" className="sr-only">
        {copyStatus === "Copy" ? "" : copyStatus}
      </span>
    </section>
  );
}
