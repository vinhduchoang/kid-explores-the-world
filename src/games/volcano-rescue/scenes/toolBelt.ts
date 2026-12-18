/**
 * Public tool-belt seam: auto-collect pops and drag-to-use cards.
 *
 * The belt's contents are a pure fold over the story state (`toolBeltRules`),
 * so a card can never appear or vanish on the view's own authority. A newly
 * collected part pops in once; dragging a card hands the release point to the
 * assembly bench, whose pure decision names the outcome and its destination.
 *
 * The implementation lives in `toolBeltMount.ts` (the mounted input layer) and
 * `toolBeltData.ts` (the pure layout). The part cards are 112 design px inside
 * 120 px slots; the custom hit area anchors at the frame top-left through the
 * contract's `frameHitRect` helper, so a touch anywhere on the card registers.
 */

export {
  BELT_DEPTH,
  CARD_POP_MS,
  CARD_SNAP_MS,
  CARD_WOBBLE_MS,
  createToolBeltMount as createToolBelt,
  type ToolBelt,
  type ToolBeltOptions,
} from './toolBeltMount';