import config from '@kubosho/configs/semantic_release';

import { withPathFilter } from './tools/semantic-release/path-filter.mjs';

// The blog keeps its version, CHANGELOG.md, and v* tags at the repository root.
export default withPathFilter(config, 'apps/blog', './tools/semantic-release/path-filter.mjs');
