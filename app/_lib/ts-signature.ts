import type { HoverInfo } from "@valtown/codemirror-ts";

type Part = { text: string; kind: string };

const PRIMITIVE_TYPES = new Set(["any", "bigint", "boolean", "never", "number", "object", "string", "symbol", "undefined", "unknown", "void"]);
const CONSTANT_KEYWORDS = new Set(["false", "null", "this", "true"]);

// The kind an imported value gets, by the word that declares it. An imported type is not listed and keeps the type color.
const IMPORTED_VALUE_KINDS = new Map([
  ["function", "functionName"],
  ["const", "localName"],
  ["let", "localName"],
  ["var", "localName"],
]);

export function signatureParts(parts: Part[]): Part[] {
  const imported = new Map<string, string>();
  parts.forEach((part, index) => {
    const kind = IMPORTED_VALUE_KINDS.get(parts[index - 2]?.text);
    if (part.kind === "aliasName" && kind) imported.set(part.text, kind);
  });

  return parts.map((part) => {
    // TypeScript calls primitive types keywords, but the editor colors them as types.
    if (part.kind === "keyword" && PRIMITIVE_TYPES.has(part.text)) return { ...part, kind: "typeName" };
    // TypeScript calls these keywords too, but the editor colors them as constants.
    if (part.kind === "keyword" && CONSTANT_KEYWORDS.has(part.text)) return { ...part, kind: "constant" };
    // TypeScript calls an imported function or variable an alias, like an imported type.
    if (part.kind === "aliasName") return { ...part, kind: imported.get(part.text) ?? part.kind };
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
