import { createContext, useContext, type JSX, type ReactNode } from 'react';

import { usePwaUpdate, type PwaUpdateState } from './usePwaUpdate';

/**
 * Mounts the one service-worker registration for the whole app (CK-25, CK-54).
 *
 * The provider sits at the app root so registration and update detection start
 * before any screen renders. Consumers use `usePwaUpdateStatus`; the actionable
 * control is rendered only from the parent area's About tab, which is why no
 * game screen can offer or apply an update.
 */

const PwaUpdateContext = createContext<PwaUpdateState | null>(null);

export type PwaUpdateProviderProps = {
  children: ReactNode;
};

export const PwaUpdateProvider = ({ children }: PwaUpdateProviderProps): JSX.Element => {
  const update = usePwaUpdate();

  return <PwaUpdateContext.Provider value={update}>{children}</PwaUpdateContext.Provider>;
};

/** Reads the update state; a missing provider is a wiring bug. */
export const usePwaUpdateStatus = (): PwaUpdateState => {
  const update = useContext(PwaUpdateContext);
  if (!update) {
    throw new Error('usePwaUpdateStatus must be used inside PwaUpdateProvider.');
  }
  return update;
};