# LoadingIndicator

M3 Expressive loading indicator: a 38dp shape morphing through the
Compose sequence (SoftBurst → Cookie9Sided → Pentagon → Pill → Sunny →
Cookie4Sided → Oval) on 650ms ticks that replay the Compose morph spring
(through the target at speed, 14% overshoot at the brake — the visible size pulse — settle and dwell; damping 0.6/stiffness 200), plus a
+90° rotation kick per morph on top of the 4666ms global rotation,
inside a 48dp container. The default paints only the `primary` shape;
`contained` adds the fully-round `primary-container` circle with an
`on-primary-container` indicator (`md.comp.loading-indicator` tokens).
The shape morph runs via SVG/SMIL — no JavaScript, works in every
engine. Indeterminate by design: for determinate progress use
`Progress`/`Circle`.

```vue
<script setup lang="tsx">
import {LoadingIndicator} from "vue-material-expressive";
const Example = () => (
  <LoadingIndicator />
);
</script>
<template><Example /></template>
```

## Types

`LoadingIndicatorProps`.
