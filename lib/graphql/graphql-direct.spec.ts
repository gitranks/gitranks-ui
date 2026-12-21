import { parse } from 'graphql';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type DocumentNode from '@/types/typed-document-node';

const { signedFetch } = vi.hoisted(() => ({ signedFetch: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('../signed-fetch', () => ({ signedFetch }));

const { graphqlDirect, graphqlDirectPartial } = await import('./graphql-direct');

type Read = { hero: { name: string; stars?: number | null } | null };
const HERO = parse('query Hero($id: ID!) { hero(id: $id) { name stars } }') as DocumentNode<Read, { id: string }>;

const FAILED = [{ message: 'down', path: ['hero', 'stars'], extensions: { code: 'SERVICE_UNAVAILABLE' } }];

const answer = (body: unknown) => signedFetch.mockResolvedValueOnce(new Response(JSON.stringify(body)));

beforeEach(() => signedFetch.mockReset());

describe('graphqlDirect', () => {
  it('answers the data', async () => {
    answer({ data: { hero: { name: 'a', stars: 1 } } });
    expect(await graphqlDirect(HERO, { id: '1' })).toEqual({ hero: { name: 'a', stars: 1 } });
  });

  it('throws the errors, with or without data beside them', async () => {
    for (const data of [{ hero: { name: 'a', stars: null } }, null]) {
      answer({ data, errors: FAILED });
      await expect(graphqlDirect(HERO, { id: '1' })).rejects.toThrow(new Error(JSON.stringify(FAILED)));
    }
  });
});

describe('graphqlDirectPartial', () => {
  it('answers the data with no errors', async () => {
    answer({ data: { hero: { name: 'a', stars: null } } });
    expect(await graphqlDirectPartial(HERO, { id: '1' })).toEqual({
      data: { hero: { name: 'a', stars: null } },
      errors: [],
    });
  });

  it('keeps the data beside a field that failed, and says which', async () => {
    answer({ data: { hero: { name: 'a', stars: null } }, errors: FAILED });
    const { data, errors } = await graphqlDirectPartial(HERO, { id: '1' });
    expect(data.hero?.name).toBe('a');
    expect(errors).toEqual(FAILED);
  });

  it('keeps a root field that failed as null, with its error', async () => {
    const missing = [{ message: 'Not found', path: ['hero'], extensions: { code: 'NOT_FOUND' } }];
    answer({ data: { hero: null }, errors: missing });
    expect(await graphqlDirectPartial(HERO, { id: '1' })).toEqual({ data: { hero: null }, errors: missing });
  });

  it('throws when there is no data at all', async () => {
    answer({ data: null, errors: FAILED });
    await expect(graphqlDirectPartial(HERO, { id: '1' })).rejects.toThrow(JSON.stringify(FAILED));
    signedFetch.mockRejectedValueOnce(new TypeError('fetch failed'));
    await expect(graphqlDirectPartial(HERO, { id: '1' })).rejects.toThrow('fetch failed');
  });

  it('sends the document, its variables and the reader as graphqlDirect does', async () => {
    const params = { source: 'ssr' as const, githubLogin: 'octocat' };
    answer({ data: { hero: null } });
    await graphqlDirectPartial(HERO, { id: '1' }, params);
    answer({ data: { hero: null } });
    await graphqlDirect(HERO, { id: '1' }, params);
    const [partial, whole] = signedFetch.mock.calls;
    expect(partial).toEqual(whole);
    expect(JSON.parse(partial[1].body)).toMatchObject({ variables: { id: '1' } });
    expect(partial.slice(2)).toEqual(['ssr', 'octocat', undefined]);
  });
});
