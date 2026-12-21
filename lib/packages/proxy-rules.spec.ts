import { expect, it } from 'vitest';

import { packagesSection } from './proxy-rules';
import { answersOf, copyAt, PAGE, SESSION } from '@/__fixtures__/proxy-answers';

const answer = answersOf(packagesSection);

it("answers a package's facts in Markdown from the packages API route", async () => {
  for (const cookie of [undefined, SESSION]) {
    expect(await answer('/package/npm/@types/node/facts.md', { cookie })).toEqual(
      copyAt('/api/packages/npm/@types/node/facts.md'),
    );
  }
});

it('leaves a page alone, a package named `facts.md` too', async () => {
  for (const path of ['/package/npm/react', '/package/npm/@types/node', '/package/npm/@acme/facts.md']) {
    expect(await answer(path), path).toEqual(PAGE);
  }
});
