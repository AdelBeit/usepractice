// The command palette filter, after VS Code's: a contiguous substring of the label, or else the typed characters running across word starts in order ("chth" matches "CHange THeme").

export type MatchRange = { start: number; end: number };

const SEPARATOR = /[\s\-_.,:;/\\'"`()[\]{}<>*#$@]/;

function isSeparator(char: string | undefined) {
  return char !== undefined && SEPARATOR.test(char);
}

// Lowercases and drops accents one character at a time, so positions in the folded text are positions in the label.
function fold(text: string) {
  return text
    .split("")
    .map((char) => {
      const base = char.normalize("NFD").charAt(0).toLowerCase();
      return base.length === 1 ? base : char;
    })
    .join("");
}

function sameChar(a: string, b: string) {
  return a === b || (isSeparator(a) && isSeparator(b));
}

function nextWordStart(text: string, from: number) {
  for (let index = from; index < text.length; index++) {
    if (isSeparator(text[index]) || isSeparator(text[index - 1])) return index;
  }
  return text.length;
}

function join(head: MatchRange, tail: MatchRange[]): MatchRange[] {
  if (tail[0]?.start === head.end) return [{ start: head.start, end: tail[0].end }, ...tail.slice(1)];
  return [head, ...tail];
}

// The next typed character either continues in the same word or jumps to the start of a later word.
function matchFrom(query: string, label: string, queryIndex: number, labelIndex: number): MatchRange[] | null {
  if (queryIndex === query.length) return [];
  if (labelIndex === label.length || !sameChar(query[queryIndex], label[labelIndex])) return null;

  let next = labelIndex + 1;
  let rest = matchFrom(query, label, queryIndex + 1, next);
  while (!rest && (next = nextWordStart(label, next)) < label.length) {
    rest = matchFrom(query, label, queryIndex + 1, next);
    next++;
  }
  if (!rest) return null;
  // A separator matched a different separator: it still counts, but is not highlighted.
  if (query[queryIndex] !== label[labelIndex]) return rest;
  return join({ start: labelIndex, end: labelIndex + 1 }, rest);
}

function matchWords(query: string, label: string) {
  for (let start = 0; start < label.length; start = nextWordStart(label, start + 1)) {
    const found = matchFrom(query, label, 0, start);
    if (found) return found;
  }
  return null;
}

// The matched parts of `label`, or null when it does not match. An empty query matches with nothing highlighted.
export function matchLabel(query: string, label: string): MatchRange[] | null {
  if (query === "") return [];
  const foldedQuery = fold(query);
  const foldedLabel = fold(label);
  const index = foldedLabel.indexOf(foldedQuery);
  if (index >= 0) return [{ start: index, end: index + query.length }];
  return matchWords(foldedQuery, foldedLabel);
}
