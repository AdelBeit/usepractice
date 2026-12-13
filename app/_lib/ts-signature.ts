import type { HoverInfo } from "@valtown/codemirror-ts";

type Part = { text: string; kind: string };

const PRIMITIVE_TYPES = new Set(["any", "bigint", "boolean", "never", "number", "object", "string", "symbol", "unknown", "void"]);

export function signatureParts(parts: Part[]): Part[] {
  const functions = new Set(parts.filter((part, index) => part.kind === "aliasName" && parts[index - 2]?.text === "function").map((part) => part.text));

  return parts.map((part) => {
    // TypeScript calls primitive types keywords, but the editor colors them as types.
    if (part.kind === "keyword" && PRIMITIVE_TYPES.has(part.text)) return { ...part, kind: "typeName" };
    // TypeScript calls an imported function an alias, like an imported type.
    if (part.kind === "aliasName" && functions.has(part.text)) return { ...part, kind: "functionName" };
    return part;
  });
}

// The library's own renderer, plus a class for the code font and the corrected kinds.
export function renderSignature({ quickInfo }: HoverInfo) {
  const dom = document.createElement("div");
  dom.className = "cm-signature";
  for (const part of signatureParts(quickInfo?.displayParts ?? [])) {
    const span = dom.appendChild(document.createElement("span"));
    span.className = `quick-info-${part.kind}`;
    span.textContent = part.text;
  }
  return { dom };
}
