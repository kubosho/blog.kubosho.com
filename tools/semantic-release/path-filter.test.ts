import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import { analyzeCommits, generateNotes } from './path-filter.mjs';

type Commit = { hash: string; message: string };

const logger = { log: () => {}, error: () => {}, success: () => {}, warn: () => {} };

let repo: string;

function git(...args: string[]): string {
  return execFileSync(
    'git',
    ['-c', 'user.name=test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args],
    { cwd: repo, encoding: 'utf8' },
  ).trim();
}

function commitFile(path: string, message: string): string {
  mkdirSync(join(repo, dirname(path)), { recursive: true });
  writeFileSync(join(repo, path), message);
  git('add', path);
  git('commit', '-m', message);
  return git('rev-parse', 'HEAD');
}

function moveSrcIntoAppsAdmin(): void {
  mkdirSync(join(repo, 'apps'), { recursive: true });
  git('mv', 'src', 'apps/admin');
  git('commit', '-m', 'refactor: move into apps/admin');
}

function commitsSince(gitHead?: string): Commit[] {
  const range = gitHead ? `${gitHead}..HEAD` : 'HEAD';
  return git('log', '--format=%H%x00%B%x1e', range)
    .split('\x1e')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [hash, message] = entry.split('\x00');
      return { hash, message: message.trim() };
    });
}

function contextFor(lastReleaseHead?: string) {
  return {
    cwd: repo,
    logger,
    commits: commitsSince(lastReleaseHead),
    lastRelease: lastReleaseHead ? { gitHead: lastReleaseHead, version: '1.0.0', gitTag: 'v1.0.0' } : {},
    nextRelease: { version: '1.1.0', gitTag: 'v1.1.0' },
    options: { repositoryUrl: 'https://github.com/example/repo.git' },
  };
}

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'path-filter-'));
  git('init', '--quiet', '--initial-branch=main');
});

afterEach(() => {
  rmSync(repo, { recursive: true, force: true });
});

describe('analyzeCommits', () => {
  test('a feat in apps/admin does not raise the apps/blog release above a fix in apps/blog', async () => {
    // Arrange
    const lastRelease = commitFile('apps/blog/index.ts', 'chore: initial blog');
    commitFile('apps/blog/index.ts', 'fix: correct the blog title');
    commitFile('apps/admin/index.ts', 'feat: add image upload');

    // Act
    const releaseType = await analyzeCommits({ path: 'apps/blog' }, contextFor(lastRelease));

    // Assert
    expect(releaseType).toBe('patch');
  });

  test('only commits outside the path since the last release yield no release', async () => {
    // Arrange
    const lastRelease = commitFile('apps/blog/index.ts', 'chore: initial blog');
    commitFile('apps/admin/index.ts', 'feat: add image upload');

    // Act
    const releaseType = await analyzeCommits({ path: 'apps/blog' }, contextFor(lastRelease));

    // Assert
    expect(releaseType).toBeNull();
  });

  test('commitAnalyzer options are passed to the commit analyzer', async () => {
    // Arrange
    const lastRelease = commitFile('apps/blog/index.ts', 'chore: initial blog');
    commitFile('apps/blog/index.ts', 'refactor: split the layout');

    // Act
    const releaseType = await analyzeCommits(
      { path: 'apps/blog', commitAnalyzer: { releaseRules: [{ type: 'refactor', release: 'patch' }] } },
      contextFor(lastRelease),
    );

    // Assert
    expect(releaseType).toBe('patch');
  });
});

describe('generateNotes', () => {
  test('notes for apps/blog list the apps/blog fix and omit the apps/admin feat', async () => {
    // Arrange
    const lastRelease = commitFile('apps/blog/index.ts', 'chore: initial blog');
    commitFile('apps/blog/index.ts', 'fix: correct the blog title');
    commitFile('apps/admin/index.ts', 'feat: add image upload');

    // Act
    const notes = await generateNotes({ path: 'apps/blog' }, contextFor(lastRelease));

    // Assert
    expect(notes).toContain('correct the blog title');
    expect(notes).not.toContain('add image upload');
  });
});

describe('merged unrelated history', () => {
  test('commits merged from another repository that only touched its root are not counted for apps/blog', async () => {
    // Arrange
    const lastRelease = commitFile('apps/blog/index.ts', 'chore: initial blog');
    git('checkout', '--quiet', '--orphan', 'imported');
    git('rm', '-r', '--quiet', '--cached', '.');
    rmSync(join(repo, 'apps'), { recursive: true });
    commitFile('src/index.ts', 'feat!: rewrite the admin app');
    moveSrcIntoAppsAdmin();
    git('checkout', '--quiet', 'main');
    git('merge', '--quiet', '--allow-unrelated-histories', '-m', 'chore: import admin', 'imported');

    // Act
    const releaseType = await analyzeCommits({ path: 'apps/blog' }, contextFor(lastRelease));

    // Assert
    expect(releaseType).toBeNull();
  });

  test('without a previous release, apps/admin counts only commits made after the move into apps/admin', async () => {
    // Arrange
    commitFile('src/index.ts', 'feat!: rewrite the admin app');
    moveSrcIntoAppsAdmin();

    // Act
    const releaseType = await analyzeCommits(
      { path: 'apps/admin', commitAnalyzer: { releaseRules: [{ type: 'refactor', release: 'patch' }] } },
      contextFor(),
    );

    // Assert
    expect(releaseType).toBe('patch');
  });
});
