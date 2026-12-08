import { createFileRoute, useLocation } from "@tanstack/react-router";
import { TextInput } from "../components/TextInput";
import { CodeFormatter } from "../components/CodeFormatter";
import {
  decompressFromEncodedURIComponent,
  compressToEncodedURIComponent,
} from "lz-string";
import { formatSearchSchema } from "../utils/formatSearch";

export const Route = createFileRoute("/format")({
  component: Format,
  validateSearch: formatSearchSchema.parse,
});

function decodeInput(hash: string) {
  try {
    return decompressFromEncodedURIComponent(hash) ?? "";
  } catch {
    return "";
  }
}

function Format() {
  const { format } = Route.useSearch();
  const hash = useLocation({ select: (location) => location.hash });
  const navigate = Route.useNavigate();
  const inputText = decodeInput(hash);

  return (
    <div className="flex flex-col md:flex-row min-h-full gap-4">
      <div className="flex-1 min-w-0">
        <TextInput
          value={inputText}
          selection={format}
          onChange={(newText, selection) => {
            void navigate({
              hash: newText ? compressToEncodedURIComponent(newText) : "",
              search: { format: selection },
              replace: true,
            });
          }}
        />
      </div>
      <div className="flex-1 min-w-0">
        <CodeFormatter inputText={inputText} format={format} />
      </div>
    </div>
  );
}
