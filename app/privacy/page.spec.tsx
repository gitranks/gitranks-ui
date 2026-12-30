import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { FOLLOW_PROMPT_CLOSED_KEY } from '@/lib/shell/follow-prompt-closed';

vi.mock('server-only', () => ({}));
// Interviews closed to everyone, as these cases were written for; a case that needs it open sets `interviewsParts.everyone`.
const interviewsParts = vi.hoisted(() => ({ everyone: false }));
vi.mock('@/lib/interviews/interviews-parts', () => ({
  get INTERVIEWS_OPEN_TO_EVERYONE() {
    return interviewsParts.everyone;
  },
}));

vi.mock('@/components/layout/header/header', () => ({ Header: () => null }));
const { contributeShown } = vi.hoisted(() => ({ contributeShown: vi.fn(async () => false) }));
vi.mock('@/lib/workspace/preview-gate', () => ({ contributeShown }));

const { default: Privacy } = await import('./page');
const { ShownTermsRulesLink } = await import('./terms-rules-link');

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ');

describe('the Privacy policy', () => {
  const html = renderToStaticMarkup(<Privacy />);
  const plain = text(html);

  it('has a GitRanks Learn section, linked from the contents', () => {
    expect(html).toContain('id="learn"');
    expect(html).toContain('href="#learn"');
  });

  it('is dated 30 December 2026', () => {
    expect(plain).toContain('Last updated 30 December 2026');
    expect(html).toContain('dateTime="2026-12-30"');
  });

  it('says what Learn makes public, under whose name, and what deleting removes', () => {
    expect(plain).toContain('the lesson becomes public under your GitHub username');
    expect(plain).toContain('never the options you got wrong');
    expect(plain).toContain('Its form for machines also gives your GitHub account id');
    expect(plain).toContain(
      'Your public results also count on the Skills page of your GitRanks profile (lessons, the topics they cover, days active, and the Learn pull requests that were merged), and in the image a link to that page shows when it is posted.',
    );
    expect(plain).toContain('search engines may list it once it shows 5 lessons or a merged fix');
    expect(plain).not.toContain('Learn record');
    expect(plain).toContain(
      'on the maintainers page, anyone signed in with GitHub can say that a pull request made with Contribute or Learn helped.',
    );
    expect(plain).toContain('others are counted and never named');
    expect(plain).toContain(
      'a pull request Contribute or Learn opens for you has a public page about how it was made. A pull request sent before 24 November 2026 can be hidden from its page.',
    );
    expect(plain).not.toContain('lesson result pages');
    expect(plain).toContain('the pull request links to its public page, where your answers can be read.');
    expect(plain).toContain('any reactions left before 24 November 2026 by you or on your results');
    expect(plain).toContain(
      'when a Learn page is opened or a block about Learn is shown, clicked or closed, we count it with the page, the lesson, and whether you were signed in;',
    );
    expect(plain).toContain("short-lived security cookies during sign-in, and Cloudflare's security cookies");
    expect(plain).not.toContain('links to your result');
    expect(plain).not.toMatch(/for a reaction|carries a reaction|reactions others left/);
    expect(plain).toContain('counts of visits to pages that name your account');
    expect(plain).toContain("other people's results on them included");
    expect(plain).toContain('Learn data: until you delete it or remove your data');
    expect(plain).toContain('Ways into Contribute and Learn pages: six months');
  });

  it('says how long Contribute keeps what its fair-use checks find, and that deleting deletes it', () => {
    expect(plain).toContain(
      'What our earlier checks found is kept for up to 180 days after its last change. When you delete your Contribute data, all of it is deleted at once, and a lower limit or a closed access ends with it. Basis: legitimate interests, in keeping Contribute fair.',
    );
    expect(plain).not.toContain('with the messages we sent you about it and your answers');
  });

  it('names what closing the Telegram line keeps in the browser, only while a page draws that line', () => {
    expect(plain).not.toMatch(/Telegram line|follow-prompt/);
    vi.stubEnv('FOLLOW_PROMPTS', 'repo_page');
    const drawn = text(renderToStaticMarkup(<Privacy />));
    vi.unstubAllEnvs();
    expect(drawn).toContain(
      `one entry, ${FOLLOW_PROMPT_CLOSED_KEY}, stays in this browser's local storage until you clear the site's data, so the line doesn't come back; it never leaves your browser.`,
    );
  });

  it('names the one record that keeps the GitHub account id after a delete, and what goes', () => {
    expect(plain).toContain(
      "A maintainer's block on you and their feedback on your pull requests stay under your GitHub account id, never your username, for as long as the maintainer keeps them, so the block still holds.",
    );
    expect(plain).toContain(
      'An account suspension, abuse reports about your account, and your fair-use standing, with our messages, your answers and your requests to look again, are deleted.',
    );
    expect(plain).toContain(
      'A report about your GitHub username, made when it took an issue another account had seen first, stays until it has been reviewed and then for 180 days.',
    );
    expect(plain).toContain('Checks we made of other GitHub accounts stay for 30 days, without naming you.');
    expect(plain).toContain('the copies of your Contribute feedback we received as messages;');
    expect(plain).toContain(
      "a maintainer's block on you and their feedback on your pull requests, under your GitHub account id and never your username, for as long as the maintainer keeps them;",
    );
    expect(plain).toContain(
      'a report about your GitHub username for stopping abuse of Contribute, for the period given under',
    );
    expect(plain).not.toContain('Four of them keep your GitHub account id');
    expect(plain).not.toContain('an account suspension, for 180 days after you delete');
  });

  it('links the rule only where the Terms show it, the Terms’ top before that and in the static page', async () => {
    // The static page: the plain link, until the check answers.
    expect(plain).toContain('(see the Terms of service ). Once a day we compare');
    expect(html).toContain('href="/terms"');
    expect(html).not.toContain('href="/terms#contribute-rules"');

    contributeShown.mockResolvedValueOnce(false);
    expect(renderToStaticMarkup(await ShownTermsRulesLink())).toContain('href="/terms"');
    contributeShown.mockRejectedValueOnce(new Error('down'));
    expect(renderToStaticMarkup(await ShownTermsRulesLink())).toContain('href="/terms"');
    contributeShown.mockResolvedValueOnce(true);
    expect(renderToStaticMarkup(await ShownTermsRulesLink())).toContain('href="/terms#contribute-rules"');
  });

  it('says what the record of issues taken holds, why, and that it stays without the name after a delete', () => {
    expect(plain).toContain(
      'Issues you take : we keep a record of every request to take an issue, granted or refused: when you see one in full on GitRanks, when your agent takes one, when you start one, or when the hosted agent picks one for you.',
    );
    expect(plain).toContain(
      'We keep it for as long as GitRanks runs Contribute; when you delete your Contribute data, it stays without your username and account id.',
    );
    expect(plain).toContain('The record of the issues you asked to take stays, without your username and account id.');
    expect(plain).toContain('the record of the issues you asked to take, without your username and account id;');
    expect(plain).toContain(
      'Seeing an issue in full : when you press "See the full issue" before you sign in, one cookie, for 10 minutes, carries the press through the GitHub sign-in, so the issue shows in full when you return.',
    );
  });

  it('says how the rules about full issues a day count and keep', () => {
    expect(plain).toContain(
      'Once a day we compare the issues you took with the pull requests you open, on GitRanks or outside it, and count the issues you took against the pull requests you opened through GitRanks.',
    );
    expect(plain).toContain(
      'When you delete your Contribute data, all of it is deleted at once, and a lower limit or a closed access ends with it.',
    );
    expect(plain).not.toContain('even after you delete your Contribute data');
    expect(plain).not.toContain('so that deleting resets nothing');
    expect(plain).toContain('a lower limit or a closed access, and your requests to look again.');
    expect(plain).toContain(
      'Messages and your answers: 180 days after they were sent, longer while a lower limit or a closed access holds.',
    );
    expect(plain).not.toContain('the messages we send you about them');
    expect(plain).not.toContain('count the issues you view');
    expect(plain).not.toContain('a shorter list');
  });

  it('names the cookie that keeps the bar seen last, what it holds and how long it lasts', () => {
    expect(plain).toContain(
      "Preferences : one cookie, gr_last_bar, that keeps which bar you saw last, Learn's or Contribute's, so Settings opens with the same one. It lasts a year and is renewed on each page that shows either bar.",
    );
  });

  it('says what a visit record holds, how long each part stays, and what a privacy signal leaves out', () => {
    expect(plain).toContain(
      'we keep a record of the visit: your IP address, the country of that address, your browser and whether a program drives it, the page you opened, the site you came from, the campaign named in the link, and the time.',
    );
    expect(plain).toContain('The IP address goes after 90 days, the rest stays.');
    expect(plain).toContain(
      "With a signal we don't store your IP address: we read its country from it, use it to count you once a day, and drop it.",
    );
    expect(plain).toContain('your IP address for 90 days, and not at all when your browser sends a privacy signal.');
    expect(plain).toContain('The rest has no end date:');
    expect(plain).toContain('That page can be one that names you, such as your own profile.');
    expect(plain).toContain('they name the page, not who opened it, and have no end date;');
    expect(plain).toContain('The IP address in them goes after 90 days. To have yours removed sooner, write to');
    expect(plain).not.toContain('holds nothing that names you');
  });

  it('says that every sign-up is counted, with what, and what the tab sends', () => {
    expect(plain).toContain(
      'we count every new sign-up, and each agent, key or badge added by a visitor whose first visit we know',
    );
    expect(plain).toContain(
      'the post, the site or the campaign that first brought you, the first page you opened and when.',
    );
    expect(plain).toContain(
      'The tab sends them to us when you sign in, connect an agent or a key, or check a badge, and we use them where there is no such cookie',
    );
    expect(plain).toContain('that you were signed out then (until you sign in)');
    expect(plain).toContain('Counts of sign-ups and of agents, keys and badges added: we have set no end date.');
  });

  it('says where the first-touch cookie is not set, and what the tab keeps everywhere', () => {
    expect(plain).toContain(
      "We don't set it in the EU, Iceland, Liechtenstein, Norway, Switzerland and the UK, where we can't tell the country, or when your browser sends a privacy signal",
    );
    expect(plain).toContain(
      "The post's tag and the time also stay in the open tab until you close it, wherever you are.",
    );
    expect(plain).toContain('The visit itself is still counted');
  });

  it('says that visits are counted without cookies, and that in Europe nothing outlives the tab', () => {
    expect(plain).toContain('Cloudflare Web Analytics, which sets no cookies and keeps nothing in your browser');
    expect(plain).toContain('Until 30 December 2026 the site used Google Analytics');
    expect(plain).toContain(
      "In the EU, Iceland, Liechtenstein, Norway, Switzerland and the UK, and where we can't tell the country, nothing we keep in your browser to learn what brings people here outlives the open tab.",
    );
  });

  it('keeps the anchors other pages link to', () => {
    for (const id of ['removal', 'contribute', 'visitors', 'cookies']) expect(html).toContain(`id="${id}"`);
  });
});
