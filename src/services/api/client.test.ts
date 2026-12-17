import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearAuthSession, setAuthSession } from '@/services/authSession';

import { getJson } from './client';

const signIn = (token: string): void => {
  setAuthSession({ access_token: token, token_type: 'Bearer', expires_in: 600 });
};

const authorizationOf = (init: RequestInit | undefined): string | undefined =>
  (init?.headers as Record<string, string> | undefined)?.Authorization;

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
  clearAuthSession();
});

describe('getJson in-flight sharing', () => {
  it('shares one request for the same applicant', async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementation(() => Promise.resolve(Response.json({ who: 'a' })));
    signIn('a');

    await Promise.all([getJson('/x'), getJson('/x')]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('never hands one applicant the read another applicant started', async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementation((_url, init) =>
      Promise.resolve(Response.json({ who: authorizationOf(init) })),
    );

    signIn('a');
    const first = getJson<{ who: string }>('/x');
    signIn('b');
    const second = getJson<{ who: string }>('/x');

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect((await first).who).toBe('Bearer a');
    expect((await second).who).toBe('Bearer b');
  });
});
