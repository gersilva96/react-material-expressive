import {readFileSync, readdirSync} from "node:fs";
import {join} from "node:path";
import ts from "typescript";

export function defaults(directory) {
  const result = {};
  for (const file of readdirSync(directory, {recursive: true}).sort()) {
    if (!file.endsWith(".tsx") || file.includes("test")) continue;
    const source = ts.createSourceFile(
      file,
      readFileSync(join(directory, file), "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    for (const node of source.statements) {
      if (!ts.isFunctionDeclaration(node) || !node.name) continue;
      const binding = node.parameters[0]?.name;
      if (!binding || !ts.isObjectBindingPattern(binding)) continue;
      for (const prop of binding.elements)
        if (prop.initializer) {
          (result[node.name.text] ??= {})[
            (prop.propertyName ?? prop.name).getText()
          ] = prop.initializer.getText();
        }
    }
  }
  return result;
}
