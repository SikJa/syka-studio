/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Static JSX text as the text it says, not as HTML source.
//
// Solid's JSX transform builds static text as HTML: JSX text keeps its raw
// entities (`&lt;`, `&amp;`, `&nbsp;`) and a static expression is escaped
// (`{"<"}` becomes `&lt;`). In DOM mode that string lands in an HTML template,
// so the browser decodes it. In universal mode it is handed verbatim to the
// host's `createTextNode`, and the entities would reach the screen as written.
//
// This pass decodes exactly that argument after Solid has run. Nothing else
// carries the HTML form: component children, fragments and attributes are
// already plain strings, and dynamic text reaches the host at runtime as the
// value itself, so decoding it there would be wrong.

import { decodeHTML } from "entities";

import type { PluginObj } from "@babel/core";

/** What babel hands a plugin factory. */
type BabelApi = { types: typeof import("@babel/core").types };

export function universalTextPlugin({ types }: BabelApi, { moduleName }: { moduleName: string }): PluginObj {
  return {
    name: "solid-universal-static-text",
    visitor: {
      Program: {
        // Solid rewrites each JSX element while the tree is traversed, so by
        // Program exit every static text node is a createTextNode call.
        exit(program) {
          // The local names `createTextNode` is imported under from the host
          // module: Solid picks a unique one (`_$createTextNode`, `…2`, …).
          const locals = new Set<string>();
          for (const statement of program.node.body) {
            if (!types.isImportDeclaration(statement) || statement.source.value !== moduleName) continue;
            for (const specifier of statement.specifiers) {
              if (!types.isImportSpecifier(specifier)) continue;
              const imported = types.isIdentifier(specifier.imported) ? specifier.imported.name : specifier.imported.value;
              if (imported === "createTextNode") locals.add(specifier.local.name);
            }
          }
          if (locals.size === 0) return;

          program.traverse({
            CallExpression(path) {
              const { callee, arguments: args } = path.node;
              if (!types.isIdentifier(callee) || !locals.has(callee.name) || args.length !== 1) return;
              const [arg] = args;
              if (!types.isTemplateLiteral(arg) || arg.expressions.length !== 0) return;
              const html = arg.quasis[0]!.value.cooked;
              if (html == null) return;
              const text = decodeHTML(html);
              if (text !== html) path.node.arguments[0] = types.stringLiteral(text);
            },
          });
        },
      },
    },
  };
}
