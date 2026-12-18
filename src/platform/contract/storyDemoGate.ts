/**
 * The one-demo-at-a-time gate behind the guide's ghost-hand motion (CK-24).
 *
 * A demonstration takes over the prop it animates, so a new demo supersedes
 * any demo still in flight. The superseded caller must be settled with
 * `false`: its tween is killed when the new one starts, and an unsettled
 * promise would hang the mission step awaiting it forever.
 *
 * The gate owns only that bookkeeping — the tween and the prop belong to the
 * scene — so the supersede rule is unit-testable without Phaser. It carries no
 * game content, which lets every story game share this single owner.
 */

/** Reports whether a demo finished (`true`) or lost to a newer demo (`false`). */
export type DemoCompletion = (completed: boolean) => void;

/** Serializes demonstrations: at most one pending caller, ever. */
export type DemoGate = {
  /**
   * Starts a demo and returns its token. A previously pending demo is settled
   * with `false` first, because the new demo now owns the prop.
   */
  begin(completion: DemoCompletion): number;
  /**
   * Settles the demo if `token` is still current. A stale token is ignored so
   * an old tween's completion can never settle the newer caller's promise.
   */
  complete(token: number, completed: boolean): boolean;
  /** Settles any pending demo with `false` and invalidates every token. */
  cancel(): void;
};

/** Creates the gate for one mount. */
export const createDemoGate = (): DemoGate => {
  let currentToken = 0;
  let pending: DemoCompletion | null = null;

  return {
    begin: (completion) => {
      // Take ownership before notifying the loser: the superseded callback
      // must never observe, or reuse, the slot the new demo already holds.
      const superseded = pending;
      pending = completion;
      currentToken += 1;
      superseded?.(false);
      return currentToken;
    },
    complete: (token, completed) => {
      if (token !== currentToken || pending === null) {
        return false;
      }
      const settle = pending;
      pending = null;
      settle(completed);
      return true;
    },
    cancel: () => {
      const superseded = pending;
      pending = null;
      currentToken += 1;
      superseded?.(false);
    },
  };
};