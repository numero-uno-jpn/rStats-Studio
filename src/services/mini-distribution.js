/**
 * Which mini distribution a variable gets: a histogram ('numeric'), category bars
 * ('categorical'), or none (null) for identifiers, dates and other columns.
 */
export function distributionKind(variable) {
  if (!variable || variable.role === 'id') return null;
  if (['number', 'integer'].includes(variable.type) && variable.role === 'continuous') return 'numeric';
  if (['nominal', 'ordinal'].includes(variable.role) || ['factor', 'text'].includes(variable.type)) return 'categorical';
  return null;
}
