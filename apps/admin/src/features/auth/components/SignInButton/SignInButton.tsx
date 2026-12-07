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
        className="bg-(--color-primary-main) border border-(--color-primary-main) px-4 pt-1 pb-2 rounded-1 text-(--color-monotone-100)"
        type="submit"
      >
        Sign in
      </button>
    </form>
  );
}
