import { ArrowUpRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { McpInstallLink } from '@/lib/workspace/mcp/mcp-install-links';

/** The classes of a button beside an install button, so the two are one size. */
export const INSTALL_BUTTON_CLASS = 'min-h-11 self-start px-4 font-semibold sm:min-h-9';

/**
 * A client's install link as our own button: it opens the client, which asks to confirm before it adds anything. A web
 * link opens in a new tab; a link to the app itself (`vscode:`, `claude:`) stays in this one, where the browser asks to
 * open it.
 */
export function InstallButton({
  link,
  variant = 'outline',
  onClick,
}: {
  link: McpInstallLink;
  variant?: 'default' | 'outline';
  onClick?: () => void;
}) {
  const web = link.href.startsWith('https:');
  return (
    <Button asChild variant={variant} className={INSTALL_BUTTON_CLASS} data-install-link>
      <a href={link.href} onClick={onClick} {...(web ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {link.label}
        <ArrowUpRight aria-hidden="true" />
        {web ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    </Button>
  );
}
