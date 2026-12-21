'use client';

import { Check, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { useRef } from 'react';

import { type LearnAnswer, PICKER } from './use-learn-answer';
import { RichText } from '@/components/course-kit/blocks/rich-text';
import { Button } from '@/components/ui/button';
import { type LearnQuestion, orderItemsOf } from '@/lib/course-kit/learn-question';
import { cn } from '@/lib/utils';

/**
 * `put-in-order`'s rows: dragged, or picked by number (or a click on its text) and moved with the arrow keys or the
 * row's own buttons. Once right, the rows are marked right and keep their places; the buttons keep their space.
 */
export function OrderList({ question, answer }: { question: LearnQuestion; answer: LearnAnswer }) {
  const { state } = answer;
  const open = state.phase === 'open';
  const texts = new Map(orderItemsOf(question).map((item) => [item.id, item.text]));
  const ids = Array.isArray(state.picked) ? (state.picked as string[]) : [];
  const right = state.phase === 'done' && state.shown?.right;
  const dragged = useRef<number | null>(null);
  return (
    <ol className="m-0 flex list-none flex-col gap-2 p-0" aria-label="Rows to put in order">
      {ids.map((id, index) => {
        const selected = open && state.selected === index;
        return (
          <li
            key={id}
            draggable={open}
            onDragStart={(event) => {
              dragged.current = index;
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', String(index));
            }}
            onDragOver={(event) => {
              if (open && dragged.current !== null) event.preventDefault();
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (dragged.current !== null) answer.move(dragged.current, index);
              dragged.current = null;
            }}
            onDragEnd={() => {
              dragged.current = null;
            }}
            data-order-row={id}
            className={cn(
              'flex items-center gap-3 rounded-lg border p-2.5 text-sm',
              selected && 'border-primary bg-brand-soft/40',
              right && 'border-positive/30 bg-positive/10',
              open && 'cursor-grab',
            )}
          >
            {right ? (
              <Check className="size-[15px] shrink-0 text-positive" aria-hidden="true" />
            ) : (
              <GripVertical className="size-[15px] shrink-0 text-muted-foreground" aria-hidden="true" />
            )}
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
              {index + 1}
            </span>
            <button
              type="button"
              className="min-w-0 flex-1 cursor-[inherit] border-0 bg-transparent p-0 text-left outline-none focus-visible:underline"
              aria-pressed={selected}
              disabled={!open}
              onClick={() => answer.pick(index)}
              {...{ [PICKER]: '' }}
            >
              <RichText text={texts.get(id) ?? id} />
            </button>
            <span className={cn('flex shrink-0 gap-0.5', !open && 'invisible')}>
              <Button
                type="button"
                variant="ghost"
                className="size-7 p-0"
                aria-label="Move up"
                disabled={!open || index === 0}
                onClick={() => answer.move(index, index - 1)}
              >
                <ChevronUp className="size-[15px]" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="size-7 p-0"
                aria-label="Move down"
                disabled={!open || index === ids.length - 1}
                onClick={() => answer.move(index, index + 1)}
              >
                <ChevronDown className="size-[15px]" />
              </Button>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
