import {cpSync, copyFileSync} from "node:fs";
import {rollup} from "rollup";
import {dts} from "rollup-plugin-dts";
const bundle = await rollup({
  input: ".types/index.d.ts",
  plugins: [
    dts({
      compilerOptions: {
        paths: {"@material-expressive/core/*": ["../core/src/*"]},
      },
    }),
  ],
});
await bundle.write({file: "dist/index.d.ts", format: "es"});
await bundle.close();
copyFileSync("dist/index.d.ts", "dist/index.d.cts");
copyFileSync("../core/src/theme.css", "dist/theme.css");
copyFileSync("../../LICENSE", "LICENSE");
cpSync("../../docs/vue/components", "docs/components", {recursive: true});
