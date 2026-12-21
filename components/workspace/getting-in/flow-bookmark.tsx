'use client';

import { createContext, type ReactNode, useContext, useEffect } from 'react';

import type { FlowSide } from '@/lib/workspace/getting-in/getting-in';
import { withBookmark } from '@/lib/workspace/getting-in/getting-in-bookmark';
import { forgetFlowBookmark, store, stored } from '@/lib/workspace/getting-in/kept-bookmark';

/** Notes this step's address (path and query) as `side`'s bookmark when the step is shown. */
export function FlowBookmark({ side }: { side: FlowSide }) {
  useEffect(() => {
    store(withBookmark(stored(), side, `${window.location.pathname}${window.location.search}`, Date.now()));
  }, [side]);
  return null;
}

/** Whether a part is drawn inside a flow's way out (`FlowExit`): a masked row's "See the full issue" leaves the flow there. */
const InFlowExitContext = createContext(false);

/** Inside `FlowExit`: the ways out a part draws are marked `data-flow-leave`. */
export const useInFlowExit = () => useContext(InFlowExitContext);

/**
 * Around the part of a step that leaves the flow into the workspace (a Start, Skip for now, a masked row's "See the
 * full issue"): a click on a Start control or on a control marked `data-flow-leave` forgets `side`'s step, so the
 * landing no longer resumes there. The masked rows inside mark their own button (`useInFlowExit`).
 */
export function FlowExit({ side, children }: { side: FlowSide; children: ReactNode }) {
  return (
    // It only listens to the clicks of the controls inside; a keyboard press on one arrives as its click.
    <div
      className="contents"
      onClickCapture={(event) => {
        if (event.target instanceof Element && event.target.closest(FLOW_WAYS_OUT)) {
          forgetFlowBookmark(side);
        }
      }}
    >
      <InFlowExitContext.Provider value={true}>{children}</InFlowExitContext.Provider>
    </div>
  );
}

/** The controls that leave the flow: a Start control, or anything marked `data-flow-leave`. */
export const FLOW_WAYS_OUT = '[data-start-control], [data-flow-leave]';
