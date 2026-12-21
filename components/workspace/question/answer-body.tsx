'use client';

import { Indicator, MarkIcon, OPTION_MARK } from './option-mark';
import { OrderList } from './order-list';
import { type LearnAnswer, PICKER } from './use-learn-answer';
import { Button } from '@/components/ui/button';
import { RichText } from '@/components/workspace/blocks/rich-text';
import { Kbd } from '@/components/workspace/kbd';
import { cn } from '@/lib/utils';
import { type AnswerPartPlace, isPicked, mythMarkOf, type OptionMark, optionMarkOf } from '@/lib/workspace/answer-part';
import type { LearnAnswerState } from '@/lib/workspace/learn-answer';
import { isChoice, type LearnQuestion, optionsOf } from '@/lib/workspace/learn-question';

/** The part of the card that is picked from, by kind. */
export function AnswerBody({
  question,
  answer,
  place,
  hints,
  titleId,
}: {
  question: LearnQuestion;
  answer: LearnAnswer;
  place: AnswerPartPlace;
  hints: boolean;
  titleId: string;
}) {
  if (isChoice(question.type)) {
    return <Options question={question} answer={answer} place={place} hints={hints} titleId={titleId} />;
  }
  const extra = place.extra ? (
    <ExtraRow answer={answer} place={place} hints={hints} radio={false} name={titleId} />
  ) : null;
  if (question.type === 'PICK_LINE') {
    return (
      <>
        <YourPick state={answer.state} extra={place.extra} />
        {extra}
      </>
    );
  }
  if (question.type === 'PUT_IN_ORDER') {
    return (
      <>
        <OrderList question={question} answer={answer} />
        {extra}
      </>
    );
  }
  return (
    <>
      <MythButtons question={question} answer={answer} hints={hints} />
      {extra}
    </>
  );
}

const ROW =
  'flex items-start gap-3 rounded-lg border p-3 text-sm has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50';

/** The options of `pick-one`, `pick-all` and `predict-output`, then the place's extra choice. */
function Options({
  question,
  answer,
  place,
  hints,
  titleId,
}: {
  question: LearnQuestion;
  answer: LearnAnswer;
  place: AnswerPartPlace;
  hints: boolean;
  titleId: string;
}) {
  const multi = question.type === 'PICK_ALL';
  const mono = question.type === 'PREDICT_OUTPUT';
  const open = answer.state.phase === 'open';
  return (
    <fieldset className="m-0 grid min-w-0 gap-2 border-0 p-0" aria-labelledby={titleId}>
      {optionsOf(question).map((option, index) => {
        const mark = optionMarkOf(answer.state, index, answer.language);
        const pickable = open && mark !== 'wrong';
        return (
          // Options never move: the index is the option, as the pick is sent.
          <label
            key={index}
            className={cn(ROW, pickable && 'cursor-pointer hover:bg-accent/40', OPTION_MARK[mark])}
            data-option={index}
            data-option-mark={mark}
          >
            <input
              type={multi ? 'checkbox' : 'radio'}
              name={titleId}
              className="sr-only"
              checked={isPicked(answer.state, index)}
              disabled={!pickable}
              onChange={() => answer.pick(index)}
            />
            {mark === 'right' || mark === 'wrong' ? (
              <MarkIcon mark={mark} />
            ) : (
              <Indicator multi={multi} on={isPicked(answer.state, index)} />
            )}
            <span className={cn('min-w-0 flex-1', mono && 'font-mono', mark === 'wrong' && 'line-through')}>
              <RichText text={option.text} />
            </span>
            {hints ? <Kbd className={cn(mark !== 'plain' && mark !== 'picked' && 'invisible')}>{index + 1}</Kbd> : null}
          </label>
        );
      })}
      {place.extra ? <ExtraRow answer={answer} place={place} hints={hints} radio={!multi} name={titleId} /> : null}
    </fieldset>
  );
}

/**
 * The place's extra choice, drawn as the last option: its words muted, the key 0. Where it answers in one press (the
 * review), it is a button with no box before it; otherwise it is picked like an option, then sent.
 */
function ExtraRow({
  answer,
  place,
  hints,
  radio,
  name,
}: {
  answer: LearnAnswer;
  place: AnswerPartPlace;
  hints: boolean;
  radio: boolean;
  name: string;
}) {
  const { state } = answer;
  const open = state.phase === 'open';
  const label = place.extra ?? '';
  const mark: OptionMark = state.extra ? 'picked' : state.phase === 'done' ? 'rest' : 'plain';
  if (place.extraAnswers) {
    return (
      <button
        type="button"
        aria-disabled={!open || undefined}
        onClick={() => (open ? answer.extra() : undefined)}
        className={cn(
          ROW,
          'w-full bg-transparent text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
          open && 'hover:bg-accent/40',
          OPTION_MARK[mark],
        )}
        data-option="extra"
        data-option-mark={mark}
        {...{ [PICKER]: '' }}
      >
        <span aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span className="min-w-0 flex-1 text-muted-foreground">{label}</span>
        {hints ? <Kbd className={cn(!open && 'invisible')}>0</Kbd> : null}
      </button>
    );
  }
  return (
    <label
      className={cn(ROW, open && 'cursor-pointer hover:bg-accent/40', OPTION_MARK[mark])}
      data-option="extra"
      data-option-mark={mark}
    >
      <input
        type={radio ? 'radio' : 'checkbox'}
        name={name}
        className="sr-only"
        checked={state.extra}
        disabled={!open}
        onChange={answer.extra}
      />
      <Indicator multi={false} on={state.extra} />
      <span className="min-w-0 flex-1 text-muted-foreground">{label}</span>
      {hints ? <Kbd className={cn(!open && 'invisible')}>0</Kbd> : null}
    </label>
  );
}

/** `pick-line`'s row in the card: the line picked in the code, or what to do. */
function YourPick({ state, extra }: { state: LearnAnswerState; extra: string | undefined }) {
  const again = state.phase === 'open' && state.shown && !state.shown.right;
  const value =
    state.extra && extra
      ? extra
      : typeof state.picked === 'number'
        ? `Line ${state.picked}`
        : again
          ? 'Pick another line'
          : 'None yet';
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm" data-your-pick="">
      <span className="text-muted-foreground">Your pick</span>
      <span className="font-mono font-semibold">{value}</span>
    </div>
  );
}

/** `myth-or-fact`: the statement, then Myth and Fact, one press each. */
function MythButtons({ question, answer, hints }: { question: LearnQuestion; answer: LearnAnswer; hints: boolean }) {
  const open = answer.state.phase === 'open';
  return (
    <>
      <p className="m-0 rounded-lg border p-4 text-base font-medium text-balance">
        “<RichText text={question.prompt} />”
      </p>
      <div className="grid grid-cols-2 gap-2">
        {(['myth', 'fact'] as const).map((choice) => {
          const mark = mythMarkOf(answer.state, choice, answer.language);
          return (
            <Button
              key={choice}
              type="button"
              variant="outline"
              aria-pressed={answer.state.picked === choice}
              aria-disabled={!open || undefined}
              onClick={() => (open ? answer.myth(choice) : undefined)}
              data-myth={choice}
              {...{ [PICKER]: '' }}
              data-option-mark={mark}
              className={cn('h-12 text-[15px] font-semibold', OPTION_MARK[mark], !open && 'cursor-default')}
            >
              <MarkIcon mark={mark} />
              <span className={cn(mark === 'wrong' && 'line-through')}>{choice === 'myth' ? 'Myth' : 'Fact'}</span>
              {hints ? <Kbd className={cn(!open && 'invisible')}>{choice === 'myth' ? 'M' : 'F'}</Kbd> : null}
            </Button>
          );
        })}
      </div>
    </>
  );
}
