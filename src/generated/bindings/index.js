// Every binding of a generated form (one file per rStats.js function; docs/rstats-ui/CHATGPT_BRIEF.md).
// tests/generated-bindings.test.js checks that each file under bindings/ is listed here.
import emmeans from './emmeans/emmeans.js';
import coxph from './tests/coxph.js';
import kruskalTest from './tests/kruskalTest.js';\nimport lm from './tests/lm.js';
import tTest from './tests/tTest.js';

export const bindings = [emmeans, coxph, kruskalTest, lm, tTest];
