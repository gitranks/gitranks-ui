'use client';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signInAsMaintainer } from '@/lib/contribute/maintainers.actions';
import { cn } from '@/lib/utils';
import { isRetryablePrFeedbackError, type PrFeedbackErrorCode, prFeedbackErrorMessage } from '@/lib/workspace/errors';
import { PR_FEEDBACK_REPLY_TO_MAX } from '@/lib/workspace/pull-request/pr-feedback';

export function CheckRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex min-h-11 items-center gap-2.5 sm:min-h-0">
      <Checkbox id={id} checked={checked} onCheckedChange={(value) => onChange(value === true)} />
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
    </div>
  );
}

export function CheckCard({
  id,
  title,
  text,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  title: string;
  text: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Label
      htmlFor={id}
      data-check-card={id}
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 font-normal',
        checked && 'border-primary bg-primary/10',
        disabled && 'cursor-not-allowed opacity-55',
      )}
    >
      <Checkbox
        id={id}
        className="mt-0.5"
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => onChange(value === true)}
      />
      <span className="flex flex-col gap-1">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-sm text-muted-foreground">{text}</span>
      </span>
    </Label>
  );
}

export function FieldError({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} data-field-error="" className="text-sm text-destructive">
      {children}
    </p>
  ) : null;
}

/** A send that failed: why, in plain words, and the way on (another try keeps the form as it was). */
export function SendError({ error, returnTo }: { error: PrFeedbackErrorCode; returnTo: string }) {
  return (
    <Alert variant="destructive" data-send-error={error}>
      <AlertTitle className="line-clamp-none">
        {isRetryablePrFeedbackError(error) ? 'Not finished' : 'Not sent'}
      </AlertTitle>
      <AlertDescription>
        <p>{prFeedbackErrorMessage(error)}</p>
        {error === 'SIGNED_OUT' ? (
          <form action={signInAsMaintainer}>
            <input type="hidden" name="returnTo" value={returnTo} />
            <Button type="submit" variant="outline" className="mt-1 min-h-11 sm:min-h-9">
              Sign in again
            </Button>
          </form>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}

export function ReplyToField({
  id,
  value,
  onChange,
  error,
  hint,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        Reply to <span className="font-normal text-muted-foreground">{hint}</span>
      </Label>
      <Input
        id={id}
        type="email"
        value={value}
        maxLength={PR_FEEDBACK_REPLY_TO_MAX + 1}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error ${id}-help` : `${id}-help`}
        className="max-sm:min-h-11"
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
      <span id={`${id}-help`} className="text-xs text-muted-foreground">
        From your GitHub account; change it if you like.
      </span>
    </div>
  );
}
