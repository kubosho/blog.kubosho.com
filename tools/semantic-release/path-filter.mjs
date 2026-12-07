import { execFileSync } from 'node:child_process';

import { analyzeCommits as analyze } from '@semantic-release/commit-analyzer';
import { generateNotes as generate } from '@semantic-release/release-notes-generator';

// Filtering by `git log -- <path>` instead of by the files of each commit also drops commits merged from an
// unrelated history, such as the omoikane import, because they never touched `path`.
function filterCommits(path, { cwd, commits, lastRelease }) {
  const range = lastRelease.gitHead ? `${lastRelease.gitHead}..HEAD` : 'HEAD';
  const output = execFileSync('git', ['log', '--format=%H', range, '--', `:(top)${path}`], { cwd, encoding: 'utf8' });
  const hashes = new Set(output.split('\n').filter(Boolean));
  return commits.filter((commit) => hashes.has(commit.hash));
}

export async function analyzeCommits({ path, commitAnalyzer = {} }, context) {
  return analyze(commitAnalyzer, { ...context, commits: filterCommits(path, context) });
}

export async function generateNotes({ path, releaseNotesGenerator = {} }, context) {
  return generate(releaseNotesGenerator, { ...context, commits: filterCommits(path, context) });
}

/**
 * Replaces the commit analyzer and release notes generator of a shared config with this plugin, so the release only
 * counts commits that touched `path`.
 *
 * @param pluginPath This file's path relative to the directory semantic-release runs in, which is where it resolves
 *   plugin paths from.
 */
export function withPathFilter(config, path, pluginPath) {
  const options = (name) => {
    const entry = config.plugins.find((plugin) => (Array.isArray(plugin) ? plugin[0] : plugin) === name);
    return Array.isArray(entry) ? entry[1] : {};
  };
  const replaced = new Set(['@semantic-release/commit-analyzer', '@semantic-release/release-notes-generator']);
  const rest = config.plugins.filter((plugin) => !replaced.has(Array.isArray(plugin) ? plugin[0] : plugin));

  return {
    ...config,
    plugins: [
      [
        pluginPath,
        {
          path,
          commitAnalyzer: options('@semantic-release/commit-analyzer'),
          releaseNotesGenerator: options('@semantic-release/release-notes-generator'),
        },
      ],
      ...rest,
    ],
  };
}
