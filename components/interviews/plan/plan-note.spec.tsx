import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { PlanNote } from './plan-note';

const SENTENCE =
  'These rounds come from the reports of three people in one country, two of them with an offer in hand.';

describe('the note on a plan', () => {
  it('folds the rest of a long note behind the browser\'s own "Read more", with every word in the HTML', () => {
    const html = renderToStaticMarkup(<PlanNote notes={Array(5).fill(SENTENCE).join(' ')} />);
    expect(html).toMatch(/<details[^>]*><summary[^>]*>.*Read more<\/summary><p/);
    expect(html).not.toMatch(/<details[^>]* open/);
    expect(html.split(SENTENCE)).toHaveLength(6);
  });

  it('shows a short note whole, with no fold, and nothing for a plan with none', () => {
    expect(renderToStaticMarkup(<PlanNote notes={SENTENCE} />)).not.toContain('<details');
    expect(renderToStaticMarkup(<PlanNote notes={null} />)).toBe('');
  });
});
