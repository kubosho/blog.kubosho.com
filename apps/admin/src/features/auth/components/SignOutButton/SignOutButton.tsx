'use client';

import { handleSignOut } from '../../server-actions';

type Props = {
  className?: string;
};

export function SignOutButton({ className }: Props): React.JSX.Element {
  return (
    <form action={handleSignOut} className={className}>
      <button
        className="px-(--space-component-2) py-(--space-component-1) rounded-(--border-radius) bg-(--color-primary-main) text-(--color-monotone-50)"
        type="submit"
      >
        Sign out
      </button>
    </form>
  );
}
