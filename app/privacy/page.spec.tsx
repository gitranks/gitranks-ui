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

  describe('on the weekly email', () => {
    const offeredWith = (env: Record<string, string>) => {
      for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
      const offered = renderToStaticMarkup(<Privacy />);
      vi.unstubAllEnvs();
      return offered;
    };

    it('says nothing of it while the site does not offer it', () => {
      expect(plain).not.toMatch(/weekly email/i);
      expect(plain).toContain('We use what you gave us only to send the updates you asked for; every email lets you');
    });

    it.each(['signed_in', 'all'])('describes it, and what the browser keeps of it, for %s', (audience) => {
      const offered = offeredWith({ NEXT_PUBLIC_NEWSLETTER: audience });
      expect(offered.indexOf('id="newsletter"')).toBeGreaterThan(offered.indexOf('id="following"'));
      expect(offered.indexOf('id="newsletter"')).toBeLessThan(offered.indexOf('id="visitors"'));
      const words = text(offered);
      expect(words).toContain('Basis: your consent (Article 6(1)(a))');
      expect(words).toContain('whether you answered the question about the weekly email, your time zone');
      expect(words).toContain(
        'We use the address to send the weekly email, and to see that our other emails need not offer it to you at that address.',
      );
      expect(words).toContain('Beside each we note that we do not offer you the weekly email there.');
      expect(words).not.toContain('the tab sends us that tag with the form');
    });

    it('says that followers are compared with its list, and on what basis', () => {
      const words = text(offeredWith({ NEXT_PUBLIC_NEWSLETTER: 'signed_in' }));
      expect(words).toContain(
        'We use what you gave us to send the updates you asked for. If you follow by email, we also check, by your address and your GitHub login, whether you get our weekly email at that address or have left it, so that we do not offer it to you then',
      );
      expect(words).toContain(
        'Basis: contract (Article 6(1)(b)), to provide what you ask for. For the check against the weekly email: legitimate interests (Article 6(1)(f)), in not offering it to people who get it or have left it.',
      );
      expect(words).not.toContain('only to send the updates you asked for');
    });

    it('says what the tab sends with the form, only with the reports of visits', () => {
      const words = text(offeredWith({ NEXT_PUBLIC_NEWSLETTER: 'all', NEXT_PUBLIC_VISIT_REPORTS: 'visits,actions' }));
      expect(words).toContain(
        'If you came to us by such a link and subscribe, the tab sends us that tag with the form',
      );
      expect(words).toContain('connect an agent or a key, check a badge, or subscribe to the weekly email, and we use');
    });
  });

  it('is dated 31 December 2026', () => {
    expect(plain).toContain('Last updated 31 December 2026');
    expect(html).toContain('dateTime="2026-12-31"');
  });

  it('says what Learn makes public, under whose name, and what deleting removes', () => {
    expect(plain).toContain(
      'the lesson becomes public under your GitHub username, with the issue, the pull request and the agent that wrote it. So does your result',
    );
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
      'a pull request made through Contribute or Learn, opened by us or by your own agent, has a public page about how it was made. A pull request sent before 24 November 2026 can be hidden from its page.',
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

  it('says what your own agent sends, that it is never the code, and that its sign-in gives no access to repositories', () => {
    expect(plain).toContain('This sign-in asks GitHub for no access to your repositories.');
    expect(plain).toContain('Of the changed files we keep only how many files and lines changed, not their names.');
    expect(plain).toContain('It does not send us the code it writes.');
    expect(plain).toContain(
      'your own agent opens pull requests with the GitHub access it has on your computer, and we ask you for none.',
    );
  });

  it('says that the words of a refused send are not stored, and how long the issues shown and skipped are kept', () => {
    expect(plain).toContain('to show you what happened and what you can do, and do not store them.');
    const shown = plain.slice(plain.indexOf('Issues you were shown and skipped'), plain.indexOf('Issues you take'));
    expect(shown).toContain('We keep these records until you delete your Contribute data.');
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

  it('says that our messages may link the Telegram channel, and on what basis, only while the site links it', () => {
    expect(html).not.toContain('message-links');
    expect(plain).toContain('We use what you gave us only to send the updates you asked for; every email lets you');
    vi.stubEnv('FOLLOW_PROMPTS', 'repo_page');
    const linked = renderToStaticMarkup(<Privacy />);
    vi.unstubAllEnvs();
    expect(linked.indexOf('id="message-links"')).toBeGreaterThan(linked.indexOf('id="following"'));
    expect(linked.indexOf('id="message-links"')).toBeLessThan(linked.indexOf('id="visitors"'));
    expect(text(linked)).toMatch(
      /asked for ?, which may end with a link to our other updates \(see Links at the end of our messages ?\) ?; every email lets you unfollow/,
    );
    expect(text(linked)).toContain(
      'The monthly email about the packages you follow, and at most once a month a rank update our Telegram bot sends you, may end with a line that links our Telegram channel. Basis: legitimate interests (Article 6(1)(f)), in telling people who get updates from us about our other updates.',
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

  it('names no network our posts go to, and says that our own copies of them stay after a removal', () => {
    expect(plain).toContain(
      'our posts on social networks, messengers and video sites may name an account, show its picture and name the social handles its profile links to.',
    );
    expect(plain).not.toMatch(/Bluesky|Mastodon/);
    expect(plain).toContain(
      'our own copies of posts that named you, in the system that sends them to social networks: the text, the links, the numbers and the dates;',
    );
  });

  it('says what the record of issues taken holds, why, and that it stays without the name after a delete', () => {
    expect(plain).toContain(
      'Issues you take : we keep a record of every request to take an issue, granted or refused: when you see one in full and it is held for you, when your agent takes or starts one, when you start one, or when the hosted agent picks one for you.',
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
      'Once a day we compare the issues you saw in full or took with the pull requests you open, through GitRanks or outside it, including one opened from another GitHub account that your agent named, and count the issues you took against the pull requests you opened through GitRanks.',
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

  describe('on visits from our posts, badges and other sites', () => {
    const pageWith = (reports: string | undefined) => {
      vi.stubEnv('NEXT_PUBLIC_VISIT_REPORTS', reports);
      const shown = text(renderToStaticMarkup(<Privacy />));
      vi.unstubAllEnvs();
      return shown;
    };
    const reported = pageWith('visits');

    it('says what a record holds, how long each part stays, and what a privacy signal leaves out', () => {
      for (const words of [
        'we keep a record of the visit: your IP address, the country of that address, your browser and whether a program drives it, the page you opened, the site you came from, the campaign named in the link, and the time.',
        'The IP address goes after 90 days, the rest stays.',
        "With a signal we don't store your IP address: we read its country from it, use it to count you once a day, and drop it.",
        'your IP address for 90 days, and not at all when your browser sends a privacy signal.',
        "and a code that told that day's visitors apart, which can't be traced back once its key is gone, after two days.",
        'they name the page, not who opened it, and have no end date;',
        'The IP address in them goes after 90 days. To have yours removed sooner, write to',
      ])
        expect(reported).toContain(words);
    });

    it('says where the first-touch cookie is not set, and what the tab keeps everywhere', () => {
      for (const words of [
        'That page can be one that names you, such as your own profile.',
        "We don't set it in the EU, Iceland, Liechtenstein, Norway, Switzerland and the UK, in the territories of these countries, in Andorra, Monaco, San Marino and Vatican City, where we can't tell the country, or when your browser sends a privacy signal",
        "The post's tag and the time also stay in the open tab until you close it, wherever you are.",
        'The visit itself is still counted',
        "which post links have already been counted and when, whether the tab's first page was counted, how the tab's visit began",
      ])
        expect(reported).toContain(words);
    });

    it('says that every sign-up is counted, with what, and what the tab sends, only with the reports of actions', () => {
      const acted = pageWith('visits,actions');
      for (const words of [
        'we count every new sign-up, and each agent, key or badge added by a visitor whose first visit we know',
        'the post, the site or the campaign that first brought you, the first page you opened and when.',
        "The tab sends them to us when you sign in, connect an agent or a key, or check a badge, and we use them where there is no such cookie, to count what the post led to; for that, a new account's sign-in session holds a random number that points to the count of the sign-up. We use it for 10 minutes. It leaves the session when you next open a page after that, or when the session ends. The visit itself is still counted",
        "whether the tab's first page was counted, that you were signed out then (until you sign in), how the tab's visit began",
        'Counts of sign-ups and of agents, keys and badges added: we have set no end date.',
      ])
        expect(acted).toContain(words);
      for (const words of ['every new sign-up', 'The tab sends them', 'signed out then', 'Counts of sign-ups'])
        expect(reported).not.toContain(words);
    });

    it('says none of it while the site is built without the reports, and the words of today instead', () => {
      const today = pageWith(undefined);
      for (const words of ['gr_ft', '90 days, and not', '90 days, the rest', 'records of visits', 'Records of visits'])
        expect(today).not.toContain(words);
      for (const words of [
        'Links in our posts : when you open GitRanks from a link in one of our social posts, we count the click with your IP address, browser and the page you came from.',
        'as set in our settings there. Clicks on links in our posts: until the statistics about those posts no longer need them. Ways into Contribute and Learn pages: six months.',
        "which post links have already been counted, how the tab's visit began",
      ])
        expect(today).toContain(words);
      expect(reported).not.toContain('Links in our posts');
      expect(reported).not.toContain('Clicks on links in our posts');
    });
  });

  it('says that visits are counted without cookies, and that in Europe nothing outlives the tab', () => {
    expect(plain).toContain('Cloudflare Web Analytics, which sets no cookies and keeps nothing in your browser');
    expect(plain).toContain('Until 30 December 2026 the site used Google Analytics');
    expect(plain).toContain(
      "In the EU, Iceland, Liechtenstein, Norway, Switzerland and the UK, in the territories of these countries, in Andorra, Monaco, San Marino and Vatican City, and where we can't tell the country, nothing we keep in your browser to learn what brings people here outlives the open tab.",
    );
  });

  it('keeps the anchors other pages link to', () => {
    for (const id of ['removal', 'contribute', 'visitors', 'cookies']) expect(html).toContain(`id="${id}"`);
  });
});
