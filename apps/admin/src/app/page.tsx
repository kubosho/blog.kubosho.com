import type { Metadata } from 'next';

import { SiteHeader } from '../components/SiteHeader';
import { Images } from '../features/album/components/Images';
import { ImageUploader } from '../features/album/components/ImageUploader';
import { auth } from '../features/auth/auth';
import { SignInButton } from '../features/auth/components/SignInButton';
import { TanstackQueryClientProvider } from '../lib/TanstackQueryClientProvider';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const errorMessages: Record<string, string> = {
  Configuration: 'There is a problem with the server configuration.',
  AccessDenied: 'Access denied. Please sign in with an allowed account.',
  Verification: 'The verification of the authentication token failed.',
  Default: 'An error occurred during authentication.',
};

export const metadata: Metadata = {
  title: 'omoikane',
};

export default async function IndexPage(props: Props): Promise<React.JSX.Element> {
  const searchParams = await props.searchParams;
  const error = searchParams.error;

  const session = await auth();

  let errorMessage = '';
  if (error != null) {
    const errorType = typeof error === 'string' ? error : error[0];
    errorMessage = errorMessages[errorType] ?? errorMessages.Default;
  }

  return (
    <div className="grid grid-rows-[auto_1fr] min-h-dvh p-(--space-component-2)">
      <SiteHeader />
      <main className="mt-(--space-component-6)">
        {session?.user == null && (
          <div className="flex items-center justify-center h-full">
            <div className="inline-flex flex-col border p-(--space-component-3) rounded-(--border-radius) border-(--color-neutral-border)">
              {errorMessage ? (
                <>
                  <h2 className="font-bold text-(length:--font-size-heading-2) leading-(--line-height-heading-2) text-(--color-red-600)">
                    Authentication Error
                  </h2>
                  <p className="mt-(--space-text-2)">{errorMessage}</p>
                </>
              ) : (
                <>
                  <h2 className="font-bold text-(length:--font-size-heading-2) leading-(--line-height-heading-2)">
                    Sign in required
                  </h2>
                  <p className="mt-(--space-text-2)">Sign in to display the image.</p>
                </>
              )}
              <SignInButton className="flex justify-end mt-(--space-component-3)" />
            </div>
          </div>
        )}
        {session?.user != null && (
          <TanstackQueryClientProvider>
            <ImageUploader>
              <Images />
            </ImageUploader>
          </TanstackQueryClientProvider>
        )}
      </main>
    </div>
  );
}
