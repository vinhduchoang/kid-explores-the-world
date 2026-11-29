import { useEffect, useState } from 'react';

import {
  readStorageEstimate,
  type StorageEstimate,
} from '../../platform/storage/durability';

/**
 * Reads `navigator.storage.estimate()` once per About visit (CK-56).
 *
 * The Diagnostics section renders the estimate and the Storage & backup
 * section derives the quota warning from it, so both share this hook. There is
 * no polling timer: the next visit re-reads. A missing or failing API resolves
 * to null, which the sections render as an unavailable value, never an error.
 */
export const useStorageEstimate = (): StorageEstimate | null => {
  const [estimate, setEstimate] = useState<StorageEstimate | null>(null);

  useEffect(() => {
    let cancelled = false;
    void readStorageEstimate().then((value) => {
      if (!cancelled) {
        setEstimate(value);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return estimate;
};