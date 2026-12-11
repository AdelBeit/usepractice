import * as acorn from "acorn";
import * as walk from "acorn-walk";

export function guardLoops(js: string): string {
  const ast = acorn.parse(js, { ecmaVersion: "latest", sourceType: "script" });

  const insertions: { at: number; text: string }[] = [];
  const guardBody = (loop: { body: acorn.Statement }) => {
    const { body } = loop;
    if (body.type === "BlockStatement") {
      insertions.push({ at: body.start + 1, text: "__loopGuard();" });
    } else {
      insertions.push({ at: body.start, text: "{__loopGuard();" }, { at: body.end, text: "}" });
    }
  };
  walk.simple(ast, {
    WhileStatement: guardBody,
    DoWhileStatement: guardBody,
    ForStatement: guardBody,
    ForInStatement: guardBody,
    ForOfStatement: guardBody,
  });

  let guarded = js;
  for (const { at, text } of insertions.sort((a, b) => b.at - a.at)) {
    guarded = guarded.slice(0, at) + text + guarded.slice(at);
  }
  return guarded;
}
