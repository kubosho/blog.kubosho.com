import { afterEach, describe, expect, it, vi } from 'vitest';

import { createDatabaseClient } from './database';

describe('createDatabaseClient', () => {
  it('throws when DATABASE_URL is not defined', () => {
    // Arrange
    const url = undefined;

    // Act
    const act = (): ReturnType<typeof createDatabaseClient> => createDatabaseClient(url);

    // Assert
    expect(act).toThrow('DATABASE_URL is not defined');
  });

  it('returns the same database instance for the same URL', () => {
    // Arrange
    const url = 'postgres://user:pass@localhost:5432/db';

    // Act
    const first = createDatabaseClient(url);
    const second = createDatabaseClient(url);

    // Assert
    expect(first).toBe(second);
  });

  describe('on Cloudflare Workers', () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.resetModules();
    });

    it('does not require channel binding even if the URL asks for it', async () => {
      // Arrange
      vi.stubGlobal('navigator', { userAgent: 'Cloudflare-Workers' });
      vi.resetModules();
      const database = await import('./database');
      const url = 'postgres://user:pass@localhost:5432/db?sslmode=require&channel_binding=require';

      // Act
      const db = database.createDatabaseClient(url) as ReturnType<typeof database.createDatabaseClient> & {
        $client: { options: { channel_binding: string } };
      };

      // Assert
      expect(db.$client.options.channel_binding).toBe('prefer');
    });
  });
});
