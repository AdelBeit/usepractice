// Everything a form needs to know about an algorithm. The error functions return a message, or null when the text is fine.
export type Algorithm = {
   name: string;
   encode: (text: string) => string;
   decode: (text: string) => string;
   encodeError: (text: string) => string | null;
   decodeError: (text: string) => string | null;
};

// Zero or more groups: a count from 1 upward (no leading zero) followed by one non-digit character.
const ENCODED = /^(?:[1-9]\d*\D)*$/;
const MAX_DECODED = 100_000;

// Adds up the counts without building the text, so a short input cannot ask for a billion characters.
function decodedLength(text: string): number {
   let total = 0;
   for (const [, count] of text.matchAll(/(\d+)\D/g)) total += Number(count);
   return total;
}

export const runLength: Algorithm = {
   name: "Run-length encoding",
   encode(text) {
      let out = "";
      let i = 0;
      while (i < text.length) {
         let j = i;
         while (j < text.length && text[j] === text[i]) j++;
         out += `${j - i}${text[i]}`;
         i = j;
      }
      return out;
   },
   decode: (text) => text.replace(/(\d+)(\D)/g, (_, count: string, char: string) => char.repeat(Number(count))),
   encodeError: (text) => (/\d/.test(text) ? "Input must not contain digits" : null),
   decodeError(text) {
      if (!ENCODED.test(text)) return "Invalid encoded string";
      return decodedLength(text) > MAX_DECODED ? "Decoded text is too long" : null;
   },
};

function shiftLetters(text: string, by: number): string {
   return text.replace(/[a-z]/gi, (letter) => {
      const start = letter <= "Z" ? 65 : 97;
      return String.fromCharCode(((letter.charCodeAt(0) - start + by + 26) % 26) + start);
   });
}

export const caesar: Algorithm = {
   name: "Caesar shift",
   encode: (text) => shiftLetters(text, 3),
   decode: (text) => shiftLetters(text, -3),
   encodeError: () => null,
   decodeError: () => null,
};
