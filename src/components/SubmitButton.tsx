"use client";

import { useFormStatus } from "react-dom";

/** Submit button that shows progress and blocks double clicks while a server action runs. */
export function SubmitButton({
  children,
  pendingText = "Working…",
  className = "btn-primary",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button {...rest} type="submit" className={className} disabled={pending || rest.disabled} aria-busy={pending}>
      {pending ? pendingText : children}
    </button>
  );
}
