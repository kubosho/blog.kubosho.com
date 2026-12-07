'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import { handleSignIn } from '../../server-actions';

type Props = {
  className?: string;
};

export function SignInButton({ className }: Props): React.JSX.Element {
  const router = useRouter();

  const handleSignInAction = useCallback(async () => {
    const redirectUrl = await handleSignIn('cognito');
    router.push(redirectUrl);
  }, [router]);

  return (
    <form action={handleSignInAction} className={className}>
      <button
        className="px-(--space-component-2) py-(--space-component-1) rounded-(--border-radius) bg-(--color-primary-main) text-(--color-monotone-50)"
        type="submit"
      >
        Sign in
      </button>
    </form>
  );
}
