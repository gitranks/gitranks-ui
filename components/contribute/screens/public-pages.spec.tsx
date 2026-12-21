import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/workspace/preview-gate', () => ({ contributeShown: vi.fn() }));
vi.mock('@/components/workspace/ui/scroll-to-hash', () => ({ ScrollToHash: () => <span data-scroll-to-hash /> }));
vi.mock('@/components/layout/header/header', () => ({ Header: () => null }));

const { FaqScreen } = await import('./faq');
const { McpDocsScreen } = await import('./mcp-docs');
const { LaunchedTerms, TermsScreen } = await import('@/app/terms/terms');
const { LaunchedMorePages } = await import('./launched-more-pages');
const { contributeShown } = await import('@/lib/workspace/preview-gate');
const { FAQ_GROUPS, LANDING_QUESTIONS } = await import('@/lib/contribute/faq');
const {
  CHATGPT_PLUGIN_PAGE,
  MCP_DOC_CHECKS,
  MCP_DOC_CLIENTS,
  MCP_DOC_MORE_CLIENTS,
  MCP_DOC_NEXT_STEPS,
  MCP_DOC_SAVES,
  MCP_DOC_TOOLS,
  MCP_DOC_TROUBLES,
  MCP_PLUGIN_DOCS_SHOWN,
} = await import('@/lib/contribute/mcp-docs');
const { MCP_INSTALL_LINKS } = await import('@/lib/workspace/mcp/mcp-install-links');
const { AGENT_FIRST_PROMPT, MCP_CLIENTS } = await import('@/lib/workspace/mcp/clients');
const { mcpSetupLinesOf } = await import('@/lib/workspace/mcp/token');
const { mcpSignInSetupOf } = await import('@/lib/workspace/mcp/sign-in');

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ');

describe('the MCP docs, sign-in first', () => {
  it('lead each client with its sign-in, its token setup in a fold; claude.ai joins', () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    const plain = text(html);
    expect(plain).toContain('GitHub, in your browser');
    expect(html).toContain('data-sign-in-start');
    expect(plain).toContain('codex mcp login gitranks');
    expect(plain).toContain('/mcp auth gitranks');
    expect(html).toContain('id="claude-app"');
    expect(plain).toContain('Add custom connector');
    expect(plain).toContain('~/.copilot/mcp-config.json');
    // Five agents and VS Code fold their token setup; claude.ai signs in only.
    expect(html.match(/data-token-fold/g)).toHaveLength(6);
    expect(html).not.toContain('data-token-only');
    expect(plain).not.toContain("can't sign in with GitHub yet");
    // Antigravity signs in from the agent window, and the page warns off the main window's Authenticate button.
    expect(plain).toContain('click Sign in next to gitranks');
    expect(plain).toContain("Don't use the Authenticate button on the Manage MCP Servers page");
    // The token steps sit in a fold of their own, after the sign-in.
    expect(html.indexOf('data-sign-in-start')).toBeLessThan(html.indexOf('data-token-start'));
    // Its first step leads to the own-agent step, where a token is made in the same fold.
    const link = html.match(/<a [^>]*data-token-connect[^>]*>([^<]*)<\/a>/);
    expect(link?.[0]).toContain('href="/contribute/start/agent/own"');
    expect(link?.[1]).toBe('Connect your own agent');
    expect(html).not.toContain('/contribute/about#ways');
  });

  it('say, after the sign-in, that a 2-minute setup comes before the first issue, its address linked', () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    const start = html.slice(html.indexOf('id="start"'), html.indexOf('data-token-start'));
    // A linked address ends where its sentence goes on: the stripped tags leave a space before the stop.
    expect(text(start).replace(/ ([.:,])/g, '$1')).toContain(
      'Before your agent takes its first issue, you finish a 2-minute setup on GitRanks once: it shows how you approve each pull request and the daily limits. Your agent gives you the link: gitranks.com/contribute/start',
    );
    // The sign-in's own sentence stays, and the setup's follows it, before the token fold.
    expect(start.indexOf('data-sign-in-start')).toBeLessThan(start.indexOf('data-setup-first'));
    expect(text(start)).toContain('Your agent signs in with your GitHub account.');
    // The last words are the link, as the page writes its other addresses.
    const link = start.match(/<p data-setup-first[^>]*>[\s\S]*?<a ([^>]*)>([^<]*)<\/a><\/p>/);
    expect(link?.[1]).toContain('href="/contribute/start"');
    expect(link?.[2]).toBe('gitranks.com/contribute/start');
  });

  it('open with the clip of the Claude Code setup: muted, with controls, never playing from the markup', () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    expect(html).toContain('data-setup-clip');
    expect(html).toContain('src="/media/contribute-one-command-v1.mp4"');
    expect(html).toContain('poster="/media/contribute-one-command-v1.jpg"');
    expect(html).toMatch(/<video[^>]+controls/);
    expect(html).toMatch(/<video[^>]+preload="none"/);
    expect(html).not.toMatch(/<video[^>]+autoplay/i);
    expect(html.indexOf('data-setup-clip')).toBeLessThan(html.indexOf('data-sign-in-start'));
  });

  it('say what a sign-in can and cannot do, how long it lasts, what is kept and how to disconnect it', () => {
    const plain = text(renderToStaticMarkup(<McpDocsScreen />));
    expect(plain).toContain('Sign-in and tokens');
    expect(plain).toContain('see the issues picked for you and take one');
    expect(plain).toContain("It can't open a pull request, push or post on GitHub");
    expect(plain).toContain('Its access lasts an hour');
    expect(plain).toContain('Unused for 30 days, it has to sign in again.');
    expect(plain).toContain('hashes of its tokens');
    expect(plain).toContain('Disconnect there stops it at once.');
    expect(plain).not.toContain('Your token ');
  });
});

describe('the MCP docs, one click and more clients', () => {
  it('give Claude, Cursor, VS Code and Kiro their install links, as our own buttons, at the top and in their setups', () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    for (const { href, label } of MCP_INSTALL_LINKS) {
      const attr = `href="${href.replaceAll('&', '&amp;')}"`;
      // The row at the top, then the client's own setup.
      expect(html.split(attr)).toHaveLength(3);
      expect(text(html)).toContain(label);
    }
    expect(html).toContain('data-install-links');
    expect(html).not.toMatch(/<img[^>]+(cursor|kiro|vs[\s_-]?code|claude)/i);
    expect(text(html)).toContain('Customize → Connectors → Add → Add custom connector');
    expect(text(html)).not.toContain('Settings → Connectors');
  });

  it('list the docs-only clients in a fold, each with its sign-in, and the mcp-remote bridge', () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    const plain = text(html);
    expect(html).toContain('data-more-clients');
    for (const id of ['chatgpt', 'copilot-cli', 'devin', 'kiro', 'zed', 'cline', 'opencode', 'amp']) {
      expect(html).toContain(`id="${id}"`);
    }
    expect(MCP_DOC_MORE_CLIENTS.every(({ where }) => where.includes('your browser opens GitRanks'))).toBe(true);
    expect(plain).toContain('"type": "streamableHttp"');
    expect(plain).toContain('copilot mcp add --transport http gitranks https://mcp.gitranks.com/mcp');
    expect(plain).toContain('opencode mcp auth gitranks');
    expect(plain).toContain('npx -y mcp-remote https://mcp.gitranks.com/mcp --transport http-only');
    // Docs only: the connect flow's clients are unchanged, and the new ones get no token setup.
    expect(MCP_CLIENTS).toEqual(['claude-code', 'codex', 'cursor', 'gemini-cli', 'antigravity']);
    expect(html.match(/data-token-fold/g)).toHaveLength(6);
  });

  it('give ChatGPT its plugin page as a button, and what it can do there', () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    const plain = text(html);
    const chatgptHtml = html.slice(html.indexOf('id="chatgpt"'), html.indexOf('id="copilot-cli"'));
    const chatgpt = text(chatgptHtml);
    expect(chatgpt).toContain(
      'Open GitRanks Contribute in the ChatGPT plugin directory and press Install plugin. ChatGPT asks you to sign in: your browser opens GitRanks, where you allow it. Then start a new chat and pick it with @.',
    );
    // The button opens the page, so its address is not shown again as lines to copy.
    expect(chatgptHtml).toContain(`href="${CHATGPT_PLUGIN_PAGE}"`);
    expect(chatgpt).toContain('Add to ChatGPT');
    expect(chatgpt).not.toContain('Plugin page');
    expect(chatgpt).not.toContain('https://mcp.gitranks.com/mcp');
    expect(chatgpt).toContain(
      'In ChatGPT, on the web, desktop or your phone, you can find, take and track issues. The fix needs Codex or another agent that can run a shell, signed in to the same account: it picks up the issue you took.',
    );
    expect(chatgptHtml).toContain('data-install-link');
    expect(plain).toContain('More clients: ChatGPT, GitHub Copilot CLI');
    expect(plain).toContain('In one click for Claude, Cursor, VS Code, Kiro and ChatGPT:');
  });

  it('add the Codex app plugin and IDE line under the Codex CLI sign-in, never under its token setup', () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    const codex = html.slice(html.indexOf('id="codex"'), html.indexOf('id="cursor"'));
    const line =
      'In the Codex app: open Plugins, search for GitRanks Contribute and press +. When Codex asks you to connect GitRanks, your browser opens GitRanks, where you allow it. The plugin brings the GitRanks skills too; in the Codex CLI, /plugins installs it the same way. In the IDE extension, which has no plugins: Settings → MCP servers → Add server → Streamable HTTP, enter https://mcp.gitranks.com/mcp, then restart Codex. If it asks you to sign in, your browser opens GitRanks, where you allow it.';
    expect(text(codex)).toContain('codex mcp add gitranks --url https://mcp.gitranks.com/mcp');
    expect(text(codex).split(line)).toHaveLength(2);
    expect(codex.indexOf(line)).toBeLessThan(codex.indexOf('data-token-fold'));
  });

  it('show the plugin for Claude Code and Gemini CLI only behind its switch', () => {
    const off = renderToStaticMarkup(<McpDocsScreen plugin={false} />);
    expect(off).not.toContain('data-plugin');
    expect(text(off)).not.toContain('claude plugin install');
    expect(text(off)).not.toContain('gemini extensions install');

    const on = text(renderToStaticMarkup(<McpDocsScreen plugin />));
    expect(on).toContain('claude plugin install gitranks-contribute --marketplace gitranks/contribute');
    expect(on).toContain('claude plugin marketplace add gitranks/contribute');
    expect(on).toContain('claude plugin install gitranks-contribute@gitranks');
    expect(on).toContain('plugin:gitranks-contribute:gitranks');
    expect(on).toContain('/gitranks-contribute:find');
    expect(on).toContain('gemini extensions install https://github.com/gitranks/contribute');
    expect(renderToStaticMarkup(<McpDocsScreen plugin />).match(/data-plugin/g)).toHaveLength(2);

    expect(renderToStaticMarkup(<McpDocsScreen />).includes('data-plugin')).toBe(MCP_PLUGIN_DOCS_SHOWN);
  });
});

describe('the MCP docs', () => {
  it('show every client the connect flow knows with the same lines, then VS Code', () => {
    expect(MCP_DOC_CLIENTS.map(({ id }) => id)).toEqual([...MCP_CLIENTS, 'vs-code']);
    for (const client of MCP_CLIENTS) {
      expect(MCP_DOC_CLIENTS.find(({ id }) => id === client)?.lines).toBe(mcpSetupLinesOf(client, 'mac'));
    }
    const vsCode = JSON.parse(MCP_DOC_CLIENTS.find(({ id }) => id === 'vs-code')?.lines ?? '{}');
    // Copilot's portable file: no `${input:…}` prompt (VS Code marks it unsupported), the token from the environment.
    expect(vsCode.inputs).toBeUndefined();
    expect(vsCode.mcpServers.gitranks).toMatchObject({ type: 'http', url: 'https://mcp.gitranks.com/mcp' });
    expect(vsCode.mcpServers.gitranks.headers.Authorization).toBe(`Bearer \${GITRANKS_MCP_TOKEN}`);
  });

  it('save the token per OS, never with a real one', () => {
    expect(MCP_DOC_SAVES.map(({ os }) => os)).toEqual(['mac', 'linux', 'windows']);
    expect(MCP_DOC_SAVES.find(({ os }) => os === 'linux')?.line).toContain('~/.bashrc');
    for (const { line } of MCP_DOC_SAVES) expect(line).toContain('<your GitRanks token>');
  });

  it('list the eleven tools, an anchor per client, the header forms and what is sent', () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    expect(MCP_DOC_TOOLS).toHaveLength(11);
    for (const { name } of MCP_DOC_TOOLS) expect(html).toContain(name);
    for (const { id } of MCP_DOC_CLIENTS) expect(html).toContain(`id="${id}"`);
    const said = text(html);
    expect(said).toContain('Authorization: Bearer <your GitRanks token>');
    expect(said).toContain('X-GitRanks-Token: <your GitRanks token>');
    expect(said).toContain('What is sent to mcp.gitranks.com');
    expect(said).toContain('What we never ask for');
    expect(said).not.toMatch(/official|partner|endorsed/i);
  });

  it('give the first prompt, what happens next and where pull requests wait, with Connect at the top', () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    // A linked address ends where its sentence goes on: the stripped tags leave a space before the stop.
    const said = text(html).replace(/ ([.:,])/g, '$1');
    expect(said).toContain(AGENT_FIRST_PROMPT);
    expect(said).toContain('What happens next');
    for (const step of MCP_DOC_NEXT_STEPS) expect(said).toContain(step);
    expect(said).toContain('While autopilot is off, nothing reaches GitHub before you approve it.');
    expect(html).toContain('href="/contribute"');
    expect(html).toContain('href="/contribute/start/agent/own"');
    expect(said).toContain('Connect your agent');
  });

  it("troubleshoot from each client's own check, then a stale connection and no issues", () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    // A linked address ends where its sentence goes on: the stripped tags leave a space before the stop.
    const said = text(html).replace(/ ([.:,])/g, '$1');
    expect(MCP_DOC_CHECKS.slice(0, -1).map((check) => check.text)).toEqual(
      [...MCP_CLIENTS, 'vscode' as const].map((c) => mcpSignInSetupOf(c, 'mac').check),
    );
    expect(said).toContain("In your client's MCP or connector settings, gitranks should show as connected.");
    expect(said).toContain('Your first picks take a minute or two after you join.');
    for (const { title, text: line } of [...MCP_DOC_CHECKS, ...MCP_DOC_TROUBLES]) {
      expect(said).toContain(title);
      expect(said).toContain(line);
    }
    expect(said).toContain('Reload or restart the client');
    expect(html).toContain('href="/my/settings/work#work"');
  });

  it('end with help: the contact address, the plugin issues and the questions', () => {
    const html = renderToStaticMarkup(<McpDocsScreen />);
    expect(html).toContain('id="help"');
    expect(html).toContain('href="mailto:hello@gitranks.com"');
    expect(html).toContain('href="https://github.com/gitranks/contribute/issues"');
    expect(html).toContain('href="/contribute/faq"');
  });

  it('give Antigravity the placeholder in its config, say what replaces it, and skip the variable for it', () => {
    const antigravity = MCP_DOC_CLIENTS.find(({ id }) => id === 'antigravity');
    expect(antigravity?.lines).toContain('Bearer <your GitRanks token>');
    expect(antigravity?.where).toContain('in place of <your GitRanks token>');
    expect(antigravity?.windows?.label).toBe('%USERPROFILE%\\.gemini\\config\\mcp_config.json');
    expect(text(renderToStaticMarkup(<McpDocsScreen />))).toContain(
      'On Antigravity, skip this: its setup holds the token',
    );
  });
});

describe('the questions', () => {
  it('run contribution, guardrails, credits, then the record, each question with its own anchor', () => {
    expect(FAQ_GROUPS.map(({ id }) => id)).toEqual(['contributing', 'guardrails', 'credits', 'changes-and-record']);
    const ids = FAQ_GROUPS.flatMap(({ id, entries }) => [id, ...entries.map((entry) => entry.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('give the agreed autopilot line, no cost numbers, and the landing its six', () => {
    const said = text(renderToStaticMarkup(<FaqScreen />));
    expect(said).toContain('Autopilot opens about a month after launch.');
    expect(said).not.toMatch(/\$\d+\.\d\d/);
    expect(said).not.toMatch(/farm|boost your profile|burn tokens|Claude for Open Source/i);
    expect(LANDING_QUESTIONS).toHaveLength(6);
  });

  it('say the agent signs in with GitHub, what it can and cannot do, and the token as the fallback', () => {
    const said = text(renderToStaticMarkup(<FaqScreen />));
    expect(said).toContain('How does my own agent connect?');
    expect(said).toContain('It signs in with your GitHub account.');
    expect(said).toContain("It can't open a pull request, push or post on GitHub");
    expect(said).toContain('uses a personal token: make one under Connect another agent there');
    expect(said).not.toContain('revoke your tokens');
  });

  it("say, after how the agent connects, that a 2-minute setup comes first, its address the answer's link", () => {
    const entry = FAQ_GROUPS.flatMap(({ entries }) => entries).find(({ id }) => id === 'agent-sign-in');
    expect(entry?.answer.startsWith('It signs in with your GitHub account.')).toBe(true);
    expect(
      entry?.answer.endsWith(
        'Before your agent takes its first issue, you finish a 2-minute setup on GitRanks once: it shows how you approve each pull request and the daily limits. Your agent gives you the link.',
      ),
    ).toBe(true);
    expect(entry?.more).toEqual({ href: '/contribute/start', label: 'gitranks.com/contribute/start' });
    const html = renderToStaticMarkup(<FaqScreen />);
    const answer = html.slice(html.indexOf('id="agent-sign-in"'), html.indexOf('id="whose-name"'));
    expect(answer).toContain('href="/contribute/start"');
    expect(text(answer)).toContain('gitranks.com/contribute/start →');
  });

  it('say the misses rule, never the retired pause', () => {
    const said = text(renderToStaticMarkup(<FaqScreen />));
    expect(said).toContain(
      'A pull request no one answers for 30 days gets you a warning, and we close it at 45 days, at least 15 days after the warning, unless you keep it open. Two misses in one repo within 90 days (no answer for 30 days, or closed as wrong, low quality or harshly) take it out of the shared pool for 90 days; a merge cancels its own miss. A maintainer who closes one saying the project takes no AI-made pull requests takes the repo out of Contribute for 90 days, one who asks us to stay away for 365.',
    );
    expect(said).toContain(
      'take a repo out of the shared pool for 90 days after two misses there within 90 days: a PR no one answers for 30 days, or one closed as wrong, low quality or harshly.',
    );
    expect(said).not.toMatch(/60 days|in a row/);
    expect(LANDING_QUESTIONS[0]?.id).toBe('changes');
  });
});

describe('the Terms', () => {
  it('carry the Contribute section, and its date, only when Contribute is shown', () => {
    const shown = text(renderToStaticMarkup(<TermsScreen contribute />));
    const hidden = text(renderToStaticMarkup(<TermsScreen contribute={false} />));
    expect(shown).toContain('GitRanks Contribute');
    expect(shown).toContain('Last updated 25 November 2026');
    expect(hidden).toContain('31 October 2026');
    expect(shown).toContain('not affiliated with or endorsed by Anthropic');
    expect(shown).toContain('gitranks.com/contribute/maintainers');
    expect(hidden).not.toContain('Contribute');
    expect(shown).not.toContain('Claude Code');
    // Maintainers who say a pull request helped are not on Learn's list: that line is in Contribute's section.
    const helped = shown.indexOf('your username may be shown on its public page');
    expect(helped).toBeGreaterThan(-1);
    expect(helped).toBeLessThan(shown.indexOf('the lesson becomes public under your GitHub username'));
  });

  it('open Contribute’s section with the rules for issues from GitRanks, at their own anchor', () => {
    const html = renderToStaticMarkup(<TermsScreen contribute />);
    const plain = text(html);
    const rule = html.indexOf('id="contribute-rules"');
    expect(rule).toBeGreaterThan(html.indexOf('id="contribute"'));
    expect(rule).toBeLessThan(html.indexOf('Your key, your usage.'));
    expect(plain).toContain(
      'Issues from GitRanks. GitRanks reads millions of open issues, with its own rules and with AI, and keeps about one in a thousand. This costs us money and work, and the service is free for you. The lists it makes, and what it tells you about each issue, belong to GitRanks.',
    );
    expect(plain).toContain(
      'Your agent must follow the rules for issues from GitRanks too: GitRanks tells it so when it connects.',
    );
    expect(plain).toContain(
      'By using GitRanks, its badges, its sign-in or its MCP server through any AI agent, you accept them.',
    );
  });

  it('keep the opening without the MCP server while Contribute is hidden', () => {
    const hidden = text(renderToStaticMarkup(<TermsScreen contribute={false} />));
    expect(hidden).toContain('By using GitRanks, its badges or its sign-in, you accept them.');
    expect(hidden).not.toContain('MCP');
    expect(hidden).not.toContain('contribute-rules');
  });

  it("carry the Learn section after Contribute's, and only with it", () => {
    const learn = renderToStaticMarkup(<TermsScreen contribute />);
    const plain = text(learn);
    expect(learn).toContain('id="learn"');
    expect(plain).toContain('the lesson becomes public under your GitHub username');
    expect(plain).toContain('the goal and level it was written for');
    expect(plain).toContain('search engines may list them');
    expect(plain).toContain('The pull request links to its public page, where your answers can be read;');
    expect(plain).not.toContain('links to your result');
    expect(plain).toContain(
      'Your public results also count on the Skills page of your GitRanks profile (lessons, topics and merged pull requests), which you can hide.',
    );
    expect(plain).toContain(
      'Learn pull requests. A pull request made with GitRanks Learn links to its public page on GitRanks',
    );
    expect(plain).not.toContain('Learn record');
    expect(plain).toContain('or by writing to');
    expect(plain).toContain("closes if the lesson's author takes the lesson down");
    expect(plain).toContain('never the options you got wrong');
    expect(plain).toContain('Learn is only for people aged 16 and over');
    expect(learn).toContain('href="/contribute/maintainers#learn"');
    expect(learn.indexOf('id="learn"')).toBeGreaterThan(learn.indexOf('id="contribute"'));
    // Learn sits on Contribute's terms, so it never shows without them.
    expect(text(renderToStaticMarkup(<TermsScreen contribute={false} />))).not.toContain('GitRanks Learn');
  });

  it('give every pull request a public page, keep the choice for those sent before the day, and say neither is in beta', () => {
    const plain = text(renderToStaticMarkup(<TermsScreen contribute />));
    expect(plain).toContain(
      'Public pages. Every pull request you send through Contribute or Learn has a public page about how it was made',
    );
    expect(plain).toContain('your answers when you choose to share them');
    expect(plain).toContain('A pull request sent before 24 November 2026 can still be hidden from its page');
    expect(plain).not.toContain('Public timelines');
    expect(plain).toContain('It may change, be limited or stop, and its limits may change.');
    expect(plain).toContain('Learn may change or stop.');
    expect(plain).not.toContain('It is in beta');
    expect(plain).not.toContain('Learn is in beta');
  });
});

describe('the launch gate', () => {
  const shown = vi.mocked(contributeShown);

  it('gives the Terms their Contribute section, its date and the scroll to it only when Contribute is shown', async () => {
    shown.mockResolvedValue(true);
    const open = renderToStaticMarkup(await LaunchedTerms());
    expect(open).toContain('id="contribute"');
    expect(open).toContain('dateTime="2026-11-25"');
    expect(open).toContain('data-scroll-to-hash');

    shown.mockResolvedValue(false);
    const closed = renderToStaticMarkup(await LaunchedTerms());
    expect(closed).not.toContain('id="contribute"');
    expect(closed).not.toContain('data-scroll-to-hash');
    expect(text(closed)).not.toContain('Contribute');
  });

  it("gives the Terms Learn's section with Contribute's, and never without it", async () => {
    shown.mockResolvedValue(true);
    expect(renderToStaticMarkup(await LaunchedTerms())).toContain('id="learn"');
    shown.mockResolvedValue(false);
    expect(renderToStaticMarkup(await LaunchedTerms())).not.toContain('id="learn"');
  });

  it('shows the maintainers page the other pages only when Contribute is shown', async () => {
    shown.mockResolvedValue(true);
    expect(text(renderToStaticMarkup(await LaunchedMorePages({})))).toContain('More about Contribute');

    shown.mockResolvedValue(false);
    expect(await LaunchedMorePages({})).toBeNull();
  });

  it('leads to Learn from the page about both products only', async () => {
    shown.mockResolvedValue(true);
    const maintainers = renderToStaticMarkup(await LaunchedMorePages({ current: 'maintainers' }));
    expect(text(maintainers)).toContain(
      'More about Contribute and Learn GitRanks Contribute → What it does, from an issue to a merged pull request. GitRanks Learn → Short lessons, and what a person answers before a fix is sent. MCP server →',
    );
    expect(maintainers).toContain('href="/learn"');

    const faq = renderToStaticMarkup(await LaunchedMorePages({ current: 'faq' }));
    expect(text(faq)).toContain('More about Contribute GitRanks Contribute →');
    expect(text(faq)).not.toContain('GitRanks Learn');
  });
});
