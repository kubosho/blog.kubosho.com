import config from '@kubosho/configs/semantic_release';

import { withPathFilter } from '../../tools/semantic-release/path-filter.mjs';

export default withPathFilter(config, 'apps/blog', '../../tools/semantic-release/path-filter.mjs');
