'use client';

import Link from 'next/link';

import { PluginSteps } from './plugin-steps';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { ContributeSource } from '@/lib/workspace/click-tracking';
import { PLUGIN_TOOLS } from '@/lib/workspace/mcp/plugin-tools';
import { MCP_DOCS_PATH } from '@/lib/workspace/paths';

const TAB = 'min-h-11 flex-none px-3 sm:min-h-9';

/**
 * Choose your tool, then its three steps: install the plugin, sign in, say "gitranks". A tool with no plugin of ours is
 * set up on the docs page. `copySource` counts each copy of an install line.
 */
export function PluginChooser({ copySource, className }: { copySource?: ContributeSource; className?: string }) {
  return (
    <Tabs defaultValue={PLUGIN_TOOLS[0].id} className={cn('gap-4', className)} data-plugin-chooser="">
      <TabsList aria-label="Choose your tool" className="h-auto max-w-full flex-wrap justify-start self-start">
        {PLUGIN_TOOLS.map(({ id, name }) => (
          <TabsTrigger key={id} value={id} className={TAB}>
            {name}
          </TabsTrigger>
        ))}
        <TabsTrigger value="other" className={TAB}>
          Another tool
        </TabsTrigger>
      </TabsList>
      {PLUGIN_TOOLS.map((tool) => (
        <TabsContent key={tool.id} value={tool.id}>
          <PluginSteps tool={tool} copySource={copySource} />
        </TabsContent>
      ))}
      <TabsContent value="other" className="flex flex-col items-start gap-2 text-sm">
        <p className="m-0 text-foreground/80">
          Cursor, Gemini CLI, Antigravity and any other agent that takes an MCP server work too. You add our server to
          them and sign in.
        </p>
        <Link
          href={`${MCP_DOCS_PATH}#setup`}
          prefetch={false}
          className="inline-flex items-center font-semibold text-link hover:underline max-sm:min-h-11"
        >
          Set up another tool →
        </Link>
      </TabsContent>
    </Tabs>
  );
}
