import {defineConfig} from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  format: ["esm", "cjs"],
  // Framework packages ship independently of the internal source workspace.
  noExternal: [/^@material-expressive\/core\//],
  // tsup's declaration resolver leaves workspace subpaths external unless
  // TypeScript resolves them to source files during declaration bundling.
  dts: {
    compilerOptions: {
      paths: {"@material-expressive/core/*": ["../core/src/*"]},
    },
  },
  sourcemap: true,
  splitting: false,
  treeshake: true,
  clean: false,
  external: ["react", "react-dom", "react/jsx-runtime"],
  outExtension({format}) {
    return {js: format === "cjs" ? ".cjs" : ".js"};
  },
});
