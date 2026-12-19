import { formatMultivariateSummary } from '../../services/multivariate-analysis.js';

const MULTIVARIATE_KINDS = ['multivariate-pca', 'multivariate-cluster', 'multivariate-kmeans', 'multivariate-manova', 'multivariate-lda', 'multivariate-ca', 'multivariate-mds'];

/** Formatted output for one locale (see analyses/registry.js). */
export function format(result, code, { api }) {
  return MULTIVARIATE_KINDS.includes(result.kind)
    ? formatMultivariateSummary(result, code)
    : api.formatResult(result.values, code);
}
