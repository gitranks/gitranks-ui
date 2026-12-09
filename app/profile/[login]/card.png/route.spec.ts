import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';

const { response, read, connection } = vi.hoisted(() => ({
  response: vi.fn(async (..._args: unknown[]) => new Response('png')),
  read: vi.fn(async (_login: string) => ({ facts: null, failed: false })),
  connection: vi.fn(async () => undefined),
}));
vi.mock('next/server', async (importOriginal) => ({ ...(await importOriginal<object>()), connection }));
vi.mock('@/components/profile-share/profile-card-response', () => ({ profileCardResponse: response }));
vi.mock('@/lib/profile-share/share-card.data', () => ({ loadShareCardFacts: read }));

const { GET } = await import('./route');

describe("a profile's share picture", () => {
  it("is the login's own, for the query asked, answered on request from the profile's cached read", async () => {
    await GET(new NextRequest('https://0.0.0.0:3000/profile/octocat/card.png?v=abc'), {
      params: Promise.resolve({ login: 'octocat' }),
    } as never);
    expect(connection).toHaveBeenCalledOnce();
    const [login, search, load] = response.mock.calls[0] as [string, string, (login: string) => Promise<unknown>];
    expect([login, search]).toEqual(['octocat', '?v=abc']);
    expect(load).toBe(read);
  });
});
