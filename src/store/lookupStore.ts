import { create } from 'zustand';

import type { SelectOption } from '@/components/SelectInput/SelectInput';
import { fetchNationalities, fetchSalutations } from '@/services/api/onboardingApi';
import { toLookupOptions } from '@/services/lookupMapping';

type LookupStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface LookupState {
  /** Title dropdown, from `GET /lookups/salutations`. */
  salutations: readonly SelectOption[];
  /** Every country dropdown, from `GET /lookups/nationalities`. */
  nationalities: readonly SelectOption[];
  status: LookupStatus;
}

/** Dropdown lists served by the backend, loaded once and shared by every screen. */
export const useLookupStore = create<LookupState>()(() => ({
  salutations: [],
  nationalities: [],
  status: 'idle',
}));

let pending: Promise<void> | null = null;

/**
 * Loads both lists, once per session; calls made while it is in flight share
 * the same request. It never rejects, so a screen waiting on it is not blocked
 * by a failure. A list that failed to load is tried again on the next call.
 */
export const ensureLookups = (): Promise<void> => {
  if (useLookupStore.getState().status === 'ready') {
    return Promise.resolve();
  }
  if (pending) {
    return pending;
  }

  useLookupStore.setState({ status: 'loading' });

  pending = Promise.allSettled([fetchSalutations(), fetchNationalities()])
    .then(([salutations, nationalities]) => {
      const current = useLookupStore.getState();
      useLookupStore.setState({
        // Keep a list that loaded before if this attempt failed.
        salutations:
          salutations.status === 'fulfilled'
            ? toLookupOptions(salutations.value)
            : current.salutations,
        nationalities:
          nationalities.status === 'fulfilled'
            ? toLookupOptions(nationalities.value)
            : current.nationalities,
        status:
          salutations.status === 'fulfilled' && nationalities.status === 'fulfilled'
            ? 'ready'
            : 'error',
      });
    })
    .finally(() => {
      pending = null;
    });

  return pending;
};