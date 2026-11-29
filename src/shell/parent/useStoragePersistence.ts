import { useEffect, useState } from 'react';

import {
  readStoragePersisted,
  type PersistenceRequest,
} from '../../platform/storage/durability';
import { useShellStore } from '../store';

/**
 * The persistence status the About sections display (CK-56; design §14.9).
 *
 * Boot records what the `persist()` request answered; this hook adds what the
 * browser actually reports now (`navigator.storage.persisted()`). When the
 * browser says storage is not persistent, that outranks an earlier request
 * answer, so the storage warning cannot miss an eviction-prone origin. A
 * missing or failing API falls back to the request result, never to an error.
 */
export const useStoragePersistence = (): PersistenceRequest | null => {
  const request = useShellStore((state) => state.storagePersistence);
  const [persisted, setPersisted] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    void readStoragePersisted().then((value) => {
      if (!cancelled) {
        setPersisted(value);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (persisted === false) {
    return 'denied';
  }
  return request;
};