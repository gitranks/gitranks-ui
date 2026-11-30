import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { McpInstallLink } from '@/lib/workspace/mcp-install-links';

/** The classes of a button beside an install button, so the two are one size. */
export const INSTALL_BUTTON_CLASS = 'min-h-11 self-start px-4 font-semibold sm:min-h-9';

/**
 * A client's install link as our own button: it opens the client, which asks to confirm before it adds anything. A web
 * link opens in a new tab; a link to the app itself (`vscode:`, `claude:`) stays in this one, where the browser asks to
 * open it. With an `icon` the button leads with it and drops the arrow.
 */
export function InstallButton({
  link,
  variant = 'outline',
  onClick,
  icon,
  className,
}: {
  link: McpInstallLink;
  variant?: 'default' | 'outline';
  onClick?: () => void;
  icon?: ReactNode;
  className?: string;
}) {
  const web = link.href.startsWith('https:');
  return (
    <Button asChild variant={variant} className={cn(INSTALL_BUTTON_CLASS, className)} data-install-link>
      <a href={link.href} onClick={onClick} {...(web ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {icon}
        {link.label}
        {icon ? null : <ArrowUpRight aria-hidden="true" />}
        {web ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    </Button>
  );
}
