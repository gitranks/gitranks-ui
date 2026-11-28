import { describe, expect, it, vi } from 'vitest';

import { GET, OPTIONS } from './route';
import { loadInterviewsHome } from '@/lib/interviews/home.data';

// Interviews closed to everyone, as these cases were written for; a case that needs it open sets `interviewsParts.everyone`.
const interviewsParts = vi.hoisted(() => ({ everyone: false }));
vi.mock('@/lib/interviews/interviews-parts', () => ({
  get INTERVIEWS_OPEN_TO_EVERYONE() {
    return interviewsParts.everyone;
  },
}));

// While Interviews is not open to everyone the catalog reads nothing of it.
vi.mock('@/lib/interviews/home.data', () => ({ loadInterviewsHome: vi.fn() }));

describe('/.well-known/ai-catalog.json', () => {
  it('serves the catalog that points at the Contribute MCP server card, byte for byte', async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/ai-catalog+json; charset=utf-8');
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600');
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(response.headers.get('Access-Control-Expose-Headers')).toBe('ETag');
    expect(response.headers.get('ETag')).toMatch(/^"[A-Za-z0-9_-]{27}"$/);
    expect(await response.text()).toBe(
      '{"specVersion":"1.0","entries":[{"identifier":"urn:air:gitranks.com:mcp:contribute","type":"application/mcp-server-card+json","url":"https://mcp.gitranks.com/mcp/server-card"}]}',
    );
    expect(loadInterviewsHome).not.toHaveBeenCalled();
  });

  it('answers a CORS preflight with no body', () => {
    const response = OPTIONS();
    expect(response.status).toBe(204);
    expect(response.body).toBeNull();
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(response.headers.get('Access-Control-Allow-Methods')).toBe('GET');
    expect(response.headers.get('Access-Control-Max-Age')).toBe('86400');
  });
});
