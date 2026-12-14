export const API_OPTION_DEFAULT_TOKEN = '__rstats_studio_use_library_default__';

export function optionControlValue(value) {
  return value === undefined ? API_OPTION_DEFAULT_TOKEN : String(value);
}

export function isLibraryDefaultOptionToken(value) {
  return value === API_OPTION_DEFAULT_TOKEN;
}

export function defineUniqueOption(target, key, value) {
  if (Object.prototype.hasOwnProperty.call(target, key)) {
    throw new Error('Duplicate option key: ' + key);
  }
  Object.defineProperty(target, key, { value, enumerable:true, writable:true, configurable:true });
  return target;
}
