// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MissingProfile } from './missing-profile';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const params = vi.hoisted(() => ({ login: 'octo-dev' }));

vi.mock('next-auth/react', () => ({ useSession: () => ({ data: null, status: 'unauthenticated' }), signIn: vi.fn() }));
vi.mock('next/navigation', () => ({ useParams: () => ({ ...params }), useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@next/third-parties/google', () => ({ sendGAEvent: vi.fn() }));

describe('MissingProfile', () => {
  let container: HTMLDivElement;
  let root: Root;
  const fetchMock = vi.fn<typeof fetch>();
  const show = (props = {}) => act(async () => root.render(<MissingProfile {...props} />));
  const answer = (profileRemoved: boolean) => async () => Response.json({ profileRemoved });

  beforeEach(() => {
    params.login = 'octo-dev';
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('says a removed profile was removed, with no fetch to press and not who asked', async () => {
    fetchMock.mockImplementation(answer(true));

    await show();

    expect(container.textContent).toBe('404: Profile Not AvailableThis profile was removed from GitRanks.');
    expect(container.querySelector('button')).toBeNull();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/graphql');
    expect(JSON.parse(String(init?.body)).variables).toEqual({ login: 'octo-dev' });
  });

  it.each([
    ['a profile GitRanks never had', answer(false)],
    ['an answer it cannot read', async () => new Response('', { status: 500 })],
  ])('offers the fetch for %s', async (_, respond) => {
    fetchMock.mockImplementation(respond);

    await show();

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(container.querySelector('button')?.textContent).toBe('Fetch profile from GitHub');
  });

  it('asks again for another login, and shows it nothing of the one before', async () => {
    fetchMock.mockImplementationOnce(answer(true)).mockImplementationOnce(answer(false));
    await show();

    params.login = 'mona-dev';
    await show();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(container.textContent).toContain('User Not Found (Yet)');
  });

  it('asks nothing of a profile being fetched for the first time', async () => {
    fetchMock.mockImplementation(async () => Response.json({}));

    await show({ fetchingStatus: 'FETCHING', fetchingUpdatedAt: Date.now() });

    expect(fetchMock.mock.calls.map(([url]) => url)).not.toContain('/api/graphql');
  });
});
