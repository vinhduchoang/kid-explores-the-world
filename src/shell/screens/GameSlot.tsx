/**
 * The game screen slot (step 17).
 *
 * It re-exports the real `GameScreen`, which reads `currentGameId` from the
 * shell store and accepts `ScreenSlotProps`; `Shell.tsx` stays untouched.
 */
export { default } from '../GameScreen';