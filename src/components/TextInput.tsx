import { useState } from "react";
import {
  detectFormat,
  formats,
  type FormatSelection,
} from "../utils/detectFormat";

interface TextInputProps {
  value: string;
  selection?: FormatSelection;
  onChange: (text: string, format: FormatSelection) => void;
  onFormat?: (text: string, format: FormatSelection) => void;
}

export function TextInput({
  value,
  selection,
  onChange,
  onFormat,
}: TextInputProps) {
  const [localSelection, setLocalSelection] = useState<FormatSelection>("auto");
  const selectedFormat = selection ?? localSelection;
  const detectedFormat = detectFormat(value);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onFormat?.(value, selectedFormat);
      }}
      className="h-full flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="source-text" className="text-slate-700 font-medium">
          Input
        </label>
        <select
          aria-label="Input format"
          value={selectedFormat}
          onChange={(event) => {
            const next = event.target.value as FormatSelection;
            setLocalSelection(next);
            onChange(value, next);
          }}
          className="px-2 py-1 rounded-md bg-slate-700 text-xs text-slate-200"
        >
          <option value="auto">Auto ({detectedFormat.toUpperCase()})</option>
          {formats.map((format) => (
            <option key={format} value={format}>
              {format.toUpperCase()}
            </option>
          ))}
        </select>
      </div>
      <textarea
        id="source-text"
        className="w-full flex-1 min-h-48 bg-slate-800 border border-slate-700 rounded-lg p-4 font-mono text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
        value={value}
        onChange={(event) => onChange(event.target.value, selectedFormat)}
        placeholder="Paste your text here..."
        required={Boolean(onFormat)}
      />
      {onFormat && (
        <button
          type="submit"
          className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 rounded-lg font-semibold text-white shadow-lg hover:from-blue-700 hover:to-emerald-700 focus:ring-2 focus:ring-blue-500"
        >
          Beautify {selectedFormat === "auto" ? detectedFormat : selectedFormat}
        </button>
      )}
    </form>
  );
}
