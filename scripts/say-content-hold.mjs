// Says in the build's log when `CONTENT_ENGINE_HOLD` holds what is not released yet (`lib/env.public.ts`), and says it loudly
// when the value is not `on`: such a value holds too, and whoever typed it may have meant the opposite. Part of
// `pnpm build`; it never stops one.
import { fileURLToPath } from 'node:url';

import { contentHeld, HELD_SWITCHES } from '../lib/env.public.ts';

/** The line for a value of `CONTENT_ENGINE_HOLD`; null when nothing is held. */
export function holdLine(value) {
  if (!contentHeld({ CONTENT_ENGINE_HOLD: value })) return null;
  const held = `these read as off, whatever their value: ${HELD_SWITCHES.join(', ')}`;
  return value === 'on'
    ? `content-hold: on, ${held}`
    : `!!!!!!!! CONTENT_ENGINE_HOLD IS SET, BUT NOT TO "on": IT HOLDS ALL THE SAME. Remove it to release. !!!!!!!! ${held}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const line = holdLine(process.env.CONTENT_ENGINE_HOLD);
  if (line) console.log(line);
}
