import { afterEach, describe, expect, it } from 'vitest';

import {
  authorizationHeader,
  bindToSession,
  clearAuthSession,
  isSessionChangedError,
  setAuthSession,
} from './authSession';

const signIn = (token: string): void => {
  setAuthSession({ access_token: token, token_type: 'Bearer', expires_in: 600 });
};

afterEach(() => {
  clearAuthSession();
});

describe('bindToSession', () => {
  it('lets work through while the same applicant is signed in', async () => {
    signIn('a');
    const session = bindToSession();

    await expect(session.run(() => Promise.resolve('ok'))).resolves.toBe('ok');
  });

  it('refuses to start a call after another applicant signs in', async () => {
    signIn('a');
    const session = bindToSession();
    signIn('b');
    let dispatched = false;

    await expect(
      session.run(() => {
        dispatched = true;
        return Promise.resolve('sent');
      }),
    ).rejects.toSatisfy(isSessionChangedError);
    expect(dispatched).toBe(false);
  });

  it('drops a reply that lands after the applicant changed', async () => {
    signIn('a');
    const session = bindToSession();

    const pending = session.run(async () => {
      await Promise.resolve();
      signIn('b');
      return 'applicant a data';
    });

    await expect(pending).rejects.toSatisfy(isSessionChangedError);
  });

  it('treats sign-out as a change', () => {
    signIn('a');
    const session = bindToSession();
    clearAuthSession();

    expect(() => {
      session.assertCurrent();
    }).toThrow();
    expect(authorizationHeader()).toBeNull();
  });
});
