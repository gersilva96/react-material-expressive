import {createRequire} from "node:module";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import ts from "typescript";

export async function inspectAdapter(entry, declarations) {
  const url = pathToFileURL(resolve(entry));
  const api = entry.endsWith(".cjs")
    ? createRequire(import.meta.url)(url.pathname)
    : await import(url.href);
  const roots = Object.keys(api).sort();
  const children = [];
  const identities = new Map();
  function add(name, value) {
    if (!identities.has(value)) identities.set(value, []);
    identities.get(value).push(name);
  }
  for (const name of roots) {
    add(name, api[name]);
    for (const key of Object.keys(api[name])
      .filter((key) => /^[A-Z]/.test(key))
      .sort()) {
      children.push(name + "." + key);
      add(name + "." + key, api[name][key]);
    }
  }
  const aliases = [...identities.values()]
    .filter((row) => row.length > 1)
    .map((row) => row.sort())
    .sort();
  const program = ts.createProgram([resolve(declarations)], {
    module: ts.ModuleKind.NodeNext,
    strict: true,
    noEmit: true,
  });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(resolve(declarations));
  const types = {};
  for (const item of checker.getExportsOfModule(
    checker.getSymbolAtLocation(source),
  )) {
    const symbol =
      item.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(item) : item;
    if (!(symbol.flags & ts.SymbolFlags.Type)) continue;
    const type = checker.getDeclaredTypeOfSymbol(symbol);
    const declaration = symbol.declarations[0];
    const fields = {};
    for (const prop of checker.getPropertiesOfType(type)) {
      const member = prop.declarations?.[0];
      if (!member || member.getSourceFile().fileName.includes("node_modules"))
        continue;
      fields[prop.name] =
        (prop.flags & ts.SymbolFlags.Optional ? "?" : "") +
        checker.typeToString(
          checker.getTypeOfSymbolAtLocation(prop, member),
          member,
          ts.TypeFormatFlags.NoTruncation,
        );
    }
    types[item.name] = Object.keys(fields).length
      ? fields
      : (declaration.type?.getText() ?? type.toString());
  }
  return {roots, children, aliases, types};
}

export function compareSurface(reference, candidate, mapping) {
  const errors = [];
  for (const field of ["roots", "children", "aliases", "types"]) {
    function keyed(source) {
      if (field === "types") return source.types;
      return Object.fromEntries(
        source[field].map((name) =>
          Array.isArray(name) ? [name[0], name.join("=")] : [name, true],
        ),
      );
    }
    const expected = keyed(reference);
    const actual = keyed(candidate);
    function diff(a, b, path) {
      if (a === b) return;
      if (typeof a === "object" && typeof b === "object") {
        for (const key of new Set([...Object.keys(a), ...Object.keys(b)]))
          diff(a[key], b[key], path + "." + key);
      } else errors.push(path);
    }
    diff(mapping?.[field] ?? expected, actual, field);
  }
  return errors;
}
