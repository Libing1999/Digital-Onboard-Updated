/**
 * Copy for the "Prepaid Cardholder Declaration" screen.
 *
 * The statements themselves come from `GET /applications/declaration-version`;
 * only the surrounding wording lives here.
 */

export const declarationContent: {
  title: string;
  /** The box under the statements that ticks or clears every one at once. */
  acceptAll: string;
  actions: { back: string; acknowledge: string; submitting: string };
  loading: string;
  empty: string;
  failure: string;
  retry: string;
} = {
  title: 'Prepaid Cardholder Declaration',
  acceptAll: 'Accept All',
  actions: { back: 'Back', acknowledge: 'Acknowledge', submitting: 'Submitting...' },
  loading: 'Loading the declaration...',
  /** Shown when the call succeeds but carries no statements. */
  empty: 'The declaration is not available right now.',
  failure: 'We could not load the declaration.',
  retry: 'Try again',
};