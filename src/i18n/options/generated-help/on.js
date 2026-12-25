/** The fields of a setting in several functions: on('alpha', 'coxNis coxEquality') → ['coxNis.alpha', 'coxEquality.alpha']. */
export const on = (setting, fns) => fns.split(' ').map((fn) => `${fn}.${setting}`);
