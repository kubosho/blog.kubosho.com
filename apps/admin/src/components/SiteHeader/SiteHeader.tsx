import Image from 'next/image';
import Link from 'next/link';

import { auth } from '../../features/auth/auth';
import { SignInButton } from '../../features/auth/components/SignInButton';
import { SignOutButton } from '../../features/auth/components/SignOutButton';
import styles from './SiteHeader.module.css';

export const SiteHeader = async (): Promise<React.JSX.Element> => {
  const session = await auth();

  return (
    <header className={styles.header}>
      <h1 className={styles.headings}>
        <Link href="/" className={styles.logo}>
          <Image src="/images/icons/learn.svg" alt="" width={24} height={18} />
          omoikane
        </Link>
      </h1>
      {session?.user != null ? <SignOutButton /> : <SignInButton />}
    </header>
  );
};
