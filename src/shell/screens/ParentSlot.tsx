/**
 * The parent screen slot and the hub's parent-gate entry (step 16).
 *
 * `Shell.tsx` imports both names and is never edited, so this module keeps
 * both exports after step 14's placeholder: the default is the real
 * `ParentArea` (its `ScreenSlotProps` come straight from the shell), and the
 * named `ParentGateEntry` is the real `ParentGate` that renders in the
 * clubhouse corner.
 */
export { ParentGate as ParentGateEntry } from '../ParentGate';
export { default } from '../ParentArea';