"use client";

import {
  createContext,
  startTransition,
  useActionState,
  useContext,
  useEffect,
  useRef,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/feedback";
import type { ActionState } from "@/lib/types";

type ButtonStyle = Omit<ComponentProps<typeof Button>, "type" | "children">;

const PendingContext = createContext(false);

export function SubmitButton({
  children,
  pendingLabel,
  disabled,
  ...props
}: ButtonStyle & { children: ReactNode; pendingLabel?: string }) {
  const pending = useContext(PendingContext);
  return (
    <Button type="submit" disabled={pending || disabled} {...props}>
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  );
}

const Form = styled.form<{ $inline?: boolean }>`
  display: flex;
  flex-direction: ${({ $inline }) => ($inline ? "row" : "column")};
  flex-wrap: wrap;
  align-items: ${({ $inline }) => ($inline ? "center" : "stretch")};
  gap: ${({ theme, $inline }) => theme.space($inline ? 2 : 4)};

  & > ${Button} {
    align-self: flex-start;
  }
`;

type Props<S extends ActionState> = {
  action: (state: Awaited<S>, form: FormData) => Promise<S>;
  initialState?: S;
  children?: ReactNode;
  submit?: ReactNode;
  submitProps?: ButtonStyle & { pendingLabel?: string };
  hidden?: Record<string, string | number>;
  confirm?: string;
  inline?: boolean;
  quiet?: boolean;
  resetOnSuccess?: boolean;
  renderResult?: (state: S) => ReactNode;
};

export function ActionForm<S extends ActionState>({
  action,
  initialState = {} as S,
  children,
  submit,
  submitProps,
  hidden = {},
  confirm,
  inline,
  quiet,
  resetOnSuccess,
  renderResult,
}: Props<S>) {
  const [state, dispatch, pending] = useActionState<S, FormData>(action, initialState as Awaited<S>);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && state.success) formRef.current?.reset();
  }, [resetOnSuccess, state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || (confirm && !window.confirm(confirm))) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => dispatch(data));
  }

  return (
    <PendingContext.Provider value={pending}>
      <Form ref={formRef} onSubmit={handleSubmit} $inline={inline}>
        {Object.entries(hidden).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        {children}
        {submit && <SubmitButton {...submitProps}>{submit}</SubmitButton>}
        {state.error && (
          <Alert $tone="error" role="alert">
            {state.error}
          </Alert>
        )}
        {!quiet && state.success && (
          <Alert $tone="success" role="status">
            {state.success}
          </Alert>
        )}
        {renderResult?.(state)}
      </Form>
    </PendingContext.Provider>
  );
}
