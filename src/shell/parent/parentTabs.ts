/**
 * The frozen five-tab parent contract (BR-4, BR-15, BR-18; CK-18).
 *
 * Step 16 renders these tabs in exactly this order and step 30 fills the About
 * content. No later step renames, removes, or reorders a tab without updating
 * this module and its test, because every parent surface consumes the constant
 * instead of repeating tab literals.
 */

/** The five parent tabs in their one supported display order. */
export const PARENT_TABS = ['games', 'language', 'audio', 'progress', 'about'] as const;

/** The closed union of parent tab IDs. */
export type ParentTabId = (typeof PARENT_TABS)[number];

/**
 * The frozen shape of the parent-tab contract a slot or external consumer may
 * receive: the tab IDs and their stable order.
 *
 * `order` repeats `tabs` deliberately, so a consumer that sorts or renders
 * tabs refers to an explicit contract field instead of relying on array
 * identity.
 */
export type ParentSlotContract = {
  readonly tabs: typeof PARENT_TABS;
  readonly order: typeof PARENT_TABS;
};

/** Narrowing guard for persisted or injected tab IDs. */
export const isParentTabId = (value: string): value is ParentTabId =>
  (PARENT_TABS as readonly string[]).includes(value);