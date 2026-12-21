import { Container } from './container';
import { Button } from '@/components/ui/button';
import { SITE_SOCIAL_LINKS } from '@/lib/seo/site';

export const SupportStrip = () => (
  <div className="border-t bg-muted/40">
    <Container className="flex flex-col items-start justify-between gap-3 py-6 sm:flex-row sm:items-center">
      <p className="text-sm">
        <span className="font-semibold">GitRanks is free and open source.</span>{' '}
        <span className="text-muted-foreground">A star on GitHub keeps it going.</span>
      </p>
      <Button asChild variant="outline" size="sm">
        <a href={SITE_SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer">
          ★ Star on GitHub
        </a>
      </Button>
    </Container>
  </div>
);
