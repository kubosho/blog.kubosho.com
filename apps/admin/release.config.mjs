import config from '@kubosho/configs/semantic_release';

import { withPathFilter } from '../../tools/semantic-release/path-filter.mjs';

const filtered = withPathFilter(config, 'apps/admin', '../../tools/semantic-release/path-filter.mjs');

export default {
  ...filtered,
  tagFormat: 'admin-v${version}',
  plugins: filtered.plugins.map((plugin) =>
    plugin === '@semantic-release/git'
      ? [
          '@semantic-release/git',
          { message: 'chore(release): admin ${nextRelease.version} [skip ci]\n\n${nextRelease.notes}' },
        ]
      : plugin,
  ),
};
