import { HomeBuilder } from './home-builder';
import { HomeLanding } from './home-landing';
import { BUILD_COLUMN } from '@/components/build/column';
import type { BuildProjectCardFieldsFragment } from '@/lib/build/graphql/projects.generated';
import type { BuildHomeView } from '@/lib/build/home';
import { cn } from '@/lib/utils';

export type HomeViewProps = {
  view: BuildHomeView;
  /** Every live project, in our order: the landing lists them. */
  projects: readonly BuildProjectCardFieldsFragment[];
  /** Whether an agent of the person's is connected to Build; true while not known. */
  connected?: boolean;
  /** The browser's clock, once the person's side is read; none on the server. */
  now?: Date | null;
  /** The zone the person's days are counted in, once read: every date of the page is written in it. */
  zone?: string;
  /**
   * The person's side is being read: in a browser that holds a session the page stays hidden in its place until it
   * comes, so a builder never sees the landing first, and shows by itself 4s after the first paint, script or not
   * (`animate-build-reveal`). A visitor's browser shows the landing at once.
   */
  reading?: boolean;
};

/** Build's home: the landing, or the person's own home once they have a build. */
export function HomeView({ view, projects, connected = true, now = null, zone, reading = false }: HomeViewProps) {
  return (
    <main
      className={cn(
        BUILD_COLUMN,
        reading && '[html[data-has-session]_&]:invisible [html[data-has-session]_&]:animate-build-reveal',
      )}
      data-build-home={view.kind}
      aria-busy={reading || undefined}
    >
      {view.kind === 'landing' ? (
        <HomeLanding projects={projects} agentConnected={view.agentConnected} />
      ) : (
        <HomeBuilder view={view} connected={connected} now={now} zone={zone} />
      )}
    </main>
  );
}
