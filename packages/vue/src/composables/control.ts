import {
  cloneVNode,
  Comment,
  Fragment,
  computed,
  defineComponent,
  getCurrentInstance,
  h,
  inject,
  isVNode,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  shallowRef,
  Teleport,
  type ComputedRef,
  type CSSProperties,
  type DefineComponent,
  type InjectionKey,
  type ShallowRef,
  type PropType,
  type VNode,
  type VNodeChild,
} from "vue";
import type {JSX} from "vue/jsx-runtime";

export type ElementProps<K extends keyof JSX.IntrinsicElements> = Omit<
  JSX.IntrinsicElements[K],
  "ref" | "class" | "onChange" | "disabled" | "checked" | "size"
> & {
  children?: VNodeChild;
  disabled?: boolean;
  checked?: boolean;
  class?: string;
  defaultChecked?: boolean;
  defaultValue?: string | number;
  onChange?: (event: Event) => void;
  ref?: NativeRef<
    K extends keyof HTMLElementTagNameMap
      ? HTMLElementTagNameMap[K]
      : HTMLElement
  >;
};

export type NativeRef<T> =
  | ShallowRef<T | null>
  | ((value: Element | import("vue").ComponentPublicInstance | null) => void);
export type MouseEventHandler = (event: MouseEvent) => void;

export function childrenOf(input: VNodeChild): VNodeChild[] {
  if (input == null || typeof input === "boolean") return [];
  if (Array.isArray(input)) return input.flatMap(childrenOf);
  if (isVNode(input)) {
    if (input.type === Comment) return [];
    if (input.type === Fragment)
      return childrenOf(input.children as VNodeChild);
  }
  return [input];
}
// Leave ordinary arrays (options, values, ranges) and their identity alone.
function containsVNode(value: unknown): value is VNodeChild {
  return isVNode(value) || (Array.isArray(value) && value.some(containsVNode));
}

// Vue associates mounted nodes with their DOM elements. If a parent reuses
// the same content after an exit, the hydration renderer can otherwise
// attempt to hydrate the detached element. Only mount copies, never the
// caller's template. cloneVNode is shallow for child arrays.
export function copyContent(input: VNodeChild): VNodeChild {
  if (Array.isArray(input)) return input.map(copyContent);
  if (!isVNode(input)) return input;
  const copy = cloneVNode(input);
  if (Array.isArray(input.children))
    copy.children = input.children.map(copyContent);
  return copy;
}

function unwrap(input: VNodeChild) {
  const list = childrenOf(input).map(copyContent);
  return list.length < 2 ? list[0] : list;
}
type ModelKey = "checked" | "selected" | "value" | "input" | "confirm";
type Value<P, K extends string> = K extends keyof P ? P[K] : never;
type Visible<P> = "isVisible" extends keyof P
  ? Omit<P, "isVisible" | "onClose"> & {
      isVisible?: boolean;
      open?: boolean;
      onClose?: () => void;
      "onUpdate:open"?: (value: boolean) => void;
    }
  : P;
type Models<P> = ("value" extends keyof P
  ? {
      modelValue?: Value<P, "value">;
      "onUpdate:modelValue"?: (
        value: Exclude<Value<P, "value">, undefined>,
      ) => void;
    }
  : unknown) &
  ("checked" extends keyof P
    ? {
        "onUpdate:checked"?: (value: boolean) => void;
      }
    : unknown) &
  ("defaultSelected" extends keyof P
    ? {
        "onUpdate:selected"?: (value: string) => void;
      }
    : unknown);
/** Vue keeps listeners, including native fallthrough events, on attrs.
 * Normalize template attributes and named slots at the render boundary.
 * A missing value is distinct from an explicit false, null or empty string.
 */
export type Control<P> = DefineComponent<Visible<P> & Models<P>>;
export function defineControl<P extends object>(
  name: string,
  setup: () => (props: P) => VNodeChild,
  model?: ModelKey,
): Control<P> {
  return defineComponent({
    name,
    inheritAttrs: false,
    emits: [
      "update:modelValue",
      "update:checked",
      "update:selected",
      "update:open",
    ],
    setup(_, {attrs, slots, expose, emit}) {
      const instance = getCurrentInstance()!;
      const element = () => {
        const root = instance.proxy?.$el;
        if (!root || root.nodeType !== 1) return;
        return root.matches("input,textarea,button,a,table,video")
          ? root
          : (root.querySelector("input,textarea,button,table,video") ?? root);
      };
      expose({
        get el() {
          return element();
        },
        focus: (options?: FocusOptions) => element()?.focus(options),
        blur: () => element()?.blur(),
      });
      const render = setup();
      return () => {
        const props: Record<string, unknown> = {};
        for (const [key, val] of Object.entries(attrs)) {
          const prop = /^(data-|aria-)/.test(key)
            ? key
            : key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
          props[prop] = containsVNode(val)
            ? copyContent(val)
            : val === "" && booleanAttrs.has(prop)
              ? true
              : val;
        }
        for (const [key, slot] of Object.entries(slots)) {
          if (slot)
            props[key === "default" ? "children" : key] =
              key === "render" ? slot : unwrap(slot());
        }
        if (model) {
          const key =
            model === "selected" || model === "checked" ? model : "modelValue";
          const native = model === "checked" || model === "input";
          const source = key === "modelValue" ? "value" : key;
          if (key !== source && key in props) {
            props[source] = props[key];
            delete props[key];
          }
          const event = model === "confirm" ? "onConfirm" : "onChange";
          const change = props[event] as ((v: unknown) => void) | undefined;

          props[event] = (v: unknown) => {
            const target = native
              ? ((v as Event).target as HTMLInputElement)
              : null;
            const field = model === "checked" ? "checked" : "value";
            emit(
              key === "checked"
                ? "update:checked"
                : key === "selected"
                  ? "update:selected"
                  : "update:modelValue",
              target ? target[field] : v,
            );
            change?.(v);
            if (target && props[source] !== undefined)
              nextTick(() => {
                if (model === "checked")
                  target.checked =
                    attrs.checked === "" || attrs.checked === true;
                else
                  target.value = String(attrs.modelValue ?? attrs.value ?? "");
              });
          };
        }
        if (
          ("open" in props && supportsVisibility.has(name)) ||
          ("isVisible" in props && !("onClose" in props))
        ) {
          const close = props.onClose as (() => void) | undefined;
          if (props.open !== undefined) props.isVisible = props.open;
          props.onClose = () => {
            emit("update:open", false);
            close?.();
          };
          delete props.open;
          delete props["onUpdate:open"];
        }
        return render(props as P);
      };
    },
  }) as unknown as DefineComponent<Visible<P> & Models<P>>;
}
const supportsVisibility = new Set([
  "Dialog",
  "BottomSheet",
  "SideSheet",
  "TimePicker",
  "DatePicker",
  "DateRangePicker",
  "Snackbar",
  "NavigationRail",
]);
const booleanAttrs = new Set(
  "disabled checked required readonly readOnly multiple selected clearable error loading vertical stops centered loop input solid vibrant horizontal expanded active defaultChecked defaultOpen isVisible open pinned fullScreen indeterminate autoFocus".split(
    " ",
  ),
);

export function useGroup<T>(fallback: T) {
  const key: InjectionKey<ComputedRef<T>> = Symbol();
  const Provider = defineComponent({
    props: {value: {type: null as unknown as PropType<T>, required: true}},
    setup(props, {slots}) {
      provide(
        key,
        computed(() => props.value as T),
      );
      return () => slots.default?.();
    },
  });
  return {
    Provider,
    read: () =>
      inject(
        key,
        computed(() => fallback),
      ),
  };
}

export function overlay(content: VNode, target: HTMLElement) {
  return h(Teleport, {to: target}, [content]);
}

export function lengths(style?: CSSProperties) {
  if (!style) return;
  const out: Record<string, unknown> = {...style};
  for (const [name, value] of Object.entries(style)) {
    if (
      typeof value === "number" &&
      value !== 0 &&
      /^(?:width|height|inset|top|bottom|left|right|margin|padding|gap|blockSize|inlineSize|fontSize|border(?:Start|End)?(?:Start|End)?Radius|maxWidth|minWidth|maxHeight|minHeight)/.test(
        name,
      )
    )
      out[name] = value + "px";
  }
  return out as CSSProperties;
}

function changed(a: unknown[] | undefined, b?: unknown[]) {
  return (
    !a ||
    !b ||
    a.length !== b.length ||
    b.some((value, i) => !Object.is(value, a[i]))
  );
}

/** Reconcile a DOM subscription after Vue has patched its template refs. */
export function useAfterPatch() {
  let previous: unknown[] | undefined;
  let pending: unknown[] | undefined;
  let run: (() => void | (() => void)) | undefined;
  let dispose: void | (() => void);
  function sync() {
    if (!run || !changed(previous, pending)) return;
    previous = pending;
    dispose?.();
    dispose = run();
  }
  onMounted(sync);
  onUpdated(sync);
  onBeforeUnmount(() => dispose?.());
  return (effect: () => void | (() => void), keys?: unknown[]) => {
    run = effect;
    pending = keys;
  };
}

export function useDraft<T>() {
  const local = shallowRef<T>();
  let seeded = false;
  const set = (next: T | ((old: T) => T)) => {
    local.value =
      typeof next === "function"
        ? (next as (old: T) => T)(local.value as T)
        : next;
  };
  return (initial: T | (() => T)) => {
    if (!seeded) {
      seeded = true;
      local.value =
        typeof initial === "function" ? (initial as () => T)() : initial;
    }
    return [local.value as T, set] as const;
  };
}

export function useControlled<T>() {
  let controlled: boolean | undefined;
  const draft = useDraft<T>();
  const ignore = () => {};
  return (value: T | undefined, initial: T) => {
    controlled ??= value !== undefined;
    const [local, set] = draft(initial);
    return [
      controlled ? (value as T) : local,
      controlled ? ignore : set,
    ] as const;
  };
}
export type Slotted<P> = VNode & {props: P};
