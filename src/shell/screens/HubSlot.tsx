/**
 * The hub screen slot (step 15).
 *
 * Step 14 shipped a neutral placeholder so the shell could compile; this module
 * now re-exports the real clubhouse screen. `Shell.tsx` imports the default
 * export and is never edited by this step. The named export is kept for callers
 * that prefer an explicit name over the slot default.
 */
export { default, HubScreen } from '../../hub/HubScreen';