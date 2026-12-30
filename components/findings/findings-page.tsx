import type { ReactNode } from 'react';

import { Link } from '@/components/shared/link/link';
import type { FindingsPageFieldsFragment } from '@/lib/findings/graphql/findings.generated';
import { type FindingsLink, type FindingsPicture, findingsViewOf } from '@/lib/findings/page-view';
import { CONTACT_EMAIL } from '@/lib/legal';

const LIST = 'flex flex-col gap-2 pl-6 marker:text-muted-foreground';

const SectionTitle = ({ children }: { children: ReactNode }) => <h2 className="text-xl font-semibold">{children}</h2>;

function Lines({ texts }: { texts: readonly string[] }) {
  return texts.map((text, index) => (
    <p key={index} className="max-w-prose leading-relaxed">
      {text}
    </p>
  ));
}

/** A stored chart with its words under it. Loaded as it is: its address never holds another picture. */
function Chart({ chart }: { chart: FindingsPicture | null }) {
  if (!chart) return null;
  return (
    <figure className="flex flex-col gap-2">
      <img {...chart} alt={chart.alt} className="h-auto w-full rounded-xl border" />
      <figcaption className="text-xs text-muted-foreground">{chart.alt}</figcaption>
    </figure>
  );
}

/** A link to our other site keeps the referrer, so that site knows a visit came from here. */
function PageLink({ link: { text, href } }: { link: FindingsLink }) {
  if (!href) return text;
  if (href.startsWith('/')) return <Link href={href}>{text}</Link>;
  return (
    <Link href={href} rel="noopener">
      {text}
    </Link>
  );
}

const LinkList = ({ links }: { links: readonly FindingsLink[] }) => (
  <ul className="flex flex-col gap-2">
    {links.map((link, index) => (
      <li key={index}>
        <PageLink link={link} />
      </li>
    ))}
  </ul>
);

/**
 * The page of a finding, or of a month's report: its stored texts in their order, and of ours the labels, the link to
 * write to us and, on a draft, that it is one. The two attributes tell the site's click tracker the page's own address
 * and the tag its links to our other site carry.
 */
export function FindingsPage({ page, draft = false }: { page: FindingsPageFieldsFragment; draft?: boolean }) {
  const view = findingsViewOf(page);
  const { file } = view;
  const isReport = page.kind === 'report';
  return (
    <main
      className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-6 pb-16 wrap-anywhere md:pt-12"
      {...(draft ? {} : { 'data-page-path': page.path, 'data-page-tag': page.tag ?? undefined })}
    >
      <header className="flex flex-col gap-3">
        {draft ? (
          <p className="rounded-md bg-warning-soft px-3 py-2 text-sm font-semibold text-warning">
            Draft. Not published.
          </p>
        ) : null}
        <h1 className="text-3xl font-semibold text-balance md:text-4xl">{view.title}</h1>
        <Lines texts={isReport ? [view.description] : view.leads} />
      </header>

      <Chart chart={view.chart} />

      {view.facts.length || view.members.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle>The numbers</SectionTitle>
          {view.facts.length ? (
            <ul className={`list-disc tabular-nums ${LIST}`}>
              {view.facts.map((text, index) => (
                <li key={index}>{text}</li>
              ))}
            </ul>
          ) : null}
          {view.members.length ? (
            <ol className={`list-decimal tabular-nums ${LIST}`}>
              {view.members.map((text, index) => (
                <li key={index}>{text}</li>
              ))}
            </ol>
          ) : null}
        </section>
      ) : null}

      {view.items.map((item) => (
        <section key={item.of} className="flex flex-col gap-3">
          <SectionTitle>{item.title}</SectionTitle>
          <Lines texts={item.leads} />
          <Chart chart={item.chart} />
          <LinkList links={item.links} />
        </section>
      ))}

      {view.counted.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle>How we counted</SectionTitle>
          <Lines texts={view.counted} />
        </section>
      ) : null}

      {view.links.length ? (
        <section className="flex flex-col gap-3">
          <SectionTitle>See also</SectionTitle>
          <LinkList links={view.links} />
        </section>
      ) : null}

      {file?.href ? (
        <p>
          <a href={file.href} className="text-link underline">
            {file.text}
          </a>
        </p>
      ) : null}

      <p className="text-sm text-muted-foreground">
        Is something on this page wrong?{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-link underline">
          Write to us
        </a>
        .
      </p>
    </main>
  );
}
